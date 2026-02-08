import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { useWeatherStore } from '../store/useWeatherStore';

// 👇 PASTE YOUR KEY HERE
const API_KEY = "558f0fc1ad704107b15182704260802"; 

const fetchWeather = async (city) => {
  // HTTPS is required for GitHub Pages
  const { data } = await axios.get(
    `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=yes&alerts=yes`
  );
  return data;
};

export const useWeather = () => {
  const { city } = useWeatherStore();

  return useQuery({
    queryKey: ['weather', city],
    queryFn: () => fetchWeather(city),
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
};