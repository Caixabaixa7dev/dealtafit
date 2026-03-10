import { NextRequest, NextResponse } from 'next/server';

const VEOPAG_BASE = 'https://api.veopag.com';

async function authenticateVeopag(): Promise<string> {
  const clientId = process.env.VEOPAG_CLIENT_ID;
  const clientSecret = process.env.VEOPAG_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Credenciais Veopag não configuradas no servidor.');
  }

  const res = await fetch(`${VEOPAG_BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: clientId, client_secret: clientSecret }),
  });

  if (!res.ok) {
    const err = await res.text().catch(() => res.statusText);
    throw new Error(`Veopag auth falhou (${res.status}): ${err}`);
  }

  const data = await res.json();
  return data.token;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, customerName, customerEmail, customerDocument } = body;

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Valor inválido.' }, { status: 400 });
    }

    // 1. Authenticate
    const token = await authenticateVeopag();

    // 2. Create PIX deposit
    const externalId = `DEALTA_${Date.now()}`;
    const depositRes = await fetch(`${VEOPAG_BASE}/api/payments/deposit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        amount,
        external_id: externalId,
        clientCallbackUrl: process.env.NEXT_PUBLIC_SITE_URL
          ? `${process.env.NEXT_PUBLIC_SITE_URL}/api/veopag/callback`
          : 'https://dealtafitness.com.br/api/veopag/callback',
        payer: {
          name: customerName || 'Cliente DEALTA',
          email: customerEmail || 'cliente@dealtafitness.com.br',
          document: (customerDocument || '00000000000').replace(/\D/g, ''),
        },
      }),
    });

    if (!depositRes.ok) {
      const errText = await depositRes.text().catch(() => depositRes.statusText);
      throw new Error(`Veopag deposit falhou (${depositRes.status}): ${errText}`);
    }

    const depositData = await depositRes.json();
    const qrCodeResponse = depositData.qrCodeResponse || depositData;

    return NextResponse.json({ qrcode: qrCodeResponse.qrcode, external_id: externalId });
  } catch (err: any) {
    console.error('[VEOPAG PIX ERROR]', err);
    return NextResponse.json(
      { error: err?.message || 'Erro ao gerar PIX. Tente novamente.' },
      { status: 500 }
    );
  }
}
