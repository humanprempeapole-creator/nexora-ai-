
"use client";

import { useState } from "react";
import {
  Sparkles,
  Send,
  Menu,
  Plus,
  Code,
  PenTool,
  Search,
  Bot,
  X,
  History,
  Settings,
  MessageSquare,
  ChevronRight
} from "lucide-react";

const modes = [
  {
    id: "general",
    name: "AI Assistant",
    description: "Asisten pintar untuk segala kebutuhan.",
    icon: Bot
  },
  {
    id: "code",
    name: "Code Studio",
    description: "Teman coding, programmer, dan developer.",
    icon: Code
  },
  {
    id: "writer",
    name: "Creative Writer",
    description: "Buat cerita, artikel, dan ide kreatif.",
    icon: PenTool
  },
  {
    id: "research",
    name: "Research",
    description: "Bantu analisis dan riset berbagai topik.",
    icon: Search
  }
];

export default function Home() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMode, setActiveMode] = useState("general");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const currentMode =
    modes.find((mode) => mode.id === activeMode) || modes[0];

  function changeMode(mode) {
    setActiveMode(mode);
    setChat([]);
    setSidebarOpen(false);
  }

  function newChat() {
    setChat([]);
    setMessage("");
    setSidebarOpen(false);
  }

  async function sendMessage() {
    if (!message.trim() || loading) return;

    const question = message.trim();
    const selectedMode = activeMode;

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
          mode: selectedMode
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
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Sparkles />
          </div>
          <h2>NEXORA AI</h2>
          <button
            className="close-sidebar"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          >
            <X />
          </button>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus />
          <span>New Chat</span>
        </button>

        <p className="sidebar-label">YOUR WORKSPACE</p>

        <div className="mode-list">
          {modes.map((mode) => {
            const Icon = mode.icon;

            return (
              <button
                key={mode.id}
                className={`mode-button ${
                  activeMode === mode.id ? "active" : ""
                }`}
                onClick={() => changeMode(mode.id)}
              >
                <Icon />
                <span>{mode.name}</span>
                {activeMode === mode.id && (
                  <ChevronRight className="mode-arrow" />
                )}
              </button>
            );
          })}
        </div>

        <p className="sidebar-label">YOUR SPACE</p>

        <button className="side-link" onClick={newChat}>
          <MessageSquare />
          <span>Chat Baru</span>
        </button>

        <button
          className="side-link"
          onClick={() => alert("Fitur riwayat chat akan kita buat berikutnya.")}
        >
          <History />
          <span>Riwayat Chat</span>
        </button>

        <div className="sidebar-bottom">
          <button
            className="side-link"
            onClick={() => alert("Pengaturan akan kita buat berikutnya.")}
          >
            <Settings />
            <span>Pengaturan</span>
          </button>

          <div className="user-profile">
            <div className="user-avatar">N</div>
            <div>
              <b>NEXORA User</b>
              <small>Personal Workspace</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu"
            >
              <Menu />
            </button>
            <div>
              <b>NEXORA AI</b>
              <small>{currentMode.name}</small>
            </div>
          </div>

          <div className="online-status">
            <span className="online-dot" />
            Online
          </div>
        </header>

        <div className="conversation">
          {chat.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon">
                <Sparkles size={32} />
              </div>

              <p className="welcome-eyebrow">
                YOUR INTELLIGENT WORKSPACE
              </p>

              <h1>
                Imagine more.
                <br />
                <span>Create with NEXORA.</span>
              </h1>

              <p className="welcome-description">
                {currentMode.description}
              </p>

              <div className="welcome-mode">
                <currentMode.icon size={17} />
                <span>Mode: {currentMode.name}</span>
              </div>

              <div className="suggestion-list">
                {activeMode === "code" ? (
                  <>
                    <button onClick={() => setMessage("Bantu saya membuat website modern dengan React.")}>
                      Buat website React
                    </button>
                    <button onClick={() => setMessage("Jelaskan cara memperbaiki error JavaScript.")}>
                      Perbaiki kode
                    </button>
                  </>
                ) : activeMode === "writer" ? (
                  <>
                    <button onClick={() => setMessage("Buatkan cerita inspiratif yang menarik.")}>
                      Buat cerita
                    </button>
                    <button onClick={() => setMessage("Bantu saya menulis artikel profesional.")}>
                      Tulis artikel
                    </button>
                  </>
                ) : activeMode === "research" ? (
                  <>
                    <button onClick={() => setMessage("Bantu saya menganalisis teknologi AI.")}>
                      Analisis teknologi AI
                    </button>
                    <button onClick={() => setMessage("Jelaskan sebuah topik secara mendalam.")}>
                      Pelajari sebuah topik
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setMessage("Apa saja yang bisa kamu bantu?")}>
                      Kenali NEXORA AI
                    </button>
                    <button onClick={() => setMessage("Bantu saya membuat rencana belajar.")}>
                      Buat rencana belajar
                    </button>
                  </>
                )}
              </div>
            </div>
          ) : (
            chat.map((item, index) => (
              <div
                className={"message " + item.role}
                key={index}
              >
                <b>
                  {item.role === "user" ? "YOU" : "NEXORA AI"}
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
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={`Message ${currentMode.name}...`}
          />

          <button
            onClick={sendMessage}
            disabled={loading || !message.trim()}
            aria-label="Kirim pesan"
          >
            <Send />
          </button>
        </div>

        <p className="footer-note">
          NEXORA AI can make mistakes. Check important information.
        </p>
      </section>
    </main>
  );
}


  
