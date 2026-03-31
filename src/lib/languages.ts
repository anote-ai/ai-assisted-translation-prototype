export interface Language {
  code: string;
  name: string;
  nativeName: string;
  speechCode: string; // BCP 47 language tag for Web Speech API
  rtl?: boolean;
}

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", nativeName: "English", speechCode: "en-US" },
  { code: "es", name: "Spanish", nativeName: "Español", speechCode: "es-ES" },
  { code: "ar", name: "Arabic", nativeName: "العربية", speechCode: "ar-SA", rtl: true },
  { code: "fr", name: "French", nativeName: "Français", speechCode: "fr-FR" },
  { code: "pt", name: "Portuguese", nativeName: "Português", speechCode: "pt-BR" },
  { code: "ru", name: "Russian", nativeName: "Русский", speechCode: "ru-RU" },
  { code: "zh", name: "Chinese (Simplified)", nativeName: "中文", speechCode: "zh-CN" },
  { code: "de", name: "German", nativeName: "Deutsch", speechCode: "de-DE" },
  { code: "ja", name: "Japanese", nativeName: "日本語", speechCode: "ja-JP" },
  { code: "ko", name: "Korean", nativeName: "한국어", speechCode: "ko-KR" },
  { code: "it", name: "Italian", nativeName: "Italiano", speechCode: "it-IT" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", speechCode: "nl-NL" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", speechCode: "hi-IN" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", speechCode: "tr-TR" },
  { code: "pl", name: "Polish", nativeName: "Polski", speechCode: "pl-PL" },
  { code: "sv", name: "Swedish", nativeName: "Svenska", speechCode: "sv-SE" },
  { code: "da", name: "Danish", nativeName: "Dansk", speechCode: "da-DK" },
  { code: "fi", name: "Finnish", nativeName: "Suomi", speechCode: "fi-FI" },
  { code: "nb", name: "Norwegian", nativeName: "Norsk", speechCode: "nb-NO" },
  { code: "cs", name: "Czech", nativeName: "Čeština", speechCode: "cs-CZ" },
  { code: "ro", name: "Romanian", nativeName: "Română", speechCode: "ro-RO" },
  { code: "hu", name: "Hungarian", nativeName: "Magyar", speechCode: "hu-HU" },
  { code: "el", name: "Greek", nativeName: "Ελληνικά", speechCode: "el-GR" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", speechCode: "uk-UA" },
  { code: "he", name: "Hebrew", nativeName: "עברית", speechCode: "he-IL", rtl: true },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", speechCode: "id-ID" },
  { code: "ms", name: "Malay", nativeName: "Bahasa Melayu", speechCode: "ms-MY" },
  { code: "th", name: "Thai", nativeName: "ภาษาไทย", speechCode: "th-TH" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", speechCode: "vi-VN" },
  { code: "fa", name: "Persian", nativeName: "فارسی", speechCode: "fa-IR", rtl: true },
  { code: "ur", name: "Urdu", nativeName: "اردو", speechCode: "ur-PK", rtl: true },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", speechCode: "bn-BD" },
  { code: "sw", name: "Swahili", nativeName: "Kiswahili", speechCode: "sw-KE" },
  { code: "tl", name: "Filipino", nativeName: "Filipino", speechCode: "tl-PH" },
  { code: "uk", name: "Ukrainian", nativeName: "Українська", speechCode: "uk-UA" },
  { code: "ca", name: "Catalan", nativeName: "Català", speechCode: "ca-ES" },
  { code: "hr", name: "Croatian", nativeName: "Hrvatski", speechCode: "hr-HR" },
  { code: "sk", name: "Slovak", nativeName: "Slovenčina", speechCode: "sk-SK" },
  { code: "bg", name: "Bulgarian", nativeName: "Български", speechCode: "bg-BG" },
  { code: "sr", name: "Serbian", nativeName: "Српски", speechCode: "sr-RS" },
];

// Deduplicate by code
const seen = new Set<string>();
export const UNIQUE_LANGUAGES = LANGUAGES.filter((lang) => {
  if (seen.has(lang.code)) return false;
  seen.add(lang.code);
  return true;
});

export const CORE_LANGUAGES = ["en", "es", "ar", "fr", "pt", "ru", "zh"];

export function getLanguageByCode(code: string): Language | undefined {
  return UNIQUE_LANGUAGES.find((l) => l.code === code);
}
