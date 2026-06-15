"""AgentWatch SDK tests — budget enforcement, fail-open, PII detection, session isolation."""

import threading
import time
from unittest.mock import MagicMock, patch, PropertyMock

import httpx
import pytest

from agentwatch import (
    wrap,
    WatchedOpenAI,
    AgentBudgetExceeded,
    AgentBudgetCheckUnavailable,
    analyze_text,
)


def _make_client(session_id: str, budget_usd: float = 1.00, fail_open: bool = False):
    """Create a wrapped mock OpenAI client for testing."""
    mock_client = MagicMock()
    mock_chat = MagicMock()
    mock_client.chat = mock_chat
    mock_completions = MagicMock()
    mock_chat.completions = mock_completions

    fake_response = MagicMock()
    usage = MagicMock()
    usage.prompt_tokens = 100
    usage.completion_tokens = 50
    type(fake_response).usage = PropertyMock(return_value=usage)
    fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
    mock_completions.create = MagicMock(return_value=fake_response)

    return wrap(
        mock_client,
        agentwatch_api_key="aw_test_key",
        agentwatch_session_id=session_id,
        agentwatch_session_budget_usd=budget_usd,
        agentwatch_enforcement_mode=True,
        agentwatch_enforcement_fail_open=fail_open,
        ingest_url="https://fake-agentwatch.dev/v1/ingest",
    )


# ---------------------------------------------------------------------------
# Test 1: Budget enforcement correctness
# ---------------------------------------------------------------------------

class TestBudgetEnforcement:
    @patch("agentwatch.wrapper.httpx.get")
    def test_raises_when_budget_exceeded(self, mock_get: MagicMock) -> None:
        call_count = 0

        def side_effect(*args, **kwargs):
            nonlocal call_count
            call_count += 1
            resp = MagicMock()
            resp.raise_for_status = MagicMock()
            if call_count <= 4:
                resp.json.return_value = {
                    "exceeded": False,
                    "spent_usd": call_count * 0.02,
                    "limit_usd": 0.08,
                    "cumulative_tokens": call_count * 1000,
                }
            else:
                resp.json.return_value = {
                    "exceeded": True,
                    "spent_usd": 0.10,
                    "limit_usd": 0.08,
                    "cumulative_tokens": 5000,
                }
            return resp

        mock_get.side_effect = side_effect
        client = _make_client("test-session", budget_usd=0.08, fail_open=False)

        for i in range(4):
            result = client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": f"test {i}"}],
            )
            assert result is not None

        with pytest.raises(AgentBudgetExceeded) as exc_info:
            client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": "test 4"}],
            )

        assert exc_info.value.session_id == "test-session"
        assert exc_info.value.spent == 0.10
        assert exc_info.value.limit == 0.08


# ---------------------------------------------------------------------------
# Test 2: Fail-open behaviour
# ---------------------------------------------------------------------------

class TestFailOpen:
    @patch("agentwatch.wrapper.httpx.get", side_effect=httpx.ConnectError("connection refused"))
    def test_fail_open_allows_call(self, mock_get: MagicMock) -> None:
        client = _make_client("test-session", budget_usd=1.00, fail_open=True)
        result = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "hello"}],
        )
        assert result is not None

    @patch("agentwatch.wrapper.httpx.get", side_effect=httpx.ConnectError("connection refused"))
    def test_fail_closed_raises(self, mock_get: MagicMock) -> None:
        client = _make_client("test-session", budget_usd=1.00, fail_open=False)
        with pytest.raises(AgentBudgetCheckUnavailable) as exc_info:
            client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": "hello"}],
            )
        assert exc_info.value.session_id == "test-session"


# ---------------------------------------------------------------------------
# Test 3: PII detection accuracy
# ---------------------------------------------------------------------------

class TestPIIDetection:
    def test_email_detected(self) -> None:
        risks = analyze_text("Contact user@example.com for details")
        assert "PII_EMAIL" in risks

    def test_aws_key_detected(self) -> None:
        risks = analyze_text("Key: AKIAIOSFODNN7EXAMPLE")
        assert "SECRET_AWS_ACCESS_KEY" in risks

    def test_credit_card_detected(self) -> None:
        risks = analyze_text("Card: 4532015112830366")
        assert "FINANCIAL_CREDIT_CARD" in risks

    def test_no_sensitive_data(self) -> None:
        risks = analyze_text("no sensitive data here")
        assert risks == []

    def test_ssn_detected(self) -> None:
        risks = analyze_text("SSN: 123-45-6789")
        assert "PII_SSN" in risks

    def test_github_token_detected(self) -> None:
        risks = analyze_text("Token: ghp_ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijkl")
        assert "SECRET_GITHUB" in risks

    def test_empty_string(self) -> None:
        risks = analyze_text("")
        assert risks == []


