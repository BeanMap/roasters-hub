import { foldText } from "@/lib/catalog";

export interface Country {
  code: string;
  en: string;
  pl: string;
  de: string;
}

export const COUNTRIES: Country[] = [
  { code: "AF", en: "Afghanistan", pl: "Afganistan", de: "Afghanistan" },
  { code: "AL", en: "Albania", pl: "Albania", de: "Albanien" },
  { code: "DZ", en: "Algeria", pl: "Algieria", de: "Algerien" },
  { code: "AR", en: "Argentina", pl: "Argentyna", de: "Argentinien" },
  { code: "AM", en: "Armenia", pl: "Armenia", de: "Armenien" },
  { code: "AU", en: "Australia", pl: "Australia", de: "Australien" },
  { code: "AT", en: "Austria", pl: "Austria", de: "Österreich" },
  { code: "BE", en: "Belgium", pl: "Belgia", de: "Belgien" },
  { code: "BO", en: "Bolivia", pl: "Boliwia", de: "Bolivien" },
  { code: "BA", en: "Bosnia and Herzegovina", pl: "Bośnia i Hercegowina", de: "Bosnien und Herzegowina" },
  { code: "BR", en: "Brazil", pl: "Brazylia", de: "Brasilien" },
  { code: "BG", en: "Bulgaria", pl: "Bułgaria", de: "Bulgarien" },
  { code: "CA", en: "Canada", pl: "Kanada", de: "Kanada" },
  { code: "CL", en: "Chile", pl: "Chile", de: "Chile" },
  { code: "CN", en: "China", pl: "Chiny", de: "China" },
  { code: "CO", en: "Colombia", pl: "Kolumbia", de: "Kolumbien" },
  { code: "CR", en: "Costa Rica", pl: "Kostaryka", de: "Costa Rica" },
  { code: "HR", en: "Croatia", pl: "Chorwacja", de: "Kroatien" },
  { code: "CZ", en: "Czech Republic", pl: "Czechy", de: "Tschechien" },
  { code: "DK", en: "Denmark", pl: "Dania", de: "Dänemark" },
  { code: "EC", en: "Ecuador", pl: "Ekwador", de: "Ecuador" },
  { code: "EG", en: "Egypt", pl: "Egipt", de: "Ägypten" },
  { code: "SV", en: "El Salvador", pl: "Salwador", de: "El Salvador" },
  { code: "EE", en: "Estonia", pl: "Estonia", de: "Estland" },
  { code: "ET", en: "Ethiopia", pl: "Etiopia", de: "Äthiopien" },
  { code: "FI", en: "Finland", pl: "Finlandia", de: "Finnland" },
  { code: "FR", en: "France", pl: "Francja", de: "Frankreich" },
  { code: "GE", en: "Georgia", pl: "Gruzja", de: "Georgien" },
  { code: "DE", en: "Germany", pl: "Niemcy", de: "Deutschland" },
  { code: "GR", en: "Greece", pl: "Grecja", de: "Griechenland" },
  { code: "GT", en: "Guatemala", pl: "Gwatemala", de: "Guatemala" },
  { code: "HN", en: "Honduras", pl: "Honduras", de: "Honduras" },
  { code: "HK", en: "Hong Kong", pl: "Hongkong", de: "Hongkong" },
  { code: "HU", en: "Hungary", pl: "Węgry", de: "Ungarn" },
  { code: "IS", en: "Iceland", pl: "Islandia", de: "Island" },
  { code: "IN", en: "India", pl: "Indie", de: "Indien" },
  { code: "ID", en: "Indonesia", pl: "Indonezja", de: "Indonesien" },
  { code: "IR", en: "Iran", pl: "Iran", de: "Iran" },
  { code: "IE", en: "Ireland", pl: "Irlandia", de: "Irland" },
  { code: "IL", en: "Israel", pl: "Izrael", de: "Israel" },
  { code: "IT", en: "Italy", pl: "Włochy", de: "Italien" },
  { code: "JP", en: "Japan", pl: "Japonia", de: "Japan" },
  { code: "KE", en: "Kenya", pl: "Kenia", de: "Kenia" },
  { code: "LV", en: "Latvia", pl: "Łotwa", de: "Lettland" },
  { code: "LT", en: "Lithuania", pl: "Litwa", de: "Litauen" },
  { code: "LU", en: "Luxembourg", pl: "Luksemburg", de: "Luxemburg" },
  { code: "MY", en: "Malaysia", pl: "Malezja", de: "Malaysia" },
  { code: "MX", en: "Mexico", pl: "Meksyk", de: "Mexiko" },
  { code: "NL", en: "Netherlands", pl: "Holandia", de: "Niederlande" },
  { code: "NZ", en: "New Zealand", pl: "Nowa Zelandia", de: "Neuseeland" },
  { code: "NI", en: "Nicaragua", pl: "Nikaragua", de: "Nicaragua" },
  { code: "NG", en: "Nigeria", pl: "Nigeria", de: "Nigeria" },
  { code: "NO", en: "Norway", pl: "Norwegia", de: "Norwegen" },
  { code: "PA", en: "Panama", pl: "Panama", de: "Panama" },
  { code: "PY", en: "Paraguay", pl: "Paragwaj", de: "Paraguay" },
  { code: "PE", en: "Peru", pl: "Peru", de: "Peru" },
  { code: "PH", en: "Philippines", pl: "Filipiny", de: "Philippinen" },
  { code: "PL", en: "Poland", pl: "Polska", de: "Polen" },
  { code: "PT", en: "Portugal", pl: "Portugalia", de: "Portugal" },
  { code: "RO", en: "Romania", pl: "Rumunia", de: "Rumänien" },
  { code: "RU", en: "Russia", pl: "Rosja", de: "Russland" },
  { code: "RW", en: "Rwanda", pl: "Rwanda", de: "Ruanda" },
  { code: "SA", en: "Saudi Arabia", pl: "Arabia Saudyjska", de: "Saudi-Arabien" },
  { code: "RS", en: "Serbia", pl: "Serbia", de: "Serbien" },
  { code: "SG", en: "Singapore", pl: "Singapur", de: "Singapur" },
  { code: "SK", en: "Slovakia", pl: "Słowacja", de: "Slowakei" },
  { code: "SI", en: "Slovenia", pl: "Słowenia", de: "Slowenien" },
  { code: "ZA", en: "South Africa", pl: "RPA", de: "Südafrika" },
  { code: "KR", en: "South Korea", pl: "Korea Południowa", de: "Südkorea" },
  { code: "ES", en: "Spain", pl: "Hiszpania", de: "Spanien" },
  { code: "SE", en: "Sweden", pl: "Szwecja", de: "Schweden" },
  { code: "CH", en: "Switzerland", pl: "Szwajcaria", de: "Schweiz" },
  { code: "TW", en: "Taiwan", pl: "Tajwan", de: "Taiwan" },
  { code: "TZ", en: "Tanzania", pl: "Tanzania", de: "Tansania" },
  { code: "TH", en: "Thailand", pl: "Tajlandia", de: "Thailand" },
  { code: "TR", en: "Turkey", pl: "Turcja", de: "Türkei" },
  { code: "UG", en: "Uganda", pl: "Uganda", de: "Uganda" },
  { code: "UA", en: "Ukraine", pl: "Ukraina", de: "Ukraine" },
  { code: "AE", en: "United Arab Emirates", pl: "ZEA", de: "VAE" },
  { code: "GB", en: "United Kingdom", pl: "Wielka Brytania", de: "Vereinigtes Königreich" },
  { code: "US", en: "United States", pl: "Stany Zjednoczone", de: "Vereinigte Staaten" },
  { code: "UY", en: "Uruguay", pl: "Urugwaj", de: "Uruguay" },
  { code: "VN", en: "Vietnam", pl: "Wietnam", de: "Vietnam" },
  { code: "YE", en: "Yemen", pl: "Jemen", de: "Jemen" },
];

export function getCountryName(code: string, locale: string): string {
  const c = COUNTRIES.find((x) => x.code === code);
  if (!c) return code;
  if (locale === "pl") return c.pl;
  if (locale === "de") return c.de;
  return c.en;
}

/** Localized country name; falls back to the stored one when the code is unknown. */
export function countryLabel(code: string | null | undefined, locale: string, fallback = ""): string {
  const name = getCountryName((code ?? "").toUpperCase(), locale);
  return name && name !== (code ?? "").toUpperCase() ? name : fallback || name;
}

/** Coffee origins are stored under their English country name ("Ethiopia"). */
export function originLabel(origin: string, locale: string): string {
  const c = COUNTRIES.find((x) => x.en === origin);
  return c ? getCountryName(c.code, locale) : origin;
}

export function searchCountries(query: string, _locale: string): Country[] {
  const q = foldText(query);
  if (!q) return COUNTRIES.slice(0, 10);
  return COUNTRIES.filter(
    (c) =>
      foldText(c.en).includes(q) ||
      foldText(c.pl).includes(q) ||
      foldText(c.de).includes(q) ||
      c.code.toLowerCase() === q,
  ).slice(0, 15);
}
