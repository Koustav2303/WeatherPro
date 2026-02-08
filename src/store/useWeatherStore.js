import { create } from 'zustand';

export const useWeatherStore = create((set) => ({
  city: 'Bangalore', // Default city
  unit: 'c',         // 'c' for Celsius, 'f' for Fahrenheit
  theme: 'light',
  
  setCity: (newCity) => set({ city: newCity }),
  toggleUnit: () => set((state) => ({ unit: state.unit === 'c' ? 'f' : 'c' })),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));