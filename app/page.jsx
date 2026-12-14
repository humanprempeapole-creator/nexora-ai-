
"use client";

import { useEffect, useState, useRef } from "react";
import {
  Sparkles, Send, Menu, Plus, Code, PenTool, Search,
  Bot, X, History, Settings, MessageSquare, ChevronRight,
  Trash2, ImagePlus, Mic, MicOff, Download
} from "lucide-react";
const modes = [
  { id: "general", name: "AI Assistant", description: "Asisten pintar untuk segala kebutuhan.", icon: Bot },
  { id: "code", name: "Code Studio", description: "Teman coding, programmer, dan developer.", icon: Code },
  { id: "writer", name: "Creative Writer", description: "Buat cerita, artikel, dan ide kreatif.", icon: PenTool },
  { id: "research", name: "Research", description: "Bantu analisis dan riset berbagai topik.", icon: Search }
];

export default function Home() {
  const [message, setMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const fileInputRef = useRef(null); 
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [activeMode, setActiveMode] = useState("general");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState("dark");
  const [isListening, setIsListening] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageStyle, setImageStyle] = useState("Realistic");
  const recognitionRef = useRef(null);

  


function toggleVoiceInput() {
  if (recognitionRef.current) {
    recognitionRef.current.stop();
    return;
  }

  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    alert("Browser tidak mendukung Voice Input. Gunakan Chrome terbaru.");
    return;
  }

  const recognition = new SpeechRecognition();
  const initialMessage = message.trim();

  let receivedSpeech = false;
  let voiceError = "";

  recognition.lang = "id-ID";
  recognition.continuous = false;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    setIsListening(true);
  };

  recognition.onresult = (event) => {
    const transcript = Array.from(event.results)
      .filter(result => result.isFinal)
      .map(result => result[0].transcript)
      .join(" ")
      .trim();

    if (transcript) {
      receivedSpeech = true;

      setMessage(
        [initialMessage, transcript].filter(Boolean).join(" ")
      );
    }
  };

  recognition.onerror = (event) => {
    voiceError = event.error;
    console.log("NEXORA Voice Error:", event.error);

    const errors = {
      "not-allowed": "Izin mikrofon ditolak. Periksa izin Chrome.",
      "no-speech": "Suara tidak terdeteksi. Coba berbicara lebih jelas.",
      "network": "Pengenalan suara gagal terhubung. Periksa internet.",
      "audio-capture": "Mikrofon tidak tersedia atau sedang digunakan.",
      "service-not-allowed": "Layanan pengenalan suara tidak diizinkan."
    };

    if (event.error !== "aborted") {
      alert(errors[event.error] || "Voice Error: " + event.error);
    }
  };

  recognition.onend = () => {
    setIsListening(false);
    recognitionRef.current = null;

    if (!receivedSpeech && !voiceError) {
      alert("Belum ada suara yang berhasil dikenali. Coba bicara lagi.");
    }
  };

  recognitionRef.current = recognition;

  try {
    recognition.start();
  } catch (error) {
    console.log("Mic start error:", error);
    recognitionRef.current = null;
    setIsListening(false);
    alert("Gagal memulai mikrofon: " + error.message);
  }
}


  // Fungsi memilih gambar
  async function handleImageSelect(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";

    if (attachments.length + files.length > 3) {
      alert("Maksimal 3 gambar dalam satu pesan.");
      return;
    }

    const validFiles = files.filter(file => {
      const validType = [
        "image/jpeg",
        "image/png",
        "image/webp"
      ].includes(file.type);

      if (!validType || file.size > 5 * 1024 * 1024) {
        alert("Gunakan JPG, PNG, atau WebP maksimal 5 MB.");
        return false;
      }

      return true;
    });

    const newImages = await Promise.all(
      validFiles.map(file => new Promise(resolve => {
        const reader = new FileReader();

        reader.onload = () => resolve({
          id: `${Date.now()}-${Math.random()}`,
          name: file.name,
          data: reader.result
        });

        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      }))
    );

    setAttachments(prev => [
      ...prev,
      ...newImages.filter(Boolean)
    ]);
  }

  // Fungsi menghapus gambar
  function removeAttachment(id) {
    setAttachments(prev =>
      prev.filter(image => image.id !== id)
    );
  }

// Memuat riwayat dan tema dari browser
useEffect(() => {
  try {
    const saved = localStorage.getItem("nexora_chats");
    if (saved) setChats(JSON.parse(saved));

    const savedTheme = localStorage.getItem("nexora_theme");
 
    if (savedTheme) setTheme(savedTheme);
  } catch (error) {
    console.error("Gagal memuat data:", error);
  }

  setReady(true);
}, []);

