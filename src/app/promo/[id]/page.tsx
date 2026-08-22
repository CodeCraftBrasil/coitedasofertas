import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/BuyButton";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RelatedSection } from "@/components/RelatedSection";
import { buyUrl, discountPercent, formatBRL, timeAgo } from "@/lib/format";
import { getDeal, getRelatedDeals, getSettings } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function PromoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [deal, settings, related] = await Promise.all([getDeal(id), getSettings(), getRelatedDeals(id)]);
  if (!deal) notFound();

  const discount = discountPercent(deal.price, deal.originalPrice);
  const href = buyUrl(deal);
  const cats = deal.categories?.length ? deal.categories : [deal.category];
  const photos = deal.pictures?.length ? deal.pictures : deal.thumbnail ? [deal.thumbnail] : [];

  return (
    <>
      <Header />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8">
        <Link href="/" className="mb-6 text-sm font-bold text-sunset hover:text-orange-600">
          ← Voltar
        </Link>

        <section className="grid gap-8 rounded-3xl border-2 border-gold/30 bg-card p-5 md:grid-cols-[1.05fr_1fr] md:p-8">
          <div className="space-y-3">
            <div className="relative min-h-[340px] overflow-hidden rounded-3xl border-2 border-gold/40 bg-white">
              {photos[0] ? (
                <Image src={photos[0]} alt={deal.title} fill className="object-contain p-6" sizes="50vw" priority />
              ) : null}
              {discount ? (
                <span className="absolute left-4 top-4 rounded-full bg-chili px-3 py-1 text-sm font-bold text-white">
                  -{discount}%
                </span>
              ) : null}
            </div>
            {photos.length > 1 ? (
              <div className="grid grid-cols-4 gap-2">
                {photos.slice(0, 4).map((photo) => (
                  <div key={photo} className="relative aspect-square overflow-hidden rounded-xl border border-gold/30 bg-white">
                    <Image src={photo} alt="" fill className="object-contain p-1" sizes="80px" />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <p className="text-sm font-bold text-sunset">{deal.store}</p>
            <h1 className="mt-2 text-3xl font-bold leading-tight">{deal.title}</h1>
            <p className="mt-2 text-sm font-semibold text-ink/50">
              {cats.join(" · ")} · {timeAgo(deal.createdAt)}
            </p>

            <div className="mt-5 flex flex-wrap items-end gap-3">
              {deal.originalPrice ? (
                <span className="text-ink/40 line-through">De {formatBRL(deal.originalPrice)}</span>
              ) : null}
              <strong className="text-5xl text-sunset">{formatBRL(deal.price)}</strong>
              {discount ? <span className="text-xl font-bold text-chili">-{discount}%</span> : null}
            </div>

            <p className="mt-5 rounded-xl border-2 border-teal/40 bg-teal/15 px-3 py-3 text-sm font-medium text-ink">
              Preço verificado pelo Coiote. Conferido na hora de publicar a oferta.
            </p>

            {deal.status !== "active" ? (
              <p className="mt-3 rounded-xl border-2 border-chili/40 bg-chili/10 px-3 py-3 text-sm font-semibold text-chili">
                Essa oferta pode ter encerrado. Confira o preço na loja.
              </p>
            ) : (
              <p className="mt-3 rounded-xl border-2 border-sunset/40 bg-sunset/10 px-3 py-3 text-sm font-semibold text-sunset">
                Oferta caçada agora — garante enquanto o preço está bom.
              </p>
            )}

            {deal.coupon ? (
              <p className="mt-4 text-sm">
                Cupom: <span className="font-mono font-bold text-sunset">{deal.coupon}</span>
              </p>
            ) : null}
            <p className="mt-2 text-sm text-ink/60">{deal.shipping || "Entrega normal disponível."}</p>

            <BuyButton id={deal.id} href={href} />
            <p className="mt-2 text-center text-xs text-ink/45">
              Você vai ser redirecionado para a loja oficial. Preço pode variar.
            </p>
          </div>
        </section>

        <section className="mt-6 flex items-center gap-3 rounded-2xl border-2 border-teal/30 bg-card px-5 py-4">
          <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border-2 border-gold">
            <Image src="/mascot-coiote.png" alt="Coiote" fill className="object-cover object-top" sizes="48px" />
          </span>
          <div>
            <p className="text-sm font-bold text-sunset">O Coiote diz</p>
            <p className="text-lg font-semibold uppercase">
              {deal.comment || "OFERTA BOA É PRA CAÇAR AGORA, NÃO DEPOIS."}
            </p>
          </div>
        </section>

        <RelatedSection deals={related} />
      </main>
      <Footer settings={settings} />
    </>
  );
}
