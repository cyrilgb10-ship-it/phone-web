
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Smartphone } from "lucide-react";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import ProductForm from "@/components/ProductForm";

export const instant = false;

export default async function NewProductPage() {
  await connection();

  const session = await getSession();

  if (!session || session.role !== "SELLER") {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      role: true,
      isActive: true,
      store: { select: { id: true } },
    },
  });

  if (!user || !user.isActive || user.role !== "SELLER" || !user.store) {
    redirect("/connexion");
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  return (
    <main className="relative min-h-screen overflow-x-clip bg-black text-white">
      <div className="mx-auto max-w-[1000px] px-5 py-8 sm:px-10 sm:py-12">
        <header className="flex items-center justify-between">
          <Link href="/vendeur/dashboard" className="flex items-center gap-3">
            <Smartphone size={27} className="text-[#8052ff]" />
            <span className="text-lg tracking-[-0.04em]">PHONE-WEB</span>
          </Link>

          <Link
            href="/vendeur/produits"
            className="text-sm text-[#aaa] transition-colors hover:text-white"
          >
            Mes produits
          </Link>
        </header>

        <div className="mt-14 sm:mt-20">
          <Link
            href="/vendeur/dashboard"
            className="inline-flex items-center gap-2 text-sm text-[#999] hover:text-white"
          >
            <ArrowLeft size={16} />
            Retour au tableau de bord
          </Link>

          <p className="mb-5 mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-[#ffb829]">
            TON CATALOGUE
          </p>

          <h1 className="text-5xl font-normal leading-[1.05] tracking-[-0.055em] sm:text-7xl">
            Ajouter un
            <br />
            <span className="text-[#8052ff]">produit.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base font-extralight leading-7 text-[#aaa]">
            Présente ton produit avec des informations précises et de belles
            photos. Les clients pourront ensuite te contacter directement.
          </p>
        </div>

        <div className="mt-14 border-t border-white/10 pt-10">
          {categories.length === 0 ? (
            <div className="py-10">
              <p className="text-lg text-white">
                Aucune catégorie disponible.
              </p>
              <p className="mt-3 text-sm text-[#999]">
                Les catégories doivent être initialisées avant de pouvoir
                ajouter un produit.
              </p>
            </div>
          ) : (
            <ProductForm categories={categories} />
          )}
        </div>
      </div>
    </main>
  );
}
