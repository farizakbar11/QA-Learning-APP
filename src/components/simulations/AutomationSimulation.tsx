/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Play, Plus, Trash2, ArrowUp, ArrowDown, Monitor, Terminal, CheckCircle2, AlertTriangle, XCircle, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { AutomationCommand, AutomationStepRun } from "../../types";

const AVAILABLE_COMMANDS: AutomationCommand[] = [
  {
    id: "cmd-goto",
    label: "Buka halaman login: 'https://toko-kita.com/login'",
    type: "OPEN_URL",
    codeSnippet: "await page.goto('https://toko-kita.com/login');",
    arg1: "https://toko-kita.com/login"
  },
  {
    id: "cmd-fill-email",
    label: "Isi kolom email dengan 'tester@gmail.com'",
    type: "SEND_KEYS",
    codeSnippet: "await page.fill('#input-email', 'tester@gmail.com');",
    arg1: "#input-email",
    arg2: "tester@gmail.com"
  },
  {
    id: "cmd-fill-pass",
    label: "Isi kolom password dengan 'SecretPass123'",
    type: "SEND_KEYS",
    codeSnippet: "await page.fill('#input-password', 'SecretPass123');",
    arg1: "#input-password",
    arg2: "SecretPass123"
  },
  {
    id: "cmd-click-login",
    label: "Klik tombol login '#btn-submit'",
    type: "CLICK",
    codeSnippet: "await page.click('#btn-submit');",
    arg1: "#btn-submit"
  },
  {
    id: "cmd-assert-url",
    label: "Asersi URL harus berisi '/dashboard'",
    type: "ASSERT_TEXT",
    codeSnippet: "await expect(page).toHaveURL('https://toko-kita.com/dashboard');",
    arg1: "https://toko-kita.com/dashboard"
  },
  {
    id: "cmd-assert-visible",
    label: "Asersi teks selamat datang '#welcome-message' harus terlihat",
    type: "ASSERT_VISIBLE",
    codeSnippet: "await expect(page.locator('#welcome-message')).toBeVisible();",
    arg1: "#welcome-message"
  },
  // Distractor blocks (anti-patterns / wrong)
  {
    id: "cmd-sleep",
    label: "Tunggu kaku selama 3 detik [BAD PRACTICE!]",
    type: "OPEN_URL",
    codeSnippet: "await page.waitForTimeout(3000); // Thread.sleep kaku",
    arg1: "sleep"
  },
  {
    id: "cmd-goto-google",
    label: "Buka halaman pencarian: 'https://google.com' [SALAH!]",
    type: "OPEN_URL",
    codeSnippet: "await page.goto('https://google.com');",
    arg1: "https://google.com"
  }
];

