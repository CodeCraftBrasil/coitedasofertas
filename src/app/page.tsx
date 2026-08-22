import { CommunityBanner } from "@/components/CommunityBanner";
import { DealFeed } from "@/components/DealFeed";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { getSettings, listDeals } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; cat?: string }>;
}) {
  const [{ q, cat }, deals, settings] = await Promise.all([searchParams, listDeals(), getSettings()]);

  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero settings={settings} />
        <div className="mx-auto max-w-5xl px-4 py-8">
          <CommunityBanner settings={settings} />
          <DealFeed deals={deals} query={q} initialCategory={cat} />
        </div>
      </main>
      <Footer settings={settings} />
    </>
  );
}
