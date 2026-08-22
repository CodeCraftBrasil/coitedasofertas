import type { Settings } from "@/lib/types";

export function CommunityBanner({ settings }: { settings: Settings }) {
  if (!settings.whatsappUrl) return null;
  return (
    <a
      href={settings.whatsappUrl}
      target="_blank"
      rel="noreferrer"
      className="mb-5 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#25D366] to-[#128C7E] px-4 py-3 text-white shadow-md"
    >
      <span>
        <strong className="block">Receba as caçadas no WhatsApp</strong>
        <span className="text-sm text-white/80">Grupo Coiote das Promoções · sem spam, só oferta boa</span>
      </span>
      <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#128C7E]">Entrar</span>
    </a>
  );
}
