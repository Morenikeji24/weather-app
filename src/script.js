const userInput = document.querySelector("#search-form");

async function coordinates(location) {
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${location}&count=1`,
  );
  const data = await response.json();
  const { longitude, latitude } = data.results[0];
}
