import dictionaryConfig from "../config/dictionary.json" with { type: "json" };
import type { Dictionary } from "./types.js";

/**
 * Terms and prompt hints from config/dictionary.json, shared by every endpoint.
 *
 * Whisper has no en-GB option but mirrors the prompt's spelling, so promptHints
 * opens with a sentence of British forms. Keep it short: the prompt is capped at
 * 224 tokens, and meeting chunks add ~300 characters of context to it.
 */
export const dictionary: Dictionary = dictionaryConfig;

export function applyDictionary(text: string, dictionary: Dictionary): string {
  let result = text;
  for (const [variant, correct] of Object.entries(dictionary.terms)) {
    const pattern = new RegExp(`\\b${escapeRegex(variant)}\\b`, "gi");
    result = result.replace(pattern, correct);
  }
  return result;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
