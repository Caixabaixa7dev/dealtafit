'use client';

import React, { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';

interface PixData {
  qrcode: string;
  external_id: string;
}

interface PixModalProps {
  amount: number;
  customerName: string;
  customerEmail?: string;
  customerDocument?: string;
  onClose: () => void;
  onConfirmed?: () => void;
}

export default function PixModal({
  amount,
  customerName,
  customerEmail,
  customerDocument,
  onClose,
  onConfirmed,
}: PixModalProps) {
  const [loading, setLoading] = useState(true);
  const [pixData, setPixData] = useState<PixData | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function generatePix() {
      try {
        setLoading(true);
        setError('');

        const res = await fetch('/api/veopag/pix', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount,
            customerName,
            customerEmail,
            customerDocument,
          }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Erro desconhecido ao gerar PIX.');
        }

        setPixData(data);
      } catch (err: any) {
        setError(err.message || 'Não foi possível gerar o PIX. Tente novamente.');
      } finally {
        setLoading(false);
      }
    }

    generatePix();
  }, [amount, customerName, customerEmail, customerDocument]);

  const handleCopy = () => {
    if (pixData?.qrcode) {
      navigator.clipboard.writeText(pixData.qrcode);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  // Determine if qrcode is a payload (copia-e-cola) or already a base64 image
  const isPayload = pixData?.qrcode && (
    pixData.qrcode.startsWith('000201') || pixData.qrcode.length < 1000
  );

  return (
    /* Backdrop */
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.65)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.2s ease both',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pixSpin { 100% { transform: rotate(360deg); } }
      `}</style>

      <div
        style={{
          background: '#fff',
          width: '100%',
          maxWidth: '420px',
          maxHeight: '90vh',
          overflowY: 'auto',
          position: 'relative',
          animation: 'slideUp 0.3s cubic-bezier(0.4,0,0.2,1) both',
        }}
      >
        {/* Header */}
        <div style={{
          background: 'var(--dealta-black)',
          padding: '1.25rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '2px solid var(--dealta-gold)',
        }}>
          <div>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.6rem', fontWeight: 800, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--dealta-gold)', marginBottom: '2px' }}>
              DEALTA FITNESS
            </p>
            <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', fontWeight: 900, color: '#fff' }}>
              Pagar com PIX
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{ color: 'rgba(255,255,255,0.5)', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.2s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--dealta-gold)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.5)')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        {/* Value Banner */}
        <div style={{ background: 'var(--dealta-gold-faded)', borderBottom: '1px solid var(--dealta-border)', padding: '1rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: 'var(--dealta-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Total a pagar
          </span>
          <span style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 900, color: 'var(--dealta-black)' }}>
            R$ {amount.toFixed(2).replace('.', ',')}
          </span>
        </div>

        {/* Body */}
        <div style={{ padding: '1.5rem' }}>
          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '2rem 0', textAlign: 'center' }}>
              <div style={{
                width: '44px', height: '44px',
                border: '3px solid var(--dealta-border)',
                borderTopColor: 'var(--dealta-gold)',
                borderRadius: '50%',
                animation: 'pixSpin 0.8s linear infinite',
              }} />
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.9rem', color: 'var(--dealta-text)' }}>
                Gerando PIX...
              </p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', color: 'var(--dealta-muted)' }}>
                Aguarde enquanto preparamos seu pagamento.
              </p>
            </div>
          )}

          {error && (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 700, color: '#dc2626', marginBottom: '0.5rem' }}>Erro ao gerar PIX</p>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', color: 'var(--dealta-muted)', marginBottom: '1.5rem' }}>{error}</p>
              <button
                onClick={onClose}
                className="btn-primary"
                style={{ display: 'inline-flex', justifyContent: 'center' }}
              >
                <span>Fechar e Tentar Novamente</span>
              </button>
            </div>
          )}

          {!loading && !error && pixData && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
              {/* Success message */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', padding: '0.75rem 1.25rem', borderRadius: '2px', width: '100%' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 600, color: '#166534' }}>
                  PIX gerado! Escaneie ou copie o código abaixo.
                </p>
              </div>

              {/* QR Code */}
              <div style={{ background: '#fff', padding: '1rem', border: '1px solid var(--dealta-border)', display: 'inline-flex' }}>
                {isPayload ? (
                  <QRCode value={pixData.qrcode} size={190} />
                ) : (
                  <img
                    src={pixData.qrcode.includes('data:image') ? pixData.qrcode : `data:image/png;base64,${pixData.qrcode}`}
                    alt="PIX QR Code"
                    style={{ width: 190, height: 190, display: 'block' }}
                  />
                )}
              </div>

              {/* Instructions */}
              <div style={{ width: '100%', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.72rem', color: 'var(--dealta-muted)', marginBottom: '0.75rem' }}>
                  Ou use o <strong>Pix Copia e Cola</strong>:
                </p>

                {/* Copia-e-cola field */}
                <div style={{
                  background: 'var(--dealta-light-gray)',
                  border: '1px solid var(--dealta-border)',
                  padding: '0.75rem 1rem',
                  fontFamily: 'monospace',
                  fontSize: '0.65rem',
                  color: 'var(--dealta-muted)',
                  wordBreak: 'break-all',
                  textAlign: 'left',
                  maxHeight: '80px',
                  overflowY: 'auto',
                  marginBottom: '0.75rem',
                }}>
                  {pixData.qrcode}
                </div>

                {/* Copy Button */}
                <button
                  onClick={handleCopy}
                  style={{
                    width: '100%',
                    padding: '0.9rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.6rem',
                    background: copied ? '#16a34a' : 'var(--dealta-black)',
                    color: '#fff',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.78rem',
                    fontWeight: 800,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    border: 'none',
                    cursor: 'pointer',
                    transition: 'background 0.3s',
                  }}
                >
                  {copied ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      Código Copiado!
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
                      </svg>
                      Copiar Chave PIX
                    </>
                  )}
                </button>
              </div>

              {/* Timer hint */}
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: 'var(--dealta-muted)', textAlign: 'center' }}>
                ⏱ O PIX expira em <strong>30 minutos</strong>. Após o pagamento, nossa consultora confirmará o pedido por WhatsApp.
              </p>

              {onConfirmed && (
                <button
                  onClick={onConfirmed}
                  style={{
                    fontFamily: 'var(--font-body)', fontSize: '0.72rem', fontWeight: 700,
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    color: 'var(--dealta-muted)', textDecoration: 'underline',
                    background: 'none', border: 'none', cursor: 'pointer',
                  }}
                >
                  Já realizei o pagamento →
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
