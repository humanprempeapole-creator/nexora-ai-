
import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { query } = await request.json();

    if (
      typeof query !== "string" ||
      !query.trim() ||
      query.length > 400
    ) {
      return NextResponse.json(
        { error: "Masukkan pencarian maksimal 400 karakter." },
        { status: 400 }
      );
    }

    const apiKey = process.env.TAVILY_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "TAVILY_API_KEY belum dikonfigurasi." },
        { status: 500 }
      );
    }

    const response = await fetch(
      "https://api.tavily.com/search",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          query: query.trim(),
          search_depth: "basic",
          topic: "general",
          max_results: 5,
          include_answer: true
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data.detail ||
            data.message ||
            "Pencarian Tavily gagal."
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      success: true,
      query: data.query,
      answer: data.answer || "",
      results: (data.results || []).map(item => ({
        title: item.title,
        url: item.url,
        content: item.content,
        score: item.score
      }))
    });

  } catch (error) {
    return NextResponse.json(
      {
        error: error.message || "Terjadi kesalahan server."
      },
      { status: 500 }
    );
  }
}
