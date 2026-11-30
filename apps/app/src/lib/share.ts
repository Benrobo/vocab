export type ShareOutcome = "shared" | "copied" | "dismissed" | "unavailable";

export async function shareText(
  title: string,
  text: string
): Promise<ShareOutcome> {
  try {
    if (typeof navigator.share === "function") {
      await navigator.share({ title, text });
      return "shared";
    }

    await navigator.clipboard.writeText(text);
    return "copied";
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError"
      ? "dismissed"
      : "unavailable";
  }
}
