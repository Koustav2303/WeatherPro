import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useWeatherStore } from '../store/useWeatherStore';

// REPLACE THIS with your actual key from WeatherAPI.com
const API_KEY = '558f0fc1ad704107b15182704260802'; 
const BASE_URL = 'http://api.weatherapi.com/v1';

const fetchWeather = async (city) => {
  // We fetch 7 days of forecast, AQI (Air Quality), and Alerts
  const { data } = await axios.get(`${BASE_URL}/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=yes&alerts=yes`);
  return data;
};

export const useWeather = () => {
  const { city } = useWeatherStore();

  return useQuery({
    queryKey: ['weather', city], // The cache key. If 'city' changes, it automatically re-fetches.
    queryFn: () => fetchWeather(city),
    staleTime: 1000 * 60 * 5, // Data stays "fresh" for 5 minutes (prevents API spam)
    retry: 1, // If it fails, retry once
  });
};