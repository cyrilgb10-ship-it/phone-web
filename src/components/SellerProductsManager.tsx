"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Smartphone,
  Trash2,
  Check,
  Clock,
  ExternalLink,
  RefreshCw,
  Package,
} from "lucide-react";

type Product = {
  id: string;
  title: string;
  price: number;
  status: "DRAFT" | "PUBLISHED";
  availability: "AVAILABLE" | "RESERVED" | "SOLD";
  condition: string;
  storage?: string | null;
  color?: string | null;
  batteryHealth?: number | null;
  category?: { name: string } | null;
  images: { id?: string; url: string }[];
};

const conditionLabels: Record<string, string> = {
  NEW: "Neuf",
  LIKE_NEW: "Comme neuf",
  GOOD: "Bon état",
  FAIR: "État correct",
  REFURBISHED: "Reconditionné",
};

const availabilityLabels: Record<string, string> = {
  AVAILABLE: "Disponible",
  RESERVED: "Réservé",
  SOLD: "Vendu",
};

const money = new Intl.NumberFormat("fr-FR");

export default function SellerProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState("ALL");

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/vendeur/produits", {
        cache: "no-store",
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "Impossible de charger les produits.");
      }

      const list = Array.isArray(payload)
        ? payload
        : payload.products ?? payload.data ?? [];

      setProducts(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  async function updateProduct(
    id: string,
    changes: { availability?: Product["availability"]; status?: Product["status"] }
  ) {
    setBusyId(id);
    setError("");

    try {
      const response = await fetch(`/api/vendeur/produits/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "La modification a échoué.");
      }

      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProduct(product: Product) {
    const confirmed = window.confirm(
      `Supprimer définitivement « ${product.title} » ?`
    );

    if (!confirmed) return;

    setBusyId(product.id);
    setError("");

    try {
      const response = await fetch(`/api/vendeur/produits/${product.id}`, {
        method: "DELETE",
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error || "La suppression a échoué.");
      }

      setProducts((current) =>
        current.filter((item) => item.id !== product.id)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Une erreur est survenue."
      );
    } finally {
      setBusyId(null);
    }
  }

  const filteredProducts = products.filter((product) => {
    if (filter === "ALL") return true;
    if (filter === "PUBLISHED") return product.status === "PUBLISHED";
    if (filter === "DRAFT") return product.status === "DRAFT";
    return product.availability === filter;
  });

  return (
    <main className="min-h-screen bg-black px-5 pb-20 pt-10 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col justify-between gap-7 sm:flex-row sm:items-end">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#8052ff]">
              Espace vendeur
            </p>
            <h1 className="text-4xl font-light tracking-tight sm:text-6xl">
              Mes <span className="font-semibold">produits.</span>
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/50">
              Gérez votre catalogue, contrôlez les disponibilités et
              présentez vos articles aux acheteurs.
            </p>
          </div>

          <Link
            href="/vendeur/produits/nouveau"
            className="inline-flex items-center justify-center gap-3 self-start rounded-full bg-[#8052ff] px-6 py-4 text-sm font-semibold transition hover:bg-[#7041f0] sm:self-auto"
          >
            <Plus size={18} />
            Ajouter un produit
          </Link>
        </div>

        <div className="mb-8 flex flex-wrap gap-2">
          {[
            ["ALL", "Tous"],
            ["PUBLISHED", "Publiés"],
            ["DRAFT", "Brouillons"],
            ["AVAILABLE", "Disponibles"],
            ["RESERVED", "Réservés"],
            ["SOLD", "Vendus"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setFilter(value)}
              className={`rounded-full px-4 py-2.5 text-xs transition ${
                filter === value
                  ? "bg-white text-black"
                  : "border border-white/15 text-white/55 hover:border-white/40 hover:text-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <p className="text-sm text-white/50">
            <span className="font-semibold text-white">
              {filteredProducts.length}
            </span>{" "}
            produit(s) affiché(s)
          </p>

          <button
            onClick={() => void loadProducts()}
            disabled={loading}
            className="inline-flex items-center gap-2 text-xs text-white/50 transition hover:text-white disabled:opacity-40"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Actualiser
          </button>
        </div>

        {error && (
          <div className="mb-8 border border-red-500/30 bg-red-500/5 px-5 py-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-24 text-center text-sm text-white/40">
            Chargement de vos produits...
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center">
            <Package size={38} className="mx-auto mb-6 text-white/25" />
            <h2 className="text-2xl font-light">
              {products.length === 0
                ? "Votre catalogue est vide."
                : "Aucun produit dans cette catégorie."}
            </h2>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-white/45">
              {products.length === 0
                ? "Ajoutez votre premier article pour commencer à développer votre boutique."
                : "Essayez un autre filtre pour retrouver vos produits."}
            </p>
            {products.length === 0 && (
              <Link
                href="/vendeur/produits/nouveau"
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#8052ff] px-6 py-3 text-sm font-semibold"
              >
                <Plus size={17} />
                Ajouter mon premier produit
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {filteredProducts.map((product) => {
              const busy = busyId === product.id;
              const image = product.images?.[0]?.url;

              return (
                <article
                  key={product.id}
                  className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-5">
                    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/[0.06] sm:h-28 sm:w-28">
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={product.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Smartphone className="text-white/30" size={32} />
                      )}

                      {product.availability === "SOLD" && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/65 text-xs font-black tracking-widest text-[#ffb829]">
                          VENDU
                        </span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider ${
                            product.status === "PUBLISHED"
                              ? "text-[#15846e]"
                              : "text-[#ffb829]"
                          }`}
                        >
                          {product.status === "PUBLISHED"
                            ? "Publié"
                            : "Brouillon"}
                        </span>
                        <span className="text-white/20">·</span>
                        <span
                          className={`text-[10px] font-semibold uppercase tracking-wider ${
                            product.availability === "SOLD"
                              ? "text-[#ffb829]"
                              : product.availability === "RESERVED"
                                ? "text-[#8052ff]"
                                : "text-[#15846e]"
                          }`}
                        >
                          {availabilityLabels[product.availability]}
                        </span>
                      </div>

                      <h2 className="truncate text-lg font-medium sm:text-xl">
                        {product.title}
                      </h2>

                      <p className="mt-1 text-xs text-white/40">
                        {product.category?.name || "Sans catégorie"}
                        {product.storage ? ` · ${product.storage}` : ""}
                        {product.color ? ` · ${product.color}` : ""}
                      </p>

                      <p className="mt-3 text-base font-semibold text-[#ffb829]">
                        {money.format(product.price)} FCFA
                      </p>

                      <p className="mt-1 text-[11px] text-white/35">
                        {conditionLabels[product.condition] || product.condition}
                        {product.batteryHealth != null
                          ? ` · Batterie ${product.batteryHealth}%`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {product.availability === "AVAILABLE" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void updateProduct(product.id, {
                            availability: "RESERVED",
                          })
                        }
                        className="rounded-full border border-white/15 px-4 py-2.5 text-xs text-white/70 transition hover:border-[#8052ff] hover:text-white disabled:opacity-40"
                      >
                        <Clock size={13} className="mr-1 inline" />
                        Réserver
                      </button>
                    )}

                    {product.availability !== "SOLD" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void updateProduct(product.id, {
                            availability: "SOLD",
                          })
                        }
                        className="rounded-full border border-[#ffb829]/30 px-4 py-2.5 text-xs text-[#ffb829] transition hover:bg-[#ffb829]/10 disabled:opacity-40"
                      >
                        <Check size={13} className="mr-1 inline" />
                        Marquer vendu
                      </button>
                    )}

                    {product.availability !== "AVAILABLE" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void updateProduct(product.id, {
                            availability: "AVAILABLE",
                          })
                        }
                        className="rounded-full border border-[#15846e]/40 px-4 py-2.5 text-xs text-[#15846e] transition hover:bg-[#15846e]/10 disabled:opacity-40"
                      >
                        Remettre disponible
                      </button>
                    )}

                    {product.status === "DRAFT" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void updateProduct(product.id, {
                            status: "PUBLISHED",
                          })
                        }
                        className="rounded-full bg-[#8052ff] px-4 py-2.5 text-xs font-semibold transition hover:bg-[#7041f0] disabled:opacity-40"
                      >
                        Publier
                      </button>
                    )}

                    {product.status === "PUBLISHED" && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          void updateProduct(product.id, {
                            status: "DRAFT",
                          })
                        }
                        className="rounded-full border border-white/15 px-4 py-2.5 text-xs text-white/60 transition hover:text-white disabled:opacity-40"
                      >
                        Dépublier
                      </button>
                    )}

                    <button
                      disabled={busy}
                      onClick={() => void deleteProduct(product)}
                      title="Supprimer le produit"
                      className="rounded-full border border-red-500/20 p-3 text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
                    >
                      <Trash2 size={15} />
                    </button>

                    {busy && (
                      <span className="text-xs text-white/40">En cours...</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-7">
          <Link
            href="/vendeur/dashboard"
            className="text-sm text-white/50 transition hover:text-white"
          >
            ← Retour au tableau de bord
          </Link>

          <Link
            href="/vendeur/produits/nouveau"
            className="inline-flex items-center gap-2 text-sm text-[#8052ff] hover:text-white"
          >
            Ajouter un produit
            <ExternalLink size={14} />
          </Link>
        </div>
      </div>
    </main>
  );
}
