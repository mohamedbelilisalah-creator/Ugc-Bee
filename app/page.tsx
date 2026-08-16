import Builder from "@/components/Builder";
import { getClubs, getPlayers } from "@/lib/store";

export const revalidate = 300;

export default async function HomePage() {
  const [clubs, players] = await Promise.all([getClubs(), getPlayers()]);
  return (
    <main className="min-h-dvh">
      <header className="mx-auto flex w-full max-w-5xl items-baseline justify-between px-4 pt-5">
        <h1 className="text-xl font-black tracking-tight">
          DZ <span className="text-emerald-400">XI</span>
        </h1>
        <p className="text-xs text-white/40">Ligue 1 Mobilis 2025/26</p>
      </header>
      <Builder clubs={clubs} players={players} />
    </main>
  );
}
