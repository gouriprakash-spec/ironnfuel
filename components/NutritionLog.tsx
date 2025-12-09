import React from 'react';
import { ProteinLog, UserSettings } from '../types';
import { Utensils, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface NutritionLogProps {
  logs: ProteinLog[];
  settings: UserSettings;
  updateLog: (log: ProteinLog) => void;
  updateSettings: (settings: UserSettings) => void;
}

const NutritionLog: React.FC<NutritionLogProps> = ({ logs, settings, updateLog, updateSettings }) => {
  // We'll show a week view or just a single day selector. Let's do a single day focus with nav.
  const [selectedDate, setSelectedDate] = React.useState(new Date().toISOString().split('T')[0]);

  const currentLog = logs.find(l => l.date === selectedDate) || { date: selectedDate, amount: 0 };
  
  const handleDateChange = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const setAmount = (amount: number) => {
    updateLog({ date: selectedDate, amount });
  };

  const progressPercentage = Math.min((currentLog.amount / settings.dailyProteinGoal) * 100, 100);

  return (
    <div className="max-w-2xl mx-auto space-y-6 md:space-y-8 animate-fade-in pb-8">
      
      {/* Settings Header */}
      <div className="flex justify-between items-end border-b border-gray-700 pb-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
            <Utensils className="text-secondary w-6 h-6" />
            Protein Tracker
          </h2>
          <p className="text-gray-400 text-xs md:text-sm">Fuel your recovery.</p>
        </div>
        <div className="text-right">
          <label className="text-xs text-gray-500 block mb-1">Daily Goal</label>
          <div className="flex items-center gap-1">
            <input 
              type="number" 
              value={settings.dailyProteinGoal}
              onChange={(e) => updateSettings({...settings, dailyProteinGoal: Number(e.target.value)})}
              className="w-16 md:w-20 bg-gray-800 border-b border-gray-600 text-white text-right font-mono focus:border-secondary outline-none text-base md:text-lg"
            />
            <span className="text-gray-400">g</span>
          </div>
        </div>
      </div>

      {/* Date Navigation */}
      <div className="flex items-center justify-between bg-card p-3 md:p-4 rounded-xl border border-gray-700">
        <button 
          onClick={() => handleDateChange(-1)} 
          className="p-3 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white active:bg-gray-600 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center">
          <h3 className="text-lg md:text-xl font-bold text-white">
            {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </h3>
          <p className="text-sm text-gray-500">
            {selectedDate === new Date().toISOString().split('T')[0] ? 'Today' : ''}
          </p>
        </div>
        <button 
          onClick={() => handleDateChange(1)} 
          className="p-3 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white active:bg-gray-600 transition-colors"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Main Input Circle */}
      <div className="flex flex-col items-center justify-center py-4 md:py-8">
        <div className="relative w-56 h-56 md:w-64 md:h-64">
           {/* SVG Circle Progress */}
           <svg className="w-full h-full transform -rotate-90">
             <circle
               cx="50%"
               cy="50%"
               r="46%"
               stroke="#1f2937"
               strokeWidth="12"
               fill="none"
             />
             <circle
               cx="50%"
               cy="50%"
               r="46%"
               stroke="#3b82f6"
               strokeWidth="12"
               fill="none"
               strokeDasharray={2 * Math.PI * (0.46 * 256)} // Approximation for dasharray
               strokeDashoffset={0} // We use css styled pathLength usually, but simpler calculation here
               pathLength="100"
               className="transition-all duration-500 ease-out"
               strokeLinecap="round"
               style={{
                 strokeDasharray: 100,
                 strokeDashoffset: 100 - progressPercentage
               }}
             />
           </svg>
           
           <div className="absolute inset-0 flex flex-col items-center justify-center">
             <input
               type="number"
               value={currentLog.amount || ''}
               placeholder="0"
               onChange={(e) => setAmount(Number(e.target.value))}
               className="w-32 bg-transparent text-4xl md:text-5xl font-bold text-white text-center outline-none"
             />
             <span className="text-gray-400 mt-1">grams</span>
             <span className="text-xs text-gray-500 mt-2">Target: {settings.dailyProteinGoal}g</span>
           </div>
        </div>

        {/* Quick Add Buttons */}
        <div className="flex flex-wrap justify-center gap-3 mt-8 w-full">
          {[20, 30, 40].map(val => (
            <button
              key={val}
              onClick={() => setAmount(currentLog.amount + val)}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-secondary border border-gray-700 rounded-full font-medium transition-colors active:scale-95 flex-grow sm:flex-grow-0 text-center"
            >
              +{val}g
            </button>
          ))}
        </div>
      </div>

      {progressPercentage >= 100 && (
        <div className="bg-green-500/10 border border-green-500/50 p-4 rounded-lg flex items-center justify-center gap-2 text-green-400 animate-bounce text-sm md:text-base">
          <Check className="w-5 h-5" />
          <span>Goal Reached! Great job fueling up.</span>
        </div>
      )}
    </div>
  );
};

export default NutritionLog;