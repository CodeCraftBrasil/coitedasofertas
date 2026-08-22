import Image from "next/image";
import Link from "next/link";
import type { Settings } from "@/lib/types";

export function Footer({ settings }: { settings: Settings }) {
  const socials = [
    { href: settings.whatsappUrl, label: "WhatsApp" },
    { href: settings.telegramUrl, label: "Telegram" },
    { href: settings.instagramUrl, label: "Instagram" },
    { href: settings.xUrl, label: "X" },
  ].filter((item) => item.href);

  return (
    <footer className="mt-auto border-t-4 border-gold bg-gradient-to-r from-[#007a68] to-[#e85d04] px-4 py-10 text-center text-white">
      <Link href="/" className="mx-auto flex w-fit items-center gap-3">
        <span className="relative h-12 w-12 overflow-hidden rounded-full border-2 border-gold">
          <Image src="/mascot-coiote.png" alt="Coiote" fill className="object-cover object-top" sizes="48px" />
        </span>
        <span>
          <span className="font-display block text-2xl">COIOTE DAS OFERTAS</span>
        </span>
      </Link>
      <p className="mx-auto mt-3 max-w-xl text-sm text-white/85">
        Caçando oferta desde sempre. As melhores promoções do Brasil reunidas num só lugar.
      </p>
      {socials.length ? (
        <div className="mt-5 flex justify-center gap-3">
          {socials.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border-2 border-white/40 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-gold hover:text-ink"
            >
              {item.label}
            </a>
          ))}
        </div>
      ) : null}
    </footer>
  );
}
