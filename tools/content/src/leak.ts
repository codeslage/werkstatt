import type { NamedText } from './public.ts';

// Five words in a row are specific enough to point to an answer, but common phrases are shorter.
const SHINGLE = 5;
// Answers like "Ja." or "Eher nicht" reveal nothing on their own.
const MIN_ANSWER_WORDS = 3;

function words(text: string): string[] {
  return text
    .normalize('NFC')
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== '');
}

function shingles(list: string[]): string[] {
  if (list.length < SHINGLE) return [list.join(' ')];
  return list.slice(0, list.length - SHINGLE + 1).map((_, index) => list.slice(index, index + SHINGLE).join(' '));
}

function containsPhrase(normalized: string, phrase: string): boolean {
  return ` ${normalized} `.includes(` ${phrase} `);
}

/** Parts of an answer that the post does not contain: these must not appear anywhere else (AK-17). */
function privateParts(answer: string, post: string): string[] {
  const answerWords = words(answer);
  if (answerWords.length < MIN_ANSWER_WORDS) return [];
  const normalizedPost = words(post).join(' ');
  return shingles(answerWords).filter((phrase) => !containsPhrase(normalizedPost, phrase));
}

/**
 * Finds interview answers that are not part of the post but appear in texts meant for the public
 * archive (draft, protocol, diff). Paraphrases are not detected; the owner's review covers those.
 */
export function findLeaks(answers: string[], post: string, texts: NamedText[]): string[] {
  const errors: string[] = [];
  const answerParts = answers.map((answer) => ({ answer: answer.trim(), parts: privateParts(answer, post) }));
  for (const { name, content } of texts) {
    const normalized = words(content).join(' ');
    for (const { answer, parts } of answerParts) {
      if (parts.some((phrase) => containsPhrase(normalized, phrase))) {
        errors.push(`${name}: enthält Interview-Antwort außerhalb des Posts: „${answer}“`);
      }
    }
  }
  return errors;
}
