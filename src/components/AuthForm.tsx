"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle, Smartphone } from "lucide-react";
import DalaParticles from "@/components/DalaParticles";

type AuthFormProps = {
  mode: "register" | "login";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const isRegister = mode === "register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("+228 ");
  const [storeName, setStoreName] = useState("");
  const [city, setCity] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        isRegister ? "/api/auth/register" : "/api/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isRegister
              ? { name, email, whatsappNumber, storeName, city, password }
              : { email, password }
          ),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Une erreur est survenue.");
        return;
      }

      router.replace(result.redirect || "/vendeur/dashboard");
      router.refresh();
    } catch {
      setError("Impossible de contacter le serveur. Réessaie.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "dala-input w-full bg-transparent py-3 text-[15px] text-white outline-none placeholder:text-[#666]";

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <DalaParticles />

      <header className="relative z-10 mx-auto flex max-w-[1280px] items-center justify-between px-6 py-7 sm:px-10 lg:px-14">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center text-[#8052ff]">
            <Smartphone size={27} strokeWidth={1.6} />
          </span>
          <span className="text-lg font-normal tracking-[-0.04em]">
            PHONE-WEB
          </span>
        </Link>

        <Link
          href={isRegister ? "/connexion" : "/inscription"}
          className="dala-ghost text-xs uppercase tracking-[0.12em]"
        >
          {isRegister ? "Déjà vendeur ?" : "Créer une boutique"}
          <span className="ml-2 text-[#ffb829]">↗</span>
        </Link>
      </header>

      <div className="relative z-10 mx-auto grid min-h-[calc(100vh-100px)] max-w-[1280px] items-center gap-16 px-6 pb-16 pt-8 sm:px-10 lg:grid-cols-[1.05fr_0.75fr] lg:gap-24 lg:px-14">
        <section className="dala-reveal max-w-[650px]">
          <p className="mb-7 text-xs font-semibold uppercase tracking-[0.22em] text-[#ffb829]">
            {isRegister ? "Lance ton activité" : "Ton espace vendeur"}
          </p>

          <h1 className="text-[clamp(48px,7.2vw,92px)] font-normal leading-[0.98] tracking-[-0.055em]">
            {isRegister ? (
              <>
                Ta boutique.
                <br />
                Ton <span className="text-[#8052ff]">commerce.</span>
                <br />
                Ton avenir.
              </>
            ) : (
              <>
                Heureux de
                <br />
                te <span className="text-[#8052ff]">retrouver.</span>
              </>
            )}
          </h1>

          <p className="mt-9 max-w-[460px] text-[17px] font-extralight leading-[1.65] text-[#bdbdbd]">
            {isRegister
              ? "Présente tes téléphones et accessoires au Togo. Crée ton espace, publie ton catalogue et échange directement avec tes clients."
              : "Retrouve ton espace de vente, tes produits et ta boutique. Ton activité reprend là où tu l'as laissée."}
          </p>

          <div className="mt-10 flex items-center gap-4 text-xs text-[#9a9a9a]">
            <span className="h-px w-10 bg-[#8052ff]" />
            PHONE-WEB · LE MARCHÉ DU MOBILE
          </div>
        </section>

        <section className="dala-reveal dala-delay-2 w-full max-w-[450px] lg:justify-self-end">
          <div className="mb-9">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#ffb829]">
              {isRegister ? "Inscription vendeur" : "Connexion"}
            </p>
            <h2 className="text-[34px] font-normal tracking-[-0.045em]">
              {isRegister ? "Ouvre ta boutique" : "Accède à ton espace"}
            </h2>
            <p className="mt-3 text-sm font-extralight leading-6 text-[#9a9a9a]">
              {isRegister
                ? "Renseigne les informations ci-dessous pour commencer."
                : "Entre tes identifiants pour continuer."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <>
                <div>
                  <label className="dala-label">Nom complet</label>
                  <input
                    className={inputClass}
                    placeholder="Ton nom et prénom"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    required
                  />
                </div>

                <div>
                  <label className="dala-label">Nom de ta boutique</label>
                  <input
                    className={inputClass}
                    placeholder="Ex. : Mobile Store"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    minLength={2}
                    maxLength={80}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="dala-label">WhatsApp</label>
                    <input
                      className={inputClass}
                      type="tel"
                      placeholder="+228 90 00 00 00"
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className="dala-label">Ville</label>
                    <input
                      className={inputClass}
                      placeholder="Lomé"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      maxLength={80}
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="dala-label">Adresse e-mail</label>
              <input
                className={inputClass}
                type="email"
                placeholder="exemple@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div>
              <label className="dala-label">Mot de passe</label>
              <div className="relative">
                <input
                  className={`${inputClass} pr-10`}
                  type={showPassword ? "text" : "password"}
                  placeholder={isRegister ? "8 caractères minimum" : "Ton mot de passe"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={isRegister ? 8 : 1}
                  maxLength={72}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  className="absolute right-1 top-3 text-[#9a9a9a] transition hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="text-sm text-[#ff8c8c]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="dala-primary mt-5 flex w-full items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Chargement...
                </>
              ) : (
                <>
                  {isRegister ? "Créer ma boutique" : "Me connecter"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-sm font-extralight text-[#9a9a9a]">
            {isRegister ? "Tu as déjà un compte ?" : "Tu n'as pas encore de boutique ?"}
            {" "}
            <Link
              href={isRegister ? "/connexion" : "/inscription"}
              className="text-white underline decoration-[#8052ff] underline-offset-4 transition hover:text-[#ffb829]"
            >
              {isRegister ? "Connecte-toi" : "Créer un compte"}
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
