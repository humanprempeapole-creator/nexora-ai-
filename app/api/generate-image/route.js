
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const apiToken = process.env.CLOUDFLARE_API_TOKEN;

    if (!accountId || !apiToken) {
      return NextResponse.json(
        { error: "Konfigurasi Cloudflare belum lengkap." },
        { status: 500 }
      );
    }

    const { prompt, style } = await request.json();

    if (
      typeof prompt !== "string" ||
      !prompt.trim()
    ) {
      return NextResponse.json(
        { error: "Deskripsi gambar harus diisi." },
        { status: 400 }
      );
    }

    if (prompt.length > 2000) {
      return NextResponse.json(
        { error: "Deskripsi maksimal 2000 karakter." },
        { status: 400 }
      );
    }

    const finalPrompt = style
      ? `${prompt.trim()}. Visual style: ${style}.`
      : prompt.trim();

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: finalPrompt
        })
      }
    );

    const contentType =
      response.headers.get("content-type") || "";

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      const message =
        errorData.errors?.[0]?.message ||
        errorData.error ||
        "Cloudflare gagal membuat gambar.";

      return NextResponse.json(
        { error: message },
        { status: response.status }
      );
    }

    let imageBase64 = "";

    if (contentType.includes("application/json")) {
      const data = await response.json();

      const result = data.result;

      imageBase64 =
        typeof result === "string"
          ? result
          : result?.image || data.image || "";

      if (data.success === false || !imageBase64) {
        throw new Error(
          "Cloudflare tidak mengembalikan gambar."
        );
      }
    } else if (contentType.startsWith("image/")) {
      const buffer = Buffer.from(
        await response.arrayBuffer()
      );

      imageBase64 = buffer.toString("base64");
    } else {
      throw new Error(
        "Format gambar dari Cloudflare tidak dikenali."
      );
    }

    return NextResponse.json({
      success: true,
      image: `data:image/jpeg;base64,${imageBase64}`
    });

  } catch (error) {
    console.error("Cloudflare Image Error:", error);

    return NextResponse.json(
      {
        error:
          error.message ||
          "Terjadi kesalahan saat membuat gambar."
      },
      { status: 500 }
    );
  }
}
