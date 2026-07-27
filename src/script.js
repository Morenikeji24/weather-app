const weatherCodes = {
  0: { text: "Clear Sky", icon: "☀️" },

  1: { text: "Mainly Clear", icon: "🌤️" },
  2: { text: "Partly Cloudy", icon: "⛅" },
  3: { text: "Overcast", icon: "☁️" },

  45: { text: "Fog", icon: "🌫️" },
  48: { text: "Rime Fog", icon: "🌫️" },

  51: { text: "Light Drizzle", icon: "🌦️" },
  53: { text: "Moderate Drizzle", icon: "🌦️" },
  55: { text: "Dense Drizzle", icon: "🌧️" },

  56: { text: "Freezing Drizzle", icon: "🌨️" },
  57: { text: "Heavy Freezing Drizzle", icon: "🌨️" },

  61: { text: "Slight Rain", icon: "🌦️" },
  63: { text: "Moderate Rain", icon: "🌧️" },
  65: { text: "Heavy Rain", icon: "🌧️" },

  66: { text: "Light Freezing Rain", icon: "🌨️" },
  67: { text: "Heavy Freezing Rain", icon: "🌨️" },

  71: { text: "Slight Snow Fall", icon: "❄️" },
  73: { text: "Moderate Snow Fall", icon: "🌨️" },
  75: { text: "Heavy Snow Fall", icon: "☃️" },

  77: { text: "Snow Grains", icon: "❄️" },

  80: { text: "Slight Rain Showers", icon: "🌦️" },
  81: { text: "Moderate Rain Showers", icon: "🌧️" },
  82: { text: "Violent Rain Showers", icon: "⛈️" },

  85: { text: "Slight Snow Showers", icon: "🌨️" },
  86: { text: "Heavy Snow Showers", icon: "❄️" },

  95: { text: "Thunderstorm", icon: "⛈️" },

  96: {
    text: "Thunderstorm with Hail",
    icon: "⛈️",
  },

  99: {
    text: "Heavy Thunderstorm with Hail",
    icon: "⛈️",
  },
};

async function coordinates(location) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${location}&count=1`,
  );
  const data = await response.json();
  const { longitude, latitude } = data.results[0];
  return { longitude, latitude };
}

async function weatherData(longitude, latitude) {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code,temperature_2m_max,temperature_2m_min&current=temperature_2m,weather_code,apparent_temperature,wind_speed_10m,relative_humidity_2m&timezone=auto`,
  );
  const data = await response.json();
  return data;
}

async function getUserWeatherData(location) {
  const { longitude, latitude } = await coordinates(location);
  const { current, daily } = await weatherData(longitude, latitude);
  return { current, daily };
}

function capitalizeFirstLetter(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function displayWeatherData() {
  const formSubmit = document.querySelector("#search-form");
  const forecastContainer = document.querySelector("#forecast-container");
  formSubmit.addEventListener("submit", async (e) => {
    e.preventDefault();

    try {
      const userInput = document.querySelector("#city-input").value;
      const header = document.querySelector("#city-name");

      const data = await getUserWeatherData(userInput);

      const currentData = data.current;
      const forecastData = data.daily;

      const weatherIconCondition = weatherCodes[currentData.weather_code];

      const weatherIcon = document.querySelector("#weather-icon");
      const currentTemp = document.querySelector("#current-temp");
      const weatherCondition = document.querySelector("#weather-condition");
      const highLow = document.querySelector("#high-low");
      const humidity = document.querySelector("#humidity");
      const windSpeed = document.querySelector("#wind-speed");

      header.textContent = capitalizeFirstLetter(userInput);

      weatherIcon.textContent = weatherIconCondition.icon;

      currentTemp.textContent = `${currentData.temperature_2m}°C`;

      weatherCondition.textContent = weatherIconCondition.text;

      highLow.textContent = `H: ${forecastData.temperature_2m_max[0]}° L: ${forecastData.temperature_2m_min[0]}°`;

      humidity.textContent = `${currentData.relative_humidity_2m}%`;

      windSpeed.textContent = `${currentData.wind_speed_10m} km/h`;

      // Update forecast

      forecastContainer.innerHTML = "";

      forecastData.time.forEach((day, index) => {
        const formattedDate = new Date(day).toLocaleDateString("en-US", {
          weekday: "short",
        });

        const weather = weatherCodes[forecastData.weather_code[index]];

        const card = document.createElement("div");
        card.classList.add("forecast-card");

        card.innerHTML = `
    <h3>${formattedDate}</h3>
    <div class="forecast-icon">${weather.icon}</div>
    <p>${weather.text}</p>
    <p class="temps">
      ${forecastData.temperature_2m_max[index]}° /
      ${forecastData.temperature_2m_min[index]}°
    </p>
  `;

        forecastContainer.appendChild(card);
      });
    } catch (error) {
      console.error(error);
    }
  });
}

function displayCurrentDate() {
  const dateElement = document.querySelector("#current-date");

  const today = new Date();

  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  dateElement.textContent = formattedDate;
}

export {
  coordinates,
  weatherData,
  getUserWeatherData,
  displayWeatherData,
  displayCurrentDate,
};
