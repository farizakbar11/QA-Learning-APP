/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  BookOpen, Award, Terminal, Bug, Layers, Flame, Lock, Unlock,
  ChevronRight, Send, HelpCircle, Activity, Check, Sparkles, AlertCircle, CheckCircle2, RotateCcw
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

import { CURRICULUM_MODULES, QUIZZES } from "./data/curriculumData";
import { QAProgressLevel, UserProgress, Module, Quiz, QuizQuestion } from "./types";
import ManualSimulation from "./components/simulations/ManualSimulation";
import ApiSimulation from "./components/simulations/ApiSimulation";
import AutomationSimulation from "./components/simulations/AutomationSimulation";

const ACHIEVEMENTS_LIST = [
  { id: "ach-welcome", title: "Langkah Pertama", description: "Menyelesaikan pelajaran QA pertama Anda.", icon: "📚" },
  { id: "ach-quiz-p", title: "Lulus Ujian Pemula", description: "Mendapatkan nilai >= 70% di Kuis Dasar QA.", icon: "🎓" },
  { id: "ach-bug-hunter", title: "Pemburu Bug Manual", description: "Menemukan seluruh 5 bug fungsional di simulasi manual.", icon: "🐛" },
  { id: "ach-api-master", title: "Arsitek Uji API", description: "Lolos seluruh 5 skenario assertion di simulasi API.", icon: "📡" },
  { id: "ach-auto-expert", title: "Master Otomasi", description: "Menyusun skrip Playwright dengan urutan asersi sempurna.", icon: "🤖" },
  { id: "ach-full-completion", title: "QA Master Sempurna", description: "Menyelesaikan seluruh kurikulum Pemula hingga Mahir.", icon: "🏆" }
];

