'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ProductEditorPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    image: '',
    category: '',
  });

  const [sizes, setSizes] = useState<string[]>(['P', 'M', 'G', 'GG']);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      // Fetch current catalog
      const res = await fetch('/api/catalog');
      const catalog = await res.json();
      
      // Calculate numeric price string like Nuvemshop (from 99.99 to R$99,99)
      const rawPrice = parseFloat(formData.price.replace(',', '.'));
      const formattedPrice = isNaN(rawPrice) ? '' : `R$${rawPrice.toFixed(2).replace('.', ',')}`;

      // Create new product object
      const newProduct = {
        name: formData.name,
        price: formattedPrice || formData.price,
        image: formData.image,
        link: '', // Auto-generated slug fallback will handle this like we coded
        sizes: sizes
      };
      
      // Append to top of catalog
      const updatedCatalog = [newProduct, ...catalog];
      
      // Save back to API
      const saveRes = await fetch('/api/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCatalog)
      });
      
      if (saveRes.ok) {
        alert('Produto adicionado com sucesso!');
        router.push('/admin/produtos');
      } else {
        alert('Erro ao salvar produto.');
      }
    } catch (err) {
      console.error(err);
      alert('Erro inesperado ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/produtos" className="p-2 border border-gray-200 rounded text-gray-400 hover:text-black hover:border-black transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </Link>
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Adicionar Produto</h1>
          <p className="text-gray-500 mt-1">Preencha os dados do novo item para a vitrine.</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 space-y-6">
            <h2 className="text-lg font-bold border-b pb-2">Informações Principais</h2>
            
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Nome do Produto</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="Ex: Conjunto Legging Texturizada"
                className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Preço de Venda (R$)</label>
                <input 
                  required
                  type="text" 
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  placeholder="99,90"
                  className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Categoria</label>
                <select 
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                >
                  <option value="">Selecione...</option>
                  <option value="conjunto-de-calca">Conjuntos de Calça</option>
                  <option value="conjunto-de-short">Conjuntos de Short</option>
                  <option value="lancamentos">Lançamentos</option>
                  <option value="avulsos">Peças Avulsas</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold border-b pb-2 mb-4">Mídia</h2>
            
            <label className="block text-sm font-bold text-gray-700 mb-2">URL da Imagem</label>
            <textarea 
              rows={4}
              value={formData.image}
              onChange={e => setFormData({...formData, image: e.target.value})}
              placeholder="Cole aqui a URL pública da foto..."
              className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
            />
            {formData.image && (
              <div className="mt-4 relative aspect-[3/4] bg-gray-100 rounded border overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={formData.image} alt="Preview" className="object-cover w-full h-full" />
              </div>
            )}
            <p className="text-xs text-gray-400 mt-2">Dica: Use links terminados em .jpg, .png</p>
          </div>

          <button 
             type="submit" 
             disabled={saving}
             className="w-full bg-amber-500 text-black font-bold uppercase tracking-wider py-4 rounded shadow hover:bg-amber-600 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
          >
             {saving ? (
               <>
                 <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
                 Salvando...
               </>
             ) : (
               'Salvar Alterações'
             )}
          </button>
        </div>
      </form>
    </div>
  );
}
