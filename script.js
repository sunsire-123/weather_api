// Placeholder variable for the OpenWeatherMap API Key
const apiKey = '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';

// Cache DOM Elements for better performance
const searchForm = document.getElementById('search-form');
const cityInput = document.getElementById('city-input');
const weatherCard = document.getElementById('weather-card');
const errorMessage = document.getElementById('error-message');
const loadingIndicator = document.getElementById('loading');

// DOM Elements to insert specific retrieved API data
const cityNameEl = document.getElementById('city-name');
const weatherDescEl = document.getElementById('weather-desc');
const tempValueEl = document.getElementById('temp-value');
const humidityValueEl = document.getElementById('humidity-value');

/**
 * Event listener targeting the search form submission
 */
searchForm.addEventListener('submit', (e) => {
    // Prevent the default browser behavior of refreshing on form submit
    e.preventDefault();

    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
    }
});

/**
 * Asynchronously fetches and parses weather data from the OpenWeatherMap API using async/await
 * @param {string} city - The city name from the user's input
 */
async function fetchWeatherData(city) {
    // 1. Reset UI to show a "loading" state
    hideAllCards();
    loadingIndicator.classList.remove('hidden');

    try {
        // Construct the OpenWeatherMap API Endpoint
        // We pass units=metric specifically to ensure Celsius scale responses 
        const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

        // 2. Perform the fetch request
        // Using "await" pauses the execution block until the Fetch Promise resolves
        const response = await fetch(apiUrl);

        // 3. Status Code Analysis - Specifically handle designated failures
        if (!response.ok) {
            if (response.status === 401) {
                // Occurs when invalid/missing key or key is not activated yet
                throw new Error("API Key not active yet.");
            } else if (response.status === 404) {
                // Occurs strictly when the API states this city does not exist
                throw new Error("City not found.");
            } else {
                throw new Error("An error occurred while fetching data.");
            }
        }

        // 4. Await response pipeline converting the body stream into a JSON object
        const data = await response.json();

        // 5. Success! Populate the DOM elements
        updateWeatherUI(data);

    } catch (error) {
        // 6. Any thrown Error class instances inside the try-block enter this catch-block parameter automatically
        showError(error.message);
    } finally {
        // 7. This runs regardless of try-block completion or catch-block entry, ensuring cleanup
        loadingIndicator.classList.add('hidden');
    }
}

/**
 * Fills DOM target containers utilizing the formatted JSON object returned via API
 * @param {Object} data - Clean JSON output object
 */
function updateWeatherUI(data) {
    // Safely extract deeply nested JSON tree properties
    const cityName = data.name;
    const tempCelsius = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const humidity = data.main.humidity;

    // Apply values identically across nodes 
    cityNameEl.textContent = cityName;
    tempValueEl.textContent = tempCelsius;
    weatherDescEl.textContent = description;
    humidityValueEl.textContent = humidity;

    // Explicitly transition element visibility state
    weatherCard.classList.remove('hidden');
}

/**
 * Populates and reveals the distinct Error card container
 * @param {string} message - Specific error string generated based on HTML response constraints
 */
function showError(message) {
    errorMessage.innerHTML = `
        <svg viewBox="0 0 24 24" width="32" height="32" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <p>${message}</p>
    `;
    errorMessage.classList.remove('hidden');
}

/**
 * Single function call utility cleaning user active visibility DOM nodes prior to another async attempt lifecycle
 */
function hideAllCards() {
    weatherCard.classList.add('hidden');
    errorMessage.classList.add('hidden');
}
