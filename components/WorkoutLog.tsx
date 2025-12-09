import React, { useState } from 'react';
import { Exercise } from '../types';
import { Plus, Trash2, Dumbbell, Star, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

interface WorkoutLogProps {
  exercises: Exercise[];
  addExercise: (ex: Exercise) => void;
  deleteExercise: (id: string) => void;
}

const WorkoutLog: React.FC<WorkoutLogProps> = ({ exercises, addExercise, deleteExercise }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const [newExercise, setNewExercise] = useState<Partial<Exercise>>({
    name: '',
    sets: 3,
    reps: 10,
    weight: 135,
    quality: 3,
  });

  const handleDateChange = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExercise.name) return;

    const exercise: Exercise = {
      id: crypto.randomUUID(),
      date: selectedDate, // Use the currently selected date context
      name: newExercise.name,
      sets: Number(newExercise.sets),
      reps: Number(newExercise.reps),
      weight: Number(newExercise.weight),
      quality: Number(newExercise.quality),
      notes: newExercise.notes || '',
    };

    addExercise(exercise);
    // Reset meaningful fields but keep settings
    setNewExercise(prev => ({ ...prev, name: '', notes: '' }));
  };

  // Filter exercises for the selected date
  const dayExercises = exercises.filter(e => e.date === selectedDate);
  const totalVolume = dayExercises.reduce((acc, ex) => acc + (ex.sets * ex.reps * ex.weight), 0);

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      
      {/* Date Navigation Header */}
      <div className="flex items-center justify-between bg-card p-3 md:p-4 rounded-xl border border-gray-700 shadow-lg">
        <button 
          onClick={() => handleDateChange(-1)} 
          className="p-3 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors active:bg-gray-600"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
             <Calendar className="w-4 h-4 text-primary" />
             <h2 className="text-lg md:text-xl font-bold text-white">
                {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
             </h2>
          </div>
          <p className="text-sm text-gray-500">
            {selectedDate === new Date().toISOString().split('T')[0] ? 'Today' : 'Workout Log'}
          </p>
        </div>
        <button 
          onClick={() => handleDateChange(1)} 
          className="p-3 hover:bg-gray-700 rounded-full text-gray-400 hover:text-white transition-colors active:bg-gray-600"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Form */}
        <div className="lg:col-span-1">
          <div className="bg-card p-5 md:p-6 rounded-xl border border-gray-700 shadow-lg lg:sticky lg:top-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="bg-primary/20 p-2 rounded-lg">
                <Dumbbell className="text-primary w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white">Add Exercise</h3>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Exercise Name</label>
                <input 
                  type="text" 
                  placeholder="e.g. Barbell Squat"
                  value={newExercise.name}
                  onChange={e => setNewExercise({...newExercise, name: e.target.value})}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Sets</label>
                  <input 
                    type="number" 
                    value={newExercise.sets}
                    onChange={e => setNewExercise({...newExercise, sets: Number(e.target.value)})}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white text-center focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Reps</label>
                  <input 
                    type="number" 
                    value={newExercise.reps}
                    onChange={e => setNewExercise({...newExercise, reps: Number(e.target.value)})}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white text-center focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Lbs</label>
                  <input 
                    type="number" 
                    value={newExercise.weight}
                    onChange={e => setNewExercise({...newExercise, weight: Number(e.target.value)})}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg p-3 text-white text-center focus:ring-2 focus:ring-primary outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Quality (1-5)</label>
                <div className="flex justify-between bg-gray-900 p-2 rounded-lg border border-gray-700">
                  {[1, 2, 3, 4, 5].map((stars) => (
                    <button
                      key={stars}
                      type="button"
                      onClick={() => setNewExercise({...newExercise, quality: stars})}
                      className={`p-2 sm:p-3 rounded-md transition-colors flex-1 flex justify-center ${
                        (newExercise.quality || 0) >= stars ? 'text-yellow-400' : 'text-gray-600'
                      }`}
                    >
                      <Star className="w-6 h-6 sm:w-7 sm:h-7 fill-current" />
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                className="w-full bg-primary hover:bg-emerald-600 text-white font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-all mt-4 active:scale-95"
              >
                <Plus className="w-5 h-5" />
                Log Set
              </button>
            </form>
          </div>
        </div>

        {/* Day's List */}
        <div className="lg:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <h3 className="text-xl font-bold text-white">Daily Summary</h3>
                <span className="text-sm font-mono text-gray-400 bg-gray-800 px-3 py-1 rounded-full border border-gray-700 self-start sm:self-auto">
                    Total Volume: <span className="text-white">{totalVolume.toLocaleString()}</span> lbs
                </span>
            </div>
          
          {dayExercises.length === 0 ? (
            <div className="bg-card/50 border border-gray-700 border-dashed rounded-xl p-12 text-center flex flex-col items-center justify-center text-gray-500 min-h-[300px]">
              <Dumbbell className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-lg font-medium">Rest Day?</p>
              <p className="text-sm">No exercises logged for {new Date(selectedDate).toLocaleDateString()}.</p>
            </div>
          ) : (
            <div className="space-y-3">
                {dayExercises.map((ex) => (
                <div key={ex.id} className="bg-card p-4 rounded-xl border border-gray-700 hover:border-gray-500 transition-colors flex justify-between items-center group animate-fade-in relative">
                    <div className="flex-1 pr-10">
                      <div className="flex items-center gap-3">
                          <h3 className="font-semibold text-white text-lg truncate">{ex.name}</h3>
                      </div>
                      <div className="flex flex-wrap gap-2 mt-2 text-sm text-gray-300">
                          <span className="bg-gray-800 px-2 py-1 rounded text-gray-400 font-mono text-xs">
                              <span className="text-white font-bold">{ex.sets}</span> sets
                          </span>
                          <span className="bg-gray-800 px-2 py-1 rounded text-gray-400 font-mono text-xs">
                              <span className="text-white font-bold">{ex.reps}</span> reps
                          </span>
                          <span className="bg-gray-800 px-2 py-1 rounded text-gray-400 font-mono text-xs">
                              <span className="text-white font-bold">{ex.weight}</span> lbs
                          </span>
                          <span className="flex items-center text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded border border-yellow-500/20 text-xs">
                              {ex.quality}<Star className="w-3 h-3 ml-1 fill-current" />
                          </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteExercise(ex.id)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 md:static md:translate-y-0 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 p-3 text-red-400 hover:bg-red-400/10 rounded-full transition-all"
                      title="Delete Exercise"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkoutLog;