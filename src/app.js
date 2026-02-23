// ==========================================================
// Atmos — Main Application
// ==========================================================

(() => {
  'use strict';

  // --------------------------------------------------------
  // DOM References
  // --------------------------------------------------------
  const dom = {
    city:        document.getElementById('city'),
    units:       document.getElementById('units'),
    searchBtn:   document.getElementById('searchBtn'),
    emptyState:  document.getElementById('emptyState'),
    weatherData: document.getElementById('weatherData'),
    statusDot:   document.getElementById('statusDot'),
    statusText:  document.getElementById('statusText'),
    timestamp:   document.getElementById('timestamp'),
    toast:       document.getElementById('toast'),
  };

  // --------------------------------------------------------
  // Event Listeners
  // --------------------------------------------------------
  dom.searchBtn.addEventListener('click', fetchWeather);
  dom.city.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchWeather();
  });
  dom.city.focus();

  // --------------------------------------------------------
  // Core: Fetch & Display Weather
  // --------------------------------------------------------

  /** Main entry — validates input, fetches data, renders UI. */
  async function fetchWeather() {
    const city = dom.city.value.trim();
    if (!city) {
      showToast('Please enter a city name.');
      dom.city.focus();
      return;
    }

    const units = dom.units.value;
    setLoading(true);
    setStatus('Fetching…', 'loading');

    try {
      const [weather, forecast] = await Promise.all([
        apiFetch(CONFIG.BASE_WEATHER, { q: city, units }),
        apiFetch(CONFIG.BASE_FORECAST, { q: city, units, cnt: CONFIG.FORECAST_CNT }).catch(() => null),
      ]);

      render(weather, forecast, units);
      setStatus('Updated', 'ok');
      dom.timestamp.textContent = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (err) {
      setStatus('Error', 'error');
      showToast(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  // --------------------------------------------------------
  // API Helper
  // --------------------------------------------------------

  /**
   * Fetch JSON from the OpenWeatherMap API with timeout support.
   * @param {string} base  - API endpoint URL.
   * @param {Object} query - Query-string parameters (without appid).
   * @returns {Promise<Object>} Parsed JSON response.
   */
  async function apiFetch(base, query) {
    const params = new URLSearchParams({ ...query, appid: CONFIG.API_KEY });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CONFIG.TIMEOUT_MS);

    try {
      const res = await fetch(`${base}?${params}`, { signal: controller.signal });

      if (res.status === 401) {
        throw new Error('Invalid API key. Check your OpenWeatherMap key and try again.');
      }
      if (res.status === 404) {
        throw new Error(`City "${query.q}" not found. Check the spelling and try again.`);
      }
      if (!res.ok) {
        throw new Error(`API error (${res.status}).`);
      }

      return await res.json();
    } catch (err) {
      if (err.name === 'AbortError') {
        throw new Error('Request timed out. Please check your connection and try again.');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  // --------------------------------------------------------
  // Render
  // --------------------------------------------------------

  /**
   * Build and inject the results HTML.
   * @param {Object}      w        - Current weather response.
   * @param {Object|null} forecast - Forecast response (nullable).
   * @param {string}      units    - 'metric' | 'imperial'.
   */
  function render(w, forecast, units) {
    const tempUnit  = units === 'metric' ? '°C' : '°F';
    const speedUnit = units === 'metric' ? 'm/s' : 'mph';
    const icon      = w.weather?.[0]?.icon || '01d';
    const desc      = capitalize(w.weather?.[0]?.description || '');
    const windDir   = w.wind?.deg != null ? degToCompass(w.wind.deg) : '';

    // Forecast strip
    let forecastHTML = '';
    if (forecast?.list?.length) {
      const items = forecast.list.map((f) => {
        const time  = new Date(f.dt * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const fIcon = f.weather?.[0]?.icon || '01d';
        return `
          <div class="forecast-item">
            <div class="forecast-time">${time}</div>
            <div class="forecast-icon"><img src="${CONFIG.ICON_URL(fIcon)}" alt="" loading="lazy"></div>
            <div class="forecast-temp">${Math.round(f.main.temp)}${tempUnit}</div>
          </div>`;
      }).join('');
      forecastHTML = `<div class="forecast-strip">${items}</div>`;
    }

    dom.weatherData.innerHTML = `
      <div class="location-header">
        <span class="location-name">${esc(w.name)}</span>
        ${w.sys?.country ? `<span class="location-country">${esc(w.sys.country)}</span>` : ''}
      </div>
      <div class="condition-text">${esc(desc)}</div>

      <div class="temp-hero">
        <div class="weather-icon-large">
          <img src="${CONFIG.ICON_URL(icon)}" alt="${esc(desc)}">
        </div>
        <div>
          <div class="temp-value">${Math.round(w.main.temp)}<span class="temp-unit">${tempUnit}</span></div>
          <div class="feels-like">Feels like ${Math.round(w.main.feels_like)}${tempUnit}</div>
        </div>
      </div>

      <div class="stat-grid">
        ${statCard('humidity', `${w.main.humidity}%`, 'Humidity')}
        ${statCard('pressure', `${w.main.pressure} <small>hPa</small>`, 'Pressure')}
        ${statCard('wind', `${w.wind?.speed ?? '—'} <small>${speedUnit}</small>${windDir ? ` <small>${windDir}</small>` : ''}`, 'Wind')}
        ${statCard('sunrise', formatUnixTime(w.sys?.sunrise), 'Sunrise')}
        ${statCard('sunset', formatUnixTime(w.sys?.sunset), 'Sunset')}
        ${statCard('visibility', w.visibility != null ? `${(w.visibility / 1000).toFixed(1)} km` : '—', 'Visibility')}
      </div>

      ${forecastHTML}
    `;

    dom.emptyState.style.display  = 'none';
    dom.weatherData.style.display = 'block';

    // Retrigger entry animation
    dom.weatherData.style.animation = 'none';
    dom.weatherData.offsetHeight; // reflow
    dom.weatherData.style.animation = 'fadeUp 0.4s ease-out both';
  }

  // --------------------------------------------------------
  // SVG Icon Map (inline, no external deps)
  // --------------------------------------------------------
  const ICONS = {
    humidity:   '<path d="M12 2v6"/><path d="M12 22a5 5 0 0 0 0-10 5 5 0 0 0 0 10Z"/>',
    pressure:   '<path d="M17.7 7.7a7.5 7.5 0 1 0-11.4 0"/><path d="M9.4 4.6A7.5 7.5 0 0 1 19.5 12"/>',
    wind:       '<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
    sunrise:    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    sunset:     '<path d="M12 10V2"/><path d="m4.93 10.93 1.41 1.41"/><path d="M2 18h2"/><path d="M20 18h2"/><path d="m19.07 10.93-1.41 1.41"/><path d="M22 22H2"/><path d="M16 18a4 4 0 0 0-8 0"/>',
    visibility: '<path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  };

  /**
   * Build a single stat card HTML string.
   * @param {string} iconKey - Key into ICONS map.
   * @param {string} value   - Display value (may include HTML small tags).
   * @param {string} label   - Label text.
   * @returns {string} HTML string.
   */
  function statCard(iconKey, value, label) {
    return `
      <div class="stat">
        <svg class="stat-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
             stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          ${ICONS[iconKey] || ''}
        </svg>
        <div class="stat-value">${value}</div>
        <div class="stat-label">${label}</div>
      </div>`;
  }

  // --------------------------------------------------------
  // Utilities
  // --------------------------------------------------------

  /** Capitalise first letter. */
  function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /** Escape HTML to prevent XSS from API data. */
  function esc(str) {
    const el = document.createElement('span');
    el.textContent = str;
    return el.innerHTML;
  }

  /** Convert Unix timestamp to local HH:MM string. */
  function formatUnixTime(unix) {
    if (!unix) return '—';
    return new Date(unix * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  /** Convert wind degrees to 8-point compass direction. */
  function degToCompass(deg) {
    const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  // --------------------------------------------------------
  // UI Helpers
  // --------------------------------------------------------

  /** Toggle the search button between loading / ready states. */
  function setLoading(on) {
    dom.searchBtn.disabled = on;
    dom.searchBtn.innerHTML = on
      ? '<div class="spinner"></div> Fetching…'
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"
             stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/>
             <path d="m21 21-4.3-4.3"/></svg> Search`;
  }

  /** Update the bottom status bar. */
  function setStatus(text, kind) {
    dom.statusDot.className = 'dot' + (kind === 'ok' ? ' ok' : kind === 'error' ? ' error' : '');
    dom.statusText.textContent = text;
  }

  /** Show an error toast that auto-dismisses after 4 s. */
  let toastTimer;
  function showToast(msg) {
    dom.toast.textContent = msg;
    dom.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => dom.toast.classList.remove('visible'), 4000);
  }
})();
