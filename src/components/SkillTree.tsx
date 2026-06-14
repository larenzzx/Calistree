import { useState, Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { exercises } from '../lib/exercises';
import type { UserProgress, MovementPattern } from '../lib/types';
import { shouldUnlock } from '../lib/progressionRules';
import ExerciseNode from './ExerciseNode';
import { 
  Award, 
  Flame, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';

export default function SkillTree() {
  const navigate = useNavigate();
  const [progress] = useLocalStorage<UserProgress>('calistree:progress', {});
  const [activePattern, setActivePattern] = useState<MovementPattern>('push');

  const patterns: { key: MovementPattern; label: string; icon: string; desc: string }[] = [
    { key: 'push', label: 'Push', icon: '💪', desc: 'Pushing away resistance (chest, shoulders, triceps)' },
    { key: 'pull', label: 'Pull', icon: '🧗', desc: 'Pulling in resistance (back, biceps, forearms)' },
    { key: 'squat', label: 'Squat', icon: '🦵', desc: 'Lower body flexion & extension (quads, glutes)' },
    { key: 'hinge', label: 'Hinge', icon: '🍑', desc: 'Posterior chain load (hamstrings, lower back, glutes)' },
    { key: 'core', label: 'Core', icon: '🛡️', desc: 'Midsection stability & control (abs, obliques)' },
  ];

  // Group exercises by pattern and sort by difficulty
  const activeExercises = exercises
    .filter((ex) => ex.movementPattern === activePattern)
    .sort((a, b) => a.difficultyLevel - b.difficultyLevel);

  // Statistics calculation
  const totalExercises = exercises.length;
  const completedExercisesList = exercises.filter((ex) => progress[ex.id]?.isCompleted);
  const completedCount = completedExercisesList.length;
  const masteryPercentage = Math.round((completedCount / totalExercises) * 100);

  // Calculate user rank title
  const getRankTitle = (pct: number) => {
    if (pct >= 80) return 'Calisthenics Master 👑';
    if (pct >= 50) return 'Elite Gymnast ⚡';
    if (pct >= 25) return 'Intermediate Athlete 🏃';
    if (pct >= 10) return 'Rising Novice 📈';
    return 'Calisthenics Apprentice 🌱';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 animate-slide-in">
      {/* Overview Stats Dashboard */}
      <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="glass-premium rounded-2xl p-5 border border-white/5 flex items-center space-x-4 hover-lift">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Level Rank</span>
            <span className="text-sm sm:text-base font-extrabold text-white">{getRankTitle(masteryPercentage)}</span>
          </div>
        </div>

        <div className="glass-premium rounded-2xl p-5 border border-white/5 flex items-center space-x-4 hover-lift">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Overall Mastery</span>
            <div className="flex items-center space-x-3 mt-1">
              <span className="text-xl font-black text-white">{masteryPercentage}%</span>
              <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-blue-400 to-emerald-400 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${masteryPercentage}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-premium rounded-2xl p-5 border border-white/5 flex items-center justify-between hover-lift">
          <div className="flex items-center space-x-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Flame className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-semibold uppercase tracking-wider">Mastered Skills</span>
              <span className="text-lg font-black text-white">{completedCount} / {totalExercises}</span>
            </div>
          </div>
          <button
            onClick={() => navigate('/workout')}
            className="flex items-center space-x-1 rounded-xl bg-gradient-to-r from-emerald-500 to-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-500/10 hover:from-emerald-400 hover:to-blue-500 transition-all duration-200"
          >
            <span>Workout</span>
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Navigation Sidebar/Tabs */}
        <div className="lg:col-span-4">
          <div className="glass-premium rounded-3xl p-4 sm:p-6 border border-white/10 shadow-lg">
            <h2 className="text-base sm:text-lg font-extrabold text-white mb-1 hidden lg:block">Movement Patterns</h2>
            <p className="text-xs text-slate-400 mb-5 hidden lg:block">Select a pathway to view your progress ladder</p>

            <div className="flex flex-row overflow-x-auto gap-2 pb-2 lg:flex-col lg:overflow-x-visible lg:pb-0 scrollbar-none">
              {patterns.map((pat) => {
                const isSelected = activePattern === pat.key;
                const patternCompleted = exercises
                  .filter((ex) => ex.movementPattern === pat.key)
                  .filter((ex) => progress[ex.id]?.isCompleted).length;
                const patternTotal = exercises.filter((ex) => ex.movementPattern === pat.key).length;
                const patternPct = Math.round((patternCompleted / patternTotal) * 100);

                return (
                  <button
                    key={pat.key}
                    onClick={() => setActivePattern(pat.key)}
                    className={`flex-1 min-w-[130px] lg:w-full flex items-center justify-between rounded-xl p-2.5 sm:p-3 transition-all border text-left shrink-0 ${
                      isSelected
                        ? 'bg-gradient-to-r from-emerald-500/15 to-blue-500/5 border-emerald-500/40 text-white shadow-inner'
                        : 'bg-slate-900/40 border-white/5 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xl sm:text-2xl">{pat.icon}</span>
                      <div>
                        <span className="text-xs sm:text-sm font-extrabold block">{pat.label}</span>
                        <span className="text-[9px] text-slate-500 line-clamp-1 hidden lg:block">{pat.desc}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="text-xs font-black block text-emerald-400">{patternPct}%</span>
                      <span className="text-[8px] text-slate-500 uppercase">{patternCompleted}/{patternTotal} done</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Skill Tree Ladder rendering */}
        <div className="lg:col-span-8 flex flex-col items-center">
          <div className="w-full glass-premium rounded-3xl p-6 sm:p-8 border border-white/10 min-h-[500px] shadow-2xl">
            <div className="mb-8 border-b border-white/5 pb-4 text-center lg:text-left">
              <h3 className="text-xl font-extrabold text-white flex items-center justify-center lg:justify-start">
                <span className="mr-2">{patterns.find(p => p.key === activePattern)?.icon}</span>
                {patterns.find(p => p.key === activePattern)?.label} Ladder
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Click on unlocked nodes (blue/green) to read form cues and log your completed workouts.
              </p>
            </div>

            {/* Tree Nodes List */}
            <div key={activePattern} className="flex flex-col items-center py-6 animate-slide-in">
              {activeExercises.map((exercise, index) => {
                const isUnlocked = shouldUnlock(exercise, progress);
                const isCompleted = progress[exercise.id]?.isCompleted ?? false;
                const nextExercise = activeExercises[index + 1];
                const nextUnlocked = nextExercise ? shouldUnlock(nextExercise, progress) : false;

                 return (
                  <Fragment key={exercise.id}>
                    {/* Node */}
                    <div className="w-full max-w-sm">
                      <ExerciseNode
                        exercise={exercise}
                        isUnlocked={isUnlocked}
                        isCompleted={isCompleted}
                      />
                    </div>

                    {/* Connector Line */}
                    {index < activeExercises.length - 1 && (
                      <div className="w-1.5 h-12 my-1 relative">
                        <div className="absolute inset-0 bg-slate-800 rounded-full"></div>
                        {isCompleted && (
                          <div 
                            className={`absolute inset-0 rounded-full transition-all duration-500 ${
                              nextUnlocked ? 'bg-gradient-to-b from-emerald-500 to-blue-500' : 'bg-emerald-500'
                            }`}
                          ></div>
                        )}
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
