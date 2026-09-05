import { useQuery } from "@tanstack/react-query";
import { X, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { ARABIC_FONTS, RECITERS, fetchTranslationEditions } from "@/lib/quran";
import { useSettings } from "@/lib/settings";

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { settings, save } = useSettings();
  const [draft, setDraft] = useState(settings);
  const [search, setSearch] = useState("");

  const { data: editions } = useQuery({
    queryKey: ["translation-editions"],
    queryFn: fetchTranslationEditions,
    staleTime: Infinity,
  });

  const languages = useMemo(() => {
    if (!editions) return [];
    const byLanguage = new Map<string, { label: string; identifier: string }>();
    for (const e of editions) {
      const label = languageName(e.language);
      if (!byLanguage.has(label)) byLanguage.set(label, { label, identifier: e.identifier });
    }
    return Array.from(byLanguage.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [editions]);

  const filtered = languages.filter((l) => l.label.toLowerCase().includes(search.toLowerCase()));
  const font = ARABIC_FONTS.find((f) => f.id === draft.arabicFont) ?? ARABIC_FONTS[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-2xl border border-border bg-card p-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">Settings</h2>
          <button onClick={onClose} aria-label="Close settings" className="text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted-foreground">
          RECITER
        </label>
        <select
          value={draft.reciter}
          onChange={(e) => setDraft({ ...draft, reciter: e.target.value })}
          className="mb-4 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <label className="mb-1.5 block text-[11px] font-semibold tracking-widest text-muted-foreground">
          TRANSLATION LANGUAGE
        </label>
        <div className="rounded-lg border border-border bg-secondary/60">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search... (current: ${draft.secondaryLabel})`}
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div className="max-h-40 overflow-y-auto">
            {filtered.map((l) => (
              <button
                key={l.label}
                onClick={() =>
                  setDraft({ ...draft, secondaryEdition: l.identifier, secondaryLabel: l.label })
                }
                className={`block w-full px-3 py-1.5 text-left text-sm ${
                  draft.secondaryLabel === l.label ? "bg-accent font-medium" : "hover:bg-accent/50"
                }`}
              >
                {l.label}
              </button>
            ))}
            {!editions && (
              <p className="px-3 py-2 text-sm text-muted-foreground">Loading languages…</p>
            )}
          </div>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Replaces the &quot;{settings.secondaryLabel}&quot; translation button in surah view.
        </p>

        <label className="mb-1.5 mt-4 block text-[11px] font-semibold tracking-widest text-muted-foreground">
          ARABIC FONT
        </label>
        <select
          value={draft.arabicFont}
          onChange={(e) => setDraft({ ...draft, arabicFont: e.target.value })}
          className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
        >
          {ARABIC_FONTS.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>

        <p dir="rtl" className="py-5 text-center text-2xl" style={{ fontFamily: font.css }}>
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              save(draft);
              onClose();
            }}
            className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function languageName(code: string) {
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "language" });
    return dn.of(code) ?? code;
  } catch {
    return code;
  }
}
