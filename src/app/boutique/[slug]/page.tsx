import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import {
  MapPin,
  MessageCircle,
  Smartphone,
  ArrowLeft,
  Package,
} from "lucide-react";

import { prisma } from "@/lib/prisma";
import DalaParticles from "@/components/DalaParticles";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

const money = new Intl.NumberFormat("fr-FR");

const conditionLabels: Record<string, string> = {
  NEW: "Neuf",
  LIKE_NEW: "Comme neuf",
  GOOD: "Bon état",
  FAIR: "État correct",
  REFURBISHED: "Reconditionné",
};

function formatWhatsAppNumber(number: string) {
  return number.replace(/\D/g, "");
}

function getWhatsAppLink(
  phone: string,
  product: {
    title: string;
    price: number;
    storage: string | null;
    color: string | null;
    batteryHealth: number | null;
    condition: string;
  }
) {
  const message = [
    "Bonjour, je suis intéressé(e) par votre produit sur PHONE-WEB.",
    "",
    `Produit : ${product.title}`,
    product.storage ? `Stockage : ${product.storage}` : "",
    product.color ? `Couleur : ${product.color}` : "",
    product.batteryHealth != null
      ? `Batterie : ${product.batteryHealth}%`
      : "",
    `État : ${conditionLabels[product.condition] || product.condition}`,
    `Prix : ${money.format(product.price)} FCFA`,
    "",
    "Ce produit est-il toujours disponible ?",
  ]
    .filter(Boolean)
    .join("\n");

  return `https://wa.me/${formatWhatsAppNumber(phone)}?text=${encodeURIComponent(message)}`;
}

