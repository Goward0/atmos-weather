# ⛅ Atmos — Weather App

A clean, real-time weather application built with vanilla HTML, CSS, and JavaScript. Fetches current conditions and a short-range forecast from the [OpenWeatherMap API](https://openweathermap.org/api).

> Built as a frontend portfolio project — zero dependencies, fully responsive, dark-themed.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=000)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Atmos screenshot](assets/screenshot.png) 

---

## Features

- **Current weather** — temperature, feels-like, humidity, pressure, wind speed & direction, visibility, sunrise/sunset
- **3-hour forecast strip** — scrollable short-range outlook (6 blocks)
- **Unit toggle** — switch between Metric (°C) and Imperial (°F)
- **Dark editorial UI** — DM Serif Display + DM Sans typography, ambient gradients, smooth animations
- **Responsive** — mobile-first layout that works from 320 px up
- **Accessible** — semantic HTML, `aria-live` for dynamic results, `prefers-reduced-motion` support
- **Error handling** — toast notifications for invalid keys, unknown cities, timeouts, and network issues
- **XSS-safe** — all API data is escaped before rendering
- **Zero dependencies** — no frameworks, no build step

## Getting Started

### Prerequisites

You need a free API key from OpenWeatherMap:

1. Create an account at [openweathermap.org](https://home.openweathermap.org/users/sign_up)
2. Navigate to **API keys** in your account dashboard
3. Copy your key (it may take a few minutes to activate)

### Setup

```bash
# Clone the repo
git clone https://github.com/goward0/atmos-weather.git
cd atmos-weather

# Add your API key
# Open src/config.js and replace YOUR_API_KEY_HERE with your key

# Open in browser — no build step needed
open index.html
```

> **Tip:** For local development with live reload, use any static server:
> ```bash
> npx serve .
> # or
> python3 -m http.server 8000
> ```

### Environment Security

> **Never commit a real API key to a public repo.** For production use, serve the key from a backend proxy or environment variable. The current setup is fine for a portfolio demo with a free-tier key.

## Project Structure

```
atmos-weather/
├── index.html          # Entry point — semantic markup, no inline code
├── src/
│   ├── style.css       # All styles — CSS variables, responsive, animations
│   ├── config.js       # API key & endpoint configuration
│   └── app.js          # Application logic — fetch, render, UI helpers
├── assets/             # Screenshots, additional assets
├── LICENSE             # MIT License
└── README.md
```

## Architecture Decisions

| Decision | Rationale |
|---|---|
| Vanilla JS (no framework) | Demonstrates core frontend fundamentals — DOM manipulation, async/await, event handling — without framework abstractions |
| Single-page, no build step | Zero friction to run; reviewers can clone and open `index.html` immediately |
| IIFE module pattern | Avoids global scope pollution while keeping the project build-tool-free |
| `Promise.all` for parallel fetches | Current weather + forecast load simultaneously, halving perceived wait time |
| CSS custom properties | Consistent theming with a single source of truth for the design system |
| `AbortController` timeout | Prevents hanging requests on slow connections |
| HTML escaping (`esc()`) | Prevents XSS from API-supplied city names or descriptions |

## Customisation

**Change the colour scheme** — edit the CSS variables in `:root` at the top of `src/style.css`.

**Add more forecast blocks** — increase `FORECAST_CNT` in `src/config.js` (max 40 = 5 days).

**Switch to a different API** — update the endpoints in `src/config.js` and adjust the response parsing in `render()`.

## License

[MIT](LICENSE) — feel free to use this as a starting point for your own projects.
