export type Surah = {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
};

export type Ayah = {
  number: number;
  numberInSurah: number;
  text: string;
};

export type SurahEdition = Surah & { ayahs: Ayah[] };

export type Edition = {
  identifier: string;
  language: string;
  name: string;
  englishName: string;
  format: string;
  type: string;
};

const API = "https://api.alquran.cloud/v1";

export async function fetchSurahs(): Promise<Surah[]> {
  const res = await fetch(`${API}/surah`);
  if (!res.ok) throw new Error("Could not load surahs");
  const json = await res.json();
  return json.data as Surah[];
}

export async function fetchSurahEditions(
  surah: number,
  editions: string[],
): Promise<SurahEdition[]> {
  const unique = Array.from(new Set(editions));
  const res = await fetch(`${API}/surah/${surah}/editions/${unique.join(",")}`);
  if (!res.ok) throw new Error("Could not load surah");
  const json = await res.json();
  return json.data as SurahEdition[];
}

export async function fetchTranslationEditions(): Promise<Edition[]> {
  const res = await fetch(`${API}/edition?format=text&type=translation`);
  if (!res.ok) throw new Error("Could not load translations");
  const json = await res.json();
  return json.data as Edition[];
}

export const RECITERS = [
  { id: "Alafasy_128kbps", name: "Mishary Alafasy" },
  { id: "Abdul_Basit_Murattal_192kbps", name: "Abdul Basit (Murattal)" },
  { id: "Husary_128kbps", name: "Mahmoud Khalil Al-Husary" },
  { id: "Minshawy_Murattal_128kbps", name: "Al-Minshawy (Murattal)" },
  { id: "Abdurrahmaan_As-Sudais_192kbps", name: "Abdurrahman As-Sudais" },
  { id: "Saood_ash-Shuraym_128kbps", name: "Saud Ash-Shuraim" },
  { id: "Ghamadi_40kbps", name: "Saad Al-Ghamdi" },
] as const;

export const ARABIC_FONTS = [
  { id: "naskh", name: "Noto Naskh Arabic (default)", css: '"Noto Naskh Arabic", serif' },
  { id: "amiri", name: "Amiri", css: '"Amiri", serif' },
  { id: "scheherazade", name: "Scheherazade New", css: '"Scheherazade New", serif' },
  { id: "lateef", name: "Lateef", css: '"Lateef", serif' },
  { id: "kufi", name: "Noto Kufi Arabic", css: '"Noto Kufi Arabic", sans-serif' },
] as const;

const pad = (n: number) => String(n).padStart(3, "0");

export function ayahAudioUrl(reciter: string, surah: number, ayah: number) {
  return `https://everyayah.com/data/${reciter}/${pad(surah)}${pad(ayah)}.mp3`;
}
