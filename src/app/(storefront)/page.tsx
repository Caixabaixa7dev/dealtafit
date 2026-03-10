import ProductGrid from '../../components/ui/ProductGrid';
import catalogData from '../../catalog.json';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  // Safe parsing since the JSON is an array directly
  const rawProducts = Array.isArray(catalogData) ? catalogData : [];

  const generateSlug = (name: string) => 
    name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

  // Transform our scraped objects to our defined Product interface
  const formattedProducts = rawProducts.map((p: any) => {
    // Basic price parsing (remove "R$", replace "," with ".")
    const parsedPriceContent = p.price ? parseFloat(p.price.replace('R$', '').replace(',', '.').trim()) : 0;
    
    // Clean and validate the image URL
    let imageUrl = p.image || '';
    if (imageUrl && !imageUrl.startsWith('http') && imageUrl !== '') {
       imageUrl = `https:${imageUrl}`;
    }

    // Try to get installments. Assume "3x de R$X" basically
    const installmentValue = parsedPriceContent > 0 ? (parsedPriceContent / 3).toFixed(2).replace('.', ',') : '';
    const installments = parsedPriceContent > 0 ? `3x de R$${installmentValue}` : '';

    const generatedSlug = `/${generateSlug(p.name || 'produto')}`;
    const productLink = p.link ? p.link.replace('https://www.dalufitnessatacado.com', '') : generatedSlug;

    return {
      name: p.name || 'Produto sem nome',
      priceText: p.price || 'Sem preço',
      installments: installments,
      link: productLink,
      imageUrl: imageUrl,
      // Create some fake size arrays if none are scraped, or leave empty
      sizes: ['P', 'M', 'G'] 
    };
  });

  return (
    <>
      {/* ============================================================
          HERO SECTION — Full-height, animated, luxury styles
          ============================================================ */}
      <section
        style={{
          position: 'relative',
          minHeight: '90vh',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          background: 'var(--dealta-black)',
        }}
      >
        {/* Background Image */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=1920&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center 20%',
            opacity: 0.4,
          }}
        />
        {/* Gradient Overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(105deg, rgba(13,13,13,0.92) 45%, rgba(13,13,13,0.3) 100%)',
          }}
        />
        {/* Gold accent bar on left */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: '20%',
            bottom: '20%',
            width: '3px',
            background: 'var(--dealta-gold)',
            opacity: 0.6,
          }}
        />

        {/* Content */}
        <div className="container" style={{ position: 'relative', zIndex: 10, paddingTop: '4rem', paddingBottom: '4rem' }}>
          <div style={{ maxWidth: '640px' }}>
            <span
              className="wholesale-badge hero-animate"
              style={{ marginBottom: '1.5rem', display: 'inline-block' }}
            >
              Fornecedor Atacadista Direto de Fábrica
            </span>

            <h1
              className="hero-animate hero-animate-delay-1"
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.5rem, 7vw, 5rem)',
                fontWeight: 900,
                color: '#FFFFFF',
                lineHeight: 1.05,
                marginBottom: '1.5rem',
                letterSpacing: '-0.02em',
              }}
            >
              Nova Coleção<br />
              <span style={{ color: 'var(--dealta-gold)' }}>DEALTA</span>{' '}
              <span style={{ color: 'rgba(255,255,255,0.5)', fontWeight: 400, fontStyle: 'italic' }}>Fitness</span>
            </h1>

            <p
              className="hero-animate hero-animate-delay-2"
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'clamp(0.9rem, 2vw, 1.1rem)',
                color: 'rgba(255,255,255,0.65)',
                lineHeight: 1.75,
                marginBottom: '2.5rem',
                maxWidth: '480px',
              }}
            >
              Peças de alta compressão, conforto extremo e estilo único para o nicho feminino.
              Somos <strong style={{ color: '#fff' }}>fornecedores premium</strong> com condições especiais para lojistas e revendedoras.
            </p>

            <div className="hero-animate hero-animate-delay-3 flex flex-col sm:flex-row gap-4">
              <a href="#produtos" className="btn-primary">
                <span>Explorar Produtos</span>
                <svg style={{ position: 'relative', zIndex: 1 }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                </svg>
              </a>
              <Link href="/lancamentos" className="btn-outline">
                Ver Lançamentos
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div
          style={{
            position: 'absolute',
            bottom: '2.5rem',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            opacity: 0.5,
          }}
        >
          <span style={{ fontFamily: 'var(--font-body)', fontSize: '0.6rem', letterSpacing: '0.2em', color: '#fff', textTransform: 'uppercase' }}>Deslize</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5">
            <line x1="12" y1="5" x2="12" y2="19" /><polyline points="19 12 12 19 5 12" />
          </svg>
        </div>
      </section>

      {/* ============================================================
          FEATURE PERKS STRIP
          ============================================================ */}
      <section style={{ background: 'var(--dealta-charcoal)', borderBottom: '1px solid rgba(212,168,75,0.12)' }}>
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              borderLeft: '1px solid rgba(255,255,255,0.06)',
            }}
          >
            {[
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M5 12h14"/><path d="M12 5l7 7-7 7"/>
                  </svg>
                ),
                title: 'Frete Grátis*',
                desc: 'Compras acima de R$3.500 via PAC',
              },
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <rect x="1" y="4" width="22" height="16" rx="2"/>
                    <line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                ),
                title: 'Parcele sem Juros',
                desc: 'Até 3x no Cartão via Consultora',
              },
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                  </svg>
                ),
                title: 'Compra Segura',
                desc: 'Dados criptografados e protegidos',
              },
              {
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                ),
                title: 'Só para Mulheres',
                desc: 'Nicho 100% feminino, moda fitness',
              },
            ].map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1.5rem 2rem',
                  borderRight: '1px solid rgba(255,255,255,0.06)',
                  borderBottom: '1px solid rgba(255,255,255,0.04)',
                }}
              >
                <span style={{ color: 'var(--dealta-gold)', flexShrink: 0 }}>{item.icon}</span>
                <div>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.78rem', fontWeight: 700, color: '#fff', marginBottom: '2px' }}>{item.title}</p>
                  <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', color: 'rgba(255,255,255,0.4)' }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Display Section */}
      <div id="produtos">
        <ProductGrid title="DESTAQUES DA LOJA" products={formattedProducts.slice(0, 16)} />
      </div>
      
      {/* ============================================================
          ASPIRATIONAL CATEGORY BANNERS — Desire-driven
          ============================================================ */}
      <section className="py-16 bg-white">
        <div className="container">
          {/* Section intro */}
          <div className="text-center mb-12">
            <span className="wholesale-badge mb-4 inline-block">Vista-se para Vencer</span>
            <h2 className="section-title">Explore as Coleções</h2>
            <p style={{ color: 'var(--dealta-muted)', fontFamily: 'var(--font-body)', fontSize: '0.9rem', marginTop: '-1.5rem', maxWidth: '480px', margin: '-1.5rem auto 0' }}>
              Moda fitness feminina com estilo, alto desempenho e exclusividade DEALTA.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                href: '/categoria/conjunto-de-calca',
                label: 'Conjuntos de Calça',
                sub: 'Leggings de alta compressão',
                img: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
              },
              {
                href: '/categoria/conjunto-de-short',
                label: 'Conjuntos de Short',
                sub: 'Para treinos intensos',
                img: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=800&q=80',
              },
              {
                href: '/categoria/avulsos',
                label: 'Peças Avulsas',
                sub: 'Tops, macaquinhos e mais',
                img: 'https://images.unsplash.com/photo-1518310383802-640c2de311b2?auto=format&fit=crop&w=800&q=80',
              },
            ].map((item, i) => (
              <Link
                key={i}
                href={item.href}
                className="group block relative overflow-hidden"
                style={{ aspectRatio: i === 1 ? '3/4' : '3/4' }}
              >
                {/* Image */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `url(${item.img})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    transition: 'transform 0.7s cubic-bezier(0.4,0,0.2,1)',
                  }}
                  className="group-hover:scale-110"
                />
                {/* Overlay Gradient */}
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(13,13,13,0.85) 30%, rgba(13,13,13,0.1) 100%)',
                  transition: 'opacity 0.4s',
                }} />
                {/* Gold accent line on top */}
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '3px',
                  background: 'var(--dealta-gold)',
                  transform: 'scaleX(0)',
                  transformOrigin: 'left',
                  transition: 'transform 0.4s var(--ease-luxury)',
                }} className="group-hover:scale-x-100" />

                {/* Text */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '1.5rem' }}>
                  <span style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.6rem',
                    fontWeight: 800,
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: 'var(--dealta-gold)',
                    display: 'block',
                    marginBottom: '0.4rem',
                  }}>
                    {item.sub}
                  </span>
                  <h3 style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.35rem',
                    fontWeight: 900,
                    color: '#fff',
                    lineHeight: 1.1,
                    marginBottom: '0.75rem',
                    letterSpacing: '-0.01em',
                  }}>
                    {item.label}
                  </h3>
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.6)',
                    transition: 'color 0.3s',
                  }}
                  className="group-hover:!text-dealta-gold"
                  >
                    Explorar
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          BRAND STORY STRIP — "Por que DEALTA?"
          ============================================================ */}
      <section style={{ background: 'var(--dealta-black)', padding: '5rem 0' }}>
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <span className="wholesale-badge mb-6 inline-block">Nossa História</span>
              <h2 style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.1,
                marginBottom: '1.5rem',
                letterSpacing: '-0.02em',
              }}>
                Feito para a mulher que
                <br/><span style={{ color: 'var(--dealta-gold)' }}>não para de crescer.</span>
              </h2>
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)', lineHeight: 1.8, marginBottom: '2rem', maxWidth: '420px' }}>
                A DEALTA FITNESS nasceu para vestir mulheres que treinam com força, vivem com estilo e constroem seu próprio negócio. Somos fornecedores atacadistas direto de fábrica — com qualidade premium e preços competitivos para lojistas.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a href="#produtos" className="btn-primary">
                  <span>Ver a Coleção</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ position: 'relative', zIndex: 1 }}>
                    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                  </svg>
                </a>
                <a
                  href="https://wa.me/5519996078511?text=Olá! Quero saber mais sobre o atacado."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  Atacado Especial
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '100%', label: 'Foco Feminino' },
                { value: 'Alta', label: 'Compressão' },
                { value: 'Atacado', label: 'Direto de Fábrica' },
                { value: '3x', label: 'Sem Juros via Consultora' },
              ].map((stat, i) => (
                <div key={i} style={{
                  background: i % 2 === 0 ? 'rgba(212,168,75,0.08)' : 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(212,168,75,0.15)',
                  padding: '1.5rem',
                  textAlign: 'center',
                }}>
                  <span style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.75rem',
                    fontWeight: 900,
                    color: 'var(--dealta-gold)',
                    display: 'block',
                    marginBottom: '0.3rem',
                  }}>{stat.value}</span>
                  <span style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: '0.68rem',
                    color: 'rgba(255,255,255,0.5)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontWeight: 700,
                  }}>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* More Products */}
      <ProductGrid title="VER TODOS OS PRODUTOS" products={formattedProducts} />
    </>
  );
}
