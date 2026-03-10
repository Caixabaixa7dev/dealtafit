'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './CartContext';

export default function CartSidebar() {
  const { isCartOpen, setIsCartOpen, items, updateQuantity, removeItem, cartTotal } = useCart();

  if (!isCartOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="cart-backdrop"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Sidebar panel */}
      <div className="cart-sidebar">

        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{
            background: 'var(--dealta-black)',
            borderBottom: '1px solid rgba(212,168,75,0.2)',
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: '0.7rem',
                fontWeight: 800,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--dealta-gold)',
              }}
            >
              Carrinho
            </h2>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)', marginTop: '2px' }}>
              {items.length} {items.length === 1 ? 'item' : 'itens'} selecionados
            </p>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Fechar carrinho"
            style={{ color: 'rgba(255,255,255,0.5)', transition: 'color 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--dealta-gold)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto" style={{ background: 'var(--dealta-white)' }}>
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 px-6 py-16">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" style={{ color: 'var(--dealta-border)' }}>
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'var(--dealta-muted)', textAlign: 'center' }}>
                Seu carrinho está vazio.<br/>
                <span style={{ fontSize: '0.8rem', color: 'var(--dealta-border)' }}>Adicione peças para continuar.</span>
              </p>
              <button
                onClick={() => setIsCartOpen(false)}
                style={{
                  background: 'var(--dealta-black)',
                  color: '#fff',
                  fontFamily: 'var(--font-body)',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  padding: '0.75rem 1.75rem',
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'background 0.2s',
                }}
              >
                Continuar Comprando
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-0 p-4">
              {items.map((item, index) => (
                <div
                  key={`${item.id}-${item.size}-${index}`}
                  className="flex gap-4 py-4"
                  style={{ borderBottom: '1px solid var(--dealta-border)' }}
                >
                  {/* Product Image */}
                  <div
                    className="flex-shrink-0 overflow-hidden"
                    style={{ width: '64px', height: '80px', background: 'var(--dealta-light-gray)', position: 'relative' }}
                  >
                    {item.imageUrl ? (
                      <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="64px" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--dealta-border)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                          <rect x="3" y="3" width="18" height="18" rx="2"/>
                          <polyline points="21 15 16 10 5 21"/>
                        </svg>
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div className="flex justify-between items-start gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/${item.id}`}
                          onClick={() => setIsCartOpen(false)}
                          className="line-clamp-2"
                          style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 500, color: 'var(--dealta-text)' }}
                        >
                          {item.name}
                        </Link>
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--dealta-muted)', marginTop: '2px' }}>
                          Tam: <strong>{item.size}</strong>
                        </p>
                      </div>
                      <button
                        onClick={() => removeItem(item.id, item.size)}
                        aria-label="Remover item"
                        style={{ color: 'var(--dealta-border)', flexShrink: 0, transition: 'color 0.2s' }}
                        onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                        onMouseLeave={e => (e.currentTarget.style.color = 'var(--dealta-border)')}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6"/>
                          <path d="M19 6l-1 14H6L5 6"/>
                          <path d="M10 11v6M14 11v6"/>
                          <path d="M9 6V4h6v2"/>
                        </svg>
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Qty Controller */}
                      <div
                        className="flex items-center"
                        style={{ border: '1px solid var(--dealta-border)' }}
                      >
                        <button
                          onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                          style={{ padding: '0.3rem 0.6rem', fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--dealta-muted)', lineHeight: 1 }}
                        >−</button>
                        <span style={{ padding: '0.3rem 0.6rem', fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, minWidth: '28px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                          style={{ padding: '0.3rem 0.6rem', fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--dealta-muted)', lineHeight: 1 }}
                        >+</button>
                      </div>

                      {/* Item Total */}
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', fontWeight: 700, color: 'var(--dealta-text)' }}>
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div
            className="px-5 py-5"
            style={{ borderTop: '1px solid var(--dealta-border)', background: 'var(--dealta-off-white)' }}
          >
            <div className="flex justify-between items-center mb-4">
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, color: 'var(--dealta-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Subtotal
              </span>
              <span style={{ fontFamily: 'var(--font-body)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--dealta-text)' }}>
                R$ {cartTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="btn-primary w-full justify-center mb-3 block text-center"
              style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
            >
              <span>Finalizar Pedido</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: 'relative', zIndex: 1 }}>
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </Link>

            <button
              onClick={() => setIsCartOpen(false)}
              style={{
                width: '100%',
                fontFamily: 'var(--font-body)',
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: 'var(--dealta-muted)',
                padding: '0.65rem',
                border: '1px solid var(--dealta-border)',
                background: 'transparent',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--dealta-black)';
                e.currentTarget.style.color = 'var(--dealta-black)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--dealta-border)';
                e.currentTarget.style.color = 'var(--dealta-muted)';
              }}
            >
              Continuar Comprando
            </button>
          </div>
        )}
      </div>
    </>
  );
}
