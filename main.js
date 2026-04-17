// Clave desde variables de entorno de Vite
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

// Elementos del DOM
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const cardsContainer = document.getElementById('cardsContainer');

// Arreglo para guardar ciudades activas (evitar duplicados)
let activeCities = [];

// Función para obtener ícono de FontAwesome o emoji según clima
function getWeatherIcon(weatherMain, iconCode) {
    // Podemos usar emojis + Fontawesome si se desea
    const iconMap = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Smoke': '🔥',
        'Haze': '🌁',
        'Dust': '🌪️',
        'Fog': '🌫️',
        'Sand': '🏜️',
        'Ash': '🌋',
        'Squall': '💨',
        'Tornado': '🌪️'
    };
    return iconMap[weatherMain] || '🌈';
}

// Función para agregar tarjeta al DOM
function addWeatherCard(cityData) {
    const { name, sys, main, weather, id } = cityData;
    const country = sys.country;
    const tempCelsius = (main.temp - 273.15).toFixed(1);
    const description = weather[0].description;
    const weatherMain = weather[0].main;
    const iconEmoji = getWeatherIcon(weatherMain);

    // Evitar duplicados por ID único de ciudad + país
    const cityKey = `${name}-${country}`;
    if (activeCities.includes(cityKey)) {
        alert(`⚠️ La ciudad ${name} ya está agregada.`);
        return false;
    }

    const cardHTML = `
        <div class="col-12 col-md-6 col-lg-4" data-citykey="${cityKey}">
            <div class="card-clima p-3 h-100">
                <div class="d-flex justify-content-between align-items-start">
                    <div>
                        <h2 class="city-name">${name}, <span class="fs-5">${country}</span></h2>
                        <p class="description mb-1">${description}</p>
                    </div>
                    <button class="btn-close-neon close-card-btn" data-citykey="${cityKey}">✖</button>
                </div>
                <div class="text-center my-3">
                    <span class="display-1">${iconEmoji}</span>
                    <div class="temp-number">${tempCelsius}°C</div>
                </div>
                <div class="d-flex justify-content-between text-white-50 small mt-2">
                    <span><i class="fas fa-tint"></i> 💧 ${main.humidity}%</span>
                    <span><i class="fas fa-wind"></i> 🌬️ ${(main.pressure / 1013).toFixed(2)} atm</span>
                </div>
            </div>
        </div>
    `;

    cardsContainer.insertAdjacentHTML('beforeend', cardHTML);
    activeCities.push(cityKey);

    // Agregar evento al botón cerrar recién creado
    const newCard = cardsContainer.lastElementChild;
    const closeBtn = newCard.querySelector('.close-card-btn');
    closeBtn.addEventListener('click', (e) => {
        const keyToRemove = closeBtn.dataset.citykey;
        removeCardByKey(keyToRemove);
    });
    return true;
}

// Eliminar tarjeta
function removeCardByKey(cityKey) {
    const cardElement = document.querySelector(`.col-12[data-citykey="${cityKey}"]`);
    if (cardElement) {
        cardElement.remove();
        activeCities = activeCities.filter(key => key !== cityKey);
    }
}

// Fetch a OpenWeatherMap
async function fetchWeather(cityName) {
    if (!API_KEY || API_KEY === 'TU_API_KEY_AQUI') {
        alert('❌ API Key no configurada. Revisa tu archivo .env');
        return;
    }
    if (!cityName.trim()) {
        alert('🌍 Escribe el nombre de una ciudad');
        return;
    }

    const url = `${BASE_URL}?q=${encodeURIComponent(cityName)}&appid=${API_KEY}`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            if (response.status === 404) throw new Error('Ciudad no encontrada');
            throw new Error(`Error HTTP ${response.status}`);
        }
        const data = await response.json();
        addWeatherCard(data);
        cityInput.value = ''; // Limpiar input
    } catch (error) {
        console.error(error);
        alert(`🚫 No se pudo obtener el clima: ${error.message}`);
    }
}

// Event Listeners
searchBtn.addEventListener('click', () => fetchWeather(cityInput.value));
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        fetchWeather(cityInput.value);
    }
});

// Mensaje inicial si no hay API Key
if (!API_KEY || API_KEY === 'TU_API_KEY_AQUI') {
    console.warn('⚠️ Recuerda poner tu API Key en .env como VITE_OPENWEATHER_API_KEY');
}