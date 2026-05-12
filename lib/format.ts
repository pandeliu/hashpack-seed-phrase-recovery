import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

export const VALID_WORD_COUNTS: readonly number[] = [12, 15, 18, 21, 24];

export interface PhraseCheck {
  readonly ok: boolean;
  readonly wordCount: number;
  readonly entropyBits: number;
  readonly reason: string;
