"use client";

import { useRef, useState } from "react";
import type { UserNote } from "@/lib/types";

type Props = {
  notes: UserNote[];
  onAdd: (note: UserNote) => void;
  onContinue: () => void;
};

type Mode = "type" | "scan" | "voice";

export function NoteIntake({ notes, onAdd, onContinue }: Props) {
  const [mode, setMode] = useState<Mode>("type");
  const [text, setText] = useState("");
  const [scanPreview, setScanPreview] = useState<string | null>(null);
  const [scanName, setScanName] = useState<string | undefined>();
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrStatus, setOcrStatus] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const saveNote = (source: UserNote["source"], body: string, imageName?: string) => {
    const trimmed = body.trim();
    if (!trimmed) return;
    onAdd({
      id: `note-${Date.now()}`,
      source,
      text: trimmed,
      createdAt: new Date().toISOString(),
      imageName,
    });
    setText("");
    setScanPreview(null);
    setScanName(undefined);
    setOcrStatus(null);
  };

  const onPickImage = async (file: File | null) => {
    if (!file) return;
    setScanName(file.name);
    const url = URL.createObjectURL(file);
    setScanPreview(url);
    setOcrBusy(true);
    setOcrStatus("Reading your note…");
    try {
      const Tesseract = await import("tesseract.js");
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setOcrStatus(`Reading your note… ${Math.round(m.progress * 100)}%`);
          }
        },
      });
      const extracted = result.data.text.trim();
      if (extracted) {
        setText(extracted);
        setOcrStatus("Text extracted — edit anything that looks off, then save.");
      } else {
        setOcrStatus(
          "Couldn’t pull clear text. Keep the photo visible and type what you see.",
        );
      }
    } catch {
      setOcrStatus(
        "OCR isn’t available right now. Keep the photo open and type the note in.",
      );
    } finally {
      setOcrBusy(false);
    }
  };

  const toggleVoice = () => {
    setVoiceError(null);
    const SR =
      typeof window !== "undefined"
        ? (window as unknown as {
            SpeechRecognition?: new () => SpeechRecognitionLike;
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
          }).SpeechRecognition ||
          (window as unknown as {
            webkitSpeechRecognition?: new () => SpeechRecognitionLike;
          }).webkitSpeechRecognition
        : undefined;

    if (!SR) {
      setVoiceError(
        "Voice notes need Chrome or Edge on this device. You can still type or scan.",
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;
    let finalText = text;

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText = `${finalText} ${piece}`.trim();
        else interim += piece;
      }
      setText(`${finalText}${interim ? ` ${interim}` : ""}`.trim());
    };
    recognition.onerror = () => {
      setListening(false);
      setVoiceError("Couldn’t capture audio. Check mic permissions, or type instead.");
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  };

  return (
    <div className="space-y-5">
      <div className="panel p-5 sm:p-6">
        <h1 className="font-[family-name:var(--font-fraunces)] text-3xl text-[var(--ink)]">
          Capture the conversation
        </h1>
        <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">
          Start here. Warm follow-ups need something real to stand on — scan a page,
          type what you remember, or speak a quick voice note.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              ["type", "Type notes"],
              ["scan", "Scan notes"],
              ["voice", "Voice note"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                mode === id
                  ? "bg-[var(--ink)] text-[var(--paper)]"
                  : "border border-[var(--line)] bg-white/50 text-[var(--ink-soft)] hover:border-[var(--ember)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === "scan" && (
          <div className="mt-5 space-y-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => onPickImage(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn-soft px-4 py-2 text-sm font-semibold"
            >
              Take or upload a photo
            </button>
            {scanPreview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={scanPreview}
                alt="Scanned notes preview"
                className="max-h-56 w-full max-w-md object-contain border border-[var(--line)] bg-white/70"
              />
            )}
            {ocrStatus && (
              <p className="text-sm text-[var(--ink-soft)]">
                {ocrBusy ? ocrStatus : ocrStatus}
              </p>
            )}
          </div>
        )}

        {mode === "voice" && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={toggleVoice}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${
                listening
                  ? "bg-[var(--ember)] text-white"
                  : "btn-soft font-semibold"
              }`}
            >
              {listening ? "Stop listening" : "Start voice note"}
            </button>
            {voiceError && (
              <p className="text-sm text-[var(--ember-deep)]">{voiceError}</p>
            )}
            {!voiceError && (
              <p className="text-sm text-[var(--ink-soft)]">
                Speak naturally — we’ll turn it into editable text.
              </p>
            )}
          </div>
        )}

        <label className="mt-5 block">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--moss)]">
            Your note
          </span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            placeholder="Who did you meet? What did they care about? What did you promise?"
            className="mt-2 w-full resize-y border border-[var(--line)] bg-white/70 px-4 py-3 text-[var(--ink)] outline-none ring-[var(--honey)] placeholder:text-[var(--ink-soft)]/55 focus:ring-2"
          />
        </label>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!text.trim() || ocrBusy}
            onClick={() =>
              saveNote(
                mode === "scan" ? "scan" : mode === "voice" ? "voice" : "typed",
                text,
                scanName,
              )
            }
            className="btn-primary px-5 py-2.5 text-sm disabled:opacity-40"
          >
            Save to your notes
          </button>
          <button
            type="button"
            onClick={onContinue}
            disabled={notes.length === 0 && !text.trim()}
            className="btn-soft px-5 py-2.5 text-sm font-semibold disabled:opacity-40"
          >
            Continue to follow-ups
          </button>
        </div>
      </div>

      {notes.length > 0 && (
        <div className="panel p-5">
          <h2 className="font-[family-name:var(--font-fraunces)] text-xl text-[var(--ink)]">
            Saved notes
          </h2>
          <ul className="mt-3 space-y-3">
            {notes.map((n) => (
              <li key={n.id} className="border-l-2 border-[var(--honey)] pl-3">
                <div className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--moss)]">
                  {n.source}
                  {n.imageName ? ` · ${n.imageName}` : ""}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--ink-soft)]">
                  {n.text}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
};
