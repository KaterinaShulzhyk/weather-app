import React from 'react';
import {
  Paper,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  IconButton,
} from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import DeleteIcon from '@mui/icons-material/Delete';

type FavoritesListProps = {
  favorites: string[];
  activeFav: string | null;
  favIconColor: (city: string) => string;
  onSelect: (city: string) => void;
  onRemove: (city: string) => void;
  darkMode: boolean;
};

const FavoritesList: React.FC<FavoritesListProps> = ({
  favorites,
  activeFav,
  favIconColor,
  onSelect,
  onRemove,
  darkMode,
}) => (
  <Paper sx={{
    mt: 3,
    p: { xs: 2, sm: 3 },
    borderRadius: 3,
    boxShadow: 4,
    bgcolor: darkMode ? '#181b21' : '#f9f9f9',
  }}>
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
            onClick={() => onSelect(city)}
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
            onClick={() => onRemove(city)}
          >
            <DeleteIcon />
          </IconButton>
        </ListItem>
      ))}
    </List>
  </Paper>
);

export default FavoritesList;