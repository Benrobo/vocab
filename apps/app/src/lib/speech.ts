const SPEECH_LANGUAGE = "en-GB";
const SPEECH_RATE = 0.88;

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speak(text: string, onFinish: () => void): void {
  if (!canSpeak()) {
    onFinish();
    return;
  }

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
