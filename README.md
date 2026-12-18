# ATMOS — Live Weather Dashboard

**ATMOS** (*"A clearer view of your day."*) is a responsive, midnight-themed live weather dashboard built with HTML5, CSS3, Vanilla JavaScript, and the free **Open-Meteo APIs**. Search any city to inspect real-time current conditions, atmospheric metrics, and a five-day forecast—with automatic `localStorage` persistence for your last searched city.

## Live Demo

- **Live Website:** `[Live demo link placeholder — https://swaedz06.github.io/atmos-weather-dashboard/]`
- **GitHub Repository:** https://github.com/swaedz06/atmos-weather-dashboard

## Features

- **Real-Time City Search:** Search any city worldwide using the Open-Meteo Geocoding API (with Enter-key submission, whitespace trimming, empty-input validation, and quick-search city chips for **Chennai**, **Tokyo**, **London**, and **New York**).
- **Current Weather Card:** Displays city/country, prominent Celsius temperature, feels-like temperature, readable weather condition & description, day/night SVG weather icon, last updated time, and quick metric chips.
- **5-Day Weather Forecast:** Five dynamic daily cards showing weekday name, formatted date (`toLocaleDateString()`), weather icon, condition, and max/min temperatures.
- **Additional Weather Details:** Dedicated cards for relative humidity, wind speed, wind direction (compass + degrees), and cloud cover.
- **WMO Weather Code Mapping:** Translates numerical Open-Meteo WMO codes into clear human-readable labels, descriptions, and day/night vector icons.
- **Loading, Empty & Error States:** Handles first-time visits, loading spinners (disabling duplicate requests), unknown cities, network disconnects, and API errors without clearing previously valid weather data.
- **LocalStorage Persistence:** Saves your last successful search and automatically reloads its weather on page refresh.
- **Responsive & Accessible:** Adapts cleanly across mobile (`360px`, `390px`), tablet (`768px`), laptop (`1024px`), and desktop (`1280px`, `1440px`) viewports with semantic HTML, `aria-live` status announcements, `:focus-visible` outlines, and `prefers-reduced-motion` support.

## Technologies Used

- **HTML5** — Semantic structure, inline SVG `<symbol>` sprite, accessible labels, and `aria-live` regions
- **CSS3** — Midnight glassmorphism theme, CSS Grid, Flexbox, `clamp()` typography, and responsive breakpoints
- **Vanilla JavaScript (ES6+)** — `async`/`await`, `fetch()`, `URLSearchParams`, `encodeURIComponent()`, `try/catch/finally`, safe `textContent` DOM rendering, and `localStorage`
- **Open-Meteo APIs** — Free, keyless Geocoding & Weather Forecast APIs

## Open-Meteo API Integration

ATMOS uses two Open-Meteo REST endpoints defined in `API_CONFIG` inside `script.js`:

1. **Geocoding API (`findCity(name)`):**
   - Endpoint: `https://geocoding-api.open-meteo.com/v1/search?count=1&name=CITY_NAME`
   - Safely encodes the city name with `encodeURIComponent()` and retrieves the first matching city's `name`, `country`, `latitude`, and `longitude`.
2. **Weather Forecast API (`getWeather(lat, lon)`):**
   - Endpoint: `https://api.open-meteo.com/v1/forecast`
   - Uses the returned coordinates with `forecast_days=5`, `timezone=auto`, and `temperature_unit=celsius` to fetch live `current` metrics (`temperature_2m`, `relative_humidity_2m`, `apparent_temperature`, `is_day`, `precipitation`, `weather_code`, `cloud_cover`, `wind_speed_10m`, `wind_direction_10m`) and 5-day `daily` forecasts (`weather_code`, `temperature_2m_max`, `temperature_2m_min`).

### How `async`/`await` and `fetch()` Work Here

When you submit a city search, `handleCitySearch()` runs asynchronously:
- `await findCity(query)` pauses until the Geocoding API responds and parses JSON (`await response.json()`).
- Next, `await getWeather(city.latitude, city.longitude)` uses those coordinates to fetch live weather JSON.
- Finally, `renderCurrentWeather()`, `renderForecast()`, and `renderWeatherDetails()` update the DOM using `textContent` so live data appears on screen without a page reload.

## Error Handling & LocalStorage

- **Error Handling (`try/catch/finally`):**
  - Checks `response.ok` after every `fetch()` call so HTTP errors are caught instead of failing silently.
  - Throws a friendly `CITY_NOT_FOUND` error when Geocoding returns zero results, catches `TypeError` when offline/disconnected, and uses a `finally` block to always re-enable the Search button and hide the loading spinner.
  - Keeps any previously loaded city's weather visible if a new search fails.
- **LocalStorage:**
  - Saves the city name under `atmos_last_city` **only** after a successful fetch and render.
  - On startup (`init()`), reads `atmos_last_city` inside `try/catch` and automatically loads its weather, or displays a welcoming empty state if none exists.

## Project Structure

```text
atmos-weather-dashboard/
├── index.html   # Semantic dashboard layout, SVG icon sprite, search & sections
├── style.css    # Midnight blue glassmorphism styles and responsive grid breakpoints
├── script.js    # Open-Meteo fetch logic, WMO mapping, DOM rendering, and LocalStorage
├── README.md    # Project documentation
└── .gitignore   # Excludes OS, editor, log, and local environment files
```

## How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/swaedz06/atmos-weather-dashboard.git
   cd atmos-weather-dashboard
   ```
2. **Launch in browser:**
   - Open `index.html` directly in your browser, **or**
   - Run a local static server:
     ```bash
     python -m http.server 8000
     ```
     Then visit `http://localhost:8000`.

## Responsive Design

- **Desktop (`1024px+` / `1280px` / `1440px`):** Full header navigation, prominent current-weather card with 4 summary chips, 5-column forecast row, and 4-column details grid.
- **Tablet (`768px`):** Forecast adapts to 3 columns (`<= 1023px`) and details adapt to 2 columns.
- **Mobile (`360px` / `390px` / `<= 480px`):** Stacked search input and button, 2-column summary strip, single-column forecast/detail cards, and `overflow-x: clip` to prevent horizontal page scrolling.

## Screenshots

- **Initial Empty State:** `[Add screenshot placeholder here]`
- **Desktop Live Weather (5-Day Forecast):** `[Add screenshot placeholder here]`
- **Tablet / Mobile Responsive View:** `[Add screenshot placeholder here]`

## Author

- **GitHub:** [@swaedz06](https://github.com/swaedz06)
- **Project:** InternCircle Full Stack Web Development Internship — Project 04
