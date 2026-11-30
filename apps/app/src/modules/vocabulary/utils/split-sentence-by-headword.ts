export type SentencePart = {
  text: string;
  offset: number;
  isHeadword: boolean;
};

export function splitSentenceByHeadword(
  sentence: string,
  headword: string
): SentencePart[] {
  const headwordPattern = new RegExp(`\\b(${headword}\\w*)`, "gi");
  let offset = 0;

  return sentence.split(headwordPattern).flatMap((text, index) => {
    const part = { text, offset, isHeadword: index % 2 === 1 };
    offset += text.length;

    return text.length > 0 ? [part] : [];
  });
}