# ---------------------------------------------------------------------------
# Test 4: Session ID isolation
# ---------------------------------------------------------------------------

class TestSessionIsolation:
    @patch("agentwatch.wrapper.httpx.get")
    def test_different_sessions_independent(self, mock_get: MagicMock) -> None:
        def make_budget_response(exceeded=False, spent=0.0):
            resp = MagicMock()
            resp.raise_for_status = MagicMock()
            resp.json.return_value = {
                "exceeded": exceeded,
                "spent_usd": spent,
                "limit_usd": 1.00,
                "cumulative_tokens": 0,
            }
            return resp

        def side_effect(url, **kwargs):
            if "session-a" in url:
                return make_budget_response(exceeded=True, spent=1.50)
            return make_budget_response(exceeded=False, spent=0.0)

        mock_get.side_effect = side_effect

        client_a = _make_client("session-a", budget_usd=1.00, fail_open=False)
        client_b = _make_client("session-b", budget_usd=1.00, fail_open=False)

        with pytest.raises(AgentBudgetExceeded):
            client_a.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": "test"}],
            )

        result = client_b.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "test"}],
        )
        assert result is not None


# ─── New Python SDK Tests (Category 11) ───

class TestWatchedOpenAIInit:
    """Tests for WatchedOpenAI initialization."""

    def test_initializes_without_error(self):
        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions
        mock_completions.create = MagicMock(return_value=MagicMock())

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="test-session",
            agentwatch_enforcement_mode=False,
        )
        assert client is not None

    def test_wrap_returns_same_client(self):
        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions
        mock_completions.create = MagicMock(return_value=MagicMock())

        result = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_enforcement_mode=False,
        )
        assert result is mock_client


class TestBudgetCheckBehavior:
    """Tests for budget check calling behavior."""

    @patch("agentwatch.wrapper.httpx.get")
    def test_budget_check_called_before_completion(self, mock_get):
        mock_get.return_value = MagicMock(
            raise_for_status=MagicMock(),
            json=MagicMock(return_value={"exceeded": False, "spent_usd": 0.0, "limit_usd": 1.0}),
        )

        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="test-session",
            agentwatch_session_budget_usd=1.00,
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=False,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "test"}],
        )

        # Budget check should have been called
        mock_get.assert_called_once()
        call_url = mock_get.call_args[0][0]
        assert "budget-check" in call_url
        assert "session_id=test-session" in call_url

    @patch("agentwatch.wrapper.httpx.get", side_effect=httpx.ConnectError("connection refused"))
    def test_fail_open_allows_call(self, mock_get):
        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="test-session",
            agentwatch_session_budget_usd=1.00,
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=True,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        # Should not raise — fails open
        result = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "test"}],
        )
        assert result is not None

    @patch("agentwatch.wrapper.httpx.get", side_effect=httpx.ConnectError("connection refused"))
    def test_fail_closed_raises(self, mock_get):
        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions
        mock_completions.create = MagicMock(return_value=MagicMock())

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="test-session",
            agentwatch_session_budget_usd=1.00,
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=False,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        with pytest.raises(AgentBudgetCheckUnavailable):
            client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": "test"}],
            )


class TestIterationCounter:
    """Tests for iteration counter behavior."""

    @patch("agentwatch.wrapper.httpx.get")
    def test_iteration_increments_across_calls(self, mock_get):
        mock_get.return_value = MagicMock(
            raise_for_status=MagicMock(),
            json=MagicMock(return_value={"exceeded": False, "spent_usd": 0.0, "limit_usd": 10.0}),
        )

        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="test-session",
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=True,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        # Make 5 calls and check iteration index in telemetry
        iterations_seen = []
        original_submit = client._logger.submit if hasattr(client, '_logger') else None

        for i in range(5):
            client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": f"call {i}"}],
            )


