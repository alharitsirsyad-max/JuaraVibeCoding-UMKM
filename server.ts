import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cleanJSONString(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(json)?([\s\S]*?)(```)?$/gi, "$2").trim();
  }
  return cleaned;
}

async function callGeminiWithRetry(params: {
  contents: string;
  config?: any;
}) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Kunci API Gemini tidak ditemukan. Harap tambahkan GEMINI_API_KEY di menu Settings > Secrets aplikasi Anda.");
  }

  const models = ["gemini-3.5-flash", "gemini-2.5-flash"];
  let lastError: any = null;

  for (const model of models) {
    try {
      console.log(`[UMKM.AI] Generating with ${model}...`);
      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });

      if (!response || !response.text) {
        throw new Error("Response was empty or invalid.");
      }

      return response;
    } catch (error: any) {
      lastError = error;
      const msg = error.message || String(error);
      console.warn(`[UMKM.AI] Model ${model} failed:`, msg);

      const status = error.status || error.code || (error.error && error.error.code);
      if (status === 400) {
        break;
      }
    }
  }

  const errMessage = lastError?.message || String(lastError);
  if (errMessage.includes("503") || errMessage.toLowerCase().includes("overloaded") || errMessage.toLowerCase().includes("demand") || errMessage.includes("UNAVAILABLE")) {
    throw new Error("Layanan AI sedang sibuk karena permintaan sangat tinggi. Silakan klik 'Coba Lagi' dalam beberapa detik.");
  }
  throw new Error(`Gagal menghubungi kecerdasan buatan: ${errMessage}`);
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Step 4A: Business Analysis
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { businessInput } = req.body;
    
    const prompt = `Kamu adalah konsultan branding dan marketing handal untuk UMKM Indonesia.
Analisis data bisnis berikut untuk menghasilkan kombinasi palette warna brand yang presisi dan unik (tidak boleh monoton) serta menentukan template visual yang paling cocok.

Data bisnis:
${JSON.stringify(businessInput, null, 2)}

ATURAN PALETTE WARNA BRAND:
Warna harus unik dan HARUS sesuai dengan tipe bisnis:
- Jika Kuliner/Makanan/Minuman: Ambil kombinasi warna earth tone (cokelat hangat, krem lembut, aksen merah bata, oranye hangat, hijau daun segar).
- Jika Jasa Profesional/Service: Ambil warna modern formal (navy blue, slate gray, teal, deep charcoal, abu muda).
- Jika Gadget / Elektronik: Ambil tema tech gelap bersinar (abu-abu gelap, electric blue neon, cyber green, cyan).
- Jika Butik Fashion/Lifestyle: Ambil warna monokrom mewah (hitam arang, putih pualam, aksen burgundy, muted gold, atau blush pink).
- Jika Bisnis Retail/Toko Umum lainnya: Ambil kombinasi warna cerah ramah bersahabat (putih bersih, hijau segar, kuning madu, abu muda).

ATURAN DETEKSI TEMPLATEID:
Wajib mendeteksi jenis bisnis secara akurat dan tentukan salah satu templateId berikut PERSIS:
- "kuliner-modern": Jika usahanya kuliner kontemporer, katering baru, kafe estetik, atau kedai kopi modern dengan menu kekinian.
- "kuliner-klasik": Jika usahanya rumah makan tradisional nusantara, warung tradisional legendaris, camilan pusaka warisan daerah.
- "jasa-profesional": Jika usahanya jasa service, reparasi, konsultasi, bimbingan belajar, barbershop/salon kecantikan, atau laundry.
- "produk-elektronik": Jika usahanya menjual HP, komputer, aksesoris gawai, charger, sparepart tech, atau alat-alat elektronik.
- "produk-fashion": Jika usahanya jualan baju, butik hijab, kaos distro, jaket, mukena, celana/rok, sepatu, atau tas trendi.
- "toko-umum": Jika usahanya toko kelontong, minimarket, toko sembako, mainan, toko bangunan, petshop, atau retail serba ada.

Kembalikan HANYA JSON tanpa teks lain, tanpa markdown backticks.
Kembalikan JSON dengan struktur ini PERSIS:
{
  "brandName": "nama brand yang menarik, kreatif dan mudah diingat",
  "slogan": "tagline singkat maksimal 8 kata",
  "targetSegment": "deskripsi target pelanggan",
  "tone": "tone komunikasi yang tepat (contoh: ramah, kasual, profesional, premium)",
  "usp": "1 kalimat unique selling point",
  "colors": {
    "primary": "#hex warna utama sesuai aturan brand di atas",
    "secondary": "#hex warna sekunder pendukung",
    "accent": "#hex warna aksen kontras yang memikat",
    "background": "#hex warna latar",
    "text": "#hex warna teks utama ber-kontras tinggi terhadap background"
  },
  "templateId": "kuliner-modern | kuliner-klasik | jasa-profesional | produk-elektronik | produk-fashion | toko-umum",
  "seoKeywords": ["keyword1", "keyword2", "keyword3"]
}`;

    const response = await callGeminiWithRetry({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const cleanedText = cleanJSONString(response.text);
    const data = JSON.parse(cleanedText);
    res.json(data);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "Gagal menganalisis bisnis. Silakan coba lagi." });
  }
});

// Step 4B: Website Content Generation
app.post("/api/ai/generate-content", async (req, res) => {
  try {
    const { businessInput, aiAnalysis } = req.body;

    const prompt = `Kamu adalah copywriter profesional untuk website UMKM Indonesia.
Berdasarkan data bisnis dan analisis brand berikut, buat konten lengkap untuk website.
Kembalikan HANYA JSON tanpa teks lain, tanpa markdown backticks.
Gunakan Bahasa Indonesia yang natural, hangat, dan sesuai tone yang sudah ditentukan.

CRITICAL NEGATIVE CONSTRAINTS — JANGAN PERNAH MELANGGAR ATURAN INI:
- KONTEN HARUS 100% RELEVAN DENGAN BIDANG BISNIS ASLI:
- JIKA BISNIS JASA (misal: Service AC, Sedot WC, Reparasi HP, Laundry, Salon): DILARANG KERAS MENULIS HEADLINE TERKAIT MAKANAN / KULINER ATAU DAFTAR MENU MAKANAN. Tulis headline seperti: "Service AC Bergaransi, Dingin & Hemat untuk Rumah Anda" dan daftar produk seperti "Cuci AC Split", "Isi Freon R32", "Perbaikan AC Bocor".
- JIKA BISNIS FASHION (misal: Toko Hijab, Distro Kaos, Butik Baju): DILARANG KERAS menggunakan contoh produk sembako atau kuliner. Berikan isi produk real fashion seperti: "Pashmina Silk Premium", "Voal Square Hijab", "Kaos Cotton Combed 30s".
- JIKA BISNIS ELEKTRONIK (misal: Toko Gawai/Laptop): berikan nama produk real seperti: "Laptop Core i5 Slim", "Mechanical Keyboard RGB Tech", "Charger Fast Charging 65W Type-C".

Data bisnis: ${JSON.stringify(businessInput)}
Analisis brand: ${JSON.stringify(aiAnalysis)}

ATURAN PENTING UNTUK PRODUK:
- Jika di dalam data bisnis ('businessInput.products') terdapat daftar produk/layanan dinamis yang di-isikan oleh user (berupa objek-objek dengan kriteria nama, harga, deskripsi), gunakan produk-produk itu PERSIS untuk field "products" di JSON output. Berikan tag "id" baru (seperti "p1", "p2", dst) jika belum ada.
- Jangan kurangi produk yang sudah dimasukkan oleh user. Pertahankan gambar produk ("image" atau "imageUrl") jika ada.
- Jika "businessInput.products" kosong atau tidak valid, buatlah minimal 3 produk alternatif yang sangat relevan dan menarik.

Kembalikan JSON dengan struktur ini PERSIS:
{
  "meta": {
    "title": "judul landing page untuk SEO menarik, max 60 karakter",
    "description": "deskripsi meta persuasif untuk Google Search, max 160 karakter"
  },
  "hero": {
    "headline": "headline utama kontekstual yang sangat kuat (maksimal 10 kata, relevan dengan jenis usaha)",
    "subheadline": "kalimat pendukung persuasif 1-2 kalimat untuk meyakinkan calon pelanggan",
    "ctaText": "teks tombol CTA yang relevan (misal: 'Pesan Sekarang', 'Hubungi Via WA', 'Konsultasi Gratis')"
  },
  "products": [
    { "id": "p1", "name": "nama produk/layanan", "description": "deskripsi detail keunggulan 1 kalimat", "price": "harga (contoh: 'Rp 150.000')", "image": "apabila di input user ada image/imageUrl sertakan di sini" }
  ],
  "about": {
    "title": "judul tentang kami yang menarik dan hangat",
    "body": "kisah latar belakang usaha, dedikasi pelayanan, atau jaminan kepuasan (2-3 kalimat hangat penuh ketulusan)"
  },
  "faq": [
    { "question": "pertanyaan spesifik pelanggan yang relevan dengan jenis bisnis ini", "answer": "jawaban singkat langsung meyakinkan" },
    { "question": "pertanyaan spesifik lainnya tentang pemesanan/garansi", "answer": "jawaban lugas solutif" },
    { "question": "pertanyaan spesifik pembeli ketiga", "answer": "jawaban singkat dan meyakinkan" }
  ],
  "contact": {
    "whatsapp": "${businessInput.whatsapp}",
    "address": "${businessInput.location}",
    "hours": "jam operasional realistis (contoh: 'Setiap Hari, 09:00 - 21:00')",
    "instagram": ""
  },
  "footer": {
    "tagline": "kalimat penutup hangat yang memperkuat kredibilitas"
  }
}`;

    const response = await callGeminiWithRetry({
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const cleanedText = cleanJSONString(response.text);
    const data = JSON.parse(cleanedText);
    res.json(data);
  } catch (error: any) {
    console.error("Generation Error:", error);
    res.status(500).json({ error: error.message || "Gagal membuat konten website. Silakan coba lagi." });
  }
});

// Regenerate Section
app.post("/api/ai/regenerate-section", async (req, res) => {
  try {
    const { section, businessInput, aiAnalysis } = req.body;
    
    let sectionPrompt = "";
    if (section === 'hero') {
      sectionPrompt = `Tulis ulang hero section untuk website bisnis ini.
Bisnis: ${JSON.stringify(businessInput)}
Brand: ${aiAnalysis.brandName}, tone: ${aiAnalysis.tone}
Kembalikan JSON: { "headline": "...", "subheadline": "...", "ctaText": "..." }`;
    } else if (section === 'products') {
      sectionPrompt = `Tulis ulang daftar produk (3 produk) untuk bisnis ini.
Bisnis: ${JSON.stringify(businessInput)}
Kembalikan JSON: [
  { "id": "p1", "name": "...", "description": "...", "price": "..." },
  { "id": "p2", "name": "...", "description": "...", "price": "..." },
  { "id": "p3", "name": "...", "description": "...", "price": "..." }
]`;
    } else if (section === 'about') {
      sectionPrompt = `Tulis ulang section 'Tentang Kami' untuk bisnis ini.
Bisnis: ${JSON.stringify(businessInput)}
Kembalikan JSON: { "title": "...", "body": "..." }`;
    } else if (section === 'faq') {
      sectionPrompt = `Buat 3 pertanyaan FAQ baru yang relevan untuk bisnis ini.
Bisnis: ${JSON.stringify(businessInput)}
Kembalikan JSON: [
  { "question": "...", "answer": "..." },
  { "question": "...", "answer": "..." },
  { "question": "...", "answer": "..." }
]`;
    } else {
      return res.status(400).json({ error: "Section not supported" });
    }

    const response = await callGeminiWithRetry({
      contents: sectionPrompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const cleanedText = cleanJSONString(response.text);
    const data = JSON.parse(cleanedText);
    res.json(data);
  } catch (error: any) {
    console.error("Regeneration Error:", error);
    res.status(500).json({ error: error.message || "Gagal generate ulang section." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
