import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { AssessmentResult, UserProgress } from '../lib/types';
import { generateInitialProgress } from '../lib/progressionRules';
import { triggerConfetti } from '../lib/confetti';
import { playSuccess, playTick } from '../lib/audio';
import { 
  ChevronRight, 
  ChevronLeft, 
  Dumbbell, 
  Heart, 
  Shield, 
  Zap, 
  Award,
  Play,
  RotateCcw
} from 'lucide-react';

interface AssessmentStep {
  key: keyof Omit<AssessmentResult, 'completedAt'>;
  title: string;
  patternName: string;
  description: string;
  instruction: string;
  metric: string;
  min: number;
  max: number;
  defaultValue: number;
  icon: React.ReactNode;
  gradient: string;
}

export default function AssessmentWizard() {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useLocalStorage<AssessmentResult | null>('calistree:assessment', null);
  const [, setProgress] = useLocalStorage<UserProgress>('calistree:progress', {});

  const [currentStepIndex, setCurrentStepIndex] = useState<number>(assessment ? -1 : 0); // -1 is Welcome/Results page if assessment exists
  const [formValues, setFormValues] = useState<Omit<AssessmentResult, 'completedAt'>>({
    push: assessment?.push ?? 10,
    pull: assessment?.pull ?? 5,
    squat: assessment?.squat ?? 15,
    hinge: assessment?.hinge ?? 10,
    core: assessment?.core ?? 30,
  });

  const steps: AssessmentStep[] = [
    {
      key: 'push',
      title: 'Upper Body Push Power',
      patternName: 'Push',
      description: 'Pushing strength determines your starting ability for movements like wall push-ups, knee push-ups, and full push-ups.',
      instruction: 'Perform as many full range-of-motion push-ups as you can in 60 seconds. Keep your body straight and chest touching the ground at the bottom.',
      metric: 'reps',
      min: 0,
      max: 100,
      defaultValue: 10,
      icon: <Zap className="h-8 w-8 text-rose-400" />,
      gradient: 'from-rose-500/20 to-orange-500/10'
    },
    {
      key: 'pull',
      title: 'Upper Body Pull Strength',
      patternName: 'Pull',
      description: 'Pulling strength controls your baseline for horizontal rows, dead hangs, and pull-up progressions.',
      instruction: 'If you have a pull-up bar, perform dead hangs (seconds). If you have a low bar or suspension straps, perform maximum horizontal rows.',
      metric: 'reps / secs',
      min: 0,
      max: 120,
      defaultValue: 5,
      icon: <Dumbbell className="h-8 w-8 text-blue-400" />,
      gradient: 'from-blue-500/20 to-indigo-500/10'
    },
    {
      key: 'squat',
      title: 'Lower Body Quad Strength',
      patternName: 'Squat',
      description: 'Squat strength serves as the foundation for air squats, Cossack squats, and single-leg pistol squats.',
      instruction: 'Perform maximum bodyweight air squats in 60 seconds. Ensure hips descend below knee crease and knees do not collapse inwards.',
      metric: 'reps',
      min: 0,
      max: 100,
      defaultValue: 15,
      icon: <Zap className="h-8 w-8 text-amber-400" />,
      gradient: 'from-amber-500/20 to-yellow-500/10'
    },
    {
      key: 'hinge',
      title: 'Posterior Chain Hinge Power',
      patternName: 'Hinge',
      description: 'Hinges target your hamstrings, glutes, and lower back, leading toward bridge holds and Nordic curls.',
      instruction: 'Perform maximum glute bridges (both feet flat) or single-leg Romanian deadlifts in one go with clean control.',
      metric: 'reps',
      min: 0,
      max: 100,
      defaultValue: 10,
      icon: <Heart className="h-8 w-8 text-emerald-400" />,
      gradient: 'from-emerald-500/20 to-teal-500/10'
    },
    {
      key: 'core',
      title: 'Midsection Core Endurance',
      patternName: 'Core',
      description: 'Core stability supports body alignment, hollow body holds, leg raises, and advanced L-sits.',
      instruction: 'Perform a forearm plank hold for as long as possible. Keep your elbows under shoulders, pelvis tucked, and body straight.',
      metric: 'seconds hold',
      min: 0,
      max: 300,
      defaultValue: 30,
      icon: <Shield className="h-8 w-8 text-purple-400" />,
      gradient: 'from-purple-500/20 to-fuchsia-500/10'
    }
  ];

  const handleNext = () => {
    playTick();
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      // Submit assessment
      const finalAssessment: AssessmentResult = {
        ...formValues,
        completedAt: new Date().toISOString()
      };
      setAssessment(finalAssessment);

      // Generate starting nodes in progress
      const initialProgress = generateInitialProgress(finalAssessment);
      setProgress(initialProgress);

      // Celebrate!
      playSuccess();
      triggerConfetti();

      // Redirect after celebration delay
      setTimeout(() => {
        navigate('/tree');
      }, 1500);
    }
  };

  const handlePrev = () => {
    playTick();
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    } else if (currentStepIndex === 0 && assessment) {
      setCurrentStepIndex(-1);
    }
  };

  const handleValueChange = (key: keyof Omit<AssessmentResult, 'completedAt'>, val: number) => {
    setFormValues(prev => ({
      ...prev,
      [key]: Math.max(0, val)
    }));
    playTick();
  };

  const currentStep = steps[currentStepIndex];

  // Welcome / Existing Results Page
  if (currentStepIndex === -1 && assessment) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 animate-slide-in">
        <div className="glass-premium rounded-3xl p-8 text-center border border-white/10 relative overflow-hidden shadow-2xl">
          {/* Decorative glow */}
          <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-emerald-500/10 blur-3xl"></div>
          <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl"></div>

          <div className="relative z-10">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              <Award className="h-8 w-8" />
            </div>

            <h1 className="text-3xl font-extrabold text-white mb-2 font-display">Baseline Assessment</h1>
            <p className="text-slate-400 max-w-md mx-auto mb-8 text-sm sm:text-base">
              You completed your fitness assessment on{' '}
              <span className="text-emerald-400">
                {new Date(assessment.completedAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              . Below are your placements:
            </p>

            {/* Assessment Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8 sm:grid-cols-5">
              {(['push', 'pull', 'squat', 'hinge', 'core'] as const).map((key) => (
                <div key={key} className="bg-slate-900/50 rounded-2xl p-4 border border-white/5 flex flex-col justify-between">
                  <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">{key}</span>
                  <span className="text-2xl font-bold text-white my-1">{assessment[key]}</span>
                  <span className="text-[10px] text-slate-400">
                    {key === 'core' || (key === 'pull' && assessment.pull > 25) ? 'sec' : 'reps'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/tree')}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-3 font-semibold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-teal-500 transition-all duration-200"
              >
                <Play className="mr-2 h-4 w-4 fill-white" /> View Skill Tree
              </button>
              <button
                onClick={() => {
                  setCurrentStepIndex(0);
                }}
                className="inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 px-6 py-3 font-semibold text-slate-300 hover:bg-white/10 hover:text-white transition-all duration-200"
              >
                <RotateCcw className="mr-2 h-4 w-4" /> Redo Assessment
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Active Wizard UI
  const progressPercent = ((currentStepIndex + 1) / steps.length) * 100;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 animate-slide-in">
      <div className="glass-premium rounded-3xl p-8 border border-white/10 relative overflow-hidden shadow-2xl hover:shadow-emerald-500/5 transition-all duration-300">
        {/* Step indicator and progress bar */}
        <div className="mb-6 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Step {currentStepIndex + 1} of {steps.length}
          </span>
          <span className="text-xs text-slate-400 font-medium">
            {currentStep.patternName} Assessment
          </span>
        </div>

        <div className="w-full bg-slate-800 rounded-full h-1.5 mb-8 overflow-hidden">
          <div
            className="bg-gradient-to-r from-emerald-400 to-blue-500 h-1.5 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>

        {/* Form area */}
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className={`p-3 rounded-2xl bg-gradient-to-br ${currentStep.gradient} border border-white/5`}>
              {currentStep.icon}
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">{currentStep.title}</h2>
              <p className="text-xs text-emerald-400/80 font-medium">Movement Pattern: {currentStep.patternName}</p>
            </div>
          </div>

          <div className="bg-slate-900/40 rounded-2xl p-5 border border-white/5 space-y-3">
            <p className="text-sm text-slate-300 leading-relaxed">{currentStep.description}</p>
            <div className="border-t border-white/5 pt-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">Guideline:</span>
              <p className="text-xs text-slate-400 leading-relaxed italic">{currentStep.instruction}</p>
            </div>
          </div>

          {/* Stepper Input */}
          <div className="flex flex-col items-center justify-center py-6 bg-slate-950/40 rounded-2xl border border-white/5">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Enter Score</span>
            <div className="flex items-center space-x-6">
              <button
                type="button"
                onClick={() => handleValueChange(currentStep.key, formValues[currentStep.key] - 1)}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-xl font-bold"
              >
                -
              </button>
              <div className="text-center min-w-24">
                <input
                  type="number"
                  value={formValues[currentStep.key]}
                  onChange={(e) => handleValueChange(currentStep.key, parseInt(e.target.value) || 0)}
                  className="w-full bg-transparent text-center text-4xl font-extrabold text-white border-b-2 border-white/10 focus:border-emerald-500 focus:outline-none py-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-xs font-semibold text-slate-400 block mt-1">{currentStep.metric}</span>
              </div>
              <button
                type="button"
                onClick={() => handleValueChange(currentStep.key, formValues[currentStep.key] + 1)}
                className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white transition-all text-xl font-bold"
              >
                +
              </button>
            </div>

            {/* Slider */}
            <div className="w-4/5 mt-6">
              <input
                type="range"
                min={currentStep.min}
                max={currentStep.max}
                value={formValues[currentStep.key]}
                onChange={(e) => handleValueChange(currentStep.key, parseInt(e.target.value) || 0)}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>
        </div>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/5">
          <button
            type="button"
            onClick={handlePrev}
            disabled={currentStepIndex === 0 && !assessment}
            className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-400 transition-all border border-transparent ${
              currentStepIndex === 0 && !assessment
                ? 'opacity-40 cursor-not-allowed'
                : 'hover:text-white hover:bg-white/5 hover:border-white/10'
            }`}
          >
            <ChevronLeft className="mr-1.5 h-4 w-4" /> Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-blue-500 transition-all duration-200"
          >
            {currentStepIndex === steps.length - 1 ? 'Finish' : 'Next'} <ChevronRight className="ml-1.5 h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
