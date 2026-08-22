"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function Header() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/?q=${encodeURIComponent(q)}` : "/");
  }

  return (
    <header className="sticky top-0 z-40 border-b-4 border-gold bg-gradient-to-r from-teal via-[#00c2a0] to-[#ff8a1a] shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-3">
          <span className="relative h-11 w-11 overflow-hidden rounded-full border-2 border-white bg-gold">
            <Image src="/mascot-coiote.png" alt="Coiote" fill className="object-cover object-top" sizes="44px" />
          </span>
          <span className="leading-none">
            <span className="font-display block text-2xl text-white drop-shadow">COIOTE</span>
            <span className="block text-[11px] font-semibold tracking-[0.18em] text-white">DAS OFERTAS</span>
          </span>
        </Link>

        <form onSubmit={onSearch} className="hidden flex-1 md:block">
          <label className="relative block">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busque ofertas do Mercado Livre"
              className="w-full rounded-full border-2 border-white/40 bg-white py-2.5 pl-4 pr-12 text-sm text-ink outline-none placeholder:text-ink/40 focus:border-gold"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-sunset px-3 py-1 text-xs font-bold text-white"
            >
              Buscar
            </button>
          </label>
        </form>

        <Link
          href="/comunidade"
          className="ml-auto rounded-full bg-gold px-4 py-2 text-sm font-bold text-ink hover:bg-yellow-300"
        >
          Comunidade
        </Link>
      </div>
    </header>
  );
}
