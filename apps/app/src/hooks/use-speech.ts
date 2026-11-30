import { useRef, useState } from "react";

const SPEECH_LANGUAGE = "en-GB";
const SPEECH_RATE = 0.88;
const MIN_SPEAKING_FEEDBACK_MS = 1900;

type Speech = {
  canSpeak: boolean;
  isSpeaking: boolean;
  speak: (text: string) => void;
};

export function useSpeech(): Speech {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const latestSpeechRef = useRef(0);

  function speak(text: string) {
    const speech = latestSpeechRef.current + 1;
    const feedbackShown = new Promise((resolve) => {
      window.setTimeout(resolve, MIN_SPEAKING_FEEDBACK_MS);
    });
    const speechFinished = new Promise<void>((resolve) => {
      startSpeaking(text, resolve);
    });

    latestSpeechRef.current = speech;
    setIsSpeaking(true);

    void Promise.all([feedbackShown, speechFinished]).then(() => {
      if (latestSpeechRef.current === speech) {
        setIsSpeaking(false);
      }
    });
  }

  return { canSpeak: "speechSynthesis" in window, isSpeaking, speak };
}

function startSpeaking(text: string, onFinish: () => void): void {
  const synthesis = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  const britishVoice = synthesis
    .getVoices()
    .find((voice) => voice.lang === SPEECH_LANGUAGE);

  utterance.lang = SPEECH_LANGUAGE;
  utterance.rate = SPEECH_RATE;

  if (britishVoice) {
    utterance.voice = britishVoice;
  }

  utterance.addEventListener("end", onFinish);
  utterance.addEventListener("error", onFinish);
  synthesis.cancel();
  synthesis.speak(utterance);
}
