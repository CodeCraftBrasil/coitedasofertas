"use client";

export function BuyButton({
  id,
  href,
  label = "Comprar no Mercado Livre",
}: {
  id: string;
  href: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      onClick={() => {
        fetch(`/api/deals/${id}/click`, { method: "POST" }).catch(() => null);
      }}
      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-sunset py-4 text-lg font-bold text-white shadow-md hover:bg-orange-500"
    >
      {label}
      <span aria-hidden>↗</span>
    </a>
  );
}
