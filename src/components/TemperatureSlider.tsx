import React from 'react';

interface TemperatureSliderProps {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  isCompliant: boolean;
  disabled?: boolean;
}

export function TemperatureSlider({
  value,
  min,
  max,
  onChange,
  isCompliant,
  disabled = false
}: TemperatureSliderProps) {
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseFloat(e.target.value);
    onChange(newValue);
  };

  // Calculate the position percentage for the thumb
  const position = ((value - min) / (max - min)) * 100;
  
  // Determine the color based on compliance
  const getThumbColor = () => {
    if (disabled) return '#9ca3af'; // gray
    return isCompliant ? '#16a34a' : '#ef4444'; // green or red
  };

  const getTrackColor = () => {
    if (disabled) return '#e5e7eb'; // light gray
    // Create a gradient that shows safe zones
    const midPoint = (min + max) / 2;
    if (value <= midPoint) {
      return 'linear-gradient(to right, #ef4444 0%, #f59e0b 70%, #16a34a 100%)';
    } else {
      return 'linear-gradient(to right, #ef4444 0%, #f59e0b 30%, #16a34a 100%)';
    }
  };

  return (
    <div className="relative w-full">
      {/* Custom styled range input */}
      <input
        type="range"
        min={min}
        max={max}
        step="0.1"
        value={value}
        onChange={handleChange}
        disabled={disabled}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer temperature-slider"
        style={{
          background: getTrackColor(),
          '--thumb-color': getThumbColor()
        } as React.CSSProperties & { '--thumb-color': string }}
      />
      
      {/* Temperature markers */}
      <div className="flex justify-between mt-2 px-1">
        <span className="text-xs text-muted-foreground font-medium">{min}°C</span>
        <span className="text-xs text-muted-foreground font-medium">{max}°C</span>
      </div>
      
      {/* Current value indicator */}
      <div 
        className="absolute top-[-28px] transform -translate-x-1/2 transition-all duration-200"
        style={{ left: `${position}%` }}
      >
        <div className={`
          px-2 py-1 rounded text-xs font-bold text-white shadow-md
          ${isCompliant ? 'bg-green-600' : 'bg-red-600'}
          ${disabled ? 'bg-gray-400' : ''}
        `}>
          {value.toFixed(1)}°C
        </div>
        {/* Arrow pointing down */}
        <div 
          className={`
            absolute left-1/2 transform -translate-x-1/2 w-0 h-0 
            border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent
            ${isCompliant ? 'border-t-green-600' : 'border-t-red-600'}
            ${disabled ? 'border-t-gray-400' : ''}
          `}
        />
      </div>
      
      {/* Safe zone indicator */}
      <div className="mt-4 text-center">
        <div className={`
          inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
          ${isCompliant ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}
          ${disabled ? 'bg-gray-100 text-gray-600' : ''}
        `}>
          {isCompliant ? '✓ Safe Temperature' : '⚠ Temperature Out of Range'}
        </div>
      </div>
    </div>
  );
}