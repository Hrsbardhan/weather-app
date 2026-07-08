// ============================
// OpenWeather API Key
// ============================

// Replace with your API key
const API_KEY = "ac9526c5e0c8ba9190f352de8f9801cc";

// ============================
// DOM Elements
// ============================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");

const cityName = document.getElementById("cityName");
const todayTemp = document.getElementById("todayTemp");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const pressure = document.getElementById("pressure");
const feelsLike = document.getElementById("feelsLike");
const condition = document.getElementById("condition");

const weatherCard = document.getElementById("weatherCard");
const forecastContainer = document.getElementById("forecastContainer");

const errorBox = document.getElementById("errorBox");

const recentCities = document.getElementById("recentCities");

const toggleBtn = document.getElementById("toggleTemp");

// ============================
// Variables
// ============================

let currentTemp = 0;
let currentUnit = "C";

// ============================
// Search Button
// ============================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if(city===""){
        showError("Please enter a city name.");
        return;
    }

    getWeather(city);

});

// Enter Key

cityInput.addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){

        searchBtn.click();

    }

});

// ============================
// Current Location
// ============================

locationBtn.addEventListener("click",()=>{

    if(!navigator.geolocation){

        showError("Geolocation is not supported.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        position=>{

            const lat=position.coords.latitude;
            const lon=position.coords.longitude;

            getWeatherByLocation(lat,lon);

        },

        ()=>{

            showError("Unable to access location.");

        }

    );

});

// ============================
// Temperature Toggle
// ============================

toggleBtn.addEventListener("click",()=>{

    if(currentTemp===0) return;

    if(currentUnit==="C"){

        const f=(currentTemp*9/5)+32;

        todayTemp.innerHTML=f.toFixed(1)+" °F";

        currentUnit="F";

        toggleBtn.innerHTML="°C";

    }

    else{

        todayTemp.innerHTML=currentTemp.toFixed(1)+" °C";

        currentUnit="C";

        toggleBtn.innerHTML="°F";

    }

});

// ============================
// Error Box
// ============================

function showError(message){

    errorBox.innerHTML=message;

    errorBox.classList.remove("hidden");

    setTimeout(()=>{

        errorBox.classList.add("hidden");

    },3000);

}
// ===================================
// Get Weather By City
// ===================================

async function getWeather(city){

    try{
        document.getElementById("loader").classList.remove("hidden");

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
        );

        if(!response.ok){

            throw new Error("City not found");

        }

        const data = await response.json();

        displayWeather(data);
        document.getElementById("loader").classList.add("hidden");

        saveRecentCity(city);

        loadRecentCities();

        getForecast(city);

    }

    catch(error){

        showError(error.message);

    }

}

// ===================================
// Get Weather By Latitude & Longitude
// ===================================

