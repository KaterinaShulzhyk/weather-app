export interface WeatherApiResponse {
  location: { name: string; country: string };
  current: {
    temp_c: number;
    condition: { text: string; icon: string };
  };
}

// Запрос погоды по городу
export async function fetchWeather(city: string): Promise<WeatherApiResponse> {
  const API_KEY = import.meta.env.VITE_WEATHER_API_KEY; // ключ берется из .env файла
  const response = await fetch(`https://api.weatherapi.com/v1/current.json?key=${API_KEY}&q=${city}`);
  if (!response.ok) throw new Error('Ошибка запроса погоды');
  return response.json();
}