import { useState } from "react";

export default function Hamburger({ onNewChat, onClearHistory, onChangeName }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* 🍔 Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-5 left-5 z-50 p-3 bg-[#1E293B]/80 backdrop-blur-md border border-[#334155] rounded-xl text-white shadow-2xl hover:bg-[#334155] hover:scale-105 transition-all duration-300 cursor-pointer active:scale-95 md:hidden"
        aria-label="Open Menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" />
        </svg>
      </button>

      {/* 🌑 Dimmed Overlay */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-[2px] z-[60] animate-in fade-in duration-300"
        />
      )}

      {/* 📂 Premium Sidebar Drawer */}
      <aside
        className={`fixed top-0 left-0 h-full w-72 bg-gradient-to-b from-[#0F172A] to-[#020617] border-r border-white/5 z-[70] transform transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) shadow-[10px_0_50px_rgba(0,0,0,0.5)] ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Header Section */}
        <div className="p-8 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
          <div className="flex items-center gap-3">
             <div className="w-9 h-9 bg-gradient-to-tr from-indigo-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
             </div>
             <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">FinAssist</span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Menu Navigation */}
        <nav className="p-6 space-y-2">
          <p className="px-4 py-2 text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Actions</p>
          
          <button
            onClick={() => { onNewChat(); setIsOpen(false); }}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-gray-300 hover:text-white hover:bg-white/5 group transition-all duration-300 cursor-pointer border border-transparent hover:border-white/10"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
               </svg>
            </div>
            <span className="font-medium text-sm">New Session</span>
          </button>

          <button
            onClick={() => { onChangeName(); setIsOpen(false); }}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-gray-300 hover:text-white hover:bg-white/5 group transition-all duration-300 cursor-pointer border border-transparent hover:border-white/10"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
               </svg>
            </div>
            <span className="font-medium text-sm">Update Identity</span>
          </button>

          <button
            onClick={() => { onClearHistory(); setIsOpen(false); }}
            className="w-full flex items-center gap-4 px-4 py-4 rounded-2xl text-gray-300 hover:text-rose-400 hover:bg-rose-500/5 group transition-all duration-300 cursor-pointer border border-transparent hover:border-rose-500/20"
          >
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500 group-hover:scale-110 transition-transform">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
               </svg>
            </div>
            <span className="font-medium text-sm">Wipe Memory</span>
          </button>
        </nav>

        {/* Footer Info */}
        <div className="absolute bottom-8 left-0 w-full px-10">
           <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/5">
              <div className="flex items-center gap-3">
                 <div className="relative">
                    <div className="w-2 h-2 absolute -right-0.5 -bottom-0.5 bg-emerald-500 rounded-full border border-[#0F172A] animate-pulse"></div>
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
                       <span className="text-xs font-bold text-indigo-400 tracking-tighter">AI</span>
                    </div>
                 </div>
                 <div className="flex flex-col">
                    <span className="text-[11px] font-bold text-white uppercase tracking-widest">FinAssist Core</span>
                    <span className="text-[9px] text-gray-500">v2.6.4 Stable Build</span>
                 </div>
              </div>
           </div>
        </div>
      </aside>
    </>
  );
}
