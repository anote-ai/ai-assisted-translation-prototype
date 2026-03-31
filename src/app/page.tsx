"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { UNIQUE_LANGUAGES, CORE_LANGUAGES, Language } from "@/lib/languages";

// Web Speech API types
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

// Speed options for translation playback
const SPEED_OPTIONS = [
  { label: "Slow", rate: 0.7 },
  { label: "Normal", rate: 1.0 },
  { label: "Fast", rate: 1.3 },
];

// Sort languages: core first, then alphabetical
const SORTED_LANGUAGES = [
  ...UNIQUE_LANGUAGES.filter((l) => CORE_LANGUAGES.includes(l.code)),
  ...UNIQUE_LANGUAGES.filter((l) => !CORE_LANGUAGES.includes(l.code)).sort((a, b) =>
    a.name.localeCompare(b.name)
  ),
];

function MicIcon({ active }: { active: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`w-7 h-7 ${active ? "recording-pulse" : ""}`}
    >
      <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Z" />
      <path d="M19 10a1 1 0 0 0-2 0 5 5 0 0 1-10 0 1 1 0 0 0-2 0 7 7 0 0 0 6 6.93V19H9a1 1 0 0 0 0 2h6a1 1 0 0 0 0-2h-2v-2.07A7 7 0 0 0 19 10Z" />
    </svg>
  );
}

function SpeakerIcon({ active }: { active: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`w-5 h-5 ${active ? "recording-pulse" : ""}`}
    >
      <path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.508c-1.141 0-2.318.664-2.66 1.905A9.76 9.76 0 0 0 1.5 12c0 .898.121 1.768.35 2.595.341 1.24 1.518 1.905 2.659 1.905h1.93l4.5 4.5c.945.945 2.561.276 2.561-1.06V4.06ZM18.584 5.106a.75.75 0 0 1 1.06 0c3.808 3.807 3.808 9.98 0 13.788a.75.75 0 0 1-1.06-1.06 8.25 8.25 0 0 0 0-11.668.75.75 0 0 1 0-1.06Z" />
      <path d="M15.932 7.757a.75.75 0 0 1 1.061 0 6 6 0 0 1 0 8.486.75.75 0 0 1-1.06-1.061 4.5 4.5 0 0 0 0-6.364.75.75 0 0 1 0-1.06Z" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-7 h-7"
    >
      <path
        fillRule="evenodd"
        d="M4.5 7.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3v-9Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      className="w-4 h-4"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 0 1 1.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 0 0-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 0 1-1.125-1.125v-9.25m12 6.625v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H9.75"
      />
    </svg>
  );
}

