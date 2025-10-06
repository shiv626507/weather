let cityInput = document.getElementById("cityInput"),
searchBtn = document.getElementById("searchBtn"),
locationBtn = document.getElementById("locationBtn"),
api_key = '6ff17a1d767aaa49827417d86e7f9cae',
currentWeatherCard = document.querySelectorAll('.weather-left .card')[0],
forecastCard = document.querySelectorAll('.weather-left .card')[1],
highlightsCard = document.querySelector('.highlights'),
hourlyForecastCard = document.querySelector('.hourly-forecast');

function getweatherDetails(name, lat, lon, country, state){
    let FORECAST_API_URL = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`;
    let WEATHER_API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api_key}&units=metric`;
    let AIR_POLLUTION_API_URL = `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${api_key}`;
    let days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    let months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    fetch(WEATHER_API_URL).then(res => res.json()).then(data => {
        let date = new Date();
        let temp = Math.round(data.main.temp);
        let description = data.weather[0].description;
        let icon = data.weather[0].icon;
        let humidity = data.main.humidity;
        let pressure = data.main.pressure;
        let visibility = (data.visibility / 1000).toFixed(1);
        let windSpeed = data.wind.speed;
        let feelsLike = Math.round(data.main.feels_like);
        let sunrise = new Date(data.sys.sunrise * 1000).toLocaleTimeString();
        let sunset = new Date(data.sys.sunset * 1000).toLocaleTimeString();

        currentWeatherCard.innerHTML = `
            <div class="current-weather">
                <div class="details">
                    <p>Now</p>
                    <h2>${temp}&deg;C</h2>
                    <p>${description}</p>
                </div>
                <div class="weather-icon">
                    <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="weather icon">
                </div>
            </div>
            <hr>
            <div class="card-footer">
                <p><i class="far fa-calendar"></i>${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}</p>
                <p><i class="fas fa-map-marker-alt"></i>${name}, ${country}</p>
            </div>
        `;

        // Update highlights
        document.getElementById('humidityval').textContent = `${humidity}%`;
        document.getElementById('pressureval').textContent = `${pressure}hPa`;
        document.getElementById('visibilityval').textContent = `${visibility}km`;
        document.getElementById('WindSpeedval').textContent = `${windSpeed}m/s`;
        document.getElementById('Feelsval').textContent = `${feelsLike}&deg;C`;

        // Sunrise and Sunset
        let sunriseEl = document.querySelector('.sunrise-sunset .item:nth-child(1) h2');
        let sunsetEl = document.querySelector('.sunrise-sunset .item:nth-child(2) h2');
        sunriseEl.textContent = sunrise;
        sunsetEl.textContent = sunset;

        // Update 3D background based on weather description
        if(window.updateWeatherBackground){
            window.updateWeatherBackground(description);
        }

    }).catch(() => {
        alert('Failed to fetch current weather');
    });

    fetch(FORECAST_API_URL).then(res => res.json()).then(data => {
        let forecastItems = document.querySelectorAll('.forecast-item');
        let hourlyItems = document.querySelectorAll('.hourly-forecast .card');

        // 5-day forecast
        for(let i = 0; i < 5; i++){
            let forecast = data.list[i * 8]; // Every 24 hours
            let temp = Math.round(forecast.main.temp);
            let icon = forecast.weather[0].icon;
            let day = new Date(forecast.dt * 1000).getDay();
            let date = new Date(forecast.dt * 1000).getDate();

            forecastItems[i].innerHTML = `
                <div class="icon-wrapper">
                    <img src="https://openweathermap.org/img/wn/${icon}.png" alt="weather icon">
                    <span>${temp}&deg;C</span>
                </div>
                <p>${days[day]}</p>
                <p>${date}</p>
            `;
        }

        // Hourly forecast (next 8 hours)
        for(let i = 0; i < 8; i++){
            let hour = data.list[i];
            let temp = Math.round(hour.main.temp);
            let icon = hour.weather[0].icon;
            let time = new Date(hour.dt * 1000).getHours();

            hourlyItems[i].innerHTML = `
                <p>${time}:00</p>
                <img src="https://openweathermap.org/img/wn/${icon}.png" alt="weather icon">
                <p>${temp}&deg;C</p>
            `;
        }

    }).catch(() => {
        alert('Failed to fetch forecast');
    });

    fetch(AIR_POLLUTION_API_URL).then(res => res.json()).then(data => {
        let aqi = data.list[0].main.aqi;
        let components = data.list[0].components;

        let aqiText = ['Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'][aqi - 1];
        let aqiClass = `aqi-${aqi}`;

        document.querySelector('.air-index').textContent = aqiText;
        document.querySelector('.air-index').className = `air-index ${aqiClass}`;

        // Update air indices
        document.querySelector('.air-indices .item:nth-child(1) h2').textContent = components.pm2_5.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(2) h2').textContent = components.pm10.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(3) h2').textContent = components.so2.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(4) h2').textContent = components.co.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(5) h2').textContent = components.no.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(6) h2').textContent = components.no2.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(7) h2').textContent = components.nh3.toFixed(1);
        document.querySelector('.air-indices .item:nth-child(8) h2').textContent = components.o3.toFixed(1);

    }).catch(() => {
        alert('Failed to fetch air pollution data');
    });
}

function getCityCoordinates(){
    let cityName = cityInput.value.trim();
    cityInput.value = '';
    if(!cityName) return;
    let GEOCODING_API_URL = `https://api.openweathermap.org/geo/1.0/direct?q=${cityName}&limit=1&appid=${api_key}`;
    fetch(GEOCODING_API_URL).then(res => res.json()).then(data => {
        if(data.length === 0){
            alert(`City ${cityName} not found`);
            return;
        }
        let{name, lat, lon, country, state} = data[0];
        getweatherDetails(name, lat, lon, country, state);
    }).catch(() => {
        alert(`Failed to fetch city coordinates of ${cityName}`);
    });
}

function getUserCoordinates(){
    navigator.geolocation.getCurrentPosition(position => {
        let {latitude, longitude} = position.coords;
        let REVERSE_GEOCODING_URL = `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${api_key}`;
        fetch(REVERSE_GEOCODING_URL).then(res => res.json()).then(data => {
            let {name, country, state} = data[0];
            getweatherDetails(name, latitude, longitude, country, state);
        }).catch(() => {
            alert('Failed to fetch user location');
        });
    }, error => {
        if(error.code === error.PERMISSION_DENIED){
            alert('Geolocation request denied. Please reset location permission to grant access again.');
        }
    });
}

searchBtn.addEventListener("click", getCityCoordinates);
locationBtn.addEventListener("click", getUserCoordinates);

window.addEventListener('load', () => {
    getUserCoordinates();
});
