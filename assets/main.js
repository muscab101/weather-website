let cityInput = document.querySelector('#CityInput');
let searchBtn = document.querySelector('#searchBtn');

let notFoundSection = document.querySelector('#non-found');
let searchCitySection = document.querySelector('#search-city');
let weatherInfoSection = document.querySelector('#Weather-info');
let countryTxt = document.querySelector('#country-txt');
let tempTxt = document.querySelector('#temp-txt');
let conditionTxt = document.querySelector('#condition-txt');
let humidityValueTxt = document.querySelector('#Humidity-value-txt');
let windValueTxt = document.querySelector('#wind-value-txt');
let weatherSummaryImg = document.querySelector('#Weather-summary-img');
let currentDateTxt = document.querySelector('#current-date-txt');
let forecastItemsContainer = document.querySelector('#forecast-items-container');
let apiKey = 'dce5fd2b2e2b2df82e050e177833635a';

searchBtn.addEventListener('click', () => {
    if (cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
    }
});

cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
    }
});

async function getFetchData(endPoint, city) {
    const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`;
    const response = await fetch(apiUrl);
    return response.json();
}

function getWeatherIcon(id) {
    if (id <= 232) return 'thunderstorm.svg';
    if (id <= 321) return 'drizzle.svg';
    if (id <= 531) return 'rain.svg';
    if (id <= 622) return 'snow.svg';
    if (id <= 781) return 'atmosphere.svg';
    if (id === 800) return 'clear.svg';
    return 'clouds.svg';
}

function getCurrentDate() {
    const currentDate = new Date();
    const options = { weekday: 'short', day: '2-digit', month: 'short' };
    return currentDate.toLocaleDateString('en-GB', options);
}

async function updateWeatherInfo(city) {
    const weatherData = await getFetchData('weather', city);
    if (weatherData.cod != 200) {
        showDisplaySection(notFoundSection);
        return;
    }

    const {
        name: country,
        main: { temp, humidity },
        weather: [{ id, main }],
        wind: { speed }
    } = weatherData;

    countryTxt.textContent = country;
    tempTxt.textContent = Math.round(temp) + '°C';
    conditionTxt.textContent = main;
    humidityValueTxt.textContent = humidity + '%';
    windValueTxt.textContent = speed + ' M/s';
    currentDateTxt.textContent = getCurrentDate();
    await updateForecastsInfo(city);
    weatherSummaryImg.src = `weather/${getWeatherIcon(id)}`;
    showDisplaySection(weatherInfoSection);
}

async function updateForecastsInfo(city) {
    const forecastData = await getFetchData('forecast', city);
    const timeTaken = '12:00:00';
    const todayDate = new Date().toISOString().split('T')[0];

    forecastItemsContainer.innerHTML = '';

    forecastData.list.forEach(forecastWeather => {
        if (forecastWeather.dt_txt.includes(timeTaken) && !forecastWeather.dt_txt.includes(todayDate)) {
            updateForecastItems(forecastWeather);
        }
    });
}

function updateForecastItems(weatherData) {
    const {
        dt_txt: date,
        weather: [{ id }],
        main: { temp }
    } = weatherData;

    const dateTaken = new Date(date);
    const dateOption = { day: '2-digit', month: 'short' };
    const dateResult = dateTaken.toLocaleDateString('en-US', dateOption);

    const forecastItem = `
        <div class="min-w-[70px]" style="background: rgba(255,255,255,0.1); display: flex; flex-direction: column; gap: 6px; padding: 10px; align-items: center; border-radius: 12px;">
            <h5>${dateResult}</h5>
            <img class="w-[35px] h-[35px]" src="weather/${getWeatherIcon(id)}" alt="">
            <h5>${Math.round(temp)}°C</h5>
        </div>
    `;
    forecastItemsContainer.insertAdjacentHTML('beforeend', forecastItem);
}

function showDisplaySection(section) {
    [weatherInfoSection, searchCitySection, notFoundSection].forEach(s => s.style.display = 'none');
    section.style.display = 'flex';
}
