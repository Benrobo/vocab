const NUMBER_WORDS = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
];

export function toNumberWord(count: number): string {
  return NUMBER_WORDS[count] ?? String(count);
}
