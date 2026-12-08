
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Search,
  Smartphone,
  Store,
  MessageCircle,
  Plus,
  Menu,
  X,
  Sparkles,
  ShieldCheck,
  Zap,
} from "lucide-react";

const phoneImages = [
  {
    src: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=900&q=85",
    alt: "Smartphone moderne",
    name: "Découvre les modèles",
  },
  {
    src: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=900&q=85",
    alt: "Téléphone haut de gamme",
    name: "Compare les téléphones",
  },
  {
    src: "https://images.unsplash.com/photo-1605236453806-6ff36851218e?w=900&q=85",
    alt: "Smartphone élégant",
    name: "Trouve ton prochain téléphone",
  },
];

const particles = Array.from({ length: 260 }, (_, i) => {
  const angle = i * 2.399963;
  const radius = Math.sqrt(((i * 0.618034) % 1));
  const x = 230 + Math.cos(angle) * radius * 180;
  const y = 190 + Math.sin(angle) * radius * 135;
  const colors = ["#8052ff", "#ffb829", "#15846e", "#b28cff", "#ffffff"];

  return {
    x,
    y,
    color: colors[i % colors.length],
    size: 1.2 + (i % 4) * 0.45,
    i,
  };
});

function ParticleConstellation() {
  return (
    <svg
      viewBox="0 0 460 380"
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="particleGlow">
          <stop offset="0%" stopColor="#8052ff" stopOpacity=".25" />
          <stop offset="100%" stopColor="#8052ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="230" cy="190" r="175" fill="url(#particleGlow)" />

      {particles.map((p) => (
        <g
          key={p.i}
          className="particle"
          style={{
            opacity: 0.35 + (p.i % 6) * 0.1,
            animationDelay: `${(p.i % 30) * -0.2}s`,
          }}
        >
          <path
            d={`M ${p.x} ${p.y - p.size} L ${p.x + p.size} ${p.y + p.size} L ${p.x - p.size} ${p.y + p.size} Z`}
            fill="none"
            stroke={p.color}
            strokeWidth=".8"
          />
        </g>
      ))}
    </svg>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const elements = document.querySelectorAll(".reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen overflow-hidden bg-black text-white">
      {/* STYLES ET ANIMATIONS */}
      <style jsx global>{`
        html {
          scroll-behavior: smooth;
          background: #000;
        }

        body {
          overflow-x: hidden;
        }

        .reveal {
          opacity: 0;
          transform: translateY(35px);
          transition:
            opacity 0.9s ease,
            transform 0.9s cubic-bezier(.2,.7,.2,1);
        }

        .reveal.revealed {
          opacity: 1;
          transform: translateY(0);
        }

        .hero-title {
          animation: heroEnter 1.1s cubic-bezier(.2,.7,.2,1) both;
        }

        .hero-description {
          animation: heroEnter 1.1s .2s both;
        }

        .hero-actions {
          animation: heroEnter 1.1s .35s both;
        }

        @keyframes heroEnter {
          from {
            opacity: 0;
            transform: translateY(35px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes floatPhone {
          0%, 100% { transform: translateY(0) rotate(-5deg); }
          50% { transform: translateY(-18px) rotate(-2deg); }
        }

        @keyframes floatPhoneTwo {
          0%, 100% { transform: translateY(0) rotate(7deg); }
          50% { transform: translateY(16px) rotate(4deg); }
        }

        @keyframes glowPulse {
          0%, 100% { opacity: .25; transform: scale(.95); }
          50% { opacity: .65; transform: scale(1.12); }
        }

        @keyframes particleFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        @keyframes shine {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }

        .phone-one {
          animation: floatPhone 6s ease-in-out infinite;
        }

        .phone-two {
          animation: floatPhoneTwo 7s ease-in-out infinite;
        }

        .phone-three {
          animation: floatPhone 8s ease-in-out infinite reverse;
        }

        .particle {
          animation: particleFloat 4s ease-in-out infinite;
        }

        .glow-orb {
          animation: glowPulse 5s ease-in-out infinite;
        }

        .phone-card {
          transition:
            transform .5s cubic-bezier(.2,.7,.2,1),
            border-color .4s ease;
        }

        .phone-card:hover {
          transform: translateY(-12px) scale(1.025);
          border-color: rgba(128,82,255,.65);
        }

        .primary-button {
          position: relative;
          overflow: hidden;
          transition: transform .3s ease, background .3s ease;
        }

        .primary-button:hover {
          transform: translateY(-3px);
          background: #7040ef;
        }

        .primary-button:active {
          transform: scale(.97);
        }

        .primary-button::after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(
            110deg,
            transparent 25%,
            rgba(255,255,255,.22) 50%,
            transparent 75%
          );
          background-size: 200% 100%;
          animation: shine 4s linear infinite;
          pointer-events: none;
        }

        .gradient-text {
          background: linear-gradient(110deg, #8052ff, #b69aff, #8052ff);
          background-size: 200% auto;
          color: transparent;
          background-clip: text;
          animation: shine 5s linear infinite;
        }

        .mobile-menu {
          animation: heroEnter .25s ease both;
        }

        @media (max-width: 640px) {
          .hero-title {
            letter-spacing: -.065em;
          }

          .phone-showcase {
            min-height: 360px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }

          .reveal {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>

      {/* NAVIGATION */}
      <header className="relative z-50 mx-auto flex h-[82px] max-w-[1280px] items-center justify-between px-5 sm:px-8 lg:h-24 lg:px-10">
        <Link href="/" className="flex items-center gap-3" onClick={closeMenu}>
          <svg viewBox="0 0 36 36" className="h-9 w-9">
            <path d="M18 2 L34 30 L2 30 Z" fill="#8052ff" />
            <path d="M18 13 L25 25 L11 25 Z" fill="#15846e" />
          </svg>
          <span className="text-lg font-semibold tracking-tight">
            PHONE-WEB
          </span>
        </Link>

        <nav className="hidden items-center gap-10 text-[12px] font-semibold uppercase tracking-wider text-[#9a9a9a] md:flex">
          <Link href="#accueil" className="text-white">Accueil</Link>
          <Link href="#catalogue" className="transition hover:text-white">Catalogue</Link>
          <Link href="#vendeurs" className="transition hover:text-white">Vendeurs</Link>
        </nav>

        <div className="hidden md:block">
          <Link
            href="/inscription"
            className="primary-button inline-flex rounded-full bg-[#8052ff] px-6 py-3.5 text-xs font-semibold uppercase tracking-wider"
          >
            Ouvrir ma boutique
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 md:hidden"
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {/* MENU MOBILE */}
      {menuOpen && (
        <div className="mobile-menu absolute left-0 right-0 top-[82px] z-40 border-b border-white/10 bg-[#090909] px-6 py-7 md:hidden">
          <nav className="flex flex-col gap-6 text-sm text-[#bdbdbd]">
            <Link href="#accueil" onClick={closeMenu}>Accueil</Link>
            <Link href="#catalogue" onClick={closeMenu}>Catalogue</Link>
            <Link href="#vendeurs" onClick={closeMenu}>Espace vendeur</Link>
            <Link
              href="/inscription"
              onClick={closeMenu}
              className="primary-button mt-2 rounded-full bg-[#8052ff] px-6 py-4 text-center font-semibold text-white"
            >
              Créer ma boutique
            </Link>
          </nav>
        </div>
      )}

      {/* HERO */}
      <section
        id="accueil"
        className="mx-auto grid max-w-[1280px] items-center gap-4 px-5 pb-20 pt-14 sm:px-8 lg:min-h-[690px] lg:grid-cols-[1.05fr_.95fr] lg:px-10 lg:py-20"
      >
        <div className="relative z-10">
          <p className="mb-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[.24em] text-[#ffb829] sm:text-xs">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#ffb829]" />
            Le marché du téléphone au Togo
          </p>

          <h1 className="hero-title max-w-[750px] text-[clamp(49px,10vw,104px)] font-normal leading-[.97] tracking-[-.065em]">
            Le téléphone
            <br />
            que tu veux.
            <br />
            <span className="gradient-text">Le vendeur</span>
            <br />
            qu'il te faut.
          </h1>

          <p className="hero-description mt-7 max-w-[460px] text-base font-extralight leading-8 text-[#bdbdbd] sm:mt-9 sm:text-lg">
            Découvre les offres des boutiques et vendeurs indépendants.
            Trouve ton prochain téléphone et échange directement avec
            le vendeur sur WhatsApp.
          </p>

          <div className="hero-actions mt-9 flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:gap-7">
            <Link
              href="#catalogue"
              className="primary-button inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#8052ff] px-7 py-4 text-sm font-semibold text-white sm:w-auto"
            >
              Explorer les annonces <ArrowRight size={17} />
            </Link>

            <Link
              href="#vendeurs"
              className="text-sm text-white underline underline-offset-4 transition hover:text-[#ffb829]"
            >
              Je suis vendeur
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap gap-x-7 gap-y-4 text-[11px] text-[#888]">
            <span className="flex items-center gap-2">
              <ShieldCheck size={15} className="text-[#8052ff]" />
              Boutiques indépendantes
            </span>
            <span className="flex items-center gap-2">
              <MessageCircle size={15} className="text-[#8052ff]" />
              Contact WhatsApp
            </span>
          </div>
        </div>

        {/* VISUELS IPHONE DECORATIFS */}
        <div className="phone-showcase relative mx-auto flex w-full max-w-[570px] items-center justify-center">
          <div className="glow-orb absolute h-64 w-64 rounded-full bg-[#8052ff]/20 blur-[90px] sm:h-80 sm:w-80" />

          <div className="relative h-[340px] w-full max-w-[440px] sm:h-[470px]">
            <div className="phone-one absolute left-[5%] top-[18%] z-10 h-[220px] w-[135px] overflow-hidden rounded-[25px] border-[5px] border-[#292929] bg-[#111] shadow-[0_20px_80px_rgba(128,82,255,.2)] sm:left-[5%] sm:h-[300px] sm:w-[180px] sm:rounded-[34px]">
              <img
                src={phoneImages[0].src}
                alt={phoneImages[0].alt}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="phone-two absolute right-[5%] top-[7%] z-20 h-[245px] w-[145px] overflow-hidden rounded-[26px] border-[5px] border-[#353535] bg-[#111] shadow-[0_20px_80px_rgba(128,82,255,.25)] sm:right-[5%] sm:h-[330px] sm:w-[195px] sm:rounded-[36px]">
              <img
                src={phoneImages[1].src}
                alt={phoneImages[1].alt}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="phone-three absolute bottom-[0%] left-[34%] z-30 h-[170px] w-[105px] overflow-hidden rounded-[22px] border-[5px] border-[#444] bg-[#111] shadow-[0_20px_70px_rgba(0,0,0,.8)] sm:left-[35%] sm:h-[230px] sm:w-[145px] sm:rounded-[30px]">
              <img
                src={phoneImages[2].src}
                alt={phoneImages[2].alt}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="absolute bottom-0 right-0 z-40 rounded-full border border-white/10 bg-[#151515]/90 px-4 py-2 text-[9px] uppercase tracking-[.2em] text-[#bdbdbd] backdrop-blur-xl sm:text-[10px]">
              Technology · Togo
            </div>
          </div>
        </div>
      </section>

      {/* BANDEAU */}
      <section className="border-y border-white/[0.08]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-5 px-5 py-7 sm:grid-cols-3 sm:px-8 lg:px-10">
          {[
            { icon: Store, title: "Boutiques indépendantes", text: "Découvre les vendeurs" },
            { icon: Smartphone, title: "Plusieurs modèles", text: "Téléphones et accessoires" },
            { icon: Zap, title: "Contact direct", text: "Échange sur WhatsApp" },
          ].map((item, index) => (
            <div
              key={item.title}
              className="reveal flex items-center gap-4 sm:justify-center"
              style={{ transitionDelay: `${index * 120}ms` }}
            >
              <item.icon size={22} strokeWidth={1.3} className="text-[#8052ff]" />
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="mt-1 text-xs text-[#888]">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RECHERCHE */}
      <section className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="reveal flex flex-col gap-8 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.25em] text-[#ffb829] sm:text-xs">
              Recherche
            </p>
            <h2 className="text-2xl font-normal tracking-tight sm:text-3xl">
              Qu'est-ce que tu recherches ?
            </h2>
          </div>

          <form
            action="#catalogue"
            className="flex w-full max-w-[590px] items-center gap-3 border-b border-white/30 pb-4"
          >
            <Search size={21} className="shrink-0 text-[#9a9a9a]" />
            <input
              name="q"
              placeholder="iPhone, Samsung, accessoires..."
              className="min-w-0 flex-1 bg-transparent text-sm font-extralight text-white outline-none placeholder:text-[#777] sm:text-base"
            />
            <button
              type="submit"
              className="shrink-0 text-xs text-[#ffb829] transition hover:text-white sm:text-sm"
            >
              Rechercher
            </button>
          </form>
        </div>
      </section>

      {/* CATALOGUE REEL */}
      <section
        id="catalogue"
        className="mx-auto max-w-[1280px] scroll-mt-10 px-5 pb-28 sm:px-8 lg:px-10 lg:pb-36"
      >
        <div className="reveal grid gap-8 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[.25em] text-[#ffb829] sm:text-xs">
              Le catalogue
            </p>
            <h2 className="text-5xl font-normal leading-[1.05] tracking-[-.05em] sm:text-7xl">
              Des offres.
              <br />
              Des boutiques.
              <br />
              <span className="gradient-text">Ton choix.</span>
            </h2>
          </div>
          <p className="max-w-[420px] pb-2 text-base font-extralight leading-8 text-[#bdbdbd] sm:text-lg">
            Les téléphones réellement publiés par les vendeurs apparaîtront
            ici. Chaque annonce présentera ses photos, ses caractéristiques
            et son prix.
          </p>
        </div>

        <div className="reveal mt-16 flex min-h-[280px] flex-col items-center justify-center border-y border-white/10 px-5 py-16 text-center sm:mt-20">
          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#8052ff]/30 bg-[#8052ff]/10">
            <Smartphone size={30} strokeWidth={1.2} className="text-[#8052ff]" />
          </div>

          <h3 className="text-xl font-normal tracking-tight sm:text-2xl">
            Les premières annonces arrivent bientôt.
          </h3>

          <p className="mt-4 max-w-md text-sm font-extralight leading-7 text-[#9a9a9a]">
            Aucun produit n'a encore été publié. Les annonces apparaîtront
            automatiquement dès que les vendeurs commenceront à remplir
            leurs boutiques.
          </p>

          <Link
            href="/inscription"
            className="mt-7 inline-flex items-center gap-2 text-sm text-[#ffb829] transition hover:text-white"
          >
            Publier la première annonce <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ESPACE VENDEURS */}
      <section
        id="vendeurs"
        className="relative mx-auto max-w-[1280px] scroll-mt-10 overflow-hidden px-5 pb-28 sm:px-8 lg:px-10 lg:pb-36"
      >
        <div className="pointer-events-none absolute right-[-100px] top-20 h-72 w-72 rounded-full bg-[#8052ff]/10 blur-[100px]" />

        <div className="reveal relative grid gap-12 border-t border-white/10 pt-16 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="mb-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.25em] text-[#ffb829] sm:text-xs">
              <Sparkles size={14} />
              Pour les vendeurs
            </p>

            <h2 className="text-5xl font-normal leading-[1.05] tracking-[-.05em] sm:text-7xl">
              Ton commerce.
              <br />
              <span className="gradient-text">Ta boutique.</span>
              <br />
              En ligne.
            </h2>

            <div className="mt-10 hidden grid-cols-2 gap-4 sm:grid">
              <div className="phone-card overflow-hidden rounded-2xl border border-white/10 bg-[#101010] p-3">
                <img
                  src={phoneImages[0].src}
                  alt="Exemple de téléphone"
                  className="h-32 w-full rounded-xl object-cover"
                  loading="lazy"
                />
                <p className="mt-3 text-xs text-[#aaa]">Présente tes modèles</p>
              </div>
              <div className="phone-card overflow-hidden rounded-2xl border border-white/10 bg-[#101010] p-3">
                <img
                  src={phoneImages[1].src}
                  alt="Exemple de smartphone"
                  className="h-32 w-full rounded-xl object-cover"
                  loading="lazy"
                />
                <p className="mt-3 text-xs text-[#aaa]">Partage ta boutique</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start justify-center">
            <p className="max-w-[470px] text-base font-extralight leading-8 text-[#bdbdbd] sm:text-lg">
              Crée gratuitement ton espace vendeur. Ajoute tes téléphones,
              publie tes photos, fixe tes prix et partage le lien de ta
              boutique avec tes clients.
            </p>

            <div className="mt-9 space-y-6 text-sm text-[#bdbdbd]">
              <p className="flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8052ff]/10">
                  <Store size={18} className="text-[#8052ff]" />
                </span>
                Une boutique personnelle
              </p>

              <p className="flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8052ff]/10">
                  <Plus size={18} className="text-[#8052ff]" />
                </span>
                Publication de tes produits
              </p>

              <p className="flex items-center gap-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#8052ff]/10">
                  <MessageCircle size={18} className="text-[#8052ff]" />
                </span>
                Contact direct par WhatsApp
              </p>
            </div>

            <Link
              href="/inscription"
              className="primary-button mt-10 inline-flex w-full items-center justify-center gap-3 rounded-full bg-[#8052ff] px-7 py-4 text-sm font-semibold text-white sm:w-auto"
            >
              Créer ma boutique gratuitement <ArrowRight size={17} />
            </Link>

            <p className="mt-4 text-xs text-[#777]">
              Inscription gratuite · Pour les vendeurs au Togo
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-5 px-5 py-10 sm:flex-row sm:items-center sm:px-8 lg:px-10">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            PHONE<span className="text-[#8052ff]">-WEB</span>
          </Link>

          <p className="text-xs font-extralight text-[#9a9a9a]">
            La marketplace des téléphones au Togo.
          </p>

          <p className="text-xs text-[#777]">© 2026 PHONE-WEB</p>
        </div>
      </footer>
    </main>
  );
}
