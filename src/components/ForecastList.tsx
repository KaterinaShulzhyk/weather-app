import React from 'react';
import { Paper, Typography, List, ListItem, ListItemText } from '@mui/material';

export type ForecastDay = {
  date: string;
  temperature: number;
  description: string;
  icon: string;
};

/**
 * ForecastList displays 5-day weather forecast.
 * @param days - Array of forecast data
 */
const ForecastList: React.FC<{ days: ForecastDay[] }> = ({ days }) => {
  if (!days || days.length === 0) {
    return (
      <Paper sx={{ mt: 3, p: 3, borderRadius: 3, boxShadow: 4 }}>
        <Typography color="text.secondary">No forecast available.</Typography>
      </Paper>
    );
  }
  return (
    <Paper sx={{ mt: 3, p: 3, borderRadius: 3, boxShadow: 4 }}>
      <Typography variant="h6" fontWeight="bold" mb={2}>5-day Forecast</Typography>
      <List>
        {days.map(day => (
          <ListItem key={day.date} sx={{ py: 1 }}>
            <img src={day.icon} alt="" style={{ width: 40, marginRight: 16 }} />
            <ListItemText
              primary={
                <span>
                  <b>{day.date}</b>: {day.temperature}°C, <span style={{ textTransform: 'capitalize' }}>{day.description}</span>
                </span>
              }
            />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
};

export default ForecastList;