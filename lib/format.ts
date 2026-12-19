import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const VALID_WORD_COUNTS: readonly number[] = [12, 15, 18, 21, 24];

export interface PhraseCheck {
  readonly ok: boolean;
  readonly wordCount: number;
  readonly entropyBits: number;
  readonly reason: string;
}

/**
 * Compact built-in sample wordlist used when no external BIP39 wordlist file
 * is supplied. It is intentionally small: callers that need full coverage pass
 * `--wordlist <path>` pointing at a standard 2048 word list.
 */
export const SAMPLE_WORDS: readonly string[] = [
  'abandon', 'ability', 'able', 'about', 'above', 'absent', 'absorb', 'abstract',
  'absurd', 'abuse', 'access', 'accident', 'account', 'accuse', 'achieve', 'acid',
  'acoustic', 'acquire', 'across', 'act', 'action', 'actor', 'actress', 'actual',
  'adapt', 'add', 'addict', 'address', 'adjust', 'admit', 'adult', 'advance',
  'advice', 'aerobic', 'affair', 'afford', 'afraid', 'again', 'age', 'agent',
  'agree', 'ahead', 'aim', 'air', 'airport', 'aisle', 'alarm', 'album',
  'alcohol', 'alert', 'alien', 'all', 'alley', 'allow', 'almost', 'alone',
  'alpha', 'already', 'also', 'alter', 'always', 'amateur', 'amazing', 'among',
  'amount', 'amused', 'analyst', 'anchor', 'ancient', 'anger', 'angle', 'angry',
  'animal', 'ankle', 'announce', 'annual', 'another', 'answer', 'antenna', 'antique',
  'anxiety', 'any', 'apart', 'apology', 'appear', 'apple', 'approve', 'april',
  'arch', 'arctic', 'area', 'arena', 'argue', 'arm', 'armed', 'armor',
  'army', 'around', 'arrange', 'arrest', 'arrive', 'arrow', 'art', 'artefact',
  'artist', 'artwork', 'ask', 'aspect', 'assault', 'asset', 'assist', 'assume',
  'asthma', 'athlete', 'atom', 'attack', 'attend', 'attitude', 'attract', 'auction',
  'audit', 'august', 'aunt', 'author', 'auto', 'autumn', 'average', 'avocado',
  'avoid', 'awake', 'aware', 'away', 'awesome', 'awful', 'awkward', 'axis'
];

function normalizeWord(word: string): string {
  return word.trim().toLowerCase();
}

/** Split a candidate phrase into normalized words, ignoring extra whitespace. */
export function splitPhrase(phrase: string): string[] {
  return phrase
    .trim()
    .split(/\s+/u)
    .filter((part) => part.length > 0)
    .map(normalizeWord);
}

/** Build a word -> index map for fast membership and index lookups. */
export function buildWordIndex(words: readonly string[]): Map<string, number> {
  const index = new Map<string, number>();
  for (let i = 0; i < words.length; i += 1) {
    const word = normalizeWord(words[i]);
    if (word.length > 0 && !index.has(word)) {
      index.set(word, i);
    }
  }
  return index;
}

/** Load a newline separated wordlist file, one word per line. */
export function loadWordlistFile(path: string): string[] {
  const raw = readFileSync(path, 'utf8');
  return raw
    .split(/\r?\n/u)
    .map((line) => normalizeWord(line))
    .filter((line) => line.length > 0 && !line.startsWith('#'));
}

/** Number of checksum bits implied by a phrase length. */
export function checksumBitsFor(wordCount: number): number {
  return Math.floor(wordCount / 3);
}

/** Number of entropy bits implied by a phrase length. */
export function entropyBitsFor(wordCount: number): number {
  return (wordCount * 11) - checksumBitsFor(wordCount);
}

/**
 * Validate a candidate BIP39 mnemonic: word count, wordlist membership and
 * checksum. The checksum is derived from the entropy bits of the phrase, so a
 * phrase that is only partially correct is reported as invalid.
 */
export function validatePhrase(phrase: string, wordIndex: Map<string, number>): PhraseCheck {
  const words = splitPhrase(phrase);
  const wordCount = words.length;

  if (!VALID_WORD_COUNTS.includes(wordCount)) {
    return {
      ok: false,
      wordCount,
      entropyBits: 0,
      reason: `expected 12, 15, 18, 21 or 24 words, got ${wordCount}`
    };
  }

  const entropyBits = entropyBitsFor(wordCount);
  const checksumBits = checksumBitsFor(wordCount);
  const bitString: string[] = [];

  for (let i = 0; i < words.length; i += 1) {
    const index = wordIndex.get(words[i]);
    if (index === undefined) {
      return {
        ok: false,
        wordCount,
        entropyBits,
        reason: `word ${i + 1} is not in the wordlist: ${words[i]}`
      };
    }
    bitString.push(index.toString(2).padStart(11, '0'));
  }

  const bits = bitString.join('');
  const entropyHex = bits.slice(0, entropyBits);
  const providedChecksum = bits.slice(entropyBits, entropyBits + checksumBits);

  const entropyBytes = new Uint8Array(entropyHex.length / 8);
  for (let i = 0; i < entropyBytes.length; i += 1) {
    entropyBytes[i] = Number.parseInt(entropyHex.slice(i * 8, i * 8 + 8), 2);
  }

  const digest = createHash('sha256').update(entropyBytes).digest();
  const digestBits = Array.from(digest)
    .map((byte) => byte.toString(2).padStart(8, '0'))
    .join('')
    .slice(0, checksumBits);

  if (providedChecksum !== digestBits) {
    return {
      ok: false,
      wordCount,
      entropyBits,
      reason: 'checksum mismatch'
    };
  }

  return {
    ok: true,
    wordCount,
    entropyBits,
    reason: 'valid'
  };
}
