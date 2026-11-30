import { expose } from "comlink";
import runtimeLoaderUrl from "onnxruntime-web/ort-wasm-simd-threaded.mjs?url";
import runtimeUrl from "onnxruntime-web/ort-wasm-simd-threaded.wasm?url";
import { env, InferenceSession, Tensor } from "onnxruntime-web/wasm";

const KOKORO_URL =
  "https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/dd4401a9add81ac692d20e240d22ec9dda82cc29";
const MODEL_URL = `${KOKORO_URL}/onnx/model_quantized.onnx`;
const EMMA_URL = `${KOKORO_URL}/voices/bf_emma.bin`;
const MODEL_BYTES = 92_361_055;
const CACHE_NAME = "vocab-voice";

const SPEED = 0.85;
const STYLE_SIZE = 256;
const SAMPLES_PER_STEP = 600;
const SAMPLES_BEFORE_WORD = 1440;

const LEAD_IN = "lˈɪsən kˈɛəfəli, ænd sˈA ɪt ˈɑːftə mˌiː: ";
const STRESS_BEFORE_CONSONANTS = /([ˈˌ])([^AIWYQɛæɑɒɔəɜɪiʊuʌˈˌ]+)/g;
const KOKORO_SOUNDS = [
  ["eɪ", "A"],
  ["aɪ", "I"],
  ["aʊ", "W"],
  ["ɔɪ", "Y"],
  ["əʊ", "Q"],
  ["eə", "ɛː"],
  ["tʃ", "ʧ"],
  ["dʒ", "ʤ"],
  ["e", "ɛ"],
  ["g", "ɡ"],
  ["r", "ɹ"],
] as const;
const SOUND_IDS = new Map(
  Object.entries({
    ":": 2,
    ",": 3,
    ".": 4,
    " ": 16,
    A: 24,
    I: 25,
    Q: 33,
    W: 39,
    Y: 41,
    b: 44,
    d: 46,
    f: 48,
    h: 50,
    i: 51,
    j: 52,
    k: 53,
    l: 54,
    m: 55,
    n: 56,
    p: 58,
    s: 61,
    t: 62,
    u: 63,
    v: 64,
    w: 65,
    z: 68,
    ɑ: 69,
    ɒ: 71,
    æ: 72,
    ɔ: 76,
    ð: 81,
    ʤ: 82,
    ə: 83,
    ɛ: 86,
    ɜ: 87,
    ɡ: 92,
    ɪ: 102,
    ŋ: 112,
    θ: 119,
    ɹ: 123,
    ʃ: 131,
    ʧ: 133,
    ʊ: 135,
    ʌ: 138,
    ʒ: 147,
    ˈ: 156,
    ˌ: 157,
    ː: 158,
  })
);

type ShowProgress = (percent: number) => void;
type Voice = { model: InferenceSession; styles: Float32Array };

export type CreateSpeech = typeof createSpeech;

let voice: Promise<Voice> | undefined;

env.wasm.wasmPaths = { mjs: runtimeLoaderUrl, wasm: runtimeUrl };

expose(createSpeech);

async function createSpeech(
  pronunciation: string,
  showProgress: ShowProgress
): Promise<Float32Array<ArrayBuffer>> {
  voice ??= loadVoice(showProgress).catch((error: unknown) => {
    voice = undefined;
    throw error;
  });

  const { model, styles } = await voice;

  return speakWord(pronunciation, model, styles);
}

async function loadVoice(showProgress: ShowProgress): Promise<Voice> {
  let shownPercent = -1;

  function updateProgress(loadedBytes: number) {
    const percent = Math.floor((loadedBytes / MODEL_BYTES) * 100);

    if (percent > shownPercent) {
      shownPercent = percent;
      showProgress(percent);
    }
  }

  const [modelFile, emmaFile] = await Promise.all([
    loadFile(MODEL_URL, updateProgress),
    loadFile(EMMA_URL),
  ]);
  const model = await InferenceSession.create(new Uint8Array(modelFile), {
    executionProviders: ["wasm"],
  });

  return { model, styles: new Float32Array(emmaFile) };
}

async function loadFile(
  url: string,
  onProgress?: (loadedBytes: number) => void
): Promise<ArrayBuffer> {
  const cache = await caches.open(CACHE_NAME);
  const savedFile = await cache.match(url);

  if (savedFile) {
    return savedFile.arrayBuffer();
  }

  const response = await fetch(url);

  if (!response.ok || !response.body) {
    throw new Error(`Couldn’t download ${url}`);
  }

  const chunks: Uint8Array<ArrayBuffer>[] = [];
  const reader = response.body.getReader();
  let loadedBytes = 0;

  onProgress?.(loadedBytes);

  for (
    let chunk = await reader.read();
    !chunk.done;
    chunk = await reader.read()
  ) {
    chunks.push(chunk.value);
    loadedBytes += chunk.value.length;
    onProgress?.(loadedBytes);
  }

  const file = new Blob(chunks);

  await cache.put(url, new Response(file)).catch(() => undefined);

  return file.arrayBuffer();
}

async function speakWord(
  pronunciation: string,
  model: InferenceSession,
  styles: Float32Array
): Promise<Float32Array<ArrayBuffer>> {
  const sentence = `${LEAD_IN}${toKokoroSounds(pronunciation)}.`;
  const soundIds = [...sentence].map(findSoundId);
  const styleStart = (soundIds.length - 1) * STYLE_SIZE;
  const { waveform, durations } = await model.run({
    input_ids: new Tensor(
      "int64",
      BigInt64Array.from([0, ...soundIds, 0], BigInt),
      [1, soundIds.length + 2]
    ),
    style: new Tensor(
      "float32",
      styles.slice(styleStart, styleStart + STYLE_SIZE),
      [1, STYLE_SIZE]
    ),
    speed: new Tensor("float32", [SPEED], [1]),
  });

  if (
    !(waveform?.data instanceof Float32Array) ||
    !(durations?.data instanceof Float32Array)
  ) {
    throw new Error("Kokoro returned no speech");
  }

  const leadInSteps = durations.data
    .slice(0, LEAD_IN.length + 1)
    .reduce((total, steps) => total + Math.max(Math.round(steps), 1), 0);
  const wordStart = leadInSteps * SAMPLES_PER_STEP - SAMPLES_BEFORE_WORD;

  return new Float32Array(waveform.data.subarray(wordStart));
}

function toKokoroSounds(pronunciation: string): string {
  const sounds = KOKORO_SOUNDS.reduce(
    (text, [ours, theirs]) => text.replaceAll(ours, theirs),
    pronunciation.replaceAll("/", "")
  );

  return sounds.replace(STRESS_BEFORE_CONSONANTS, "$2$1");
}

function findSoundId(sound: string): number {
  const id = SOUND_IDS.get(sound);

  if (id === undefined) {
    throw new Error(`Kokoro can’t say ${sound}`);
  }

  return id;
}
