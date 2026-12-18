// ============================================================================
// ATMOS — Live Weather Dashboard (Open-Meteo API + Vanilla JS)
// ============================================================================

const API_CONFIG = {
  geocodingUrl: 'https://geocoding-api.open-meteo.com/v1/search',
  forecastUrl: 'https://api.open-meteo.com/v1/forecast',
};

const STORAGE_KEY = 'atmos_last_city';
const SVG_NS = 'http://www.w3.org/2000/svg';

let isLoading = false;

// DOM References
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const searchSpinner = document.getElementById('search-spinner');
const searchBtnLabel = document.getElementById('search-btn-label');
const quickCityButtons = document.querySelectorAll('.quick-city-btn');

const statusBanner = document.getElementById('status-banner');
const statusMessage = document.getElementById('status-message');
const emptyState = document.getElementById('empty-state');
const weatherDashboard = document.getElementById('weather-dashboard');
const headerLocation = document.getElementById('header-location');

// Current Weather DOM References
const currentCityEl = document.getElementById('current-city-heading');
const currentCountryEl = document.getElementById('current-country');
const lastUpdatedEl = document.getElementById('last-updated');
const currentTempEl = document.getElementById('current-temp');
const currentFeelsLikeEl = document.getElementById('current-feels-like');
const currentWeatherIcon = document.getElementById('current-weather-icon');
const currentConditionEl = document.getElementById('current-condition');
const currentDescriptionEl = document.getElementById('current-description');

const summaryHumidityEl = document.getElementById('summary-humidity');
const summaryWindEl = document.getElementById('summary-wind');
const summaryDirectionEl = document.getElementById('summary-direction');
const summaryCloudsEl = document.getElementById('summary-clouds');

// Forecast & Details DOM References
const forecastGrid = document.getElementById('forecast-grid');
const detailHumidityEl = document.getElementById('detail-humidity');
const detailWindSpeedEl = document.getElementById('detail-wind-speed');
const detailWindDirectionEl = document.getElementById('detail-wind-direction');
const detailWindDegreesEl = document.getElementById('detail-wind-degrees');
const detailCloudCoverEl = document.getElementById('detail-cloud-cover');

// ============================================================================
// 1. WMO Weather Code Mapping (Open-Meteo Official Codes)
// ============================================================================

