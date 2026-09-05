import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { fetchSurahs } from "@/lib/quran";
import { useBookmarks } from "@/lib/settings";

export const Route = createFileRoute("/quran/")({
  validateSearch: z.object({ bookmarks: z.boolean().optional() }),
  head: () => ({
    meta: [
      { title: "Qur'an — Browse all 114 Surahs | Iqra Quran Reader" },
      {
        name: "description",
        content:
          "Search and browse all 114 surahs of the Holy Qur'an with Arabic names, meanings, revelation place and verse counts.",
      },
      { property: "og:title", content: "Qur'an — Browse all 114 Surahs" },
      {
        property: "og:description",
        content: "Search and browse all 114 surahs of the Holy Qur'an.",
      },
    ],
  }),
  component: SurahList,
});

function SurahList() {
  const { bookmarks } = Route.useSearch();
  const [query, setQuery] = useState("");
  const { ids } = useBookmarks();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["surahs"],
    queryFn: fetchSurahs,
    staleTime: Infinity,
  });

  const q = query.trim().toLowerCase();
  const list = (data ?? [])
    .filter((s) => (bookmarks ? ids.includes(s.number) : true))
    .filter(
      (s) =>
        !q ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(query.trim()) ||
        String(s.number) === q,
    );

  return (
    <div className="mx-auto max-w-3xl px-4 pb-16 pt-6">
      <h1 className="text-3xl font-bold tracking-tight">{bookmarks ? "Bookmarks" : "Qur'an"}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {bookmarks
          ? `${ids.length} bookmarked surah${ids.length === 1 ? "" : "s"} saved on this device`
          : "Browse all 114 surahs of the Holy Qur'an"}
      </p>

      <div className="mt-4 flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search surahs by name, number, or translation..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {isLoading && <p className="mt-6 text-sm text-muted-foreground">Loading surahs…</p>}
      {isError && (
        <p className="mt-6 text-sm text-destructive">
          Couldn&apos;t load the surah list. Please check your connection and refresh.
        </p>
      )}

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((s) => (
          <Link
            key={s.number}
            to="/quran/$surah"
            params={{ surah: String(s.number) }}
            className="rounded-xl border border-border bg-card p-3 transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="font-semibold">{s.englishName}</span>
              <span className="flex items-center gap-2">
                <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  {s.number}
                </span>
                <span className="font-arabic text-sm text-gold">{shortArabic(s.name)}</span>
              </span>
            </div>
            <p className="mt-1 text-sm text-verse-translation">{s.englishNameTranslation}</p>
            <p className="mt-2 text-[11px] text-muted-foreground">
              {s.revelationType} • {s.numberOfAyahs} verses
            </p>
          </Link>
        ))}
      </div>

      {!isLoading && list.length === 0 && (
        <p className="mt-6 text-sm text-muted-foreground">
          {bookmarks ? "No bookmarks yet — open a surah and tap the bookmark." : "No surah found."}
        </p>
      )}
    </div>
  );
}

function shortArabic(name: string) {
  return name.replace(/^سُورَةُ\s*/, "");
}
