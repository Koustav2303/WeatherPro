import React, { useState } from 'react';
import { useWeather } from '../hooks/useWeather';         // Correct import
import { useWeatherStore } from '../store/useWeatherStore'; // Correct import
import { 
  Loader2, Search, Wind, Droplets, Eye, Thermometer, 
  MapPin, CalendarDays, Navigation, Sun, Moon, Gauge, 
  Sparkles, Zap, Umbrella, Shirt, CheckCircle, Clock, 
  AlertTriangle 
} from 'lucide-react';
import WeatherGraph from './WeatherGraph';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const { data, isLoading, isError } = useWeather();
  const { setCity, unit, toggleUnit } = useWeatherStore(); 
  const [searchInput, setSearchInput] = useState("");
  const [forecastView, setForecastView] = useState('daily'); // 'daily' or 'hourly'

  // --- HELPER 1: Temperature Conversion ---
  const getTemp = (tempC) => {
    if (unit === 'f') return Math.round((tempC * 9/5) + 32);
    return Math.round(tempC);
  };

  // --- HELPER 2: AI Briefing Logic ---
  const getBriefing = (current) => {
    const tips = [];
    
    // 1. Outfit Logic
    if (current.temp_c < 10) tips.push({ icon: <Shirt size={18} className="text-blue-300"/>, text: "Freezing. Wear a heavy coat." });
    else if (current.temp_c < 20) tips.push({ icon: <Shirt size={18} className="text-cyan-300"/>, text: "Cool. A hoodie is perfect." });
    else if (current.temp_c > 30) tips.push({ icon: <Shirt size={18} className="text-orange-300"/>, text: "Hot! Wear breathable clothes." });
    else tips.push({ icon: <Shirt size={18} className="text-emerald-300"/>, text: "Comfortable. Enjoy the day!" });

    // 2. Weather Warnings
    const cond = current.condition.text.toLowerCase();
    if (cond.includes("rain") || cond.includes("drizzle")) tips.push({ icon: <Umbrella size={18} className="text-blue-400"/>, text: "Rainy. Take an umbrella." });
    if (current.uv > 6) tips.push({ icon: <Sun size={18} className="text-yellow-400"/>, text: "High UV. Use sunscreen." });
    
    // Default tip if empty
    if (tips.length === 0) tips.push({ icon: <CheckCircle size={18} className="text-gray-400"/>, text: "Conditions are clear." });

    // 3. Score
    let score = 10;
    if (cond.includes("rain")) score -= 3;
    if (current.wind_kph > 20) score -= 2;
    if (current.temp_c > 35 || current.temp_c < 5) score -= 2;
    
    return { tips, score: Math.max(1, score) };
  };

  // --- HELPER 3: AQI ---
  const getAqiStatus = (aqi) => {
    if (!aqi) return { text: "N/A", color: "bg-gray-500" };
    if (aqi <= 3) return { text: "Good", color: "bg-emerald-500" };
    if (aqi <= 6) return { text: "Moderate", color: "bg-yellow-500" };
    return { text: "Unhealthy", color: "bg-red-500" };
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) { setCity(searchInput); setSearchInput(""); }
  };

  const handleLocationClick = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => setCity(`${pos.coords.latitude},${pos.coords.longitude}`));
    }
  };

  if (isLoading) return <div className="flex w-full h-screen items-center justify-center"><Loader2 className="animate-spin w-12 h-12 text-white/80" /></div>;
  if (isError) return <div className="flex w-full h-screen items-center justify-center text-white"><button onClick={() => setCity('Bangalore')}>Reset</button></div>;

  const { current, location, forecast, alerts } = data;
  const astro = forecast.forecastday[0].astro;
  const aqi = current.air_quality?.['gb-defra-index'];
  const { tips, score } = getBriefing(current);
  const aqiStatus = getAqiStatus(aqi);

  // Prepare Forecast Data (Daily vs Hourly)
  const hourlyForecast = forecast.forecastday[0].hour.filter((_, i) => i % 3 === 0); // Every 3 hours
  const displayForecast = forecastView === 'daily' ? forecast.forecastday : hourlyForecast;

  // Animation Variants
  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="flex flex-col lg:grid lg:grid-cols-3 w-full h-full text-white bg-black/40 backdrop-blur-xl lg:rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
      
      {/* --- LEFT PANEL --- */}
      <div className="col-span-1 p-6 md:p-8 flex flex-col gap-8 relative z-10 lg:border-r lg:border-white/10 bg-white/5">
        <div className="flex items-center gap-3 sticky top-0 z-50 lg:static">
          <form onSubmit={handleSearch} className="flex-1 relative group">
            <div className="flex items-center bg-black/30 backdrop-blur-md border border-white/10 rounded-xl focus-within:bg-black/50 transition-all shadow-lg">
              <Search className="w-4 h-4 opacity-50 ml-3" />
              <input type="text" placeholder="Search..." className="w-full bg-transparent border-none outline-none text-white py-3 px-3 text-sm" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
            </div>
          </form>
          <button onClick={toggleUnit} className="w-11 h-11 flex items-center justify-center bg-black/30 backdrop-blur-md rounded-xl border border-white/10 font-bold hover:bg-white/10 transition text-sm">°{unit.toUpperCase()}</button>
          <button onClick={handleLocationClick} className="w-11 h-11 flex items-center justify-center bg-black/30 backdrop-blur-md rounded-xl border border-white/10 hover:bg-white/10 transition"><Navigation className="w-5 h-5 opacity-80" /></button>
        </div>

        <motion.div variants={item} className="flex flex-col items-center lg:items-start gap-2 mt-4">
          <div className="flex items-center gap-2 opacity-70 text-sm font-bold uppercase bg-black/20 px-3 py-1 rounded-full border border-white/5"><MapPin className="w-4 h-4 text-yellow-400" />{location.name}, {location.country}</div>
          <h1 className="text-[6rem] lg:text-[7rem] font-bold leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-white/40">{getTemp(current.temp_c)}°</h1>
          <div className="flex items-center gap-2 text-lg font-medium bg-white/10 px-4 py-2 rounded-2xl border border-white/5"><img src={current.condition.icon} className="w-8 h-8" /><span>{current.condition.text}</span></div>
          <div className="flex items-center gap-2 mt-2 opacity-50 text-xs font-medium"><Clock className="w-3 h-3" /> Updated {new Date(current.last_updated).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        </motion.div>

        <div className="h-px w-full bg-white/10"></div>

        <motion.div variants={item} className="grid grid-cols-2 gap-3">
            <DetailCard icon={<Wind size={16} />} label="Wind" value={`${current.wind_kph} km/h`} />
            <DetailCard icon={<Droplets size={16} />} label="Humidity" value={`${current.humidity}%`} />
            <DetailCard icon={<Eye size={16} />} label="Visibility" value={`${current.vis_km} km`} />
            <DetailCard icon={<Thermometer size={16} />} label="Feels Like" value={`${getTemp(current.feelslike_c)}°`} />
        </motion.div>
      </div>

      {/* --- RIGHT PANEL --- */}
      <div className="col-span-1 lg:col-span-2 p-6 md:p-8 overflow-y-auto custom-scrollbar flex flex-col gap-6 relative h-full">
        
        {/* NEW: WEATHER ALERT BANNER */}
        {alerts?.alert?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="bg-red-500/20 border border-red-500/50 p-4 rounded-2xl flex items-start gap-3">
             <AlertTriangle className="text-red-400 shrink-0 animate-pulse" />
             <div>
               <h3 className="font-bold text-red-200 text-sm uppercase">Severe Weather Alert</h3>
               <p className="text-xs opacity-80 mt-1 line-clamp-2">{alerts.alert[0].headline}</p>
             </div>
          </motion.div>
        )}

        {/* 1. AI SMART BRIEFING */}
        <motion.div variants={item} className="bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-6 rounded-3xl border border-white/10 relative overflow-hidden shadow-lg shrink-0 min-h-[220px]">
           <div className="absolute -top-10 -right-10 opacity-20"><Sparkles size={150} /></div>
           <div className="flex items-center gap-3 mb-6 relative z-10">
              <div className="bg-yellow-400/20 p-2 rounded-xl"><Zap size={20} className="text-yellow-300 fill-yellow-300" /></div>
              <h2 className="text-xl font-bold">AI Daily Briefing</h2>
           </div>
           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10 h-full">
              <div className="lg:col-span-2 flex flex-col gap-3 justify-center">
                {tips.map((tip, i) => (
                  <div key={i} className="flex items-center gap-4 bg-black/20 p-3 rounded-xl border border-white/5">
                    <span className="bg-white/5 p-2 rounded-lg">{tip.icon}</span>
                    <span className="text-sm font-medium opacity-90">{tip.text}</span>
                  </div>
                ))}
              </div>
              <div className="lg:col-span-1 flex flex-col justify-center items-center bg-black/20 rounded-2xl p-4 border border-white/5 h-full">
                 <span className="text-[10px] opacity-60 font-bold uppercase tracking-widest mb-1">Outdoor Score</span>
                 <div className="text-5xl font-black bg-gradient-to-tr from-green-300 to-blue-400 bg-clip-text text-transparent">{score}</div>
                 <div className="h-1.5 w-full bg-white/10 rounded-full mt-3 overflow-hidden">
                   <div className="h-full bg-blue-400 rounded-full" style={{ width: `${score * 10}%` }}></div>
                 </div>
                 <span className="text-xs opacity-50 mt-2 font-medium">{score >= 8 ? "Excellent" : score >= 5 ? "Moderate" : "Poor"}</span>
              </div>
           </div>
        </motion.div>

        {/* 2. FORECAST (With Hourly Toggle) */}
        <motion.div variants={item} className="shrink-0">
          <div className="flex items-center justify-between mb-4">
             <h2 className="text-lg font-bold flex items-center gap-2 opacity-80"><CalendarDays className="w-5 h-5" /> Forecast</h2>
             
             {/* Toggle Switch */}
             <div className="flex bg-black/30 p-1 rounded-xl border border-white/10">
                <button 
                  onClick={() => setForecastView('daily')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${forecastView === 'daily' ? 'bg-white/20 text-white' : 'text-white/40 hover:text-white/60'}`}
                >
                  7 Days
                </button>
                <button 
                  onClick={() => setForecastView('hourly')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${forecastView === 'hourly' ? 'bg-white/20 text-white' : 'text-white/40 hover:text-white/60'}`}
                >
                  24 Hours
                </button>
             </div>
          </div>
          
          <div className="flex gap-3 overflow-x-auto pb-4 snap-x snap-mandatory hide-scrollbar">
              {displayForecast.map((item, i) => {
                  const isDaily = forecastView === 'daily';
                  const dateLabel = isDaily 
                    ? (i === 0 ? 'Today' : new Date(item.date).toLocaleDateString('en-US', { weekday: 'short' }))
                    : new Date(item.time).toLocaleTimeString([], {hour: 'numeric'});
                  const tempMax = isDaily ? item.day.maxtemp_c : item.temp_c;
                  const tempMin = isDaily ? item.day.mintemp_c : null;
                  const icon = isDaily ? item.day.condition.icon : item.condition.icon;

                  return (
                    <div key={i} className="snap-start min-w-[100px] bg-white/5 p-3 rounded-2xl border border-white/5 flex flex-col items-center gap-2 hover:bg-white/10 transition">
                        <p className="text-xs opacity-60 font-medium">{dateLabel}</p>
                        <img src={icon} className="w-10 h-10" />
                        <div className="flex gap-2 text-sm">
                          <span className="font-bold">{getTemp(tempMax)}°</span>
                          {tempMin !== null && <span className="opacity-50">{getTemp(tempMin)}°</span>}
                        </div>
                    </div>
                  )
              })}
          </div>
        </motion.div>

        {/* 3. Highlights */}
        <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
           <HighlightCard title="Air Quality" icon={<Wind className="w-4 h-4" />} value={aqi || "-"} status={aqiStatus.text} statusColor={aqiStatus.color} />
           <HighlightCard title="UV Index" icon={<Sun className="w-4 h-4" />} value={current.uv} status={current.uv > 5 ? "High" : "Low"} statusColor={current.uv > 5 ? "text-red-400" : "text-green-400"} />
           <div className="bg-white/5 p-4 rounded-3xl border border-white/5 flex flex-col justify-between h-32 hover:bg-white/10 transition">
              <div className="flex justify-between opacity-60"><span className="text-xs font-bold uppercase">Sun & Moon</span><Moon className="w-4 h-4" /></div>
              <div className="text-sm space-y-1"><div className="flex justify-between"><span className="opacity-70">Sunrise</span><span className="font-bold">{astro.sunrise}</span></div><div className="flex justify-between"><span className="opacity-70">Sunset</span><span className="font-bold">{astro.sunset}</span></div></div>
           </div>
        </motion.div>

        {/* 4. Graph */}
        <motion.div variants={item} className="w-full h-[300px] min-h-[300px] shrink-0 bg-white/5 rounded-3xl border border-white/5 p-4 relative overflow-hidden mb-10 lg:mb-0">
             <h3 className="text-xs font-bold uppercase opacity-60 mb-4 absolute top-4 left-6 z-10">Temperature Trend</h3>
             <div className="w-full h-full mt-2"><WeatherGraph data={data} /></div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const DetailCard = ({ icon, label, value }) => (
  <div className="bg-white/5 p-3 rounded-2xl border border-white/5 flex items-center gap-3 hover:bg-white/10 transition">
    <div className="bg-white/10 p-2 rounded-full">{icon}</div>
    <div><p className="text-[10px] opacity-60 font-bold uppercase tracking-wider">{label}</p><p className="text-lg font-bold">{value}</p></div>
  </div>
);

const HighlightCard = ({ title, icon, value, status, statusColor }) => (
  <div className="bg-white/5 p-4 rounded-3xl border border-white/5 flex flex-col justify-between h-32 hover:bg-white/10 transition">
     <div className="flex justify-between opacity-60"><span className="text-xs font-bold uppercase">{title}</span>{icon}</div>
     <div><span className="text-2xl font-bold block">{value}</span><span className={`text-xs font-bold uppercase ${statusColor.includes('bg') ? `text-white px-2 py-1 rounded-md ${statusColor}` : statusColor} mt-1 inline-block`}>{status}</span></div>
  </div>
);

export default Dashboard;