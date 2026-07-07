/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Send, CheckCircle2, XCircle, FileJson, Layers, HelpCircle, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface Scenario {
  id: string;
  name: string;
  objective: string;
  method: "GET" | "POST";
  expectedUrl: string;
  expectedStatus: number;
  expectedInBody?: string;
  expectedHeaders?: { [key: string]: string };
}

const TARGET_SCENARIOS: Scenario[] = [
  {
    id: "sc-get-products",
    name: "Scenario 1: Ambil Daftar Produk (GET)",
    objective: "Kirim GET ke endpoint produk untuk mengambil semua daftar barang. Pastikan status respons adalah 200 OK dan badan respons mengembalikan array produk.",
    method: "GET",
    expectedUrl: "https://api.toko-qa.id/v1/products",
    expectedStatus: 200,
    expectedInBody: "buku_qa_mastery"
  },
  {
    id: "sc-post-login-valid",
    name: "Scenario 2: Login Sukses (POST)",
    objective: "Lakukan POST ke login dengan payload email 'tester@qa.com' dan password 'password123'. Harus mengembalikan token JWT dan status 200 OK.",
    method: "POST",
    expectedUrl: "https://api.toko-qa.id/v1/login",
    expectedStatus: 200,
    expectedInBody: "JWT-TOKEN-XYZ-123"
  },
  {
    id: "sc-post-login-invalid",
    name: "Scenario 3: Login Gagal - Password Pendek (POST)",
    objective: "Lakukan POST ke login dengan password kurang dari 6 karakter (misal: '123'). Sistem harus memblokir dengan status 400 Bad Request.",
    method: "POST",
    expectedUrl: "https://api.toko-qa.id/v1/login",
    expectedStatus: 400,
    expectedInBody: "minimal 6 karakter"
  },
  {
    id: "sc-post-checkout-valid",
    name: "Scenario 4: Checkout Berhasil (POST)",
    objective: "Lakukan checkout fungsional utama dengan menyertakan header 'Authorization' senilai 'Bearer JWT-TOKEN-XYZ-123' di request. Harus menghasilkan status 201 Created.",
    method: "POST",
    expectedUrl: "https://api.toko-qa.id/v1/checkout",
    expectedStatus: 201,
    expectedInBody: "ORD-"
  },
  {
    id: "sc-post-checkout-unauth",
    name: "Scenario 5: Checkout Ditolak - Tanpa Kredensial (POST)",
    objective: "Mencoba checkout tanpa melampirkan header 'Authorization' di request. Server wajib menangkal celah ini dengan mengembalikan status 401 Unauthorized.",
    method: "POST",
    expectedUrl: "https://api.toko-qa.id/v1/checkout",
    expectedStatus: 401,
    expectedInBody: "Keamanan kosong atau salah"
  }
];

interface ApiSimulationProps {
  onSuccess: (pointsEarned: number) => void;
  passedScenarios: string[];
  setPassedScenarios: React.Dispatch<React.SetStateAction<string[]>>;
}

