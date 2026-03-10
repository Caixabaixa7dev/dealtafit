'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface Product {
  name: string;
  priceText: string;
  installments: string;
  link: string;
  imageUrl: string;
  sizes: string[];
  category?: string;
}

interface ProductGridProps {
  title: string;
  products: Product[];
  subtitle?: string;
  showFilters?: boolean;
}

const COLORS = [
  { name: 'Preto', hex: '#0D0D0D' },
  { name: 'Branco', hex: '#F5F5F5' },
  { name: 'Rosa', hex: '#E879A0' },
  { name: 'Azul', hex: '#4A90D9' },
  { name: 'Vinho', hex: '#7D1E35' },
  { name: 'Verde', hex: '#3A7D44' },
];

const SIZE_OPTIONS = ['PP', 'P', 'M', 'G', 'GG'];

export default function ProductGrid({ title, products, subtitle, showFilters = false }: ProductGridProps) {
  const [sortBy, setSortBy] = useState('relevance');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const toggleSize = (s: string) =>
    setSelectedSizes(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);

  const toggleColor = (c: string) =>
    setSelectedColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);

  const displayProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-asc') {
      const pa = parseFloat(a.priceText.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
      const pb = parseFloat(b.priceText.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
      return pa - pb;
    }
    if (sortBy === 'price-desc') {
      const pa = parseFloat(a.priceText.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
      const pb = parseFloat(b.priceText.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
      return pb - pa;
    }
    return 0;
  });

  const WISH_LABELS = ['Mais Desejado', 'Top Vendas', 'Favorita', 'Hit da Semana', 'Sua cara!'];

  return (
    <section className="py-16" style={{ background: 'var(--dealta-off-white)' }}>
      <div className="container">
        {/* Section Header */}
        {title && (
          <div className="text-center mb-12">
            <span className="wholesale-badge mb-4 inline-block">
              DEALTA FITNESS — Coleção Exclusiva
            </span>
            <h2 className="section-title">{title}</h2>
            {subtitle && (
              <p style={{ color: 'var(--dealta-muted)', fontFamily: 'var(--font-body)', fontSize: '0.9rem', marginTop: '-1.5rem' }}>
                {subtitle}
              </p>
            )}
          </div>
        )}

        <div className={showFilters ? 'flex flex-col lg:flex-row gap-10' : ''}>
          {/* Sidebar Filters */}
          {showFilters && (
            <aside className="lg:w-64 flex-shrink-0">
              <div className="bg-white p-6 shadow-sm border border-dealta-border sticky top-32 space-y-8">

                {/* Sort */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-dealta-black mb-3 pb-2 border-b border-dealta-light-gray" style={{ fontFamily: 'var(--font-body)' }}>
                    Ordenar Por
                  </h4>
                  <div className="space-y-2">
                    {[
                      { value: 'relevance', label: 'Mais Relevantes' },
                      { value: 'price-asc', label: 'Menor Preço' },
                      { value: 'price-desc', label: 'Maior Preço' },
                    ].map(opt => (
                      <label key={opt.value} className="flex items-center gap-3 cursor-pointer group">
                        <div
                          onClick={() => setSortBy(opt.value)}
                          className="w-4 h-4 border-2 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
                          style={{
                            borderColor: sortBy === opt.value ? 'var(--dealta-gold)' : 'var(--dealta-border)',
                            background: sortBy === opt.value ? 'var(--dealta-gold)' : 'transparent',
                          }}
                        >
                          {sortBy === opt.value && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </div>
                        <span
                          className="text-sm cursor-pointer transition-colors"
                          style={{ fontFamily: 'var(--font-body)', color: sortBy === opt.value ? 'var(--dealta-gold)' : 'var(--dealta-muted)' }}
                          onClick={() => setSortBy(opt.value)}
                        >
                          {opt.label}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Size Filter */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-dealta-black mb-3 pb-2 border-b border-dealta-light-gray" style={{ fontFamily: 'var(--font-body)' }}>
                    Tamanho
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {SIZE_OPTIONS.map(sz => (
                      <button
                        key={sz}
                        onClick={() => toggleSize(sz)}
                        className="size-chip cursor-pointer"
                        style={{
                          background: selectedSizes.includes(sz) ? 'var(--dealta-gold)' : 'transparent',
                          borderColor: selectedSizes.includes(sz) ? 'var(--dealta-gold)' : 'var(--dealta-border)',
                          color: selectedSizes.includes(sz) ? 'var(--dealta-black)' : 'var(--dealta-muted)',
                        }}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Filter */}
                <div>
                  <h4 className="text-xs font-black uppercase tracking-widest text-dealta-black mb-3 pb-2 border-b border-dealta-light-gray" style={{ fontFamily: 'var(--font-body)' }}>
                    Cor
                  </h4>
                  <div className="flex flex-wrap gap-3">
                    {COLORS.map(color => (
                      <button
                        key={color.name}
                        onClick={() => toggleColor(color.name)}
                        title={color.name}
                        className="group relative"
                        style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: color.hex,
                          border: selectedColors.includes(color.name) ? '3px solid var(--dealta-gold)' : '2px solid var(--dealta-border)',
                          outline: selectedColors.includes(color.name) ? '2px solid var(--dealta-gold)' : '2px solid transparent',
                          outlineOffset: '2px',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Clear Filters */}
                {(selectedSizes.length > 0 || selectedColors.length > 0 || sortBy !== 'relevance') && (
                  <button
                    onClick={() => { setSelectedSizes([]); setSelectedColors([]); setSortBy('relevance'); }}
                    className="w-full py-2 text-center text-xs font-bold uppercase tracking-widest border border-dealta-border text-dealta-muted hover:text-dealta-black hover:border-dealta-black transition-all"
                    style={{ fontFamily: 'var(--font-body)' }}
                  >
                    Limpar Filtros
                  </button>
                )}
              </div>
            </aside>
          )}

          {/* Product Grid */}
          <div className="flex-1">
            {/* Sort bar (no sidebar mode) */}
            {!showFilters && (
              <div className="flex items-center justify-between mb-8">
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--dealta-muted)' }}>
                  <span style={{ color: 'var(--dealta-text)', fontWeight: 700 }}>{displayProducts.length}</span> peças disponíveis
                </p>
                <select
                  value={sortBy}
                  onChange={e => setSortBy(e.target.value)}
                  className="input-field"
                  style={{ width: 'auto', padding: '0.5rem 1rem', fontSize: '0.8rem' }}
                >
                  <option value="relevance">Mais Relevantes</option>
                  <option value="price-asc">Menor Preço</option>
                  <option value="price-desc">Maior Preço</option>
                </select>
              </div>
            )}

            {showFilters && (
              <div className="flex items-center justify-between mb-6">
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--dealta-muted)' }}>
                  Exibindo <span style={{ color: 'var(--dealta-text)', fontWeight: 700 }}>{displayProducts.length}</span> produtos
                </p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
              {displayProducts.map((product, index) => {
                const isNew = index < 6;
                const wishLabel = WISH_LABELS[index % WISH_LABELS.length];
                const isHot = index < 3;
                const cleanLink = product.link.replace('https://www.dalufitnessatacado.com', '');
                const isHovered = hoveredIndex === index;

                return (
                  <article
                    key={index}
                    className="product-card group"
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => setHoveredIndex(null)}
                  >
                    {/* Image Area */}
                    <Link href={cleanLink} className="block product-card-image-wrapper" style={{ aspectRatio: '3/4' }}>
                      {isNew && (
                        <span className="product-card-badge">{isHot ? '🔥 Hot' : 'Novo'}</span>
                      )}

                      {product.imageUrl ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 33vw"
                          style={{ transition: 'transform 0.6s cubic-bezier(0.4,0,0.2,1)', transform: isHovered ? 'scale(1.08)' : 'scale(1)' }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-2" style={{ background: 'var(--dealta-light-gray)', color: 'var(--dealta-muted)' }}>
                          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <rect x="3" y="3" width="18" height="18" rx="2"/>
                            <circle cx="8.5" cy="8.5" r="1.5"/>
                            <polyline points="21 15 16 10 5 21"/>
                          </svg>
                          <span style={{ fontSize: '0.65rem', fontFamily: 'var(--font-body)' }}>Sem imagem</span>
                        </div>
                      )}

                      {/* Quick-add overlay */}
                      <div className="product-card-overlay">
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          letterSpacing: '0.15em',
                          textTransform: 'uppercase',
                          padding: '0.6rem 1.5rem',
                          background: 'var(--dealta-gold)',
                          color: 'var(--dealta-black)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                        }}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                          </svg>
                          Ver Produto
                        </span>
                      </div>
                    </Link>

                    {/* Card Body */}
                    <div style={{ padding: '1rem 1rem 1.25rem' }}>
                      {/* Desire trigger label */}
                      <div className="flex items-center gap-1 mb-2">
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.58rem',
                          fontWeight: 800,
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          color: isHot ? '#E879A0' : 'var(--dealta-gold)',
                        }}>
                          {wishLabel}
                        </span>
                        <div style={{ flex: 1, height: '1px', background: 'var(--dealta-light-gray)' }} />
                      </div>

                      <Link href={cleanLink}>
                        <h3
                          className="line-clamp-2"
                          style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            color: 'var(--dealta-text)',
                            lineHeight: 1.4,
                            minHeight: '2.3em',
                            marginBottom: '0.6rem',
                            transition: 'color 0.2s',
                          }}
                          onMouseEnter={e => (e.currentTarget.style.color = 'var(--dealta-gold)')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'var(--dealta-text)')}
                        >
                          {product.name}
                        </h3>
                      </Link>

                      {/* Price row */}
                      <div className="flex items-baseline gap-2 mb-2">
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '1.1rem',
                          fontWeight: 800,
                          color: 'var(--dealta-text)',
                        }}>
                          {product.priceText}
                        </span>
                        {product.installments && (
                          <span style={{
                            fontFamily: 'var(--font-body)',
                            fontSize: '0.68rem',
                            color: 'var(--dealta-muted)',
                          }}>
                            ou {product.installments}
                          </span>
                        )}
                      </div>

                      {/* Availability hint */}
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', color: '#E879A0', fontWeight: 700, marginBottom: '0.75rem' }}>
                        ✓ Disponível para Atacado
                      </p>

                      {/* Sizes */}
                      {product.sizes && product.sizes.length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {product.sizes.map(size => (
                            <span key={size} className="size-chip">{size}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Promotional Banner between products */}
            {displayProducts.length > 6 && (
              <a
                href="https://wa.me/5519996078511?text=Olá! Tenho interesse em condições especiais para atacado."
                target="_blank"
                rel="noopener noreferrer"
                className="block my-8 group"
              >
                <div style={{
                  background: 'var(--dealta-black)',
                  padding: '2rem 2.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  borderLeft: '4px solid var(--dealta-gold)',
                  transition: 'transform 0.3s',
                }}
                onMouseEnter={e => (e.currentTarget.style.transform = 'translateX(4px)')}
                onMouseLeave={e => (e.currentTarget.style.transform = 'translateX(0)')}
                >
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.6rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--dealta-gold)' }}>
                    Exclusivo para Revendedoras
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 900, color: '#fff', lineHeight: 1.1 }}>
                    Preços Especiais para<br/>
                    <span style={{ color: 'var(--dealta-gold)' }}>Lojistas e Atacado</span>
                  </h3>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)', maxWidth: '420px' }}>
                    Fale com nossa consultora e garanta as melhores condições de revenda, com descontos progressivos.
                  </p>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginTop: '0.5rem',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'var(--dealta-gold)',
                  }}>
                    Falar com Consultora
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </span>
                </div>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
