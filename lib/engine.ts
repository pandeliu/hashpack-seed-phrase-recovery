import {
  SAMPLE_WORDS,
  buildWordIndex,
  splitPhrase,
  validatePhrase
} from './format.ts';
import type { PhraseCheck } from './format.ts';

export type ScanStatus = 'valid' | 'invalid' | 'duplicate';

export interface ScanEntry {
  readonly line: number;
  readonly phrase: string;
  readonly status: ScanStatus;
  readonly wordCount: number;
  readonly reason: string;
}

export interface ScanReport {
  readonly total: number;
  readonly valid: number;
  readonly invalid: number;
  readonly duplicate: number;
  readonly entries: readonly ScanEntry[];
}

export interface ScanOptions {
  readonly words?: readonly string[];
  readonly wordIndex?: Map<string, number>;
}

function resolveIndex(options: ScanOptions): Map<string, number> {
  if (options.wordIndex) {
    return options.wordIndex;
  }
  return buildWordIndex(options.words ?? SAMPLE_WORDS);
}

/** Normalize a phrase for duplicate detection and stable output. */
export function canonicalPhrase(phrase: string): string {
  return splitPhrase(phrase).join(' ');
}

/**
 * Validate a single candidate phrase against the configured wordlist.
 */
export function checkPhrase(phrase: string, options: ScanOptions = {}): PhraseCheck {
  return validatePhrase(phrase, resolveIndex(options));
}

