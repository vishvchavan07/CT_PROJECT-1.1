import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const CHAT_URL = '/chat';
const PLANET_COMMANDS = ['moon', 'jupiter', 'space', 'earth'];

const ChatContainer = ({ userName, onAntigravity, onPlanetChange, isAntigravityActive, getGravityStats }) => {
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: `Welcome to the neural core, ${userName}. I am FinAssist, your advanced banking intelligence. How may I assist you today?`, 
      sender: 'ai', 
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    // Easter eggs handling...
    if (input.trim().toLowerCase() === 'antigravity') {
      const userMessage = { id: Date.now(), text: input, sender: 'user', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
      setMessages(prev => [ ...prev, userMessage, { id: Date.now() + 2, text: '🛸 Gravitational field collapsed. Elements are now free-floating.', sender: 'ai', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) } ]);
      setInput('');
      setTimeout(() => onAntigravity?.(), 600);
      return;
    }

    if (PLANET_COMMANDS.includes(input.trim().toLowerCase())) {
      const planet = input.trim().toLowerCase();
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMessages(prev => [ ...prev, { id: Date.now(), text: input, sender: 'user', timestamp: ts }, { id: Date.now() + 2, text: isAntigravityActive ? `🪐 Switching to ${planet} gravity.` : `⚠️ Engage antigravity first by typing "antigravity".`, sender: 'ai', timestamp: ts } ]);
      setInput('');
      if (isAntigravityActive) onPlanetChange?.(planet);
      return;
    }

    const userMessage = { id: Date.now(), text: input, sender: 'user', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const loadingId = Date.now() + 1;
    setMessages(prev => [...prev, { id: loadingId, sender: 'ai', text: '', timestamp: '' }]);

    try {
      const response = await fetch(CHAT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input, userName })
      });

      if (!response.ok) throw new Error('Network error');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;

        setMessages(prev => prev.map(msg => msg.id === loadingId ? {
          ...msg,
          text: accumulatedText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        } : msg));
      }
    } catch (error) {
      setMessages(prev => prev.map(msg => msg.id === loadingId ? {
        ...msg,
        text: "Neural link disrupted. Please try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      } : msg));
    } finally {
      setIsLoading(false);
    }
  };

  const parseMessageText = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, i) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('•') || trimmed.startsWith('-')) {
        return (
          <div key={i} className="flex gap-3 ml-2 mb-2 items-start">
            <span className="text-cyan-400 font-bold mt-0.5 animate-pulse">▹</span>
            <span className="text-gray-200 font-light tracking-wide">{trimmed.replace(/^[•-]\s*/, '')}</span>
          </div>
        );
      }
      return <p key={i} className="mb-4 last:mb-0 leading-relaxed text-[#E5E7EB] font-light tracking-wide">{line}</p>;
    });
  };

  return (
    <div className="h-full flex flex-col max-w-[900px] mx-auto w-full px-4 md:px-0 relative z-10">
      <div className="flex-1 overflow-y-auto pt-24 pb-40 scrollbar-hide space-y-10 px-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex flex-col animate-slide-up ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div className={`group relative max-w-[85%] md:max-w-[80%] p-6 rounded-[2rem] transition-all duration-500 hover:scale-[1.02] ${
              msg.sender === 'user' 
                ? 'bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 text-white shadow-[0_10px_30px_rgba(79,70,229,0.3)] rounded-br-sm' 
                : 'glass-card text-gray-100 rounded-bl-sm border-white/5'
            }`}>
              {msg.sender === 'ai' && !msg.text ? (
                <div className="flex gap-2.5 py-3 px-1">
                  <span className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce [animation-duration:0.8s]"></span>
                  <span className="w-2.5 h-2.5 bg-indigo-400 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.2s]"></span>
                  <span className="w-2.5 h-2.5 bg-purple-400 rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.4s]"></span>
                </div>
              ) : (
                <div className="text-[15px] font-medium leading-relaxed antialiased tracking-wide">
                  {parseMessageText(msg.text)}
                </div>
              )}
              
              {/* Message Glow Decoration */}
              {msg.sender === 'ai' && (
                <div className="absolute -left-1 -top-1 w-4 h-4 border-t-2 border-l-2 border-cyan-500/30 rounded-tl-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
              )}
            </div>
            
            {msg.sender !== 'loading' && (
              <div className={`mt-3 flex items-center gap-3 text-[10px] uppercase font-black tracking-[0.2em] text-gray-500 ${msg.sender === 'user' ? 'mr-3' : 'ml-3'}`}>
                <span className="opacity-60">{msg.timestamp}</span>
                {msg.sender === 'ai' && <span className="w-1 h-1 rounded-full bg-cyan-500/40"></span>}
                {msg.sender === 'ai' && <span className="opacity-40">Verified Core</span>}
              </div>
            )}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* INPUT DOCK */}
      <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-[#050505] via-[#050505]/80 to-transparent pb-10 pt-32 pointer-events-none">
        <div className="max-w-[850px] mx-auto w-full px-6 pointer-events-auto">
          <form onSubmit={handleSend} className="relative group">
            {/* Multi-layered glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 rounded-[2.5rem] blur-md opacity-20 group-focus-within:opacity-40 transition duration-700"></div>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-[2.5rem] opacity-0 group-focus-within:opacity-10 transition duration-700"></div>
            
            <div className="relative glass border border-white/10 rounded-[2.5rem] flex items-center p-2.5 shadow-high-end transition-all duration-500 group-focus-within:border-white/20">
              <div className="pl-6 pr-2 py-4 flex items-center gap-4 text-cyan-400/60">
                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-1.17-2.29c-1.29-2.046-2.077-4.437-2.077-7.281 0-7.18 5.82-13 13-13s13 5.82 13 13c0 2.844-.787 5.235-2.077 7.281m-1.49 2.29C20.009 17.799 19 14.517 19 11"/></svg>
              </div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                placeholder="INTEL INPUT..."
                className="flex-1 py-4 px-2 bg-transparent outline-none text-[15px] placeholder-gray-600 text-white font-bold tracking-[0.1em]"
              />
              <button
                 type="submit"
                 disabled={!input.trim() || isLoading}
                 className="p-5 bg-white text-black hover:bg-gray-200 disabled:opacity-10 rounded-[2rem] transition-all active:scale-90 ml-3 shadow-xl flex items-center justify-center group/btn"
              >
                <svg className="w-5 h-5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </form>
          <div className="mt-5 flex justify-center gap-6 opacity-40">
             <span className="text-[9px] font-black tracking-[0.3em] uppercase text-gray-400">Security Encrypted</span>
             <span className="text-[9px] font-black tracking-[0.3em] uppercase text-gray-400">Neural Sync Active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatContainer;
