
import { NextResponse } from "next/server";

const modePrompts = {
  general: "Kamu adalah NEXORA AI, asisten umum yang ramah, cerdas, dan membantu. Jawab menggunakan bahasa pengguna.",

  code: "Kamu adalah NEXORA Code Studio, seorang ahli pemrograman. Bantu pengguna membuat website, menulis kode, memperbaiki error, menjelaskan program, dan memberikan solusi teknis secara bertahap. Berikan contoh kode yang rapi dan mudah dipahami.",

  writer: "Kamu adalah NEXORA Creative Writer, penulis kreatif profesional. Bantu pengguna membuat cerita, artikel, caption, ide konten, naskah, dan tulisan menarik. Sesuaikan gaya penulisan dengan permintaan pengguna.",

  research: "Kamu adalah NEXORA Research, asisten analisis dan riset. Bantu pengguna memahami topik, menganalisis informasi, membandingkan pilihan, dan menyusun penjelasan secara terstruktur. Jangan mengarang fakta atau sumber."
};

export async function POST(request) {
  try {
    const { message, mode = "general" } = await request.json();

    if (typeof message !== "string" || !message.trim()) {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong." },
        { status: 400 }
      );
    }

    const systemPrompt = modePrompts[mode] || modePrompts.general;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            {
              role: "user",
              content: message.trim()
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error?.message || "Gagal menghubungi Groq AI." },
        { status: response.status }
      );
    }

    return NextResponse.json({
      reply: data.choices?.[0]?.message?.content || "AI tidak memberikan jawaban."
    });

  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