const WMO_WEATHER_MAP = {
  0: { label: 'Clear Sky', description: 'Clear conditions with open skies.', dayIcon: 'icon-sun', nightIcon: 'icon-moon' },
  1: { label: 'Mainly Clear', description: 'Mostly clear with light scattered clouds.', dayIcon: 'icon-partly-day', nightIcon: 'icon-partly-night' },
  2: { label: 'Partly Cloudy', description: 'Mix of clouds and open sky.', dayIcon: 'icon-partly-day', nightIcon: 'icon-partly-night' },
  3: { label: 'Overcast', description: 'Cloudy sky covering most of the horizon.', dayIcon: 'icon-cloud', nightIcon: 'icon-cloud' },
  45: { label: 'Fog', description: 'Reduced visibility due to fog.', dayIcon: 'icon-fog', nightIcon: 'icon-fog' },
  48: { label: 'Rime Fog', description: 'Cold fog depositing rime ice.', dayIcon: 'icon-fog', nightIcon: 'icon-fog' },
  51: { label: 'Light Drizzle', description: 'Gentle, intermittent drizzle.', dayIcon: 'icon-drizzle', nightIcon: 'icon-drizzle' },
  53: { label: 'Drizzle', description: 'Steady light drizzle.', dayIcon: 'icon-drizzle', nightIcon: 'icon-drizzle' },
  55: { label: 'Dense Drizzle', description: 'Persistent, heavier drizzle.', dayIcon: 'icon-drizzle', nightIcon: 'icon-drizzle' },
  56: { label: 'Freezing Drizzle', description: 'Light freezing drizzle.', dayIcon: 'icon-drizzle', nightIcon: 'icon-drizzle' },
  57: { label: 'Dense Freezing Drizzle', description: 'Heavy freezing drizzle.', dayIcon: 'icon-drizzle', nightIcon: 'icon-drizzle' },
  61: { label: 'Light Rain', description: 'Slight rainfall.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  63: { label: 'Moderate Rain', description: 'Steady rainfall.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  65: { label: 'Heavy Rain', description: 'Intense rainfall.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  66: { label: 'Light Freezing Rain', description: 'Slight freezing rain.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  67: { label: 'Heavy Freezing Rain', description: 'Heavy freezing rain.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  71: { label: 'Light Snowfall', description: 'Slight snowfall.', dayIcon: 'icon-snow', nightIcon: 'icon-snow' },
  73: { label: 'Moderate Snowfall', description: 'Steady snowfall.', dayIcon: 'icon-snow', nightIcon: 'icon-snow' },
  75: { label: 'Heavy Snowfall', description: 'Heavy snow accumulation.', dayIcon: 'icon-snow', nightIcon: 'icon-snow' },
  77: { label: 'Snow Grains', description: 'Light snow grains falling.', dayIcon: 'icon-snow', nightIcon: 'icon-snow' },
  80: { label: 'Rain Showers', description: 'Brief, light rain showers.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  81: { label: 'Moderate Showers', description: 'Passing moderate rain showers.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  82: { label: 'Violent Showers', description: 'Heavy, intense rain showers.', dayIcon: 'icon-rain', nightIcon: 'icon-rain' },
  85: { label: 'Snow Showers', description: 'Light snow showers.', dayIcon: 'icon-snow', nightIcon: 'icon-snow' },
  86: { label: 'Heavy Snow Showers', description: 'Heavy snow showers.', dayIcon: 'icon-snow', nightIcon: 'icon-snow' },
  95: { label: 'Thunderstorm', description: 'Thunderstorm activity in the area.', dayIcon: 'icon-storm', nightIcon: 'icon-storm' },
  96: { label: 'Thunderstorm & Hail', description: 'Thunderstorm with slight hail.', dayIcon: 'icon-storm', nightIcon: 'icon-storm' },
  99: { label: 'Severe Thunderstorm', description: 'Thunderstorm with heavy hail.', dayIcon: 'icon-storm', nightIcon: 'icon-storm' },
};

/**
 * Translate a numerical WMO weather code and day/night flag into display text and icon ID.
 * @param {number} code
 * @param {number} isDay - 1 for daytime, 0 for nighttime
 * @returns {{ label: string, description: string, iconId: string }}
 */
function getWeatherInfo(code, isDay = 1) {
  const entry = WMO_WEATHER_MAP[code] || {
    label: 'Cloudy Conditions',
    description: 'Variable atmospheric conditions.',
    dayIcon: 'icon-cloud',
    nightIcon: 'icon-cloud',
  };

  const isNight = isDay === 0;
  let description = entry.description;
  if (isNight && code === 0) {
    description = 'Clear night sky.';
  }

  return {
    label: entry.label,
    description,
    iconId: isNight ? entry.nightIcon : entry.dayIcon,
  };
}

/**
 * Convert wind direction in degrees (0-360) into a readable compass label.
 * @param {number} degrees
 * @returns {string}
 */
function formatWindDirection(degrees) {
  if (!Number.isFinite(degrees)) return '--';
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(((degrees % 360) / 45)) % 8;
  return directions[index];
}

// ============================================================================
// 2. Open-Meteo API Functions
// ============================================================================

/**
 * Fetch matching city coordinates from the Open-Meteo Geocoding API.
 * @param {string} name
 * @returns {Promise<{ name: string, country: string, latitude: number, longitude: number }>}
 */
async function findCity(name) {
  const url = `${API_CONFIG.geocodingUrl}?count=1&name=${encodeURIComponent(name)}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = new Error(`Geocoding service responded with status ${response.status}.`);
    error.code = 'API_ERROR';
    throw error;
  }

  const data = await response.json();
  if (!data.results || data.results.length === 0) {
    const error = new Error("We couldn't find that city. Please check the spelling and try again.");
    error.code = 'CITY_NOT_FOUND';
    throw error;
  }

  const match = data.results[0];
  return {
    name: match.name,
    country: match.country || '',
    latitude: match.latitude,
    longitude: match.longitude,
  };
}

/**
 * Fetch current conditions and a 5-day forecast from the Open-Meteo Forecast API.
 * @param {number} lat
 * @param {number} lon
 * @returns {Promise<object>}
 */
async function getWeather(lat, lon) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'cloud_cover',
      'wind_speed_10m',
      'wind_direction_10m',
    ].join(','),
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
    ].join(','),
    forecast_days: '5',
    timezone: 'auto',
    temperature_unit: 'celsius',
  });

  const url = `${API_CONFIG.forecastUrl}?${params.toString()}`;
  const response = await fetch(url);

  if (!response.ok) {
    const error = new Error(`Weather service responded with status ${response.status}.`);
    error.code = 'API_ERROR';
    throw error;
  }

  const data = await response.json();
  if (!data.current || !data.daily) {
    const error = new Error('Weather data returned in an unexpected format.');
    error.code = 'API_ERROR';
    throw error;
  }

  return data;
}

// ============================================================================
// 3. UI State & Status Helpers
// ============================================================================

function updateStatus(message, isError = false) {
  if (!statusBanner || !statusMessage) return;
  statusMessage.textContent = message;
  statusBanner.classList.toggle('is-error', isError);
  statusBanner.hidden = false;
}

function clearStatus() {
  if (!statusBanner || !statusMessage) return;
  statusMessage.textContent = '';
  statusBanner.classList.remove('is-error');
  statusBanner.hidden = true;
}

function showError(message) {
  updateStatus(message, true);
}

function setLoading(loading) {
  isLoading = loading;
  searchBtn.disabled = loading;
  searchSpinner.hidden = !loading;
  searchBtnLabel.textContent = loading ? 'Searching...' : 'Search';

  quickCityButtons.forEach((btn) => {
    btn.disabled = loading;
  });

  if (loading) {
    updateStatus('Fetching weather information...', false);
  }
}

/**
 * Safely update an SVG <use> element to reference one of our inline weather symbols.
 * @param {SVGElement} svgElement
 * @param {string} symbolId
 */
function setSvgSymbol(svgElement, symbolId) {
  if (!svgElement) return;
  const useEl = svgElement.querySelector('use');
  if (useEl) {
    useEl.setAttribute('href', `#${symbolId}`);
  }
}

// ============================================================================
// 4. Dynamic DOM Rendering Functions
// ============================================================================

function renderCurrentWeather(city, weatherData) {
  const { current } = weatherData;
  const weatherInfo = getWeatherInfo(current.weather_code, current.is_day);
  const locationLabel = city.country ? `${city.name}, ${city.country}` : city.name;

  headerLocation.textContent = locationLabel;
  currentCityEl.textContent = city.name;
  currentCountryEl.textContent = city.country || 'Location';

  const tempRounded = Math.round(current.temperature_2m);
  currentTempEl.textContent = `${tempRounded}°C`;

  if (Number.isFinite(current.apparent_temperature)) {
    currentFeelsLikeEl.textContent = `Feels like ${Math.round(current.apparent_temperature)}°C`;
  } else {
    currentFeelsLikeEl.textContent = '';
  }

  setSvgSymbol(currentWeatherIcon, weatherInfo.iconId);
  currentConditionEl.textContent = weatherInfo.label;
  currentDescriptionEl.textContent = weatherInfo.description;

  const updatedTime = current.time
    ? new Date(current.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  lastUpdatedEl.textContent = `Updated ${updatedTime}`;

  // Summary strip inside Current Weather Card
  const compass = formatWindDirection(current.wind_direction_10m);
  summaryHumidityEl.textContent = `${current.relative_humidity_2m}%`;
  summaryWindEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  summaryDirectionEl.textContent = compass;
  summaryCloudsEl.textContent = `${current.cloud_cover}%`;
}

function renderForecast(daily) {
  forecastGrid.textContent = '';

  const times = daily.time || [];
  const codes = daily.weather_code || [];
  const maxTemps = daily.temperature_2m_max || [];
  const minTemps = daily.temperature_2m_min || [];

  const fragment = document.createDocumentFragment();

  times.forEach((dateStr, index) => {
    // Parse at midday local time so YYYY-MM-DD strings never shift back a day in negative timezones
    const dateObj = new Date(`${dateStr}T12:00:00`);
    const dayName =
      index === 0
        ? 'Today'
        : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    const weatherInfo = getWeatherInfo(codes[index], 1);

    const card = document.createElement('article');
    card.className = 'forecast-card';

    const dateGroup = document.createElement('div');
    const dayEl = document.createElement('p');
    dayEl.className = 'forecast-day';
    dayEl.textContent = dayName;

    const dateEl = document.createElement('p');
    dateEl.className = 'forecast-date';
    dateEl.textContent = formattedDate;
    dateGroup.append(dayEl, dateEl);

    const iconWrap = document.createElement('div');
    iconWrap.className = 'forecast-icon-wrap';
    iconWrap.setAttribute('aria-hidden', 'true');

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'forecast-icon');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', `#${weatherInfo.iconId}`);
    svg.appendChild(use);
    iconWrap.appendChild(svg);

    const conditionEl = document.createElement('p');
    conditionEl.className = 'forecast-condition';
    conditionEl.textContent = weatherInfo.label;

    const tempsRow = document.createElement('div');
    tempsRow.className = 'forecast-temps';

    const maxEl = document.createElement('span');
    maxEl.className = 'temp-max';
    maxEl.textContent = `${Math.round(maxTemps[index])}°C`;

    const minEl = document.createElement('span');
    minEl.className = 'temp-min';
    minEl.textContent = `${Math.round(minTemps[index])}°C`;

    tempsRow.append(maxEl, minEl);
    card.append(dateGroup, iconWrap, conditionEl, tempsRow);
    fragment.appendChild(card);
  });

  forecastGrid.appendChild(fragment);
}

function renderWeatherDetails(current) {
  const compass = formatWindDirection(current.wind_direction_10m);
  detailHumidityEl.textContent = `${current.relative_humidity_2m}%`;
  detailWindSpeedEl.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  detailWindDirectionEl.textContent = compass;
  detailWindDegreesEl.textContent = `${Math.round(current.wind_direction_10m)}° azimuth`;
  detailCloudCoverEl.textContent = `${current.cloud_cover}%`;
}

// ============================================================================
// 5. LocalStorage Persistence
// ============================================================================

function saveLastCity(cityName) {
  try {
    localStorage.setItem(STORAGE_KEY, cityName);
  } catch (error) {
    console.warn('Unable to save last searched city to localStorage:', error);
  }
}

function loadLastCity() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && saved.trim().length > 0 ? saved.trim() : '';
  } catch (error) {
    console.warn('Unable to read last searched city from localStorage:', error);
    return '';
  }
}

// ============================================================================
// 6. Search Orchestration & Event Listeners
// ============================================================================

/**
 * Validate input, fetch geocoding + weather data, and update the dashboard.
 * Keeps previously loaded weather intact if a new request fails.
 * @param {string} rawCityName
 */
async function handleCitySearch(rawCityName) {
  if (isLoading) return;

  const query = rawCityName.trim();
  if (!query) {
    showError('Please enter a city name.');
    cityInput.focus();
    return;
  }

  setLoading(true);

  try {
    const city = await findCity(query);
    const weatherData = await getWeather(city.latitude, city.longitude);

    renderCurrentWeather(city, weatherData);
    renderForecast(weatherData.daily);
    renderWeatherDetails(weatherData.current);

    emptyState.hidden = true;
    weatherDashboard.hidden = false;
    clearStatus();
    saveLastCity(city.name);
  } catch (error) {
    if (error.code === 'CITY_NOT_FOUND') {
      showError("We couldn't find that city. Please check the spelling and try again.");
    } else if (error instanceof TypeError || error?.name === 'TypeError') {
      // Fetch rejects with TypeError on network disconnection / DNS failure
      showError('Unable to connect to the weather service. Please try again.');
    } else {
      showError(error.message || 'Something went wrong while fetching weather data. Please try again.');
    }
  } finally {
    setLoading(false);
  }
}

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  handleCitySearch(cityInput.value);
});

quickCityButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const city = btn.dataset.city || '';
    cityInput.value = city;
    handleCitySearch(city);
  });
});

// ============================================================================
// 7. Initial Load
// ============================================================================

function init() {
  const urlCity =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('city')
      : '';
  const initialCity = (urlCity && urlCity.trim()) || loadLastCity();

  if (initialCity) {
    cityInput.value = initialCity;
    handleCitySearch(initialCity);
  } else {
    emptyState.hidden = false;
    weatherDashboard.hidden = true;
  }
}

init();
