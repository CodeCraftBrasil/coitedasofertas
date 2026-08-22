import Image from "next/image";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ComunidadePage() {
  const settings = await getSettings();

  const cards = [
    {
      title: "Coiote das Promoções — WhatsApp",
      description: "Entra no grupo pra receber promoções em tempo real. Sem spam, só oferta boa.",
      href: settings.whatsappUrl,
      label: "WhatsApp",
    },
    {
      title: "Coiote das Promoções — Telegram",
      description: "Canal rápido pra quem quer a caçada sem sair do Telegram.",
      href: settings.telegramUrl,
      label: "Telegram",
    },
    {
      title: "Instagram",
      description: "Bastidores, recap das melhores ofertas e o Coiote caçando desconto.",
      href: settings.instagramUrl,
      label: "Instagram",
    },
    {
      title: "X",
      description: "Ofertas relâmpago e achados do dia.",
      href: settings.xUrl,
      label: "X",
    },
  ].filter((card) => card.href);

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-12">
        <div className="mb-8 text-center">
          <span className="relative mx-auto mb-4 block h-20 w-20 overflow-hidden rounded-full border-4 border-gold">
            <Image src="/mascot-coiote.png" alt="Coiote" fill className="object-cover object-top" sizes="80px" />
          </span>
          <h1 className="font-display text-5xl text-ink">Comunidade do Coiote</h1>
          <p className="mt-2 font-medium text-ink/65">
            Entra nos grupos pra receber promoções em tempo real. Sem spam, só oferta boa.
          </p>
        </div>
        <div className="space-y-3">
          {cards.map((card) => (
            <a
              key={card.label}
              href={card.href}
              target="_blank"
              rel="noreferrer"
              className="card-glow flex items-center justify-between rounded-2xl border-2 border-gold/40 bg-card px-4 py-4"
            >
              <div>
                <h2 className="font-bold">{card.title}</h2>
                <p className="mt-1 text-sm text-ink/55">{card.description}</p>
              </div>
              <span className="ml-4 shrink-0 text-sm font-bold text-sunset">Acessar →</span>
            </a>
          ))}
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
