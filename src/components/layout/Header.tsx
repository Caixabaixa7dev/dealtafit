'use client';

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "../cart/CartContext";

export default function Header() {
  const { cartCount, setIsCartOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/lancamentos', label: 'Lançamentos' },
    { href: '/conjunto-de-calca', label: 'Conjuntos Calça' },
    { href: '/conjunto-de-short', label: 'Conjuntos Short' },
    { href: '/avulsos', label: 'Avulsos' },
  ];

  return (
    <>
      <header
        className="header-wrapper"
        style={{
          boxShadow: scrolled ? '0 4px 32px rgba(0,0,0,0.3), 0 1px 0 rgba(212,168,75,0.2)' : '0 1px 0 rgba(212,168,75,0.12)',
        }}
      >
        {/* === TOP BAR: Wholesale promo message === */}
        <div style={{ background: 'var(--dealta-gold)', color: 'var(--dealta-black)' }}
          className="py-1.5 text-center"
        >
          <p className="font-body text-[0.65rem] font-800 tracking-widest uppercase">
            Fornecedor Atacadista Direto de Fábrica &nbsp;·&nbsp; Condições Especiais para Lojistas &nbsp;·&nbsp; Consulte-nos
          </p>
        </div>

        {/* === MAIN HEADER ROW === */}
        <div className="container py-3 flex items-center justify-between gap-4">

          {/* Left: Hamburger */}
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Menu"
              className="text-white hover:text-amber-400 transition-colors md:hidden"
            >
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <line x1="3" y1="6"  x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            {/* Desktop Search */}
            <div className="hidden md:flex flex-1 max-w-xs">
              <form action="/busca" method="get" className="relative w-full">
                <input
                  type="text"
                  name="q"
                  placeholder="Buscar produtos..."
                  autoComplete="off"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    borderRadius: '2px',
                    fontSize: '0.8rem',
                    fontFamily: 'var(--font-body)',
                    width: '100%',
                    padding: '0.45rem 1rem 0.45rem 2.5rem',
                    outline: 'none',
                    transition: 'border-color 0.3s',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'var(--dealta-gold)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.12)')}
                />
                <svg className="absolute left-3 top-2.5 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </form>
            </div>
          </div>

          {/* Center: Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="block hover:opacity-85 transition-opacity">
              <img src="/logo.png" alt="DEALTA FITNESS" style={{ height: '64px', objectFit: 'contain' }} />
            </Link>
          </div>

          {/* Right: Icons */}
          <div className="flex items-center gap-5 justify-end flex-1">
            <Link href="/login" aria-label="Minha Conta" className="hidden md:block text-gray-400 hover:text-amber-400 transition-colors">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
            </Link>
            <button
              onClick={() => setIsCartOpen(true)}
              aria-label="Carrinho"
              className="relative text-gray-400 hover:text-amber-400 transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              {cartCount > 0 && (
                <span
                  className="absolute -top-2 -right-2 text-[10px] font-black rounded-full flex items-center justify-center"
                  style={{ background: 'var(--dealta-gold)', color: '#000', minWidth: '18px', height: '18px', padding: '0 4px' }}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* === DESKTOP NAV BAR === */}
        <nav className="hidden md:block border-t" style={{ borderColor: 'rgba(212,168,75,0.12)' }}>
          <ul className="container flex items-center justify-center gap-2">
            {navLinks.map(link => (
              <li key={link.href}>
                <Link href={link.href} className="header-nav-link">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* === MOBILE MENU DROPDOWN === */}
        {menuOpen && (
          <div
            className="md:hidden border-t"
            style={{ background: 'var(--dealta-charcoal)', borderColor: 'rgba(212,168,75,0.15)' }}
          >
            <ul className="container py-4 flex flex-col gap-1">
              {navLinks.map(link => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-2.5 px-2 text-sm font-semibold text-gray-300 hover:text-amber-400 uppercase tracking-wider transition-colors"
                    style={{ fontFamily: 'var(--font-body)', letterSpacing: '0.08em', fontSize: '0.72rem' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            {/* Mobile Search */}
            <div className="container pb-4">
              <form action="/busca" method="get" className="relative">
                <input
                  type="text"
                  name="q"
                  placeholder="Buscar..."
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.12)',
                    color: '#fff',
                    borderRadius: '2px',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-body)',
                    width: '100%',
                    padding: '0.6rem 1rem 0.6rem 2.5rem',
                    outline: 'none',
                  }}
                />
                <svg className="absolute left-3 top-3 text-gray-500" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
              </form>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