// Animasi pembuka NEXORA
useEffect(() => {
  const timer = setTimeout(() => {
    setShowIntro(false);
  }, 2800);

  return () => clearTimeout(timer);
}, []);

// Menyimpan riwayat secara otomatis
useEffect(() => {
  if (ready) {
    try {
      const safeChats = chats.map(chat => ({
        ...chat,
        messages: chat.messages.map(msg => ({
          ...msg,
          images: []
        }))
      }));

      localStorage.setItem(
        "nexora_chats",
        JSON.stringify(safeChats)
      );
    } catch (error) {
      console.error("Gagal menyimpan riwayat:", error);
    }
  }
}, [chats, ready]);

// Menyimpan tema secara otomatis
useEffect(() => {
  if (ready) {
    localStorage.setItem("nexora_theme", theme);
  }
}, [theme, ready]);


  const currentMode = modes.find(m => m.id === activeMode) || modes[0];
  const CurrentModeIcon = currentMode.icon;

  const activeChat = chats.find(c => c.id === activeChatId);
  const chat = activeChat?.messages || [];

  function newChat() {
    setActiveChatId(null);
    setMessage("");
    setLoading(false);
    setSidebarOpen(false);
  }

  function changeMode(mode) {
    setActiveMode(mode);
    newChat();
  }

  function openChat(item) {
    setActiveChatId(item.id);
    setActiveMode(item.mode);
    setMessage("");
    setSidebarOpen(false);
  }

  function deleteChat(id) {
    if (!confirm("Hapus percakapan ini?")) return;

    setChats(prev => prev.filter(c => c.id !== id));

    if (activeChatId === id) {
      setActiveChatId(null);
    }
  }
  function renameChat(id) {
    const chat = chats.find(item => item.id === id);
    if (!chat) return;

    const newTitle = prompt("Masukkan nama chat baru:", chat.title);
    if (newTitle && newTitle.trim()) {
      setChats(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, title: newTitle.trim() }
            : item
        )
      );
    }
  }


  async function sendMessage() {
    if ((!message.trim() && attachments.length === 0) || loading) return;

    const question = message.trim();
    const selectedMode = activeMode;
    const chatId = activeChatId || Date.now().toString();
    const images = attachments.map(image => image.data);

    const userMessage = {
      role: "user",
      content: question,
      images
    };

    setMessage("");
    setAttachments([]);
    setLoading(true);

    setChats(prev => {
      const existing = prev.find(c => c.id === chatId);

      if (existing) {
        return prev.map(c =>
          c.id === chatId
            ? {
                ...c,
                messages: [...c.messages, userMessage],
                updatedAt: Date.now()
              }
            : c
        );
      }

      return [
        {
          id: chatId,
          title: (question || "Analisis gambar").slice(0, 45),
          mode: selectedMode,
          messages: [userMessage],
          updatedAt: Date.now()
        },
        ...prev
      ];
    });

    setActiveChatId(chatId);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          mode: selectedMode,
          images
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan.");
      }

      setChats(prev => prev.map(c =>
        c.id === chatId
          ? {
              ...c,
              messages: [
                ...c.messages,
                { role: "assistant", content: data.reply }
              ],
              updatedAt: Date.now()
            }
          : c
      ));

    } catch (error) {
      setChats(prev => prev.map(c =>
        c.id === chatId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  role: "assistant",
                  content: "Error: " + error.message
                }
              ]
            }
          : c
      ));

    } finally {
      setLoading(false);
    }
  }

  async function generateImage() {
    const prompt = message.trim();

    if (!prompt || imageLoading) return;

    const chatId = activeChatId || Date.now().toString();

    setImageLoading(true);
    setMessage("");

    const userMessage = {
      role: "user",
      content: "🎨 Buat gambar: " + prompt
    };

    setChats(prev => {
      const existing = prev.find(c => c.id === chatId);

      if (existing) {
        return prev.map(c =>
          c.id === chatId
            ? {
                ...c,
                messages: [...c.messages, userMessage],
                updatedAt: Date.now()
              }
            : c
        );
      }

      return [{
        id: chatId,
        title: prompt.slice(0, 45),
        mode: activeMode,
        messages: [userMessage],
        updatedAt: Date.now()
      }, ...prev];
    });

    setActiveChatId(chatId);

    try {
      const response = await fetch("/api/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
          style: imageStyle
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal membuat gambar.");
      }

      setChats(prev => prev.map(c =>
        c.id === chatId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  role: "assistant",
                  generatedImage: data.image
                }
              ],
              updatedAt: Date.now()
            }
          : c
      ));

    } catch (error) {
      setChats(prev => prev.map(c =>
        c.id === chatId
          ? {
              ...c,
              messages: [
                ...c.messages,
                {
                  role: "assistant",
                  content: "Gagal membuat gambar: " + error.message
                }
              ]
            }
          : c
      ));
    } finally {
      setImageLoading(false);
    }
  }

  return (
<main className={`app ${theme === "light" ? "light-theme" : "dark-theme"}`}>
      
      {showIntro && (
    <div className="nexora-splash">
      <div className="splash-content">
        <div className="splash-logo">
          <Sparkles size={42} />
        </div>

        <h1>NEXORA</h1>
        <p>ARTIFICIAL INTELLIGENCE</p>

        <div className="splash-line"></div>

        <span>YOUR INTELLIGENT WORKSPACE</span>
      </div>
    </div>
  )}

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon"><Sparkles /></div>
          <h2>NEXORA AI</h2>
          <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus /><span>New Chat</span>
        </button>

        <p className="sidebar-label">YOUR WORKSPACE</p>

        <div className="mode-list">
          {modes.map(mode => {
            const Icon = mode.icon;
             return (
              <button
                key={mode.id}
                className={`mode-button ${activeMode === mode.id ? "active" : ""}`}
                onClick={() => changeMode(mode.id)}
              >
                <Icon />
                <span>{mode.name}</span>
                {activeMode === mode.id && <ChevronRight className="mode-arrow" />}
              </button>
            );
          })}
        </div>

        <p className="sidebar-label">YOUR SPACE</p>

        <button className="side-link" onClick={newChat}>
          <MessageSquare /><span>Chat Baru</span>
        </button>

        <div className="side-link">
          <History /><span>Riwayat Chat</span>
        </div>

        <div className="history-list">
          {chats.length === 0 ? (
            <small className="history-empty">Belum ada riwayat chat</small>
          ) : (
            chats.map(item => (
              <div
                key={item.id}
                className={`history-item ${activeChatId === item.id ? "active" : ""}`}
              >
                <button className="history-open" onClick={() => openChat(item)}>
                  <MessageSquare size={15} />
                  <span>{item.title}</span>
                </button>
               <button
               className="history-rename"
                 onClick={() => renameChat(item.id)}
                 aria-label="Ubah nama percakapan"
                >
                  ✏️
                </button>
                <button
                  className="history-delete"
                  onClick={() => deleteChat(item.id)}
                  aria-label="Hapus percakapan"
                >
                  <Trash2 size={15} />                </button>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-bottom">
<button
  className="side-linkphoto-editor-nav"
  onClick={() => window.location.href = "/photo-editor"}
>
  <span>🎨</span>
  <span>AI Photo Editor</span>
</button>
          <button className="side-link" onClick={() =>setSettingsOpen(true)}>
            <Settings /><span>Pengaturan</span>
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
      
{settingsOpen && (
  <div className="settings-overlay">
    <div className="settings-panel">
      <div className="settings-header">
        <h2>Pengaturan NEXORA AI</h2>
        <button onClick={() => setSettingsOpen(false)}>
          ✕
        </button>
      </div>

      <div className="settings-content">
        <h3>Profil Pengguna</h3>
        <p>NEXORA User</p>

        <h3>Tampilan</h3>

        <div className="theme-options">
          <button
            className={theme === "dark" ? "theme-option active" : "theme-option"}
            onClick={() => setTheme("dark")}
          >
            🌙 Dark Mode
          </button>

          <button
            className={theme === "light" ? "theme-option active" : "theme-option"}
            onClick={() => setTheme("light")}
          >
            ☀️ Light Mode
          </button>
        </div>

        <h3>Bahasa</h3>
        <p>Bahasa Indonesia</p>

        <h3>Tentang NEXORA</h3>
        <p>AI Intelligent Workspace</p>
      </div>
    </div>
  </div>
)}

      <section className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <div>
              <b>NEXORA AI</b>
              <small>{currentMode.name}</small>
            </div>
          </div>

          <div className="online-status">
            <span className="online-dot" />Online
          </div>
        </header>

        <div className="conversation">
          {chat.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={32} /></div>
              <p className="welcome-eyebrow">YOUR INTELLIGENT WORKSPACE</p>
              <h1>
                Imagine more.
                <br />
                <span>Create with NEXORA.</span>
              </h1>
              <p className="welcome-description">{currentMode.description}</p>
              <div className="welcome-mode">
                <CurrentModeIcon size={17} />
                <span>Mode: {currentMode.name}</span>
              </div>

              <div className="suggestion-list">
                {activeMode === "code" ? (
                  <>
                    <button onClick={() => setMessage("Bantu saya membuat website modern dengan React.")}>Buat website React</button>
                    <button onClick={() => setMessage("Jelaskan cara memperbaiki error JavaScript.")}>Perbaiki kode</button>
                  </>
                ) : activeMode === "writer" ? (
                  <>
                    <button onClick={() => setMessage("Buatkan cerita inspiratif yang menarik.")}>Buat cerita</button>
                    <button onClick={() => setMessage("Bantu saya menulis artikel profesional.")}>Tulis artikel</button>
                  </>
                ) : activeMode === "research" ? (
                  <>
                    <button onClick={() => setMessage("Bantu saya menganalisis teknologi AI.")}>Analisis teknologi AI</button>
                    <button onClick={() => setMessage("Jelaskan sebuah topik secara mendalam.")}>Pelajari sebuah topik</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setMessage("Apa saja yang bisa kamu bantu?")}>Kenali NEXORA AI</button>
                    <button onClick={() => setMessage("Bantu saya membuat rencana belajar.")}>Buat rencana belajar</button>
                  </>
                )}
              </div>
            </div>
          ) : (
            chat.map((item, index) => (
              <div className={"message " + item.role} key={index}>
                <b>{item.role === "user" ? "YOU" : "NEXORA AI"}</b>

{item.images?.length > 0 && (
  <div className="sent-images">
    {item.images.map((image, imageIndex) => (
      <img
        key={imageIndex}
        src={image}
        alt={`Gambar yang dikirim ${imageIndex + 1}`}
        onClick={() => setPreviewImage(image)}
      />
    ))}
  </div>
)}


{item.generatedImage && (
  <div className="generated-image">
    <img
      src={item.generatedImage}
      alt="Gambar hasil AI NEXORA"
      onClick={() => setPreviewImage(item.generatedImage)}
    />

    <button
      type="button"
      className="download-image-button"
      onClick={() => {
        const link = document.createElement("a");
        link.href = item.generatedImage;
        link.download = `nexora-image-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }}
    >
      <Download size={17} />
      Download Image
    </button>
  </div>
)}


{item.content && <p>{item.content}</p>}

              </div>
            ))
          )}

          {loading && <p className="typing">NEXORA sedang berpikir...</p>}
        </div>

{attachments.length > 0 && (
  <div className="attachment-preview">
    {attachments.map(image => (
      <div className="attachment-item" key={image.id}>
        <img src={image.data} alt={image.name} />
        <button
          type="button"
          onClick={() => removeAttachment(image.id)}
          aria-label="Hapus gambar"
        >
          <X size={16} />
        </button>
      </div>
    ))}
  </div>
)}

<div className="image-generator-tools">
  <label>🎨 Gaya gambar:</label>
  <select
    value={imageStyle}
    onChange={e => setImageStyle(e.target.value)}
  >
    <option value="Realistic">Realistic</option>
    <option value="Anime">Anime</option>
    <option value="3D Render">3D Render</option>
    <option value="Digital Art">Digital Art</option>
    <option value="Watercolor">Watercolor</option>
    <option value="Cyberpunk">Cyberpunk</option>
  </select>

  <button
    type="button"
  
  className="image-generate-button"
    onClick={generateImage}
    disabled={imageLoading
  || !message.trim()}
  >
    <Sparkles size={18} />
    {imageLoading ? "Membuat..." : "Generate Image"}
  </button>
</div>

        <div className="composer">
<input
  ref={fileInputRef}
  type="file"
  accept="image/jpeg,image/png,image/webp"
  multiple
  hidden
  onChange={handleImageSelect}
/>

<button
  type="button"
  className="upload-button"
  onClick={() => fileInputRef.current?.click()}
  aria-label="Upload gambar"
>
  <ImagePlus size={20} />
</button>

  <button
  type="button"
  className={`mic-button ${isListening ? "listening" : ""}`}
  onClick={toggleVoiceInput}
  aria-label={isListening ? "Hentikan mikrofon" : "Mulai mikrofon"}
>
  {isListening ? <MicOff size={20} /> : <Mic size={20} />}
</button>

          <textarea
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={`Message ${currentMode.name}...`}
          />
          <button onClick={sendMessage} disabled={loading || (!message.trim() && attachments.length === 0)}  aria-label="Kirim pesan">
            <Send />
          </button>
        </div>

        <p className="footer-note">
          NEXORA AI can make mistakes. Check important information.
        </p>
      </section>

{previewImage && (
  <div className="image-viewer" onClick={() => setPreviewImage(null)}>
    <button
      className="image-viewer-close"
      onClick={() => setPreviewImage(null)}
    >
      <X size={24} />
    </button>

    <img
      src={previewImage}
      alt="Preview gambar"
      onClick={(event) => event.stopPropagation()}
    />
  </div>
)}

    </main>    
  );
}

  
