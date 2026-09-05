import { Link, createFileRoute } from "@tanstack/react-router";
import { BookOpen, Bookmark, Settings } from "lucide-react";
import { useState } from "react";

import { SettingsDialog } from "@/components/SettingsDialog";
import { useLastRead } from "@/lib/settings";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Iqra Quran Reader — Read all 114 Surahs" },
      {
        name: "description",
        content:
          "Free and open-source Quran reader with Arabic text, transliteration, translations, audio recitation and bookmarks.",
      },
      { property: "og:title", content: "Iqra Quran Reader — Read all 114 Surahs" },
      {
        property: "og:description",
        content:
          "Read all 114 surahs with Arabic, translation and audio recitation. Search fast, bookmark favourites, continue where you left off.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const lastRead = useLastRead();

  return (
    <div className="mx-auto max-w-2xl px-4 pb-16 pt-6">
      <div className="mb-3 flex justify-end">
        <button
          onClick={() => setSettingsOpen(true)}
          aria-label="Open settings"
          className="rounded-full bg-secondary p-2.5 text-foreground transition-colors hover:bg-accent"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>

      <section className="rounded-2xl border border-border bg-card p-6">
        <p className="text-[11px] font-semibold tracking-widest text-muted-foreground">
          FREE &amp; OPEN-SOURCE
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Iqra Quran Reader</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Read all 114 surahs with Arabic, transliteration, and English translation. Search fast,
          bookmark favorites, and continue where you left off.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/quran"
            className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Open Quran
          </Link>
          <Link
            to="/quran/$surah"
            params={{ surah: "1" }}
            className="rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold transition-colors hover:bg-accent"
          >
            Start from Al-Fatihah
          </Link>
        </div>

        {lastRead && (
          <Link
            to="/quran/$surah"
            params={{ surah: String(lastRead) }}
            className="mt-4 inline-flex rounded-full border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-accent"
          >
            Continue reading Surah {lastRead}
          </Link>
        )}

        <div className="mt-5 flex h-[440px] flex-col items-center justify-center rounded-2xl bg-[image:var(--gradient-hero)]">
          <p className="font-arabic text-6xl text-foreground">اقرأ</p>
          <p className="mt-2 text-xs text-foreground/70">
            &quot;Read in the name of your Lord&quot;
          </p>
        </div>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Link to="/quran" className="rounded-2xl border border-border bg-card p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <BookOpen className="h-4 w-4 text-gold" /> All Surahs
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Browse the complete list of 114 surahs, including verse counts and translations.
          </p>
        </Link>
        <Link
          to="/quran"
          search={{ bookmarks: true }}
          className="rounded-2xl border border-border bg-card p-4"
        >
          <h2 className="flex items-center gap-2 text-sm font-bold">
            <Bookmark className="h-4 w-4 text-gold" /> Bookmarks
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Save surahs to revisit quickly. Bookmarks are stored on your device.
          </p>
        </Link>
      </div>

      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </div>
  );
}