function LanguageSelector({
  label,
  value,
  onChange,
  exclude,
}: {
  label: string;
  value: Language;
  onChange: (lang: Language) => void;
  exclude?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
        {label}
      </label>
      <select
        value={value.code}
        onChange={(e) => {
          const lang = SORTED_LANGUAGES.find((l) => l.code === e.target.value);
          if (lang) onChange(lang);
        }}
        className="bg-[#0f2040] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 cursor-pointer min-w-[160px]"
      >
        {SORTED_LANGUAGES.filter((l) => l.code !== exclude).map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.nativeName} — {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function Home() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [interimTranscript, setInterimTranscript] = useState("");
  const [translation, setTranslation] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [sourceLang, setSourceLang] = useState<Language>(
    SORTED_LANGUAGES.find((l) => l.code === "en")!
  );
  const [targetLang, setTargetLang] = useState<Language>(
    SORTED_LANGUAGES.find((l) => l.code === "es")!
  );
  const [speed, setSpeed] = useState(SPEED_OPTIONS[1]);
  const [error, setError] = useState<string | null>(null);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [copied, setCopied] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const translateTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastTranslatedRef = useRef("");
  const translationRef = useRef("");
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const translationEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const supported =
        "SpeechRecognition" in window || "webkitSpeechRecognition" in window;
      setSpeechSupported(supported);
    }
  }, []);

  // Auto-scroll transcripts
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [transcript, interimTranscript]);

  useEffect(() => {
    translationEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [translation]);

  const translateText = useCallback(
    async (text: string) => {
      if (!text.trim() || text === lastTranslatedRef.current) return;
      lastTranslatedRef.current = text;
      setIsTranslating(true);
      translationRef.current = "";

      try {
        const response = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text,
            targetLanguage: targetLang.name,
            sourceLanguage: sourceLang.name,
          }),
        });

        if (!response.ok) throw new Error("Translation request failed");
        if (!response.body) throw new Error("No response body");

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (data === "[DONE]") break;
            if (!data) continue;

            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                translationRef.current += parsed.text;
                setTranslation(translationRef.current);
              }
            } catch {
              // ignore parse errors
            }
          }
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Translation failed"
        );
      } finally {
        setIsTranslating(false);
      }
    },
    [targetLang, sourceLang]
  );

  const startListening = useCallback(() => {
    if (!speechSupported) return;
    setError(null);
    setTranscript("");
    setInterimTranscript("");
    setTranslation("");
    translationRef.current = "";
    lastTranslatedRef.current = "";

    const SpeechRecognitionClass =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognitionClass();

    recognition.lang = sourceLang.speechCode;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      setSessionStarted(true);
    };

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript + " ";
        } else {
          interim += result[0].transcript;
        }
      }

      if (final) {
        setTranscript((prev) => {
          const updated = prev + final;
          // Debounce translation: wait 600ms after last final result
          if (translateTimeoutRef.current) {
            clearTimeout(translateTimeoutRef.current);
          }
          translateTimeoutRef.current = setTimeout(() => {
            translateText(updated.trim());
          }, 600);
          return updated;
        });
        setInterimTranscript("");
      } else {
        setInterimTranscript(interim);
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "no-speech") return; // ignore silence
      if (event.error === "aborted") return;
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [speechSupported, sourceLang, translateText]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
    if (translateTimeoutRef.current) {
      clearTimeout(translateTimeoutRef.current);
    }
    // Translate whatever is in the transcript on stop
    setTranscript((current) => {
      const fullText = current + interimTranscript;
      if (fullText.trim()) {
        translateText(fullText.trim());
      }
      return fullText;
    });
    setInterimTranscript("");
  }, [interimTranscript, translateText]);

  const speakTranslation = useCallback(() => {
    if (!translation || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();

    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(translation);
    utterance.lang = targetLang.speechCode;
    utterance.rate = speed.rate;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [translation, targetLang, speed, isSpeaking]);

  const swapLanguages = useCallback(() => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setTranscript("");
    setInterimTranscript("");
    setTranslation("");
    lastTranslatedRef.current = "";
  }, [sourceLang, targetLang]);

  const copyTranslation = useCallback(() => {
    if (!translation) return;
    navigator.clipboard.writeText(translation).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [translation]);

  const clearSession = useCallback(() => {
    stopListening();
    window.speechSynthesis?.cancel();
    setTranscript("");
    setInterimTranscript("");
    setTranslation("");
    setIsTranslating(false);
    setIsSpeaking(false);
    lastTranslatedRef.current = "";
    translationRef.current = "";
    setSessionStarted(false);
    setError(null);
  }, [stopListening]);

  // Translate on target language change if we have a transcript
  useEffect(() => {
    if (transcript.trim() && !isListening) {
      lastTranslatedRef.current = "";
      translateText(transcript.trim());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetLang]);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0a1628]/95 backdrop-blur sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">
              A
            </div>
            <div>
              <div className="font-bold text-white text-sm leading-tight">
                Anote AI Translation
              </div>
              <div className="text-xs text-slate-400 leading-tight">
                IDEC 2026 · Buenos Aires
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Privacy badge */}
            <div className="hidden sm:flex items-center gap-1.5 bg-green-900/40 border border-green-700/50 rounded-full px-3 py-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
              <span className="text-xs text-green-400 font-medium">
                No Data Stored · Real-Time Only
              </span>
            </div>

            {sessionStarted && (
              <button
                onClick={clearSession}
                className="text-xs text-slate-400 hover:text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Language controls bar */}
      <div className="border-b border-slate-800 bg-[#0d1e35]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-wrap items-end gap-3">
            <LanguageSelector
              label="Input Language"
              value={sourceLang}
              onChange={(l) => {
                setSourceLang(l);
                if (isListening) {
                  stopListening();
                }
              }}
              exclude={targetLang.code}
            />

            {/* Swap button */}
            <button
              onClick={swapLanguages}
              disabled={isListening}
              title="Swap languages"
              className="mb-0.5 p-2 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-slate-300 hover:text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5"
                />
              </svg>
            </button>

            <LanguageSelector
              label="Output Language"
              value={targetLang}
              onChange={setTargetLang}
              exclude={sourceLang.code}
            />

            {/* Speed selector */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Playback Speed
              </label>
              <div className="flex gap-1">
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    onClick={() => setSpeed(opt)}
                    className={`px-3 py-2 text-xs rounded-lg border transition-colors font-medium ${
                      speed.label === opt.label
                        ? "bg-blue-600 border-blue-500 text-white"
                        : "bg-[#0f2040] border-slate-700 text-slate-300 hover:border-slate-500"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Language count indicator */}
            <div className="ml-auto mb-0.5 text-xs text-slate-500 self-end hidden md:block">
              {UNIQUE_LANGUAGES.length}+ languages supported
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        {/* Error banner */}
        {error && (
          <div className="mb-4 p-3 bg-red-900/40 border border-red-700/50 rounded-lg text-sm text-red-300 flex items-start gap-2">
            <svg
              className="w-4 h-4 mt-0.5 flex-shrink-0"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM8.28 7.22a.75.75 0 0 0-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 1 0 1.06 1.06L10 11.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L11.06 10l1.72-1.72a.75.75 0 0 0-1.06-1.06L10 8.94 8.28 7.22z"
                clipRule="evenodd"
              />
            </svg>
            <span>{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-400 hover:text-red-200"
            >
              ✕
            </button>
          </div>
        )}

        {/* Browser support warning */}
        {!speechSupported && (
          <div className="mb-4 p-3 bg-yellow-900/40 border border-yellow-700/50 rounded-lg text-sm text-yellow-300">
            <strong>Speech recognition not supported</strong> — Your browser
            doesn&apos;t support the Web Speech API. Try Chrome or Edge for full
            functionality. You can still use the translation input below.
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Left panel: Input / Transcript */}
          <div className="flex flex-col gap-4">
            <div className="bg-[#0d1e35] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      isListening ? "bg-red-400 recording-pulse" : "bg-slate-600"
                    }`}
                  />
                  <span className="text-sm font-semibold text-slate-200">
                    {sourceLang.nativeName}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({sourceLang.name})
                  </span>
                </div>
                {isListening && (
                  <span className="text-xs text-red-400 font-medium animate-pulse">
                    ● LIVE
                  </span>
                )}
              </div>

              {/* Transcript area */}
              <div
                className="flex-1 p-4 min-h-[220px] max-h-[340px] overflow-y-auto"
                dir={sourceLang.rtl ? "rtl" : "ltr"}
              >
                {transcript || interimTranscript ? (
                  <p className="text-slate-200 leading-relaxed text-base">
                    {transcript}
                    {interimTranscript && (
                      <span className="text-slate-500 italic">
                        {interimTranscript}
                      </span>
                    )}
                  </p>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
                    <div className="text-4xl opacity-20">🎙️</div>
                    <p className="text-slate-500 text-sm">
                      {speechSupported
                        ? "Press the microphone button to start speaking"
                        : "Type or paste text below to translate"}
                    </p>
                  </div>
                )}
                <div ref={transcriptEndRef} />
              </div>

              {/* Manual text input fallback */}
              <div className="border-t border-slate-800 p-3">
                <textarea
                  placeholder="Or type / paste text here to translate…"
                  className="w-full bg-[#0a1628] border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500 resize-none"
                  rows={3}
                  value={transcript}
                  onChange={(e) => {
                    setTranscript(e.target.value);
                    if (translateTimeoutRef.current) {
                      clearTimeout(translateTimeoutRef.current);
                    }
                    translateTimeoutRef.current = setTimeout(() => {
                      if (e.target.value.trim()) {
                        lastTranslatedRef.current = "";
                        translateText(e.target.value.trim());
                      }
                    }, 800);
                  }}
                />
              </div>
            </div>

            {/* Mic control */}
            <div className="flex items-center justify-center gap-4">
              {speechSupported && (
                <button
                  onClick={isListening ? stopListening : startListening}
                  className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold text-sm transition-all shadow-lg ${
                    isListening
                      ? "bg-red-600 hover:bg-red-700 text-white shadow-red-900/40"
                      : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-900/40"
                  }`}
                >
                  {isListening ? (
                    <>
                      <StopIcon />
                      Stop Listening
                    </>
                  ) : (
                    <>
                      <MicIcon active={false} />
                      Start Listening
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Right panel: Translation output */}
          <div className="flex flex-col gap-4">
            <div className="bg-[#0d1e35] border border-slate-800 rounded-xl overflow-hidden flex flex-col">
              {/* Panel header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      isTranslating ? "bg-blue-400 recording-pulse" : "bg-slate-600"
                    }`}
                  />
                  <span className="text-sm font-semibold text-slate-200">
                    {targetLang.nativeName}
                  </span>
                  <span className="text-xs text-slate-500">
                    ({targetLang.name})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {isTranslating && (
                    <span className="text-xs text-blue-400 font-medium">
                      Translating…
                    </span>
                  )}
                  {translation && (
                    <button
                      onClick={copyTranslation}
                      title="Copy translation"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700 transition-colors"
                    >
                      {copied ? (
                        <span className="text-xs text-green-400">Copied!</span>
                      ) : (
                        <CopyIcon />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Translation area */}
              <div
                className="flex-1 p-4 min-h-[220px] max-h-[340px] overflow-y-auto"
                dir={targetLang.rtl ? "rtl" : "ltr"}
              >
                {translation ? (
                  <p className="text-slate-100 leading-relaxed text-base">
                    {translation}
                    {isTranslating && (
                      <span className="inline-block w-0.5 h-4 bg-blue-400 animate-pulse ml-0.5 align-middle" />
                    )}
                  </p>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center gap-3 py-8">
                    <div className="text-4xl opacity-20">🌐</div>
                    <p className="text-slate-500 text-sm">
                      Translation will appear here in real-time
                    </p>
                  </div>
                )}
                <div ref={translationEndRef} />
              </div>

              {/* Audio controls */}
              <div className="border-t border-slate-800 p-3 flex items-center gap-3">
                <button
                  onClick={speakTranslation}
                  disabled={!translation}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                    isSpeaking
                      ? "bg-blue-600 text-white"
                      : "bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700"
                  }`}
                >
                  <SpeakerIcon active={isSpeaking} />
                  {isSpeaking ? "Stop Audio" : "Play Audio"}
                </button>
                <span className="text-xs text-slate-500">
                  Speed: {speed.label} ({speed.rate}×)
                </span>
              </div>
            </div>

            {/* Stats / info row */}
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  value: `${UNIQUE_LANGUAGES.length}+`,
                  label: "Languages",
                  color: "text-blue-400",
                },
                {
                  value: "1,000+",
                  label: "Concurrent Users",
                  color: "text-green-400",
                },
                {
                  value: "0 bytes",
                  label: "Data Stored",
                  color: "text-purple-400",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-[#0d1e35] border border-slate-800 rounded-xl p-3 text-center"
                >
                  <div className={`text-lg font-bold ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Demo session info */}
        <div className="mt-6 p-4 bg-[#0d1e35] border border-slate-800 rounded-xl">
          <div className="flex flex-wrap gap-x-8 gap-y-2 text-xs text-slate-400">
            <div>
              <span className="text-slate-300 font-medium">Pipeline:</span>{" "}
              Web Speech API → Claude AI Translation → Speech Synthesis
            </div>
            <div>
              <span className="text-slate-300 font-medium">Model:</span>{" "}
              claude-haiku-4-5 (low-latency)
            </div>
            <div>
              <span className="text-slate-300 font-medium">Privacy:</span>{" "}
              Ephemeral processing — no storage, no logging
            </div>
            <div>
              <span className="text-slate-300 font-medium">Core languages:</span>{" "}
              EN · ES · AR · FR · PT · RU · ZH + 30 more
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-4 mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-xs text-slate-600">
          Anote, Inc. · 110 West 86th Street, New York, NY ·{" "}
          <a
            href="mailto:nvidra@anote.ai"
            className="hover:text-slate-400 transition-colors"
          >
            nvidra@anote.ai
          </a>{" "}
          · Response to DEA Sources Sought Notice 15DDHQ26N00000011
        </div>
      </footer>
    </div>
  );
}
