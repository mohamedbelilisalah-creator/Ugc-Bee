import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Pitch from "@/components/Pitch";
import ShareBar from "@/components/ShareBar";
import { isFormationName } from "@/lib/formations";
import { getLineup, incrementViews } from "@/lib/store";
import type { SlotSnapshot } from "@/lib/types";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lineup = await getLineup(slug);
  if (!lineup) return { title: "XI introuvable" };
  const title = lineup.title ?? `Un XI en ${lineup.formation}`;
  const description = `${title} — composé avec les joueurs de la Ligue 1 Mobilis sur DZ XI.`;
  const ogImage = `/api/og/${slug}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function LineupPage({ params }: Props) {
  const { slug } = await params;
  const lineup = await getLineup(slug);
  if (!lineup) notFound();
  await incrementViews(slug);

  const formation = isFormationName(lineup.formation) ? lineup.formation : "4-3-3";
  const slots: (SlotSnapshot | null)[] = Array(11).fill(null);
  for (const s of lineup.slots) {
    if (s.slot >= 0 && s.slot < 11) slots[s.slot] = s;
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 p-4">
      <header className="flex items-baseline justify-between">
        <Link href="/" className="text-xl font-black tracking-tight">
          DZ <span className="text-emerald-400">XI</span>
        </Link>
        <span className="text-xs text-white/40">{lineup.formation}</span>
      </header>

      {lineup.title && <h1 className="text-lg font-bold">{lineup.title}</h1>}

      <Pitch formation={formation} slots={slots} />

      <ShareBar slug={slug} title={lineup.title} />

      <Link
        href="/"
        className="rounded-lg bg-emerald-500 px-4 py-3 text-center text-sm font-bold text-black transition hover:bg-emerald-400"
      >
        Compose ton propre XI →
      </Link>

      <p className="text-center text-xs text-white/30">
        {lineup.view_count} vue{lineup.view_count === 1 ? "" : "s"}
      </p>
    </main>
  );
}
