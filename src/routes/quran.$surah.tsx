import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Bookmark, Pencil, Play, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { SketchOverlay } from "@/components/SketchOverlay";
import { ARABIC_FONTS, ayahAudioUrl, fetchSurahEditions } from "@/lib/quran";
import { setLastRead, useBookmarks, useSettings } from "@/lib/settings";

export const Route = createFileRoute("/quran/$surah")({
  head: ({ params }) => ({
    meta: [
      { title: `Surah ${params.surah} — Iqra Quran Reader` },
      {
        name: "description",
        content:
          "Read this surah in Arabic with English or another translation, listen to recitation ayah by ayah, and switch to Quran page view.",
      },
      { property: "og:title", content: `Surah ${params.surah} — Iqra Quran Reader` },
      {
        property: "og:description",
        content: "Read, listen to and annotate this surah of the Holy Qur'an.",
      },
    ],
  }),
  component: SurahView,
});

type Translation = "none" | "transliteration" | "english" | "secondary";

function SurahView() {
  const { surah } = Route.useParams();
  const navigate = useNavigate();
  const number = Number(surah);
  const { settings } = useSettings();
  const bookmarks = useBookmarks();

  const [view, setView] = useState<"normal" | "page">("normal");
  const [translation, setTranslation] = useState<Translation>("none");
  const [sketching, setSketching] = useState(false);
  const [playing, setPlaying] = useState<number | null>(null);
  const [queueRunning, setQueueRunning] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const editionIds = Array.from(
    new Set(["quran-uthmani", "en.transliteration", "en.sahih", settings.secondaryEdition]),
  );

  useEffect(() => {
    if (number >= 1 && number <= 114) setLastRead(number);
  }, [number]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["surah", number, editionIds],
    queryFn: () => fetchSurahEditions(number, editionIds),
    enabled: number >= 1 && number <= 114,
  });

  const arabic = data?.[0];
  const transliteration = data?.[1];
  const english = data?.[2];
  const secondaryIndex = editionIds.indexOf(settings.secondaryEdition);
  const secondary = (secondaryIndex >= 0 ? data?.[secondaryIndex] : undefined) ?? english;

  const font = ARABIC_FONTS.find((f) => f.id === settings.arabicFont) ?? ARABIC_FONTS[0];

  const stop = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(null);
    setQueueRunning(false);
  };

  const playFrom = (startAyah: number, continuous: boolean) => {
    if (!arabic) return;
    audioRef.current?.pause();
    setQueueRunning(continuous);

    const play = (ayah: number) => {
      if (ayah > arabic.numberOfAyahs) {
        stop();
        return;
      }
      const audio = new Audio(ayahAudioUrl(settings.reciter, number, ayah));
      audioRef.current = audio;
      setPlaying(ayah);
      audio.onended = () => {
        if (continuous) play(ayah + 1);
        else stop();
      };
      audio.onerror = () => stop();
      void audio.play().catch(() => stop());
    };

    play(startAyah);
  };

  useEffect(() => stop, [number]);

  if (number < 1 || number > 114) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">That surah doesn&apos;t exist.</p>
        <Link to="/quran" className="mt-4 inline-block text-sm font-semibold underline">
          Back to all surahs
        </Link>
      </div>
    );
  }

  const translated =
    translation === "transliteration"
      ? transliteration
      : translation === "english"
        ? english
        : translation === "secondary"
          ? secondary
          : null;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-5">
      <Link
        to="/quran"
        className="inline-flex items-center gap-2 text-sm font-medium text-verse-translation"
      >
        <ArrowLeft className="h-4 w-4" /> Back to all surahs
      </Link>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{arabic?.englishName ?? "Loading…"}</h1>
          <p className="mt-1 text-sm text-verse-translation">
            {arabic?.englishNameTranslation ?? ""}
          </p>
          <p className="text-xs text-muted-foreground">
            {arabic ? `${arabic.revelationType} • ${arabic.numberOfAyahs} verses` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-arabic text-xl text-gold" style={{ fontFamily: font.css }}>
            {arabic?.name}
          </span>
          <button
            onClick={() => bookmarks.toggle(number)}
            aria-label="Toggle bookmark"
            className={`rounded-full p-2 ${
              bookmarks.has(number) ? "bg-primary text-primary-foreground" : "bg-secondary"
            }`}
          >
            <Bookmark className="h-4 w-4" />
          </button>
          <Link to="/quran" aria-label="Close surah" className="rounded-full bg-secondary p-2">
            <X className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <button
        onClick={() => (queueRunning ? stop() : playFrom(1, true))}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
      >
        {queueRunning ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        {queueRunning ? "Stop Recitation" : "Play Entire Surah"}
      </button>

      <section className="mt-4 rounded-2xl border border-border bg-card p-4">
        <p className="text-[11px] font-semibold tracking-widest text-muted-foreground">
          VIEW MODE:
        </p>
        <div className="mt-2 flex gap-2">
          <Pill active={view === "normal"} onClick={() => setView("normal")}>
            Normal View
          </Pill>
          <Pill active={view === "page"} onClick={() => setView("page")}>
            Quran Page View
          </Pill>
        </div>

        {view === "normal" && (
          <>
            <p className="mt-4 text-[11px] font-semibold tracking-widest text-muted-foreground">
              TRANSLATION:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Pill active={translation === "none"} onClick={() => setTranslation("none")}>
                None
              </Pill>
              <Pill
                active={translation === "transliteration"}
                onClick={() => setTranslation("transliteration")}
              >
                Transliteration
              </Pill>
              <Pill active={translation === "english"} onClick={() => setTranslation("english")}>
                English
              </Pill>
              <Pill
                active={translation === "secondary"}
                onClick={() => setTranslation("secondary")}
              >
                {settings.secondaryLabel}
              </Pill>
            </div>
          </>
        )}

        <p className="mt-4 text-[11px] font-semibold tracking-widest text-muted-foreground">
          SKETCH TOOL:
        </p>
        <div className="mt-2">
          <Pill active={sketching} onClick={() => setSketching(true)}>
            <span className="inline-flex items-center gap-1.5">
              <Pencil className="h-3.5 w-3.5" /> {sketching ? "Sketching..." : "Sketch"}
            </span>
          </Pill>
        </div>
      </section>

      {isLoading && <p className="mt-6 text-sm text-muted-foreground">Loading verses…</p>}
      {isError && (
        <p className="mt-6 text-sm text-destructive">
          Couldn&apos;t load this surah. Please refresh and try again.
        </p>
      )}

      {arabic && view === "normal" && (
        <div className="mt-4 space-y-3">
          {arabic.ayahs.map((ayah) => (
            <article
              key={ayah.numberInSurah}
              className={`rounded-2xl border bg-card p-4 ${
                playing === ayah.numberInSurah ? "border-gold" : "border-border"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                  {ayah.numberInSurah}
                </span>
                <p
                  dir="rtl"
                  className="text-right text-2xl leading-loose"
                  style={{ fontFamily: font.css }}
                >
                  {ayah.text}
                </p>
              </div>

              {translated && (
                <p
                  dir={
                    translation === "secondary" && isRtl(settings.secondaryEdition) ? "rtl" : "ltr"
                  }
                  className={`mt-3 border-t border-border pt-3 text-sm leading-relaxed text-verse-translation ${
                    translation === "transliteration" ? "italic" : ""
                  }`}
                >
                  {translated.ayahs[ayah.numberInSurah - 1]?.text}
                </p>
              )}

              <button
                onClick={() =>
                  playing === ayah.numberInSurah && !queueRunning
                    ? stop()
                    : playFrom(ayah.numberInSurah, false)
                }
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold"
              >
                {playing === ayah.numberInSurah ? (
                  <Square className="h-3 w-3" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
                Play Ayah
              </button>
            </article>
          ))}
        </div>
      )}

      {arabic && view === "page" && (
        <div className="mt-4 rounded-2xl border border-gold bg-page px-6 py-6">
          <p
            className="font-arabic text-center text-2xl text-page-foreground"
            style={{ fontFamily: font.css }}
          >
            {arabic.name}
          </p>
          <p className="mt-1 text-center text-sm text-page-foreground">
            {arabic.englishName} — {arabic.englishNameTranslation}
          </p>
          <p className="text-center text-xs text-muted-foreground">
            {arabic.revelationType} • {arabic.numberOfAyahs} Ayahs
          </p>
          <hr className="my-4 border-gold/40" />
          <p
            dir="rtl"
            className="text-justify text-2xl leading-[2.6] text-page-foreground"
            style={{ fontFamily: font.css }}
          >
            {arabic.ayahs.map((ayah) => (
              <span key={ayah.numberInSurah}>
                {ayah.text}{" "}
                <span className="mx-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-gold align-middle text-[10px] font-bold text-primary-foreground">
                  {ayah.numberInSurah}
                </span>{" "}
              </span>
            ))}
          </p>
          <hr className="my-4 border-gold/40" />
          <p className="text-center text-xs text-muted-foreground">Page End</p>
        </div>
      )}

      <div className="mt-5 flex justify-between">
        {number > 1 ? (
          <button
            onClick={() => navigate({ to: "/quran/$surah", params: { surah: String(number - 1) } })}
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold"
          >
            <ArrowLeft className="h-4 w-4" /> Previous Surah
          </button>
        ) : (
          <span />
        )}
        {number < 114 && (
          <button
            onClick={() => navigate({ to: "/quran/$surah", params: { surah: String(number + 1) } })}
            className="inline-flex items-center gap-2 rounded-full bg-secondary px-4 py-2 text-sm font-semibold"
          >
            Next Surah <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {sketching && <SketchOverlay onClose={() => setSketching(false)} />}
    </div>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
        active ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent"
      }`}
    >
      {children}
    </button>
  );
}

function isRtl(identifier: string) {
  return /^(ur|ar|fa|ps|he|ku|sd|ug)\./.test(identifier);
}
