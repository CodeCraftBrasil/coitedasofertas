import Image from "next/image";
import type { Settings } from "@/lib/types";

export function Hero({ settings }: { settings: Settings }) {
  return (
    <section className="hero-grid border-b-4 border-gold">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 lg:grid-cols-2">
        <div>
          <p className="mb-3 inline-flex rounded-full border-2 border-sunset bg-sunset/15 px-3 py-1 text-xs font-bold text-sunset">
            Oi. Aqui é o Coiote.
          </p>
          <h1 className="font-display text-5xl leading-none text-ink sm:text-7xl">
            EU CAÇO,
            <span className="block text-sunset">VOCÊ ECONOMIZA</span>
          </h1>
          <p className="mt-4 max-w-lg font-medium text-ink/70">
            Acho preço baixo, cupom escondido e oferta relâmpago no Mercado Livre. Você cola o
            produto, o site busca sozinho e a comunidade recebe na hora.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:max-w-md">
            {settings.whatsappUrl ? (
              <a
                href={settings.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl bg-[#25D366] px-4 py-3 font-bold text-white shadow-md"
              >
                Entrar no grupo do WhatsApp
                <span>→</span>
              </a>
            ) : null}
            {settings.telegramUrl ? (
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl bg-[#2AABEE] px-4 py-3 font-bold text-white shadow-md"
              >
                Entrar no grupo do Telegram
                <span>→</span>
              </a>
            ) : null}
          </div>
          <p className="mt-3 text-xs font-semibold text-ink/50">100% gratuito · sem spam · sai quando quiser</p>
        </div>
        <div className="relative min-h-[280px] overflow-hidden rounded-3xl border-4 border-gold shadow-xl">
          <Image
            src="/hero-coiote.jpg"
            alt="Coiote mergulhando em um mar de cupons"
            fill
            className="object-cover object-top"
            sizes="(max-width: 1024px) 100vw, 50vw"
            priority
          />
        </div>
      </div>
    </section>
  );
}
