import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  Package,
  Store,
  ArrowRight,
  ExternalLink,
  Plus,
} from "lucide-react";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DalaParticles from "@/components/DalaParticles";
import SellerDashboardNav from "@/components/SellerDashboardNav";
import SellerStoreSettings from "@/components/SellerStoreSettings";

export const instant = false;

export default async function SellerDashboardPage() {
  await connection();

  const session = await getSession();

  if (!session || session.role !== "SELLER") {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      name: true,
      email: true,
      role: true,
      isActive: true,
     store: {
  select: {
    id: true,
    name: true,
    slug: true,
    description: true,
    whatsappNumber: true,
    city: true,
    country: true,
    isPublished: true,
    _count: {
      select: { products: true },
    },
  },
},
    },
  });

  if (!user || !user.isActive || user.role !== "SELLER" || !user.store) {
    redirect("/connexion");
  }

  const firstName = user.name.trim().split(" ")[0] || user.name;
  const productCount = user.store._count.products;

  return (
    <main className="relative min-h-screen overflow-x-clip bg-black text-white">
      <DalaParticles />

      <SellerDashboardNav userName={user.name} />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 pb-16 pt-12 sm:px-10 sm:pt-16 lg:px-14 lg:pb-20 lg:pt-20">
        <section className="grid gap-14 lg:grid-cols-[1.1fr_0.7fr] lg:items-center lg:gap-16">
          <div className="dala-reveal">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#ffb829] sm:text-xs">
              TON ESPACE VENDEUR · TOGO
            </p>

            <h1 className="text-[clamp(48px,10vw,100px)] font-normal leading-[0.98] tracking-[-0.055em]">
              Bonjour,
              <br />
              <span className="text-[#8052ff]">{firstName}.</span>
            </h1>

            <p className="mt-6 max-w-[500px] text-base font-extralight leading-[1.7] text-[#bdbdbd] sm:mt-8 sm:text-[18px]">
              Ta boutique est ton espace. Présente tes produits, développe ton
              catalogue et laisse les clients te contacter directement.
            </p>

            <div className="mt-8 flex flex-col items-stretch gap-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-7">
              <Link
                href="/vendeur/produits/nouveau"
                className="dala-primary inline-flex min-h-[50px] items-center justify-center gap-3 px-6"
              >
                Ajouter un produit
                <Plus size={17} />
              </Link>

              <Link
                href="/vendeur/produits"
                className="dala-ghost inline-flex min-h-[44px] items-center justify-center gap-2"
              >
                Gérer mes produits
                <ArrowRight size={16} />
              </Link>

              {user.store.isPublished && (
                <Link
                  href={`/boutique/${user.store.slug}`}
                  className="dala-ghost inline-flex min-h-[44px] items-center justify-center gap-2"
                >
                  Voir ma boutique
                  <ExternalLink size={15} />
                </Link>
              )}
            </div>
          </div>

          <div className="dala-reveal dala-delay-2 lg:justify-self-end">
            <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9a9a9a] sm:text-xs">
              TON ACTIVITÉ
            </p>

            <div className="flex items-end gap-4 sm:gap-5">
              <span className="text-[90px] font-normal leading-none tracking-[-0.07em] text-white sm:text-[130px]">
                {productCount}
              </span>

              <div className="pb-3">
                <Package size={23} className="mb-3 text-[#8052ff]" />
                <p className="text-sm text-[#bdbdbd]">
                  Produit{productCount > 1 ? "s" : ""}
                  <br />
                  enregistré{productCount > 1 ? "s" : ""}
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-3 sm:mt-9">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  user.store.isPublished ? "bg-[#15846e]" : "bg-[#ffb829]"
                }`}
              />

              <span className="text-sm font-extralight text-[#bdbdbd]">
                {user.store.isPublished
                  ? "Ta boutique est publiée"
                  : "Ta boutique est en préparation"}
              </span>
            </div>
          </div>
        </section>

                        <section
          id="boutique"
          className="mt-20 scroll-mt-8 border-t border-white/10 py-10 sm:mt-28 sm:py-12"
        >
          <SellerStoreSettings
            initialData={{
              name: user.store.name,
              slug: user.store.slug,
              description: user.store.description,
              whatsappNumber: user.store.whatsappNumber,
              city: user.store.city,
              isPublished: user.store.isPublished,
            }}
          />
        </section>
<section
          id="produits"
          className="mt-6 scroll-mt-8 border-t border-white/10 py-12 sm:mt-10 sm:py-14"
        >
          <div className="grid gap-8 md:grid-cols-[0.9fr_1fr] md:items-center md:gap-10">
            <div>
              <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ffb829] sm:text-xs">
                TON CATALOGUE
              </p>

              <h2 className="text-4xl font-normal leading-[1.05] tracking-[-0.05em] sm:text-6xl">
                Fais vivre
                <br />
                tes produits.
              </h2>
            </div>

            <div>
              {productCount === 0 ? (
                <p className="max-w-[480px] text-base font-extralight leading-[1.7] text-[#bdbdbd] sm:text-[17px]">
                  Ton catalogue est encore vide. Ajoute tes téléphones et
                  accessoires avec leurs photos, prix et caractéristiques.
                  Tes annonces pourront ensuite être consultées par les clients.
                </p>
              ) : (
                <p className="max-w-[480px] text-base font-extralight leading-[1.7] text-[#bdbdbd] sm:text-[17px]">
                  Tu as déjà {productCount} produit{productCount > 1 ? "s" : ""}
                  {" "}enregistré{productCount > 1 ? "s" : ""}. Tu peux gérer
                  leur publication et leur disponibilité à tout moment.
                </p>
              )}

              <p className="mt-7 flex items-center gap-3 text-sm text-[#9a9a9a]">
                <Store size={17} className="shrink-0 text-[#8052ff]" />
                {productCount} produit{productCount > 1 ? "s" : ""} dans ton catalogue
              </p>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
                <Link
                  href="/vendeur/produits"
                  className="dala-primary inline-flex min-h-[48px] items-center justify-center gap-3 px-6"
                >
                  Gérer mes produits
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href="/vendeur/produits/nouveau"
                  className="dala-ghost inline-flex min-h-[48px] items-center justify-center gap-3"
                >
                  <Plus size={17} />
                  Ajouter un produit
                </Link>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-7 text-xs font-extralight text-[#777] sm:mt-16 sm:flex-row sm:justify-between">
          <span>© 2026 PHONE-WEB</span>
          <span>Le commerce mobile au Togo.</span>
        </footer>
      </div>
    </main>
  );
}


