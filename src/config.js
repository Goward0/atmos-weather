// ==========================================================
// Atmos — Configuration
// ==========================================================
// Replace with your own OpenWeatherMap API key.
// Get one free at: https://openweathermap.org/appid
//
// IMPORTANT: Never commit a real API key to a public repo.
// For production, serve this value from a backend or
// environment variable instead.
// ==========================================================

const CONFIG = Object.freeze({
  API_KEY:      'YOUR_API_KEY_HERE',
  BASE_WEATHER: 'https://api.openweathermap.org/data/2.5/weather',
  BASE_FORECAST:'https://api.openweathermap.org/data/2.5/forecast',
  FORECAST_CNT: 6,                        // number of 3-hour blocks
  TIMEOUT_MS:   8000,                      // request timeout
  ICON_URL:     (code) => `https://openweathermap.org/img/wn/${code}@2x.png`,
});
