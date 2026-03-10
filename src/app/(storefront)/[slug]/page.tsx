import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import catalogData from '../../../catalog.json';
import ProductActions from '../../../components/product/ProductActions';

// Helper to generate consistent slugs
const generateSlug = (name: string) => 
  (name || 'produto').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

// Ensure Next.js can generate static pages for these products if it wants to, or handle dynamic
export async function generateStaticParams() {
  const rawProducts = Array.isArray(catalogData) ? catalogData : [];
  
  return rawProducts.map((p: any) => {
    let slug = p.link ? p.link.replace('https://www.dalufitnessatacado.com/', '').replace(/\/$/, '') : '';
    if (!slug) slug = generateSlug(p.name);
    return { slug };
  }).filter(p => p.slug !== 'unknown');
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rawProducts = Array.isArray(catalogData) ? catalogData : [];
  
  // Find the exact product via slug
  const productInfo = rawProducts.find((p: any) => {
     let pSlug = p.link ? p.link.replace('https://www.dalufitnessatacado.com/', '').replace(/^\//, '').replace(/\/$/, '') : '';
     if (!pSlug) pSlug = generateSlug(p.name);
     return pSlug === slug;
  });

  if (!productInfo) {
    notFound();
  }

  // Parse details
  const parsedPrice = productInfo.price ? parseFloat(productInfo.price.replace('R$', '').replace(',', '.').trim()) : 0;
  
  let imageUrl = productInfo.image || '';
  if (imageUrl && !imageUrl.startsWith('http') && imageUrl !== '') {
      imageUrl = `https:${imageUrl}`;
  }

  const installments = parsedPrice > 0 ? `3x de R$ ${(parsedPrice / 3).toFixed(2).replace('.', ',')} sem juros` : '';

  // Fake sizes for now, but in a real app these come from the scrapper
  const availableSizes = ['P', 'M', 'G', 'GG'];

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Breadcrumbs */}
      <div className="text-sm text-gray-500 mb-8 flex gap-2">
        <Link href="/" className="hover:text-amber-500">Início</Link>
        <span>/</span>
        <span className="text-gray-900 font-medium truncate max-w-xs">{productInfo.name}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Product Image */}
        <div className="relative aspect-[3/4] bg-gray-100 rounded-lg overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={productInfo.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
             <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                Imagem Indisponível
             </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <div className="inline-block bg-amber-500 text-black font-bold px-3 py-1 rounded-sm text-xs self-start mb-4 uppercase">
            Atacado
          </div>
          
          <h1 className="text-3xl lg:text-4xl font-black text-gray-900 mb-4 leading-tight">
            {productInfo.name}
          </h1>
          
          <div className="text-3xl font-bold text-gray-900 mb-2">
            R$ {parsedPrice.toFixed(2).replace('.', ',')}
          </div>
          
          {installments && (
            <div className="text-sm text-gray-600 mb-8 border-b pb-8">
              ou {installments} no cartão de crédito
            </div>
          )}

          <ProductActions 
            product={{
              id: slug,
              name: productInfo.name,
              price: parsedPrice,
              imageUrl: imageUrl
            }}
            availableSizes={availableSizes} 
          />
          
          {/* Wholesale Info Box */}
          <div className="bg-gray-50 p-6 rounded border border-gray-100 mt-auto">
             <h4 className="font-bold flex items-center gap-2 mb-2">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
               </svg>
               Vantagem para Lojistas
             </h4>
             <p className="text-sm text-gray-600">
                Seja uma parceira exclusiva. Temos tabelas e combos especiais no atacado ao entrar em contato conosco pelo WhatsApp. Feche grandes quantidades e margem de lucro!
             </p>
          </div>
        </div>
      </div>
    </div>
  );
}
