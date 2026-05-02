"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Mic,
  Volume2,
  Globe,
  MapPin,
  User,
  Bookmark,
  ChevronLeft,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createClient } from "@/lib/supabase";
import { TRANSLATIONS, Language, t as tr } from "@/lib/i18n";
import { toast } from "@/lib/toast";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Message = {
  id?: string;
  role: "user" | "assistant";
  content: string;
  audio?: string; // base64
};

export default function ChatPage() {
  const [language, setLanguage] = useState<Language>("fr");
  const t = TRANSLATIONS[language];
  const router = useRouter();

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: TRANSLATIONS["fr"].welcome_chat },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [user, setUser] = useState<{
    id?: string;
    email?: string;
    isGuest?: boolean;
  } | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  // Load User and Active Session
  useEffect(() => {
    const initChat = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        setUser(session.user);

        // Get or Create Session for this user
        const res = await fetch(
          `/api/user/chats/sessions?userId=${session.user.id}`,
        );
        const sessions = await res.json();

        if (sessions.length > 0) {
          setSessionId(sessions[0].id);
          // Load Messages
          const msgRes = await fetch(
            `/api/user/chats/messages?sessionId=${sessions[0].id}`,
          );
          const dbMessages = await msgRes.json();
          if (dbMessages.length > 0) {
            setMessages(dbMessages);
          }
        } else {
          // Create initial session
          const createRes = await fetch("/api/user/chats/sessions", {
            method: "POST",
            body: JSON.stringify({
              userId: session.user.id,
              title: "Chat Assisi Concierge",
            }),
          });
          const newSession = await createRes.json();
          setSessionId(newSession.id);
        }
      } else {
        // Anonymous Guest flow
        let guestId = localStorage.getItem("assisi_guest_id");
        if (!guestId) {
          guestId = crypto.randomUUID();
          localStorage.setItem("assisi_guest_id", guestId);
        }
        setUser({ id: guestId, isGuest: true });
      }
    };
    initChat();
  }, []);

  useEffect(() => {
    if (
      messages.length === 1 &&
      messages[0].role === "assistant" &&
      !user?.isGuest
    ) {
      // Don't overwrite if it's the welcome message and we are potentially loading history
    }
  }, [language]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsLoading(true);

    if (sessionId) {
      fetch("/api/user/chats/messages", {
        method: "POST",
        body: JSON.stringify({ sessionId, role: "user", content: userMsg }),
      });
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg, language }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({ error: "" }));
        throw new Error(errBody.error || `HTTP ${res.status}`);
      }

      const contentType = res.headers.get("content-type") || "";

      // ===== Streaming response (Realtime / general chat) =====
      if (contentType.startsWith("text/plain") && res.body) {
        // Hide the typing indicator as soon as the first byte lands.
        setMessages((prev) => [...prev, { role: "assistant", content: "" }]);
        const assistantIndex = messages.length + 1; // +1 because we just pushed two

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffered = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffered += decoder.decode(value, { stream: true });
          // Update the last message progressively.
          setMessages((prev) => {
            const next = [...prev];
            next[next.length - 1] = {
              role: "assistant",
              content: buffered,
            };
            return next;
          });
          // After the first chunk we can stop showing the dots.
          if (isLoading) setIsLoading(false);
          void assistantIndex;
        }

        if (sessionId && buffered) {
          fetch("/api/user/chats/messages", {
            method: "POST",
            body: JSON.stringify({
              sessionId,
              role: "assistant",
              content: buffered,
            }),
          });
        }
        return;
      }

      // ===== Non-streaming JSON response (Restaurant / Audio / Experience / Crowd) =====
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const assistantMsg: Message = {
        role: "assistant",
        content: data.text,
        audio: data.audio,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      if (sessionId) {
        fetch("/api/user/chats/messages", {
          method: "POST",
          body: JSON.stringify({
            sessionId,
            role: "assistant",
            content: data.text,
          }),
        });
      }
    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: t.error || "Error" },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleFavorite = async (content: string) => {
    if (!user || user.isGuest) {
      toast.info(tr("chat.loginToSave", language));
      return;
    }

    const itemName = content.split("\n")[0].replace(/[#*]/g, "").trim();

    const res = await fetch("/api/user/favorites", {
      method: "POST",
      body: JSON.stringify({
        itemId: btoa(itemName).slice(0, 20),
        itemType: "place",
        itemName,
        metadata: { content_preview: content.slice(0, 100) },
      }),
    });

    if (res.ok) {
      toast.success(
        tr("chat.savedToFavorites", language).replace("{name}", itemName),
      );
    } else {
      toast.error(tr("chat.error", language));
    }
  };

  const playAudio = (base64Audio: string) => {
    const audio = new Audio(`data:audio/mp3;base64,${base64Audio}`);
    audio.play();
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Link
            href="/my-travels"
            aria-label={tr("common.backHome", language)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </Link>
          <div className="w-10 h-10 bg-basilica-gold rounded-full flex items-center justify-center text-white shadow-md">
            <User size={22} />
          </div>
          <div>
            <h1 className="font-bold text-sm sm:text-base text-assisi-blue">
              AI Concierge
            </h1>
            <p className="text-[10px] sm:text-xs text-green-600 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>{" "}
              {user?.isGuest ? "Guest" : "Authenticated"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2">
            <Globe size={16} className="text-gray-400" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-bold uppercase tracking-widest outline-none cursor-pointer hover:text-basilica-gold transition-colors"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="it">IT</option>
              <option value="es">ES</option>
              <option value="de">DE</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => router.push("/my-travels")}
            aria-label={tr("myTravels.favorites", language)}
            className="p-2 text-gray-400 hover:text-basilica-gold transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
          >
            <Bookmark size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Chat Area */}
      <main id="main" className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2`}
            >
              <div
                className={`group relative max-w-[90%] sm:max-w-[80%] p-5 rounded-2xl shadow-sm text-sm sm:text-base leading-relaxed whitespace-pre-wrap transition-all ${
                  msg.role === "user"
                    ? "bg-assisi-blue text-white rounded-br-none shadow-blue-900/10"
                    : "bg-white border border-gray-100 text-gray-800 rounded-bl-none"
                }`}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    a: ({ node, ...props }) => (
                      <a
                        {...props}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-lg border border-amber-200 hover:bg-amber-100 transition-colors font-semibold mt-1 no-underline"
                      />
                    ),
                    p: ({ children }) => (
                      <p className="mb-2 last:mb-0">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc ml-4 space-y-1 my-2">
                        {children}
                      </ul>
                    ),
                    li: ({ children }) => (
                      <li className="marker:text-basilica-gold">{children}</li>
                    ),
                  }}
                >
                  {msg.content}
                </ReactMarkdown>

                {/* Message Toolbar */}
                <div
                  className={`flex items-center gap-3 mt-4 opacity-0 group-hover:opacity-100 transition-opacity`}
                >
                  {msg.audio && (
                    <button
                      type="button"
                      onClick={() => playAudio(msg.audio!)}
                      aria-label="Play audio"
                      className="flex items-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-600 py-1.5 px-3 rounded-full transition-colors text-[10px] font-black uppercase tracking-widest border border-gray-100"
                    >
                      <Volume2 size={12} aria-hidden="true" /> Play
                    </button>
                  )}
                  {msg.role === "assistant" && idx > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleFavorite(msg.content)}
                      aria-label={tr("chat.saveToFavorites", language)}
                      className="flex items-center gap-2 bg-basilica-gold/10 hover:bg-basilica-gold/20 text-basilica-gold py-1.5 px-3 rounded-full transition-colors text-[10px] font-black uppercase tracking-widest border border-basilica-gold/10"
                    >
                      <Bookmark size={12} aria-hidden="true" />{" "}
                      {tr("chat.saveToFavorites", language)}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 text-basilica-gold p-4 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-3">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-basilica-gold rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-basilica-gold rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-basilica-gold rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                  {t.sending}
                </span>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="bg-white border-t p-6 pb-10 sm:pb-6 sticky bottom-0 backdrop-blur-md bg-white/90">
        <div className="max-w-4xl mx-auto flex gap-3">
          <label htmlFor="chat-input" className="sr-only">
            {tr("chat.placeholder", language)}
          </label>
          <input
            id="chat-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={tr("chat.placeholder", language)}
            className="flex-1 bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-basilica-gold focus:bg-white focus:border-transparent outline-none transition-all placeholder-gray-400 text-sm shadow-inner"
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            aria-label={tr("chat.send", language)}
            className="bg-assisi-blue hover:bg-blue-900 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-2xl px-6 h-14 flex items-center justify-center transition-all shadow-xl shadow-blue-900/20 active:scale-95 group"
          >
            <Send
              size={22}
              aria-hidden="true"
              className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
            />
          </button>
        </div>
      </footer>
    </div>
  );
}
