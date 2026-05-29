// ── 1. GRAB ALL HTML ELEMENTS WE NEED ────────────────────────

let themeBtn     = document.getElementById("themeBtn");
let loadingDiv   = document.getElementById("loading");
let errorDiv     = document.getElementById("error");
let errorText    = document.getElementById("errorText");
let weatherCard  = document.getElementById("weatherCard");

let locationEl   = document.getElementById("location");
let dateEl       = document.getElementById("date");
let iconEl       = document.getElementById("weatherIcon");
let tempEl       = document.getElementById("temperature");
let conditionEl  = document.getElementById("condition");
let feelsLikeEl  = document.getElementById("feelsLike");
let humidityEl   = document.getElementById("humidity");
let windEl       = document.getElementById("wind");


// ── 2. THEME TOGGLE (dark / light) ───────────────────────────
// App starts in dark mode by default.

let isDark = true;
document.body.classList.add("dark");
themeBtn.textContent = "☀️ Light";

themeBtn.onclick = function () {
  isDark = !isDark;

  if (isDark) {
    document.body.classList.add("dark");
    themeBtn.textContent = "☀️ Light";
  } else {
    document.body.classList.remove("dark");
    themeBtn.textContent = "🌙 Dark";
  }
};


// ── 3. SHOW / HIDE SECTIONS ───────────────────────────────────

function showLoading() {
  loadingDiv.classList.remove("hidden");
  errorDiv.classList.add("hidden");
  weatherCard.classList.add("hidden");
}

function showError(message) {
  loadingDiv.classList.add("hidden");
  errorDiv.classList.remove("hidden");
  weatherCard.classList.add("hidden");
  errorText.textContent = message;
}

function showCard() {
  loadingDiv.classList.add("hidden");
  errorDiv.classList.add("hidden");
  weatherCard.classList.remove("hidden");
}


// ── 4. WEATHER CODE → LABEL AND ICON ─────────────────────────
// Open-Meteo gives a number (WMO code) for the weather condition.
// This function converts that number into a label and an icon.

function getWeatherInfo(code) {
  if (code === 0)                    return { label: "Clear Sky",      icon: "wi-day-sunny" };
  if (code === 1)                    return { label: "Mainly Clear",   icon: "wi-day-sunny-overcast" };
  if (code === 2)                    return { label: "Partly Cloudy",  icon: "wi-day-cloudy" };
  if (code === 3)                    return { label: "Overcast",       icon: "wi-cloudy" };
  if (code === 45 || code === 48)    return { label: "Foggy",          icon: "wi-fog" };
  if (code >= 51 && code <= 55)      return { label: "Drizzle",        icon: "wi-sprinkle" };
  if (code >= 61 && code <= 65)      return { label: "Rain",           icon: "wi-rain" };
  if (code >= 71 && code <= 77)      return { label: "Snow",           icon: "wi-snow" };
  if (code >= 80 && code <= 82)      return { label: "Showers",        icon: "wi-showers" };
  if (code === 95)                   return { label: "Thunderstorm",   icon: "wi-thunderstorm" };
  if (code === 96 || code === 99)    return { label: "Hail Storm",     icon: "wi-hail" };
  return { label: "Unknown", icon: "wi-na" };
}


// ── 5. GET CITY NAME FROM COORDINATES ────────────────────────
// We send the latitude and longitude to Nominatim (OpenStreetMap).
// It sends back the city and country name.

async function getCityName(lat, lon) {
  let url = "https://nominatim.openstreetmap.org/reverse?lat=" + lat + "&lon=" + lon + "&format=json";

  let response = await fetch(url);
  let data = await response.json();

  let addr = data.address;
  let city = addr.city || addr.town || addr.village || addr.county || "Unknown";
  let country = addr.country || "";

  return city + ", " + country;
}


// ── 6. GET WEATHER FROM OPEN-METEO ───────────────────────────
// We send the coordinates to Open-Meteo and get current weather back.

async function fetchWeather(lat, lon) {
  let url = "https://api.open-meteo.com/v1/forecast"
    + "?latitude=" + lat
    + "&longitude=" + lon
    + "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code"
    + "&wind_speed_unit=kmh"
    + "&timezone=auto";

  let response = await fetch(url);
  let data = await response.json();

  return data.current;
}


// ── 7. DISPLAY WEATHER ON THE PAGE ───────────────────────────
// This function fills in all the weather values on the card.

async function displayWeather(lat, lon) {
  let weather = await fetchWeather(lat, lon);
  let info    = getWeatherInfo(weather.weather_code);
  let city    = await getCityName(lat, lon);

  locationEl.textContent  = city;
  dateEl.textContent      = new Date().toDateString();
  iconEl.className        = "wi " + info.icon;
  tempEl.textContent      = Math.round(weather.temperature_2m) + "°C";
  conditionEl.textContent = info.label;
  feelsLikeEl.textContent = Math.round(weather.apparent_temperature) + "°C";
  humidityEl.textContent  = weather.relative_humidity_2m + "%";
  windEl.textContent      = Math.round(weather.wind_speed_10m) + " km/h";

  showCard();
}


// ── 8. GET USER LOCATION AND START THE APP ───────────────────

async function getWeather() {
  showLoading();

  navigator.geolocation.getCurrentPosition(
    async function (position) {
      let lat = position.coords.latitude;
      let lon = position.coords.longitude;

      try {
        await displayWeather(lat, lon);
      } catch (error) {
        showError("Could not load weather. Check your internet connection.");
      }
    },
    function () {
      showError("Location access was denied. Please allow location and try again.");
    }
  );
}


// ── 9. START ──────────────────────────────────────────────────

getWeather();
