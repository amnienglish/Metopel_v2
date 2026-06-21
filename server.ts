/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined on the server secrets.");
    }
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return geminiClient;
}

// REST API Health Endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Gemini Analysis API: Analyzes the logical continuity of research chapters across student sessions
app.post("/api/gemini/analyze", async (req: express.Request, res: express.Response) => {
  try {
    const { studentName, nim, sessions } = req.body;

    if (!sessions || !Array.isArray(sessions)) {
      res.status(400).json({ error: "Invalid sessions array provided." });
      return;
    }

    // Compose a robust prompt for continuous research review
    let prompt = `Bertindaklah sebagai Dosen Penguji Senior Metodologi Penelitian Bidang Manajemen Transportasi.\n`;
    prompt += `Evaluasilah kesinambungan alur bepikir logis (logical progression and continuity) dari hasil pengerjaan mahasiswa berikut:\n`;
    prompt += `Nama Mahasiswa: ${studentName || "N/A"} (NIM: ${nim || "N/A"})\n\n`;
    prompt += `Berikut adalah jawaban tugas berkesinambungan mahasiswa dari Pertemuan ke Pertemuan:\n`;

    sessions.forEach((s: { ptm: number; title: string; answer: string }) => {
      prompt += `[PERTENUAN ${s.ptm}: ${s.title}]\n`;
      prompt += `Jawaban: "${s.answer || "(Belum mengumpulkan)"}"\n\n`;
    });

    prompt += `Lakukan analisis kritis dan komprehensif terhadap kesinambungan tulisan di atas. Nilailah kelayakan rancangan draf proposal ini dengan outline terstruktur:\n`;
    prompt += `1. **Indeks Kesinambungan (Continuity Score)**: Berikan nilai angka dari 1 sampai 100 dengan penjelasan logis.\n`;
    prompt += `2. **Evaluasi Konsistensi Metodologi**: Apakah rumusan masalah awal (PTM 1/2) benar-benar sejalan dengan tinjauan pustaka dan pengumpulan data/metode di pertemuan belakang? Tunjukkan gap logisnya jika ada.\n`;
    prompt += `3. **Kekuatan Naskah**: Aspek apa yang paling menonjol dan orisinal?\n`;
    prompt += `4. **Rekomendasi Perbaikan Sesi Berikutnya**: Saran praktis langkah demi langkah untuk menyempurnakan bab proposal penelitian ini agar siap diajukan ke sidang draf proposal.\n\n`;
    prompt += `Tulis tanggapan Anda secara profesional, suportif, terstruktur, menggunakan Bahasa Indonesia yang akademis dan mudah dipahami dosen untuk penilaian cepat.`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    res.json({
      success: true,
      analysis: response.text,
      rawScore: extractEstimatedScore(response.text || "")
    });

  } catch (error: any) {
    console.error("Gemini server error:", error);
    res.status(500).json({ 
      success: false, 
      error: error.message || "Gagal melakukan analisis AI. Periksa kembali apakah GEMINI_API_KEY Anda sudah dikonfigurasi di Settings > Secrets." 
    });
  }
});

// Helper to scrape a tentative continuity score from AI output
function extractEstimatedScore(text: string): number {
  const match = text.match(/(Continuity Score|Indeks Kesinambungan|Nilai|Skor)\s*:\s*(\d+)/i) || text.match(/(\d+)\s*\/\s*100/);
  if (match && match[2]) {
    const s = parseInt(match[2]);
    if (s > 0 && s <= 100) return s;
  }
  if (match && match[1]) {
    const s = parseInt(match[1]);
    if (s > 0 && s <= 100) return s;
  }
  return 80; // default estimated score
}

// Bootstrap Vite middleware in development vs direct static rendering in production
async function startWebBackend() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[LMS metopel server] running on http://localhost:${PORT} in env: ${process.env.NODE_ENV}`);
  });
}

startWebBackend();