interface AutomationSimulationProps {
  onSuccess: (pointsEarned: number) => void;
  automationPassed: boolean;
  setAutomationPassed: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function AutomationSimulation({ onSuccess, automationPassed, setAutomationPassed }: AutomationSimulationProps) {
  const [selectedCommands, setSelectedCommands] = useState<AutomationCommand[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(-1);
  const [stepRuns, setStepRuns] = useState<AutomationStepRun[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  
  // Live Browser visual state
  const [browserUrl, setBrowserUrl] = useState("about:blank");
  const [browserEmailVal, setBrowserEmailVal] = useState("");
  const [browserPassVal, setBrowserPassVal] = useState("");
  const [browserViewState, setBrowserViewState] = useState<"BLANK" | "LOGIN" | "DASHBOARD" | "GOOGLE">("BLANK");

  const handleAddCommand = (cmd: AutomationCommand) => {
    // Generate unique ID for each added command block
    const uniqueId = cmd.id + "-" + Math.floor(Math.random() * 1000);
    setSelectedCommands(prev => [...prev, { ...cmd, id: uniqueId }]);
    setLogs(prev => [...prev, `Added block: ${cmd.type}`]);
  };

  const handleRemoveCommand = (id: string) => {
    setSelectedCommands(prev => prev.filter(c => c.id !== id));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setSelectedCommands(prev => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index - 1];
      copy[index - 1] = temp;
      return copy;
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === selectedCommands.length - 1) return;
    setSelectedCommands(prev => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[index + 1];
      copy[index + 1] = temp;
      return copy;
    });
  };

  const handleClearWorkspace = () => {
    setSelectedCommands([]);
    setStepRuns([]);
    setLogs([]);
    setBrowserUrl("about:blank");
    setBrowserEmailVal("");
    setBrowserPassVal("");
    setBrowserViewState("BLANK");
    setCurrentStepIndex(-1);
    setIsRunning(false);
  };

  const handleAutofillCorrectScript = () => {
    const correctSequence = [
      AVAILABLE_COMMANDS.find(c => c.id === "cmd-goto")!,
      AVAILABLE_COMMANDS.find(c => c.id === "cmd-fill-email")!,
      AVAILABLE_COMMANDS.find(c => c.id === "cmd-fill-pass")!,
      AVAILABLE_COMMANDS.find(c => c.id === "cmd-click-login")!,
      AVAILABLE_COMMANDS.find(c => c.id === "cmd-assert-url")!,
      AVAILABLE_COMMANDS.find(c => c.id === "cmd-assert-visible")!,
    ];
    
    setSelectedCommands(correctSequence.map(c => ({
      ...c,
      id: c.id + "-" + Math.floor(Math.random() * 1000)
    })));
    setLogs(["Workspace diisi dengan struktur skrip pengujian fungsional yang benar."]);
  };

  const runAutomation = async () => {
    if (selectedCommands.length === 0) {
      alert("Silakan masukkan perintah ke workspace terlebih dahulu!");
      return;
    }

    setIsRunning(true);
    setLogs(["[Automation Runner] Menyalakan Chromium Browser Driver...", "[Automation Runner] Browser berhasil dibuka."]);
    setStepRuns(selectedCommands.map(c => ({ commandId: c.id, label: c.label, status: "PENDING" })));
    setBrowserUrl("about:blank");
    setBrowserEmailVal("");
    setBrowserPassVal("");
    setBrowserViewState("BLANK");

    // Let's run steps step-by-step
    let hasFailed = false;
    let isLoggedId = false;

    for (let i = 0; i < selectedCommands.length; i++) {
      if (hasFailed) break;
      setCurrentStepIndex(i);

      const cmd = selectedCommands[i];
      setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "RUNNING" } : s));
      setLogs(prev => [...prev, `[Running Step ${i+1}] ${cmd.codeSnippet}`]);

      // Execution delays for visual animation
      await new Promise(resolve => setTimeout(resolve, 1000));

      const originalId = cmd.id.split("-")[0];