async function getWeatherByLocation(lat,lon){

    try{
        document.getElementById("loader").classList.remove("hidden");
        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`
        );

        if(!response.ok){

            throw new Error("Unable to fetch weather.");

        }

        const data = await response.json();

        displayWeather(data);
        document.getElementById("loader").classList.add("hidden");

        saveRecentCity(data.name);

        loadRecentCities();

        getForecast(data.name);

    }

    catch(error){

        showError(error.message);

    }

}

// ===================================
// Display Weather
// ===================================

function displayWeather(data){

    weatherCard.classList.remove("hidden");

    cityName.innerHTML = `${data.name}, ${data.sys.country}`;

    currentTemp = data.main.temp;

    currentUnit = "C";

    todayTemp.innerHTML = `${currentTemp.toFixed(1)} °C`;

    toggleBtn.innerHTML = "°F";

    humidity.innerHTML = data.main.humidity + "%";

    wind.innerHTML = data.wind.speed + " m/s";

    pressure.innerHTML = data.main.pressure + " hPa";

    feelsLike.innerHTML = data.main.feels_like.toFixed(1) + " °C";
    document.getElementById("sunrise").innerHTML=
new Date(data.sys.sunrise*1000).toLocaleTimeString();

document.getElementById("sunset").innerHTML=
new Date(data.sys.sunset*1000).toLocaleTimeString();

condition.innerHTML=`
<img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png"
class="w-24 mx-auto">

<p class="capitalize text-xl">
${data.weather[0].description}
</p>
`;

    changeBackground(data.weather[0].main);

    if(currentTemp > 40){

        showError("⚠ Extreme Temperature Alert! Stay Hydrated.");

    }

}

// ===================================
// Change Background According To Weather
// ===================================

function changeBackground(weather){

    const body = document.getElementById("body");

    body.className = "";

    body.classList.add(
        "min-h-screen",
        "flex",
        "justify-center",
        "items-center",
        "p-5"
    );

    weather = weather.toLowerCase();

    if(weather.includes("clear")){

        body.classList.add("clear");

    }

    else if(weather.includes("cloud")){

        body.classList.add("clouds");

    }

    else if(weather.includes("rain")){

        body.classList.add("rain");

    }

    else if(weather.includes("snow")){

        body.classList.add("snow");

    }

    else if(weather.includes("thunder")){

        body.classList.add("thunderstorm");

    }

    else{

        body.classList.add("mist");

    }

}
// ===================================
// 5-Day Weather Forecast
// ===================================

async function getForecast(city){

    try{

        const response = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
        );

        if(!response.ok){

            throw new Error("Forecast unavailable.");

        }

        const data = await response.json();

        displayForecast(data.list);

    }

    catch(error){

        showError(error.message);

    }

}

// ===================================
// Display Forecast Cards
// ===================================

function displayForecast(list){

    forecastContainer.innerHTML = "";

    // OpenWeather returns data every 3 hours.
    // Filter one forecast per day (around 12:00 PM).

    const dailyForecast = list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.forEach(day => {

        const icon = day.weather[0].icon;

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${new Date(day.dt_txt).toLocaleDateString()}</h3>

            <img src="https://openweathermap.org/img/wn/${icon}@2x.png">

            <p><strong>${day.main.temp.toFixed(1)} °C</strong></p>

            <p>💧 ${day.main.humidity}%</p>

            <p>🌬 ${day.wind.speed} m/s</p>

            <p>${day.weather[0].main}</p>
        `;

        forecastContainer.appendChild(card);

    });

}

// ===================================
// Local Storage
// ===================================

function saveRecentCity(city){

    let cities = JSON.parse(localStorage.getItem("cities")) || [];

    cities = cities.filter(item => item !== city);

    cities.unshift(city);

    if(cities.length > 5){

        cities.pop();

    }

    localStorage.setItem("cities", JSON.stringify(cities));

}

// ===================================
// Load Recent Cities
// ===================================

function loadRecentCities(){

    const cities = JSON.parse(localStorage.getItem("cities")) || [];

    recentCities.innerHTML =
        "<option value=''>Recently Searched Cities</option>";

    if(cities.length === 0){

        recentCities.classList.add("hidden");

        return;

    }

    recentCities.classList.remove("hidden");

    cities.forEach(city => {

        const option = document.createElement("option");

        option.value = city;

        option.textContent = city;

        recentCities.appendChild(option);

    });

}

// ===================================
// Dropdown Event
// ===================================

recentCities.addEventListener("change", function(){

    if(this.value !== ""){

        cityInput.value = this.value;

        getWeather(this.value);

    }

});

// ===================================
// Default Weather (Optional)
// ===================================

window.onload=()=>{

    const date=new Date();
    
    document.getElementById("todayDate").innerHTML=date.toDateString();

    loadRecentCities();

    getWeather("Delhi");

};
// Search feature implementation completed

// Geolocation feature

// Forecast module

// Temperature conversion

// Local storage support

// Error handling improvements

// Search feature implementation completed

// Geolocation feature

// Forecast module

// Temperature conversion

// Local storage support

// Error handling improvements
