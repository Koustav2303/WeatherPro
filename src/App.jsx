import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './components/Dashboard';
import { useWeather } from './hooks/useWeather';
import { useEffect, useState } from 'react';

const queryClient = new QueryClient();

// The wrapper that handles the Video Background Logic
const WeatherApp = () => {
  const { data } = useWeather();
  const [videoSrc, setVideoSrc] = useState("/videos/clear.mp4"); // Default
  const [bgClass, setBgClass] = useState("bg-gray-900");

  useEffect(() => {
    if (data?.current) {
      const condition = data.current.condition.text.toLowerCase();
      const isDay = data.current.is_day === 1;

      // Logic to switch videos based on keywords
      if (condition.includes("rain") || condition.includes("drizzle") || condition.includes("shower")) {
        setVideoSrc("/videos/rain.mp4");
      } else if (condition.includes("snow") || condition.includes("ice") || condition.includes("blizzard")) {
        setVideoSrc("/videos/snow.mp4");
      } else if (condition.includes("cloud") || condition.includes("overcast")) {
        setVideoSrc("/videos/clouds.mp4");
      } else if (condition.includes("mist") || condition.includes("fog")) {
        setVideoSrc("/videos/mist.mp4");
      } else if (!isDay) {
        // Optional: You can have a specific 'night.mp4' if you want
        setVideoSrc("/videos/clear.mp4"); 
      } else {
        setVideoSrc("/videos/clear.mp4"); // Fallback for Clear/Sunny
      }
    }
  }, [data]);

  return (
    <div className="min-h-screen w-full flex items-start md:items-center justify-center relative overflow-hidden transition-all duration-1000">
      
      {/* --- VIDEO BACKGROUND LAYER --- */}
      <div className="absolute inset-0 w-full h-full z-0">
        <video 
          key={videoSrc} // Key forces React to re-render when source changes
          autoPlay 
          loop 
          muted 
          playsInline // Crucial for iPhone support
          className="w-full h-full object-cover"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
        
        {/* Dark Overlay: Ensures text is readable regardless of the video brightness */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"></div>
      </div>

      {/* --- CONTENT LAYER --- */}
      <div className="w-full max-w-7xl md:h-[90vh] z-10 md:m-4 relative">
         <Dashboard />
      </div>

    </div>
  );
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WeatherApp />
    </QueryClientProvider>
  );
}

export default App;