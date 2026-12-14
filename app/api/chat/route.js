
import { NextResponse } from "next/server";

const modePrompts = {
  general:
    "Kamu adalah NEXORA AI, asisten umum yang ramah, cerdas, dan membantu. Jawab menggunakan bahasa pengguna.",

  code:
    "Kamu adalah NEXORA Code Studio, ahli pemrograman. Bantu pengguna membuat website, menulis kode, memperbaiki error, dan menganalisis gambar kode.",

  writer:
    "Kamu adalah NEXORA Creative Writer, penulis kreatif profesional. Bantu pengguna membuat cerita, artikel, caption, dan tulisan menarik.",

  research:
    "Kamu adalah NEXORA Research, asisten riset profesional. Gunakan hasil pencarian web yang diberikan untuk menjawab secara akurat. Jangan mengarang fakta atau sumber."
};

export async function POST(request) {
  try {
    const {
      message = "",
      mode = "general",
      images = []
    } = await request.json();

    if (typeof message !== "string") {
      return NextResponse.json(
        { error: "Format pesan tidak valid." },
        { status: 400 }
      );
    }

    if (!Array.isArray(images) || images.length > 3) {
      return NextResponse.json(
        { error: "Maksimal 3 gambar dalam satu pesan." },
        { status: 400 }
      );
    }

    if (!message.trim() && images.length === 0) {
      return NextResponse.json(
        { error: "Pesan atau gambar harus diisi." },
        { status: 400 }
      );
    }

    for (const image of images) {
      if (
        typeof image !== "string" ||
        !/^data:image\/(jpeg|png|webp);base64,/i.test(image) ||
        image.length > 7_000_000
      ) {
        return NextResponse.json(
          { error: "Format gambar tidak valid atau ukuran terlalu besar." },
          { status: 400 }
        );
      }
    }

    const hasImages = images.length > 0;
    const shouldSearch =
      mode === "research" && message.trim().length > 0;

    let searchContext = "";
    let sources = [];

    // WEB SEARCH DENGAN TAVILY
    if (shouldSearch) {
      if (!process.env.TAVILY_API_KEY) {
        return NextResponse.json(
          { error: "TAVILY_API_KEY belum dikonfigurasi." },
          { status: 500 }
        );
      }

      const searchResponse = await fetch(
        "https://api.tavily.com/search",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.TAVILY_API_KEY}`
          },
          body: JSON.stringify({
            query: message.trim().slice(0, 400),
            search_depth: "basic",
            topic: "general",
            max_results: 5,
            include_answer: true
          })
        }
      );

      const searchData = await searchResponse.json();

      if (!searchResponse.ok) {
        return NextResponse.json(
          {
            error:
              searchData.detail ||
              searchData.message ||
              "Pencarian web gagal."
          },
          { status: searchResponse.status }
        );
      }

      sources = (searchData.results || []).map(item => ({
        title: item.title,
        url: item.url,
        content: item.content
      }));

      searchContext = `
HASIL PENCARIAN WEB:

Ringkasan Tavily:
${searchData.answer || "Tidak tersedia."}

Detail sumber:
${sources.map((item, index) => `
[${index + 1}] ${item.title}
URL: ${item.url}
Informasi: ${item.content}
`).join("\n")}

ATURAN:
- Gunakan informasi pencarian sebagai referensi.
- Jangan mengarang fakta atau sumber.
- Jika informasi tidak cukup, katakan dengan jujur.
- Cantumkan nomor sumber seperti [1] atau [2] pada klaim yang relevan.
- Jawab dalam bahasa Indonesia jika pengguna memakai bahasa Indonesia.
`;
    }

    const visionPrompt = hasImages
      ? `
ATURAN ANALISIS GAMBAR:
1. Amati gambar dengan teliti.
2. Jelaskan objek dan detail yang benar-benar terlihat.
3. Jangan mengarang identitas karakter.
4. Jika tidak yakin, katakan belum dapat dipastikan.
5. Bedakan fakta visual dan dugaan.
`
      : "";

    const basePrompt =
      modePrompts[mode] || modePrompts.general;

    const systemPrompt = `
${basePrompt}

${visionPrompt}

${searchContext}
`;

    const userContent = hasImages
      ? [
          {
            type: "text",
            text:
              message.trim() ||
              "Tolong analisis dan jelaskan gambar ini."
          },
          ...images.map(image => ({
            type: "image_url",
            image_url: { url: image }
          }))
        ]
      : message.trim();

    // GROQ AI
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: hasImages
            ? "qwen/qwen3.8-27b"
            : "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            {
              role: "user",
              content: userContent
            }
          ],
          max_completion_tokens: 2048,
          temperature: 0.2
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data.error?.message ||
            "Gagal menghubungi Groq AI."
        },
        { status: response.status }
      );
    }

    let reply =
      data.choices?.[0]?.message?.content ||
      "AI tidak memberikan jawaban.";

    // TAMBAHKAN TAUTAN SUMBER
    if (sources.length > 0) {
      reply += "\n\n**Sumber web:**\n";

      reply += sources.map((item, index) =>
        `[${index + 1}] [${item.title}](${item.url})`
      ).join("\n");
    }

    return NextResponse.json({
      reply,
      searched: shouldSearch,
      sources
    });

  } catch (error) {
    return NextResponse.json(
      {
        error:
          error.message ||
          "Terjadi kesalahan server."
      },
      { status: 500 }
    );
  }
}
