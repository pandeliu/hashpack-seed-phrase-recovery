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
