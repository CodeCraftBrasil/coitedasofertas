import { RelatedCard } from "./RelatedCard";
import type { Deal } from "@/lib/types";

export function RelatedSection({
  deals,
  compact = false,
}: {
  deals: Deal[];
  compact?: boolean;
}) {
  return (
    <section className={compact ? "border-t-2 border-gold/20 bg-sand/40 px-4 py-4" : "mt-10"}>
      <h2 className={`mb-4 font-bold ${compact ? "text-lg" : "text-2xl"}`}>
        Você também pode gostar 👇
      </h2>
      {deals.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {deals.map((item) => (
            <RelatedCard key={item.id} deal={item} />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border-2 border-dashed border-sunset/30 bg-white px-4 py-6 text-sm text-ink/55">
          Ainda não tem outra oferta parecida. O Coiote já já caça mais.
        </p>
      )}
    </section>
  );
}
