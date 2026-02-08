import React from 'react';
import { AreaChart, Area, Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid } from 'recharts';

const WeatherGraph = ({ data }) => {
  // Safety check: ensure data exists
  if (!data?.forecast?.forecastday?.[0]?.hour) {
    return <div className="flex h-full items-center justify-center text-white/50 text-sm">Loading Graph...</div>;
  }

  // Extract the hourly forecast (24 hours)
  // We take every 3rd hour to make the graph cleaner
  const hourlyData = data.forecast.forecastday[0].hour.map((hour) => ({
    time: new Date(hour.time).toLocaleTimeString([], { hour: 'numeric', hour12: true }),
    temp_c: hour.temp_c,
  })).filter((_, index) => index % 3 === 0); 

  return (
    <div className="w-full h-full min-h-[200px]"> {/* Force minimum height */}
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#fbbf24" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#fbbf24" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis 
            dataKey="time" 
            stroke="rgba(255,255,255,0.4)" 
            tick={{ fontSize: 10 }} 
            tickLine={false}
            axisLine={false}
            interval={0} // Show all ticks
          />
          <YAxis 
            stroke="transparent" // Hide Y axis line but keep scale
            domain={['dataMin - 2', 'dataMax + 2']} // Dynamic scaling so the line looks curvy
          />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '10px', color: '#fff' }}
            itemStyle={{ color: '#fbbf24' }}
            cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 2 }}
          />
          <Area 
            type="monotone" 
            dataKey="temp_c" 
            stroke="#fbbf24" 
            strokeWidth={3} 
            fill="url(#tempGradient)" 
            animationDuration={1500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeatherGraph;