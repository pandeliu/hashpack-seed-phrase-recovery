import test from 'node:test';
import assert from 'node:assert/strict';
import { checkPhrase, formatReport, scanLines } from '../lib/engine.ts';
import { SAMPLE_WORDS, buildWordIndex, splitPhrase, validatePhrase } from '../lib/format.ts';

const wordIndex = buildWordIndex(SAMPLE_WORDS);

// A checksum-correct 12 word phrase built from the sample wordlist.
const VALID_PHRASE =
  'abandon abandon abandon abandon abandon abandon ' +
  'abandon abandon abandon abandon abandon about';

const BAD_CHECKSUM_PHRASE =
  'abandon abandon abandon abandon abandon abandon ' +
  'abandon abandon abandon abandon abandon abandon';

test('validatePhrase accepts a checksum-correct 12 word phrase', () => {
  const result = validatePhrase(VALID_PHRASE, wordIndex);
  assert.equal(result.ok, true);
  assert.equal(result.wordCount, 12);
  assert.equal(result.entropyBits, 128);
  assert.equal(result.reason, 'valid');
});

test('validatePhrase rejects an unknown word and a bad checksum', () => {
  const unknown = validatePhrase('zzzz abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about', wordIndex);
  assert.equal(unknown.ok, false);
  assert.match(unknown.reason, /not in the wordlist/u);

  const badChecksum = validatePhrase(BAD_CHECKSUM_PHRASE, wordIndex);
  assert.equal(badChecksum.ok, false);
  assert.equal(badChecksum.reason, 'checksum mismatch');

  const shortPhrase = validatePhrase('abandon abandon abandon', wordIndex);
  assert.equal(shortPhrase.ok, false);
  assert.match(shortPhrase.reason, /expected 12, 15, 18, 21 or 24 words/u);
});

test('scanLines reports valid, invalid and duplicate phrases deterministically', () => {
  const lines = [
    '# wallet backup export',
    '',
    VALID_PHRASE,
    'abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon',
    `  ${VALID_PHRASE.toUpperCase()}  `
  ];

  const report = scanLines(lines, { wordIndex });
  assert.equal(report.total, 3);
  assert.equal(report.valid, 1);
  assert.equal(report.invalid, 1);
  assert.equal(report.duplicate, 1);
  assert.deepEqual(
    report.entries.map((entry) => entry.status),
    ['valid', 'invalid', 'duplicate']
  );
  assert.equal(report.entries[0].line, 3);
  assert.equal(report.entries[2].phrase, VALID_PHRASE);

  const rendered = formatReport(report);
  assert.match(rendered, /total=3 valid=1 invalid=1 duplicate=1/u);
});

test('checkPhrase and splitPhrase normalize whitespace and casing', () => {
  const messy = '  ABANDON   abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon ABOUT ';
  assert.deepEqual(splitPhrase(messy).slice(0, 2), ['abandon', 'abandon']);
  const result = checkPhrase(messy, { wordIndex });
  assert.equal(result.ok, true);
  assert.equal(result.wordCount, 12);
});
