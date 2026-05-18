import {
  SAMPLE_WORDS,
  buildWordIndex,
  splitPhrase,
  validatePhrase
} from './format.ts';
import type { PhraseCheck } from './format.ts';

export type ScanStatus = 'valid' | 'invalid' | 'duplicate';

