"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Store,
  ExternalLink,
  Copy,
  Check,
  Save,
  LoaderCircle,
  Globe,
} from "lucide-react";

type Props = {
  initialData: {
    name: string;
    slug: string;
    description: string | null;
    whatsappNumber: string;
    city: string | null;
    isPublished: boolean;
  };
};

export default function SellerStoreSettings({ initialData }: Props) {
  const [name, setName] = useState(initialData.name);
  const [description, setDescription] = useState(
    initialData.description ?? ""
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialData.whatsappNumber
  );
  const [city, setCity] = useState(initialData.city ?? "");
  const [isPublished, setIsPublished] = useState(
    initialData.isPublished
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const publicPath = `/boutique/${initialData.slug}`;

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch("/api/vendeur/boutique", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description: description.trim() || null,
          whatsappNumber,
          city: city.trim() || null,
          isPublished,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Impossible d'enregistrer les modifications."
        );
      }

      setMessage("Tes informations ont été enregistrées.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCopy() {
    try {
      const fullUrl = `${window.location.origin}${publicPath}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Impossible de copier le lien. Essaie de le sélectionner manuellement.");
    }
  }

  const inputClass =
    "mt-3 min-h-[49px] w-full rounded-none border border-white/15 bg-white/[0.04] px-4 text-sm text-white outline-none transition-colors placeholder:text-white/30 focus:border-[#8052ff]";

  return (
    <section className="space-y-9">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ffb829] sm:text-xs">
            <Store size={15} />
            TA BOUTIQUE
          </p>

          <h2 className="break-words text-3xl font-normal tracking-[-0.045em] sm:text-5xl">
            Présente ton commerce.
          </h2>

          <p className="mt-4 max-w-[500px] text-sm font-extralight leading-7 text-[#bdbdbd] sm:text-base">
            Mets à jour tes informations pour permettre aux clients
            de découvrir ta boutique et de te contacter.
          </p>
        </div>

        <span
          className={`inline-flex w-fit shrink-0 items-center gap-2 text-xs ${
            isPublished ? "text-[#15846e]" : "text-[#ffb829]"
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isPublished ? "bg-[#15846e]" : "bg-[#ffb829]"
            }`}
          />
          {isPublished ? "Boutique publiée" : "Boutique non publiée"}
        </span>
      </div>

      <form onSubmit={handleSave} className="space-y-7">
        <div className="grid gap-7 md:grid-cols-2">
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#999]">
              Nom de la boutique
            </span>
            <input
              className={inputClass}
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={100}
              required
              placeholder="Nom de ta boutique"
            />
          </label>

          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#999]">
              Numéro WhatsApp international
            </span>
            <input
              className={inputClass}
              value={whatsappNumber}
              onChange={(event) => setWhatsappNumber(event.target.value)}
              required
              placeholder="Exemple : 22898126142"
            />
          </label>

          <label className="block md:col-span-2">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#999]">
              Description de la boutique
            </span>
            <textarea
              className={`${inputClass} min-h-[120px] resize-y py-4`}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              placeholder="Présente ta boutique et les produits que tu proposes..."
            />
          </label>

          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.16em] text-[#999]">
              Ville
            </span>
            <input
              className={inputClass}
              value={city}
              onChange={(event) => setCity(event.target.value)}
              maxLength={100}
              placeholder="Exemple : Lomé"
            />
          </label>
        </div>

        <div className="border-t border-white/10 pt-7">
          <label className="flex cursor-pointer items-start gap-4">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(event) => setIsPublished(event.target.checked)}
              className="mt-1 h-4 w-4 accent-[#8052ff]"
            />

            <span>
              <span className="block text-sm text-white">
                Publier ma boutique
              </span>
              <span className="mt-2 block text-xs font-extralight leading-6 text-[#999]">
                Lorsque cette option est activée, les visiteurs peuvent
                consulter ta boutique et tes produits publiés.
              </span>
            </span>
          </label>
        </div>

        {message && (
          <p className="text-sm text-[#15846e]" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="text-sm text-red-400" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="dala-primary inline-flex min-h-[50px] items-center justify-center gap-3 px-7 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <LoaderCircle size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving ? "Enregistrement..." : "Enregistrer mes informations"}
        </button>
      </form>

      <div className="border-t border-white/10 pt-8">
        <p className="mb-5 flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] text-[#ffb829]">
          <Globe size={15} />
          TON LIEN PUBLIC
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1 border border-white/10 bg-white/[0.03] px-4 py-4">
            <p className="break-all text-sm text-white">
              {publicPath}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="dala-ghost inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2"
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            {copied ? "Lien copié" : "Copier le lien"}
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center">
          {isPublished ? (
            <Link
              href={publicPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#8052ff] px-6 text-sm text-white transition-colors hover:bg-[#6840df]"
            >
              Voir ma boutique publique
              <ExternalLink size={16} />
            </Link>
          ) : (
            <p className="text-xs font-extralight leading-6 text-[#ffb829]">
              Publie ta boutique pour rendre ce lien accessible aux visiteurs.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
