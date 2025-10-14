import React from 'react';
import { Paper, Typography, Box, IconButton } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';

export type WeatherData = {
  temperature: number;
  location: string;
  humidity: number;
  windSpeed: number;
  icon: string;
};

const WeatherCard: React.FC<{
  data: WeatherData;
  onAddFavorite: () => void;
  isFavorite: boolean;
  favAnimation: boolean;
}> = ({ data, onAddFavorite, isFavorite, favAnimation }) => {
  return (
    <Paper sx={{
      mt: 3,
      p: { xs: 2, sm: 3 },
      borderRadius: 3,
      boxShadow: 4,
      bgcolor: "background.paper",
      transition: 'box-shadow 0.3s'
    }}>
      <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
        <img src={data.icon} alt="Weather icon" style={{ width: 80, height: 80 }} />
        <Box>
          <Typography variant="h5" fontWeight="bold">{data.location}</Typography>
          <Typography variant="h2" fontWeight={700} color="primary">{data.temperature}°C</Typography>
          <Typography fontSize="1.1rem" color="text.secondary">
            Humidity: {data.humidity}% &nbsp;|&nbsp; Wind: {data.windSpeed} km/h
          </Typography>
        </Box>
        <IconButton
          color="secondary"
          sx={{
            ml: 'auto',
            fontSize: favAnimation ? 40 : 32,
            color: favAnimation ? '#e040fb' : (isFavorite ? "#e040fb" : undefined),
            transition: 'all 0.3s',
            "&:hover": { color: "#e040fb", transform: "scale(1.2)" }
          }}
          onClick={onAddFavorite}
        >
          <FavoriteIcon />
        </IconButton>
      </Box>
    </Paper>
  );
};

export default WeatherCard;