
"use client";

import { useState } from "react";
import {
  Sparkles,
  Send,
  Menu,
  Plus,
  Code,
  PenTool,
  Search
} from "lucide-react";

export default function Home() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);

  async function sendMessage() {
    if (!message.trim() || loading) return;

    const question = message.trim();

    setMessage("");
    setChat((prev) => [
      ...prev,
      { role: "user", content: question }
    ]);

    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: question,
          mode: "general"
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan.");
      }

      setChat((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply
        }
      ]);
    } catch (error) {
      setChat((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error: " + error.message
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app">
      <aside className="sidebar">
        <h2>
          <Sparkles /> NEXORA AI
        </h2>

        <button onClick={() => setChat([])}>
          <Plus /> New Chat
        </button>

        <p>YOUR WORKSPACE</p>

        <div><Sparkles /> AI Assistant</div>
        <div><Code /> Code Studio</div>
        <div><PenTool /> Creative Writer</div>
        <div><Search /> Research</div>
      </aside>

      <section className="main">
        <header>
          <Menu />
          <b>NEXORA AI</b>
          <span>● Online</span>
        </header>

        <div className="conversation">
          {chat.length === 0 ? (
            <div className="welcome">
              <Sparkles size={45} />
              <h1>
                Imagine more.
                <br />
                <span>Create with NEXORA.</span>
              </h1>
              <p>Your intelligent AI workspace.</p>
            </div>
          ) : (
            chat.map((item, index) => (
              <div
                className={"message " + item.role}
                key={index}
              >
                <b>
                  {item.role === "user"
                    ? "YOU"
                    : "NEXORA AI"}
                </b>
                <p>{item.content}</p>
              </div>
            ))
          )}

          {loading && (
            <p className="typing">
              NEXORA sedang berpikir...
            </p>
          )}
        </div>

        <div className="composer">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey
              ) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Message NEXORA AI..."
          />

          <button
            onClick={sendMessage}
            disabled={loading || !message.trim()}
            aria-label="Kirim pesan"
          >
            <Send />
          </button>
        </div>
      </section>
    </main>
  );
}



  