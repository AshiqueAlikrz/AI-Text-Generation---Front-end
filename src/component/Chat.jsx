import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { Send, User, Bot, Menu, Plus, MessageSquare } from "lucide-react"; // Optional
import Spinner from "./Spinner";
import { InferenceClient } from "@huggingface/inference";

function Chat() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const HFTOken = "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";
  const client = new InferenceClient(HFTOken);

  const sendChat = async () => {
    if (!message.trim()) return;

    const newMessages = [...messages, { role: "user", content: message }];
    setMessages(newMessages);
    setMessage("");

    const loadingMessage = { role: "assistant", content: "", loading: true };
    setMessages([...newMessages, loadingMessage]);

    try {
      const response = await client.chatCompletion({
        model: "moonshotai/Kimi-K2.5",
        max_tokens: 150,
        messages: newMessages,
      });
      setMessages((prev) => prev.map((msg) => (msg.loading ? { role: "assistant", content: response.choices[0].message.content } : msg)));
    } catch (err) {
      setMessages((prev) => prev.map((msg) => (msg.loading ? { role: "assistant", content: "Error: could not get response." } : msg)));
    }
  };

  return (
    <div className="flex h-screen bg-[#212121] text-gray-100 font-sans">
      <aside className="hidden md:flex w-64 flex-col bg-[#171717] p-3">
        <button onClick={() => setMessages([])} className="flex items-center gap-3 px-3 py-3 border border-gray-600 rounded-lg hover:bg-white/5 transition mb-4">
          <Plus size={18} />
          <span className="text-sm font-medium">New Chat</span>
        </button>
        <div className="flex-1 overflow-y-auto space-y-2">
          {messages
            .filter((msg, i) => msg.role === "user")
            .map((msg, i) => (
              <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-black/30 text-sm cursor-pointer">
                <MessageSquare size={16} />
                <span className="truncate">{msg.content}</span>
              </div>
            ))}
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="md:hidden flex items-center p-4 border-b border-white/10">
          {/* <Menu className="text-gray-400" /> */}
          <h1 className="flex-1 text-center font-semibold">Krz AI</h1>
        </header>

        <div className="flex-1 overflow-y-auto pt-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center opacity-20">
              <Bot size={64} />
              <p className="mt-4 text-xl font-medium">How can I help you today?</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`py-4 w-full ${msg.role === "assistant" ? "bg-[#2f2f2f]" : "bg-transparent"}`}>
                <div className="max-w-3xl mx-auto flex gap-6 px-4">
                  <div className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-indigo-600" : "bg-emerald-600"}`}>
                    {msg.role === "user" ? <User size={18} /> : <Bot size={18} />}
                  </div>
                  <div className=" max-w-none text-gray-200 leading-relaxed">{msg.loading ? <Spinner /> : msg.content || "Sorry, I didn’t understand your question."}</div>
                </div>
              </div>
            ))
          )}
          <div ref={chatEndRef} className="h-32" />
        </div>

        {/* Input */}
        <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#212121] via-[#212121] to-transparent pt-10">
          <div className="max-w-3xl mx-auto px-4 pb-8">
            <div className="relative flex items-center bg-[#2f2f2f] rounded-2xl border border-white/10 shadow-xl focus-within:border-white/20 transition">
              <input
                className="w-full bg-transparent py-4 pl-4 pr-12 text-gray-100 focus:outline-none placeholder-gray-500"
                placeholder="Message KrzAI..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendChat()}
              />
              <button
                onClick={sendChat}
                disabled={!message.trim()}
                className="absolute right-2 p-2 rounded-xl text-black bg-white hover:bg-gray-200 disabled:bg-gray-600 disabled:text-gray-400 transition"
              >
                <Send size={18} />
              </button>
            </div>
            <p className="text-[10px] text-center text-gray-500 mt-3">Powered By Ashique Ali.</p>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Chat;
