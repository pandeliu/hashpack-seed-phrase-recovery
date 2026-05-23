import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPhrase, formatReport, scanLines } from '../lib/engine.ts';
import { SAMPLE_WORDS, buildWordIndex, splitPhrase, validatePhrase } from '../lib/format.ts';

const wordIndex = buildWordIndex(SAMPLE_WORDS);

// A checksum-correct 12 word phrase built from the sample wordlist.
const VALID_PHRASE =
  'abandon abandon abandon abandon abandon abandon ' +
