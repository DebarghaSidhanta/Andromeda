# Andromeda

Andromeda is a static, client-side web observatory designed for analyzing night-sky visibility, celestial catalogs, altitude profiles, and astronomy-oriented weather data.

## Overview

The application runs without a build pipeline, backend server, or embedded credentials. It combines deterministic client-side astronomy utilities with bounded external requests to Open-Meteo endpoints, offline service-worker caching, and browser-persisted display preferences.

## Key Capabilities

- **Sky Map Visualization:** Interactive celestial projection with live-time synchronization, manual time scrubbing, and red-light night vision.
- **Altitude Charting:** Time-series elevation tracking for astronomical targets.
- **Catalog and Location Search:** Structured city and object lookups with coordinate and query validation.
- **Weather Integration:** Open-Meteo data retrieval with `AbortController` timeouts, cached offline fallback, and DOM-safe rendering (`replaceChildren`, `textContent`, `createElementNS`).
- **Session Preferences and Security:** Theme and night-vision state stored in `localStorage`, paired with a restrictive Content Security Policy (`default-src 'self'`, `script-src 'self'`, and explicit Open-Meteo `connect-src` allowances).

## Repository Layout

```text
.
├── index.html
├── manifest.json
├── sw.js
├── README.md
├── assets/
│   └── andromeda-logo.jpg
├── css/
│   └── styles.css
└── js/
    ├── astronomy.js
    ├── cities.js
    ├── catalog.js
    ├── weather.js
    ├── altitudeChart.js
    ├── skymap.js
    ├── app.js
    └── sw-register.js