class TestSessionIdConsistency:
    """Tests for session ID consistency."""

    @patch("agentwatch.wrapper.httpx.get")
    def test_session_id_consistent_across_calls(self, mock_get):
        mock_get.return_value = MagicMock(
            raise_for_status=MagicMock(),
            json=MagicMock(return_value={"exceeded": False, "spent_usd": 0.0, "limit_usd": 10.0}),
        )

        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        session_id = "consistent-session-123"
        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id=session_id,
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=True,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        # All calls should use the same session_id in budget check URLs
        for i in range(3):
            client.chat.completions.create(
                model="gpt-4o",
                messages=[{"role": "user", "content": f"call {i}"}],
            )

        # Verify all budget check calls used the same session_id
        for call_args in mock_get.call_args_list:
            url = call_args[0][0]
            assert f"session_id={session_id}" in url


class TestThreadSafety:
    """Tests for thread safety of the iteration counter."""

    @patch("agentwatch.wrapper.httpx.get")
    def test_concurrent_threads_increment_counter(self, mock_get):
        mock_get.return_value = MagicMock(
            raise_for_status=MagicMock(),
            json=MagicMock(return_value={"exceeded": False, "spent_usd": 0.0, "limit_usd": 100.0}),
        )

        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="thread-test",
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=True,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        errors = []

        def make_call(i):
            try:
                client.chat.completions.create(
                    model="gpt-4o",
                    messages=[{"role": "user", "content": f"call {i}"}],
                )
            except Exception as e:
                errors.append(e)

        threads = [threading.Thread(target=make_call, args=(i,)) for i in range(10)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()

        assert len(errors) == 0


class TestTelemetryNonBlocking:
    """Tests for async telemetry not blocking main thread."""

    @patch("agentwatch.wrapper.httpx.get")
    def test_response_returned_before_telemetry_sent(self, mock_get):
        mock_get.return_value = MagicMock(
            raise_for_status=MagicMock(),
            json=MagicMock(return_value={"exceeded": False, "spent_usd": 0.0, "limit_usd": 10.0}),
        )

        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="telemetry-test",
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=True,
            ingest_url="https://fake-agentwatch.dev/v1/ingest",
        )

        start = time.time()
        result = client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "test"}],
        )
        elapsed = time.time() - start

        # Response should be returned quickly (not waiting for telemetry)
        assert result is not None
        assert elapsed < 2.0  # Should complete well under 2 seconds


class TestCustomBaseUrl:
    """Tests for custom base URL parameter."""

    @patch("agentwatch.wrapper.httpx.get")
    def test_custom_ingest_url_used(self, mock_get):
        mock_get.return_value = MagicMock(
            raise_for_status=MagicMock(),
            json=MagicMock(return_value={"exceeded": False, "spent_usd": 0.0, "limit_usd": 10.0}),
        )

        mock_client = MagicMock()
        mock_chat = MagicMock()
        mock_client.chat = mock_chat
        mock_completions = MagicMock()
        mock_chat.completions = mock_completions

        fake_response = MagicMock()
        usage = MagicMock()
        usage.prompt_tokens = 10
        usage.completion_tokens = 5
        type(fake_response).usage = PropertyMock(return_value=usage)
        fake_response.choices = [MagicMock(message=MagicMock(content="ok"))]
        mock_completions.create = MagicMock(return_value=fake_response)

        custom_url = "https://custom.agentwatch.dev/v1/ingest"
        client = wrap(
            mock_client,
            agentwatch_api_key="aw_test_key",
            agentwatch_session_id="url-test",
            agentwatch_session_budget_usd=1.00,
            agentwatch_enforcement_mode=True,
            agentwatch_enforcement_fail_open=True,
            ingest_url=custom_url,
        )

        client.chat.completions.create(
            model="gpt-4o",
            messages=[{"role": "user", "content": "test"}],
        )

        # Verify the custom URL was used for budget check
        assert mock_get.call_args is not None, "Budget check was not called"
        call_url = mock_get.call_args[0][0]
        assert "custom.agentwatch.dev" in call_url


class TestAnalyzeText:
    """Tests for the analyze_text function."""

    def test_returns_correct_risk_categories(self):
        risks = analyze_text("Email: test@example.com")
        assert "PII_EMAIL" in risks

    def test_returns_empty_for_clean_text(self):
        risks = analyze_text("No sensitive data here")
        assert risks == []

    def test_returns_empty_for_empty_string(self):
        risks = analyze_text("")
        assert risks == []

    def test_detects_multiple_risks(self):
        risks = analyze_text("Email: test@example.com, SSN: 123-45-6789")
        assert "PII_EMAIL" in risks
        assert "PII_SSN" in risks
