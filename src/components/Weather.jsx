import React, { useEffect, useRef, useState } from 'react'
import './Weather.css'
import search_icon from '../assets/search.png'
import clear_icon from '../assets/clear.png'
import cloud_icon from '../assets/cloud.png'
import drizzle_icon from '../assets/drizzle.png'
import humidity_icon from '../assets/humidity.png'
import rain_icon from '../assets/rain.png'
import snow_icon from '../assets/snow.png'
import wind_icon from '../assets/wind.png'



const Weather = () => {


    const inputRef = useRef()
    const [weatherData, setWeatherData] = useState(false);
    const [cityInput, setCityInput] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);


    const allIcons = {
        "01d": clear_icon,
        "01n": clear_icon,
        "02d": cloud_icon,
        "02n": cloud_icon,
        "03d": cloud_icon,
        "03n": cloud_icon,
        "04d": drizzle_icon,
        "04n": drizzle_icon,
        "09d": rain_icon,
        "09n": rain_icon,
        "10d": rain_icon,
        "10n": rain_icon,
        "13d": snow_icon,
        "13n": snow_icon,
    }


    const handleInputKeyDown = (event) => {
        if (event.key === 'Enter') {
            search(cityInput);
            setShowSuggestions(false);
        }
    }

    const handleInputChange = async (e) => {
        const value = e.target.value;
        setCityInput(value);
        if (value.length < 2) {
            setSuggestions([]);
            setShowSuggestions(false);
            return;
        }
        try {
            const response = await fetch(
                `https://wft-geo-db.p.rapidapi.com/v1/geo/cities?namePrefix=${value}&limit=5&sort=-population`,
                {
                    method: 'GET',
                    headers: {
                        'X-RapidAPI-Key': import.meta.env.VITE_RAPIDAPI_KEY,
                        'X-RapidAPI-Host': 'wft-geo-db.p.rapidapi.com',
                    },
                }
            );
            const data = await response.json();
            setSuggestions(data.data || []);
            setShowSuggestions(true);
        } catch (error) {
            setSuggestions([]);
            setShowSuggestions(false);
            console.error("Error fetching city suggestions", error);
        }
    };

    const handleSuggestionClick = (city) => {
        setCityInput(city.city);
        setShowSuggestions(false);
        search(city.city);
    };

    const search = async (city) => {
        if(city === ""){
            alert("Enter A City Name");
            return;
        }
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=imperial&appid=${import.meta.env.VITE_APP_ID}`;
            const response = await fetch(url);
            const data = await response.json();
            if(!response.ok){
                alert(data.message);
                return;
            }
            const icon = allIcons[data.weather[0].icon] || clear_icon
            setWeatherData({
                humidity: data.main.humidity,
                windSpeed: data.wind.speed,
                temperature: Math.floor(data.main.temp),
                location: data.name,
                icon: icon
            })
        } catch (error) {
            setWeatherData(false)
            console.error("Error in fetching weather Data", error);
        }
    }

    useEffect(()=>{
        search("");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    },[])
    return (
        <>
           
            <div className='weather'>
                <div className="search-bar" style={{ position: 'relative', width: '100%' }}>
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search"
                        value={cityInput}
                        onChange={handleInputChange}
                        onKeyDown={handleInputKeyDown}
                        onFocus={() => cityInput.length > 1 && setShowSuggestions(true)}
                        autoComplete="off"
                        style={{ width: '220px' }}
                    />
                    <img
                        src={search_icon}
                        alt=""
                        onClick={() => search(cityInput)}
                    />
                    {showSuggestions && suggestions.length > 0 && (
                        <ul className="autocomplete-dropdown">
                            {suggestions.map((city) => (
                                <li
                                    key={city.id}
                                    onClick={() => handleSuggestionClick(city)}
                                >
                                    {city.city}, {city.region}, {city.country}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                {weatherData && (
                    <>
                        <img src={weatherData.icon} alt="" className='weather-icon' />
                        <p className='temperature'>{weatherData.temperature}°F</p>
                        <p className='location'>{weatherData.location}</p>
                        <div className="weather-data">
                            <div className="col">
                                <img src={humidity_icon} alt="" />
                                <div>
                                    <p>{weatherData.humidity}%</p>
                                    <span>Humidity</span>
                                </div>
                            </div>
                            <div className="col">
                                <img src={wind_icon} alt="" />
                                <div>
                                    <p>{weatherData.windSpeed}mph</p>
                                    <span>Wind Speed</span>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}

export default Weather