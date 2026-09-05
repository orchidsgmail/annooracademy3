import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

const COLLECTIONS = [
  { id: "eng-bukhari", name: "Sahih al-Bukhari", sections: 97 },
  { id: "eng-muslim", name: "Sahih Muslim", sections: 56 },
  { id: "eng-abudawud", name: "Sunan Abu Dawud", sections: 43 },
  { id: "eng-tirmidhi", name: "Jami at-Tirmidhi", sections: 49 },
  { id: "eng-nasai", name: "Sunan an-Nasai", sections: 51 },
  { id: "eng-ibnmajah", name: "Sunan Ibn Majah", sections: 37 },
];

type HadithSection = {
  metadata: { name: string; section: Record<string, string> };
  hadiths: { hadithnumber: number; text: string }[];
};

async function fetchSection(edition: string, section: number): Promise<HadithSection> {
  const res = await fetch(
    `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${edition}/sections/${section}.min.json`,
  );
  if (!res.ok) throw new Error("Could not load hadiths");
  return res.json();
}

export const Route = createFileRoute("/hadith")({
  head: () => ({
    meta: [
      { title: "Hadith Collections — Iqra Quran Reader" },
      {
        name: "description",
        content:
          "Read hadith from Sahih al-Bukhari, Sahih Muslim, Abu Dawud, Tirmidhi, an-Nasai and Ibn Majah, chapter by chapter.",
      },
      { property: "og:title", content: "Hadith Collections — Iqra Quran Reader" },
      {
        property: "og:description",
        content: "Browse major hadith collections chapter by chapter.",
      },
    ],
  }),
  component: HadithPage,
});

function HadithPage() {
  const [edition, setEdition] = useState(COLLECTIONS[0]!.id);
  const [section, setSection] = useState(1);
  const [query, setQuery] = useState("");

  const collection = COLLECTIONS.find((c) => c.id === edition) ?? COLLECTIONS[0]!;

  const { data, isLoading, isError } = useQuery({
    queryKey: ["hadith", edition, section],
    queryFn: () => fetchSection(edition, section),
  });

  const q = query.trim().toLowerCase();
  const hadiths = (data?.hadiths ?? []).filter((h) => !q || h.text.toLowerCase().includes(q));

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-6">
      <h1 className="text-3xl font-bold tracking-tight">Hadith</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Browse authentic hadith collections chapter by chapter
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <select
          value={edition}
          onChange={(e) => {
            setEdition(e.target.value);
            setSection(1);
          }}
          className="rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold"
        >
          {COLLECTIONS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={section}
          onChange={(e) => setSection(Number(e.target.value))}
          className="rounded-full border border-border bg-card px-4 py-2.5 text-sm font-semibold"
        >
          {Array.from({ length: collection.sections }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              Chapter {n}
              {data?.metadata.section?.[String(n)] ? ` — ${data.metadata.section[String(n)]}` : ""}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 rounded-full border border-border bg-card px-4 py-2.5">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search within this chapter..."
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {isLoading && <p className="mt-6 text-sm text-muted-foreground">Loading hadiths…</p>}
      {isError && (
        <p className="mt-6 text-sm text-destructive">
          Couldn&apos;t load this chapter. Please try another one.
        </p>
      )}

      <div className="mt-4 space-y-3">
        {hadiths.map((h) => (
          <article key={h.hadithnumber} className="rounded-2xl border border-border bg-card p-4">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {h.hadithnumber}
            </span>
            <p className="mt-3 text-sm leading-relaxed text-verse-translation">{h.text}</p>
          </article>
        ))}
        {!isLoading && hadiths.length === 0 && (
          <p className="text-sm text-muted-foreground">No hadith matched your search.</p>
        )}
      </div>
    </div>
  );
}
