/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parser for body request
app.use(express.json());

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
const apiKey = process.env.GEMINI_API_KEY;

if (apiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API client:", err);
  }
} else {
  console.log("No GEMINI_API_KEY found. AI Mentor will run in offline simulation mode.");
}

// AI QA Mentor Endpoint
app.post("/api/ai-mentor", async (req, res) => {
  const { prompt, context } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required." });
  }

  // Fallback responses if Gemini is not configured/offline
  if (!ai) {
    const offlineResponses = [
      "Sebagai mentor QA offline: Pastikan Anda selalu menguji nilai batas (boundary) karena di sanalah 80% bug matematika pengembang bersarang!",
      "Tips Praktis: Tulislah langkah pemicu bug (Steps to Reproduce) secara berurutan agar developer di tim Anda bisa menyelesaikannya dalam waktu kurang dari 5 menit.",
      "Mengenal POM: Page Object Model sangat berguna saat mengotomasi aplikasi yang dinamis. Pisahkan elemen UI locator Anda dari asersi utama pengujian.",
      "Mengenal API: Dalam pengujian API, status code 400 berarti Bad Request (kesalahan klien pada body/parameter), sedangkan 500 berarti kesalahan server (backend crash/bug).",
      "Kunci Sukses QA: Menjadi QA yang hebat berarti memiliki empati tinggi terhadap pengguna akhir. Selalu prioritaskan kemudahan penggunaan aplikasi (Usability)."
    ];
    const randomResponse = offlineResponses[Math.floor(Math.random() * offlineResponses.length)];
    return res.json({ 
      text: `${randomResponse}\n\n*(Catatan: Mode Offline Aktif. Sambungkan ke server kunci API Gemini untuk mengobrol penuh dengan Asisten Mentor AI)*` 
    });
  }

  try {
    // Construct robust system prompt in Indonesian
    const systemInstruction = `
      Anda adalah seorang Senior Software Quality Assurance (QA) Engineer dan Mentor Ahli QA bernama "Rian".
      Tugas Anda adalah membimbing pengguna belajar QA dari tingkat pemula sampai mahir.
      Jawab pertanyaan pengguna secara profesional, ramah, mudah dipahami (jargon-free jika memungkinkan), dan berikan contoh riil (test cases, code, query) sesuai kebutuhan.
      Selalu berbicara dalam Bahasa Indonesia.
      Format jawaban Anda dengan Markdown yang elegan dan rapi.
    `;

    const fullPrompt = context 
      ? `Konteks Belajar Aktif: ${context}\n\nPertanyaan Pengguna: ${prompt}`
      : prompt;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: fullPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return res.status(500).json({ 
      error: "Internal Server Error", 
      message: error.message || "Gagal berkomunikasi dengan asisten AI." 
    });
  }
});

// Setup static files or Vite middleware
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with Vite hot middleware
    console.log("Running in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production mode serving built assets
    console.log("Running in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
