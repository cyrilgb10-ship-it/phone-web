
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Smartphone, Menu, X, Store, Package, LayoutDashboard } from "lucide-react";
import LogoutButton from "@/components/LogoutButton";

type Props = {
  userName: string;
};

export default function SellerDashboardNav({ userName }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  const links = [
    {
      label: "Vue d'ensemble",
      href: "/vendeur/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Mes produits",
      href: "#produits",
      icon: Package,
    },
    {
      label: "Ma boutique",
      href: "#boutique",
      icon: Store,
    },
  ];

  return (
    <header className="relative z-30 border-b border-white/10 bg-black">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-10 lg:px-14">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-3"
        >
          <span className="flex h-9 w-9 items-center justify-center text-[#8052ff]">
            <Smartphone size={27} strokeWidth={1.6} />
          </span>

          <span className="text-lg font-normal tracking-[-0.04em]">
            PHONE-WEB
          </span>
        </Link>

        {/* Navigation ordinateur */}
        <nav className="hidden items-center gap-8 md:flex">
          {links.map((link, index) => (
            <Link
              key={link.href}
              href={link.href}
              className={
                index === 0
                  ? "text-sm text-[#8052ff] transition-colors hover:text-white"
                  : "dala-nav"
              }
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions ordinateur */}
        <div className="hidden items-center gap-5 md:flex">
          <span className="max-w-[150px] truncate text-xs text-[#999]">
            {userName}
          </span>
          <LogoutButton />
        </div>

        {/* Bouton sandwich mobile */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOpen}
          aria-controls="seller-mobile-menu"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-colors hover:border-[#8052ff] hover:text-[#8052ff] md:hidden"
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* Menu mobile */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Fermer le menu"
            onClick={closeMenu}
            className="fixed inset-0 z-40 cursor-default bg-black/70 md:hidden"
          />

          <div
            id="seller-mobile-menu"
            className="absolute left-0 right-0 top-full z-50 border-b border-white/10 bg-black px-6 pb-7 pt-5 shadow-2xl md:hidden"
          >
            <div className="mb-6">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#ffb829]">
                TON ESPACE VENDEUR
              </p>
              <p className="mt-2 text-lg text-white">{userName}</p>
            </div>

            <nav className="flex flex-col">
              {links.map((link, index) => {
                const Icon = link.icon;

                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className={`flex min-h-[54px] items-center gap-4 border-t border-white/10 text-sm transition-colors hover:text-[#8052ff] ${
                      index === 0 ? "text-[#8052ff]" : "text-white"
                    }`}
                  >
                    <Icon size={19} strokeWidth={1.6} />
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-white/10 pt-5">
              <LogoutButton />
            </div>
          </div>
        </>
      )}
    </header>
  );
}
