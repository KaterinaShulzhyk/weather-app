import React, { useEffect, useRef, useState } from 'react';
import {
  TextField,
  Button,
  CircularProgress,
  Snackbar,
  Container,
  Typography,
  Paper,
  Switch,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemButton
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';

const OPEN_WEATHER_KEY = import.meta.env.VITE_APP_ID;

type WeatherData = {
  temperature: number;
  location: string;
  humidity: number;
  windSpeed: number;
  icon: string;
};

type ForecastDay = {
  date: string;
  temperature: number;
  description: string;
  icon: string;
};

const Weather: React.FC = () => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [forecastData, setForecastData] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('favorites') || '[]'));
  const [darkMode, setDarkMode] = useState(false);

  const getWeatherByCity = async (city: string) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${OPEN_WEATHER_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'City not found');
      setWeatherData({
        temperature: Math.round(data.main.temp),
        location: data.name,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      });
      await getForecast(city);
    } catch (e: any) {
      setWeatherData(null);
      setForecastData([]);
      setError(e.message);
    }
    setLoading(false);
  };

  const getWeatherByCoords = async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPEN_WEATHER_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Location not found');
      setWeatherData({
        temperature: Math.round(data.main.temp),
        location: data.name,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        icon: `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`,
      });
      await getForecast(data.name);
    } catch (e: any) {
      setWeatherData(null);
      setForecastData([]);
      setError(e.message);
    }
    setLoading(false);
  };

  const getForecast = async (city: string) => {
    try {
      const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${OPEN_WEATHER_KEY}`;
      const res = await fetch(url);
      const data = await res.json();
      const days: { [key: string]: ForecastDay } = {};
      data.list.forEach((item: any) => {
        const date = item.dt_txt.split(' ')[0];
        if (!days[date]) {
          days[date] = {
            date,
            temperature: Math.round(item.main.temp),
            description: item.weather[0].description,
            icon: `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`,
          };
        }
      });
      setForecastData(Object.values(days).slice(0, 5));
    } catch {
      setForecastData([]);
    }
  };

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        pos => getWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
        () => getWeatherByCity("New York")
      );
    } else {
      getWeatherByCity("New York");
    }
  }, []);

  const addFavorite = () => {
    if (weatherData && !favorites.includes(weatherData.location)) {
      const updated = [...favorites, weatherData.location];
      setFavorites(updated);
      localStorage.setItem('favorites', JSON.stringify(updated));
    }
  };

  const selectFavorite = (city: string) => {
    getWeatherByCity(city);
  };

  return (
    <Container maxWidth="sm" sx={{ bgcolor: darkMode ? '#222' : '#fff', minHeight: '100vh', pt: 4 }}>
      <Paper elevation={3} sx={{ padding: 3 }}>
        <Typography variant="h4" gutterBottom>Weather App</Typography>
        <Switch checked={darkMode} onChange={() => setDarkMode(!darkMode)} /> {darkMode ? "Dark" : "Light"} mode
        <TextField
          inputRef={inputRef}
          label="Search city"
          variant="outlined"
          fullWidth
          sx={{ mb: 2, mt: 2 }}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && getWeatherByCity(inputRef.current!.value)}
        />
        <Button variant="contained" onClick={() => getWeatherByCity(inputRef.current!.value)}>Search</Button>
        {loading && <CircularProgress sx={{ mt: 2 }} />}
        {error && <Snackbar open={!!error} message={error} autoHideDuration={4000} onClose={() => setError(null)} />}
        {weatherData && (
          <Paper sx={{ mt: 3, p: 2, bgcolor: darkMode ? '#333' : '#f5f5f5' }}>
            <img src={weatherData.icon} alt="Weather icon" style={{ width: 100 }} />
            <Typography variant="h5">{weatherData.location}</Typography>
            <Typography variant="h2">{weatherData.temperature}°C</Typography>
            <Typography>Humidity: {weatherData.humidity}%</Typography>
            <Typography>Wind: {weatherData.windSpeed} km/h</Typography>
            <IconButton color="primary" onClick={addFavorite}><FavoriteIcon /></IconButton>
          </Paper>
        )}
        {forecastData.length > 0 && (
          <Paper sx={{ mt: 3, p: 2, bgcolor: darkMode ? '#333' : '#f5f5f5' }}>
            <Typography variant="h6">5-day Forecast</Typography>
            <List>
              {forecastData.map(day => (
                <ListItem key={day.date}>
                  <img src={day.icon} alt="" style={{ width: 50 }} />
                  <ListItemText primary={`${day.date}: ${day.temperature}°C, ${day.description}`} />
                </ListItem>
              ))}
            </List>
          </Paper>
        )}
        {favorites.length > 0 && (
          <Paper sx={{ mt: 3, p: 2, bgcolor: darkMode ? '#333' : '#f5f5f5' }}>
            <Typography variant="h6">Favorite Cities</Typography>
            <List>
              {favorites.map(city => (
                <ListItem disablePadding key={city}>
                  <ListItemButton onClick={() => selectFavorite(city)}>
                    <FavoriteIcon color="secondary" sx={{ mr: 1 }} />
                    <ListItemText primary={city} />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Paper>
        )}
      </Paper>
    </Container>
  );
};

export default Weather;