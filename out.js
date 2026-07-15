"use strict";
(() => {
  // src/pricing.ts
  var EXACT_MATCH_PRICING = {
    "claude-2": {
      "prompt": 8,
      "completion": 24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "claude-2.0": {
      "prompt": 11.02,
      "completion": 32.68,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "claude-3-5-haiku-20241022": {
      "prompt": 0.8,
      "completion": 4,
      "prompt_cache_write": 1,
      "prompt_cache_read": 0.08
    },
    "claude-3-5-sonnet-20240620": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-3-5-sonnet-20241022": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-3-7-sonnet-20250219": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-3-haiku-20240307": {
      "prompt": 0.25,
      "completion": 1.25,
      "prompt_cache_write": 0.3125,
      "prompt_cache_read": 0.025
    },
    "claude-3-opus-20240229": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 18.75,
      "prompt_cache_read": 1.5
    },
    "claude-3-sonnet-20240229": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "claude-haiku-4-5-20251001": {
      "prompt": 1,
      "completion": 5,
      "prompt_cache_write": 1.25,
      "prompt_cache_read": 0.1
    },
    "claude-instant-1": {
      "prompt": 1.63,
      "completion": 55.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "claude-instant-1.2": {
      "prompt": 1.63,
      "completion": 5.51,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "claude-opus-4-1-20250805": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 18.75,
      "prompt_cache_read": 1.5
    },
    "claude-opus-4-20250514": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 18.75,
      "prompt_cache_read": 1.5
    },
    "claude-sonnet-4-20250514": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-sonnet-4-5-20250929": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-sonnet-4-6": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-sonnet-4-6-20260217": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 3.75,
      "prompt_cache_read": 0.3
    },
    "claude-v1": {
      "prompt": 8,
      "completion": 24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Meta-Llama-3.1-405B-Instruct": {
      "prompt": 1.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Meta-Llama-3.1-70B-Instruct": {
      "prompt": 0.45,
      "completion": 0.45,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Meta-Llama-3.1-8B-Instruct": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Meta-Llama-3.3-70B-Instruct": {
      "prompt": 0.45,
      "completion": 0.45,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon.nova-lite-v1%3A0": {
      "prompt": 0.06,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.015
    },
    "amazon.nova-micro-v1%3A0": {
      "prompt": 0.035,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 875e-5
    },
    "amazon.nova-premier-v1%3A0": {
      "prompt": 2.5,
      "completion": 12.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.625
    },
    "amazon.nova-pro-v1%3A0": {
      "prompt": 0.8,
      "completion": 3.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.2
    },
    "eu.amazon.nova-lite-v1%3A0": {
      "prompt": 0.06,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.015
    },
    "eu.amazon.nova-micro-v1%3A0": {
      "prompt": 0.035,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 875e-5
    },
    "eu.amazon.nova-premier-v1%3A0": {
      "prompt": 2.5,
      "completion": 12.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.625
    },
    "eu.amazon.nova-pro-v1%3A0": {
      "prompt": 0.8,
      "completion": 3.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.2
    },
    "meta.llama3-8b-instruct-v1%3A0": {
      "prompt": 22e-5,
      "completion": 72e-5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "us.amazon.nova-lite-v1%3A0": {
      "prompt": 0.06,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.015
    },
    "us.amazon.nova-micro-v1%3A0": {
      "prompt": 0.035,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 875e-5
    },
    "us.amazon.nova-premier-v1%3A0": {
      "prompt": 2.5,
      "completion": 12.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.625
    },
    "us.amazon.nova-pro-v1%3A0": {
      "prompt": 0.8,
      "completion": 3.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.2
    },
    "ada": {
      "prompt": 0.4,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "ada-batch": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "babbage": {
      "prompt": 0.5,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "babbage-batch": {
      "prompt": 0.25,
      "completion": 0.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "chatgpt-4o-latest": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "chatgpt-4o-latest-batch": {
      "prompt": 2.5,
      "completion": 7.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "codex-mini-latest": {
      "prompt": 1.5,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.375
    },
    "codex-mini-latest-batch": {
      "prompt": 0.75,
      "completion": 3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "curie": {
      "prompt": 2,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "curie-batch": {
      "prompt": 1,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "davinci": {
      "prompt": 20,
      "completion": 20,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "davinci-batch": {
      "prompt": 10,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-0125": {
      "prompt": 0.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-0125-batch": {
      "prompt": 0.25,
      "completion": 0.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-0301": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-0301-batch": {
      "prompt": 0.75,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-0613": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-0613-batch": {
      "prompt": 0.75,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-1106": {
      "prompt": 1,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-1106-batch": {
      "prompt": 0.5,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-16k-0613": {
      "prompt": 3,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-16k-0613-batch": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-batch": {
      "prompt": 0.75,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-instruct": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-instruct-0914": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-instruct-0914-batch": {
      "prompt": 0.75,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-3.5-turbo-instruct-batch": {
      "prompt": 0.75,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-16k": {
      "prompt": 3,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-0613": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-1106": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-16k": {
      "prompt": 3,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-16k-0613": {
      "prompt": 3,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-16k-0613-batch": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-16k-batch": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-35-turbo-batch": {
      "prompt": 0.75,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-0125-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-0125-preview-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-0314": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-0314-batch": {
      "prompt": 15,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-0613": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-0613-batch": {
      "prompt": 15,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-1106-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-1106-preview-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-1106-vision-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-1106-vision-preview-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-32k": {
      "prompt": 60,
      "completion": 120,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-32k-0314": {
      "prompt": 60,
      "completion": 120,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-32k-0314-batch": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-32k-0613": {
      "prompt": 60,
      "completion": 120,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-32k-0613-batch": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-32k-batch": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-batch": {
      "prompt": 15,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-preview-1106": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo-0125-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo-0125-preview-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo-2024-04-09": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo-2024-04-09-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-turbo-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-vision": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-vision-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4-vision-preview-batch": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4.1": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.5
    },
    "gpt-4.1-2025-04-14": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.5
    },
    "gpt-4.1-2025-04-14-batch": {
      "prompt": 1,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4.1-batch": {
      "prompt": 1,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4.1-mini": {
      "prompt": 0.4,
      "completion": 1.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.1
    },
    "gpt-4.1-mini-2025-04-14": {
      "prompt": 0.4,
      "completion": 1.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.1
    },
    "gpt-4.1-mini-2025-04-14-batch": {
      "prompt": 0.2,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4.1-mini-batch": {
      "prompt": 0.2,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4.1-nano": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.025
    },
    "gpt-4.1-nano-2025-04-14": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.025
    },
    "gpt-4.1-nano-2025-04-14-batch": {
      "prompt": 0.05,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4.1-nano-batch": {
      "prompt": 0.05,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-45-turbo": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 1.25
    },
    "gpt-4o-2024-05-13": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-2024-05-13-batch": {
      "prompt": 2.5,
      "completion": 7.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-2024-08-06": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-4o-2024-08-06-batch": {
      "prompt": 1.25,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-2024-11-20": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-4o-2024-11-20-batch": {
      "prompt": 1.25,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-batch": {
      "prompt": 1.25,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-mini": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.075
    },
    "gpt-4o-mini-2024-07-18": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.075
    },
    "gpt-4o-mini-2024-07-18-batch": {
      "prompt": 0.075,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-mini-batch": {
      "prompt": 0.075,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-mini-realtime-batch": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-realtime-batch": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-4o-search-preview-batch": {
      "prompt": 1.25,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-5-2025-08-07": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-5-2025-08-07-batch": {
      "prompt": 0.625,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5-batch": {
      "prompt": 0.625,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5-chat-latest": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-5-chat-latest-batch": {
      "prompt": 0.625,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5-mini": {
      "prompt": 0.25,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.025
    },
    "gpt-5-mini-2025-08-07": {
      "prompt": 0.25,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.025
    },
    "gpt-5-mini-2025-08-07-batch": {
      "prompt": 0.125,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5-mini-batch": {
      "prompt": 0.125,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5-nano": {
      "prompt": 0.05,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 5e-3
    },
    "gpt-5-nano-2025-08-07": {
      "prompt": 0.05,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 5e-3
    },
    "gpt-5-nano-2025-08-07-batch": {
      "prompt": 0.025,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5-nano-batch": {
      "prompt": 0.025,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.1": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-5.1-batch": {
      "prompt": 0.625,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.1-chat-latest": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-5.1-chat-latest-batch": {
      "prompt": 0.625,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.1-codex": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.125
    },
    "gpt-5.1-codex-batch": {
      "prompt": 0.625,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.1-codex-mini": {
      "prompt": 0.25,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.025
    },
    "gpt-5.1-codex-mini-batch": {
      "prompt": 0.125,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.2": {
      "prompt": 1.75,
      "completion": 14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.175
    },
    "gpt-5.2-2025-12-11": {
      "prompt": 1.75,
      "completion": 14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.175
    },
    "gpt-5.2-2025-12-11-batch": {
      "prompt": 0.875,
      "completion": 7,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.2-batch": {
      "prompt": 0.875,
      "completion": 7,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.2-chat-latest": {
      "prompt": 1.75,
      "completion": 14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.175
    },
    "gpt-5.2-chat-latest-batch": {
      "prompt": 0.875,
      "completion": 7,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.2-pro": {
      "prompt": 21,
      "completion": 168,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt-5.2-pro-batch": {
      "prompt": 10.5,
      "completion": 84,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt35": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gpt4-turbo-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1": {
      "prompt": 15,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 7.5
    },
    "o1-2024-12-17": {
      "prompt": 15,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-2024-12-17-batch": {
      "prompt": 7.5,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-batch": {
      "prompt": 7.5,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-mini": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.55
    },
    "o1-mini-2024-09-12": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.55
    },
    "o1-mini-2024-09-12-batch": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-mini-batch": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-preview": {
      "prompt": 15,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-preview-2024-09-12": {
      "prompt": 15,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-preview-2024-09-12-batch": {
      "prompt": 7.5,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-preview-batch": {
      "prompt": 7.5,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o1-pro-batch": {
      "prompt": 75,
      "completion": 300,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o3-2025-04-16": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.5
    },
    "o3-2025-04-16-batch": {
      "prompt": 1,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o3-mini": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.55
    },
    "o3-mini-2025-01-31": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.55
    },
    "o3-mini-2025-01-31-batch": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o3-mini-batch": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o3-pro-batch": {
      "prompt": 10,
      "completion": 40,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o4-mini-2025-04-16-batch": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "o4-mini-batch": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-mini-search-preview-batch": {
      "prompt": 0.075,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-ada-001": {
      "prompt": 0.4,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-ada-001-batch": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-curie-001": {
      "prompt": 2,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-curie-001-batch": {
      "prompt": 1,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-davinci-001": {
      "prompt": 20,
      "completion": 20,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-davinci-001-batch": {
      "prompt": 10,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-davinci-002": {
      "prompt": 20,
      "completion": 20,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-davinci-002-batch": {
      "prompt": 10,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-davinci-003": {
      "prompt": 20,
      "completion": 20,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-davinci-003-batch": {
      "prompt": 10,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-3-large": {
      "prompt": 0.13,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-3-large-batch": {
      "prompt": 0.065,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-3-small": {
      "prompt": 0.02,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-3-small-batch": {
      "prompt": 0.01,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-ada": {
      "prompt": 0.1,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-ada-002": {
      "prompt": 0.1,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-ada-002-batch": {
      "prompt": 0.05,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-ada-002-v2": {
      "prompt": 0.1,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-ada-002-v2-batch": {
      "prompt": 0.05,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "text-embedding-ada-batch": {
      "prompt": 0.05,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cohere/command-r": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek-chat": {
      "prompt": 0.014,
      "completion": 0.028,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/deepseek-v3": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/gpt-oss-120b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/gpt-oss-20b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/japanese-stable-diffusion-xl": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/japanese-stable-diffusion-xl-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/kimi-k2-thinking": {
      "prompt": 0.6,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/llama-v3p1-405b-instruct": {
      "prompt": 3,
      "completion": 3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/mixtral-8x22b-instruct": {
      "prompt": 1.2,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/mixtral-8x7b-instruct": {
      "prompt": 0.5,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/playground-v2-1024px-aesthetic": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/playground-v2-1024px-aesthetic-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/playground-v2-5-1024px-aesthetic": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/playground-v2-5-1024px-aesthetic-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/sd3": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/sd3-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/sd3-medium": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/sd3-medium-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/sd3-turbo": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/sd3-turbo-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/SSD-1B": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/SSD-1B-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/stable-diffusion-xl-1024-v1-0": {
      "prompt": 130,
      "completion": 130,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/stable-diffusion-xl-1024-v1-0-ControlNet": {
      "prompt": 200,
      "completion": 200,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "accounts/fireworks/models/yi-large": {
      "prompt": 3,
      "completion": 3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gemini-1.0-pro": {
      "prompt": 0.125,
      "completion": 0.375,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gemini-1.0-pro-vision-001": {
      "prompt": 0.125,
      "completion": 0.375,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gemini-2.5-flash": {
      "prompt": 0.3,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.075
    },
    "gemini-2.5-pro": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.31
    },
    "gemini-2.5-pro-exp-03-25": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gemini-flash-1.5-8b": {
      "prompt": 0.0375,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek-r1-distill-llama-70b": {
      "prompt": 0.75,
      "completion": 0.99,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gemma-7b-it": {
      "prompt": 0.07,
      "completion": 0.07,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gemma2-9b-it": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama-3.1-8b-instant": {
      "prompt": 0.05,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama-3.3-70b-versatile": {
      "prompt": 0.59,
      "completion": 0.79,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama-guard-3-8b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama2-70b-4096": {
      "prompt": 0.7,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama3-70b-8192": {
      "prompt": 0.59,
      "completion": 0.79,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama3-8b-8192": {
      "prompt": 0.05,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama3-groq-70b-8192-tool-use-preview": {
      "prompt": 0.89,
      "completion": 0.89,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "llama3-groq-8b-8192-tool-use-preview": {
      "prompt": 0.19,
      "completion": 0.19,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-4-maverick-17b-128e-instruct": {
      "prompt": 0.2,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-4-scout-17b-16e-instruct": {
      "prompt": 0.11,
      "completion": 0.34,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-guard-4-12b": {
      "prompt": 0.18,
      "completion": 0.18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-saba-24b": {
      "prompt": 0.79,
      "completion": 0.79,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mixtral-8x7b-32768": {
      "prompt": 0.24,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "moonshotai/kimi-k2-instruct": {
      "prompt": 1,
      "completion": 3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-oss-120b": {
      "prompt": 0.04,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-oss-20b": {
      "prompt": 0.03,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-32b": {
      "prompt": 0.05,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Cerebras-Llama-4-Maverick-17B-128E-Instruct": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Cerebras-Llama-4-Scout-17B-16E-Instruct": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Groq-Llama-4-Maverick-17B-128E-Instruct": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Llama-3.3-70B-Instruct": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Llama-3.3-8B-Instruct": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Llama-4-Maverick-17B-128E-Instruct-FP8": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Llama-4-Scout-17B-16E-Instruct-FP8": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "codestral": {
      "prompt": 0.3,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "devstral-medium": {
      "prompt": 0.4,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "magistral-medium": {
      "prompt": 2,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-7b-instruct": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-7b-instruct-v0.1": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-7b-instruct-v0.2": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-7b-instruct-v0.3": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-embed": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-large": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-large-latest": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-medium": {
      "prompt": 2.39,
      "completion": 7.17,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-medium-3": {
      "prompt": 400,
      "completion": 2e3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-medium-latest": {
      "prompt": 2.39,
      "completion": 7.17,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-saba": {
      "prompt": 200,
      "completion": 600,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-small": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-small-3.2": {
      "prompt": 100,
      "completion": 300,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-small-latest": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral-tiny": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mixtral-8x22b": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mixtral-8x22b-instruct": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mixtral-8x7b-instruct": {
      "prompt": 0.14,
      "completion": 0.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "open-mistral-7b": {
      "prompt": 0.25,
      "completion": 0.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "open-mixtral-8x7b": {
      "prompt": 0.7,
      "completion": 0.7,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "pixtral-large": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "black-forest-labs/flux-dev": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "black-forest-labs/flux-schnell": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "stability-ai/sdxl": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cognitivecomputations/dolphin-mixtral-8x22b": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek_v3": {
      "prompt": 0.89,
      "completion": 0.89,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1": {
      "prompt": 0.55,
      "completion": 2.19,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-distill-llama-70b": {
      "prompt": 0.75,
      "completion": 0.99,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-distill-llama-8b": {
      "prompt": 0.04,
      "completion": 0.04,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-distill-qwen-14b": {
      "prompt": 0.15,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-distill-qwen-32b": {
      "prompt": 0.27,
      "completion": 0.27,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-2-9b-it": {
      "prompt": 0.01,
      "completion": 0.03,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "gryphe/mythomax-l2-13b": {
      "prompt": 0.05,
      "completion": 0.09,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "jondurbin/airoboros-l2-70b": {
      "prompt": 0.5,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3-70b-instruct": {
      "prompt": 0.3,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3-8b-instruct": {
      "prompt": 0.03,
      "completion": 0.06,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.1-70b-instruct": {
      "prompt": 0.4,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.1-8b-instruct": {
      "prompt": 0.02,
      "completion": 0.03,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.1-8b-instruct-bf16": {
      "prompt": 0.06,
      "completion": 0.06,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.1-8b-instruct-max": {
      "prompt": 0.05,
      "completion": 0.05,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.2-11b-vision-instruct": {
      "prompt": 0.049,
      "completion": 0.049,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.2-1b-instruct": {
      "prompt": 5e-3,
      "completion": 0.01,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.2-3b-instruct": {
      "prompt": 0.02,
      "completion": 0.02,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.3-70b-instruct": {
      "prompt": 0.13,
      "completion": 0.38,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/wizardlm-2-8x22b": {
      "prompt": 0.48,
      "completion": 0.48,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-7b-instruct": {
      "prompt": 0.028,
      "completion": 0.054,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-nemo": {
      "prompt": 0.02,
      "completion": 0.04,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/hermes-2-pro-llama-3-8b": {
      "prompt": 0.025,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/nous-hermes-llama2-13b": {
      "prompt": 0.17,
      "completion": 0.17,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openchat/openchat-7b": {
      "prompt": 0.06,
      "completion": 0.06,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2-7b-instruct": {
      "prompt": 0.054,
      "completion": 0.054,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2-vl-72b-instruct": {
      "prompt": 0.45,
      "completion": 0.45,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2.5-72b-instruct": {
      "prompt": 0.07,
      "completion": 0.26,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3-70b-euryale-v2.1": {
      "prompt": 1.48,
      "completion": 1.48,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3-8b-lunaris": {
      "prompt": 0.05,
      "completion": 0.05,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Sao10K/L3-8B-Stheno-v3.2": {
      "prompt": 0.05,
      "completion": 0.05,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l31-70b-euryale-v2.2": {
      "prompt": 1.48,
      "completion": 1.48,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sophosympatheia/midnight-rose-70b": {
      "prompt": 0.8,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "teknium/openhermes-2.5-mistral-7b": {
      "prompt": 0.17,
      "completion": 0.17,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "agentica-org/deepcoder-14b-preview": {
      "prompt": 0.015,
      "completion": 0.015,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "agentica-org/deepcoder-14b-preview:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "ai21/jamba-large-1.7": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "ai21/jamba-mini-1.7": {
      "prompt": 0.2,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "aion-labs/aion-1.0": {
      "prompt": 4,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "aion-labs/aion-1.0-mini": {
      "prompt": 0.7,
      "completion": 1.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "aion-labs/aion-rp-llama-3.1-8b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alfredpros/codellama-7b-instruct-solidity": {
      "prompt": 0.8,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/tongyi-deepresearch-30b-a3b": {
      "prompt": 0.09,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/tongyi-deepresearch-30b-a3b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "allenai/molmo-7b-d": {
      "prompt": 0.1,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "allenai/olmo-2-0325-32b-instruct": {
      "prompt": 0.2,
      "completion": 0.35,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alpindale/goliath-120b": {
      "prompt": 4,
      "completion": 5.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon/nova-lite-v1": {
      "prompt": 0.06,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon/nova-micro-v1": {
      "prompt": 0.035,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon/nova-pro-v1": {
      "prompt": 0.8,
      "completion": 3.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthracite-org/magnum-v2-72b": {
      "prompt": 3,
      "completion": 3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthracite-org/magnum-v4-72b": {
      "prompt": 3,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3-haiku": {
      "prompt": 0.25,
      "completion": 1.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3-opus": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3.5-haiku": {
      "prompt": 0.8,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3.5-haiku-20241022": {
      "prompt": 0.8,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3.5-sonnet": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3.5-sonnet-20240620": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3.7-sonnet": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3.7-sonnet:thinking": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-4.6-opus-20260205": {
      "prompt": 5.275,
      "completion": 26.375,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-haiku-4.5": {
      "prompt": 1,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-opus-4": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-opus-4.1": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-opus-4.6": {
      "prompt": 5.275,
      "completion": 26.375,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-opus-4.6-20260205": {
      "prompt": 5.275,
      "completion": 26.375,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-sonnet-4": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-sonnet-4.5": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arcee-ai/afm-4.5b": {
      "prompt": 0.048,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arcee-ai/coder-large": {
      "prompt": 0.5,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arcee-ai/maestro-reasoning": {
      "prompt": 0.9,
      "completion": 3.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arcee-ai/spotlight": {
      "prompt": 0.18,
      "completion": 0.18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arcee-ai/virtuoso-large": {
      "prompt": 0.75,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arliai/qwq-32b-arliai-rpr-v1": {
      "prompt": 0.03,
      "completion": 0.11,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "arliai/qwq-32b-arliai-rpr-v1:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "baidu/ernie-4.5-21b-a3b": {
      "prompt": 0.07,
      "completion": 0.28,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "baidu/ernie-4.5-21b-a3b-thinking": {
      "prompt": 0.07,
      "completion": 0.28,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "baidu/ernie-4.5-300b-a47b": {
      "prompt": 0.28,
      "completion": 1.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "baidu/ernie-4.5-vl-28b-a3b": {
      "prompt": 0.14,
      "completion": 0.56,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "baidu/ernie-4.5-vl-424b-a47b": {
      "prompt": 0.42,
      "completion": 1.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "bytedance/ui-tars-1.5-7b": {
      "prompt": 0.1,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cognitivecomputations/dolphin-mistral-24b-venice-edition:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cognitivecomputations/dolphin3.0-mistral-24b": {
      "prompt": 0.04,
      "completion": 0.17,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cognitivecomputations/dolphin3.0-mistral-24b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cohere/command-a": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cohere/command-r-08-2024": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cohere/command-r-plus-08-2024": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cohere/command-r7b-12-2024": {
      "prompt": 0.0375,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepcogito/cogito-v2-preview-deepseek-671b": {
      "prompt": 1.25,
      "completion": 1.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepcogito/cogito-v2-preview-llama-109b-moe": {
      "prompt": 0.18,
      "completion": 0.59,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepcogito/cogito-v2-preview-llama-405b": {
      "prompt": 3.5,
      "completion": 3.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepcogito/cogito-v2-preview-llama-70b": {
      "prompt": 0.88,
      "completion": 0.88,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-chat": {
      "prompt": 0.3,
      "completion": 0.85,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-chat-v3-0324": {
      "prompt": 0.24,
      "completion": 0.84,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-chat-v3-0324:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-chat-v3.1": {
      "prompt": 0.27,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-chat-v3.1:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-prover-v2": {
      "prompt": 0.5,
      "completion": 2.18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-0528": {
      "prompt": 0.4,
      "completion": 1.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-0528-qwen3-8b": {
      "prompt": 0.03,
      "completion": 0.11,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-0528-qwen3-8b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-0528:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1-distill-llama-70b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-r1:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-v3.1-terminus": {
      "prompt": 0.23,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-v3.2-exp": {
      "prompt": 0.27,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "eleutherai/llemma_7b": {
      "prompt": 0.8,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.0-flash-001": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.0-flash-exp:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.0-flash-lite-001": {
      "prompt": 0.075,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash": {
      "prompt": 0.3,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash-image": {
      "prompt": 0.3,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash-image-preview": {
      "prompt": 0.3,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash-lite": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash-lite-preview-06-17": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash-lite-preview-09-2025": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-flash-preview-09-2025": {
      "prompt": 0.3,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-pro": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-pro-preview": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.5-pro-preview-05-06": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-3-pro-preview": {
      "prompt": 2,
      "completion": 12,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.2
    },
    "google/gemini-3.1-pro-preview": {
      "prompt": 2.11,
      "completion": 12.66,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0.211
    },
    "google/gemma-2-27b-it": {
      "prompt": 0.65,
      "completion": 0.65,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-2-9b-it:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3-12b-it": {
      "prompt": 0.03,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3-12b-it:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3-27b-it": {
      "prompt": 0.09,
      "completion": 0.16,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3-27b-it:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3-4b-it": {
      "prompt": 0.01703012,
      "completion": 0.0681536,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3-4b-it:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3n-e2b-it:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3n-e4b-it": {
      "prompt": 0.02,
      "completion": 0.04,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-3n-e4b-it:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "ibm-granite/granite-4.0-h-micro": {
      "prompt": 0.017,
      "completion": 0.11,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inception/mercury": {
      "prompt": 0.25,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inception/mercury-coder": {
      "prompt": 0.25,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inclusionai/ling-1t": {
      "prompt": 0.4,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inclusionai/ring-1t": {
      "prompt": 0.57,
      "completion": 2.28,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inflection/inflection-3-pi": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inflection/inflection-3-productivity": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mancer/weaver": {
      "prompt": 1.125,
      "completion": 1.125,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meituan/longcat-flash-chat": {
      "prompt": 0.15,
      "completion": 0.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meituan/longcat-flash-chat:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.1-405b": {
      "prompt": 4,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.1-405b-instruct": {
      "prompt": 0.8,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.2-3b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.2-90b-vision-instruct": {
      "prompt": 0.35,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.3-70b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-3.3-8b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-4-maverick": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-4-maverick:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-4-scout": {
      "prompt": 0.08,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-4-scout:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-guard-2-8b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/llama-guard-3-8b": {
      "prompt": 0.02,
      "completion": 0.06,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/mai-ds-r1": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/mai-ds-r1:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-3-medium-128k-instruct": {
      "prompt": 1,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-3-mini-128k-instruct": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-3.5-mini-128k-instruct": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-4": {
      "prompt": 0.06,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-4-multimodal-instruct": {
      "prompt": 0.05,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-4-reasoning-plus": {
      "prompt": 0.07,
      "completion": 0.35,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "minimax/minimax-01": {
      "prompt": 0.2,
      "completion": 1.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "minimax/minimax-m1": {
      "prompt": 0.4,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/codestral-2501": {
      "prompt": 0.3,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/codestral-2508": {
      "prompt": 0.3,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/devstral-medium": {
      "prompt": 0.4,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/devstral-small": {
      "prompt": 0.07,
      "completion": 0.28,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/devstral-small-2505": {
      "prompt": 0.05,
      "completion": 0.22,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/devstral-small-2505:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/magistral-medium-2506": {
      "prompt": 2,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/magistral-medium-2506:thinking": {
      "prompt": 2,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/magistral-small-2506": {
      "prompt": 0.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/ministral-3b": {
      "prompt": 0.04,
      "completion": 0.04,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/ministral-8b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-7b-instruct-v0.1": {
      "prompt": 0.11,
      "completion": 0.19,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-7b-instruct-v0.2": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-7b-instruct-v0.3": {
      "prompt": 0.028,
      "completion": 0.054,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-7b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-large": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-large-2407": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-large-2411": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-medium-3": {
      "prompt": 0.4,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-medium-3.1": {
      "prompt": 0.4,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-nemo:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-saba": {
      "prompt": 0.2,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small": {
      "prompt": 0.2,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small-24b-instruct-2501": {
      "prompt": 0.05,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small-24b-instruct-2501:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small-3.1-24b-instruct": {
      "prompt": 0.05,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small-3.1-24b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small-3.2-24b-instruct": {
      "prompt": 0.06,
      "completion": 0.18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-small-3.2-24b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mistral-tiny": {
      "prompt": 0.25,
      "completion": 0.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mixtral-8x22b-instruct": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/mixtral-8x7b-instruct": {
      "prompt": 0.54,
      "completion": 0.54,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/pixtral-12b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/pixtral-large-2411": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "moonshotai/kimi-dev-72b": {
      "prompt": 0.29,
      "completion": 1.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "moonshotai/kimi-dev-72b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "moonshotai/kimi-k2": {
      "prompt": 0.55,
      "completion": 2.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "moonshotai/kimi-k2-0905": {
      "prompt": 0.39,
      "completion": 1.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "moonshotai/kimi-k2:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "morph/morph-v3-fast": {
      "prompt": 0.8,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "morph/morph-v3-large": {
      "prompt": 0.9,
      "completion": 1.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "neversleep/llama-3.1-lumimaid-8b": {
      "prompt": 0.09,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "neversleep/noromaid-20b": {
      "prompt": 1,
      "completion": 1.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/deephermes-3-llama-3-8b-preview": {
      "prompt": 0.03,
      "completion": 0.11,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/deephermes-3-llama-3-8b-preview:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/deephermes-3-mistral-24b-preview": {
      "prompt": 0.15,
      "completion": 0.59,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/hermes-3-llama-3.1-405b": {
      "prompt": 1,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/hermes-3-llama-3.1-70b": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/hermes-4-405b": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nousresearch/hermes-4-70b": {
      "prompt": 0.11,
      "completion": 0.38,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nvidia/llama-3.1-nemotron-70b-instruct": {
      "prompt": 0.6,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nvidia/llama-3.1-nemotron-ultra-253b-v1": {
      "prompt": 0.6,
      "completion": 1.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nvidia/llama-3.3-nemotron-super-49b-v1.5": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nvidia/nemotron-nano-9b-v2": {
      "prompt": 0.04,
      "completion": 0.16,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "nvidia/nemotron-nano-9b-v2:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/chatgpt-4o-latest": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/codex-mini": {
      "prompt": 1.5,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/codex-mini-latest": {
      "prompt": 1.5,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-3.5-turbo": {
      "prompt": 0.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-3.5-turbo-0613": {
      "prompt": 1,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-3.5-turbo-16k": {
      "prompt": 3,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-3.5-turbo-instruct": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-0314": {
      "prompt": 30,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-1106-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-turbo": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-turbo-preview": {
      "prompt": 10,
      "completion": 30,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4.1": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4.1-mini": {
      "prompt": 0.4,
      "completion": 1.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4.1-nano": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-2024-05-13": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-2024-08-06": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-2024-11-20": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-audio-preview": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-mini": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-mini-2024-07-18": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-mini-search-preview": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o-search-preview": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4o:extended": {
      "prompt": 6,
      "completion": 18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-chat": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-codex": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-image": {
      "prompt": 10,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-image-mini": {
      "prompt": 2.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-mini": {
      "prompt": 0.25,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-nano": {
      "prompt": 0.05,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5-pro": {
      "prompt": 15,
      "completion": 120,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5.1": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5.1-chat-latest": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5.1-codex": {
      "prompt": 1.25,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-5.1-codex-mini": {
      "prompt": 0.25,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-oss-20b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o1": {
      "prompt": 15,
      "completion": 60,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o1-mini": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o1-mini-2024-09-12": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o1-pro": {
      "prompt": 150,
      "completion": 600,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o3": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o3-deep-research": {
      "prompt": 10,
      "completion": 40,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o3-mini": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o3-mini-high": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o3-pro": {
      "prompt": 20,
      "completion": 80,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o4-mini": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o4-mini-deep-research": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/o4-mini-high": {
      "prompt": 1.1,
      "completion": 4.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "opengvlab/internvl3-78b": {
      "prompt": 0.07,
      "completion": 0.26,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openrouter/auto": {
      "prompt": -1e6,
      "completion": -1e6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "perplexity/sonar": {
      "prompt": 1,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "perplexity/sonar-deep-research": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "perplexity/sonar-pro": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "perplexity/sonar-reasoning": {
      "prompt": 1,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "perplexity/sonar-reasoning-pro": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2.5-72b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2.5-7b-instruct": {
      "prompt": 0.04,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2.5-coder-32b-instruct": {
      "prompt": 0.04,
      "completion": 0.16,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2.5-coder-32b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-2.5-vl-7b-instruct": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-max": {
      "prompt": 1.6,
      "completion": 6.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-plus": {
      "prompt": 0.4,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-plus-2025-07-28": {
      "prompt": 0.4,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-plus-2025-07-28:thinking": {
      "prompt": 0.4,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-turbo": {
      "prompt": 0.05,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-vl-max": {
      "prompt": 0.8,
      "completion": 3.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen-vl-plus": {
      "prompt": 0.21,
      "completion": 0.63,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen2.5-coder-7b-instruct": {
      "prompt": 0.03,
      "completion": 0.09,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen2.5-vl-32b-instruct": {
      "prompt": 0.05,
      "completion": 0.22,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen2.5-vl-32b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen2.5-vl-72b-instruct": {
      "prompt": 0.08,
      "completion": 0.33,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen2.5-vl-72b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-14b": {
      "prompt": 0.05,
      "completion": 0.22,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-14b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-235b-a22b": {
      "prompt": 0.18,
      "completion": 0.54,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-235b-a22b-2507": {
      "prompt": 0.08,
      "completion": 0.55,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-235b-a22b-thinking-2507": {
      "prompt": 0.11,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-235b-a22b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-30b-a3b": {
      "prompt": 0.06,
      "completion": 0.22,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-30b-a3b-instruct-2507": {
      "prompt": 0.08,
      "completion": 0.33,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-30b-a3b-thinking-2507": {
      "prompt": 0.08,
      "completion": 0.29,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-30b-a3b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-4b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-8b": {
      "prompt": 0.035,
      "completion": 0.138,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-8b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-coder": {
      "prompt": 0.22,
      "completion": 0.95,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-coder-30b-a3b-instruct": {
      "prompt": 0.06,
      "completion": 0.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-coder-flash": {
      "prompt": 0.3,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-coder-plus": {
      "prompt": 1,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-coder:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-max": {
      "prompt": 1.2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-next-80b-a3b-instruct": {
      "prompt": 0.1,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-next-80b-a3b-thinking": {
      "prompt": 0.14,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-vl-235b-a22b-instruct": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-vl-235b-a22b-thinking": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-vl-30b-a3b-instruct": {
      "prompt": 0.2,
      "completion": 0.7,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-vl-30b-a3b-thinking": {
      "prompt": 0.2,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-vl-8b-instruct": {
      "prompt": 0.08,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwen3-vl-8b-thinking": {
      "prompt": 0.18,
      "completion": 2.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "qwen/qwq-32b": {
      "prompt": 0.15,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "raifle/sorcererlm-8x22b": {
      "prompt": 4.5,
      "completion": 4.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "relace/relace-apply-3": {
      "prompt": 0.85,
      "completion": 1.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3-euryale-70b": {
      "prompt": 1.48,
      "completion": 1.48,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3-lunaris-8b": {
      "prompt": 0.04,
      "completion": 0.05,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3.1-70b-hanami-x1": {
      "prompt": 3,
      "completion": 3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3.1-euryale-70b": {
      "prompt": 0.65,
      "completion": 0.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sao10k/l3.3-euryale-70b": {
      "prompt": 0.65,
      "completion": 0.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "shisa-ai/shisa-v2-llama3.3-70b": {
      "prompt": 0.05,
      "completion": 0.22,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "shisa-ai/shisa-v2-llama3.3-70b:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "stepfun-ai/step3": {
      "prompt": 0.57,
      "completion": 1.42,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "switchpoint/router": {
      "prompt": 0.85,
      "completion": 3.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "tencent/hunyuan-a13b-instruct": {
      "prompt": 0.03,
      "completion": 0.03,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "tencent/hunyuan-a13b-instruct:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thedrummer/anubis-70b-v1.1": {
      "prompt": 0.65,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thedrummer/cydonia-24b-v4.1": {
      "prompt": 0.3,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thedrummer/rocinante-12b": {
      "prompt": 0.17,
      "completion": 0.43,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thedrummer/skyfall-36b-v2": {
      "prompt": 0.08,
      "completion": 0.33,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thedrummer/unslopnemo-12b": {
      "prompt": 0.4,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thudm/glm-4.1v-9b-thinking": {
      "prompt": 0.035,
      "completion": 0.138,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "thudm/glm-z1-32b": {
      "prompt": 0.05,
      "completion": 0.22,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "tngtech/deepseek-r1t-chimera": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "tngtech/deepseek-r1t-chimera:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "tngtech/deepseek-r1t2-chimera": {
      "prompt": 0.3,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "tngtech/deepseek-r1t2-chimera:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "undi95/remm-slerp-l2-13b": {
      "prompt": 0.45,
      "completion": 0.65,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-3": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-3-beta": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-3-mini": {
      "prompt": 0.3,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-3-mini-beta": {
      "prompt": 0.3,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-4": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-4-fast": {
      "prompt": 0.2,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "x-ai/grok-code-fast-1": {
      "prompt": 0.2,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "z-ai/glm-4-32b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "z-ai/glm-4.5": {
      "prompt": 0.3,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "z-ai/glm-4.5-air": {
      "prompt": 0.13,
      "completion": 0.85,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "z-ai/glm-4.5-air:free": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "z-ai/glm-4.5v": {
      "prompt": 0.6,
      "completion": 1.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "z-ai/glm-4.6": {
      "prompt": 0.5,
      "completion": 1.75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sonar": {
      "prompt": 1,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sonar-deep-research": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sonar-pro": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sonar-reasoning": {
      "prompt": 1,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "sonar-reasoning-pro": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "allenai/OLMo-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "allenai/OLMo-7B-Instruct": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "allenai/OLMo-7B-Twin-2T": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Austism/chronos-hermes-13b": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "codellama/CodeLlama-13b-Instruct-hf": {
      "prompt": 0.225,
      "completion": 0.225,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "codellama/CodeLlama-34b-Instruct-hf": {
      "prompt": 0.776,
      "completion": 0.776,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "codellama/CodeLlama-70b-Instruct-hf": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "codellama/CodeLlama-7b-Instruct-hf": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek-ai/deepseek-coder-33b-instruct": {
      "prompt": 0.8,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek-ai/DeepSeek-R1": {
      "prompt": 3,
      "completion": 7,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek-ai/DeepSeek-R1-0528-tput": {
      "prompt": 0.55,
      "completion": 2.19,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek-ai/DeepSeek-V3": {
      "prompt": 1.25,
      "completion": 1.25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "garage-bAInd/Platypus2-70B-instruct": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-2b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-2b-it": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-7b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-7b-it": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Gryphe/MythoMax-L2-13b": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "lmsys/vicuna-13b-v1.5": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "lmsys/vicuna-7b-v1.5": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-2-13b-chat-hf": {
      "prompt": 0.225,
      "completion": 0.225,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-2-70b-chat-hf": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-2-7b-chat-hf": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-3-70b-chat-hf": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-3-8b-chat-hf": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-3.3-70B-Instruct-Turbo": {
      "prompt": 0.88,
      "completion": 0.88,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-4-Maverick-17B-128E-Instruct-FP8": {
      "prompt": 0.27,
      "completion": 0.85,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Llama-4-Scout-17B-16E-Instruct": {
      "prompt": 0.18,
      "completion": 0.59,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3-70B-Instruct-Lite": {
      "prompt": 0.54,
      "completion": 0.54,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3-70B-Instruct-Turbo": {
      "prompt": 0.88,
      "completion": 0.88,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3-8B-Instruct-Lite": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3-8B-Instruct-Turbo": {
      "prompt": 0.18,
      "completion": 0.18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3.1-405B-Instruct-Turbo": {
      "prompt": 5,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo": {
      "prompt": 0.88,
      "completion": 0.88,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3.1-8B-Instruct-Turbo": {
      "prompt": 0.18,
      "completion": 0.18,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta-llama/Meta-Llama-3.3-70B-Instruct-Turbo": {
      "prompt": 0.88,
      "completion": 0.88,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/phi-2": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "microsoft/WizardLM-2-8x22B": {
      "prompt": 1.2,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/Mistral-7B-Instruct-v0.1": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/Mistral-7B-Instruct-v0.2": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/Mistral-7B-v0.1": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/Mixtral-8x22B-Instruct-v0.1": {
      "prompt": 2.4,
      "completion": 2.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/Mixtral-8x7B-Instruct-v0.1": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistralai/Mixtral-8x7B-v0.1": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Nexusflow/NexusRaven-V2-13B": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "NousResearch/Nous-Capybara-7B-V1p9": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "NousResearch/Nous-Hermes-2-Mixtral-8x7B-DPO": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "NousResearch/Nous-Hermes-2-Mixtral-8x7B-SFT": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "NousResearch/Nous-Hermes-2-Yi-34B": {
      "prompt": 0.8,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "NousResearch/Nous-Hermes-llama-2-7b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "NousResearch/Nous-Hermes-Llama2-13b": {
      "prompt": 0.225,
      "completion": 0.225,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Open-Orca/Mistral-7B-OpenOrca": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openchat/openchat-3.5-1210": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-0.5B": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-0.5B-Chat": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-1.8B": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-1.8B-Chat": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-14B": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-14B-Chat": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-4B": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-4B-Chat": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-72B": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen1.5-7B-Chat": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen2.5-72B-Instruct-Turbo": {
      "prompt": 1.2,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen2.5-7B-Instruct-Turbo": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen2.5-Coder-32B-Instruct": {
      "prompt": 0.8,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Qwen/Qwen2.5-VL-72B-Instruct": {
      "prompt": 1.2,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "snorkelai/Snorkel-Mistral-PairRM-DPO": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "teknium/OpenHermes-2-Mistral-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "teknium/OpenHermes-2p5-Mistral-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/alpaca-7b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/GPT-JT-Moderation-6B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/Llama-2-7B-32K-Instruct": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/RedPajama-INCITE-7B-Base": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/RedPajama-INCITE-7B-Chat": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/RedPajama-INCITE-7B-Instruct": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/RedPajama-INCITE-Base-3B-v1": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/RedPajama-INCITE-Chat-3B-v1": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/RedPajama-INCITE-Instruct-3B-v1": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/StripedHyena-Hessian-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "togethercomputer/StripedHyena-Nous-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Undi95/ReMM-SLERP-L2-13B": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "Undi95/Toppy-M-7B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "upstage/SOLAR-10.7B-Instruct-v1.0": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "WizardLM/WizardLM-13B-V1.2": {
      "prompt": 0.3,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "zero-one-ai/Yi-34B": {
      "prompt": 0.8,
      "completion": 0.8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "zero-one-ai/Yi-6B": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/qwen-3-14b": {
      "prompt": 0.08,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/qwen-3-235b": {
      "prompt": 0.2,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/qwen-3-30b": {
      "prompt": 0.1,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/qwen-3-32b": {
      "prompt": 0.1,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "alibaba/qwen3-coder": {
      "prompt": 0.4,
      "completion": 1.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon/nova-lite": {
      "prompt": 0.06,
      "completion": 0.24,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon/nova-micro": {
      "prompt": 0.035,
      "completion": 0.14,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "amazon/nova-pro": {
      "prompt": 0.8,
      "completion": 3.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3-5-haiku": {
      "prompt": 0.8,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3-5-sonnet": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-3-7-sonnet": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-4-opus": {
      "prompt": 15,
      "completion": 75,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "anthropic/claude-4-sonnet": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "cohere/command-r-plus": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "deepseek/deepseek-v3": {
      "prompt": 0.9,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2-0-flash": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2-0-flash-lite": {
      "prompt": 0.075,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2-5-flash": {
      "prompt": 0.3,
      "completion": 2.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2-5-pro": {
      "prompt": 2.5,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.0-flash": {
      "prompt": 0.15,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemini-2.0-flash-lite": {
      "prompt": 0.075,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "google/gemma-2-9b": {
      "prompt": 0.2,
      "completion": 0.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "inception/mercury-coder-small": {
      "prompt": 0.25,
      "completion": 1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-1-70b": {
      "prompt": 0.72,
      "completion": 0.72,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-1-8b": {
      "prompt": 0.05,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-2-11b": {
      "prompt": 0.16,
      "completion": 0.16,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-2-1b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-2-3b": {
      "prompt": 0.15,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-2-90b": {
      "prompt": 0.72,
      "completion": 0.72,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-3-70b": {
      "prompt": 0.72,
      "completion": 0.72,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-70b": {
      "prompt": 0.59,
      "completion": 0.79,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3-8b": {
      "prompt": 0.05,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.1-70b": {
      "prompt": 0.72,
      "completion": 0.72,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.1-8b": {
      "prompt": 0.05,
      "completion": 0.08,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.2-11b": {
      "prompt": 0.16,
      "completion": 0.16,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.2-1b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.2-3b": {
      "prompt": 0.15,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.2-90b": {
      "prompt": 0.72,
      "completion": 0.72,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-3.3-70b": {
      "prompt": 0.72,
      "completion": 0.72,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-4-maverick": {
      "prompt": 0.2,
      "completion": 0.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "meta/llama-4-scout": {
      "prompt": 0.1,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/codestral": {
      "prompt": 0.3,
      "completion": 0.9,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/devstral-small": {
      "prompt": 0.07,
      "completion": 0.28,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/magistral-medium": {
      "prompt": 2,
      "completion": 5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/magistral-small": {
      "prompt": 0.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/ministral-3b": {
      "prompt": 0.04,
      "completion": 0.04,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/ministral-8b": {
      "prompt": 0.1,
      "completion": 0.1,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/mistral-large": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/mistral-saba-24b": {
      "prompt": 0.79,
      "completion": 0.79,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/mistral-small": {
      "prompt": 0.1,
      "completion": 0.3,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/mixtral-8x22b-instruct": {
      "prompt": 1.2,
      "completion": 1.2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/pixtral-12b": {
      "prompt": 0.15,
      "completion": 0.15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mistral/pixtral-large": {
      "prompt": 2,
      "completion": 6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-3-5-turbo": {
      "prompt": 0.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-3-5-turbo-instruct": {
      "prompt": 1.5,
      "completion": 2,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-1": {
      "prompt": 2,
      "completion": 8,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-1-mini": {
      "prompt": 0.4,
      "completion": 1.6,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "openai/gpt-4-1-nano": {
      "prompt": 0.1,
      "completion": 0.4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "vercel/v0-1-0-md": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "vercel/v0-1-5-md": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "vercel/v0-1.0-md": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "vercel/v0-1.5-md": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-2": {
      "prompt": 2,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-2-vision": {
      "prompt": 2,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-3": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-3-fast": {
      "prompt": 5,
      "completion": 25,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-3-mini": {
      "prompt": 0.3,
      "completion": 0.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-3-mini-fast": {
      "prompt": 0.6,
      "completion": 4,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "xai/grok-4": {
      "prompt": 3,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "grok-2-1212": {
      "prompt": 2,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "grok-2-vision-1212": {
      "prompt": 2,
      "completion": 10,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "grok-beta": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "grok-vision-beta": {
      "prompt": 5,
      "completion": 15,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mimo-v2.5-pro": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "mimo-v2.5": {
      "prompt": 0,
      "completion": 0,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    },
    "default": {
      "prompt": 0.5,
      "completion": 1.5,
      "prompt_cache_write": 0,
      "prompt_cache_read": 0
    }
  };

  // src/dashboard.ts
  var allModels = Object.keys(EXACT_MATCH_PRICING).filter((k) => k !== "default").sort();
  var modelOptions = allModels.map((m) => `<option value="${m}">${m}</option>`).join("\n                            ");
  var dashboardHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AgentWatch Dashboard</title>
    <link rel="icon" type="image/svg+xml" href="/favicon.svg">
    <script src="https://cdn.tailwindcss.com"><\/script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"><\/script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: { sans: ['Inter', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] }
                }
            }
        }
    <\/script>
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap" as="style" onload="this.onload=null;this.rel='stylesheet'">
    <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"></noscript>
    <style>
        :root {
            --bg: #060a12; --surface: rgba(10, 14, 22, 0.9); --surface-2: rgba(14, 20, 30, 0.95);
            --border: rgba(255, 255, 255, 0.07); --border-hover: rgba(88,166,255,0.25);
            --text: #E6EDF3; --text-dim: #8B949E; --text-muted: #484F58;
            --accent: #58A6FF;
            --green: #3FB950; --red: #F85149; --amber: #D29922; --cyan: #39D2C0; --purple: #BC8CFF;
        }
        body { background: var(--bg); color: var(--text); font-family: 'Inter', system-ui, sans-serif; position: relative; overflow-x: hidden; }
        body::before { content: ""; position: fixed; inset: 0; background: radial-gradient(ellipse 70% 40% at 50% -5%, rgba(88,166,255,0.12), transparent 55%), radial-gradient(ellipse 50% 30% at 80% 90%, rgba(168,85,247,0.05), transparent 50%); z-index: -1; pointer-events: none; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(88,166,255,0.15); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(88,166,255,0.25); }
        .stat-card {
            background: linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(88,166,255,0.02) 50%, rgba(255,255,255,0.01) 100%);
            backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(88,166,255,0.08);
            border-radius: 16px; padding: 24px;
            transition: all 0.4s cubic-bezier(0.16,1,0.3,1);
            box-shadow: 0 4px 24px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.02) inset, 0 1px 0 rgba(255,255,255,0.05) inset;
            position: relative; overflow: hidden;
        }
        .stat-card::before {
            content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent, rgba(88,166,255,0.3), transparent);
            opacity: 0; transition: opacity 0.4s ease;
        }
        .stat-card:hover { border-color: rgba(88,166,255,0.3); transform: translateY(-3px); box-shadow: 0 12px 40px rgba(88,166,255,0.12), 0 0 0 1px rgba(88,166,255,0.1) inset; }
        .stat-card:hover::before { opacity: 1; }
        .data-table { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 13px; }
        .data-table th { text-align: left; padding: 14px 16px; border-bottom: 1px solid rgba(88,166,255,0.06); color: var(--text-muted); font-weight: 600; font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; cursor: pointer; user-select: none; transition: color 0.2s; }
        .data-table th:hover { color: var(--accent); }
        .data-table td { padding: 14px 16px; border-bottom: 1px solid rgba(255,255,255,0.03); transition: background 0.2s; }
        .data-table tr { transition: background 0.2s ease; }
        .data-table tbody tr:hover td { background: rgba(88,166,255,0.03); }
        .data-table tbody tr:hover td:first-child { border-top-left-radius: 8px; border-bottom-left-radius: 8px; }
        .data-table tbody tr:hover td:last-child { border-top-right-radius: 8px; border-bottom-right-radius: 8px; }
        .provider-badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 600; letter-spacing: 0.03em; }
        .provider-openai { background: rgba(63,185,80,0.12); color: var(--green); border: 1px solid rgba(63,185,80,0.2); }
        .provider-anthropic { background: rgba(188,140,255,0.12); color: var(--purple); border: 1px solid rgba(188,140,255,0.2); }
        .provider-groq { background: rgba(88,166,255,0.12); color: var(--accent); border: 1px solid rgba(88,166,255,0.2); }
        .provider-xai { background: rgba(210,153,34,0.12); color: var(--amber); border: 1px solid rgba(210,153,34,0.2); }
        .provider-gemini { background: rgba(57,210,192,0.12); color: var(--cyan); border: 1px solid rgba(57,210,192,0.2); }
        .provider-azure { background: rgba(88,166,255,0.12); color: var(--accent); border: 1px solid rgba(88,166,255,0.2); }
        .provider-bedrock { background: rgba(255,153,0,0.12); color: #FF9900; border: 1px solid rgba(255,153,0,0.2); }
        .anomaly-card {
            background: linear-gradient(145deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
            backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.06);
            border-radius: 12px; padding: 16px 20px;
            transition: transform 0.25s, box-shadow 0.25s, border-color 0.25s;
        }
        .anomaly-card:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,0,0,0.3); border-color: rgba(255,255,255,0.1); }
        .anomaly-runaway { border-left: 3px solid var(--red); box-shadow: -2px 0 16px rgba(248,81,73,0.12), 0 4px 20px rgba(0,0,0,0.2); }
        .anomaly-warning { border-left: 3px solid var(--amber); box-shadow: -2px 0 16px rgba(210,153,34,0.12), 0 4px 20px rgba(0,0,0,0.2); }
        .chart-container {
            background: linear-gradient(145deg, rgba(255,255,255,0.04) 0%, rgba(88,166,255,0.015) 50%, rgba(255,255,255,0.01) 100%);
            border: 1px solid rgba(88,166,255,0.08);
            border-radius: 16px; padding: 24px;
            backdrop-filter: blur(20px);
            box-shadow: 0 4px 24px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.02) inset, 0 1px 0 rgba(255,255,255,0.05) inset;
            transition: all 0.4s cubic-bezier(0.16,1,0.3,1);
            position: relative; overflow: hidden;
        }
        .chart-container::before {
            content: ""; position: absolute; top: 0; left: 0; right: 0; height: 1px;
            background: linear-gradient(90deg, transparent, rgba(88,166,255,0.25), transparent);
            opacity: 0; transition: opacity 0.4s ease;
        }
        .chart-container:hover {
            border-color: rgba(88,166,255,0.2);
            box-shadow: 0 12px 40px rgba(0,0,0,0.3), 0 0 0 1px rgba(88,166,255,0.08) inset;
            transform: translateY(-2px);
        }
        .chart-container:hover::before { opacity: 1; }
        .bar-chart-bar { transition: height 0.8s cubic-bezier(0.16,1,0.3,1), opacity 0.3s; }
        .bar-chart-bar:hover { opacity: 0.8; }
        .loading { opacity: 0.5; pointer-events: none; transition: opacity 0.3s; }
        .sidebar-link { display: flex; align-items: center; padding: 8px 14px; border-radius: 8px; font-size: 13px; font-weight: 500; color: var(--text-dim); cursor: pointer; transition: all 0.2s ease; margin-bottom: 2px; }
        .sidebar-link:hover { color: var(--text); background: rgba(88,166,255,0.06); }
        .sidebar-link.active { color: #fff; background: rgba(88,166,255,0.1); font-weight: 600; border-left: 2px solid var(--accent); padding-left: 12px; box-shadow: 0 0 12px rgba(88,166,255,0.05); }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulseGlow { 0% { box-shadow: 0 0 0 0 rgba(63, 185, 80, 0.5); } 70% { box-shadow: 0 0 0 6px rgba(63, 185, 80, 0); } 100% { box-shadow: 0 0 0 0 rgba(63, 185, 80, 0); } }
        .fade-in { animation: fadeInUp 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }
        .pulse-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--green); animation: pulseGlow 2s infinite; box-shadow: 0 0 8px rgba(63,185,80,0.4); }
        @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        .skeleton { background: linear-gradient(90deg, var(--surface-2) 25%, rgba(255,255,255,0.04) 50%, var(--surface-2) 75%); background-size: 200% 100%; animation: shimmer 1.5s ease-in-out infinite; border-radius: 8px; }
        .skeleton-text { height: 14px; width: 80px; }
        .skeleton-number { height: 28px; width: 60px; }
        .skeleton-bar { height: 200px; width: 100%; }
        
        body.pro-theme { --accent: #D29922; }
        body.pro-theme .stat-card {
            background: linear-gradient(145deg, rgba(210,153,34,0.05) 0%, rgba(255,255,255,0.01) 100%);
            border-color: rgba(210,153,34,0.15);
        }
        body.pro-theme .stat-card:hover { border-color: rgba(210,153,34,0.35); box-shadow: 0 12px 40px rgba(210,153,34,0.1); }
        body.pro-theme .stat-card::before { background: linear-gradient(90deg, transparent, rgba(210,153,34,0.4), transparent); }
        body.pro-theme header { border-bottom: 1px solid rgba(210,153,34,0.2) !important; box-shadow: 0 4px 30px rgba(210,153,34,0.06); }
        body.pro-theme .logo-icon { background: rgba(210,153,34,0.1) !important; border: 1px solid rgba(210,153,34,0.25) !important; }
        body.pro-theme .pro-badge { display: inline-flex !important; }
        body.starter-theme { --accent: #39D2C0; }
        body.starter-theme .stat-card {
            background: linear-gradient(145deg, rgba(57,210,192,0.05) 0%, rgba(255,255,255,0.01) 100%);
            border-color: rgba(57,210,192,0.12);
        }
        body.starter-theme .stat-card:hover { border-color: rgba(57,210,192,0.3); box-shadow: 0 12px 40px rgba(57,210,192,0.08); }
        body.starter-theme .stat-card::before { background: linear-gradient(90deg, transparent, rgba(57,210,192,0.35), transparent); }
        body.starter-theme header { border-bottom: 1px solid rgba(57,210,192,0.15) !important; box-shadow: 0 4px 30px rgba(57,210,192,0.04); }
        body.starter-theme .logo-icon { background: rgba(57,210,192,0.08) !important; border: 1px solid rgba(57,210,192,0.2) !important; }
        body.enterprise-theme { --accent: #A855F7; }
        body.enterprise-theme .stat-card {
            background: linear-gradient(145deg, rgba(168,85,247,0.05) 0%, rgba(255,255,255,0.01) 100%);
            border-color: rgba(168,85,247,0.18);
        }
        body.enterprise-theme .stat-card:hover { border-color: rgba(168,85,247,0.35); box-shadow: 0 12px 40px rgba(168,85,247,0.12); }
        body.enterprise-theme .stat-card::before { background: linear-gradient(90deg, transparent, rgba(168,85,247,0.4), transparent); }
        body.enterprise-theme header { border-bottom: 1px solid rgba(168,85,247,0.3) !important; box-shadow: 0 4px 30px rgba(168,85,247,0.08); }
        body.enterprise-theme .logo-icon {
            background: rgba(168,85,247,0.15) !important;
            border: 1px solid rgba(168,85,247,0.4) !important;
        }
        body.enterprise-theme .pro-badge {
            display: inline-flex !important;
            background: rgba(168,85,247,0.15) !important;
            border: 1px solid rgba(168,85,247,0.4) !important;
            color: #A855F7 !important;
        }
        .pro-badge { display: none; }
        body.pro-theme .pro-badge, body.starter-theme .pro-badge, body.enterprise-theme .pro-badge { display: inline-flex; }
        body:not(.pro-theme) .pro-feature { display: none !important; }

        /* Toast Notifications */
        .toast-container { position: fixed; bottom: 16px; right: 16px; z-index: 9999; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
        .toast { pointer-events: auto; padding: 12px 16px; border-radius: 10px; font-size: 13px; font-weight: 500; backdrop-filter: blur(12px); border: 1px solid; animation: toastIn 0.3s cubic-bezier(0.16,1,0.3,1); max-width: 360px; display: flex; align-items: center; gap: 10px; box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
        .toast.success { background: rgba(63,185,80,0.12); border-color: rgba(63,185,80,0.25); color: var(--green); }
        .toast.error { background: rgba(248,81,73,0.12); border-color: rgba(248,81,73,0.25); color: var(--red); }
        .toast.warning { background: rgba(210,153,34,0.12); border-color: rgba(210,153,34,0.25); color: var(--amber); }
        .toast.info { background: rgba(88,166,255,0.12); border-color: rgba(88,166,255,0.25); color: var(--accent); }
        .toast.exit { animation: toastOut 0.3s ease-in forwards; }
        @keyframes toastIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes toastOut { to { opacity: 0; transform: translateX(20px); } }

        /* Unsaved changes indicator */
        .unsaved-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--amber); display: inline-block; animation: pulseGlow 2s infinite; }

        /* Confirmation modal */
        .confirm-overlay { position: fixed; inset: 0; z-index: 9998; background: rgba(5,7,10,0.85); backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; animation: fadeInUp 0.2s ease; }
        .confirm-box { background: var(--surface-2); border: 1px solid var(--border); border-radius: 14px; padding: 28px; max-width: 400px; width: 90%; box-shadow: 0 24px 64px rgba(0,0,0,0.5); }
    </style>
</head>
<body class="min-h-screen flex flex-col md:flex-row text-[13px] bg-[var(--bg)]">
    <div id="toastContainer" class="toast-container"></div>
    <!-- Sidebar -->
    <aside class="w-full md:w-64 shrink-0 flex flex-col border-b md:border-b-0 md:border-r border-[var(--border)] relative md:sticky top-0 md:h-screen h-auto z-40" style="background:var(--surface);">
        <div class="h-14 flex items-center justify-between px-4 border-b border-[var(--border)]">
            <a href="/" class="flex items-center gap-2 hover:opacity-80 transition-opacity" style="text-decoration:none;">
                <div class="logo-icon flex items-center justify-center rounded-lg" style="width:28px;height:28px;background:rgba(96,165,250,0.08);border:1px solid rgba(96,165,250,0.2);">
                    <svg width="18" height="18" viewBox="0 0 100 100" fill="white">
                        <path d="M50 12 L64 40 L36 40 Z"/>
                        <path d="M15 48 L48 48 L50 52 L52 48 L85 48 L85 60 L74 60 L86 84 L70 84 L58 60 L42 60 L30 84 L14 84 L26 60 L15 60 Z"/>
                    </svg>
                </div>
                <span class="font-bold tracking-tight text-white flex items-center text-sm">
                    Agent<span style="color:var(--accent);">Watch</span>
                    <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span>
                </span>
            </a>
            <button onclick="document.getElementById('sidebarMenu').classList.toggle('hidden')" class="md:hidden p-2 text-[var(--text-muted)] hover:text-white transition-colors">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
            </button>
        </div>

        <div id="sidebarMenu" class="hidden md:block flex-1 overflow-y-auto px-3 py-4 md:py-0 md:pb-4 space-y-6">
            <div>
                <div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Observe</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link active" onclick="showTab('sessions',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>Sessions</div>
                    <div class="sidebar-link" onclick="showTab('trend',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>Spend Trend</div>
                    <div class="sidebar-link" onclick="showTab('providers',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>Providers</div>
                    <div class="sidebar-link" onclick="showTab('teams',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>Spend by Team</div>
                    <div class="sidebar-link" onclick="showTab('advancedAnalytics',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>Advanced Analytics \u2726</div>
                </div>
            </div>

            <div>
                <div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Protect & Control</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link" onclick="showTab('policies',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>Policies \u2726</div>
                    <div class="sidebar-link" onclick="showTab('anomalies',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>Anomalies \u2726</div>
                    <div class="sidebar-link" onclick="showTab('budgets',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>Teams & Budgets \u2726</div>
                    <div class="sidebar-link" onclick="showTab('keys',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>Access Control \u2726</div>
                    <div class="sidebar-link" onclick="showTab('audit',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>Audit Logs \u2726</div>
                    <div class="sidebar-link" onclick="showTab('enterprise',this)" style="display:none" id="enterpriseTab"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>Enterprise Hub \u2726</div>
                </div>
            </div>
            
            <div>
                <div class="px-2 mb-2 text-[11px] font-semibold tracking-wider uppercase" style="color:var(--text-muted);">Account</div>
                <div class="space-y-0.5">
                    <div class="sidebar-link" onclick="showTab('billing',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>Billing</div>
                    <div class="sidebar-link" onclick="showTab('settings',this)"><svg class="w-4 h-4 mr-2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>Settings</div>
                </div>
            </div>
        </div>
    </aside>

    <!-- Main Content -->
    <main class="flex-1 flex flex-col min-w-0">
        <header class="h-14 flex items-center justify-between px-6 border-b border-[var(--border)] sticky top-0 z-50" style="background:rgba(8,10,18,0.95);backdrop-filter:blur(12px);">
            <div class="flex items-center gap-3">
                <span class="text-[10px] font-mono px-2 py-0.5 rounded" style="background:rgba(63,185,80,0.1);border:1px solid rgba(63,185,80,0.2);color:var(--green);">DASHBOARD / <span id="currentSectionTitle">SESSIONS</span></span>
                <span id="govModeIndicator" class="text-[10px] font-mono px-2 py-0.5 rounded hidden" style="border:1px solid;"></span>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <div id="refreshCountdown" class="hidden sm:flex items-center gap-1.5">
                    <div class="pulse-dot" style="width:6px;height:6px;"></div>
                    <span class="text-[10px] font-mono" style="color:var(--text-muted);">Live</span>
                    <span id="countdownTimer" class="text-[10px] font-mono" style="color:var(--text-muted);">30s</span>
                </div>
                <span id="unsavedDot" class="unsaved-dot" style="display:none;" title="Unsaved changes"></span>
                <span id="lastUpdated" class="hidden sm:inline text-[11px] font-mono" style="color:var(--text-muted);"></span>
                <span id="keyDisplay" class="hidden sm:inline text-[11px] font-mono px-2 py-1 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-muted);"></span>
                <button id="logoutBtn" onclick="logout()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(248,81,73,0.1);border:1px solid rgba(248,81,73,0.2);color:var(--red);cursor:pointer;">Sign Out</button>
                <button onclick="refreshAll()" class="text-[11px] sm:text-[12px] px-2 sm:px-3 py-1.5 rounded" style="background:rgba(255,255,255,0.05);border:1px solid var(--border);color:var(--text-dim);cursor:pointer;">Refresh</button>
            </div>
        </header>

        <div class="p-6 max-w-7xl mx-auto w-full">
            <!-- Summary Stats -->
            <div id="summaryGrid" class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 fade-in">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2 stat-label" style="color:var(--text-muted);">Total Spend</div>
                    <div class="flex items-end justify-between gap-2">
                        <div class="text-2xl font-bold stat-value" style="color:var(--text);" id="statCost">--</div>
                        <div id="sparkCost" class="opacity-60"></div>
                    </div>
                    <div id="trendCost" class="text-[10px] font-mono mt-1" style="color:var(--text-muted);"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2 stat-label" style="color:var(--text-muted);">Requests</div>
                    <div class="flex items-end justify-between gap-2">
                        <div class="text-2xl font-bold stat-value" style="color:var(--text);" id="statRequests">--</div>
                        <div id="sparkRequests" class="opacity-60"></div>
                    </div>
                    <div id="trendRequests" class="text-[10px] font-mono mt-1" style="color:var(--text-muted);"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2 stat-label" style="color:var(--text-muted);">Sessions</div>
                    <div class="flex items-end justify-between gap-2">
                        <div class="text-2xl font-bold stat-value" style="color:var(--text);" id="statSessions">--</div>
                        <div id="sparkSessions" class="opacity-60"></div>
                    </div>
                    <div id="trendSessions" class="text-[10px] font-mono mt-1" style="color:var(--text-muted);"></div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2 stat-label" style="color:var(--text-muted);">Error Rate</div>
                    <div class="flex items-end justify-between gap-2">
                        <div class="text-2xl font-bold stat-value" style="color:var(--text);" id="statErrors">--</div>
                        <div id="sparkErrors" class="opacity-60"></div>
                    </div>
                    <div id="trendErrors" class="text-[10px] font-mono mt-1" style="color:var(--text-muted);"></div>
                </div>
            </div>

        <!-- Sessions Tab -->
        <div id="tab-sessions" class="fade-in">
            <div class="chart-container overflow-x-auto">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Session Cost Breakdown</div>
                    <div class="text-[11px] font-mono" style="color:var(--text-muted);">Last 7 days</div>
                </div>
                <table class="data-table" id="sessionsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('sessionsTable',0)">Session</th>
                            <th onclick="sortTable('sessionsTable',1)">Team</th>
                            <th onclick="sortTable('sessionsTable',2)">Provider</th>
                            <th onclick="sortTable('sessionsTable',3)">Model</th>
                            <th onclick="sortTable('sessionsTable',4,'num')">Cost</th>
                            <th onclick="sortTable('sessionsTable',5,'num')">Requests</th>
                            <th onclick="sortTable('sessionsTable',6,'num')">Tokens</th>
                        </tr>
                    </thead>
                    <tbody id="sessionsBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>

            <!-- Governance Timeline -->
            <div class="chart-container overflow-x-auto mt-6">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Governance Timeline</div>
                    <div class="flex items-center gap-2">
                        <input type="text" id="timelineSessionId" placeholder="Session ID" class="bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-1.5 text-[11px] font-mono focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);width:200px;">
                        <button onclick="loadTimeline()" class="px-3 py-1.5 rounded text-[11px] font-semibold" style="background:var(--accent);color:#080A12;">Load Timeline</button>
                    </div>
                </div>
                <div id="timelineContent" class="text-[13px]" style="color:var(--text-dim);">
                    <p>Enter a session ID above to see the governance timeline \u2014 what was allowed, warned, and blocked.</p>
                </div>
            </div>
        </div>

        <!-- Policies Tab -->
        <div id="tab-policies" class="hidden fade-in relative" style="min-height: 400px;">
            <div id="policiesPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Enforce strict limits on specific models, teams, and endpoints with granular policies.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-lg font-bold">Policy Enforcement</h2>
                    <p class="text-[13px] text-[var(--text-dim)]">Create rules to block or alert on specific requests.</p>
                </div>
                <button onclick="document.getElementById('createPolicyModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-sm font-semibold flex items-center gap-2" style="background:var(--accent);color:#080A12;">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg> Create Policy
                </button>
            </div>
            
            <div class="chart-container overflow-x-auto">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Policy Name</th>
                            <th>Action</th>
                            <th>Condition</th>
                            <th>Created</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody id="policiesBody">
                        <tr><td colspan="5" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Create Policy Modal -->
        <div id="createPolicyModal" class="hidden fixed inset-0 z-50 flex items-center justify-center fade-in" style="background:rgba(5,7,10,0.85);backdrop-filter:blur(8px);">
            <div class="stat-card w-full max-w-md transform transition-all scale-95 origin-center" style="animation: fadeInUp 0.3s cubic-bezier(0.16,1,0.3,1) forwards;">
                <h3 class="text-lg font-bold mb-4">Create New Policy</h3>
                <div class="mb-4">
                    <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Policy Name</label>
                    <input type="text" id="newPolicyName" placeholder="e.g. Block expensive models" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
                </div>
                <div class="mb-4">
                    <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Match Model (Optional)</label>
                    <select id="newPolicyModel" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
                        <option value="">Any Model (Apply to all)</option>
                        ${modelOptions}
                    </select>
                </div>
                <div class="mb-6">
                    <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Action</label>
                    <select id="newPolicyAction" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
                        <option value="block">Block Request</option>
                        <option value="alert">Alert Only</option>
                    </select>
                </div>
                <div class="flex justify-end gap-3">
                    <button onclick="document.getElementById('createPolicyModal').classList.add('hidden')" class="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white">Cancel</button>
                    <button onclick="window.createPolicy()" class="px-4 py-2 text-sm font-semibold rounded" style="background:var(--accent);color:#080A12;">Save Policy</button>
                </div>
            </div>
        </div>

        <!-- Anomalies Tab -->
        <div id="tab-anomalies" class="hidden fade-in relative" style="min-height: 400px;">
            <div id="anomaliesPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Detect runaway agents and quadratic loops automatically with custom anomaly rules.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            <div class="space-y-3" id="anomaliesList">
                <div class="text-center py-8" style="color:var(--text-muted);">Loading...</div>
            </div>
        </div>

        <!-- Spend Trend Tab -->
        <div id="tab-trend" class="hidden fade-in">
            <div class="chart-container">
                <div class="flex items-center justify-between mb-6">
                    <div class="text-sm font-semibold">Monthly Spend</div>
                </div>
                <div id="trendChart" class="flex items-end gap-2" style="height:200px;">
                    <div class="text-center w-full py-8" style="color:var(--text-muted);">Loading...</div>
                </div>
            </div>
        </div>

    <div id="createTeamModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-sm">
            <h3 class="text-lg font-bold mb-4">Create New Team</h3>
            <div class="mb-6">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team Name</label>
                <input type="text" id="newExplicitTeamName" class="w-full bg-[var(--surface)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright); background: rgba(0,0,0,0.2);">
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('createTeamModal').classList.add('hidden')" class="px-4 py-2 text-sm text-[var(--text-muted)] hover:text-white">Cancel</button>
                <button onclick="window.createTeam()" class="px-4 py-2 text-sm font-semibold rounded" style="background:var(--accent);color:#080A12;">Create Team</button>
            </div>
        </div>
    </div>

    <!-- Login Screen -->
        <div id="tab-providers" class="hidden fade-in">
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="providersTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('providersTable',0)">Provider</th>
                            <th onclick="sortTable('providersTable',1)">Top Model</th>
                            <th onclick="sortTable('providersTable',2,'num')">Total Cost</th>
                            <th onclick="sortTable('providersTable',3,'num')">Requests</th>
                            <th onclick="sortTable('providersTable',4,'num')">Avg Latency</th>
                            <th onclick="sortTable('providersTable',5,'num')">Avg Proxy Overhead</th>
                            <th onclick="sortTable('providersTable',6,'num')">Errors</th>
                        </tr>
                    </thead>
                    <tbody id="providersBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Teams Tab -->
        <div id="tab-teams" class="hidden fade-in">
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="teamsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('teamsTable',0)">Team</th>
                            <th onclick="sortTable('teamsTable',1,'num')">Requests</th>
                            <th onclick="sortTable('teamsTable',2,'num')">Total Tokens</th>
                            <th onclick="sortTable('teamsTable',3,'num')">Total Cost</th>
                        </tr>
                    </thead>
                    <tbody id="teamsBody">
                        <tr><td colspan="4" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Team Budgets Tab -->
        <div id="tab-budgets" class="hidden fade-in relative">
            <div id="budgetsPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Set hard spending limits for specific teams to prevent budget overruns.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Registered Teams</div>
                <button onclick="document.getElementById('createTeamModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold border border-[var(--border)] hover:bg-[var(--surface-2)]">+ Create Team</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="manageTeamsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('manageTeamsTable',0)">Team Name</th>
                            <th onclick="sortTable('manageTeamsTable',1)">Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="manageTeamsBody">
                        <tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">No teams configured</td></tr>
                    </tbody>
                </table>
            </div>

            <div class="flex justify-between items-center mb-4 mt-8">
                <div class="text-sm font-semibold">Team Budgets \u2726</div>
                <button onclick="document.getElementById('budgetModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Set Budget</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="budgetsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('budgetsTable',0)">Team</th>
                            <th onclick="sortTable('budgetsTable',1,'num')">Budget (USD)</th>
                            <th onclick="sortTable('budgetsTable',2,'num')">Current Spend</th>
                            <th onclick="sortTable('budgetsTable',3,'num')">% Used</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="budgetsBody">
                        <tr><td colspan="5" class="text-center py-8" style="color:var(--text-muted);">No budgets configured</td></tr>
                    </tbody>
                </table>
            </div>

            <div class="flex justify-between items-center mb-4 mt-8">
                <div class="text-sm font-semibold">Agent Budgets \u2726</div>
                <button onclick="document.getElementById('agentBudgetModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Set Agent Budget</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table" id="agentBudgetsTable">
                    <thead>
                        <tr>
                            <th onclick="sortTable('agentBudgetsTable',0)">Team</th>
                            <th onclick="sortTable('agentBudgetsTable',1)">Agent</th>
                            <th onclick="sortTable('agentBudgetsTable',2,'num')">Budget (USD)</th>
                            <th onclick="sortTable('agentBudgetsTable',3,'num')">Current Spend</th>
                            <th onclick="sortTable('agentBudgetsTable',4,'num')">% Used</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="agentBudgetsBody">
                        <tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No agent budgets configured</td></tr>
                    </tbody>
                </table>
            </div>
        </div>


        <!-- Access Control Tab -->
        <div id="tab-keys" class="hidden fade-in relative">
            <div id="keysPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Create multiple API keys with fine-grained access control and provider routing.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            <div class="flex justify-between items-center mb-4">
                <div class="text-sm font-semibold">Developer Keys \u2726</div>
                <button onclick="document.getElementById('keyModal').classList.remove('hidden')" class="px-3 py-1.5 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">+ Generate Key</button>
            </div>
            <div class="chart-container overflow-x-auto">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Team ID</th>
                            <th>Key Prefix</th>
                            <th>Status</th>
                            <th>Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="keysBody">
                        <tr><td colspan="6" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Audit Logs Tab -->
        <div id="tab-audit" class="hidden fade-in mt-8 relative">
            <div id="auditPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Access comprehensive audit logs of all configuration changes and security events.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            <div class="chart-container overflow-x-auto">
                <div class="flex items-center justify-between mb-4">
                    <div class="text-sm font-semibold">Audit Logs \u2726</div>
                </div>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Action</th>
                            <th>Details</th>
                            <th>Date</th>
                        </tr>
                    </thead>
                    <tbody id="auditBody">
                        <tr><td colspan="3" class="text-center py-8" style="color:var(--text-muted);">Loading...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Billing Tab -->
        <div id="tab-billing" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Billing & Subscription</div>
                <div class="px-3 py-1.5 rounded-full text-[11px] font-mono border border-[var(--border)] bg-[rgba(255,255,255,0.02)] text-[var(--text-dim)]">Current Plan: <span id="currentPlan" class="text-white font-semibold">Free Tier</span></div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="chart-container relative overflow-hidden" id="billingUpgradeContainer">
                    <div id="dashboardPromoBanner" class="hidden mb-4 p-3 rounded-lg text-[12px] flex items-center gap-2" style="background:rgba(255,107,53,0.08);border:1px solid rgba(255,107,53,0.25);">
                        <span class="text-base">\u{1F389}</span>
                        <span class="text-[var(--text-dim)]">Product Hunt Launch \u2014 <strong class="text-[#FF6B35]">50% OFF</strong> first month with code <code class="px-1.5 py-0.5 rounded text-[11px] font-bold bg-[rgba(255,107,53,0.15)] text-[#FF6B35]">PH50</code></span>
                    </div>
                    <h3 class="text-lg font-bold mb-2">Upgrade Plan</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-6">Upgrade to the Pro tier for Advanced Analytics, 500,000 requests/mo, caching, and failover routing.</p>
                    
                    <div class="border border-[var(--border)] rounded-xl p-5 mb-6 relative overflow-hidden bg-[rgba(255,255,255,0.02)]">
                        <div class="flex justify-between items-center mb-4">
                            <div>
                                <h4 class="text-lg font-bold text-[var(--text)]">Pro Plan</h4>
                                <p class="text-xs text-[var(--text-muted)]">Billed monthly</p>
                            </div>
                            <div class="text-right">
                                <span id="dashboardPromoPrice" class="hidden text-sm text-[#FF6B35] font-bold mr-2 line-through">$99</span>
                                <span id="dashboardDiscountedPrice" class="hidden text-2xl font-bold text-[var(--green)]">$49.50</span>
                                <span id="dashboardNormalPrice" class="text-2xl font-bold text-[var(--accent)]">$99</span>
                                <span class="text-xs text-[var(--text-muted)]">/mo</span>
                            </div>
                        </div>
                        <ul class="space-y-2 text-[13px] text-[var(--text-dim)]">
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> 500,000 Requests / mo</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Advanced Dashboard Analytics</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Edge Prompt Caching</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Provider Failover Routing</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Quadratic Loop Detection</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Real-time Slack Webhooks</li>
                            <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Custom Anomaly Rules</li>
                        </ul>
                    </div>

                    <div id="dashboardPromoInput" class="hidden mb-4">
                        <div class="flex gap-2">
                            <input type="text" id="dashboardPromoCodeInput" placeholder="Promo code" class="flex-1 px-3 py-2 rounded-lg text-[13px] bg-[var(--surface-2)] border border-[var(--border)] text-[var(--text)] focus:outline-none focus:border-[var(--accent)]">
                            <button id="dashboardPromoApplyBtn" class="px-4 py-2 rounded-lg text-[13px] font-semibold bg-[var(--accent)] text-[#080A12] hover:opacity-90 transition-opacity">Apply</button>
                        </div>
                        <p id="dashboardPromoError" class="text-[12px] text-[var(--red)] mt-1 hidden"></p>
                    </div>

                    <div class="flex flex-col gap-3">
                        <button onclick="payWithRazorpay()" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--accent);color:#080A12;">
                            Subscribe securely with Razorpay
                        </button>
                    </div>
                    <div id="paymentStatus" class="mt-4 text-xs font-mono text-center h-4"></div>
                </div>

                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Monthly Usage</h3>
                    <div class="space-y-3">
                        <div>
                            <div class="flex justify-between text-[12px] mb-1">
                                <span class="text-[var(--text-dim)]">API Requests</span>
                                <span id="usageCount" class="text-[var(--text-muted)]">\u2014 / \u2014</span>
                            </div>
                            <div class="w-full h-2 bg-[var(--surface-2)] rounded-full overflow-hidden">
                                <div id="usageBar" class="h-full rounded-full transition-all" style="width: 0%; background: var(--accent);"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Payment History</h3>
                    <div id="paymentHistoryContent" class="flex flex-col items-center justify-center h-40 text-center">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="mb-3 opacity-30">
                            <rect x="2" y="5" width="20" height="14" rx="2"></rect>
                            <line x1="2" y1="10" x2="22" y2="10"></line>
                        </svg>
                        <p class="text-[12px] text-[var(--text-dim)]">No recent payments found.</p>
                        <p class="text-[11px] text-[var(--text-muted)] mt-1">Your transaction history will appear here.</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Enterprise Tab -->
        <div id="tab-enterprise" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Enterprise Features</div>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SLA Status</h3>
                    <div id="slaStatus" class="space-y-3">
                        <div class="text-[12px] text-[var(--text-muted)]">Loading SLA data...</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SOC 2 Compliance</h3>
                    <div class="space-y-3">
                        <a href="#" onclick="downloadSoc2(event)" class="block px-4 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] transition-colors text-[13px]" style="color:var(--text);">Download SOC 2 Evidence Export</a>
                        <div class="text-[11px] text-[var(--text-muted)]">Generates a compliance evidence pack with access logs, auth events, and control status.</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">SSO Configuration</h3>
                    <div id="ssoStatus" class="space-y-3">
                        <div class="text-[12px] text-[var(--text-muted)]">Loading SSO config...</div>
                    </div>
                </div>
                <div class="chart-container">
                    <h3 class="text-sm font-semibold mb-4">Data Residency</h3>
                    <div id="residencyStatus" class="space-y-3">
                        <div class="text-[12px] text-[var(--text-muted)]">Loading residency config...</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Advanced Analytics Tab -->
        <div id="tab-advancedAnalytics" class="hidden fade-in relative">
            <div id="advancedPaywall" class="absolute inset-0 z-10 hidden flex flex-col items-center justify-center" style="background:rgba(8,10,18,0.7);backdrop-filter:blur(8px);">
                <div class="text-center p-8 max-w-md">
                    <h3 class="text-2xl font-bold mb-3" style="color:var(--accent);">Upgrade to Pro</h3>
                    <p class="text-[14px] text-[var(--text-dim)] mb-6">Unlock deep insights into your agent's cost by model, latency tracking, governance actions, and token efficiency.</p>
                    <a href="/#pricing" class="px-6 py-3 rounded-lg text-sm font-bold shadow-lg" style="background:var(--accent);color:#080A12;text-decoration:none;">View Plans</a>
                </div>
            </div>
            
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Advanced Analytics \u2726</div>
                <div class="flex gap-2">
                    <button onclick="loadAnalyticsForDays(7)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="7" style="background:var(--accent);color:#080A12;">7D</button>
                    <button onclick="loadAnalyticsForDays(14)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="14" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">14D</button>
                    <button onclick="loadAnalyticsForDays(30)" class="px-3 py-1.5 rounded text-[11px] font-semibold analytics-range-btn" data-days="30" style="background:rgba(255,255,255,0.05);color:var(--text-dim);border:1px solid var(--border);">30D</button>
                </div>
            </div>

            <!-- Governance Actions Summary -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4" id="govCardsRow">
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Allowed</div>
                    <div class="text-2xl font-bold stat-value" id="govAllowed" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Warned</div>
                    <div class="text-2xl font-bold stat-value" id="govWarned" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Requests Blocked</div>
                    <div class="text-2xl font-bold stat-value" id="govBlocked" style="color:var(--text);">0</div>
                </div>
                <div class="stat-card">
                    <div class="text-[11px] font-mono uppercase tracking-wider mb-2" style="color:var(--text-muted);">Cost per Session</div>
                    <div class="text-2xl font-bold stat-value" id="costPerSession" style="color:var(--text);">-</div>
                </div>
            </div>

            <!-- Charts Row 1 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Daily Request Traffic</h3>
                    <div style="height:220px;"><canvas id="chartTraffic"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Model (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByModel"></canvas></div>
                </div>
            </div>
            <!-- Charts Row 2 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Avg Latency by Provider (ms)</h3>
                    <div style="height:220px;"><canvas id="chartLatency"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Token Efficiency</h3>
                    <div style="height:220px;"><canvas id="chartTokens"></canvas></div>
                </div>
            </div>
            <!-- Charts Row 3 -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Governance Actions</h3>
                    <div style="height:220px;"><canvas id="chartGovernance"></canvas></div>
                </div>
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Team (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByTeam"></canvas></div>
                </div>
            </div>
            <!-- Enterprise-only: Cost by Agent -->
            <div class="grid grid-cols-1 gap-4 mt-4" id="chartCostByAgentContainer" style="display:none;">
                <div class="chart-container">
                    <h3 class="text-xs font-mono uppercase tracking-wider mb-4" style="color:var(--text-muted);">Cost by Agent (USD)</h3>
                    <div style="height:220px;"><canvas id="chartCostByAgent"></canvas></div>
                </div>
            </div>
        </div>

        <!-- Settings Tab -->
        <div id="tab-settings" class="hidden fade-in">
            <div class="flex justify-between items-center mb-6">
                <div class="text-sm font-semibold">Workspace Settings</div>
            </div>
            
            <div class="space-y-6">
                <!-- Developer Setup -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2" style="color:var(--blue);">Developer Setup</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Integrate AgentWatch into your existing workflow by pointing your SDKs to the proxy endpoint.</p>
                    
                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Proxy Base URL</label>
                        <div class="flex gap-2">
                            <input type="text" readonly value="https://api.agent-watch.dev/v1/proxy/openai" class="flex-1 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-[13px] font-mono focus:outline-none" style="color:var(--text-bright);">
                            <button onclick="navigator.clipboard.writeText('https://api.agent-watch.dev/v1/proxy/openai'); this.textContent='Copied!'; setTimeout(()=>this.textContent='Copy', 2000)" class="px-3 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] transition-all">Copy</button>
                        </div>
                    </div>
                </div>

                <!-- Security & Reliability -->

                <!-- Performance -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Performance</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Optimize response times with edge caching.</p>
                    
                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="cacheEnabled" class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Edge Prompt Caching</span>
                                <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-2" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Cache identical prompts at the edge for faster responses and lower costs.</p>
                            </div>
                        </label>
                    </div>

                    <div class="mt-4 flex justify-end">
                        <button onclick="saveSettings('performance', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Performance Settings</button>
                    </div>
                </div>

                <!-- Global Alert Preferences -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Global Alert Preferences</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Configure default thresholds and where you want to receive notifications.</p>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Email Address</label>
                            <input type="email" id="alertEmail" placeholder="team@company.com" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        </div>
                        <div>
                            <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Default Warning Threshold (%)</label>
                            <input type="number" id="alertThreshold" placeholder="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                        </div>
                    </div>

                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Slack Webhook URL <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span></label>
                        <input type="text" id="slackWebhookUrl" placeholder="https://hooks.slack.com/services/..." class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                    </div>

                    <div class="flex gap-3">
                        <button onclick="saveSettings('alerts', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Alert Settings</button>
                    </div>
                </div>

                <!-- Data & Privacy -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Data & Privacy</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Manage how long your session logs and metadata are retained.</p>
                    
                    <div class="mb-6">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-2">Data Retention Policy <span class="pro-badge text-[9px] font-bold px-1 py-0.5 rounded ml-1" style="background:rgba(210,153,34,0.15);color:var(--accent);border:1px solid rgba(210,153,34,0.3);">PRO</span></label>
                        <select id="dataRetention" class="w-full md:w-1/2 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="0">Zero Data Retention (Log metadata only)</option>
                            <option value="7">7 Days</option>
                            <option value="30">30 Days</option>
                        </select>
                    </div>

                    <div class="flex gap-3">
                        <button onclick="saveSettings('privacy', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Privacy Policy</button>
                        <button onclick="exportData(this)" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)] border border-[var(--border)] bg-[rgba(255,255,255,0.02)] transition-all flex items-center gap-2">
                            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                            Export Session Logs
                        </button>
                    </div>
                </div>

                <!-- Security & Governance -->
                <div class="chart-container relative overflow-hidden">
                    <h3 class="text-base font-bold mb-2">Security & Governance</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-4">Configure how AgentWatch handles policy violations. Start with Soft mode to see warnings before enabling blocking.</p>
                    
                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-2">Governance Mode</label>
                        <div class="flex flex-col gap-2">
                            <label class="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--surface-2)]">
                                <input type="radio" name="governanceMode" value="observe" class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Observe</span>
                                    <p class="text-xs text-[var(--text-muted)]">Log everything, block nothing. See what would be blocked.</p>
                                </div>
                            </label>
                            <label class="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--surface-2)]" style="background:rgba(255,255,255,0.02);">
                                <input type="radio" name="governanceMode" value="soft" checked class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Soft <span class="text-[10px] px-1 py-0.5 rounded" style="background:rgba(52,211,153,0.15);color:var(--green);">DEFAULT</span></span>
                                    <p class="text-xs text-[var(--text-muted)]">Warn agent via context + alert human. Nothing blocked until you enable Hard.</p>
                                </div>
                            </label>
                            <label class="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-[var(--surface-2)]">
                                <input type="radio" name="governanceMode" value="hard" class="w-4 h-4 accent-[var(--accent)]">
                                <div>
                                    <span class="text-sm font-medium">Hard</span>
                                    <p class="text-xs text-[var(--text-muted)]">Block requests that exceed policies. Use after validating detection accuracy.</p>
                                </div>
                            </label>
                        </div>
                    </div>

                    <div class="mb-4">
                        <label class="flex items-center gap-3 cursor-pointer">
                            <input type="checkbox" id="blockOnPii" class="w-4 h-4 accent-[var(--accent)]">
                            <div>
                                <span class="text-sm font-medium">Block on PII Detection</span>
                                <p class="text-xs text-[var(--text-muted)] mt-0.5">Reject requests containing emails, SSNs, credit cards, API keys. Only active in Hard mode.</p>
                            </div>
                        </label>
                    </div>

                    <div class="mb-4">
                        <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Loop Detection Action</label>
                        <select id="loopDetectionAction" class="w-full md:w-1/2 bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]" style="color:var(--text-bright);">
                            <option value="block">Block (reject request with 429)</option>
                            <option value="alert">Alert Only (log and continue)</option>
                        </select>
                    </div>

                    <div class="flex gap-3">
                        <button onclick="saveSettings('security', this)" class="px-4 py-2 rounded text-sm font-semibold transition-all" style="background:var(--accent);color:#080A12;">Save Security Settings</button>
                    </div>
                </div>

                <!-- Danger Zone -->
                <div class="chart-container relative overflow-hidden border-red-900/30">
                    <h3 class="text-base font-bold mb-2" style="color:var(--red);">Danger Zone</h3>
                    <p class="text-[13px] text-[var(--text-dim)] mb-6">Destructive actions for your workspace.</p>
                    
                    <div class="flex flex-col gap-4">
                        <div class="flex items-center justify-between p-4 rounded-lg border border-red-900/20 bg-red-900/5">
                            <div>
                                <div class="font-semibold text-sm" style="color:var(--red);">Reset Workspace Data</div>
                                <div class="text-xs mt-1" style="color:var(--text-muted);">Permanently delete all session logs, analytics, and spending history. API Keys and Teams will remain.</div>
                            </div>
                            <button onclick="dangerAction(this, 'Data reset')" class="px-4 py-2 rounded text-sm font-semibold border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all whitespace-nowrap">Reset Data</button>
                        </div>

                        <div class="flex items-center justify-between p-4 rounded-lg border border-red-900/20 bg-red-900/5">
                            <div>
                                <div class="font-semibold text-sm" style="color:var(--red);">Delete Workspace</div>
                                <div class="text-xs mt-1" style="color:var(--text-muted);">Permanently delete this workspace and all associated data. This action cannot be undone.</div>
                            </div>
                            <button onclick="dangerAction(this, 'Workspace deleted')" class="px-4 py-2 rounded text-sm font-semibold border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all whitespace-nowrap">Delete Workspace</button>
                        </div>
                    </div>
                </div>

            </div>
            <div id="settingsStatus" class="mt-4 text-xs font-mono h-4 text-center"></div>
        </div>
    </main>

    <!-- Key Generation Modal -->
    <div id="keyModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Generate Developer Key</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Key Name</label>
                <input type="text" id="newKeyName" placeholder="e.g. CI/CD Agent" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Role</label>
                <select id="newKeyRole" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="developer">Developer</option>
                    <option value="admin">Admin</option>
                </select>
            </div>
            <div class="mb-6">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team ID (Optional)</label>
                <select id="newKeyTeam" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="" selected>Global (No Team)</option>
                </select>
                <p class="text-[10px] text-[var(--text-muted)] mt-1">If set, API requests using this key will be strictly scoped to this team, overriding client headers.</p>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('keyModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="generateKey()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--accent);color:#080A12;">Generate</button>
            </div>
        </div>
    </div>
    
    <!-- Budget Modal -->
    <div id="budgetModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Set Team Budget</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team Name</label>
                <select id="bTeamName" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="" disabled selected>Select a team...</option>
                </select>
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Monthly Budget (USD)</label>
                <input type="number" id="bMonthlyUsd" placeholder="500.00" step="0.01" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Threshold (%)</label>
                <input type="number" id="bAlertPct" placeholder="80" value="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-6 flex items-center gap-2">
                <input type="checkbox" id="bHardStop" class="rounded bg-[var(--surface-2)] border border-[var(--border)]">
                <label for="bHardStop" class="text-[12px] font-mono text-[var(--text-muted)]">Enable Hard Stop (Enforce limit at edge)</label>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('budgetModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="saveTeamBudget()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--accent);color:#080A12;">Save Budget</button>
            </div>
        </div>
    </div>

    <!-- Agent Budget Modal -->
    <div id="agentBudgetModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-4">Set Agent Budget</h3>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Team</label>
                <select id="abTeamName" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
                    <option value="" disabled selected>Select a team...</option>
                </select>
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Agent Name</label>
                <input type="text" id="abAgentName" placeholder="e.g., code-assistant" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Monthly Budget (USD)</label>
                <input type="number" id="abMonthlyUsd" placeholder="50.00" step="0.01" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-4">
                <label class="block text-[12px] font-mono text-[var(--text-muted)] mb-1">Alert Threshold (%)</label>
                <input type="number" id="abAlertPct" placeholder="80" value="80" class="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]">
            </div>
            <div class="mb-6 flex items-center gap-2">
                <input type="checkbox" id="abHardStop" class="rounded bg-[var(--surface-2)] border border-[var(--border)]">
                <label for="abHardStop" class="text-[12px] font-mono text-[var(--text-muted)]">Enable Hard Stop (Enforce limit at edge)</label>
            </div>
            <div class="flex justify-end gap-3">
                <button onclick="document.getElementById('agentBudgetModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
                <button onclick="saveAgentBudget()" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--accent);color:#080A12;">Save Budget</button>
            </div>
        </div>
    </div>
    
    <!-- Token Display Modal -->
    <div id="tokenModal" class="hidden fixed inset-0 z-50 flex items-center justify-center" style="background:rgba(8,10,18,0.8);backdrop-filter:blur(4px);">
        <div class="stat-card w-full max-w-md">
            <h3 class="text-lg font-bold mb-2">Key Generated Successfully</h3>
            <p class="text-sm text-[var(--amber)] mb-4 font-semibold">Copy this key now. You won't be able to see it again.</p>
            <div class="mb-6 p-3 rounded font-mono text-sm break-all" style="background:var(--surface-2);border:1px solid var(--border);" id="newTokenDisplay"></div>
            <div class="flex justify-end">
                <button onclick="document.getElementById('tokenModal').classList.add('hidden')" class="px-4 py-2 rounded text-sm font-semibold" style="background:var(--surface-2);border:1px solid var(--border);">Done</button>
            </div>
        </div>
    </div>

    <script>
    let currentTab = 'sessions';

    // HTML escape function to prevent XSS
    function esc(str) {
        if (str == null) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(new RegExp(String.fromCharCode(60), 'g'), '&lt;')
            .replace(new RegExp(String.fromCharCode(62), 'g'), '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    let sessionsData = [];
    let AUTH_KEY = localStorage.getItem('agentwatch_key') || '';

    // Toast notification system
    function showToast(message, type, duration) {
        type = type || 'info'; duration = duration || 4000;
        var container = document.getElementById('toastContainer');
        if (!container) return;
        var toast = document.createElement('div'); toast.className = 'toast ' + type;
        var icons = { success: '\u2713', error: '\u2717', warning: '\u26A0', info: '\u2139' };
        toast.innerHTML = '<span style="font-size:15px;">' + (icons[type] || '') + '</span><span>' + esc(message) + '</span>';
        container.appendChild(toast);
        setTimeout(function() { toast.classList.add('exit'); setTimeout(function() { toast.remove(); }, 300); }, duration);
    }

    // Confirmation modal
    function confirmAction(message, onConfirm) {
        const overlay = document.createElement('div'); overlay.className = 'confirm-overlay';
        overlay.innerHTML = '<div class="confirm-box"><p class="text-sm mb-6" style="color:var(--text-dim);line-height:1.6;">' + esc(message) + '</p><div class="flex justify-end gap-3"><button class="cancel-btn px-4 py-2 rounded text-sm" style="color:var(--text-muted);border:1px solid var(--border);">Cancel</button><button class="confirm-btn px-4 py-2 rounded text-sm font-semibold" style="background:var(--red);color:#fff;">Confirm</button></div></div>';
        document.body.appendChild(overlay);
        overlay.querySelector('.cancel-btn').onclick = () => overlay.remove();
        overlay.querySelector('.confirm-btn').onclick = () => { overlay.remove(); onConfirm(); };
        overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    }

    // Sparkline SVG generator
    function sparkline(data, color, width, height) {
        color = color || 'var(--accent)'; width = width || 80; height = height || 24;
        if (!data || data.length < 2) return '';
        var max = Math.max.apply(null, data), min = Math.min.apply(null, data);
        var range = max - min || 1;
        var points = data.map(function(v, i) { return ((i / (data.length - 1)) * width) + ',' + (height - ((v - min) / range) * height); }).join(' ');
        return '<svg width="' + width + '" height="' + height + '" viewBox="0 0 ' + width + ' ' + height + '" style="overflow:visible;"><polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }

    // Auto-refresh with countdown
    let refreshCountdown = 30;
    let refreshTimer = null;
    function startAutoRefresh() {
        if (refreshTimer) clearInterval(refreshTimer);
        refreshCountdown = 30;
        refreshTimer = setInterval(function() {
            refreshCountdown--;
            var el = document.getElementById('countdownTimer');
            if (el) el.textContent = refreshCountdown + 's';
            if (refreshCountdown <= 0) {
                refreshCountdown = 30;
                refreshAll();
            }
        }, 1000);
    }

    // Unsaved changes tracking
    let hasUnsavedChanges = false;
    function markUnsaved() { hasUnsavedChanges = true; var dot = document.getElementById('unsavedDot'); if (dot) dot.style.display = 'inline-block'; }
    function clearUnsaved() { hasUnsavedChanges = false; var dot = document.getElementById('unsavedDot'); if (dot) dot.style.display = 'none'; }

    // Redirect to /login if no key
    if (!AUTH_KEY) {
        window.location.href = '/login';
    }

    window.logout = function() {
        localStorage.removeItem('agentwatch_key');
        window.location.href = '/login';
    };

    document.getElementById('logoutBtn')?.addEventListener('click', window.logout);

    // Show masked key in nav
    if (AUTH_KEY) {
        const display = document.getElementById('keyDisplay');
        if (display) {
            display.textContent = AUTH_KEY.slice(0, 10) + '...' + AUTH_KEY.slice(-4);
            display.classList.remove('hidden');
        }
    }

    // Global state for team dropdown
    window.availableTeams = new Set();
    window.updateTeamDropdown = function() {
        const selects = document.querySelectorAll('#bTeamName, #newKeyTeam');
        selects.forEach(select => {
            if (!select) return;
            const currentVal = select.value;
            const isKeyModal = select.id === 'newKeyTeam';
            
            select.innerHTML = isKeyModal ? '<option value="">Global (No Team)</option>' : '<option value="" disabled selected>Select a team...</option>';
            
            if (window.availableTeams.size === 0 && !isKeyModal) {
                select.innerHTML += '<option value="" disabled>No teams found. Create a team first.</option>';
            } else {
                Array.from(window.availableTeams).sort().forEach(t => {
                    const opt = document.createElement('option');
                    opt.value = t;
                    opt.textContent = t;
                    select.appendChild(opt);
                });
                if (window.availableTeams.has(currentVal)) {
                    select.value = currentVal;
                } else if (!isKeyModal) {
                    select.value = "";
                }
            }
        });
    };

    async function tryApi(path) {
        if (!AUTH_KEY) return null;
        try {
            const sep = path.includes('?') ? '&' : '?';
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 10000);
            const resp = await fetch('/v1' + path + sep + '_cb=' + Date.now(), {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY },
                signal: controller.signal
            });
            clearTimeout(timeout);
            if (!resp.ok) {
                if (resp.status === 401) { window.location.href = '/login'; return null; }
                return null;
            }
            return await resp.json();
        } catch (e) { return null; }
    }

    function loadSummary() {
        return Promise.all([
            tryApi('/dashboard/summary?days=30'),
            tryApi('/dashboard/spend-trend')
        ]).then(function(results) {
            var data = results[0];
            var trend = results[1];
            if (!data) return;
            var costEl = document.getElementById('statCost');
            var requestsEl = document.getElementById('statRequests');
            var sessionsEl = document.getElementById('statSessions');
            var errorsEl = document.getElementById('statErrors');
            
            var cost = data.total_cost || 0;
            var requests = data.total_requests || 0;
            var sessions = data.total_sessions || 0;
            var errors = data.error_rate || 0;
            
            animateCounter(costEl, cost, '$', '', 2);
            animateCounter(requestsEl, requests, '', '', 0);
            animateCounter(sessionsEl, sessions, '', '', 0);
            animateCounter(errorsEl, errors, '', '%', 2);

            // Sparklines and trend badges
            if (Array.isArray(trend) && trend.length > 1) {
                var costData = trend.map(function(t) { return t.total_cost || t.cost || 0; });
                var reqData = trend.map(function(t) { return t.request_count || t.requests || 0; });
                document.getElementById('sparkCost').innerHTML = sparkline(costData, 'var(--green)');
                document.getElementById('sparkRequests').innerHTML = sparkline(reqData, 'var(--accent)');

                // Trend badges (compare last 7 days vs previous 7 days)
                if (costData.length >= 14) {
                    var recentCost = costData.slice(-7).reduce(function(a, b) { return a + b; }, 0);
                    var prevCost = costData.slice(-14, -7).reduce(function(a, b) { return a + b; }, 0);
                    var costChange = prevCost > 0 ? ((recentCost - prevCost) / prevCost * 100) : 0;
                    var costColor = costChange > 10 ? 'var(--red)' : costChange < -5 ? 'var(--green)' : 'var(--text-muted)';
                    document.getElementById('trendCost').innerHTML = '<span style="color:' + costColor + ';">' + (costChange >= 0 ? '+' : '') + costChange.toFixed(1) + '%</span> vs prior 7d';
                }
                if (reqData.length >= 14) {
                    var recentReq = reqData.slice(-7).reduce(function(a, b) { return a + b; }, 0);
                    var prevReq = reqData.slice(-14, -7).reduce(function(a, b) { return a + b; }, 0);
                    var reqChange = prevReq > 0 ? ((recentReq - prevReq) / prevReq * 100) : 0;
                    var reqColor = reqChange > 10 ? 'var(--green)' : reqChange < -10 ? 'var(--red)' : 'var(--text-muted)';
                    document.getElementById('trendRequests').innerHTML = '<span style="color:' + reqColor + ';">' + (reqChange >= 0 ? '+' : '') + reqChange.toFixed(1) + '%</span> vs prior 7d';
                }
            }
        });
    }

    function loadSessions() {
        tryApi('/dashboard/sessions?days=7').then(data => {
            sessionsData = Array.isArray(data) ? data : [];
            renderSessions(sessionsData);
        });
    }

    function renderSessions(data) {
        const tbody = document.getElementById('sessionsBody');
        if (!data.length) {
            const maskedKey = AUTH_KEY ? AUTH_KEY.slice(0, 12) + '...' + AUTH_KEY.slice(-4) : 'YOUR_KEY';
            tbody.innerHTML = '<tr><td colspan="7" style="padding:40px 20px;text-align:center;">'
                + '<div style="font-size:14px;font-weight:600;margin-bottom:8px;color:var(--text);">No requests yet</div>'
                + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:16px;">Send your first request to see data here. It takes 2 minutes.</div>'
                + '<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:16px;text-align:left;font-family:monospace;font-size:11px;max-width:500px;margin:0 auto;line-height:1.8;">'
                + '<span style="color:var(--text-muted);"># Python</span><br>'
                + '<span style="color:var(--accent);">from</span> openai <span style="color:var(--accent);">import</span> OpenAI<br>'
                + 'client = OpenAI(<br>'
                + '&nbsp;&nbsp;base_url=<span style="color:var(--green);">"https://api.agent-watch.dev/v1/proxy/openai"</span>,<br>'
                + '&nbsp;&nbsp;api_key=<span style="color:var(--green);">"' + esc(maskedKey) + ':sk-..."</span><br>'
                + ')</div>'
                + '</td></tr>';
            return;
        }
        tbody.innerHTML = data.map(s => '<tr>'
            + '<td class="font-mono text-xs">' + esc((s.session_id || 'direct').slice(0, 16)) + '</td>'
            + '<td>' + esc(s.team || '-') + '</td>'
            + '<td><span class="provider-badge provider-' + esc(s.provider) + '">' + esc(s.provider) + '</span></td>'
            + '<td class="font-mono text-xs">' + esc(s.model || '-') + '</td>'
            + '<td class="font-mono font-semibold" style="color:var(--green);">$' + (s.estimated_cost_usd || 0).toFixed(4) + '</td>'
            + '<td class="font-mono">' + (s.request_count || 0) + '</td>'
            + '<td class="font-mono">' + (s.total_tokens || 0).toLocaleString() + '</td>'
            + '</tr>').join('');
    }

    function loadPolicies() {
        const paywall = document.getElementById('policiesPaywall');
        if (!document.body.classList.contains('starter-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('policiesBody').innerHTML = 
                '<tr><td class="font-medium">Block gpt-5.5 series</td><td><span class="px-2 py-0.5 rounded text-[10px] font-bold bg-red-900/30 text-red-400">BLOCK</span></td><td class="font-mono text-xs" style="color:var(--text-dim);">model == "gpt-5.5"</td><td class="text-xs" style="color:var(--text-muted);">2 days ago</td><td></td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/rules').then(data => {
            const list = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('policiesBody');
            if (!list.length) {
                tbody.innerHTML = '<tr><td colspan="5" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No policies configured</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Create rules to block or alert on specific requests.</div>'
                    + '<button onclick="document.getElementById(&#39;createPolicyModal&#39;).classList.remove(&#39;hidden&#39;)" class="px-4 py-2 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">Create your first policy</button>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = list.map(r => '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg> <span class="font-semibold">' + esc(r.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (r.action === 'block' ? 'bg-red-900/30 text-red-400' : 'bg-amber-900/30 text-amber-400') + '">' + esc(r.action) + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-dim)]">' + (r.condition && r.condition.model ? 'model == "' + esc(r.condition.model) + '"' : 'All Requests') + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">Active</span></td>'
                + '<td><button onclick="window.deletePolicy(' + r.id + ')" class="text-xs text-[var(--red)] hover:underline">Delete</button></td>'
                + '</tr>').join('');
        });
    }

    window.createPolicy = async function() {
        const name = document.getElementById('newPolicyName').value.trim();
        const model = document.getElementById('newPolicyModel').value.trim();
        const action = document.getElementById('newPolicyAction').value;
        if (!name) return showToast('Policy name is required', 'warning');
        
        try {
            const resp = await fetch('/v1/rules', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: name,
                    enabled: true,
                    priority: 100,
                    condition: model ? { model: model } : {},
                    action: action
                })
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            document.getElementById('createPolicyModal').classList.add('hidden');
            document.getElementById('newPolicyName').value = '';
            document.getElementById('newPolicyModel').value = '';
            showToast('Policy created successfully', 'success');
            loadPolicies();
            loadAuditLogs();
        } catch(err) {
            showToast('Failed to create policy: ' + err.message, 'error');
        }
    };

    window.deletePolicy = async function(id) {
        confirmAction('Are you sure you want to delete this policy?', async function() {
        try {
            const resp = await fetch('/v1/rules?id=' + id, {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error(await resp.text());
            showToast('Policy deleted', 'success');
            loadPolicies();
            loadAuditLogs();
        } catch(err) {
            showToast('Failed to delete policy: ' + err.message, 'error');
        }
    });
    };

    function loadAnomalies() {
        const paywall = document.getElementById('anomaliesPaywall');
        if (!document.body.classList.contains('starter-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('anomaliesList').innerHTML = 
                '<div class="anomaly-card anomaly-warning"><div class="flex items-center justify-between"><div class="flex items-center gap-3"><span class="text-xs font-mono font-semibold" style="color:var(--amber);">WARNING</span><span class="font-mono text-xs">sess_abc123def456</span><span class="text-xs" style="color:var(--text-muted);">marketing-team</span></div><div class="text-right"><div class="text-xs font-mono" style="color:var(--text-muted);">iter 45 \xB7 2.5x growth</div><div class="text-[10px] font-mono" style="color:var(--text-muted);">Just now</div></div></div></div>' +
                '<div class="anomaly-card anomaly-runaway"><div class="flex items-center justify-between"><div class="flex items-center gap-3"><span class="text-xs font-mono font-semibold" style="color:var(--red);">RUNAWAY</span><span class="font-mono text-xs">sess_xyz987qwe654</span><span class="text-xs" style="color:var(--text-muted);">eng-team</span></div><div class="text-right"><div class="text-xs font-mono" style="color:var(--text-muted);">iter 112 \xB7 15.0x growth</div><div class="text-[10px] font-mono" style="color:var(--text-muted);">2 hours ago</div></div></div></div>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/dashboard/anomalies?days=7').then(data => {
            const list = Array.isArray(data) ? data : [];
            const el = document.getElementById('anomaliesList');
            if (!list.length) {
                el.innerHTML = '<div class="flex flex-col items-center justify-center py-12 text-center">'
                    + '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" class="mb-3" style="opacity:0.4;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--green);">No anomalies detected</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);">Your agents are running smoothly. Anomalies will appear here when detected.</div>'
                    + '</div>';
                return;
            }
            el.innerHTML = list.map(a => '<div class="anomaly-card anomaly-' + (a.alert_type === 'runaway_detected' ? 'runaway' : 'warning') + '">'
                + '<div class="flex items-center justify-between">'
                + '<div class="flex items-center gap-3">'
                + '<span class="text-xs font-mono font-semibold" style="color:' + (a.alert_type === 'runaway_detected' ? 'var(--red)' : 'var(--amber)') + ';">'
                + (a.alert_type === 'runaway_detected' ? 'RUNAWAY' : 'WARNING') + '</span>'
                + '<span class="font-mono text-xs">' + esc((a.session_id || '').slice(0, 16)) + '</span>'
                + '<span class="text-xs" style="color:var(--text-muted);">' + esc(a.team || '') + '</span>'
                + '</div>'
                + '<div class="text-right">'
                + '<div class="text-xs font-mono" style="color:var(--text-muted);">iter ' + a.iteration_index + ' \xB7 ' + a.growth_ratio + 'x growth</div>'
                + '<div class="text-[10px] font-mono" style="color:var(--text-muted);">' + new Date(a.request_started_at).toLocaleString() + '</div>'
                + '</div></div></div>').join('');
        });
    }

    function loadTrend() {
        tryApi('/dashboard/spend-trend?days=30').then(data => {
            const list = Array.isArray(data) ? data : [];
            const el = document.getElementById('trendChart');
            if (!list.length) {
                el.innerHTML = '<div class="w-full text-center py-8" style="color:var(--text-muted);">No spend data</div>';
                return;
            }
            
            const maxCost = Math.max(...list.map(m => m.total_cost || 0), 10);
            const magnitude = Math.pow(10, Math.floor(Math.log10(maxCost)));
            const step = magnitude >= 100 ? magnitude / 2 : 50;
            const gridMax = Math.ceil(maxCost / step) * step;
            const gridMid = gridMax / 2;

            let html = '<div class="relative w-full h-[240px] flex flex-col pt-6 pb-8 px-4 pl-14">';
            
            // Grid lines
            html += '<div class="absolute inset-0 flex flex-col justify-between pt-6 pb-8 pr-4 pl-14 pointer-events-none z-0">';
            html += '<div class="w-full h-[1px] bg-[var(--border)] opacity-30 relative"><span class="absolute -left-12 -top-2 text-[10px] font-mono text-[var(--text-muted)]">$' + gridMax.toLocaleString() + '</span></div>';
            html += '<div class="w-full h-[1px] bg-[var(--border)] opacity-30 relative"><span class="absolute -left-12 -top-2 text-[10px] font-mono text-[var(--text-muted)]">$' + gridMid.toLocaleString() + '</span></div>';
            html += '<div class="w-full h-[1px] bg-[var(--border)] opacity-50 relative"><span class="absolute -left-12 -top-2 text-[10px] font-mono text-[var(--text-muted)]">$0</span></div>';
            html += '</div>';

            // Bars Container
            html += '<div class="relative z-10 w-full h-full flex items-end justify-around gap-2">';

            const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

            html += list.map(d => {
                const hPct = Math.max(2, ((d.total_cost || 0) / gridMax) * 100);
                const monthIdx = parseInt((d.month || '').slice(5)) - 1;
                const monthName = (monthIdx >= 0 && monthIdx < 12) ? monthNames[monthIdx] : (d.month || '');
                
                return '<div class="flex flex-col items-center group relative w-12 md:w-16 h-full justify-end">'
                    + '<div class="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity duration-200 px-2 py-1 rounded text-xs font-mono font-bold z-20 whitespace-nowrap shadow-lg" style="background:var(--surface);border:1px solid var(--border);color:var(--green);pointer-events:none;">'
                    + '$' + (d.total_cost || 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})
                    + '</div>'
                    + '<div class="w-full rounded-t-md transition-all duration-300 cursor-pointer shadow-[0_0_15px_rgba(88,166,255,0.1)] group-hover:shadow-[0_0_20px_rgba(88,166,255,0.3)] group-hover:brightness-125" style="height:' + hPct + '%;background:linear-gradient(180deg, rgba(88,166,255,0.8), rgba(88,166,255,0.05)); border-top: 2px solid var(--accent);"></div>'
                    + '<div class="absolute -bottom-6 text-[10px] font-mono font-semibold" style="color:var(--text-muted);">' + monthName + '</div>'
                    + '</div>';
            }).join('');
            
            html += '</div></div>';
            el.innerHTML = html;
        });
    }

    function loadProviders() {
        tryApi('/dashboard/providers?days=30').then(data => {
            const providers = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('providersBody');
            if (!providers.length) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No provider data</td></tr>';
                return;
            }
            tbody.innerHTML = providers.map(p => '<tr>'
                + '<td><span class="provider-badge provider-' + esc(p.provider) + '">' + esc(p.provider) + '</span></td>'
                + '<td><span class="text-xs font-mono" style="color:var(--text-dim);">' + esc(p.model || '-') + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (p.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.request_count || 0) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_latency_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm">' + (p.avg_proxy_overhead_ms || 0) + 'ms</span></td>'
                + '<td><span class="font-mono text-sm" style="color:' + ((p.error_count || 0) > 0 ? 'var(--red)' : 'var(--green)') + ';">' + (p.error_count || 0) + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadTeams() {
        tryApi('/dashboard/teams?days=30').then(data => {
            const teams = Array.isArray(data) ? data : [];
            teams.forEach(t => { if (t.team) window.availableTeams.add(t.team); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('teamsBody');
            if (!teams.length) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center py-8" style="color:var(--text-muted);">No team data</td></tr>';
                return;
            }
            tbody.innerHTML = teams.map(t => '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(t.team) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.request_count || 0) + '</span></td>'
                + '<td><span class="font-mono text-sm">' + (t.total_tokens || 0).toLocaleString() + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--green);">$' + (t.estimated_cost_usd || 0).toFixed(4) + '</span></td>'
                + '</tr>').join('');
        });
    }

    function loadBudgets() {
        const paywall = document.getElementById('budgetsPaywall');
        if (!document.body.classList.contains('starter-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('budgetsBody').innerHTML = 
                '<tr><td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">engineering</span></td><td><span class="font-mono text-sm">$500.00</span> <span class="text-[10px] text-[var(--red)] border border-[var(--red)] px-1 rounded ml-1">HARD STOP</span></td><td><span class="font-mono text-sm">$450.00</span></td><td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full bg-[var(--amber)]" style="width:90%"></div></div><span class="font-mono text-[11px]">90%</span></div></td><td><span class="text-xs font-bold text-[var(--amber)] px-2 py-0.5 rounded bg-[rgba(251,191,36,0.1)]">WARNING</span></td></tr>' +
                '<tr><td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">marketing</span></td><td><span class="font-mono text-sm">$100.00</span></td><td><span class="font-mono text-sm">$25.50</span></td><td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full bg-[var(--green)]" style="width:25%"></div></div><span class="font-mono text-[11px]">25%</span></div></td><td><span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">OK</span></td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return fetch('/v1/teams/budgets', {
            headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
        }).then(async r => {
            if (!r.ok) {
                const text = await r.text();
                throw new Error(text);
            }
            return r.json();
        }).then(data => {
            const budgets = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('budgetsBody');
            if (!budgets.length) {
                tbody.innerHTML = '<tr><td colspan="5" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No budgets configured</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Set spending limits for teams and agents to prevent overruns.</div>'
                    + '<button onclick="document.getElementById(&#39;budgetModal&#39;).classList.remove(&#39;hidden&#39;)" class="px-4 py-2 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">Set a budget</button>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = budgets.map(b => {
                let statusHtml = '';
                if (b.status === 'exceeded') statusHtml = '<span class="text-xs font-bold text-[var(--red)] px-2 py-0.5 rounded bg-[rgba(248,113,113,0.1)]">EXCEEDED</span>';
                else if (b.status === 'warning') statusHtml = '<span class="text-xs font-bold text-[var(--amber)] px-2 py-0.5 rounded bg-[rgba(251,191,36,0.1)]">WARNING</span>';
                else statusHtml = '<span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">OK</span>';
                
                return '<tr>'
                    + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(b.team) + '</span></td>'
                    + '<td><span class="font-mono text-sm">$' + (b.monthly_budget_usd || 0).toFixed(2) + '</span>' + (b.hard_stop ? ' <span class="text-[10px] text-[var(--red)] border border-[var(--red)] px-1 rounded ml-1">HARD STOP</span>' : '') + '</td>'
                    + '<td><span class="font-mono text-sm">$' + (b.current_spend || 0).toFixed(4) + '</span></td>'
                    + '<td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full ' + (b.pct_used >= 100 ? 'bg-[var(--red)]' : b.pct_used >= 80 ? 'bg-[var(--amber)]' : 'bg-[var(--green)]') + '" style="width:' + Math.min(100, b.pct_used) + '%"></div></div><span class="font-mono text-[11px]">' + b.pct_used + '%</span></div></td>'
                    + '<td>' + statusHtml + '</td>'
                    + '</tr>';
            }).join('');
        }).catch(e => {
            console.error(e);
            document.getElementById('budgetsBody').innerHTML = '<tr><td colspan="5" class="text-center py-8" style="color:var(--red);">Error loading budgets: ' + esc(e.message) + '</td></tr>';
        });
    }

    window.saveTeamBudget = async function() {
        const team = document.getElementById('bTeamName').value;
        const monthlyUsd = parseFloat(document.getElementById('bMonthlyUsd').value);
        const alertPct = parseInt(document.getElementById('bAlertPct').value, 10);
        const hardStop = document.getElementById('bHardStop').checked;

        if (!team || isNaN(monthlyUsd)) {
            showToast('Team name and monthly budget are required.', 'warning');
            return;
        }

        try {
            const resp = await fetch('/v1/teams/budgets', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ team: team, monthly_budget_usd: monthlyUsd, alert_threshold_pct: alertPct || 80, hard_stop: hardStop })
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            document.getElementById('budgetModal').classList.add('hidden');
            document.getElementById('bTeamName').value = '';
            document.getElementById('bMonthlyUsd').value = '';
            
            loadBudgets();
        } catch (e) {
            showToast('Error saving budget: ' + e.message, 'error');
        }
    }

    // --- Governance Timeline ---
    window.loadTimeline = async function() {
        var sessionId = document.getElementById('timelineSessionId').value.trim();
        if (!sessionId) {
            document.getElementById('timelineContent').innerHTML = '<p style="color:var(--red);">Please enter a session ID.</p>';
            return;
        }

        document.getElementById('timelineContent').innerHTML = '<p>Loading timeline...</p>';

        try {
            var resp = await fetch('/v1/dashboard/timeline?session_id=' + encodeURIComponent(sessionId), {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error('Failed to load timeline');
            var data = await resp.json();
            var events = data.events || [];

            if (events.length === 0) {
                document.getElementById('timelineContent').innerHTML = '<p>No governance events found for this session.</p>';
                return;
            }

            var html = '<div class="space-y-2">';
            events.forEach(function(evt) {
                var icon = evt.status === 'BLOCKED' ? '<span style="color:var(--red);">\\u{1F6AB}</span>'
                    : evt.status === 'WARNED' ? '<span style="color:var(--amber);">\\u26A0\\uFE0F</span>'
                    : '<span style="color:var(--green);">\\u2705</span>';
                var time = new Date(evt.timestamp).toLocaleTimeString();
                var action = evt.action || evt.action_taken || evt.action_type || 'log';
                var details = evt.metadata ? JSON.stringify(evt.metadata) : '';
                html += '<div class="flex items-start gap-3 p-2 rounded" style="background:var(--surface-2);">'
                    + '<span class="text-base mt-0.5">' + icon + '</span>'
                    + '<div class="flex-1">'
                    + '<div class="flex items-center gap-2"><span class="font-mono text-[11px]" style="color:var(--text-muted);">' + time + '</span>'
                    + '<span class="text-[11px] font-bold px-1.5 py-0.5 rounded" style="background:rgba(255,255,255,0.05);">' + action.toUpperCase() + '</span></div>'
                    + (details ? '<div class="text-[11px] mt-1 font-mono" style="color:var(--text-muted);word-break:break-all;">' + esc(details) + '</div>' : '')
                    + '</div></div>';
            });
            html += '</div>';
            document.getElementById('timelineContent').innerHTML = html;
        } catch (e) {
            document.getElementById('timelineContent').innerHTML = '<p style="color:var(--red);">Error: ' + e.message + '</p>';
        }
    };

    // --- Agent Budget Handlers ---
    window.loadAgentBudgets = async function() {
        try {
            const resp = await fetch('/v1/teams/agent-budgets', {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) return;
            const data = await resp.json();
            const tbody = document.getElementById('agentBudgetsBody');
            if (!data || !Array.isArray(data) || data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No agent budgets configured</td></tr>';
                return;
            }
            tbody.innerHTML = data.map(function(b) {
                var statusHtml = '';
                if (b.status === 'exceeded') statusHtml = '<span class="text-xs font-bold px-2 py-0.5 rounded" style="background:rgba(248,113,113,0.1);color:var(--red);">EXCEEDED</span>';
                else if (b.status === 'warning') statusHtml = '<span class="text-xs font-bold px-2 py-0.5 rounded" style="background:rgba(251,191,36,0.1);color:var(--amber);">WARNING</span>';
                else statusHtml = '<span class="text-xs font-bold px-2 py-0.5 rounded" style="background:rgba(52,211,153,0.1);color:var(--green);">OK</span>';

                var pct = Math.min(b.pct_used || 0, 100);
                var barColor = b.status === 'exceeded' ? 'var(--red)' : b.status === 'warning' ? 'var(--amber)' : 'var(--green)';

                return '<tr>'
                    + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(b.team) + '</span></td>'
                    + '<td><span class="font-mono text-xs">' + esc(b.agent_name) + '</span></td>'
                    + '<td><span class="font-mono text-sm">$' + (b.monthly_budget_usd || 0).toFixed(2) + '</span></td>'
                    + '<td><span class="font-mono text-sm">$' + (b.current_spend || 0).toFixed(4) + '</span></td>'
                    + '<td><div class="flex items-center gap-2"><div class="w-16 h-1.5 bg-[var(--surface-2)] rounded-full overflow-hidden"><div class="h-full rounded-full" style="width:' + pct + '%;background:' + barColor + ';"></div></div><span class="font-mono text-[11px]" style="color:' + barColor + ';">' + pct.toFixed(1) + '%</span></div></td>'
                    + '<td>' + statusHtml + '</td>'
                    + '<td><button onclick="deleteAgentBudget(this.dataset.team, this.dataset.agent)" data-team="' + esc(b.team) + '" data-agent="' + esc(b.agent_name) + '" class="text-[11px] text-[var(--red)] hover:underline">Delete</button></td>'
                    + '</tr>';
            }).join('');
        } catch (e) {
            console.error('Failed to load agent budgets', e);
        }
    };

    window.showAgentBudgetModal = function() {
        var select = document.getElementById('abTeamName');
        select.innerHTML = '<option value="" disabled selected>Select a team...</option>';
        (window.availableTeams || []).forEach(function(t) {
            select.innerHTML += '<option value="' + esc(t) + '">' + esc(t) + '</option>';
        });
        document.getElementById('agentBudgetModal').classList.remove('hidden');
    };

    window.saveAgentBudget = async function() {
        var team = document.getElementById('abTeamName').value;
        var agentName = document.getElementById('abAgentName').value.trim();
        var monthlyUsd = parseFloat(document.getElementById('abMonthlyUsd').value);
        var alertPct = parseInt(document.getElementById('abAlertPct').value, 10);
        var hardStop = document.getElementById('abHardStop').checked;

        if (!team || !agentName || isNaN(monthlyUsd)) {
            showToast('Team, agent name, and monthly budget are required.', 'warning');
            return;
        }

        try {
            var resp = await fetch('/v1/teams/agent-budgets', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ team: team, agent_name: agentName, monthly_budget_usd: monthlyUsd, alert_threshold_pct: alertPct || 80, hard_stop: hardStop })
            });
            if (!resp.ok) throw new Error(await resp.text());

            document.getElementById('agentBudgetModal').classList.add('hidden');
            document.getElementById('abAgentName').value = '';
            document.getElementById('abMonthlyUsd').value = '';

            loadAgentBudgets();
        } catch (e) {
            showToast('Error saving agent budget: ' + e.message, 'error');
        }
    };

    window.deleteAgentBudget = async function(team, agentName) {
        if (!confirm('Delete budget for agent "' + agentName + '" in team "' + team + '"?')) return;
        try {
            var resp = await fetch('/v1/teams/agent-budgets/' + encodeURIComponent(team) + '/' + encodeURIComponent(agentName), {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) throw new Error(await resp.text());
            loadAgentBudgets();
        } catch (e) {
            showToast('Error deleting agent budget: ' + e.message, 'error');
        }
    };

    window.createTeam = async function() {
        const teamName = document.getElementById('newExplicitTeamName').value;
        try {
            const resp = await fetch('/v1/dashboard/manage-teams', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name: teamName })
            });
            if (!resp.ok) throw new Error(await resp.text());
            
            document.getElementById('createTeamModal').classList.add('hidden');
            document.getElementById('newExplicitTeamName').value = '';
            
            loadExplicitTeams();
            loadAuditLogs();
        } catch (err) {
            showToast('Failed to create team: ' + err.message, 'error');
        }
    };

    window.deleteTeam = async function(teamName) {
        confirmAction("Are you sure you want to delete team '" + teamName + "'?", async function() {
            try {
                const resp = await fetch('/v1/dashboard/manage-teams/' + encodeURIComponent(teamName), {
                    method: 'DELETE',
                    headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
                });
                if (!resp.ok) throw new Error(await resp.text());
                
                // Remove from local set
                window.availableTeams.delete(teamName);
                if (window.updateTeamDropdown) window.updateTeamDropdown();
                
                loadExplicitTeams();
                loadAuditLogs();
            } catch (err) {
                showToast('Failed to delete team: ' + err.message, 'error');
            }
        });
    };

    function loadExplicitTeams() {
        return tryApi('/dashboard/manage-teams').then(data => {
            const teams = Array.isArray(data) ? data : [];
            teams.forEach(t => { if (t.name) window.availableTeams.add(t.name); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('manageTeamsBody');
            if (!teams.length) {
                tbody.innerHTML = '<tr><td colspan="3" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No teams configured</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Create teams to organize agents and set per-team budgets.</div>'
                    + '<button onclick="document.getElementById(&#39;createTeamModal&#39;).classList.remove(&#39;hidden&#39;)" class="px-4 py-2 rounded text-[12px] font-semibold" style="background:var(--accent);color:#080A12;">Create a team</button>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = teams.map(t => '<tr>'
                + '<td><span class="font-mono text-xs font-semibold" style="color:var(--accent);">' + esc(t.name) + '</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(t.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="window.deleteTeam(this.dataset.name)" data-name="' + esc(t.name) + '" class="text-xs text-red-500 hover:text-red-400">Delete</button></td>'
                + '</tr>').join('');
        }).catch(err => console.error("Failed to load explicit teams:", err));
    }

    function loadKeys() {
        const paywall = document.getElementById('keysPaywall');
        if (!document.body.classList.contains('pro-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('keysBody').innerHTML = 
                '<tr><td class="font-medium">production-api</td><td><span class="px-2 py-0.5 rounded text-[10px] font-bold" style="background:var(--surface-2);color:var(--text-dim);">admin</span></td><td><span class="text-xs font-mono" style="color:var(--text-muted);">engineering</span></td><td class="font-mono text-xs" style="color:var(--accent);">sk_live_***</td><td><span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">active</span></td><td class="text-xs" style="color:var(--text-muted);">Oct 12, 2023</td><td><button disabled class="text-xs px-2 py-1 rounded border border-[var(--border)] opacity-50">Revoke</button></td></tr>' +
                '<tr><td class="font-medium">ci-runner</td><td><span class="px-2 py-0.5 rounded text-[10px] font-bold" style="background:var(--surface-2);color:var(--text-dim);">viewer</span></td><td><span class="text-xs font-mono" style="color:var(--text-muted);">qa-team</span></td><td class="font-mono text-xs" style="color:var(--accent);">sk_test_***</td><td><span class="text-xs font-bold text-[var(--green)] px-2 py-0.5 rounded bg-[rgba(52,211,153,0.1)]">active</span></td><td class="text-xs" style="color:var(--text-muted);">Nov 05, 2023</td><td><button disabled class="text-xs px-2 py-1 rounded border border-[var(--border)] opacity-50">Revoke</button></td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/dashboard/keys').then(data => {
            const keys = Array.isArray(data) ? data : [];
            keys.forEach(k => { if (k.team_id) window.availableTeams.add(k.team_id); });
            if (window.updateTeamDropdown) window.updateTeamDropdown();
            
            const tbody = document.getElementById('keysBody');
            if (keys.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center py-8" style="color:var(--text-muted);">No developer keys found</td></tr>';
                return;
            }
            tbody.innerHTML = keys.map(k => '<tr>'
                + '<td><div class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--text-dim)" stroke-width="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg> <span class="font-semibold">' + esc(k.name) + '</span></div></td>'
                + '<td><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded ' + (k.role === 'admin' ? 'bg-purple-900/30 text-purple-400' : 'bg-blue-900/30 text-blue-400') + '">' + esc(k.role) + '</span></td>'
                + '<td><span class="font-mono text-xs font-semibold ' + (k.team_id ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]') + '">' + (k.team_id ? esc(k.team_id) : 'Global') + '</span></td>'
                + '<td><span class="font-mono text-xs text-[var(--text-muted)]">' + esc(k.key_prefix) + '</span></td>'
                + '<td><span class="text-xs text-[var(--green)]">active</span></td>'
                + '<td><span class="text-xs text-[var(--text-muted)]">' + new Date(k.created_at).toLocaleDateString() + '</span></td>'
                + '<td><button onclick="revokeKey(&quot;' + esc(k.key_prefix) + '&quot;)" class="text-xs text-[var(--red)] hover:underline">Revoke</button></td>'
                + '</tr>').join('');
        });
    }

    window.revokeKey = async function(prefix) {
        if (!confirm('Are you sure you want to revoke this key?')) return;
        try {
            const resp = await fetch('/v1/dashboard/keys', {
                method: 'DELETE',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify({ key_prefix: prefix })
            });
            if (resp.ok) {
                showToast('Key revoked', 'success');
                loadKeys();
                loadAuditLogs();
            } else showToast('Failed to revoke key', 'error');
        } catch (e) {
            showToast('Error: ' + e.message, 'error');
        }
    }

    window.generateKey = async function() {
        const name = document.getElementById('newKeyName').value;
        const role = document.getElementById('newKeyRole').value;
        const team_id = document.getElementById('newKeyTeam').value;
        try {
            const resp = await fetch('/v1/dashboard/keys', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, role, team_id })
            });
            if (!resp.ok) throw new Error(await resp.text());
            const data = await resp.json();
            
            document.getElementById('keyModal').classList.add('hidden');
            document.getElementById('newKeyName').value = '';
            showToast('Key generated \u2014 copy it now', 'success');
            
            const tokenEl = document.getElementById('newTokenDisplay');
            tokenEl.textContent = data.token;
            document.getElementById('tokenModal').classList.remove('hidden');
            
            loadKeys();
            loadAuditLogs();
        } catch (err) {
            showToast('Failed to generate key: ' + err.message, 'error');
        }
    }

    function loadAuditLogs() {
        const paywall = document.getElementById('auditPaywall');
        if (!document.body.classList.contains('pro-theme')) {
            paywall?.classList.remove('hidden');
            document.getElementById('auditBody').innerHTML = 
                '<tr><td class="text-xs font-mono" style="color:var(--text-muted);">2 mins ago</td><td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">budget.updated</span></td><td class="text-xs font-mono">admin@company.com</td><td class="text-xs font-mono">team: engineering</td><td class="text-xs" style="color:var(--text-muted);">Changed monthly_budget_usd from 1000 to 1500</td></tr>' +
                '<tr><td class="text-xs font-mono" style="color:var(--text-muted);">1 hour ago</td><td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">key.created</span></td><td class="text-xs font-mono">system_api</td><td class="text-xs font-mono">key: sk_live_***</td><td class="text-xs" style="color:var(--text-muted);">Created new admin key for deployment</td></tr>' +
                '<tr><td class="text-xs font-mono" style="color:var(--text-muted);">Yesterday</td><td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">team.created</span></td><td class="text-xs font-mono">admin@company.com</td><td class="text-xs font-mono">team: marketing</td><td class="text-xs" style="color:var(--text-muted);">Created team with default policies</td></tr>';
            return Promise.resolve();
        }
        paywall?.classList.add('hidden');
        return tryApi('/dashboard/audit_logs').then(data => {
            const logs = Array.isArray(data) ? data : [];
            const tbody = document.getElementById('auditBody');
            if (logs.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" style="padding:40px 20px;text-align:center;">'
                    + '<div style="margin-bottom:12px;"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="1" style="opacity:0.4;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg></div>'
                    + '<div style="font-size:14px;font-weight:600;margin-bottom:4px;color:var(--text-dim);">No audit logs found</div>'
                    + '<div style="font-size:12px;color:var(--text-muted);">Events will appear here as they occur \u2014 key creation, policy changes, and security events.</div>'
                    + '</td></tr>';
                return;
            }
            tbody.innerHTML = logs.map(l => '<tr>'
                + '<td class="text-xs font-mono" style="color:var(--text-muted);">' + new Date(l.timestamp).toLocaleString() + '</td>'
                + '<td><span class="text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--surface-2)]">' + esc(l.action) + '</span></td>'
                + '<td class="text-xs font-mono">' + esc(l.actor || "system") + '</td>'
                + '<td class="text-xs font-mono">' + esc(l.resource || "-") + '</td>'
                + '<td class="text-xs" style="color:var(--text-muted);">' + (l.metadata ? JSON.stringify(l.metadata) : "") + '</td>'
                + '</tr>').join('');
        });
    }

    function showTab(tab, el) {
        document.querySelectorAll('[id^="tab-"]').forEach(t => t.classList.add('hidden'));
        document.querySelectorAll('.sidebar-link').forEach(t => t.classList.remove('active'));
        document.getElementById('tab-' + tab).classList.remove('hidden');
        if (el) el.classList.add('active');
        currentTab = tab;
        const titleEl = document.getElementById('currentSectionTitle');
        if (titleEl && el) {
            titleEl.textContent = el.textContent.trim().toUpperCase().replace(' \u2726', '');
        }
    }

    // --- Animated Number Counter ---
    function animateCounter(el, target, prefix, suffix, decimals) {
        prefix = prefix || '';
        suffix = suffix || '';
        decimals = decimals || 0;
        var start = 0;
        var duration = 800;
        var startTime = null;
        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            var current = start + (target - start) * eased;
            el.textContent = prefix + current.toFixed(decimals) + suffix;
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    // --- Skeleton Loading ---
    function showSkeletons() {
        document.querySelectorAll('.stat-value').forEach(function(el) {
            el.innerHTML = '<div class="skeleton skeleton-number"></div>';
        });
        document.querySelectorAll('.stat-label').forEach(function(el) {
            el.innerHTML = '<div class="skeleton skeleton-text"></div>';
        });
    }

    function sortTable(tableId, colIdx, type) {
        const table = document.getElementById(tableId);
        const tbody = table.querySelector('tbody');
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const dir = table.dataset.sortDir === 'asc' ? 'desc' : 'asc';
        table.dataset.sortDir = dir;

        rows.sort((a, b) => {
            let va = a.cells[colIdx]?.textContent?.trim() || '';
            let vb = b.cells[colIdx]?.textContent?.trim() || '';
            if (type === 'num') {
                va = parseFloat(va.replace(/[$,]/g, '')) || 0;
                vb = parseFloat(vb.replace(/[$,]/g, '')) || 0;
            }
            if (dir === 'asc') return va > vb ? 1 : -1;
            return va < vb ? 1 : -1;
        });

        rows.forEach(r => tbody.appendChild(r));
    }

    let dashboardAppliedPromo = null;

    async function checkDashboardPromo() {
        try {
            const resp = await fetch('/v1/promos/status');
            const data = await resp.json();
            if (data.enabled) {
                const banner = document.getElementById('dashboardPromoBanner');
                if (banner) banner.classList.remove('hidden');
                const input = document.getElementById('dashboardPromoInput');
                if (input) input.classList.remove('hidden');
            }
        } catch (err) {}
    }

    async function applyDashboardPromo() {
        const input = document.getElementById('dashboardPromoCodeInput');
        const btn = document.getElementById('dashboardPromoApplyBtn');
        const errorEl = document.getElementById('dashboardPromoError');
        const code = input.value.trim();
        if (!code) return;

        btn.textContent = 'Validating...';
        btn.disabled = true;
        errorEl.classList.add('hidden');

        try {
            const resp = await fetch('/v1/promos/validate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ code })
            });
            const data = await resp.json();

            if (data.valid) {
                dashboardAppliedPromo = data;
                document.getElementById('dashboardPromoPrice').classList.remove('hidden');
                document.getElementById('dashboardDiscountedPrice').classList.remove('hidden');
                document.getElementById('dashboardNormalPrice').classList.add('hidden');
                document.getElementById('dashboardDiscountedPrice').textContent = '$' + data.discountedPrice.toFixed(2);
                document.getElementById('dashboardPromoPrice').textContent = '$99';
                errorEl.classList.add('hidden');
            } else {
                const errorMsg = typeof data.error === 'object' ? (data.error.message || 'Invalid promo code') : (data.error || 'Invalid promo code');
                errorEl.textContent = errorMsg;
                errorEl.classList.remove('hidden');
                dashboardAppliedPromo = null;
            }
        } catch (err) {
            errorEl.textContent = 'Failed to validate promo code';
            errorEl.classList.remove('hidden');
        } finally {
            btn.textContent = 'Apply';
            btn.disabled = false;
        }
    }

    async function loadPlan() {
        try {
            const planData = await tryApi('/dashboard/plan');
            if (planData) {
                document.body.classList.remove('pro-theme', 'enterprise-theme', 'starter-theme');
                if (planData.plan === 'enterprise') {
                    document.body.classList.add('enterprise-theme', 'pro-theme', 'starter-theme');
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'ENT');
                } else if (planData.plan === 'pro') {
                    document.body.classList.add('pro-theme', 'starter-theme');
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'PRO');
                } else if (planData.plan === 'starter') {
                    document.body.classList.add('starter-theme');
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'STARTER');
                } else {
                    document.querySelectorAll('.pro-badge').forEach(b => b.textContent = 'FREE');
                }

                let paywallTitle = "Upgrade to Pro";
                let paywallAction = "View Plans";
                let paywallLink = "/#pricing";
                if (planData.plan === 'free') {
                    paywallTitle = "Upgrade to Starter";
                } else if (planData.plan === 'starter') {
                    paywallTitle = "Upgrade to Pro";
                } else if (planData.plan === 'pro') {
                    paywallTitle = "Upgrade to Enterprise";
                    paywallAction = "Contact Sales";
                    paywallLink = "mailto:sales@agent-watch.dev";
                }
                
                document.querySelectorAll('[id$="Paywall"] h3').forEach(el => {
                    if (el) el.textContent = paywallTitle;
                });
                document.querySelectorAll('[id$="Paywall"] a').forEach(el => {
                    if (el) {
                        el.textContent = paywallAction;
                        el.href = paywallLink;
                    }
                });

                const planEl = document.getElementById('currentPlan');
                if (planEl) {
                    planEl.textContent = planData.plan === 'free' ? 'Free Tier' : planData.plan === 'starter' ? 'Starter Plan' : planData.plan === 'pro' ? 'Pro Plan' : 'Enterprise';
                }

                if (planData.plan === 'enterprise') {
                    var entTab = document.getElementById('enterpriseTab');
                    if (entTab) entTab.style.display = 'flex';
                }

                const upgradeContainer = document.getElementById('billingUpgradeContainer');
                if (upgradeContainer) {
                    if (planData.plan === 'pro') {
                        upgradeContainer.innerHTML = \`
                            <h3 class="text-lg font-bold mb-2">Upgrade to Enterprise</h3>
                            <p class="text-[13px] text-[var(--text-dim)] mb-6">Get unlimited requests, custom SSO, dedicated support, and on-premise deployment options.</p>
                            
                            <div class="border border-[var(--border)] rounded-xl p-5 mb-6 relative overflow-hidden bg-[rgba(255,255,255,0.02)]">
                                <div class="flex justify-between items-center mb-4">
                                    <div>
                                        <h4 class="text-lg font-bold text-[var(--text)]">Enterprise Plan</h4>
                                        <p class="text-xs text-[var(--text-muted)]">Custom billing</p>
                                    </div>
                                    <div class="text-right">
                                        <span class="text-2xl font-bold text-[var(--accent)]">Custom</span>
                                    </div>
                                </div>
                                <ul class="space-y-2 text-[13px] text-[var(--text-dim)]">
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Unlimited Requests</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Single Sign-On (SSO)</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Custom Data Retention</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> Dedicated Support Channel</li>
                                    <li class="flex items-center gap-2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> On-Premise Deployment</li>
                                </ul>
                            </div>

                            <div class="flex flex-col gap-3">
                                <button onclick="window.location.href='https://agent-watch.dev/contact'" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--accent);color:#080A12;">
                                    Contact Sales
                                </button>
                            </div>
                        \`;
                    } else if (planData.plan === 'enterprise') {
                        upgradeContainer.innerHTML = \`
                            <h3 class="text-lg font-bold mb-2">Enterprise Plan Active</h3>
                            <p class="text-[13px] text-[var(--text-dim)] mb-6">You are on the highest tier. For support or custom configuration, contact your account manager.</p>
                            
                            <div class="flex flex-col gap-3">
                                <button onclick="window.location.href='mailto:hello@agent-watch.dev'" class="w-full py-3 rounded-lg text-sm font-bold transition-all" style="background:var(--surface-2);color:var(--text);">
                                    Contact Support
                                </button>
                            </div>
                        \`;
                    }
                }
                // Update dynamic pricing if available
                if (planData.pricing) {
                    const priceEl = document.querySelector('#billingUpgradeContainer .text-2xl.font-bold');
                    if (priceEl && planData.plan === 'free') priceEl.textContent = '$' + planData.pricing.proPriceUsd;
                    const requestLimitEl = document.querySelector('#billingUpgradeContainer .space-y-2 li:first-child');
                    if (requestLimitEl && planData.plan === 'free') requestLimitEl.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg> ' + planData.pricing.proRequestLimit.toLocaleString() + ' Requests / mo';
                }

                // Show promo banner if enabled and user is on free plan
                if (planData.plan === 'free') {
                    checkDashboardPromo();
                }

                // Governance mode indicator
                updateGovModeIndicator();

                // Usage bar
                const usageEl = document.getElementById('usageCount');
                const isUnlimited = planData.requestLimit === null || planData.requestLimit === undefined || planData.requestLimit === Infinity;
                if (usageEl) {
                    usageEl.textContent = planData.requestCount.toLocaleString() + ' / ' + (isUnlimited ? '\u221E' : planData.requestLimit.toLocaleString());
                }
                const barEl = document.getElementById('usageBar');
                if (barEl && !isUnlimited) {
                    const pct = Math.min(100, (planData.requestCount / planData.requestLimit) * 100);
                    barEl.style.width = pct + '%';
                } else if (barEl && isUnlimited) {
                    barEl.style.width = '100%';
                }
            }
        } catch (e) {
            console.error('Failed to load plan', e);
        }
    }

    // --- Governance Mode Indicator ---
    function updateGovModeIndicator() {
        tryApi('/dashboard/settings').then(function(data) {
            var indicator = document.getElementById('govModeIndicator');
            if (!indicator || !data) return;
            var mode = data.governance_mode || 'soft';
            indicator.classList.remove('hidden');
            if (mode === 'observe') {
                indicator.textContent = 'OBSERVE';
                indicator.style.background = 'rgba(57,210,192,0.1)';
                indicator.style.borderColor = 'rgba(57,210,192,0.3)';
                indicator.style.color = 'var(--cyan)';
            } else if (mode === 'soft') {
                indicator.textContent = 'SOFT';
                indicator.style.background = 'rgba(63,185,80,0.1)';
                indicator.style.borderColor = 'rgba(63,185,80,0.3)';
                indicator.style.color = 'var(--green)';
            } else if (mode === 'hard') {
                indicator.textContent = 'HARD';
                indicator.style.background = 'rgba(248,81,73,0.1)';
                indicator.style.borderColor = 'rgba(248,81,73,0.3)';
                indicator.style.color = 'var(--red)';
            }
        });
    }

    async function loadEnterprise() {
        try {
            const slaData = await tryApi('/dashboard/sla');
            if (slaData) {
                const slaEl = document.getElementById('slaStatus');
                if (slaEl) {
                    var uptimePct = (slaData.actualUptime).toFixed(3);
                    var targetPct = (slaData.targetUptime).toFixed(1);
                    var avgLatency = slaData.latency ? slaData.latency.avgMs.toFixed(0) : 0;
                    var p99Latency = slaData.latency ? slaData.latency.p99Ms.toFixed(0) : 0;
                    var downtime = (slaData.actualDowntimeMinutes || 0).toFixed(1);
                    var isBreached = !slaData.downtimeWithinBudget;

                    slaEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Uptime</span><span class="text-white">' + uptimePct + '%</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Target</span><span class="text-white">' + targetPct + '%</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Avg Latency</span><span class="text-white">' + avgLatency + 'ms</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">P99 Latency</span><span class="text-white">' + p99Latency + 'ms</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Downtime</span><span style="color:' + (isBreached ? 'var(--red)' : 'var(--green)') + ';">' + downtime + ' min</span></div>';
                }
            }
        } catch (e) {}
        try {
            var residencyData = await tryApi('/residency');
            if (residencyData) {
                var resEl = document.getElementById('residencyStatus');
                if (resEl) {
                    resEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Region</span><span class="text-white">' + residencyData.region.toUpperCase() + '</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Enforced</span><span style="color:' + (residencyData.data_residency_enforced ? 'var(--green)' : 'var(--text-muted)') + ';">' + (residencyData.data_residency_enforced ? 'Yes' : 'No') + '</span></div>';
                }
            }
        } catch (e) {}
        try {
            var ssoData = await tryApi('/dashboard/sso-status');
            var ssoEl = document.getElementById('ssoStatus');
            if (ssoEl) {
                if (ssoData && ssoData.configured) {
                    ssoEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Status</span><span style="color:var(--green);">Configured</span></div>' +
                        '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Protocol</span><span class="text-white">SAML 2.0</span></div>' +
                        '<div class="text-[11px] text-[var(--text-muted)]">XML signature verification enabled.</div>';
                } else {
                    ssoEl.innerHTML = '<div class="flex justify-between text-[12px]"><span class="text-[var(--text-dim)]">Status</span><span style="color:var(--text-muted);">Not configured</span></div>' +
                        '<div class="text-[11px] text-[var(--text-muted)]">Configure your Identity Provider (Okta, Azure AD, etc.) with the SP metadata URL.</div>';
                }
            }
        } catch (e) {}
    }

    async function downloadSoc2(event) {
        event.preventDefault();
        const btn = event.currentTarget;
        const originalText = btn.textContent;
        btn.textContent = 'Generating Export...';
        btn.style.pointerEvents = 'none';
        btn.style.opacity = '0.7';

        try {
            const response = await fetch('/v1/dashboard/compliance/soc2', {
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            
            if (!response.ok) throw new Error('Failed to download');
            
            const htmlText = await response.text();
            const blob = new Blob([htmlText], { type: 'text/html' });
            const url = window.URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'AgentWatch_SOC2_Export_' + new Date().toISOString().split('T')[0] + '.html';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        } catch (e) {
            showToast('Error generating SOC 2 export. Please try again.', 'error');
        } finally {
            btn.textContent = originalText;
            btn.style.pointerEvents = 'auto';
            btn.style.opacity = '1';
        }
    }

    async function loadPaymentHistory() {
        try {
            const data = await tryApi('/dashboard/payments');
            if (data && data.payments && data.payments.length > 0) {
                const container = document.getElementById('paymentHistoryContent');
                if (container) {
                    container.className = 'flex flex-col gap-2';
                    container.innerHTML = data.payments.map(function(p) {
                        return '<div class="flex justify-between items-center py-2 border-b border-[var(--border)]">'
                            + '<div>'
                            + '<p class="text-[13px] text-[var(--text)]">' + (p.promo_code || 'Payment') + '</p>'
                            + '<p class="text-[11px] text-[var(--text-muted)]">' + new Date(p.created_at).toLocaleDateString() + '</p>'
                            + '</div>'
                            + '<span class="text-[13px] font-mono text-[var(--accent)]">$' + (p.discount_amount || 0) + '</span>'
                            + '</div>';
                    }).join('');
                }
            }
        } catch (e) { /* ignore */ }
    }

    async function refreshAll() {
        if (!AUTH_KEY) return;
        document.getElementById('lastUpdated').textContent = 'Refreshing...';
        try {
            await loadPlan();
            await Promise.allSettled([loadSummary(), loadSessions(), loadPolicies(), loadAnomalies(), loadTrend(), loadProviders(), loadTeams(), loadBudgets(), loadAgentBudgets(), loadExplicitTeams(), loadKeys(), loadAuditLogs(), loadSettings(), loadAdvancedAnalytics(14), loadEnterprise(), loadPaymentHistory()]);
            document.getElementById('lastUpdated').textContent = 'Updated ' + new Date().toLocaleTimeString();
            refreshCountdown = 30; // Reset countdown after refresh
        } catch (e) {
            document.getElementById('lastUpdated').textContent = 'Refresh failed';
        }
    }

    async function payWithRazorpay() {
        // Load Razorpay dynamically if not already loaded
        if (!window.Razorpay) {
            await new Promise((resolve, reject) => {
                const script = document.createElement('script');
                script.src = 'https://checkout.razorpay.com/v1/checkout.js';
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        }

        const amountUsd = 99; // Hardcoded for Pro Plan
        
        const statusEl = document.getElementById('paymentStatus');
        statusEl.textContent = 'Initializing payment...';
        statusEl.style.color = 'var(--text-dim)';
        
        // Use USD (cents) \u2014 discount applied by backend if promo code provided
        const amountCents = amountUsd * 100;
        let description = 'Pro Subscription ($99/mo)';
        if (dashboardAppliedPromo) {
            description = 'Pro Subscription - 50% OFF first month ($49.50/mo)';
        }

        try {
            const body = { amount: amountCents, currency: 'USD' };
            if (dashboardAppliedPromo) body.promo_code = dashboardAppliedPromo.code || 'PH50';

            const resp = await fetch('/v1/payments/create-order', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + AUTH_KEY,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            if (!resp.ok) throw new Error(await resp.text());
            const data = await resp.json();

            const options = {
                "key": data.key_id,
                "amount": data.amount,
                "currency": data.currency,
                "name": "AgentWatch",
                "description": description,
                "order_id": data.order_id,
                "handler": async function (response) {
                    statusEl.textContent = 'Verifying payment...';
                    try {
                        const verifyResp = await fetch('/v1/payments/verify', {
                            method: 'POST',
                            headers: {
                                'Authorization': 'Bearer ' + AUTH_KEY,
                                'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_signature: response.razorpay_signature
                            })
                        });
                        
                        if (!verifyResp.ok) throw new Error(await verifyResp.text());
                        
                        statusEl.textContent = 'Payment successful! Credits added.';
                        statusEl.style.color = 'var(--green)';
                    } catch (err) {
                        statusEl.textContent = 'Payment verification failed: ' + err.message;
                        statusEl.style.color = 'var(--red)';
                    }
                },
                "theme": {
                    "color": "#58A6FF"
                }
            };
            
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response){
                statusEl.textContent = 'Payment failed: ' + response.error.description;
                statusEl.style.color = 'var(--red)';
            });
            rzp.open();
            statusEl.textContent = 'Waiting for payment...';

        } catch (err) {
            statusEl.textContent = 'Failed to create order: ' + err.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    function loadSettings() {
        tryApi('/dashboard/settings').then(data => {
            if (data) {
                document.getElementById('slackWebhookUrl').value = data.webhookUrl || '';
                document.getElementById('alertEmail').value = data.alertEmail || '';
                document.getElementById('alertThreshold').value = data.alertThreshold || 80;
                document.getElementById('dataRetention').value = data.dataRetention || 0;
                


                if (data.cacheEnabled) {
                    document.getElementById('cacheEnabled').checked = true;
                }
                if (data.block_on_pii) {
                    document.getElementById('blockOnPii').checked = true;
                }
                if (data.loop_detection_action) {
                    document.getElementById('loopDetectionAction').value = data.loop_detection_action;
                }
                if (data.governance_mode) {
                    var govModeEl = document.querySelector('input[name="governanceMode"][value="' + data.governance_mode + '"]');
                    if (govModeEl) govModeEl.checked = true;
                }
            }
        });
    }

    async function saveSettings(type, btn) {
        const originalText = btn.textContent;
        btn.textContent = 'Saving...';
        const statusEl = document.getElementById('settingsStatus');
        
        let payload = {};
        if (type === 'alerts') {
            payload = {
                alertEmail: document.getElementById('alertEmail').value,
                alertThreshold: parseInt(document.getElementById('alertThreshold').value) || 80,
                webhookUrl: document.getElementById('slackWebhookUrl').value.trim()
            };
        } else if (type === 'privacy') {
            payload = {
                dataRetention: parseInt(document.getElementById('dataRetention').value) || 0
            };

        } else if (type === 'performance') {
            payload = {
                cacheEnabled: document.getElementById('cacheEnabled').checked
            };
        } else if (type === 'security') {
            var governanceModeEl = document.querySelector('input[name="governanceMode"]:checked');
            payload = {
                governance_mode: governanceModeEl ? governanceModeEl.value : 'soft',
                block_on_pii: document.getElementById('blockOnPii').checked,
                loop_detection_action: document.getElementById('loopDetectionAction').value
            };
        }

        try {
            const resp = await fetch('/v1/dashboard/settings', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY, 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.error || err.message || 'Failed to save');
            }
            btn.textContent = 'Saved!';
            showToast('Settings saved', 'success');
            clearUnsaved();
            statusEl.textContent = 'Settings updated successfully.';
            statusEl.style.color = 'var(--green)';
            setTimeout(() => { btn.textContent = originalText; statusEl.textContent = ''; }, 2000);
            // Update governance mode indicator if security settings were saved
            if (type === 'security') updateGovModeIndicator();
        } catch (e) {
            btn.textContent = originalText;
            statusEl.textContent = e.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    async function exportData(btn) {
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Exporting...';
        const statusEl = document.getElementById('settingsStatus');
        
        try {
            const resp = await fetch('/v1/dashboard/settings/export', {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.error || err.message || 'Export failed');
            }
            
            const blob = await resp.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'agentwatch_logs.csv';
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            
            btn.innerHTML = originalText;
            statusEl.textContent = 'Export complete.';
            statusEl.style.color = 'var(--green)';
            setTimeout(() => statusEl.textContent = '', 3000);
        } catch (e) {
            btn.innerHTML = originalText;
            statusEl.textContent = e.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    async function dangerAction(btn, action) {
        if (!confirm('Are you absolutely sure? This action cannot be undone.')) return;
        const originalText = btn.textContent;
        btn.textContent = 'Processing...';
        const statusEl = document.getElementById('settingsStatus');
        
        const endpoint = action === 'Data reset' ? '/v1/dashboard/settings/reset' : '/v1/dashboard/settings/delete';
        
        try {
            const resp = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Authorization': 'Bearer ' + AUTH_KEY }
            });
            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.error || err.message || 'Action failed');
            }
            if (action === 'Workspace deleted') {
                localStorage.removeItem('agentwatch_key');
                window.location.reload();
                return;
            }
            btn.textContent = originalText;
            statusEl.textContent = action + ' successfully.';
            statusEl.style.color = 'var(--red)';
            setTimeout(() => statusEl.textContent = '', 3000);
        } catch (e) {
            btn.textContent = originalText;
            statusEl.textContent = e.message;
            statusEl.style.color = 'var(--red)';
        }
    }

    let chartsInstance = {};
    Chart.defaults.color = '#7D8590';
    Chart.defaults.font.family = 'Inter';

    function initOrUpdateChart(id, type, data, options) {
        if (chartsInstance[id]) chartsInstance[id].destroy();
        const ctx = document.getElementById(id).getContext('2d');
        chartsInstance[id] = new Chart(ctx, { type, data, options });
    }

    function loadAdvancedAnalytics(days) {
        days = days || 14;

        // Tier-based feature gating
        var isPro = document.body.classList.contains('pro-theme') || document.body.classList.contains('starter-theme');
        var isEnt = document.body.classList.contains('enterprise-theme');

        // Time range: Free=7D only, Starter/Pro=7/14/30D, Enterprise=all
        if (!isPro && days > 7) days = 7;
        document.querySelectorAll('.analytics-range-btn').forEach(function(btn) {
            var btnDays = parseInt(btn.getAttribute('data-days'));
            if (!isPro && btnDays > 7) {
                btn.style.opacity = '0.3';
                btn.style.pointerEvents = 'none';
                btn.title = 'Upgrade to Starter for extended time ranges';
            } else {
                btn.style.opacity = '1';
                btn.style.pointerEvents = 'auto';
                btn.title = '';
            }
        });

        // Hide Pro/Enterprise features for Free users
        var govCards = document.getElementById('govCardsRow');
        var govChart = document.getElementById('chartGovernance');
        var teamChart = document.getElementById('chartCostByTeam');
        var agentContainer = document.getElementById('chartCostByAgentContainer');
        if (govCards) govCards.style.display = isPro ? 'grid' : 'none';
        if (govChart) govChart.closest('.chart-container').style.display = isPro ? 'block' : 'none';
        if (teamChart) teamChart.closest('.chart-container').style.display = isPro ? 'block' : 'none';
        if (agentContainer) agentContainer.style.display = isEnt ? 'block' : 'none';
        document.querySelectorAll('.analytics-range-btn').forEach(function(btn) {
            if (parseInt(btn.getAttribute('data-days')) === days) {
                btn.style.background = 'var(--accent)';
                btn.style.color = '#080A12';
                btn.style.border = 'none';
            } else {
                btn.style.background = 'rgba(255,255,255,0.05)';
                btn.style.color = 'var(--text-dim)';
                btn.style.border = '1px solid var(--border)';
            }
        });

        tryApi('/dashboard/analytics/advanced?days=' + days).then(data => {
            const paywall = document.getElementById('advancedPaywall');
            if (!data || data.error) {
                paywall.classList.remove('hidden');
                // Use muted colors for paywall placeholders
                var mutedColor = '#2a2f35';
                var mutedBorder = '#3a3f45';
                initOrUpdateChart('chartTraffic', 'line', { 
                    labels:['','','','',''], 
                    datasets:[{
                        data:[10,20,15,30,25],
                        borderColor: mutedBorder,
                        backgroundColor: 'rgba(42,47,53,0.3)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}});
                initOrUpdateChart('chartCostByModel', 'bar', { 
                    labels:['A','B','C'], 
                    datasets:[{
                        data:[10,20,15],
                        backgroundColor: mutedColor,
                        borderColor: mutedBorder,
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}});
                initOrUpdateChart('chartLatency', 'bar', { 
                    labels:['X','Y'], 
                    datasets:[{
                        data:[100,200],
                        backgroundColor: mutedColor,
                        borderColor: mutedBorder,
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{display:false},y:{display:false}}});
                initOrUpdateChart('chartTokens', 'doughnut', { 
                    labels:['P','C'], 
                    datasets:[{
                        data:[70,30],
                        backgroundColor:[mutedColor, '#1a1f25'],
                        borderColor: [mutedBorder, '#2a2f35'],
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}}});
                initOrUpdateChart('chartGovernance', 'bar', { 
                    labels:['Allowed','Warned','Blocked'], 
                    datasets:[{
                        data:[100,5,2],
                        backgroundColor:[mutedColor, mutedColor, mutedColor],
                        borderColor: [mutedBorder, mutedBorder, mutedBorder],
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}}});
                initOrUpdateChart('chartCostByTeam', 'bar', { 
                    labels:['Team A','Team B'], 
                    datasets:[{
                        data:[0.5,0.3],
                        backgroundColor:[mutedColor, mutedColor],
                        borderColor: [mutedBorder, mutedBorder],
                        borderWidth: 1
                    }]
                }, {responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,grid:{color:'rgba(255,255,255,0.04)'}},x:{grid:{display:false}}}});
                return;
            }
            
            paywall.classList.add('hidden');

            // Governance actions metrics
            var gov = data.governanceActions || { blocked: 0, warned: 0, allowed: 0 };
            var govTotal = gov.blocked + gov.warned + gov.allowed;
            animateCounter(document.getElementById('govAllowed'), gov.allowed, '', '', 0);
            animateCounter(document.getElementById('govWarned'), gov.warned, '', '', 0);
            animateCounter(document.getElementById('govBlocked'), gov.blocked, '', '', 0);

            // Cost per session
            var sessions = data.traffic ? data.traffic.reduce(function(a, d) { return a + (d.sessions || 0); }, 0) : 0;
            var totalCost = data.costByModel ? data.costByModel.reduce(function(a, d) { return a + d.cost; }, 0) : 0;
            var costPerSession = sessions > 0 ? totalCost / sessions : 0;
            animateCounter(document.getElementById('costPerSession'), costPerSession, '$', '', 4);

            // Refined Color System \u2014 5 core colors, no gimmick
            var palette = {
                primary: { r: 88, g: 166, b: 255, hex: '#58A6FF' },    // Blue accent
                secondary: { r: 167, g: 119, b: 227, hex: '#A777E3' }, // Purple
                success: { r: 63, g: 185, b: 80, hex: '#3FB950' },     // Green
                warning: { r: 210, g: 153, b: 34, hex: '#D29922' },    // Amber
                danger: { r: 248, g: 81, b: 73, hex: '#F85149' },      // Red
                muted: { r: 139, g: 148, b: 158, hex: '#8B949E' }      // Gray
            };

            function rgba(color, alpha) {
                return 'rgba(' + color.r + ',' + color.g + ',' + color.b + ',' + alpha + ')';
            }

            function createGradient(ctx, area, colorTop, colorBottom) {
                var gradient = ctx.createLinearGradient(0, area.top, 0, area.bottom);
                gradient.addColorStop(0, rgba(colorTop, 0.3));
                gradient.addColorStop(0.5, rgba(colorTop, 0.12));
                gradient.addColorStop(1, rgba(colorBottom, 0.02));
                return gradient;
            }

            // Color assignments per chart \u2014 restrained, professional
            var chartColors = {
                traffic: { line: palette.primary, fill: palette.primary },
                costByModel: { bars: [palette.primary, palette.secondary, palette.muted, palette.muted, palette.muted] },
                latency: { bars: [palette.primary, palette.secondary, palette.muted, palette.muted, palette.muted] },
                tokens: { prompt: palette.primary, completion: palette.secondary },
                governance: { allowed: palette.success, warned: palette.warning, blocked: palette.danger },
                costByTeam: { bars: [palette.primary, palette.secondary, palette.muted, palette.muted] }
            };

            // Daily Request Traffic \u2014 refined gradient
            initOrUpdateChart('chartTraffic', 'line', {
                labels: data.traffic.map(function(d) { return d.date; }),
                datasets: [{
                    label: 'Requests',
                    data: data.traffic.map(function(d) { return d.requests; }),
                    borderColor: chartColors.traffic.line.hex,
                    tension: 0.4,
                    fill: true,
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return rgba(chartColors.traffic.line, 0.1);
                        return createGradient(chart.ctx, area, chartColors.traffic.line, chartColors.traffic.fill);
                    },
                    pointBackgroundColor: chartColors.traffic.line.hex,
                    pointBorderColor: '#0d1117',
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 7,
                    pointHoverBackgroundColor: chartColors.traffic.line.hex,
                    pointHoverBorderColor: '#ffffff',
                    pointHoverBorderWidth: 2,
                    borderWidth: 2.5
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
                        callbacks: {
                            label: function(ctx) {
                                return ctx.parsed.y.toLocaleString() + ' requests';
                            }
                        }
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58', 
                            maxRotation: 45,
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Cost by Model \u2014 refined gradient bars
            initOrUpdateChart('chartCostByModel', 'bar', {
                labels: data.costByModel.map(function(d) { return d.model; }),
                datasets: [{
                    label: 'Cost ($)',
                    data: data.costByModel.map(function(d) { return d.cost; }),
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.costByModel.bars[0].hex;
                        var colorIndex = ctx.dataIndex % chartColors.costByModel.bars.length;
                        var baseColor = chartColors.costByModel.bars[colorIndex];
                        var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByModel.bars.length;
                        return chartColors.costByModel.bars[colorIndex].hex;
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByModel.bars.length;
                        return rgba(chartColors.costByModel.bars[colorIndex], 0.95);
                    }
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: { 
                            label: function(ctx) { 
                                return '$' + ctx.parsed.y.toFixed(4); 
                            } 
                        } 
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Avg Latency by Provider \u2014 refined gradient bars
            initOrUpdateChart('chartLatency', 'bar', {
                labels: data.latencyByProvider.map(function(d) { return d.provider; }),
                datasets: [{
                    label: 'Latency (ms)',
                    data: data.latencyByProvider.map(function(d) { return d.avgLatency; }),
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.latency.bars[0].hex;
                        var colorIndex = ctx.dataIndex % chartColors.latency.bars.length;
                        var baseColor = chartColors.latency.bars[colorIndex];
                        var gradient = chart.ctx.createLinearGradient(area.left, 0, area.right, 0);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.latency.bars.length;
                        return chartColors.latency.bars[colorIndex].hex;
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.latency.bars.length;
                        return rgba(chartColors.latency.bars[colorIndex], 0.95);
                    }
                }]
            }, { 
                indexAxis: 'y', 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: { 
                            label: function(ctx) { 
                                return ctx.parsed.x.toFixed(0) + 'ms'; 
                            } 
                        } 
                    } 
                }, 
                scales: { 
                    x: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    y: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Token Efficiency \u2014 refined doughnut
            initOrUpdateChart('chartTokens', 'doughnut', {
                labels: ['Prompt Tokens', 'Completion Tokens'],
                datasets: [{ 
                    data: [data.tokens.promptTokens, data.tokens.completionTokens], 
                    backgroundColor: [
                        rgba(chartColors.tokens.prompt, 0.85),
                        rgba(chartColors.tokens.completion, 0.65)
                    ],
                    borderColor: [
                        chartColors.tokens.prompt.hex,
                        chartColors.tokens.completion.hex
                    ],
                    borderWidth: 2,
                    hoverOffset: 10,
                    hoverBackgroundColor: [
                        rgba(chartColors.tokens.prompt, 0.95),
                        rgba(chartColors.tokens.completion, 0.85)
                    ]
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { 
                        position: 'bottom', 
                        labels: { 
                            color: '#8B949E', 
                            padding: 16, 
                            usePointStyle: true, 
                            pointStyle: 'circle',
                            font: { size: 12 }
                        } 
                    }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(ctx) {
                                var total = ctx.dataset.data.reduce(function(a, b) { return a + b; }, 0);
                                var percentage = ((ctx.raw / total) * 100).toFixed(1);
                                return ctx.label + ': ' + ctx.raw.toLocaleString() + ' (' + percentage + '%)';
                            }
                        }
                    } 
                }, 
                cutout: '70%', 
                animation: { 
                    animateRotate: true, 
                    duration: 1200,
                    easing: 'easeOutQuart'
                } 
            });

            // Governance Actions \u2014 refined semantic colors
            initOrUpdateChart('chartGovernance', 'bar', {
                labels: ['Allowed', 'Warned', 'Blocked'],
                datasets: [{
                    label: 'Count',
                    data: [gov.allowed, gov.warned, gov.blocked],
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.governance.allowed.hex;
                        var colors = [
                            chartColors.governance.allowed,
                            chartColors.governance.warned,
                            chartColors.governance.blocked
                        ];
                        var baseColor = colors[ctx.dataIndex] || colors[0];
                        var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colors = [
                            chartColors.governance.allowed.hex,
                            chartColors.governance.warned.hex,
                            chartColors.governance.blocked.hex
                        ];
                        return colors[ctx.dataIndex] || colors[0];
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colors = [
                            chartColors.governance.allowed,
                            chartColors.governance.warned,
                            chartColors.governance.blocked
                        ];
                        return rgba(colors[ctx.dataIndex] || colors[0], 0.95);
                    }
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });

            // Cost by Team \u2014 refined gradient bars
            initOrUpdateChart('chartCostByTeam', 'bar', {
                labels: ['Default'],
                datasets: [{
                    label: 'Cost ($)',
                    data: [totalCost],
                    backgroundColor: function(ctx) {
                        var chart = ctx.chart;
                        var area = chart.chartArea;
                        if (!area) return chartColors.costByTeam.bars[0].hex;
                        var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                        var baseColor = chartColors.costByTeam.bars[colorIndex];
                        var gradient = chart.ctx.createLinearGradient(0, area.bottom, 0, area.top);
                        gradient.addColorStop(0, rgba(baseColor, 0.2));
                        gradient.addColorStop(0.5, rgba(baseColor, 0.55));
                        gradient.addColorStop(1, rgba(baseColor, 0.85));
                        return gradient;
                    },
                    borderColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                        return chartColors.costByTeam.bars[colorIndex].hex;
                    },
                    borderWidth: 1,
                    borderRadius: 6,
                    borderSkipped: false,
                    hoverBackgroundColor: function(ctx) {
                        var colorIndex = ctx.dataIndex % chartColors.costByTeam.bars.length;
                        return rgba(chartColors.costByTeam.bars[colorIndex], 0.95);
                    }
                }]
            }, { 
                responsive: true, 
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false }, 
                    tooltip: { 
                        backgroundColor: 'rgba(13,17,23,0.95)', 
                        titleColor: '#F0F6FC', 
                        bodyColor: '#8B949E', 
                        borderColor: 'rgba(255,255,255,0.1)', 
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: { 
                            label: function(ctx) { 
                                return '$' + ctx.parsed.y.toFixed(4); 
                            } 
                        } 
                    } 
                }, 
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        grid: { 
                            color: 'rgba(255,255,255,0.03)'
                        }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    }, 
                    x: { 
                        grid: { display: false }, 
                        ticks: { 
                            color: '#484F58',
                            font: { size: 11 }
                        },
                        border: { display: false }
                    } 
                }, 
                animation: { 
                    duration: 1200, 
                    easing: 'easeOutQuart' 
                } 
            });
        });
    }

    function loadAnalyticsForDays(days) {
        loadAdvancedAnalytics(days);
    }

    if (AUTH_KEY) {
        refreshAll();
        // Show countdown timer and start auto-refresh
        document.getElementById('refreshCountdown').classList.remove('hidden');
        startAutoRefresh();
        // Set up promo apply button
        const promoApplyBtn = document.getElementById('dashboardPromoApplyBtn');
        if (promoApplyBtn) {
            promoApplyBtn.addEventListener('click', applyDashboardPromo);
        }
        // Track unsaved changes in settings
        document.querySelectorAll('#tab-settings input, #tab-settings select').forEach(function(el) {
            el.addEventListener('change', markUnsaved);
        });
    }
    <\/script>
</body>
</html>`;
})();
