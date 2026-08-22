"use client";

import { FormEvent, useEffect, useState } from "react";
import { CategoryPicks } from "@/components/CategorySelect";
import { formatBRL } from "@/lib/format";
import type { Deal, Settings } from "@/lib/types";

export default function CavernaPage() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState("");
  const [password, setPassword] = useState("");
  const [url, setUrl] = useState("");
  const [inbox, setInbox] = useState("");
  const [inboxCategories, setInboxCategories] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [coupon, setCoupon] = useState("");
  const [comment, setComment] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [featured, setFeatured] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [manualPrice, setManualPrice] = useState("");
  const [manualThumb, setManualThumb] = useState("");
  const [deals, setDeals] = useState<Deal[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);

  async function load() {
    const [dealsRes, settingsRes] = await Promise.all([fetch("/api/deals"), fetch("/api/settings")]);
    const dealsJson = await dealsRes.json();
    const settingsJson = await settingsRes.json();
    setDeals(dealsJson.deals || []);
    setSettings(settingsJson.settings || null);
    setSelected((current) => current.filter((id) => (dealsJson.deals || []).some((deal: Deal) => deal.id === id)));
  }

  useEffect(() => {
    fetch("/api/admin/login")
      .then(async (res) => {
        const json = await res.json().catch(() => ({ ok: false }));
        setAuthed(Boolean(json.ok));
        if (json.ok) await load();
      })
      .finally(() => setChecking(false));
  }, []);

  async function login(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user, password }),
    });
    setBusy(false);
    if (!res.ok) {
      setError("Usuário ou senha incorretos.");
      return;
    }
    setPassword("");
    setUser("");
    setAuthed(true);
    await load();
  }

  async function sendInbox(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/deals/inbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: inbox, categories: inboxCategories }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error || "Não deu para importar.");
      return;
    }
    setInbox("");
    setInboxCategories([]);
    const fail = json.errors?.length ? ` ${json.errors.length} link(s) falharam.` : "";
    setMessage(`${json.count} produto(s) caíram no site.${fail}`);
    if (json.errors?.length) setError(json.errors.join(" "));
    await load();
  }

  async function hunt(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/deals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url,
        coupon,
        comment,
        affiliateUrl,
        featured,
        categories,
        title: manualTitle,
        price: manualPrice,
        thumbnail: manualThumb,
      }),
    });
    const json = await res.json().catch(() => ({ error: "Falha ao publicar." }));
    setBusy(false);
    if (!res.ok) {
      setError(json.error || "Não deu para importar esse link.");
      return;
    }
    setUrl("");
    setCoupon("");
    setComment("");
    setAffiliateUrl("");
    setFeatured(false);
    setCategories([]);
    setManualTitle("");
    setManualPrice("");
    setManualThumb("");
    setMessage("Oferta caçada e publicada.");
    await load();
  }

  async function refresh() {
    setBusy(true);
    const res = await fetch("/api/deals/refresh", { method: "POST" });
    const json = await res.json();
    setBusy(false);
    setMessage(
      res.ok
        ? `Atualizadas: ${json.updated}. Encerradas: ${json.expired}. Novas: ${json.added}. Trocadas: ${json.removed}.`
        : json.error,
    );
    await load();
  }

  async function seed() {
    setBusy(true);
    const res = await fetch("/api/deals/seed", { method: "POST" });
    const json = await res.json();
    setBusy(false);
    setMessage(res.ok ? `${json.count} ofertas de exemplo importadas.` : json.error);
    await load();
  }

  async function remove(id: string) {
    await fetch(`/api/deals/${id}`, { method: "DELETE" });
    await load();
  }

  function toggleSelected(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function toggleAll() {
    setSelected(selected.length === deals.length ? [] : deals.map((deal) => deal.id));
  }

  async function removeSelected() {
    if (!selected.length) return;
    setBusy(true);
    setMessage("");
    setError("");
    const res = await fetch("/api/deals/batch", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selected }),
    });
    const json = await res.json().catch(() => ({ error: "Não deu para apagar." }));
    setBusy(false);
    if (!res.ok) {
      setError(json.error || "Não deu para apagar.");
      return;
    }
    setSelected([]);
    setMessage(`${json.removed} oferta(s) apagadas.`);
    await load();
  }

  async function toggleFeatured(deal: Deal) {
    await fetch(`/api/deals/${deal.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !deal.featured }),
    });
    await load();
  }

  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    setBusy(true);
    await fetch("/api/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setBusy(false);
    setMessage("Configurações salvas. Clique em Renovar e caçar para trocar as ofertas agora.");
  }

  if (checking) {
    return <main className="flex flex-1 items-center justify-center">Carregando...</main>;
  }

  if (!authed) {
    return (
      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4">
        <h1 className="font-display text-4xl">Caverna do Coiote</h1>
        <p className="mt-2 text-sm text-ink/60">Área reservada. Entra com seu login para administrar as ofertas.</p>
        <form onSubmit={login} className="mt-6 space-y-3">
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            placeholder="Usuário"
            autoComplete="username"
            className="w-full rounded-xl border-2 border-ink/15 bg-white px-4 py-3 text-ink"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Senha"
            autoComplete="current-password"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl border-2 border-ink/15 bg-white px-4 py-3 text-ink"
          />
          <button disabled={busy} className="w-full rounded-xl bg-sunset py-3 font-bold text-white">
            Entrar
          </button>
          {error ? <p className="text-sm text-chili">{error}</p> : null}
        </form>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
      {error ? <p className="mb-4 rounded-xl bg-chili/10 px-4 py-3 text-sm font-semibold text-chili">{error}</p> : null}
      {message ? <p className="mb-4 rounded-xl bg-teal/15 px-4 py-3 text-sm font-semibold text-teal">{message}</p> : null}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Caçar ofertas</h1>
          <p className="text-sm text-ink/60">Cola o link do Mercado Livre. O Coiote puxa nome, foto e preço sozinho.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={refresh} disabled={busy} className="rounded-xl border-2 border-ink/15 bg-white px-4 py-2 text-sm font-bold">
            Renovar e caçar
          </button>
          <button onClick={seed} disabled={busy} className="rounded-xl border-2 border-ink/15 bg-white px-4 py-2 text-sm font-bold">
            Trazer exemplos
          </button>
          <button
            onClick={async () => {
              await fetch("/api/admin/login", { method: "DELETE" });
              setAuthed(false);
            }}
            className="rounded-xl border-2 border-chili/30 bg-white px-4 py-2 text-sm font-bold text-chili"
          >
            Sair
          </button>
        </div>
      </div>

      <form onSubmit={sendInbox} className="mb-8 space-y-3 rounded-2xl border-2 border-sunset bg-card p-5">
        <h2 className="font-bold">Caixa de produtos</h2>
        <p className="text-sm text-ink/60">
          Carregamento em lote: cole vários links do Mercado Livre, um embaixo do outro.
          Pode ser o link normal ou o de afiliado. O Coiote puxa foto, nome e preço e joga tudo no site.
        </p>
        <textarea
          value={inbox}
          onChange={(e) => setInbox(e.target.value)}
          placeholder={"https://www.mercadolivre.com.br/...\nhttps://www.mercadolivre.com.br/..."}
          className="min-h-36 w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          required
        />
        <p className="text-xs font-semibold text-ink/60">Categorias (pode marcar várias, ou nenhuma para detectar sozinho)</p>
        <CategoryPicks value={inboxCategories} onChange={setInboxCategories} />
        <button disabled={busy} className="rounded-xl bg-sunset px-5 py-3 font-bold text-white">
          {busy ? "Publicando..." : "Jogar no site"}
        </button>
      </form>

      <form onSubmit={hunt} className="mb-8 space-y-3 rounded-2xl border-2 border-gold/40 bg-card p-5">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Cole o link do produto no Mercado Livre"
          className="w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          required
        />
        <p className="text-xs font-semibold text-ink/60">
          Se o Mercado Livre bloquear a busca automática, preencha título, preço e foto.
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={manualTitle}
            onChange={(e) => setManualTitle(e.target.value)}
            placeholder="Título (se a busca falhar)"
            className="rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <input
            value={manualPrice}
            onChange={(e) => setManualPrice(e.target.value)}
            placeholder="Preço (ex: 117,68)"
            className="rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <input
            value={manualThumb}
            onChange={(e) => setManualThumb(e.target.value)}
            placeholder="URL da foto"
            className="rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
        </div>
        <p className="text-xs font-semibold text-ink/60">Categorias (pode marcar várias)</p>
        <CategoryPicks value={categories} onChange={setCategories} />
        <div className="grid gap-3 md:grid-cols-2">
          <input
            value={coupon}
            onChange={(e) => setCoupon(e.target.value)}
            placeholder="Cupom (opcional)"
            className="rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <input
            value={affiliateUrl}
            onChange={(e) => setAffiliateUrl(e.target.value)}
            placeholder="Link de afiliado (opcional)"
            className="rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
        </div>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder='O Coiote diz... (ex: "duas cueca boa pro preço de uma ruim")'
          className="min-h-20 w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
        />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          Destacar essa oferta
        </label>
        <button disabled={busy} className="rounded-xl bg-sunset px-5 py-3 font-bold text-white">
          {busy ? "Publicando..." : "Publicar oferta"}
        </button>
      </form>

      {settings ? (
        <form onSubmit={saveSettings} className="mb-8 space-y-3 rounded-2xl border-2 border-teal/40 bg-card p-5">
          <h2 className="font-bold">Comunidade e caçada automática</h2>
          <p className="text-sm text-ink/60">
            Escreva o que você caça no Mercado Livre, um termo por linha. O site busca ofertas novas,
            atualiza o preço das antigas e tira as que acabaram.
          </p>
          <textarea
            value={settings.huntTerms}
            onChange={(e) => setSettings({ ...settings, huntTerms: e.target.value })}
            placeholder={"fone bluetooth\nair fryer\nkit cueca calvin klein"}
            className="min-h-28 w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.autoHunt}
              onChange={(e) => setSettings({ ...settings, autoHunt: e.target.checked })}
            />
            Caçar automaticamente quando renovar
          </label>
          <label className="block text-sm text-ink/70">
            Máximo de ofertas no site
            <input
              type="number"
              min={4}
              max={80}
              value={settings.maxDeals}
              onChange={(e) => setSettings({ ...settings, maxDeals: Number(e.target.value) || 24 })}
              className="mt-1 w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
            />
          </label>
          <input
            value={settings.whatsappUrl}
            onChange={(e) => setSettings({ ...settings, whatsappUrl: e.target.value })}
            placeholder="Link do WhatsApp"
            className="w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <input
            value={settings.telegramUrl}
            onChange={(e) => setSettings({ ...settings, telegramUrl: e.target.value })}
            placeholder="Link do Telegram"
            className="w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <input
            value={settings.instagramUrl}
            onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
            placeholder="Instagram (opcional)"
            className="w-full rounded-xl border-2 border-ink/10 bg-white px-4 py-3 text-ink"
          />
          <button disabled={busy} className="rounded-xl border border-teal/40 px-4 py-2 text-sm font-semibold text-teal">
            Salvar
          </button>
        </form>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={deals.length > 0 && selected.length === deals.length} onChange={toggleAll} />
          Selecionar todas
        </label>
        <button
          type="button"
          disabled={busy || !selected.length}
          onClick={removeSelected}
          className="rounded-xl bg-chili px-4 py-2 text-sm font-bold text-white disabled:opacity-40"
        >
          Apagar selecionadas ({selected.length})
        </button>
      </div>

      <div className="space-y-2">
        {deals.map((deal) => (
          <div key={deal.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-gold/30 bg-card px-4 py-3">
            <label className="flex min-w-0 flex-1 items-start gap-3">
              <input
                type="checkbox"
                className="mt-1"
                checked={selected.includes(deal.id)}
                onChange={() => toggleSelected(deal.id)}
              />
              <span className="min-w-0">
                <p className="truncate font-semibold">{deal.title}</p>
                <p className="text-xs text-ink/50">
                  {formatBRL(deal.price)} · {deal.status} · {deal.clicks} cliques
                </p>
              </span>
            </label>
            <div className="flex shrink-0 items-center gap-2">
              <div className="max-w-md">
                <CategoryPicks
                  value={deal.categories?.length ? deal.categories : [deal.category]}
                  onChange={(next) =>
                    fetch(`/api/deals/${deal.id}`, {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ categories: next }),
                    }).then(load)
                  }
                />
              </div>
              <button onClick={() => toggleFeatured(deal)} className="text-xs text-gold">
                {deal.featured ? "Destacada" : "Destacar"}
              </button>
              <button onClick={() => remove(deal.id)} className="text-xs text-chili">
                Apagar
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
