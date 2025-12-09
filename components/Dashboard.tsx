
import React, { useMemo } from 'react';
import { Exercise, ProteinLog, UserSettings, WeightLog } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, ComposedChart
} from 'recharts';
import { Activity, Battery, TrendingUp, Scale } from 'lucide-react';

interface DashboardProps {
  exercises: Exercise[];
  proteinLogs: ProteinLog[];
  weightLogs: WeightLog[];
  settings: UserSettings;
  onOpenWeightModal: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ exercises, proteinLogs, weightLogs, settings, onOpenWeightModal }) => {

  const weeklyData = useMemo(() => {
    const days = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });

      // Calculate protein
      const pLog = proteinLogs.find(p => p.date === dateStr);
      const protein = pLog ? pLog.amount : 0;

      // Calculate workout stats
      const daysExercises = exercises.filter(e => e.date === dateStr);
      const volume = daysExercises.reduce((acc, ex) => acc + (ex.weight * ex.sets * ex.reps), 0);
      const totalQuality = daysExercises.reduce((acc, ex) => acc + ex.quality, 0);
      const avgQuality = daysExercises.length > 0 ? totalQuality / daysExercises.length : 0;

      days.push({
        date: dateStr,
        dayName,
        protein,
        workoutVolume: volume,
        avgQuality: Number(avgQuality.toFixed(1)),
        goal: settings.dailyProteinGoal
      });
    }
    return days;
  }, [exercises, proteinLogs, settings]);

  const bodyCompData = useMemo(() => {
      // Sort logs by date
      return [...weightLogs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
          .slice(-10); // Show last 10 entries
  }, [weightLogs]);

  const totalVolume = weeklyData.reduce((acc, curr) => acc + curr.workoutVolume, 0);
  const avgWeeklyProtein = weeklyData.reduce((acc, curr) => acc + curr.protein, 0) / 7;
  const daysHitGoal = weeklyData.filter(d => d.protein >= settings.dailyProteinGoal).length;

  return (
    <div className="space-y-6 animate-fade-in pb-4">
      <header className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-2xl md:text-3xl font-bold text-white">Weekly Overview</h2>
            <p className="text-sm md:text-base text-gray-400">Track your consistency and intensity.</p>
        </div>
        <button 
            onClick={onOpenWeightModal}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-blue-400 border border-gray-700 px-4 py-2 rounded-lg transition-colors active:scale-95 text-sm font-medium"
        >
            <Scale className="w-4 h-4" />
            Update Body Metrics
        </button>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-card p-4 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Weekly Volume</h3>
            <Activity className="text-primary w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-white">{totalVolume.toLocaleString()} <span className="text-sm font-normal text-gray-500">lbs</span></p>
        </div>

        <div className="bg-card p-4 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Avg. Protein</h3>
            <Battery className="text-secondary w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-white">{Math.round(avgWeeklyProtein)}g <span className="text-sm font-normal text-gray-500">/ day</span></p>
        </div>

        <div className="bg-card p-4 rounded-xl border border-gray-700 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-gray-400 text-sm font-medium">Goal Streak</h3>
            <TrendingUp className="text-yellow-500 w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-white">{daysHitGoal} <span className="text-sm font-normal text-gray-500">/ 7 days</span></p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Combined Volume & Quality */}
        <div className="bg-card p-4 md:p-6 rounded-xl border border-gray-700 shadow-lg h-[300px] md:h-[400px]">
          <h3 className="text-lg font-semibold text-white mb-4">Training Load & Quality</h3>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={weeklyData} margin={{ top: 20, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="dayName" stroke="#9ca3af" tick={{fontSize: 12}} />
              <YAxis yAxisId="left" stroke="#10b981" tick={{fontSize: 12}} />
              <YAxis yAxisId="right" stroke="#f59e0b" orientation="right" domain={[0, 5]} tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                itemStyle={{ color: '#f3f4f6' }}
              />
              <Legend wrapperStyle={{fontSize: '12px'}} />
              <Bar yAxisId="left" dataKey="workoutVolume" name="Volume (lbs)" fill="#10b981" barSize={20} radius={[4, 4, 0, 0]} />
              <Line yAxisId="right" type="monotone" dataKey="avgQuality" name="Quality" stroke="#f59e0b" strokeWidth={3} dot={{r: 4}} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Protein Adherence */}
        <div className="bg-card p-4 md:p-6 rounded-xl border border-gray-700 shadow-lg h-[300px] md:h-[400px]">
          <h3 className="text-lg font-semibold text-white mb-4">Nutrition Consistency</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 20, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="dayName" stroke="#9ca3af" tick={{fontSize: 12}} />
              <YAxis stroke="#3b82f6" tick={{fontSize: 12}} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                cursor={{fill: '#374151', opacity: 0.4}}
              />
              <Legend wrapperStyle={{fontSize: '12px'}} />
              <Bar dataKey="protein" name="Protein (g)" fill="#3b82f6" radius={[4, 4, 0, 0]}>
                {
                  weeklyData.map((entry, index) => (
                    <cell key={`cell-${index}`} fill={entry.protein >= entry.goal ? '#3b82f6' : '#ef4444'} />
                  ))
                }
              </Bar>
              <Line type="monotone" dataKey="goal" stroke="#9ca3af" strokeDasharray="5 5" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Body Composition History */}
        {bodyCompData.length > 0 && (
             <div className="lg:col-span-2 bg-card p-4 md:p-6 rounded-xl border border-gray-700 shadow-lg h-[300px] md:h-[400px]">
             <h3 className="text-lg font-semibold text-white mb-4">Body Composition History</h3>
             <ResponsiveContainer width="100%" height="100%">
               <ComposedChart data={bodyCompData} margin={{ top: 20, right: 0, bottom: 0, left: -20 }}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                 <XAxis dataKey="date" stroke="#9ca3af" tick={{fontSize: 12}} />
                 <YAxis yAxisId="left" stroke="#3b82f6" label={{ value: 'Mass (kg/lbs)', angle: -90, position: 'insideLeft', fill: '#3b82f6' }} />
                 <YAxis yAxisId="right" orientation="right" stroke="#ef4444" label={{ value: 'Body Fat %', angle: 90, position: 'insideRight', fill: '#ef4444' }} />
                 <Tooltip 
                   contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#f3f4f6' }}
                 />
                 <Legend wrapperStyle={{fontSize: '12px'}} />
                 <Line yAxisId="left" type="monotone" dataKey="weight" name="Weight (kg)" stroke="#3b82f6" strokeWidth={3} dot={{r: 4}} />
                 <Line yAxisId="left" type="monotone" dataKey="muscleMass" name="Muscle Mass (lbs)" stroke="#10b981" strokeWidth={3} dot={{r: 4}} />
                 <Line yAxisId="right" type="monotone" dataKey="bodyFatPercentage" name="Body Fat %" stroke="#ef4444" strokeWidth={2} dot={{r: 3}} />
               </ComposedChart>
             </ResponsiveContainer>
           </div>
        )}

      </div>
    </div>
  );
};

export default Dashboard;
