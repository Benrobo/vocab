import { proxy, type Remote, wrap } from "comlink";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { CreateSpeech } from "@/lib/speech/speech-worker";

const SAMPLE_RATE = 24_000;
const BROWSER_LANGUAGE = "en-GB";
const BROWSER_RATE = 0.88;

type Word = { word: string; pronunciation: string };
type SpeechStatus = "ready" | "loading" | "speaking";
type Speech = {
  status: SpeechStatus;
  downloadPercent: number | null;
  speak: (word: Word) => Promise<void>;
};

declare global {
  interface Navigator {
    audioSession?: { type: string };
  }
}

const savedSpeech = new Map<string, Float32Array<ArrayBuffer>>();
let worker: Worker | undefined;
let createSpeech: Remote<CreateSpeech> | undefined;
let audioContext: AudioContext | undefined;

export function useSpeech(): Speech {
  const [status, setStatus] = useState<SpeechStatus>("ready");
  const [downloadPercent, setDownloadPercent] = useState<number | null>(null);
  const isMountedRef = useRef(true);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
      stopRef.current?.();
    };
  }, []);

  async function speak({ word, pronunciation }: Word) {
    if (status === "loading") {
      return;
    }

    stopRef.current?.();
    stopRef.current = null;
    setStatus("loading");

    try {
      const context = startAudio();
      const speech = await loadSpeech(pronunciation, showDownload);

      if (isMountedRef.current) {
        playSpeech(context, speech);
      }
    } catch {
      if (isMountedRef.current) {
        playBrowserVoice(word);
      }
    } finally {
      setDownloadPercent(null);
    }
  }

  function showDownload(percent: number) {
    setDownloadPercent(percent);

    if (percent === 0) {
      toast.info("Downloading the voice (92 MB)", { id: "voice-download" });
    }
  }

  function playSpeech(
    context: AudioContext,
    speech: Float32Array<ArrayBuffer>
  ) {
    const buffer = context.createBuffer(1, speech.length, SAMPLE_RATE);
    const source = context.createBufferSource();

    buffer.copyToChannel(speech, 0);
    source.buffer = buffer;
    source.connect(context.destination);
    source.onended = () => setStatus("ready");
    stopRef.current = () => {
      source.onended = null;
      source.stop();
    };
    source.start();
    setStatus("speaking");
  }

  function playBrowserVoice(word: string) {
    if (!("speechSynthesis" in window)) {
      toast.error("Couldn’t play this word", { id: "voice-unavailable" });
      setStatus("ready");
      return;
    }

    toast.info("Using your browser’s voice instead", {
      id: "voice-unavailable",
    });

    const utterance = new SpeechSynthesisUtterance(word);

    utterance.lang = BROWSER_LANGUAGE;
    utterance.rate = BROWSER_RATE;
    utterance.onend = () => setStatus("ready");
    utterance.onerror = () => setStatus("ready");
    stopRef.current = () => {
      utterance.onend = null;
      utterance.onerror = null;
      window.speechSynthesis.cancel();
    };
    window.speechSynthesis.speak(utterance);
    setStatus("speaking");
  }

  return { status, downloadPercent, speak };
}

function startAudio(): AudioContext {
  if (navigator.audioSession) {
    navigator.audioSession.type = "playback";
  }

  audioContext ??= new AudioContext();
  void audioContext.resume();

  return audioContext;
}

async function loadSpeech(
  pronunciation: string,
  onDownload: (percent: number) => void
): Promise<Float32Array<ArrayBuffer>> {
  const saved = savedSpeech.get(pronunciation);

  if (saved) {
    return saved;
  }

  const { currentWorker, currentCreateSpeech } = startWorker();
  const speech = await Promise.race([
    currentCreateSpeech(pronunciation, proxy(onDownload)),
    waitForWorkerError(currentWorker),
  ]);

  savedSpeech.set(pronunciation, speech);

  return speech;
}

function startWorker() {
  worker ??= new Worker(
    new URL("../lib/speech/speech-worker.ts", import.meta.url),
    { type: "module" }
  );
  createSpeech ??= wrap<CreateSpeech>(worker);

  return { currentWorker: worker, currentCreateSpeech: createSpeech };
}

function waitForWorkerError(currentWorker: Worker): Promise<never> {
  return new Promise((_, reject) => {
    currentWorker.addEventListener(
      "error",
      () => {
        currentWorker.terminate();
        worker = undefined;
        createSpeech = undefined;
        reject(new Error("The voice stopped working"));
      },
      { once: true }
    );
  });
}
