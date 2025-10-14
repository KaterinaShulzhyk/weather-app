import React, { useState } from 'react';
import Weather from './components/Weather';
import { ThemeProvider, createTheme } from '@mui/material/styles';

/**
 * Main App component sets up global theme and renders Weather component.
 */
const App: React.FC = () => {
  // State for dark mode
  const [darkMode, setDarkMode] = useState(false);

  // Material UI theme configuration
  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
    },
  });

  return (
    <ThemeProvider theme={theme}>
      <Weather darkMode={darkMode} setDarkMode={setDarkMode} />
    </ThemeProvider>
  );
};

export default App;