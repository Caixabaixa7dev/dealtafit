'use client';

import React, { useState } from 'react';
import { useCart } from '../../../components/cart/CartContext';
import Link from 'next/link';
import Image from 'next/image';
import PixModal from '../../../components/checkout/PixModal';

const COUPON_CODE = 'DEALTA5';
const COUPON_DISCOUNT = 0.05; // 5%

const SHIPPING_OPTIONS = [
  {
    id: 'mrlog-pac',
    name: 'MRLOG PAC',
    desc: 'Entrega em 5-8 dias úteis',
    price: 0,
    freeAbove: 3500,
    tag: 'Grátis acima de R$3.500',
  },
  {
    id: 'mrlog-sedex',
    name: 'MRLOG EXPRESS',
    desc: 'Entrega em 2-3 dias úteis',
    price: 28.90,
    tag: 'Mais Rápido',
  },
];

export default function CheckoutPage() {
  const { items: cartItems, cartTotal: total, removeItem, updateQuantity } = useCart();

  const [step, setStep] = useState<1 | 2>(1);
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'cartao'>('pix');
  const [shippingId, setShippingId] = useState('mrlog-pac');
  const [couponInput, setCouponInput] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponError, setCouponError] = useState('');
  const [showPixModal, setShowPixModal] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({
    nome: '',
    telefone: '',
    cpf: '',
    cep: '',
    endereco: '',
    numero: '',
    bairro: '',
    cidade: '',
    estado: '',
  });

  // Derived values
  const selectedShipping = SHIPPING_OPTIONS.find(s => s.id === shippingId)!;
  const shipping = selectedShipping?.id === 'mrlog-pac' && total >= 3500 ? 0 : (selectedShipping?.price ?? 0);
  const discountAmount = couponApplied ? total * COUPON_DISCOUNT : 0;
  const pixDiscount = paymentMethod === 'pix' && couponApplied ? discountAmount : 0;
  const finalTotal = total + shipping - (paymentMethod === 'pix' ? pixDiscount : 0);

  const applyCoupon = () => {
    if (couponInput.trim().toUpperCase() === COUPON_CODE) {
      setCouponApplied(true);
      setCouponError('');
    } else {
      setCouponApplied(false);
      setCouponError('Cupom inválido. Tente DEALTA5.');
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();

    if (paymentMethod === 'pix') {
      // Open the Veopag PIX modal instead of WhatsApp
      setShowPixModal(true);
      return;
    }

    // Cartão → WhatsApp redirect
    const sellerPhone = '5519996078511';
    let message = `*DEALTA FITNESS — NOVO PEDIDO*\n\n`;
    message += `*\uD83D\uDC64 CLIENTE:* ${customerInfo.nome}\n`;
    message += `*\uD83D\uDCF1 WHATSAPP:* ${customerInfo.telefone}\n`;
    message += `*\uD83D\uDCCD ENDERE\u00C7O:* ${customerInfo.endereco}, ${customerInfo.numero} — ${customerInfo.bairro}, ${customerInfo.cidade}/${customerInfo.estado} — CEP ${customerInfo.cep}\n\n`;
    message += `*\uD83D\uDCDC RESUMO DO PEDIDO:*\n`;
    cartItems.forEach(item => {
      message += `\u2022 ${item.quantity}x ${item.name} (${item.size}) — R$ ${item.price.toFixed(2).replace('.', ',')}\n`;
    });
    message += `\n*\uD83D\uDE9A ENTREGA:* ${selectedShipping.name} — ${shipping === 0 ? 'Gr\u00e1tis' : `R$ ${shipping.toFixed(2).replace('.', ',')}`}\n`;
    if (couponApplied) message += `*\uD83C\uDFF7 CUPOM:* ${COUPON_CODE} (-5% no PIX)\n`;
    message += `*\uD83D\uDCB0 TOTAL:* R$ ${finalTotal.toFixed(2).replace('.', ',')}\n`;
    message += `*\uD83D\uDCB3 PAGAMENTO:* Cart\u00e3o de Cr\u00e9dito\n\n`;
    message += `_Gostaria do link de pagamento para finalizar no cart\u00e3o._`;
    window.open(`https://wa.me/${sellerPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (cartItems.length === 0) {
    return (
      <div style={{ paddingTop: '120px', minHeight: '80vh' }} className="container text-center">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--dealta-gold)" strokeWidth="1" style={{ margin: '0 auto 1.5rem' }}>
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
          <line x1="3" y1="6" x2="21" y2="6"/>
          <path d="M16 10a4 4 0 01-8 0"/>
        </svg>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 900, marginBottom: '1rem' }}>Seu carrinho está vazio</h2>
        <p style={{ fontFamily: 'var(--font-body)', color: 'var(--dealta-muted)', marginBottom: '2rem' }}>Adicione peças exclusivas antes de finalizar.</p>
        <Link href="/" className="btn-primary inline-flex">
          <span>Explorar Coleção</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        </Link>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--dealta-off-white)', minHeight: '100vh', paddingTop: '0' }}>
      {/* ── PIX Payment Modal ── */}
      {showPixModal && (
        <PixModal
          amount={finalTotal}
          customerName={customerInfo.nome}
          customerEmail={`${customerInfo.telefone}@dealtafitness.com.br`}
          customerDocument={customerInfo.cpf}
          onClose={() => setShowPixModal(false)}
          onConfirmed={() => {
            setShowPixModal(false);
            alert('Pagamento registrado! Nossa consultora confirmará em breve no WhatsApp.');
          }}
        />
      )}

      {/* ── Step Progress Bar ── */}
      <div style={{
        background: '#fff',
        borderBottom: '1px solid var(--dealta-border)',
        padding: '1rem 0',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0', justifyContent: 'center' }}>
            {/* Step 1 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: step >= 1 ? 'var(--dealta-gold)' : 'var(--dealta-light-gray)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 800,
                color: step >= 1 ? 'var(--dealta-black)' : 'var(--dealta-muted)',
                transition: 'all 0.3s',
              }}>
                {step > 1 ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
                ) : '1'}
              </div>
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                color: step >= 1 ? 'var(--dealta-black)' : 'var(--dealta-muted)',
              }}>
                Informações
              </span>
            </div>

            {/* Divider */}
            <div style={{ flex: 1, height: '2px', background: step >= 2 ? 'var(--dealta-gold)' : 'var(--dealta-border)', margin: '0 1rem', maxWidth: '80px', transition: 'background 0.3s' }} />

            {/* Step 2 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: step >= 2 ? 'var(--dealta-gold)' : 'var(--dealta-light-gray)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 800,
                color: step >= 2 ? 'var(--dealta-black)' : 'var(--dealta-muted)',
                transition: 'all 0.3s',
              }}>
                2
              </div>
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                color: step >= 2 ? 'var(--dealta-black)' : 'var(--dealta-muted)',
              }}>
                Pagamento
              </span>
            </div>

            <div style={{ flex: 1, height: '2px', background: 'var(--dealta-border)', margin: '0 1rem', maxWidth: '80px' }} />

            {/* Step 3 */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '28px', height: '28px', borderRadius: '50%',
                background: 'var(--dealta-light-gray)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 800,
                color: 'var(--dealta-muted)',
              }}>
                3
              </div>
              <span style={{
                fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 700,
                letterSpacing: '0.08em', textTransform: 'uppercase',
                color: 'var(--dealta-muted)',
              }}>
                Confirmação
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="container" style={{ paddingTop: '2.5rem', paddingBottom: '4rem' }}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

          {/* ══ LEFT: Summary + Shipping + Coupon ══ */}
          <div className="lg:col-span-6 space-y-5">

            {/* Order Summary Card */}
            <div style={{ background: '#fff', border: '1px solid var(--dealta-border)', padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dealta-black)', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--dealta-light-gray)' }}>
                Resumo do Pedido
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0', paddingRight: '4px' }} className="custom-scrollbar">
                {cartItems.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '0.9rem', alignItems: 'center', paddingTop: '0.9rem', paddingBottom: '0.9rem', borderBottom: '1px solid var(--dealta-light-gray)' }}>
                    {/* Thumbnail */}
                    <div style={{ width: '52px', height: '65px', background: 'var(--dealta-light-gray)', flexShrink: 0, position: 'relative', overflow: 'hidden' }}>
                      {item.imageUrl && (
                        <Image src={item.imageUrl} alt={item.name} fill className="object-cover" sizes="52px" />
                      )}
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 600, color: 'var(--dealta-text)', lineHeight: 1.35, marginBottom: '0.2rem' }} className="line-clamp-2">
                        {item.name}
                      </p>
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', color: 'var(--dealta-muted)' }}>
                        Tam: <strong>{item.size}</strong>
                      </p>
                    </div>

                    {/* Qty + Price + Remove */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.4rem', flexShrink: 0 }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', fontWeight: 800, color: 'var(--dealta-text)' }}>
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        {/* qty controls */}
                        <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--dealta-border)', height: '26px' }}>
                          <button
                            onClick={() => updateQuantity(item.id, item.size, item.quantity - 1)}
                            style={{ width: '24px', height: '100%', fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--dealta-muted)', lineHeight: 1, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >−</button>
                          <span style={{ padding: '0 0.35rem', fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 700, minWidth: '22px', textAlign: 'center' }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.size, item.quantity + 1)}
                            style={{ width: '24px', height: '100%', fontFamily: 'var(--font-body)', fontSize: '1rem', color: 'var(--dealta-muted)', lineHeight: 1, border: 'none', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                          >+</button>
                        </div>
                        {/* remove button */}
                        <button
                          onClick={() => removeItem(item.id, item.size)}
                          title="Remover item"
                          style={{ color: 'var(--dealta-border)', transition: 'color 0.2s', background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                          onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                          onMouseLeave={e => (e.currentTarget.style.color = 'var(--dealta-border)')}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6"/>
                            <path d="M19 6l-1 14H6L5 6"/>
                            <path d="M10 11v6M14 11v6"/>
                            <path d="M9 6V4h6v2"/>
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Method Card */}
            <div style={{ background: '#fff', border: '1px solid var(--dealta-border)', padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dealta-black)', marginBottom: '1.25rem', paddingBottom: '1rem', borderBottom: '1px solid var(--dealta-light-gray)' }}>
                Método de Envio
              </h2>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {SHIPPING_OPTIONS.map(opt => (
                  <div
                    key={opt.id}
                    onClick={() => setShippingId(opt.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '1rem',
                      padding: '1rem 1.25rem',
                      border: `2px solid ${shippingId === opt.id ? 'var(--dealta-gold)' : 'var(--dealta-border)'}`,
                      background: shippingId === opt.id ? 'var(--dealta-gold-faded)' : 'transparent',
                      cursor: 'pointer', transition: 'all 0.2s',
                    }}
                  >
                    {/* Logo MRLOG */}
                    <div style={{
                      width: '52px', height: '32px', background: 'var(--dealta-black)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0, borderRadius: '3px',
                    }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.55rem', fontWeight: 900, color: 'var(--dealta-gold)', letterSpacing: '0.05em' }}>MRLOG</span>
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--dealta-text)' }}>
                        {opt.name}
                      </p>
                      <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.68rem', color: 'var(--dealta-muted)' }}>
                        {opt.desc}
                      </p>
                      {opt.tag && (
                        <span style={{
                          fontFamily: 'var(--font-body)',
                          fontSize: '0.55rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase',
                          color: 'var(--dealta-gold)', display: 'inline-block', marginTop: '0.2rem',
                        }}>
                          {opt.tag}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', fontWeight: 800, color: (opt.id === 'mrlog-pac' && total >= 3500) ? '#22c55e' : 'var(--dealta-text)' }}>
                        {opt.id === 'mrlog-pac' && total >= 3500 ? 'Grátis' : `R$ ${opt.price?.toFixed(2).replace('.', ',')}`}
                      </span>
                      <div style={{
                        width: '18px', height: '18px', borderRadius: '50%',
                        border: `2px solid ${shippingId === opt.id ? 'var(--dealta-gold)' : 'var(--dealta-border)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s',
                      }}>
                        {shippingId === opt.id && (
                          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--dealta-gold)' }} />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Coupon Card */}
            <div style={{ background: '#fff', border: '1px solid var(--dealta-border)', padding: '1.75rem' }}>
              <h2 style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 900, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dealta-black)', marginBottom: '1rem' }}>
                Cupom de Desconto
              </h2>

              {couponApplied ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700, color: '#166534' }}>Cupom DEALTA5 ativo!</p>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: '#166534' }}>5% de desconto no pagamento via PIX</p>
                  </div>
                  <button onClick={() => { setCouponApplied(false); setCouponInput(''); }} style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', color: '#dc2626', fontWeight: 700, background: 'none', border: 'none', cursor: 'pointer' }}>Remover</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <input
                    type="text"
                    placeholder="Ex: DEALTA5"
                    className="input-field"
                    style={{ flex: 1, height: '44px', textTransform: 'uppercase' }}
                    value={couponInput}
                    onChange={e => { setCouponInput(e.target.value); setCouponError(''); }}
                    onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                  />
                  <button
                    onClick={applyCoupon}
                    style={{
                      padding: '0 1.25rem', height: '44px',
                      background: 'var(--dealta-black)', color: '#fff',
                      fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 800,
                      letterSpacing: '0.08em', textTransform: 'uppercase',
                      border: 'none', cursor: 'pointer', flexShrink: 0, transition: 'background 0.2s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--dealta-charcoal)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'var(--dealta-black)')}
                  >
                    Aplicar
                  </button>
                </div>
              )}
              {couponError && (
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: '#dc2626', marginTop: '0.5rem' }}>{couponError}</p>
              )}
            </div>

            {/* Order Total Card */}
            <div style={{ background: 'var(--dealta-black)', padding: '1.75rem', color: '#fff' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>Subtotal</span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: '#fff' }}>R$ {total.toFixed(2).replace('.', ',')}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)' }}>Envio (MRLOG)</span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: shipping === 0 ? '#4ade80' : '#fff' }}>
                    {shipping === 0 ? 'Grátis' : `R$ ${shipping.toFixed(2).replace('.', ',')}`}
                  </span>
                </div>
                {couponApplied && paymentMethod === 'pix' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: '#4ade80' }}>Desconto PIX (-5%)</span>
                    <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: '#4ade80' }}>-R$ {pixDiscount.toFixed(2).replace('.', ',')}</span>
                  </div>
                )}
                <div style={{ borderTop: '1px solid rgba(212,168,75,0.2)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 800, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Total</span>
                  <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 900, color: 'var(--dealta-gold)' }}>
                    R$ {finalTotal.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ══ RIGHT: Customer Info + Payment ══ */}
          <div className="lg:col-span-6 space-y-5">

            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5">
              {/* Customer Data */}
              <div style={{ background: '#fff', border: '1px solid var(--dealta-border)', padding: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--dealta-light-gray)' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--dealta-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 800, color: 'var(--dealta-black)', flexShrink: 0 }}>1</div>
                  <h2 style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--dealta-black)' }}>Seus Dados de Entrega</h2>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>Nome Completo</label>
                    <input required type="text" placeholder="Ex: Maria Oliveira" className="input-field" style={{ height: '44px' }} value={customerInfo.nome} onChange={e => setCustomerInfo({ ...customerInfo, nome: e.target.value })} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>WhatsApp (com DDD)</label>
                      <input required type="tel" placeholder="(00) 00000-0000" className="input-field" style={{ height: '44px' }} value={customerInfo.telefone} onChange={e => setCustomerInfo({ ...customerInfo, telefone: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>
                        CPF / CNPJ
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="000.000.000-00"
                        className="input-field"
                        style={{ height: '44px' }}
                        value={customerInfo.cpf}
                        onChange={e => setCustomerInfo({ ...customerInfo, cpf: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-1 gap-4">
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>CEP</label>
                      <input required type="text" placeholder="00000-000" className="input-field" style={{ height: '44px', maxWidth: '180px' }} value={customerInfo.cep} onChange={e => setCustomerInfo({ ...customerInfo, cep: e.target.value })} />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div style={{ gridColumn: 'span 2 / span 2' }}>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>Rua / Logradouro</label>
                      <input required type="text" placeholder="Rua das Bromélias" className="input-field" style={{ height: '44px' }} value={customerInfo.endereco} onChange={e => setCustomerInfo({ ...customerInfo, endereco: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>Número</label>
                      <input required type="text" placeholder="123" className="input-field" style={{ height: '44px' }} value={customerInfo.numero} onChange={e => setCustomerInfo({ ...customerInfo, numero: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>Bairro</label>
                      <input required type="text" placeholder="Centro" className="input-field" style={{ height: '44px' }} value={customerInfo.bairro} onChange={e => setCustomerInfo({ ...customerInfo, bairro: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>Cidade</label>
                      <input required type="text" placeholder="Campinas" className="input-field" style={{ height: '44px' }} value={customerInfo.cidade} onChange={e => setCustomerInfo({ ...customerInfo, cidade: e.target.value })} />
                    </div>
                    <div>
                      <label style={{ display: 'block', fontFamily: 'var(--font-body)', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--dealta-muted)', marginBottom: '0.4rem' }}>Estado</label>
                      <input required type="text" placeholder="SP" maxLength={2} className="input-field" style={{ height: '44px', textTransform: 'uppercase' }} value={customerInfo.estado} onChange={e => setCustomerInfo({ ...customerInfo, estado: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div style={{ background: '#fff', border: '1px solid var(--dealta-border)', padding: '1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid var(--dealta-light-gray)' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: 'var(--dealta-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 800, color: 'var(--dealta-black)', flexShrink: 0 }}>2</div>
                  <h2 style={{ fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 900, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--dealta-black)' }}>Método de Pagamento</h2>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                  {[
                    {
                      id: 'pix' as const,
                      label: 'PIX',
                      desc: couponApplied ? '5% de desconto ativo!' : 'Aprovação imediata',
                      icon: (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2L2 7V17L12 22L22 17V7L12 2M10.9 16.5L6.5 12L7.9 10.6L10.9 13.6L17.6 6.9L19 8.3L10.9 16.5Z"/>
                        </svg>
                      ),
                      highlight: couponApplied,
                    },
                    {
                      id: 'cartao' as const,
                      label: 'Cartão',
                      desc: 'Via link pela consultora',
                      icon: (
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                        </svg>
                      ),
                      highlight: false,
                    },
                  ].map(opt => (
                    <div
                      key={opt.id}
                      onClick={() => setPaymentMethod(opt.id)}
                      style={{
                        padding: '1rem', border: `2px solid ${paymentMethod === opt.id ? 'var(--dealta-gold)' : 'var(--dealta-border)'}`,
                        background: paymentMethod === opt.id ? 'var(--dealta-gold-faded)' : 'transparent',
                        cursor: 'pointer', transition: 'all 0.2s',
                        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', textAlign: 'center',
                        position: 'relative',
                      }}
                    >
                      {opt.highlight && (
                        <div style={{
                          position: 'absolute', top: '-8px', right: '-8px',
                          background: '#22c55e', color: '#fff',
                          fontFamily: 'var(--font-body)', fontSize: '0.5rem', fontWeight: 900,
                          padding: '0.15rem 0.4rem', letterSpacing: '0.05em',
                          borderRadius: '3px',
                        }}>-5%</div>
                      )}
                      <div style={{ color: paymentMethod === opt.id ? 'var(--dealta-gold)' : 'var(--dealta-muted)', transition: 'color 0.2s' }}>
                        {opt.icon}
                      </div>
                      <div>
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--dealta-text)' }}>{opt.label}</p>
                        <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.65rem', color: opt.highlight ? '#166534' : 'var(--dealta-muted)', marginTop: '0.2rem', fontWeight: opt.highlight ? 700 : 400 }}>{opt.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {paymentMethod === 'pix' && !couponApplied && (
                  <div style={{ background: 'rgba(34,197,94,0.06)', border: '1px solid rgba(34,197,94,0.25)', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: '#166534' }}>
                      Use o cupom <strong>DEALTA5</strong> para 5% de desconto no PIX!
                    </p>
                  </div>
                )}
              </div>

              {/* CTA Button */}
              <button
                type="submit"
                className="btn-primary"
                style={{ width: '100%', justifyContent: 'center', padding: '1.1rem 2rem', fontSize: '0.8rem' }}
              >
                {paymentMethod === 'cartao' ? (
                  <>
                    <span>Contatar Consultora</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                  </>
                ) : (
                  <>
                    <span>Finalizar via PIX{couponApplied ? ' (-5%)' : ''}</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L2 7V17L12 22L22 17V7L12 2M10.9 16.5L6.5 12L7.9 10.6L10.9 13.6L17.6 6.9L19 8.3L10.9 16.5Z"/>
                    </svg>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.history.back()}
                style={{
                  width: '100%', padding: '0.8rem', textAlign: 'center',
                  fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 700,
                  letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--dealta-muted)',
                  background: 'transparent', border: '1px solid var(--dealta-border)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--dealta-black)'; e.currentTarget.style.color = 'var(--dealta-black)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--dealta-border)'; e.currentTarget.style.color = 'var(--dealta-muted)'; }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
                Voltar para o Carrinho
              </button>
            </form>

            {/* Trust Badges */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', padding: '1rem 0', borderTop: '1px solid var(--dealta-border)' }}>
              {[
                { icon: '🔒', label: 'Seguro SSL' },
                { icon: '✅', label: 'Pagamento Protegido' },
                { icon: '🚀', label: 'Envio Rápido' },
              ].map((badge, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                  <span style={{ fontSize: '1.25rem' }}>{badge.icon}</span>
                  <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.6rem', color: 'var(--dealta-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>{badge.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
