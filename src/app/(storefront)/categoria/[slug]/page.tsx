'use client';

import React from 'react';
import ProductGrid from '../../../../components/ui/ProductGrid';
import catalogData from '../../../../catalog.json';
import Link from 'next/link';
import { use } from 'react';

const normalize = (str: string) =>
  str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, '');

const VALID_CATEGORIES = ['lancamentos', 'colecoes', 'conjunto-de-calca', 'conjunto-de-short', 'avulsos'];

const titleMap: Record<string, string> = {
  'lancamentos': 'Últimos Lançamentos',
  'colecoes': 'Coleção Completa',
  'conjunto-de-calca': 'Conjuntos de Calça',
  'conjunto-de-short': 'Conjuntos de Short',
  'avulsos': 'Peças Avulsas',
};

const subtitleMap: Record<string, string> = {
  'lancamentos': 'As peças mais novas e desejadas da coleção DEALTA',
  'colecoes': 'Alta compressão, estilo e conforto — tudo numa coleção só',
  'conjunto-de-calca': 'Leggings e calças de alto desempenho para treinar com estilo',
  'conjunto-de-short': 'Shorts e bermudas para cada tipo de treino',
  'avulsos': 'Complete o visual com peças avulsas exclusivas',
};

export default function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  if (!VALID_CATEGORIES.includes(slug)) {
    return (
      <div className="container py-24 text-center">
        <h1 className="text-2xl font-bold text-dealta-black">Categoria não encontrada</h1>
        <Link href="/" className="btn-primary inline-flex mt-8">Voltar à loja</Link>
      </div>
    );
  }

  const rawProducts = Array.isArray(catalogData) ? catalogData : [];

  const categoryProducts = rawProducts.map((p: any) => {
    const parsedPrice = p.price ? parseFloat(p.price.replace('R$', '').replace(',', '.').trim()) : 0;

    let imageUrl = p.image || '';
    if (imageUrl && !imageUrl.startsWith('http') && imageUrl !== '') {
      imageUrl = `https:${imageUrl}`;
    }

    const installments = parsedPrice > 0 ? `3x R$ ${(parsedPrice / 3).toFixed(2).replace('.', ',')}` : '';

    const generatedSlug = `/${(p.name || 'produto').normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}`;
    const productLink = p.link ? p.link.replace('https://www.dalufitnessatacado.com', '') : generatedSlug;

    return {
      name: p.name || 'Produto sem nome',
      priceText: p.price || 'Sem preço',
      installments,
      link: productLink,
      imageUrl,
      sizes: ['PP', 'P', 'M', 'G', 'GG'],
    };
  }).filter(product => {
    const normalizedName = normalize(product.name);

    if (slug === 'lancamentos') return true;
    if (slug === 'colecoes') return true;

    if (slug === 'avulsos') {
      return !normalizedName.includes('conjunto') && !normalizedName.includes('kit');
    }

    if (slug === 'conjunto-de-calca') {
      return normalizedName.includes('conjunto') && (normalizedName.includes('calca') || normalizedName.includes('legging'));
    }

    if (slug === 'conjunto-de-short') {
      return normalizedName.includes('conjunto') && (normalizedName.includes('short') || normalizedName.includes('bermuda'));
    }

    return normalizedName.includes(normalize(slug).replace('conjunto-de-', ''));
  });

  const pageTitle = titleMap[slug] || slug.replace(/-/g, ' ').toUpperCase();
  const pageSubtitle = subtitleMap[slug] || '';

  return (
    <div style={{ background: 'var(--dealta-off-white)', minHeight: '100vh' }}>
      {/* Category Hero Banner */}
      <div style={{
        background: 'var(--dealta-black)',
        padding: '4rem 0',
        position: 'relative',
        overflow: 'hidden',
        borderBottom: '1px solid rgba(212,168,75,0.3)',
      }}>
        {/* Gold accent line */}
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: 'var(--dealta-gold)' }} />

        <div className="container">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-6"
            style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em' }}>
            <Link href="/" style={{ color: 'rgba(255,255,255,0.4)', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--dealta-gold)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.4)')}>
              Início
            </Link>
            <span>›</span>
            <span style={{ color: 'var(--dealta-gold)' }}>{pageTitle}</span>
          </div>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
            <div>
              <span className="wholesale-badge mb-4 inline-block">
                DEALTA FITNESS
              </span>
              <h1 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.75rem, 4vw, 3rem)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                marginBottom: '0.75rem',
              }}>
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.55)', lineHeight: 1.6 }}>
                  {pageSubtitle}
                </p>
              )}
            </div>

            {/* Product count badge */}
            <div style={{
              background: 'rgba(212,168,75,0.12)',
              border: '1px solid rgba(212,168,75,0.3)',
              padding: '1rem 1.5rem',
              textAlign: 'center',
              flexShrink: 0,
            }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontSize: '2rem', fontWeight: 900, color: 'var(--dealta-gold)', display: 'block' }}>
                {categoryProducts.length}
              </span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                peças disponíveis
              </span>
            </div>
          </div>
        </div>
      </div>

      {categoryProducts.length > 0 ? (
        <ProductGrid
          title=""
          products={categoryProducts}
          showFilters={true}
        />
      ) : (
        <div className="container py-24 text-center">
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--dealta-border)" strokeWidth="1" className="mx-auto mb-6">
            <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, color: 'var(--dealta-text)', marginBottom: '0.75rem' }}>
            Nenhuma peça encontrada
          </h3>
          <p style={{ fontFamily: 'var(--font-body)', color: 'var(--dealta-muted)', marginBottom: '2rem' }}>
            Esta coleção está sendo atualizada para você. Que tal explorar outras categorias?
          </p>
          <Link href="/" className="btn-primary inline-flex">
            <span>Ver Vitrine Completa</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
            </svg>
          </Link>
        </div>
      )}
    </div>
  );
}
