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
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  useTheme,
  Box,
  Fade,
  Slide,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import FavoriteIcon from '@mui/icons-material/Favorite';
import WeatherCard, { WeatherData } from './WeatherCard';
import ForecastList, { ForecastDay } from './ForecastList';

// Props for theme control
type WeatherProps = {
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
};

const OPEN_WEATHER_KEY = import.meta.env.VITE_APP_ID;

const Weather: React.FC<WeatherProps> = ({ darkMode, setDarkMode }) => {
  const theme = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  // State
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [forecastData, setForecastData] = useState<ForecastDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('favorites') || '[]'));
  const [history, setHistory] = useState<string[]>([]);
  const [favAnimation, setFavAnimation] = useState(false);
  const [activeFav, setActiveFav] = useState<string | null>(null);

  // Fetch weather by city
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
      setHistory(prev =>
        city && !prev.includes(city) ? [...prev, city] : prev
      );
      await getForecast(city);
    } catch (e: any) {
      setWeatherData(null);
      setForecastData([]);
      setError(e.message);
    }
    setLoading(false);
  };

  // Fetch weather by coordinates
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
      setHistory(prev =>
        data.name && !prev.includes(data.name) ? [...prev, data.name] : prev
      );
      await getForecast(data.name);
    } catch (e: any) {
      setWeatherData(null);
      setForecastData([]);
      setError(e.message);
    }
    setLoading(false);
  };

  // Fetch 5-day forecast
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

  // On mount, try to fetch geolocation weather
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

  // Add city to favorites
  const addFavorite = () => {
    if (weatherData && !favorites.includes(weatherData.location)) {
      const updated = [...favorites, weatherData.location];
      setFavorites(updated);
      localStorage.setItem('favorites', JSON.stringify(updated));
      setFavAnimation(true);
      setTimeout(() => setFavAnimation(false), 800);
    }
  };

  // Remove city from favorites
  const removeFavorite = (city: string) => {
    const updated = favorites.filter(c => c !== city);
    setFavorites(updated);
    localStorage.setItem('favorites', JSON.stringify(updated));
  };

  // Select favorite city
  const selectFavorite = (city: string) => {
    inputRef.current!.value = city;
    getWeatherByCity(city);
    setActiveFav(city);
    setTimeout(() => setActiveFav(null), 1000);
  };

  // Styles
  const mainPaperSx = {
    padding: { xs: 2, sm: 4 },
    borderRadius: 4,
    boxShadow: theme.shadows[6],
    maxWidth: 600,
    margin: 'auto',
    mt: 4,
    bgcolor: darkMode ? '#23272f' : '#fff',
  };

  const cardSx = {
    mt: 3,
    p: { xs: 2, sm: 3 },
    borderRadius: 3,
    boxShadow: theme.shadows[4],
    bgcolor: darkMode ? '#181b21' : '#f9f9f9',
    transition: 'box-shadow 0.3s',
  };

  const favIconColor = (city: string) =>
    activeFav === city
      ? '#e040fb'
      : theme.palette.secondary.main;

  return (
    <Container maxWidth="sm" sx={{ minHeight: '100vh', py: { xs: 1, sm: 4 } }}>
      <Paper elevation={6} sx={mainPaperSx}>
        <Slide direction="down" in={true} timeout={600}>
          <Typography variant="h3" fontWeight="bold" gutterBottom>
            Weather App
          </Typography>
        </Slide>
        <Box display="flex" alignItems="center" mb={2}>
          <Switch checked={darkMode} onChange={() => setDarkMode(!darkMode)} />
          <Typography variant="subtitle1" fontWeight={500} ml={1}>
            Dark mode
          </Typography>
        </Box>
        <TextField
          inputRef={inputRef}
          label="Search city"
          variant="outlined"
          fullWidth
          sx={{ mb: 2 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
            style: { fontSize: '1.15rem', borderRadius: 8 }
          }}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && getWeatherByCity(inputRef.current!.value)}
        />
        <Button
          variant="contained"
          size="large"
          sx={{
            px: 5,
            py: 1.5,
            borderRadius: 2,
            fontWeight: 600,
            boxShadow: theme.shadows[2],
            mb: 2,
            bgcolor: darkMode ? "#1976d2" : undefined,
            "&:hover": { bgcolor: darkMode ? "#1565c0" : undefined, boxShadow: theme.shadows[4] }
          }}
          onClick={() => getWeatherByCity(inputRef.current!.value)}
        >
          SEARCH
        </Button>
        {loading && <CircularProgress sx={{ mt: 2 }} />}
        {error && <Snackbar open={!!error} message={error} autoHideDuration={4000} onClose={() => setError(null)} />}
        {!weatherData && !loading && (
          <Fade in={true} timeout={1200}>
            <Typography color="text.secondary" sx={{ mt: 4 }}>
              Enter a city to see the weather!
            </Typography>
          </Fade>
        )}
        {weatherData && (
          <WeatherCard
            data={weatherData}
            onAddFavorite={addFavorite}
            isFavorite={favorites.includes(weatherData.location)}
            favAnimation={favAnimation}
          />
        )}
        {forecastData.length > 0 && (
          <ForecastList days={forecastData} />
        )}
        <Typography variant="h6" sx={{ mt: 3 }}>Search history:</Typography>
        <List>
          {history.length === 0 && (
            <ListItem>
              <ListItemText primary="No search history yet!" />
            </ListItem>
          )}
          {history.map((item, idx) => (
            <ListItem disablePadding key={idx}>
              <ListItemButton
                onClick={() => getWeatherByCity(item)}
                sx={{
                  borderRadius: 2,
                  "&:hover": { bgcolor: darkMode ? "#242424" : "#e3f2fd" }
                }}
              >
                <ListItemText primary={item} />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
        <Slide direction="up" in={true} timeout={800}>
          <Paper sx={cardSx}>
            <Typography variant="h6" fontWeight="bold" mb={2}>Favorite Cities</Typography>
            <List>
              {favorites.length === 0 && (
                <ListItem>
                  <ListItemText primary="No favorites yet!" />
                </ListItem>
              )}
              {favorites.map(city => (
                <ListItem disablePadding key={city}>
                  <ListItemButton
                    onClick={() => selectFavorite(city)}
                    sx={{
                      borderRadius: 2,
                      bgcolor: activeFav === city ? "#e3e3fa" : undefined,
                      "&:hover": { bgcolor: darkMode ? "#242424" : "#ede7f6" }
                    }}
                  >
                    <FavoriteIcon
                      color="secondary"
                      sx={{
                        mr: 1,
                        color: favIconColor(city),
                        transition: "color 0.2s, transform 0.2s",
                        transform: activeFav === city ? "scale(1.2)" : undefined
                      }}
                    />
                    <ListItemText primary={city} />
                  </ListItemButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    color="error"
                    sx={{ ml: 1 }}
                    onClick={() => removeFavorite(city)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItem>
              ))}
            </List>
          </Paper>
        </Slide>
      </Paper>
    </Container>
  );
};

export default Weather;