export default function ApiSimulation({ onSuccess, passedScenarios, setPassedScenarios }: ApiSimulationProps) {
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("sc-get-products");

  // Postman workspace inputs
  const [method, setMethod] = useState<"GET" | "POST">("GET");
  const [url, setUrl] = useState("https://api.toko-qa.id/v1/products");
  const [headers, setHeaders] = useState<string>("Content-Type: application/json\nAuthorization: ");
  const [body, setBody] = useState<string>("{\n  \"email\": \"tester@qa.com\",\n  \"password\": \"password123\"\n}");

  // Assertion checkbox states
  const [assertStatus, setAssertStatus] = useState<number>(200);
  const [assertBodyContains, setAssertBodyContains] = useState<string>("buku_qa_mastery");

  // Test Runner Output states
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<{
    status: number;
    headers: { [key: string]: string };
    body: any;
    assertions: { name: string; passed: boolean }[];
    overallPassed: boolean;
  } | null>(null);

  // Auto load templates for speed & instruction
  const handleLoadScenarioTemplate = (scenarioId: string) => {
    setSelectedScenarioId(scenarioId);
    const sc = TARGET_SCENARIOS.find(s => s.id === scenarioId);
    if (!sc) return;

    setMethod(sc.method);
    setUrl(sc.expectedUrl);
    setAssertStatus(sc.expectedStatus);
    setAssertBodyContains(sc.expectedInBody || "");

    if (scenarioId === "sc-get-products") {
      setHeaders("Content-Type: application/json");
      setBody("");
    } else if (scenarioId === "sc-post-login-valid") {
      setHeaders("Content-Type: application/json");
      setBody(JSON.stringify({ email: "tester@qa.com", password: "password123" }, null, 2));
    } else if (scenarioId === "sc-post-login-invalid") {
      setHeaders("Content-Type: application/json");
      setBody(JSON.stringify({ email: "tester@qa.com", password: "123" }, null, 2));
    } else if (scenarioId === "sc-post-checkout-valid") {
      setHeaders("Content-Type: application/json\nAuthorization: Bearer JWT-TOKEN-XYZ-123");
      setBody(JSON.stringify({ item_id: "book-001", quantity: 2 }, null, 2));
    } else if (scenarioId === "sc-post-checkout-unauth") {
      setHeaders("Content-Type: application/json");
      setBody(JSON.stringify({ item_id: "book-001", quantity: 2 }, null, 2));
    }
  };

  const handleSendRequest = () => {
    setIsRunning(true);
    setRunResult(null);

    setTimeout(() => {
      // Simulate real server logic parsing the inputs
      let responseStatus = 404;
      let responseBody: any = { error: "Not Found", message: "Alamat URL atau sumber tidak ditemukan." };
      const responseHeaders: { [key: string]: string } = {
        "Content-Type": "application/json",
        "Server": "nginx/1.24.0",
        "Connection": "keep-alive"
      };

      const parsedUrl = url.trim();

      // Check endpoints
      if (parsedUrl === "https://api.toko-qa.id/v1/products") {
        if (method === "GET") {
          responseStatus = 200;
          responseBody = [
            { id: "book-001", name: "buku_qa_mastery", title: "Buku Pintar QA Mastery Edition", price: 50000, stock: 120 },
            { id: "book-002", name: "buku_automation_basics", title: "Kunci Sukses Playwright Automation", price: 75000, stock: 45 }
          ];
        } else {
          responseStatus = 405;
          responseBody = { error: "Method Not Allowed", message: "Gunakan GET untuk mengambil data produk." };
        }
      } else if (parsedUrl === "https://api.toko-qa.id/v1/login") {
        if (method === "POST") {
          try {
            const parsedBody = JSON.parse(body);
            if (parsedBody.email === "tester@qa.com" && parsedBody.password === "password123") {
              responseStatus = 200;
              responseBody = {
                success: true,
                message: "Autentikasi berhasil",
                token: "JWT-TOKEN-XYZ-123",
                role: "QA_ENGINEER"
              };
            } else if (parsedBody.password && parsedBody.password.length < 6) {
              responseStatus = 400;
              responseBody = {
                success: false,
                error: "Bad Request",
                message: "Validasi gagal: Password minimal 6 karakter."
              };
            } else {
              responseStatus = 401;
              responseBody = {
                success: false,
                error: "Unauthorized",
                message: "Email atau password salah."
              };
            }
          } catch (e) {
            responseStatus = 400;
            responseBody = { error: "Bad Request", message: "Format JSON di Body tidak valid atau rusak." };
          }
        } else {
          responseStatus = 405;
          responseBody = { error: "Method Not Allowed", message: "Endpoint login hanya menerima request POST." };
        }
      } else if (parsedUrl === "https://api.toko-qa.id/v1/checkout") {
        if (method === "POST") {
          // Parse Headers
          const authHeader = headers.split("\n").find(h => h.toLowerCase().startsWith("authorization:"));
          const hasToken = authHeader && authHeader.includes("Bearer JWT-TOKEN-XYZ-123");

          if (!hasToken) {
            responseStatus = 401;
            responseBody = {
              success: false,
              error: "Unauthorized",
              message: "Keamanan kosong atau salah. Melampirkan token JWT valid pada header Authorization diwajibkan!"
            };
          } else {
            responseStatus = 201;
            responseBody = {
              success: true,
              order_id: "ORD-" + Math.floor(100000 + Math.random() * 900000),
              status: "SUCCESS",
              message: "Transaksi checkout sukses dimasukkan ke database."
            };
          }
        } else {
          responseStatus = 405;
          responseBody = { error: "Method Not Allowed", message: "Gunakan POST untuk membuat pesanan checkout." };
        }
      }

      // Assertions Evaluation
      const statusPassed = responseStatus === Number(assertStatus);
      
      const bodyStr = JSON.stringify(responseBody).toLowerCase();
      const searchVal = assertBodyContains.trim().toLowerCase();
      const bodyPassed = searchVal ? bodyStr.includes(searchVal) : true;

      const assertions = [
        {
          name: `Status Code matches expected: actual ${responseStatus} == expected ${assertStatus}`,
          passed: statusPassed
        },
        {
          name: `Response Body contains string: "${assertBodyContains}"`,
          passed: bodyPassed
        }
      ];

      const overallPassed = statusPassed && bodyPassed;

      setRunResult({
        status: responseStatus,
        headers: responseHeaders,
        body: responseBody,
        assertions,
        overallPassed
      });

      // If they passed, check if it matches the active target scenario
      const activeSc = TARGET_SCENARIOS.find(s => s.id === selectedScenarioId);
      if (activeSc && overallPassed && responseStatus === activeSc.expectedStatus) {
        // Double check url match
        if (parsedUrl === activeSc.expectedUrl && method === activeSc.method) {
          if (!passedScenarios.includes(selectedScenarioId)) {
            const updated = [...passedScenarios, selectedScenarioId];
            setPassedScenarios(updated);
            if (updated.length === TARGET_SCENARIOS.length) {
              onSuccess(200); // Bonus Points
            }
          }
        }
      }

      setIsRunning(false);
    }, 800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* LEFT COLUMN: Postman API workspace */}
      <div className="lg:col-span-8 flex flex-col space-y-4">
        {/* URL Bar */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-xl">
          <div className="flex gap-2">
            <select 
              value={method} 
              onChange={e => setMethod(e.target.value as any)}
              className={`font-mono font-bold text-xs p-2.5 rounded-lg border focus:outline-none ${
                method === "GET" 
                  ? "bg-emerald-950 text-emerald-300 border-emerald-700/60" 
                  : "bg-blue-950 text-blue-300 border-blue-700/60"
              }`}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
            <input 
              type="text" 
              value={url}
              onChange={e => setUrl(e.target.value)}
              placeholder="https://api.example.com/v1/..."
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg text-xs font-mono text-white p-2.5 focus:outline-none focus:border-slate-500"
            />
            <button 
              onClick={handleSendRequest}
              disabled={isRunning}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold text-xs px-5 rounded-lg flex items-center gap-1.5 cursor-pointer transition"
            >
              {isRunning ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Kirim
            </button>
          </div>
        </div>

        {/* Request Setup (Tabs headers & body) */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-xl flex-1 flex flex-col min-h-[400px]">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2 mb-4">
            <Layers className="w-4 h-4 text-blue-400" />
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Konfigurasi HTTP Request</h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
            {/* Headers Area */}
            <div className="flex flex-col">
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Headers (Satu per baris: Key: Value)</label>
              <textarea 
                value={headers}
                onChange={e => setHeaders(e.target.value)}
                rows={4}
                className="w-full flex-1 bg-slate-800 border border-slate-700 rounded-lg p-3 text-xs font-mono text-white focus:outline-none focus:border-slate-500"
              />
            </div>

            {/* Body Area */}
            <div className="flex flex-col">
              <label className="block text-[10px] uppercase tracking-wider text-slate-400 mb-1.5 font-semibold">Body Payload (Format JSON)</label>
              <textarea 
                value={body}
                disabled={method === "GET"}
                onChange={e => setBody(e.target.value)}
                rows={4}
                placeholder={method === "GET" ? "[Request GET tidak memerlukan Body payload]" : "{\n  \"key\": \"value\"\n}"}
                className={`w-full flex-1 border rounded-lg p-3 text-xs font-mono text-white focus:outline-none focus:border-slate-500 ${
                  method === "GET" ? "bg-slate-950 border-slate-850 text-slate-600" : "bg-slate-800 border-slate-700"
                }`}
              />
            </div>
          </div>

          {/* Test assertions config */}
          <div className="mt-5 border-t border-slate-800 pt-4 bg-slate-950/20 -mx-5 -mb-5 p-5 rounded-b-xl">
            <h5 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2.5">🛠️ Lembar Asersi Pengujian (Test Assertions)</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Assert HTTP Status Code Harus Sama Dengan:</label>
                <select 
                  value={assertStatus}
                  onChange={e => setAssertStatus(Number(e.target.value))}
                  className="bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-white w-full focus:outline-none"
                >
                  <option value={200}>200 OK</option>
                  <option value={201}>210 Created</option>
                  <option value={400}>400 Bad Request</option>
                  <option value={401}>401 Unauthorized</option>
                  <option value={404}>404 Not Found</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Assert Badan Respons Harus Mengandung Teks:</label>
                <input 
                  type="text" 
                  value={assertBodyContains}
                  onChange={e => setAssertBodyContains(e.target.value)}
                  placeholder="Misal: JWT-TOKEN atau error"
                  className="bg-slate-800 border border-slate-700 rounded p-1.5 text-xs text-white w-full focus:outline-none font-mono" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Target Scenarios list & Response Console */}
      <div className="lg:col-span-4 flex flex-col space-y-6">
        {/* Scenarios Target Board */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 shadow-xl">
          <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5">
            🎯 Target Uji API ({passedScenarios.length}/{TARGET_SCENARIOS.length})
          </h4>
          <div className="space-y-2.5">
            {TARGET_SCENARIOS.map(sc => {
              const passed = passedScenarios.includes(sc.id);
              const active = selectedScenarioId === sc.id;
              return (
                <div 
                  key={sc.id}
                  onClick={() => handleLoadScenarioTemplate(sc.id)}
                  className={`p-2.5 rounded-lg border text-left cursor-pointer transition ${
                    passed 
                      ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300" 
                      : active 
                        ? "bg-blue-950/30 border-blue-500 text-blue-200"
                        : "bg-slate-850 border-slate-800 text-slate-400 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold block truncate">{sc.name}</span>
                    {passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1" /> : null}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">{sc.objective}</p>
                  <div className="mt-2 flex items-center gap-1.5 font-mono text-[9px]">
                    <span className={`px-1 py-0.2 rounded text-[8px] font-bold ${
                      sc.method === "GET" ? "bg-emerald-900/40 text-emerald-400" : "bg-blue-900/40 text-blue-400"
                    }`}>{sc.method}</span>
                    <span className="text-slate-500 truncate">{sc.expectedUrl}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Server Response Console */}
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shadow-xl flex-1 flex flex-col min-h-[300px]">
          <h4 className="text-xs font-bold text-white mb-3 flex items-center gap-1.5 pb-2 border-b border-slate-800">
            <FileJson className="w-4 h-4 text-emerald-400" />
            HTTP Response Console
          </h4>

          {!runResult ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-4 text-slate-500 text-xs">
              <HelpCircle className="w-8 h-8 text-slate-500 opacity-20 mb-2" />
              Siap meluncurkan tes. Pilih skenario di atas, lalu tekan tombol 'Kirim' untuk melihat hasil.
            </div>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              {/* Status Header */}
              <div className="flex items-center justify-between bg-slate-850 p-2.5 rounded-lg border border-slate-800">
                <span className="text-xs font-semibold text-slate-400">STATUS CODE:</span>
                <span className={`font-mono text-sm font-bold px-2 py-0.5 rounded ${
                  runResult.status >= 200 && runResult.status < 300 ? "bg-emerald-950 text-emerald-400 border border-emerald-900" :
                  runResult.status >= 400 && runResult.status < 500 ? "bg-red-950 text-red-400 border border-red-900" :
                  "bg-slate-800 text-slate-300"
                }`}>
                  {runResult.status} {
                    runResult.status === 200 ? "OK" :
                    runResult.status === 201 ? "Created" :
                    runResult.status === 400 ? "Bad Request" :
                    runResult.status === 401 ? "Unauthorized" :
                    runResult.status === 404 ? "Not Found" : "Error"
                  }
                </span>
              </div>

              {/* JSON Body View */}
              <div className="flex-1">
                <span className="block text-[10px] uppercase text-slate-400 mb-1 font-semibold">Response Body (JSON)</span>
                <pre className="bg-slate-950 p-3 rounded-lg text-[11px] font-mono text-emerald-400 border border-slate-850 max-h-[160px] overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {JSON.stringify(runResult.body, null, 2)}
                </pre>
              </div>

              {/* Assertion Checklist results */}
              <div className="border-t border-slate-800 pt-3 mt-2">
                <span className="block text-[10px] uppercase text-slate-400 mb-2 font-semibold">Assertion Hasil Uji</span>
                <div className="space-y-1.5">
                  {runResult.assertions.map((as, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-[11px]">
                      {as.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                      )}
                      <span className={as.passed ? "text-slate-300" : "text-red-400 font-medium"}>
                        {as.name}
                      </span>
                    </div>
                  ))}
                </div>

                {runResult.overallPassed ? (
                  <div className="mt-3.5 p-2 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-[11px] rounded-lg text-center font-semibold">
                    🎉 SUCCESS: Seluruh assertion Anda lolos!
                  </div>
                ) : (
                  <div className="mt-3.5 p-2 bg-red-950/40 border border-red-500/30 text-red-300 text-[11px] rounded-lg text-center font-semibold">
                    ❌ FAILED: Asersi gagal, silakan cek kesesuaian URL/Method/Body.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
