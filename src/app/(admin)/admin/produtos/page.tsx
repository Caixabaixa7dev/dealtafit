'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

export default function AdminProductsList() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/catalog')
      .then(res => res.json())
      .then(data => {
         setProducts(Array.isArray(data) ? data : []);
         setLoading(false);
      })
      .catch(err => {
         console.error('Failed to load products:', err);
         setLoading(false);
      });
  }, []);

  const handleDelete = async (indexToDelete: number) => {
    if (!window.confirm('Tem certeza que deseja excluir permanentemente este produto do catálogo?')) return;
    
    try {
      const updatedProducts = products.filter((_, idx) => idx !== indexToDelete);
      
      const res = await fetch('/api/catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedProducts)
      });
      
      if (res.ok) {
        setProducts(updatedProducts);
      } else {
        alert('Falha ao excluir o produto. Tente novamente.');
      }
    } catch (err) {
      console.error(err);
      alert('Ocorreu um erro ao excluir.');
    }
  };

  const filteredProducts = products.filter(p => 
    (p.name || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Meus Produtos</h1>
          <p className="text-gray-500 mt-1">Gerencie seu catálogo, preços e estoque.</p>
        </div>
        <Link 
          href="/admin/produtos/novo" 
          className="bg-amber-500 hover:bg-amber-600 text-black font-bold py-3 px-6 rounded shadow-sm transition-colors flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Novo Produto
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex gap-4">
          <div className="relative flex-1">
            <input 
              type="text" 
              placeholder="Buscar por nome do produto..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-shadow"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400 absolute left-3 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider border-b border-gray-200">
                <th className="p-4 font-medium w-16">Foto</th>
                <th className="p-4 font-medium">Nome do Produto</th>
                <th className="p-4 font-medium">Preço</th>
                <th className="p-4 font-medium">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-500">
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500 mx-auto mb-4"></div>
                     Carregando base de dados...
                  </td>
                </tr>
              ) : (
                <>
                  {filteredProducts.map((p, idx) => {
                let imageUrl = p.image || '';
                if (imageUrl && !imageUrl.startsWith('http') && imageUrl !== '') {
                  imageUrl = `https:${imageUrl}`;
                }

                return (
                  <tr key={idx} className="hover:bg-amber-50/30 transition-colors group">
                    <td className="p-4">
                      <div className="w-12 h-16 bg-gray-100 rounded overflow-hidden relative border border-gray-200">
                        {imageUrl ? (
                          <Image src={imageUrl} alt={p.name || 'Produto'} fill className="object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full w-full text-gray-300">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-medium text-gray-900 line-clamp-2">{p.name || 'Sem nome'}</div>
                      <div className="text-xs text-gray-500 mt-1 capitalize text-emerald-600 bg-emerald-50 inline-block px-2 py-0.5 rounded">
                        Ativo
                      </div>
                    </td>
                    <td className="p-4 font-medium text-gray-900">
                      {p.price || '-'}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link 
                           href={`/admin/produtos/editar?id=${idx}`}
                           className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors tooltip"
                           title="Editar Produto"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </Link>
                        <button 
                           className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                           title="Excluir Produto"
                           onClick={() => handleDelete(products.indexOf(p))}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-gray-500">
                     Nenhum produto encontrado na busca.
                  </td>
                </tr>
              )}
            </>
           )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-gray-100 text-sm text-gray-500 bg-gray-50">
           Mostrando {filteredProducts.length} de {products.length} produtos
        </div>
      </div>
    </div>
  );
}
