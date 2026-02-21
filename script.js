const apiKey = "819feb79894849c8b91175451262102";

let autoRefreshInterval = null;
let tempChartInstance = null;

async function getWeather(cityParam = null) {
  const city = cityParam || document.getElementById("cityInput").value;

  if (!city) {
    alert("Please enter a city name");
    return;
  }

  showLoading(true);

  try {
    const res = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=3`
    );

    const data = await res.json();

    if (data.error) {
      alert("City not found");
      showLoading(false);
      return;
    }

    displayWeather(data);

    // Start auto refresh (only once)
    if (!autoRefreshInterval) {
      autoRefreshInterval = setInterval(() => {
        getWeather(city);
      }, 300000); // 5 minutes
    }

  } catch (error) {
    alert("Something went wrong");
  }

  showLoading(false);
}

function displayWeather(data) {
setAnimatedBackground(data.current.condition.text);
  document.getElementById("weatherCard").classList.remove("hidden");

  document.getElementById("cityName").innerText =
    `${data.location.name}, ${data.location.country}`;

  document.getElementById("temperature").innerText =
    `🌡 ${data.current.temp_c}°C`;

  document.getElementById("description").innerText =
    data.current.condition.text;

  document.getElementById("weatherIcon").src =
    data.current.condition.icon;

  // Extra info
  document.getElementById("wind").innerText =
    data.current.wind_kph + " kph";

  document.getElementById("humidity").innerText =
    data.current.humidity + "%";

  document.getElementById("pressure").innerText =
    data.current.pressure_mb + " mb";

  // Background change
  const condition = data.current.condition.text.toLowerCase();

  if (condition.includes("sunny")) {
    document.body.style.background =
      "linear-gradient(135deg, #f9d423, #ff4e50)";
  } else if (condition.includes("rain")) {
    document.body.style.background =
      "linear-gradient(135deg, #4b79a1, #283e51)";
      playRainSound();
  } else if (condition.includes("cloud")) {
    document.body.style.background =
      "linear-gradient(135deg, #bdc3c7, #2c3e50)";
  } else {
    document.body.style.background =
      "linear-gradient(135deg, #8360c3, #2ebf91)";
  }

  // 3 Day Forecast
  const forecastDiv = document.getElementById("forecast");
  forecastDiv.innerHTML = "";

  data.forecast.forecastday.forEach(day => {
    const div = document.createElement("div");
    div.classList.add("forecast-day");

    div.innerHTML = `
      <p>${day.date}</p>
      <p>${day.day.avgtemp_c}°C</p>
      <img src="${day.day.condition.icon}" />
    `;

    forecastDiv.appendChild(div);
  });

  renderChart(data);
}

function renderChart(data) {

  const ctx = document.getElementById("tempChart").getContext("2d");

  const temps = data.forecast.forecastday.map(day => day.day.avgtemp_c);
  const dates = data.forecast.forecastday.map(day => day.date);

  // Destroy old chart before creating new
  if (tempChartInstance) {
    tempChartInstance.destroy();
  }

  tempChartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: dates,
      datasets: [{
        label: "Temperature °C",
        data: temps,
        borderWidth: 2,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false
    }
  });
}

function showLoading(state) {
  document.getElementById("loading").style.display =
    state ? "block" : "none";
}

function getCurrentLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async position => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      showLoading(true);

      const res = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&days=3`
      );

      const data = await res.json();
      displayWeather(data);
      showLoading(false);
    });
  } else {
    alert("Geolocation not supported");
  }
}

function playRainSound() {
  const rainSound = document.getElementById("rainSound");
  if (rainSound) {
    rainSound.play().catch(() => {});
  }
}

function setAnimatedBackground(conditionText) {
  const bg = document.getElementById("weatherBackground");
  bg.innerHTML = "";

  const condition = conditionText.toLowerCase();

  if (condition.includes("sunny") || condition.includes("clear")) {

    const sun = document.createElement("div");
    sun.classList.add("sun");
    bg.appendChild(sun);

  } else if (condition.includes("rain")) {

    for (let i = 0; i < 80; i++) {
      const drop = document.createElement("div");
      drop.classList.add("rain");
      drop.style.left = Math.random() * 100 + "vw";
      drop.style.animationDelay = Math.random() + "s";
      bg.appendChild(drop);
    }

  } else if (condition.includes("cloud")) {

    for (let i = 0; i < 3; i++) {
      const cloud = document.createElement("div");
      cloud.classList.add("cloud");
      cloud.style.top = (i * 80) + "px";
      bg.appendChild(cloud);
    }

  } else if (condition.includes("snow")) {

    for (let i = 0; i < 60; i++) {
      const snow = document.createElement("div");
      snow.classList.add("snow");
      snow.style.left = Math.random() * 100 + "vw";
      snow.style.animationDelay = Math.random() * 5 + "s";
      bg.appendChild(snow);
    }

  } else {
    // Night stars
    for (let i = 0; i < 80; i++) {
      const star = document.createElement("div");
      star.classList.add("star");
      star.style.left = Math.random() * 100 + "vw";
      star.style.top = Math.random() * 100 + "vh";
      bg.appendChild(star);
    }
  }
}