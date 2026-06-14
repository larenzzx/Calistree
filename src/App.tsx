import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import AssessmentWizard from './components/AssessmentWizard';
import SkillTree from './components/SkillTree';
import WorkoutSession from './components/WorkoutSession';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans antialiased selection:bg-emerald-500/30 selection:text-emerald-300">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Routes>
            <Route path="/" element={<AssessmentWizard />} />
            <Route path="/tree" element={<SkillTree />} />
            <Route path="/workout" element={<WorkoutSession />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
