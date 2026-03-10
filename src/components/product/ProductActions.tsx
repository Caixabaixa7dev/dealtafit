'use client';

import React, { useState } from 'react';
import { useCart } from '../cart/CartContext';

interface ProductActionsProps {
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string;
  };
  availableSizes: string[];
}

export default function ProductActions({ product, availableSizes }: ProductActionsProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const { addItem } = useCart();

  const handleAddToCart = () => {
    if (!selectedSize) {
      alert('Por favor, selecione um tamanho antes de adicionar ao carrinho.');
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      size: selectedSize,
      quantity: 1,
    });
  };

  return (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-bold text-gray-900 uppercase mb-3 text-left">
           Tamanhos Disponíveis {selectedSize ? `- Selecionado: ${selectedSize}` : ''}
        </h3>
        <div className="flex gap-3 flex-wrap">
          {availableSizes.map(size => (
            <button 
              key={size} 
              onClick={() => setSelectedSize(size)}
              className={`w-12 h-12 flex items-center justify-center border-2 rounded text-sm font-medium transition-colors 
                ${selectedSize === size 
                  ? 'border-amber-500 bg-amber-50 text-amber-600' 
                  : 'border-gray-200 text-gray-900 hover:border-amber-500 hover:text-amber-500'}`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-4 mb-8">
        <button 
          onClick={handleAddToCart}
          className="flex-1 bg-black text-white font-bold py-4 rounded hover:bg-gray-800 transition-colors uppercase tracking-wider"
        >
           Adicionar ao Carrinho
        </button>
        <button className="w-14 h-14 flex items-center justify-center border-2 border-gray-200 rounded hover:border-red-500 hover:text-red-500 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>
    </>
  );
}