const INITIAL_PROGRESS: UserProgress = {
  completedModules: [],
  completedQuizzes: {},
  achievements: [],
  simulationBugsFound: [],
  simulationApiPassed: false,
  simulationAutomationPassed: false,
  points: 0,
  lastActive: new Date().toISOString().split("T")[0],
  streakDays: 1
};

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(INITIAL_PROGRESS);
  const [activeTab, setActiveTab] = useState<"curriculum" | "quizzes" | "simulations" | "achievements" | "ai-mentor">("curriculum");
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<QAProgressLevel | "ALL">("ALL");
  
  // Learning reading viewer modal state
  const [activeLesson, setActiveLesson] = useState<Module | null>(null);

  // Quiz active runner state
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [currentQuizQuestionIdx, setCurrentQuizQuestionIdx] = useState<number>(0);
  const [selectedQuizAnswerIdx, setSelectedQuizAnswerIdx] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [showQuizExplanation, setShowQuizExplanation] = useState<boolean>(false);
  const [isQuizFinished, setIsQuizFinished] = useState<boolean>(false);
  const [reviewQuiz, setReviewQuiz] = useState<Quiz | null>(null);

  // Simulation sub-tabs
  const [activeSimTab, setActiveSimTab] = useState<"manual" | "api" | "automation">("manual");
  const [manualBugsFound, setManualBugsFound] = useState<string[]>([]);
  const [apiPassedScenarios, setApiPassedScenarios] = useState<string[]>([]);
  const [automationPassed, setAutomationPassed] = useState<boolean>(false);

  // AI Chat states
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "ai"; text: string }[]>([
    { 
      sender: "ai", 
      text: "Halo! Saya **Rian**, asisten mentor QA pribadi Anda. Silakan tanyakan konsep apa saja mengenai pengujian perangkat lunak (contoh: *BVA, Equivalence Partitioning, API Assertions, POM, CI/CD*), atau minta bimbingan langsung!" 
    }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);

  // Load progress from localStorage on startup
  useEffect(() => {
    const saved = localStorage.getItem("qa_academy_progress_v1");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setProgress(parsed);
        // Sync simulation states
        if (parsed.simulationBugsFound) setManualBugsFound(parsed.simulationBugsFound);
        if (parsed.simulationApiPassed && parsed.simulationApiPassed === true) {
          setApiPassedScenarios(["sc-get-products", "sc-post-login-valid", "sc-post-login-invalid", "sc-post-checkout-valid", "sc-post-checkout-unauth"]);
        }
        if (parsed.simulationAutomationPassed) setAutomationPassed(true);
      } catch (e) {
        console.error("Error loading saved progress:", e);
      }
    }
  }, []);

  // Save progress changes helper
  const saveProgress = (updated: UserProgress) => {
    setProgress(updated);
    localStorage.setItem("qa_academy_progress_v1", JSON.stringify(updated));
  };

  // Helper to unlock subsequent modules based on progress level
  // Beginner is unlocked. Intermediate unlocks when Beginner Quiz passed. Advanced unlocks when Intermediate Quiz passed.
  const isModuleUnlocked = (mod: Module): boolean => {
    if (mod.level === QAProgressLevel.PEMULA) return true;
    
    if (mod.level === QAProgressLevel.MENENGAH) {
      // Must pass beginner quiz with >= 70%
      const begScore = progress.completedQuizzes["quiz-pemula"] || 0;
      return begScore >= 70;
    }

    if (mod.level === QAProgressLevel.MAHIR) {
      // Must pass intermediate quiz with >= 75%
      const intScore = progress.completedQuizzes["quiz-menengah"] || 0;
      return intScore >= 75;
    }

    return false;
  };

  // Achievement unlock logic checker
  const triggerAchievementUnlock = (achId: string, currentProgress: UserProgress) => {
    const alreadyUnlocked = currentProgress.achievements.some(a => a.id === achId);
    if (alreadyUnlocked) return;

    const matchedAch = ACHIEVEMENTS_LIST.find(a => a.id === achId);
    if (!matchedAch) return;

    const newAch = {
      id: achId,
      title: matchedAch.title,
      description: matchedAch.description,
      icon: matchedAch.icon,
      unlockedAt: new Date().toLocaleDateString("id-ID")
    };

    const updated = {
      ...currentProgress,
      achievements: [...currentProgress.achievements, newAch],
      points: currentProgress.points + 100 // Reward points for achievement
    };

    saveProgress(updated);
  };

  // Complete a curriculum module lesson
  const handleCompleteModule = (mod: Module) => {
    if (progress.completedModules.includes(mod.id)) {
      setActiveLesson(null);
      return;
    }

    const updatedModules = [...progress.completedModules, mod.id];
    let newPoints = progress.points + mod.points;

    const nextProgress = {
      ...progress,
      completedModules: updatedModules,
      points: newPoints
    };

    saveProgress(nextProgress);
    setActiveLesson(null);

    // Achievements check
    triggerAchievementUnlock("ach-welcome", nextProgress);

    // Full completion check
    if (updatedModules.length === CURRICULUM_MODULES.length) {
      triggerAchievementUnlock("ach-full-completion", nextProgress);
    }
  };

  // Run/Start Quiz
  const handleStartQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setCurrentQuizQuestionIdx(0);
    setSelectedQuizAnswerIdx(null);
    setQuizScore(0);
    setShowQuizExplanation(false);
    setIsQuizFinished(false);
  };

  // Submit Quiz Question Answer
  const handleAnswerQuizQuestion = (optionIdx: number) => {
    if (selectedQuizAnswerIdx !== null) return; // Prevent double answer
    setSelectedQuizAnswerIdx(optionIdx);
    
    const question = activeQuiz!.questions[currentQuizQuestionIdx];
    if (optionIdx === question.correctAnswerIndex) {
      setQuizScore(prev => prev + 1);
    }
    setShowQuizExplanation(true);
  };

  // Next Quiz Question or finish
  const handleNextQuizQuestion = () => {
    setSelectedQuizAnswerIdx(null);
    setShowQuizExplanation(false);

    if (currentQuizQuestionIdx + 1 < activeQuiz!.questions.length) {
      setCurrentQuizQuestionIdx(prev => prev + 1);
    } else {
      // Finish Quiz
      setIsQuizFinished(true);
      const finalPercentage = Math.round((quizScore / activeQuiz!.questions.length) * 100);
      
      const prevBest = progress.completedQuizzes[activeQuiz!.id] || 0;
      const bestScore = Math.max(prevBest, finalPercentage);

      let pointsAwarded = 0;
      const isFirstPass = finalPercentage >= activeQuiz!.minScoreToPass && prevBest < activeQuiz!.minScoreToPass;
      if (isFirstPass) {
        pointsAwarded = activeQuiz!.level === QAProgressLevel.PEMULA ? 150 : activeQuiz!.level === QAProgressLevel.MENENGAH ? 250 : 350;
      }

      const nextProgress = {
        ...progress,
        completedQuizzes: {
          ...progress.completedQuizzes,
          [activeQuiz!.id]: bestScore
        },
        points: progress.points + pointsAwarded
      };

      saveProgress(nextProgress);

      // Trigger achievement unlocks based on quiz scores
      if (activeQuiz!.id === "quiz-pemula" && finalPercentage >= activeQuiz!.minScoreToPass) {
        triggerAchievementUnlock("ach-quiz-p", nextProgress);
      }
    }
  };

  // Handle successful manual simulation bug resolution
  const handleManualSimulationSuccess = (pointsBonus: number) => {
    const updated = {
      ...progress,
      simulationBugsFound: ["bug-neg-qty", "bug-empty-addr", "bug-coupon-crash", "bug-invalid-email", "bug-va-crash"],
      points: progress.points + pointsBonus
    };
    saveProgress(updated);
    triggerAchievementUnlock("ach-bug-hunter", updated);
  };

  // Handle API simulation completion
  const handleApiSimulationSuccess = (pointsBonus: number) => {
    const updated = {
      ...progress,
      simulationApiPassed: true,
      points: progress.points + pointsBonus
    };
    saveProgress(updated);
    triggerAchievementUnlock("ach-api-master", updated);
  };

  // Handle Automation simulation completion
  const handleAutomationSimulationSuccess = (pointsBonus: number) => {
    const updated = {
      ...progress,
      simulationAutomationPassed: true,
      points: progress.points + pointsBonus
    };
    saveProgress(updated);
    triggerAchievementUnlock("ach-auto-expert", updated);
  };

  // Chat input submit
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isAiLoading) return;

    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { sender: "user", text: userMsg }]);
    setChatInput("");
    setIsAiLoading(true);

    try {
      // Call server endpoint
      const res = await fetch("/api/ai-mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: userMsg,
          context: activeLesson 
            ? `Pelajaran aktif yang sedang dibaca: ${activeLesson.title} (${activeLesson.level})`
            : "Dashboard Belajar QA"
        })
      });
      const data = await res.json();
      
      setChatMessages(prev => [...prev, { sender: "ai", text: data.text || "Terjadi kesalahan koneksi server." }]);
    } catch (err) {
      console.error(err);
      setChatMessages(prev => [...prev, { 
        sender: "ai", 
        text: "Koneksi offline. Menjalankan asisten lokal: Kunci utama QA adalah presisi! Ada pertanyaan lain mengenai test case?" 
      }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleQuickAsk = (questionText: string) => {
    setChatInput(questionText);
  };

  // Clean layout variables
  const countModulesByLevel = (lvl: QAProgressLevel) => CURRICULUM_MODULES.filter(m => m.level === lvl).length;
  const countCompletedByLevel = (lvl: QAProgressLevel) => CURRICULUM_MODULES.filter(m => m.level === lvl && progress.completedModules.includes(m.id)).length;

  const currentOverallProgressPercentage = Math.round(
    (progress.completedModules.length / CURRICULUM_MODULES.length) * 100
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-blue-200">
      
      {/* WINDOWS MOCK TITLE BAR */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 px-4 py-1.5 flex items-center justify-between text-xs select-none">
        <div className="flex items-center gap-2">
          <span className="text-blue-500 font-bold text-sm">❖</span>
          <span className="font-mono text-slate-400">Belajar QA Academy v1.4.0 (Windows Desktop UI)</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-slate-400 bg-slate-950/40 px-2 py-0.5 rounded-full border border-slate-800/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span className="text-[10px] font-medium text-emerald-400">Mode Offline Aktif</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-slate-400 text-sm">
            <span className="hover:text-white cursor-pointer">─</span>
            <span className="hover:text-white cursor-pointer">▢</span>
            <span className="hover:text-red-500 cursor-pointer font-bold transition">✕</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        
        {/* LEFT COMPACT SIDEBAR: User Card + Navigation menu */}
        <aside className="w-full lg:w-72 bg-slate-900/40 border-r border-slate-850 flex flex-col justify-between shrink-0">
          <div>
            {/* User Profile Card */}
            <div className="p-5 border-b border-slate-850/60 bg-gradient-to-b from-slate-900/40 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-lg shadow-inner shadow-blue-500/10">
                  👨‍💻
                </div>
                <div>
                  <h4 className="font-sans font-bold text-white text-sm">Tester Academy</h4>
                  <p className="text-[10px] text-slate-400">akbar.faris92@gmail.com</p>
                </div>
              </div>

              {/* Stats dashboard */}
              <div className="grid grid-cols-2 gap-2 mt-4">
                <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-850 text-center">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 block">XP Terkumpul</span>
                  <span className="font-mono font-bold text-sm text-yellow-400 flex items-center justify-center gap-0.5">
                    ✨ {progress.points} XP
                  </span>
                </div>
                <div className="bg-slate-950/50 p-2 rounded-lg border border-slate-850 text-center">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 block">Kombat Harian</span>
                  <span className="font-mono font-bold text-sm text-orange-400 flex items-center justify-center gap-0.5">
                    <Flame className="w-3.5 h-3.5 text-orange-500" /> {progress.streakDays} Hari
                  </span>
                </div>
              </div>

              {/* Progress Level bar */}
              <div className="mt-4">
                <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                  <span>Progres Belajar</span>
                  <span>{currentOverallProgressPercentage}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-500 rounded-full"
                    style={{ width: `${currentOverallProgressPercentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Navigation links */}
            <nav className="p-3 space-y-1">
              <button 
                onClick={() => { setActiveTab("curriculum"); setActiveQuiz(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                  activeTab === "curriculum" 
                    ? "bg-slate-850 border border-slate-700/50 text-white shadow" 
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span>📚 Kurikulum Belajar</span>
              </button>

              <button 
                onClick={() => { setActiveTab("quizzes"); setActiveQuiz(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                  activeTab === "quizzes" 
                    ? "bg-slate-850 border border-slate-700/50 text-white shadow" 
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <Award className="w-4 h-4 text-purple-400" />
                <span>✍️ Kuis Interaktif</span>
              </button>

              <button 
                onClick={() => { setActiveTab("simulations"); setActiveQuiz(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                  activeTab === "simulations" 
                    ? "bg-slate-850 border border-slate-700/50 text-white shadow" 
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <Bug className="w-4 h-4 text-emerald-400" />
                <span>🎮 Simulasi Proyek Nyata</span>
              </button>

              <button 
                onClick={() => { setActiveTab("achievements"); setActiveQuiz(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                  activeTab === "achievements" 
                    ? "bg-slate-850 border border-slate-700/50 text-white shadow" 
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <Activity className="w-4 h-4 text-orange-400" />
                <span>🏆 Pencapaian & Progres</span>
              </button>

              <button 
                onClick={() => { setActiveTab("ai-mentor"); setActiveQuiz(null); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold transition text-left cursor-pointer ${
                  activeTab === "ai-mentor" 
                    ? "bg-slate-850 border border-slate-700/50 text-white shadow" 
                    : "text-slate-400 hover:text-white hover:bg-slate-900/50"
                }`}
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>🤖 AI QA Mentor</span>
              </button>
            </nav>
          </div>

          {/* Quick legal / credit footer */}
          <div className="p-4 border-t border-slate-850/50 text-center text-[9px] text-slate-500 font-mono">
            Made Offline-Ready for Windows basis
          </div>
        </aside>

        {/* MAIN ADJUSTABLE CONTENT SPACE */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-950 flex flex-col justify-between">
          <div className="flex-1">

            {/* CURRICULUM TAB */}
            {activeTab === "curriculum" && !activeQuiz && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <h2 className="font-sans font-bold text-2xl text-white tracking-tight flex items-center gap-2">
                      📚 Kurikulum QA Terstruktur
                    </h2>
                    <p className="text-slate-400 text-xs mt-1">
                      Pelajari landasan materi QA dari pemula fungsional hingga merancang otomasi pengujian tingkat mahir.
                    </p>
                  </div>

                  {/* Level Filters */}
                  <div className="flex flex-wrap gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
                    {["ALL", QAProgressLevel.PEMULA, QAProgressLevel.MENENGAH, QAProgressLevel.MAHIR].map(lvl => (
                      <button
                        key={lvl}
                        onClick={() => setSelectedLevelFilter(lvl as any)}
                        className={`text-[10px] uppercase font-bold px-3 py-1.5 rounded-md transition cursor-pointer ${
                          selectedLevelFilter === lvl 
                            ? "bg-blue-600 text-white" 
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {lvl === "ALL" ? "Semua" : lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Level summaries */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { lvl: QAProgressLevel.PEMULA, title: "1. Pemula (Manual Testing)", desc: "Mempelajari dasar SDLC, STLC, test case fungsional, dan pelaporan bug.", color: "text-blue-400" },
                    { lvl: QAProgressLevel.MENENGAH, title: "2. Menengah (API & SQL)", desc: "Mempelajari pengujian web service, Postman, assertions, dan SQL.", color: "text-purple-400", lockCheck: "quiz-pemula" },
                    { lvl: QAProgressLevel.MAHIR, title: "3. Mahir (Otomasi UI & CI/CD)", desc: "Membuat skrip automation Playwright, Page Object Model, CI/CD.", color: "text-cyan-400", lockCheck: "quiz-menengah" }
                  ].map(sec => {
                    const total = countModulesByLevel(sec.lvl);
                    const done = countCompletedByLevel(sec.lvl);
                    const begScore = progress.completedQuizzes["quiz-pemula"] || 0;
                    const intScore = progress.completedQuizzes["quiz-menengah"] || 0;
                    const locked = sec.lvl === QAProgressLevel.MENENGAH ? begScore < 70 : sec.lvl === QAProgressLevel.MAHIR ? intScore < 75 : false;

                    return (
                      <div key={sec.lvl} className="bg-slate-900/40 border border-slate-850 p-3.5 rounded-xl space-y-2 relative overflow-hidden">
                        {locked && (
                          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-3 text-center z-10">
                            <Lock className="w-5 h-5 text-slate-500 mb-1" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Terkunci</span>
                            <span className="text-[9px] text-slate-500 mt-0.5">Selesaikan kuis level sebelumnya dengan nilai lulus.</span>
                          </div>
                        )}
                        <div className="flex justify-between items-center">
                          <h4 className={`font-bold text-xs ${sec.color}`}>{sec.title}</h4>
                          <span className="font-mono text-[10px] text-slate-500">{done}/{total} Selesai</span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{sec.desc}</p>
                      </div>
                    );
                  })}
                </div>

                {/* Modules Grid list */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {CURRICULUM_MODULES.filter(mod => selectedLevelFilter === "ALL" || mod.level === selectedLevelFilter).map(mod => {
                    const unlocked = isModuleUnlocked(mod);
                    const completed = progress.completedModules.includes(mod.id);

                    return (
                      <div 
                        key={mod.id}
                        className={`border rounded-xl p-4 flex flex-col justify-between space-y-4 shadow transition ${
                          completed 
                            ? "bg-emerald-950/10 border-emerald-500/20 text-emerald-100" 
                            : unlocked 
                              ? "bg-slate-900 border-slate-800 hover:border-slate-700 hover:bg-slate-850/50" 
                              : "bg-slate-950/50 border-slate-900 text-slate-500 opacity-60"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                              mod.level === QAProgressLevel.PEMULA ? "bg-blue-950 text-blue-400" :
                              mod.level === QAProgressLevel.MENENGAH ? "bg-purple-950 text-purple-400" :
                              "bg-cyan-950 text-cyan-400"
                            }`}>
                              {mod.level}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">{mod.duration}</span>
                          </div>

                          <h3 className="font-sans font-bold text-sm text-white mt-2.5 leading-snug">{mod.title}</h3>
                          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed line-clamp-3">{mod.description}</p>
                        </div>

                        <div className="pt-2 border-t border-slate-800/40 flex items-center justify-between">
                          <span className="text-[10px] text-yellow-400 font-mono font-medium">+{mod.points} XP</span>
                          
                          {completed ? (
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                                ✓ Selesai
                              </span>
                              <button
                                onClick={() => setActiveLesson(mod)}
                                className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-0.5 cursor-pointer transition"
                              >
                                Baca Lagi
                              </button>
                            </div>
                          ) : unlocked ? (
                            <button
                              onClick={() => setActiveLesson(mod)}
                              className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-0.5 cursor-pointer transition"
                            >
                              Mulai Baca <ChevronRight className="w-3 h-3" />
                            </button>
                          ) : (
                            <span className="text-[10px] text-slate-600 flex items-center gap-1">
                              <Lock className="w-3 h-3" /> Terkunci
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* INTERACTIVE QUIZZES TAB */}
            {activeTab === "quizzes" && !activeQuiz && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-sans font-bold text-2xl text-white tracking-tight flex items-center gap-2">
                    ✍️ Kuis Ujian Interaktif & Penilaian
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Uji pemahaman teori Anda. Lulus kuis untuk membuka materi kurikulum yang lebih tinggi!
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {QUIZZES.map(quiz => {
                    const bestScore = progress.completedQuizzes[quiz.id] !== undefined ? progress.completedQuizzes[quiz.id] : -1;
                    const passed = bestScore >= quiz.minScoreToPass;
                    
                    // Locked logic
                    let locked = false;
                    let lockReason = "";
                    if (quiz.level === QAProgressLevel.MENENGAH) {
                      const prevBest = progress.completedQuizzes["quiz-pemula"] || 0;
                      if (prevBest < 70) {
                        locked = true;
                        lockReason = "Lulus Kuis Dasar QA Pemula (>= 70%) terlebih dahulu.";
                      }
                    } else if (quiz.level === QAProgressLevel.MAHIR) {
                      const prevBest = progress.completedQuizzes["quiz-menengah"] || 0;
                      if (prevBest < 75) {
                        locked = true;
                        lockReason = "Lulus Kuis API Menengah (>= 75%) terlebih dahulu.";
                      }
                    }

                    return (
                      <div 
                        key={quiz.id}
                        className={`bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-5 relative overflow-hidden ${
                          locked ? "opacity-50" : ""
                        }`}
                      >
                        {locked && (
                          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center z-10">
                            <Lock className="w-6 h-6 text-slate-500 mb-1.5" />
                            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Terkunci</span>
                            <span className="text-[9px] text-slate-500 mt-1 max-w-[180px] leading-relaxed">{lockReason}</span>
                          </div>
                        )}

                        <div className="space-y-2">
                          <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                            quiz.level === QAProgressLevel.PEMULA ? "bg-blue-950 text-blue-400" :
                            quiz.level === QAProgressLevel.MENENGAH ? "bg-purple-950 text-purple-400" :
                            "bg-cyan-950 text-cyan-400"
                          }`}>
                            LEVEL: {quiz.level}
                          </span>
                          <h3 className="font-sans font-bold text-sm text-white pt-1">{quiz.title}</h3>
                          <p className="text-xs text-slate-400">Total {quiz.questions.length} Soal Pilihan Ganda. Kelulusan minimum: <span className="font-bold text-slate-200">{quiz.minScoreToPass}%</span></p>
                        </div>

                        <div className="pt-3 border-t border-slate-850/60 flex items-center justify-between">
                          <div className="text-xs">
                            <span className="text-slate-500 block text-[9px] uppercase font-bold">Skor Terbaik Anda</span>
                            {bestScore === -1 ? (
                              <span className="text-slate-400 italic">Belum dikerjakan</span>
                            ) : (
                              <span className={`font-mono font-bold text-sm ${passed ? "text-emerald-400" : "text-red-400"}`}>
                                {bestScore}% {passed ? "(Lulus)" : "(Gagal)"}
                              </span>
                            )}
                          </div>

                          <div className="flex gap-1.5">
                            {bestScore !== -1 && (
                              <button
                                onClick={() => setReviewQuiz(quiz)}
                                className="bg-slate-850 hover:bg-slate-800 border border-slate-750 hover:border-slate-705 text-slate-300 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                              >
                                Tinjau Soal
                              </button>
                            )}
                            <button
                              onClick={() => handleStartQuiz(quiz)}
                              className="bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              {bestScore === -1 ? "Mulai Kuis" : "Ulangi"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SIMULATIONS TAB */}
            {activeTab === "simulations" && (
              <div className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-850 pb-4">
                  <div>
                    <h2 className="font-sans font-bold text-2xl text-white tracking-tight flex items-center gap-2">
                      🎮 Ruang Simulasi Proyek Nyata
                    </h2>
                    <p className="text-slate-400 text-xs mt-1">
                      Asah kemampuan taktis Anda dengan menguji aplikasi mock langsung di simulator lokal offline!
                    </p>
                  </div>

                  {/* Simulation Selection buttons */}
                  <div className="flex gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-850">
                    <button
                      onClick={() => setActiveSimTab("manual")}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-md transition cursor-pointer ${
                        activeSimTab === "manual" ? "bg-emerald-600 text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      🟢 Proyek Pemula (Manual Bug Hunter)
                    </button>
                    <button
                      onClick={() => setActiveSimTab("api")}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-md transition cursor-pointer ${
                        activeSimTab === "api" ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      📡 Proyek Menengah (API Assertions)
                    </button>
                    <button
                      onClick={() => setActiveSimTab("automation")}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-md transition cursor-pointer ${
                        activeSimTab === "automation" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                      }`}
                    >
                      🤖 Proyek Mahir (Automation Script)
                    </button>
                  </div>
                </div>

                {/* Sub Tab selection renders */}
                {activeSimTab === "manual" && (
                  <ManualSimulation 
                    onSuccess={handleManualSimulationSuccess} 
                    completedBugs={manualBugsFound}
                    setCompletedBugs={setManualBugsFound}
                  />
                )}

                {activeSimTab === "api" && (
                  <ApiSimulation 
                    onSuccess={handleApiSimulationSuccess} 
                    passedScenarios={apiPassedScenarios}
                    setPassedScenarios={setApiPassedScenarios}
                  />
                )}

                {activeSimTab === "automation" && (
                  <AutomationSimulation 
                    onSuccess={handleAutomationSimulationSuccess} 
                    automationPassed={automationPassed}
                    setAutomationPassed={setAutomationPassed}
                  />
                )}
              </div>
            )}

            {/* ACHIEVEMENTS TAB */}
            {activeTab === "achievements" && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-sans font-bold text-2xl text-white tracking-tight flex items-center gap-2">
                    🏆 Lemari Pencapaian & Statistik Belajar
                  </h2>
                  <p className="text-slate-400 text-xs mt-1">
                    Berikut adalah seluruh medali penghargaan dan statistik belajar yang tersimpan di sistem lokal.
                  </p>
                </div>

                {/* Key stats counters summary */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-lg">✨</div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold uppercase">Total XP</span>
                      <span className="font-mono text-lg font-bold text-white">{progress.points} XP</span>
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-lg">📚</div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold uppercase">Materi Selesai</span>
                      <span className="font-mono text-lg font-bold text-white">{progress.completedModules.length} / {CURRICULUM_MODULES.length}</span>
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-purple-500/10 text-purple-400 flex items-center justify-center text-lg">🎓</div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold uppercase">Kuis Lulus</span>
                      <span className="font-mono text-lg font-bold text-white">
                        {Object.values(progress.completedQuizzes).filter(v => v >= 70).length} / 3
                      </span>
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-cyan-500/10 text-cyan-400 flex items-center justify-center text-lg">🎯</div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold uppercase">Simulasi Lulus</span>
                      <span className="font-mono text-lg font-bold text-white">
                        {((manualBugsFound.length === 5 ? 1 : 0) + (progress.simulationApiPassed ? 1 : 0) + (progress.simulationAutomationPassed ? 1 : 0))} / 3
                      </span>
                    </div>
                  </div>
                </div>

                {/* Achievements List Grid */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                  <h3 className="font-bold text-white text-sm mb-4">Medali Pencapaian yang Tersedia ({progress.achievements.length} Terbuka)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {ACHIEVEMENTS_LIST.map(ach => {
                      const unlockedItem = progress.achievements.find(a => a.id === ach.id);
                      const isUnlocked = !!unlockedItem;

                      return (
                        <div 
                          key={ach.id}
                          className={`p-4 rounded-xl border flex items-start gap-4 transition ${
                            isUnlocked 
                              ? "bg-gradient-to-br from-slate-900 to-slate-850 border-yellow-500/30 text-slate-200 shadow-md" 
                              : "bg-slate-950/40 border-slate-900 text-slate-600 opacity-50 select-none"
                          }`}
                        >
                          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 ${
                            isUnlocked ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20" : "bg-slate-900 border border-slate-800 text-slate-700"
                          }`}>
                            {isUnlocked ? ach.icon : "🔒"}
                          </div>
                          <div>
                            <h4 className={`text-xs font-bold ${isUnlocked ? "text-white" : "text-slate-500"}`}>{ach.title}</h4>
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{ach.description}</p>
                            {isUnlocked && unlockedItem && (
                              <span className="text-[9px] text-emerald-400 bg-emerald-950/20 px-1.5 py-0.5 rounded border border-emerald-900/30 mt-2.5 inline-block font-mono">
                                Diperoleh: {unlockedItem.unlockedAt}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* AI QA MENTOR TAB */}
            {activeTab === "ai-mentor" && (
              <div className="space-y-6 max-w-4xl mx-auto flex flex-col h-[580px] justify-between bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl">
                
                {/* Chat window Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center text-sm font-bold">🤖</div>
                    <div>
                      <h4 className="font-sans font-bold text-xs text-white">Mentor QA Rian (Asisten AI)</h4>
                      <p className="text-[10px] text-slate-400">Tanyakan teori testing, format test case, atau asisten otomasi.</p>
                    </div>
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">Active Model: gemini-3.5-flash</div>
                </div>

                {/* Conversation area */}
                <div className="flex-1 overflow-y-auto space-y-4 my-4 p-3 bg-slate-950 rounded-lg border border-slate-850/60 max-h-[350px]">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx} 
                      className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div className={`p-3 rounded-xl text-xs max-w-[80%] leading-relaxed ${
                        msg.sender === "user" 
                          ? "bg-blue-600 text-white rounded-br-none" 
                          : "bg-slate-850 text-slate-300 border border-slate-800 rounded-bl-none"
                      }`}>
                        <div className="markdown-body">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isAiLoading && (
                    <div className="flex justify-start">
                      <div className="bg-slate-850 text-slate-500 border border-slate-800 p-3 rounded-xl rounded-bl-none text-xs flex items-center gap-1.5 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-100"></span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 animate-bounce delay-200"></span>
                        Rian sedang mengetik saran...
                      </div>
                    </div>
                  )}
                </div>

                {/* Question suggestions */}
                <div className="space-y-1.5">
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold block">Saran Topik Tanya</span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Jelaskan apa itu Boundary Value Analysis",
                      "Berikan contoh Test Case Login valid dan invalid",
                      "Apa perbedaan implicit wait vs explicit wait?",
                      "Bagaimana cara kerja CI/CD untuk Quality Gate?"
                    ].map((q, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleQuickAsk(q)}
                        className="bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-300 text-[10px] px-2.5 py-1 rounded-full cursor-pointer transition"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input box */}
                <form onSubmit={handleSendMessage} className="flex gap-2 border-t border-slate-800 pt-3 mt-3">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Ketik pertanyaan belajar QA Anda di sini..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white p-2.5 focus:outline-none focus:border-slate-700 font-sans"
                  />
                  <button
                    type="submit"
                    disabled={isAiLoading || !chatInput.trim()}
                    className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 text-white p-2.5 rounded-lg flex items-center justify-center transition cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>

              </div>
            )}

          </div>
        </main>
      </div>

      {/* DETAILED LESSON READING VIEWER MODAL */}
      {activeLesson && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl h-[550px] flex flex-col justify-between shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="bg-slate-850 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-blue-400 bg-blue-950/40 px-2 py-0.5 rounded">
                  {activeLesson.level} - MODUL PEMBELAJARAN
                </span>
                <h3 className="font-sans font-bold text-sm text-white mt-1">{activeLesson.title}</h3>
              </div>
              <button 
                onClick={() => setActiveLesson(null)}
                className="text-slate-400 hover:text-white font-semibold text-xs cursor-pointer"
              >
                Tutup (✕)
              </button>
            </div>

            {/* Markdown scrollable container */}
            <div className="flex-1 overflow-y-auto p-6 font-sans text-xs text-slate-300 leading-relaxed space-y-4">
              <div className="prose prose-invert max-w-none text-slate-300">
                <ReactMarkdown>{activeLesson.contentMarkdown}</ReactMarkdown>
              </div>
            </div>

            {/* Modal Footer (Complete button) */}
            <div className="bg-slate-850/60 px-5 py-3 border-t border-slate-800 flex items-center justify-between">
              {progress.completedModules.includes(activeLesson.id) ? (
                <>
                  <span className="text-[10px] text-emerald-400 font-mono font-medium">✓ Anda sudah mengklaim XP untuk materi ini</span>
                  <button
                    onClick={() => setActiveLesson(null)}
                    className="bg-slate-850 hover:bg-slate-800 text-slate-200 text-[11px] font-bold px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer transition border border-slate-700/50"
                  >
                    Tutup Pelajaran
                  </button>
                </>
              ) : (
                <>
                  <span className="text-[10px] text-yellow-400 font-mono">+{activeLesson.points} XP setelah diselesaikan</span>
                  <button
                    onClick={() => handleCompleteModule(activeLesson)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-4 py-2 rounded-lg flex items-center gap-1 cursor-pointer transition"
                  >
                    Selesaikan Pelajaran & Klaim XP <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* QUIZ RUNNING MODAL */}
      {activeQuiz && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-xl shadow-2xl p-6"
          >
            {/* Header */}
            <div className="flex justify-between items-center border-b border-slate-800 pb-3 mb-5">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-purple-400">{activeQuiz.level} QUIZ</span>
                <h3 className="font-sans font-bold text-sm text-white mt-1">{activeQuiz.title}</h3>
              </div>
              <button 
                onClick={() => setActiveQuiz(null)}
                className="text-slate-400 hover:text-white font-bold text-xs cursor-pointer"
              >
                Tutup (✕)
              </button>
            </div>

            {!isQuizFinished ? (
              <div className="space-y-5">
                {/* Progress Indicators */}
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Pertanyaan {currentQuizQuestionIdx + 1} dari {activeQuiz.questions.length}</span>
                  <span>Skor Akurasi: {quizScore} Benar</span>
                </div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 transition-all duration-300"
                    style={{ width: `${((currentQuizQuestionIdx + 1) / activeQuiz.questions.length) * 100}%` }}
                  />
                </div>

                {/* Question Text */}
                <h4 className="font-sans font-bold text-sm text-white leading-relaxed mt-2">
                  {activeQuiz.questions[currentQuizQuestionIdx].question}
                </h4>

                {/* Options List */}
                <div className="space-y-2 mt-4">
                  {activeQuiz.questions[currentQuizQuestionIdx].options.map((option, idx) => {
                    const isSelected = selectedQuizAnswerIdx === idx;
                    const isCorrectAnswer = idx === activeQuiz.questions[currentQuizQuestionIdx].correctAnswerIndex;
                    
                    let btnStyle = "bg-slate-850 hover:bg-slate-800 border-slate-800 text-slate-300";
                    if (selectedQuizAnswerIdx !== null) {
                      if (isCorrectAnswer) {
                        btnStyle = "bg-emerald-950 border-emerald-500 text-emerald-300 font-semibold";
                      } else if (isSelected) {
                        btnStyle = "bg-red-950 border-red-500 text-red-300 font-semibold";
                      } else {
                        btnStyle = "bg-slate-900 border-slate-850 text-slate-600 opacity-55";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={selectedQuizAnswerIdx !== null}
                        onClick={() => handleAnswerQuizQuestion(idx)}
                        className={`w-full p-3 text-left text-xs border rounded-lg transition duration-200 cursor-pointer ${btnStyle}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-bold bg-slate-950/40 px-1.5 py-0.5 rounded shrink-0">{String.fromCharCode(65 + idx)}</span>
                          <span>{option}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Explanation text */}
                {showQuizExplanation && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-950/50 p-4 rounded-lg border border-slate-800 text-[11px] text-slate-300 mt-4 leading-relaxed"
                  >
                    <div className="flex items-center gap-1.5 font-bold mb-1 text-slate-200">
                      {selectedQuizAnswerIdx === activeQuiz.questions[currentQuizQuestionIdx].correctAnswerIndex ? (
                        <span className="text-emerald-400 flex items-center gap-1">🟢 Jawaban Anda Benar!</span>
                      ) : (
                        <span className="text-red-400 flex items-center gap-1">❌ Jawaban Anda Salah!</span>
                      )}
                    </div>
                    <p className="text-slate-400 leading-relaxed mt-1">
                      {activeQuiz.questions[currentQuizQuestionIdx].explanation}
                    </p>
                  </motion.div>
                )}

                {/* Next button */}
                {selectedQuizAnswerIdx !== null && (
                  <button
                    onClick={handleNextQuizQuestion}
                    className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-2 rounded-lg mt-5 transition cursor-pointer"
                  >
                    {currentQuizQuestionIdx + 1 === activeQuiz.questions.length ? "Lihat Hasil Akhir" : "Pertanyaan Selanjutnya"}
                  </button>
                )}
              </div>
            ) : (
              // Quiz completion view
              <div className="text-center py-6 space-y-4">
                <Award className="w-16 h-16 text-yellow-400 mx-auto animate-bounce" />
                <h4 className="text-xl font-bold text-white">Kuis Selesai!</h4>
                
                {(() => {
                  const percentage = Math.round((quizScore / activeQuiz.questions.length) * 100);
                  const isPass = percentage >= activeQuiz.minScoreToPass;
                  
                  return (
                    <div className="space-y-3">
                      <div className="text-sm text-slate-300">
                        Skor Akurasi Anda: <span className="font-mono font-bold text-lg text-white">{percentage}%</span>
                      </div>
                      
                      <div className={`p-3 rounded-lg text-xs font-semibold max-w-sm mx-auto border ${
                        isPass 
                          ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-300" 
                          : "bg-red-950/40 border-red-500/30 text-red-300"
                      }`}>
                        {isPass ? (
                          <span>🎉 Selamat! Anda lulus kuis ini dengan kualifikasi baik. Poin XP ditambahkan dan level materi berikutnya telah terbuka!</span>
                        ) : (
                          <span>🔴 Anda belum memenuhi syarat kelulusan minimum ({activeQuiz.minScoreToPass}%). Jangan khawatir, ulangi kuis untuk mencoba lagi!</span>
                        )}
                      </div>

                      <div className="pt-4 flex gap-3 max-w-sm mx-auto">
                        <button
                          onClick={() => handleStartQuiz(activeQuiz)}
                          className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs py-2 rounded-lg cursor-pointer transition flex items-center justify-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Ulangi Kuis
                        </button>
                        <button
                          onClick={() => setActiveQuiz(null)}
                          className="flex-1 bg-purple-600 hover:bg-purple-500 text-white text-xs py-2 rounded-lg cursor-pointer transition font-bold"
                        >
                          Selesai & Keluar
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </motion.div>
        </div>
      )}

      {/* QUIZ REVIEW MODAL */}
      {reviewQuiz && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-2xl h-[580px] flex flex-col justify-between shadow-2xl overflow-hidden"
          >
            {/* Modal Header */}
            <div className="bg-slate-850 px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[9px] uppercase tracking-wider font-bold text-purple-400 font-mono">
                  {reviewQuiz.level} - TINJAU MATERI KUIS
                </span>
                <h3 className="font-sans font-bold text-sm text-white mt-1">Pembahasan Soal: {reviewQuiz.title}</h3>
              </div>
              <button 
                onClick={() => setReviewQuiz(null)}
                className="text-slate-400 hover:text-white font-semibold text-xs cursor-pointer"
              >
                Tutup (✕)
              </button>
            </div>

            {/* Questions scroll list */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {reviewQuiz.questions.map((q, qIdx) => (
                <div key={qIdx} className="space-y-3 bg-slate-950/40 p-4 rounded-xl border border-slate-850/65">
                  <h4 className="font-sans font-bold text-xs text-white leading-relaxed flex gap-1.5">
                    <span className="text-purple-400 font-mono">{qIdx + 1}.</span>
                    <span>{q.question}</span>
                  </h4>

                  {/* Options */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                    {q.options.map((option, optIdx) => {
                      const isCorrect = optIdx === q.correctAnswerIndex;
                      return (
                        <div
                          key={optIdx}
                          className={`p-2.5 rounded-lg text-[11px] border flex items-center gap-2 select-none ${
                            isCorrect
                              ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300 font-semibold"
                              : "bg-slate-900/60 border-slate-850 text-slate-400"
                          }`}
                        >
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono shrink-0 ${
                            isCorrect ? "bg-emerald-900/50 text-emerald-400" : "bg-slate-950/40 text-slate-500"
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{option}</span>
                          {isCorrect && (
                            <span className="text-emerald-400 font-bold ml-auto text-[10px]">✓ Benar</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Explanation box */}
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 text-[10px] text-slate-400 mt-2 leading-relaxed">
                    <strong className="text-slate-200 block mb-0.5">💡 Penjelasan / Solusi:</strong>
                    {q.explanation}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-850/60 px-5 py-3 border-t border-slate-800 flex items-center justify-end">
              <button
                onClick={() => setReviewQuiz(null)}
                className="bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold px-5 py-2 rounded-lg cursor-pointer transition"
              >
                Tutup Review
              </button>
            </div>
          </motion.div>
        </div>
      )}

    </div>
  );
}
