
import React, { useState, useEffect } from 'react';
import { Scale, Save, X, Activity, Percent } from 'lucide-react';

interface WeightCheckInModalProps {
  isOpen: boolean;
  onSave: (weight: number, bodyFat?: number, muscleMass?: number) => void;
  onClose: () => void;
  isMonthlyCheckIn?: boolean;
}

const WeightCheckInModal: React.FC<WeightCheckInModalProps> = ({ isOpen, onSave, onClose, isMonthlyCheckIn = false }) => {
  const [weight, setWeight] = useState<string>('');
  const [bodyFat, setBodyFat] = useState<string>('');
  const [muscleMass, setMuscleMass] = useState<string>('');

  // Reset fields when opening
  useEffect(() => {
    if (isOpen) {
      setWeight('');
      setBodyFat('');
      setMuscleMass('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (weight) {
      onSave(
        parseFloat(weight), 
        bodyFat ? parseFloat(bodyFat) : undefined, 
        muscleMass ? parseFloat(muscleMass) : undefined
      );
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
      <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 max-w-md w-full shadow-2xl relative mx-4 my-8">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors p-2"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="flex items-center gap-3 mb-4 mt-2">
          <div className="bg-blue-500/20 p-3 rounded-full">
            <Scale className="w-6 h-6 text-blue-400" />
          </div>
          <h2 className="text-xl font-bold text-white">
            {isMonthlyCheckIn ? 'Monthly Check-in' : 'Update Body Metrics'}
          </h2>
        </div>
        
        <p className="text-gray-300 mb-6 text-sm md:text-base">
          {isMonthlyCheckIn 
            ? "It's the 1st of the month! Please record your stats to recalibrate your goals."
            : "Track your progress. Enter your latest measurements below."}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">Weight (kg) <span className="text-red-400">*</span></label>
            <div className="relative">
                <input 
                type="number" 
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="e.g. 75.5"
                className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 pl-10 text-white focus:ring-2 focus:ring-blue-500 outline-none text-lg"
                autoFocus
                required
                />
                <Scale className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            </div>
            {weight && (
                <p className="text-xs text-gray-500 mt-2">
                New Protein Goal (1.5x): <span className="text-blue-400 font-bold">{Math.round(parseFloat(weight) * 1.5)}g</span> / day
                </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Body Fat %</label>
                <div className="relative">
                    <input 
                    type="number" 
                    step="0.1"
                    value={bodyFat}
                    onChange={(e) => setBodyFat(e.target.value)}
                    placeholder="e.g. 15"
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 pl-10 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Muscle Mass (lbs)</label>
                <div className="relative">
                    <input 
                    type="number" 
                    step="0.1"
                    value={muscleMass}
                    onChange={(e) => setMuscleMass(e.target.value)}
                    placeholder="e.g. 130"
                    className="w-full bg-gray-900 border border-gray-600 rounded-lg p-3 pl-10 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <Activity className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3.5 rounded-lg flex items-center justify-center gap-2 transition-colors active:scale-95 mt-2"
          >
            <Save className="w-5 h-5" />
            Save Metrics
          </button>
        </form>
      </div>
    </div>
  );
};

export default WeightCheckInModal;
