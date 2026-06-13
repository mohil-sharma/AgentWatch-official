export const robotsTxt = `User-agent: *
Allow: /
Sitemap: https://agent-watch.dev/sitemap.xml`;

export const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://agent-watch.dev/</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;

export const logoSocialSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">
    <defs>
        <linearGradient id="ns" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA"/>
            <stop offset="40%" stop-color="#A78BFA"/>
            <stop offset="100%" stop-color="#34D399"/>
        </linearGradient>
        <linearGradient id="nsf" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.12"/>
            <stop offset="50%" stop-color="#A78BFA" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#34D399" stop-opacity="0.05"/>
        </linearGradient>
        <linearGradient id="ne" x1="35" y1="45" x2="85" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#34D399"/>
            <stop offset="50%" stop-color="#38BDF8"/>
            <stop offset="100%" stop-color="#A78BFA"/>
        </linearGradient>
        <radialGradient id="np" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stop-color="#34D399"/>
            <stop offset="60%" stop-color="#06B6D4"/>
            <stop offset="100%" stop-color="#3B82F6"/>
        </radialGradient>
        <linearGradient id="npl" x1="15" y1="90" x2="105" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0"/>
            <stop offset="20%" stop-color="#60A5FA"/>
            <stop offset="50%" stop-color="#A78BFA"/>
            <stop offset="80%" stop-color="#34D399"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
        </linearGradient>
        <filter id="ng"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    
    <!-- Solid Dark Background with Rounded Corners -->
    <rect width="120" height="120" fill="#080A12" rx="24"/>
    
    <!-- Logo SVG -->
    <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="url(#nsf)" stroke="url(#ns)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 58c0 0 11-16 28-16s28 16 28 16-11 16-28 16-28-16-28-16z" fill="none" stroke="url(#ne)" stroke-width="2.5" stroke-linecap="round" filter="url(#ng)"/>
    <circle cx="60" cy="58" r="7" fill="url(#np)" opacity="0.9"/>
    <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
    <circle cx="57" cy="55" r="1.5" fill="white" opacity="0.7"/>
    <path d="M18 92h12l4-8 6 16 6-12 4 8 6-6 4 4h16" stroke="url(#npl)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#ng)"/>
</svg>`;

export const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none">
    <defs>
        <linearGradient id="ns" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA"/>
            <stop offset="40%" stop-color="#A78BFA"/>
            <stop offset="100%" stop-color="#34D399"/>
        </linearGradient>
        <linearGradient id="nsf" x1="20" y1="10" x2="100" y2="110" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.12"/>
            <stop offset="50%" stop-color="#A78BFA" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#34D399" stop-opacity="0.05"/>
        </linearGradient>
        <linearGradient id="ne" x1="35" y1="45" x2="85" y2="75" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#34D399"/>
            <stop offset="50%" stop-color="#38BDF8"/>
            <stop offset="100%" stop-color="#A78BFA"/>
        </linearGradient>
        <radialGradient id="np" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stop-color="#34D399"/>
            <stop offset="60%" stop-color="#06B6D4"/>
            <stop offset="100%" stop-color="#3B82F6"/>
        </radialGradient>
        <linearGradient id="npl" x1="15" y1="90" x2="105" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#60A5FA" stop-opacity="0"/>
            <stop offset="20%" stop-color="#60A5FA"/>
            <stop offset="50%" stop-color="#A78BFA"/>
            <stop offset="80%" stop-color="#34D399"/>
            <stop offset="100%" stop-color="#38BDF8" stop-opacity="0"/>
        </linearGradient>
        <filter id="ng"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <path d="M60 12L18 30v24c0 24 17 40 42 48 25-8 42-24 42-48V30L60 12z" fill="url(#nsf)" stroke="url(#ns)" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 58c0 0 11-16 28-16s28 16 28 16-11 16-28 16-28-16-28-16z" fill="none" stroke="url(#ne)" stroke-width="2.5" stroke-linecap="round" filter="url(#ng)"/>
    <circle cx="60" cy="58" r="7" fill="url(#np)" opacity="0.9"/>
    <circle cx="60" cy="58" r="3.5" fill="#080A12"/>
    <circle cx="57" cy="55" r="1.5" fill="white" opacity="0.7"/>
    <path d="M18 92h12l4-8 6 16 6-12 4 8 6-6 4 4h16" stroke="url(#npl)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" filter="url(#ng)"/>
</svg>`;
