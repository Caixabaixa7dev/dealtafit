'use client';

import React, { useState } from 'react';
import { useAdmin } from '../../../../components/admin/AdminContext';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const { login } = useAdmin();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(password);
    if (!success) {
      setError(true);
      setPassword('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-lg shadow-xl max-w-md w-full border-t-4 border-amber-500">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black uppercase tracking-tighter text-gray-900 mb-2">
            DEALTA <span className="text-amber-500">ADMIN</span>
          </h1>
          <p className="text-gray-500">Acesse o painel do lojista</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Senha de Acesso
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
              className="w-full px-4 py-3 rounded border border-gray-300 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-colors"
              placeholder="••••••••"
              autoFocus
            />
            {error && (
              <p className="text-red-500 text-sm mt-2 font-medium">Senha incorreta. Tente "admin123" para esse protótipo.</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-black hover:bg-gray-900 text-white font-bold py-3 px-4 rounded transition-colors uppercase tracking-wider"
          >
            Entrar no Painel
          </button>
        </form>
      </div>
    </div>
  );
}
