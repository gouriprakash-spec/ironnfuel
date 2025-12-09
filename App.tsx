
import React, { useState, useEffect } from 'react';
import { AppView, Exercise, ProteinLog, UserSettings, WeightLog } from './types';
import Dashboard from './components/Dashboard';
import WorkoutLog from './components/WorkoutLog';
import NutritionLog from './components/NutritionLog';
import AICoach from './components/AICoach';
import WeightCheckInModal from './components/WeightCheckInModal';
import { LayoutDashboard, Dumbbell, Utensils, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('dashboard');
  
  // -- State Initialization with LocalStorage --
  
  const [exercises, setExercises] = useState<Exercise[]>(() => {
    const saved = localStorage.getItem('iron_fuel_exercises');
    return saved ? JSON.parse(saved) : [];
  });

  const [proteinLogs, setProteinLogs] = useState<ProteinLog[]>(() => {
    const saved = localStorage.getItem('iron_fuel_protein');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('iron_fuel_settings');
    return saved ? JSON.parse(saved) : { dailyProteinGoal: 100, userName: 'Athlete' };
  });

  const [weightLogs, setWeightLogs] = useState<WeightLog[]>(() => {
    const saved = localStorage.getItem('iron_fuel_weight');
    return saved ? JSON.parse(saved) : [];
  });

  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [isMonthlyCheckIn, setIsMonthlyCheckIn] = useState(false);

  // -- Persistence Effects --

  useEffect(() => {
    localStorage.setItem('iron_fuel_exercises', JSON.stringify(exercises));
  }, [exercises]);

  useEffect(() => {
    localStorage.setItem('iron_fuel_protein', JSON.stringify(proteinLogs));
  }, [proteinLogs]);

  useEffect(() => {
    localStorage.setItem('iron_fuel_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('iron_fuel_weight', JSON.stringify(weightLogs));
  }, [weightLogs]);

  // -- Monthly Weight Check-in Logic --
  useEffect(() => {
    const today = new Date();
    // Check if it's the 1st day of the month
    if (today.getDate() === 1) {
      const todayStr = today.toISOString().split('T')[0];
      // Check if we already logged weight today
      const hasLogToday = weightLogs.some(log => log.date === todayStr);
      
      if (!hasLogToday) {
        setIsMonthlyCheckIn(true);
        setIsWeightModalOpen(true);
      }
    }
  }, [weightLogs]);

  // -- Handlers --

  const addExercise = (ex: Exercise) => {
    setExercises(prev => [...prev, ex]);
  };

  const deleteExercise = (id: string) => {
    setExercises(prev => prev.filter(e => e.id !== id));
  };

  const updateProteinLog = (log: ProteinLog) => {
    setProteinLogs(prev => {
      // Remove existing log for that date if exists
      const filtered = prev.filter(p => p.date !== log.date);
      return [...filtered, log];
    });
  };

  const handleWeightSave = (weightKg: number, bodyFat?: number, muscleMass?: number) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const newLog: WeightLog = { 
        date: todayStr, 
        weight: weightKg,
        bodyFatPercentage: bodyFat,
        muscleMass: muscleMass
    };
    
    setWeightLogs(prev => {
        // Remove existing log for today to prevent dupes if updating multiple times
        const filtered = prev.filter(log => log.date !== todayStr);
        return [...filtered, newLog];
    });
    
    // Update settings with new goal (1.5 * kg)
    const newGoal = Math.round(weightKg * 1.5);
    setSettings(prev => ({
      ...prev,
      dailyProteinGoal: newGoal,
      currentWeight: weightKg,
      currentBodyFat: bodyFat,
      currentMuscleMass: muscleMass
    }));
    
    setIsWeightModalOpen(false);
    setIsMonthlyCheckIn(false);
  };

  const handleOpenWeightModal = () => {
      setIsMonthlyCheckIn(false);
      setIsWeightModalOpen(true);
  }

  // -- Render Helpers --

  const renderView = () => {
    switch (view) {
      case 'dashboard':
        return <Dashboard 
                  exercises={exercises} 
                  proteinLogs={proteinLogs} 
                  weightLogs={weightLogs}
                  settings={settings} 
                  onOpenWeightModal={handleOpenWeightModal}
                />;
      case 'workouts':
        return <WorkoutLog exercises={exercises} addExercise={addExercise} deleteExercise={deleteExercise} />;
      case 'nutrition':
        return <NutritionLog logs={proteinLogs} settings={settings} updateLog={updateProteinLog} updateSettings={setSettings} />;
      case 'coach':
        return <AICoach 
                  exercises={exercises} 
                  proteinLogs={proteinLogs} 
                  weightLogs={weightLogs}
                  settings={settings} 
                />;
      default:
        return <Dashboard 
                  exercises={exercises} 
                  proteinLogs={proteinLogs} 
                  weightLogs={weightLogs}
                  settings={settings}
                  onOpenWeightModal={handleOpenWeightModal}
                />;
    }
  };

  const NavButton = ({ target, icon: Icon, label }: { target: AppView, icon: any, label: string }) => (
    <button
      onClick={() => setView(target)}
      className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all w-20 ${
        view === target 
          ? 'text-white bg-gray-700 shadow-inner' 
          : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'
      }`}
    >
      <Icon className={`w-6 h-6 mb-1 ${view === target ? 'text-primary' : ''}`} />
      <span className="text-[10px] font-medium uppercase tracking-wide">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen bg-dark text-text pb-24 md:pb-0 md:pl-24">
      {/* Desktop Sidebar / Mobile Bottom Bar */}
      <nav className="fixed md:left-0 md:top-0 md:h-full md:w-24 w-full bottom-0 h-20 bg-card border-t md:border-t-0 md:border-r border-gray-700 z-50 flex md:flex-col items-center justify-around md:justify-center md:gap-8 shadow-2xl">
        <div className="hidden md:block absolute top-8 mb-8">
           <div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-600 rounded-xl flex items-center justify-center font-bold text-xl text-white">
             IF
           </div>
        </div>
        
        <NavButton target="dashboard" icon={LayoutDashboard} label="Dash" />
        <NavButton target="workouts" icon={Dumbbell} label="Lift" />
        <NavButton target="nutrition" icon={Utensils} label="Food" />
        <NavButton target="coach" icon={Sparkles} label="Coach" />
      </nav>

      {/* Main Content Area */}
      <main className="p-4 md:p-8 max-w-7xl mx-auto">
        {renderView()}
      </main>

      {/* Monthly Check-in / Body Metrics Modal */}
      <WeightCheckInModal 
        isOpen={isWeightModalOpen} 
        onSave={handleWeightSave}
        onClose={() => setIsWeightModalOpen(false)}
        isMonthlyCheckIn={isMonthlyCheckIn}
      />
    </div>
  );
};

export default App;