export default async function PublicStorePage({ params }: PageProps) {
  await connection();

  const { slug } = await params;

  const store = await prisma.store.findUnique({
    where: { slug },
    select: {
      name: true,
      slug: true,
      description: true,
      whatsappNumber: true,
      city: true,
      country: true,
      isPublished: true,
      products: {
        where: {
          status: "PUBLISHED",
        },
        include: {
          category: {
            select: { name: true },
          },
          images: {
            orderBy: { position: "asc" },
            take: 1,
            select: {
              url: true,
              altText: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!store || !store.isPublished) {
    notFound();
  }

  const products = store.products;
  const availableCount = products.filter(
    (product) => product.availability === "AVAILABLE"
  ).length;

  const whatsappPhone = formatWhatsAppNumber(store.whatsappNumber);

  return (
    <main className="relative min-h-screen overflow-x-clip bg-black text-white">
      <DalaParticles />

      <header className="relative z-10 border-b border-white/10">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-10 lg:px-14">
          <Link href="/" className="flex items-center gap-3">
            <Smartphone size={25} className="text-[#8052ff]" />
            <span className="text-lg tracking-[-0.04em]">
              PHONE-WEB
            </span>
          </Link>

          <span className="text-[10px] uppercase tracking-[0.2em] text-[#999] sm:text-xs">
            Boutique officielle
          </span>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-[1280px] px-5 pb-16 pt-16 sm:px-10 sm:pb-20 sm:pt-24 lg:px-14">
        <div className="max-w-3xl">
          <p className="mb-6 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#ffb829] sm:text-xs dala-reveal">
            DÉCOUVREZ NOTRE SÉLECTION
          </p>

          <h1 className="break-words text-[clamp(45px,9vw,92px)] font-normal leading-[0.98] tracking-[-0.06em] dala-reveal dala-delay-1">
            {store.name}
            <span className="text-[#8052ff]">.</span>
          </h1>

          {store.description && (
            <p className="mt-7 max-w-2xl whitespace-pre-line text-base font-extralight leading-8 text-white/60 sm:text-lg dala-reveal dala-delay-2">
              {store.description}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4 text-xs text-white/45">
            {store.city && (
              <span className="inline-flex items-center gap-2">
                <MapPin size={15} className="text-[#ffb829]" />
                {store.city}, {store.country}
              </span>
            )}

            <span className="inline-flex items-center gap-2">
              <Package size={15} className="text-[#8052ff]" />
              {products.length} produit{products.length > 1 ? "s" : ""}
            </span>

            <span className="text-[#15846e]">
              {availableCount} disponible{availableCount > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-[1280px] px-5 pb-24 sm:px-10 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb829]">
              LE CATALOGUE
            </p>
            <h2 className="text-3xl font-normal tracking-[-0.05em] sm:text-5xl">
              Nos produits.
            </h2>
          </div>

          <p className="text-xs text-white/40">
            Contact direct avec le vendeur sur WhatsApp
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.02] py-24 text-center">
            <Package
              size={40}
              className="mx-auto mb-6 text-white/20"
            />
            <h3 className="text-2xl font-light">
              Aucun produit disponible pour le moment.
            </h3>
            <p className="mt-4 text-sm text-white/40">
              Revenez bientôt découvrir notre catalogue.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, index) => {
              const image = product.images[0];
              const sold = product.availability === "SOLD";
              const reserved = product.availability === "RESERVED";
              const available = product.availability === "AVAILABLE";

              return (
                <article key={product.id} style={{ animationDelay: `${Math.min(index * 100, 800)}ms` }} className="group min-w-0 dala-product-card">
                  <div className="relative aspect-[4/4.5] overflow-hidden rounded-3xl bg-white/[0.04]">
                    {image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={image.url}
                        alt={image.altText || product.title}
                        className={`dala-product-image h-full w-full object-cover transition duration-700 group-hover:scale-[1.07] ${
                          sold ? "opacity-45" : ""
                        }`}
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <Smartphone
                          size={55}
                          strokeWidth={1}
                          className="text-white/20"
                        />
                      </div>
                    )}

                    {sold && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="-rotate-12 rounded-xl border-2 border-[#ffb829] bg-black/40 px-8 py-3 text-3xl font-black tracking-[0.18em] text-[#ffb829]">
                          VENDU
                        </span>
                      </div>
                    )}

                    {reserved && (
                      <span className="absolute left-4 top-4 rounded-full bg-[#8052ff] px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-white">
                        RÉSERVÉ
                      </span>
                    )}

                    {available && (
                      <span className="absolute left-4 top-4 rounded-full bg-[#15846e] px-4 py-2 text-[10px] font-bold tracking-[0.15em] text-white">
                        DISPONIBLE
                      </span>
                    )}
                  </div>

                  <div className="pt-5">
                    <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-[#8052ff]">
                      {product.category.name}
                    </p>

                    <h3 className="text-xl font-normal tracking-[-0.03em] sm:text-2xl">
                      {product.title}
                    </h3>

                    <p className="mt-3 min-h-5 text-xs text-white/45">
                      {[
                        product.storage,
                        product.color,
                        product.batteryHealth != null
                          ? `Batterie ${product.batteryHealth}%`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>

                    <p className="mt-3 text-xs text-white/45">
                      {conditionLabels[product.condition] || product.condition}
                    </p>

                    <p className="mt-5 text-2xl font-medium tracking-tight text-[#ffb829]">
                      {money.format(product.price)} FCFA
                    </p>

                    {available && whatsappPhone ? (
                      <a
                        href={getWhatsAppLink(store.whatsappNumber, product)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="dala-whatsapp-button mt-6 inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#8052ff] px-5 text-sm font-semibold transition hover:bg-[#7041f0]"
                      >
                        <MessageCircle size={18} />
                        Contacter sur WhatsApp
                      </a>
                    ) : (
                      <div
                        className={`mt-6 flex min-h-12 w-full items-center justify-center rounded-xl border px-5 text-sm ${
                          sold
                            ? "border-[#ffb829]/30 text-[#ffb829]"
                            : "border-white/15 text-white/40"
                        }`}
                      >
                        {sold ? "Produit vendu" : "Produit réservé"}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-24 border-t border-white/10 pt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-white/45 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Découvrir PHONE-WEB
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/10 px-5 py-8 text-center text-xs text-white/35">
        © 2026 PHONE-WEB · Le commerce mobile au Togo.
      </footer>
    </main>
  );
}

