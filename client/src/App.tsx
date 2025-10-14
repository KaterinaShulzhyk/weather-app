import React, { useState } from 'react';
import logo from './logo.svg';
import './App.css';

// Main application component
const App: React.FC = () => {
  // State for the city input, weather data, loading flag, error message, and search history
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  // Handles weather search by city name
  const handleSearch = async () => {
    if (!city) return;
    setLoading(true);
    setError(null);
    try {
      // Replace with actual API call, e.g.:
      // const data = await fetchWeather(city);
      // setWeather(data);

      // Demo mock data
      setWeather({
        location: { name: city },
        current: { temp_c: 25, condition: { text: 'Sunny', icon: logo } }
      });

      // Add city to search history if not already present
      setHistory(prev =>
        city && !prev.includes(city) ? [...prev, city] : prev
      );
    } catch (err: any) {
      setError('Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.tsx</code> and save to reload.
        </p>
        <input
          type="text"
          value={city}
          onChange={e => setCity(e.target.value)}
          placeholder="Enter city"
        />
        <button onClick={handleSearch} disabled={loading}>Search</button>
        {loading && <div>Loading...</div>}
        {error && <div style={{ color: 'red' }}>{error}</div>}
        {weather && (
          <div>
            <h2>{weather.location.name}</h2>
            <p>{weather.current.temp_c}°C</p>
            <p>{weather.current.condition.text}</p>
            <img src={weather.current.condition.icon} alt="Weather icon" />
          </div>
        )}
        <h3>Search history:</h3>
        <ul>
          {history.map((item, idx) => (
            <li key={idx} onClick={() => setCity(item)} style={{cursor: 'pointer'}}>
              {item}
            </li>
          ))}
        </ul>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
    </div>
  );
};

export default App;