      if (originalId === "cmd-goto") {
        setBrowserUrl("https://toko-kita.com/login");
        setBrowserViewState("LOGIN");
        setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
        setLogs(prev => [...prev, "✔ Page loaded successfully."]);
      } 
      else if (originalId === "cmd-fill-email") {
        if (browserViewState !== "LOGIN") {
          hasFailed = true;
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "FAILED", message: "Error: Element '#input-email' tidak ditemukan karena browser belum berada di halaman login!" } : s));
          setLogs(prev => [...prev, "❌ Error: Element '#input-email' not found. Ensure browser is at the login page before typing."]);
        } else {
          setBrowserEmailVal("tester@gmail.com");
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
          setLogs(prev => [...prev, "✔ Typed 'tester@gmail.com' into #input-email."]);
        }
      } 
      else if (originalId === "cmd-fill-pass") {
        if (browserViewState !== "LOGIN") {
          hasFailed = true;
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "FAILED", message: "Error: Element '#input-password' tidak ditemukan!" } : s));
          setLogs(prev => [...prev, "❌ Error: Element '#input-password' not found."]);
        } else {
          setBrowserPassVal("password123");
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
          setLogs(prev => [...prev, "✔ Typed password into #input-password."]);
        }
      } 
      else if (originalId === "cmd-click-login") {
        if (browserViewState !== "LOGIN") {
          hasFailed = true;
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "FAILED", message: "Error: Element '#btn-submit' tidak ditemukan!" } : s));
          setLogs(prev => [...prev, "❌ Error: Element '#btn-submit' not found."]);
        } else {
          // Check if inputs are filled
          if (browserEmailVal === "tester@gmail.com" && browserPassVal === "password123") {
            setBrowserViewState("DASHBOARD");
            setBrowserUrl("https://toko-kita.com/dashboard");
            isLoggedId = true;
            setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
            setLogs(prev => [...prev, "✔ Clicked #btn-submit. Credentials matched. Redirecting..."]);
          } else {
            hasFailed = true;
            setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "FAILED", message: "Validation Error: Formulir kosong saat mengklik submit." } : s));
            setLogs(prev => [...prev, "❌ Error: Submit clicked but login inputs are missing/incorrect."]);
          }
        }
      } 
      else if (originalId === "cmd-assert-url") {
        if (browserUrl !== "https://toko-kita.com/dashboard") {
          hasFailed = true;
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "FAILED", message: `Assertion failed: URL did not match. Expected '/dashboard', actual URL: '${browserUrl}'` } : s));
          setLogs(prev => [...prev, `❌ Assertion failed: Expected URL to be '/dashboard', got '${browserUrl}'`]);
        } else {
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
          setLogs(prev => [...prev, "✔ Assertion passed: URL matches '/dashboard'."]);
        }
      } 
      else if (originalId === "cmd-assert-visible") {
        if (browserViewState !== "DASHBOARD") {
          hasFailed = true;
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "FAILED", message: "Assertion failed: Welcome message tidak muncul." } : s));
          setLogs(prev => [...prev, "❌ Assertion failed: Welcome message element (#welcome-message) is NOT visible."]);
        } else {
          setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
          setLogs(prev => [...prev, "✔ Assertion passed: '#welcome-message' is visible on the screen."]);
        }
      } 
      else if (originalId === "cmd-sleep") {
        setLogs(prev => [...prev, "⚠️ [ANTI-PATTERN WARNING] Memakai page.waitForTimeout() adalah bad practice! Silakan gunakan explicit wait / expect asersi otomatis."]);
        setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
      } 
      else if (originalId === "cmd-goto-google") {
        setBrowserUrl("https://google.com");
        setBrowserViewState("GOOGLE");
        setStepRuns(prev => prev.map((s, idx) => idx === i ? { ...s, status: "SUCCESS" } : s));
        setLogs(prev => [...prev, "✔ Navigated to Google. Context lost."]);
      }
    }

    await new Promise(resolve => setTimeout(resolve, 800));

    // Evaluate final result
    // To pass: must run all 6 correct steps in order, and end up with dashboard success and no failure
    const correctCount = selectedCommands.length === 6 && !hasFailed && isLoggedId && browserViewState === "DASHBOARD";
    if (correctCount) {
      setLogs(prev => [...prev, "🎉 TEST RUN PASSED (6/6 assertions completed).", "All test suites executed green!"]);
      if (!automationPassed) {
        setAutomationPassed(true);
        onSuccess(250); // Give points for advanced simulation
      }
    } else {
      setLogs(prev => [...prev, "🚨 TEST RUN FAILED. Silakan periksa kembali urutan langkah dan asersi Anda."]);
    }

    setCurrentStepIndex(-1);
    setIsRunning(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT COLUMN: Available Commands & Code IDE Workspace */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Blocks Repository (Left of IDE) */}
          <div className="md:col-span-5 bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-xl flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-white mb-1.5 uppercase tracking-wider">📦 Blok Perintah Playwright</h4>
              <p className="text-[10px] text-slate-400 mb-4">Klik tombol <Plus className="w-2.5 h-2.5 inline" /> di bawah untuk menyusun skrip pengujian login.</p>
              
              <div className="space-y-2">
                {AVAILABLE_COMMANDS.map(cmd => (
                  <button
                    key={cmd.id}
                    onClick={() => handleAddCommand(cmd)}
                    disabled={isRunning}
                    className="w-full bg-slate-800 hover:bg-slate-750 disabled:opacity-50 text-[11px] text-slate-200 border border-slate-700 hover:border-slate-500 rounded p-2 text-left flex items-start justify-between group transition cursor-pointer"
                  >
                    <div className="flex-1 pr-2">
                      <span className="font-semibold block text-white text-[10px] truncate">{cmd.label}</span>
                      <code className="text-[9px] text-blue-400 font-mono block mt-1 truncate">{cmd.codeSnippet}</code>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 shrink-0 mt-1" />
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800">
              <button
                onClick={handleAutofillCorrectScript}
                className="w-full bg-slate-950 border border-blue-900 text-blue-300 hover:bg-blue-950/20 text-[10px] py-1.5 rounded-lg font-mono transition cursor-pointer"
              >
                🪄 Auto-Fill Skrip Sukses
              </button>
            </div>
          </div>

          {/* Script Workspace (IDE Workspace) */}
          <div className="md:col-span-7 bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-xl flex flex-col min-h-[420px] justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-blue-400" />
                  login_test.spec.ts
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={handleClearWorkspace}
                    disabled={isRunning}
                    className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition text-[10px] flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Bersihkan
                  </button>
                </div>
              </div>

              {selectedCommands.length === 0 ? (
                <div className="text-center py-24 text-slate-500 text-xs flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center mb-3">
                    <Plus className="w-5 h-5 text-slate-400" />
                  </div>
                  <p>Skrip masih kosong.</p>
                  <p className="text-[10px] text-slate-600 mt-1">Tambahkan blok dari modul sebelah kiri untuk mulai menyusun skrip pengujian.</p>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1">
                  <AnimatePresence>
                    {selectedCommands.map((cmd, index) => {
                      const isStepRunning = currentStepIndex === index;
                      const runState = stepRuns[index];
                      
                      return (
                        <motion.div 
                          key={cmd.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 10 }}
                          className={`flex items-center justify-between p-2 rounded border text-xs font-mono transition ${
                            isStepRunning ? "bg-blue-950/40 border-blue-500 text-blue-300" :
                            runState?.status === "SUCCESS" ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400" :
                            runState?.status === "FAILED" ? "bg-red-950/20 border-red-500/30 text-red-400 font-bold" :
                            "bg-slate-850 border-slate-800 text-slate-300"
                          }`}
                        >
                          <div className="flex-1 min-w-0 pr-2">
                            <span className="text-slate-500 mr-2 select-none">{String(index + 1).padStart(2, '0')}</span>
                            <span className="truncate">{cmd.codeSnippet}</span>
                            {runState?.message && (
                              <span className="block text-[9px] text-red-400 font-sans mt-1">{runState.message}</span>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-1 text-slate-400">
                            <button 
                              onClick={() => handleMoveUp(index)}
                              className="p-1 hover:bg-slate-700 rounded transition text-slate-400 hover:text-white cursor-pointer"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button 
                              onClick={() => handleMoveDown(index)}
                              className="p-1 hover:bg-slate-700 rounded transition text-slate-400 hover:text-white cursor-pointer"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button 
                              onClick={() => handleRemoveCommand(cmd.id)}
                              className="p-1 hover:bg-slate-700 rounded text-red-400 hover:text-red-300 transition cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {selectedCommands.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-800">
                <button
                  onClick={runAutomation}
                  disabled={isRunning}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" />
                  {isRunning ? "Mengeksekusi Skrip Pengujian..." : "Jalankan Skrip Otomasi (Run Test)"}
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* RIGHT COLUMN: Browser Visual Simulator */}
      <div className="lg:col-span-4 flex flex-col space-y-6">
        {/* Visual Mock Browser */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[300px]">
          {/* Browser Address Bar */}
          <div className="bg-slate-800 px-3 py-2 flex items-center gap-2 border-b border-slate-750">
            <Monitor className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1 bg-slate-950 rounded border border-slate-700/50 px-2.5 py-0.5 font-mono text-[10px] text-emerald-400 truncate flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              {browserUrl}
            </div>
          </div>

          {/* Browser Stage Content */}
          <div className="flex-1 bg-slate-950 p-4 relative overflow-hidden flex items-center justify-center text-xs">
            {browserViewState === "BLANK" ? (
              <div className="text-center text-slate-600 text-xs">
                Browser siap dioperasikan.
              </div>
            ) : browserViewState === "LOGIN" ? (
              <div className="w-full max-w-[200px] bg-slate-900 border border-slate-700 p-3.5 rounded-lg text-slate-300">
                <h5 className="font-bold text-[10px] text-center text-white mb-2.5">🔓 TOKO KITA - LOGIN</h5>
                <div className="space-y-1.5 mb-2.5 text-[9px]">
                  <div>
                    <label className="block text-slate-400 text-[8px] mb-0.5">Email Address</label>
                    <input 
                      type="text" 
                      value={browserEmailVal} 
                      readOnly 
                      className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-[9px] text-white focus:outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 text-[8px] mb-0.5">Password</label>
                    <input 
                      type="password" 
                      value={browserPassVal ? "••••••••••" : ""} 
                      readOnly 
                      className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-[9px] text-white focus:outline-none" 
                    />
                  </div>
                </div>
                <button className="w-full bg-blue-600 text-[9px] font-bold text-white py-1 rounded">Login</button>
              </div>
            ) : browserViewState === "DASHBOARD" ? (
              <div className="w-full max-w-[240px] bg-slate-900 border border-slate-700 p-3.5 rounded-lg text-slate-300 text-center space-y-2">
                <div className="w-8 h-8 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto text-sm">🎉</div>
                <h5 className="font-bold text-[10px] text-white" id="welcome-message">Selamat Datang, Tester!</h5>
                <p className="text-[8px] text-slate-400">Selamat, Anda berhasil masuk ke dashboard QA Toko Kita fungsional.</p>
                <div className="bg-emerald-950/20 text-emerald-400 p-1 rounded font-mono text-[8px] border border-emerald-900/30">
                  Status: 200 OK (Sesi Aktif)
                </div>
              </div>
            ) : (
              <div className="text-center text-slate-300">
                <div className="text-xl font-bold font-sans">Google</div>
                <p className="text-[9px] text-slate-500 mt-1">Gagal menjalankan skrip: Konteks halaman login hilang.</p>
              </div>
            )}
          </div>
        </div>

        {/* Real-time Runner Terminal Logs */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col h-[200px] shadow-lg font-mono text-[10px]">
          <h4 className="text-xs font-bold text-slate-300 mb-2 pb-1.5 border-b border-slate-900 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-yellow-500"></span>
            Runner Terminal Console
          </h4>
          <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-thin text-slate-400">
            {logs.length === 0 ? (
              <div className="text-slate-600 italic">Runner terminal idle. Klik Jalankan Skrip untuk melihat log kompilasi...</div>
            ) : (
              logs.map((log, idx) => {
                const isError = log.includes("❌") || log.includes("Error");
                const isSuccess = log.includes("✔") || log.includes("PASSED");
                const isWarning = log.includes("⚠️") || log.includes("WARNING");
                
                return (
                  <div 
                    key={idx} 
                    className={
                      isError ? "text-red-400" : 
                      isSuccess ? "text-emerald-400 font-bold" : 
                      isWarning ? "text-yellow-400" : "text-slate-400"
                    }
                  >
                    {log}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Completion Board */}
        {automationPassed && (
          <div className="bg-emerald-950/40 border border-emerald-500 text-emerald-300 p-3 rounded-lg text-center shadow">
            <h5 className="font-bold text-xs">🎉 Misi Otomasi Lulus!</h5>
            <p className="text-[10px] text-emerald-400 mt-0.5">Skrip otomasi Playwright berhasil diuji dalam alur terstruktur yang efisien.</p>
          </div>
        )}
      </div>
    </div>
  );
}
