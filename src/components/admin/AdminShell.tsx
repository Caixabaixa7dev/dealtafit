'use client';

import React from 'react';
import { useAdmin } from './AdminContext';

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, logout } = useAdmin();

  if (!isAuthenticated) {
    return <main className="flex-1 bg-gray-50">{children}</main>;
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
      {/* Admin Sidebar */}
      <aside className="w-full md:w-64 bg-gray-900 text-white min-h-screen p-4 flex flex-col shadow-xl z-10">
        <div className="mb-8 font-black text-2xl tracking-tighter text-amber-500">
          DEALTA <span className="text-white">ADMIN</span>
        </div>
        
        <nav className="flex-1 space-y-2">
          <a href="/admin/produtos" className="block px-4 py-3 rounded bg-amber-500/10 text-amber-500 font-bold hover:bg-amber-500/20 transition-colors border-l-4 border-amber-500">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 inline mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
             </svg>
             Catálogo
          </a>
        </nav>

        <div className="border-t border-gray-800 pt-4 mt-auto">
          <a href="/" target="_blank" className="flex items-center gap-2 px-4 py-2 rounded hover:bg-white/5 transition-colors text-sm text-gray-400 mb-2">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
             </svg>
             Ver Loja
          </a>
          <button onClick={logout} className="w-full text-left flex items-center gap-2 px-4 py-2 rounded hover:bg-red-500/10 hover:text-red-500 transition-colors text-sm text-gray-400">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
             </svg>
             Sair
          </button>
        </div>
      </aside>
      
      {/* Admin Main View */}
      <main className="flex-1 w-full bg-gray-50 overflow-x-hidden min-h-screen">
        {children}
      </main>
    </div>
  );
}
