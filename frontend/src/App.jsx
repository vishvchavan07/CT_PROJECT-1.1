import React, { useState, useEffect } from 'react';
import ChatContainer from './components/ChatContainer';
import Hamburger from './components/Hamburger';
import AntigravityOverlay from './components/AntigravityOverlay';
import BackgroundMesh from './components/BackgroundMesh';
import { useAntigravity } from './components/useAntigravity';

function App() {
  const [userName, setUserName] = useState(localStorage.getItem('username') || '');
  const [isNameSet, setIsNameSet] = useState(!!localStorage.getItem('username'));
  const [nameInput, setNameInput] = useState('');
  const [chatKey, setChatKey] = useState(0);
  const { isActive: agActive, currentPlanet, triggerAntigravity, restoreGravity, setPlanet, getGravityStats } = useAntigravity();

  const handleNewChat = () => setChatKey(prev => prev + 1);
  const handleClearHistory = () => { localStorage.removeItem("chatHistory"); setChatKey(prev => prev + 1); };
  const handleChangeName = () => { localStorage.removeItem("username"); window.location.reload(); };

  const handleStartChat = (e) => {
    e.preventDefault();
    if (nameInput.trim()) {
      const formattedName = nameInput.trim();
      setUserName(formattedName);
      setIsNameSet(true);
      localStorage.setItem('username', formattedName);
    }
  };

  const clearSession = () => { localStorage.removeItem('username'); window.location.reload(); };

  // Premium Onboarding
  if (!isNameSet) {
    return (
      <div className="min-h-screen w-full bg-[#050505] flex items-center justify-center p-6 font-outfit relative overflow-hidden">
        <BackgroundMesh />
        
        <button 
          onClick={() => { setUserName('Guest'); setIsNameSet(true); }}
          className="absolute top-8 right-8 p-3 rounded-full glass text-gray-400 hover:text-white transition-all z-20 hover:scale-110"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>

        <div className="w-full max-w-lg text-center animate-slide-up glass-card p-12 rounded-[40px] relative z-20 overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
          
          <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-600 rounded-3xl mx-auto mb-10 flex items-center justify-center shadow-neon rotate-3 group-hover:rotate-0 transition-transform duration-500">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
          </div>
          
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white to-gray-500 mb-4 tracking-tighter">FINASSIST</h1>
          <p className="text-gray-400 text-base mb-12 font-light tracking-widest uppercase">Initializing Neural Banking Terminal</p>
          
          <form onSubmit={handleStartChat} className="space-y-8 relative z-10">
            <div className="relative group/input">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-2xl blur opacity-20 group-focus-within/input:opacity-50 transition duration-500"></div>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="AUTHENTICATION NAME"
                className="relative w-full px-8 py-5 bg-black/60 border border-white/10 rounded-2xl focus:outline-none focus:border-indigo-500/50 transition-all text-white text-center text-lg font-medium tracking-[0.2em] placeholder:text-gray-600"
                required
                autoFocus
              />
            </div>
            <button type="submit" className="w-full py-5 bg-white text-black font-bold rounded-2xl hover:bg-gray-200 transition-all active:scale-[0.98] tracking-[0.3em] uppercase text-xs shadow-[0_0_20px_rgba(255,255,255,0.2)]">
              Establish Uplink
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Premium Main Layout
  return (
    <div className="h-screen w-full bg-[#050505] text-[#E5E7EB] flex overflow-hidden font-outfit relative">
      <BackgroundMesh />
      
      {/* Glass Sidebar */}
      <aside className="w-72 glass border-r border-white/5 flex-col hidden md:flex relative z-20 m-4 rounded-[32px] overflow-hidden shadow-high-end">
        <div className="p-8">
          <div className="flex items-center gap-4 mb-14">
            <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-neon">
               <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tighter text-white leading-tight">FINASSIST</h1>
              <span className="text-[9px] font-bold tracking-[0.2em] text-cyan-400 uppercase opacity-80">v2.1 Stable</span>
            </div>
          </div>

          <nav className="space-y-3">
            <button className="w-full flex items-center gap-4 px-5 py-4 text-xs font-bold tracking-widest uppercase rounded-2xl bg-white/10 text-white border border-white/5 hover:bg-white/15 transition-all shadow-sm">
              <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
              Neural Core
            </button>
            <button className="w-full flex items-center gap-4 px-5 py-4 text-xs font-bold tracking-widest uppercase rounded-2xl text-gray-400 hover:bg-white/5 hover:text-white transition-all">
              <svg className="w-5 h-5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              Archived logs
            </button>
            <button onClick={clearSession} className="w-full flex items-center gap-4 px-5 py-4 text-xs font-bold tracking-widest uppercase rounded-2xl text-red-400/60 hover:bg-red-500/10 hover:text-red-400 transition-all mt-10">
              <svg className="w-5 h-5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
              Terminate
            </button>
          </nav>
        </div>
        
        <div className="mt-auto p-8 bg-black/40 border-t border-white/5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-black text-white shadow-soft">
              {userName.substring(0, 2).toUpperCase()}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-black text-white truncate max-w-[140px] tracking-tight">{userName}</span>
              <span className="text-[9px] font-black text-cyan-400 uppercase tracking-[0.2em] flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]"></span>
                Authorized
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col min-w-0 relative z-20">
        
        <header className="md:hidden w-full glass border-b border-white/5 p-6 flex items-center justify-between sticky top-0 z-50">
            <h1 className="text-lg font-black tracking-tighter text-white">FINASSIST</h1>
            <div className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 rounded-full border border-cyan-500/20">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
              <span className="text-[10px] font-black uppercase text-cyan-400 tracking-widest">Active</span>
            </div>
        </header>

        <div className="hidden md:flex absolute top-10 right-12 items-center gap-6 z-50">
           <div className="flex items-center gap-3 px-5 py-2.5 glass rounded-full border border-white/5 shadow-high-end hover:bg-white/5 transition-all cursor-default group">
              <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] animate-pulse"></div>
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-cyan-400 group-hover:text-white transition-colors">Core Nominal</span>
           </div>
        </div>

        <div className="flex-1 overflow-hidden relative">
           <ChatContainer
             key={chatKey}
             userName={userName}
             onAntigravity={triggerAntigravity}
             onPlanetChange={setPlanet}
             isAntigravityActive={agActive}
             getGravityStats={getGravityStats}
           />
        </div>
        
        <Hamburger onNewChat={handleNewChat} onClearHistory={handleClearHistory} onChangeName={handleChangeName} />
      </main>

      {agActive && <AntigravityOverlay onRestore={restoreGravity} currentPlanet={currentPlanet} />}
    </div>
  );
}

export default App;
