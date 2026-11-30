#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { checkPhrase, formatReport, scanLines } from '../lib/engine.ts';
import { SAMPLE_WORDS, buildWordIndex, loadWordlistFile } from '../lib/format.ts';

interface CliOptions {
  readonly file: string | null;
  readonly phrase: string | null;
  readonly wordlist: string | null;
  readonly json: boolean;
  readonly help: boolean;
}

function parseArgs(argv: readonly string[]): CliOptions {
  let file: string | null = null;
  let phrase: string | null = null;
  let wordlist: string | null = null;
  let json = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--json') {
      json = true;
    } else if (arg === '--file' || arg === '-f') {
      file = argv[i + 1] ?? null;
      i += 1;
    } else if (arg === '--phrase' || arg === '-p') {
      phrase = argv[i + 1] ?? null;
      i += 1;
    } else if (arg === '--wordlist' || arg === '-w') {
      wordlist = argv[i + 1] ?? null;
      i += 1;
    } else if (!arg.startsWith('-') && file === null) {
      file = arg;
    }
  }

  return { file, phrase, wordlist, json, help };
}

function usage(): string {
  return [
    'hashpack-seed-phrase — offline seed phrase validation and batch scanning',
    '',
    'Usage:',
    '  hashpack-seed-phrase --phrase "word1 word2 ..."',
    '  hashpack-seed-phrase --file backups.txt [--json]',
    '',
    'Options:',
    '  -p, --phrase <text>     validate a single candidate phrase',
    '  -f, --file <path>       scan a file of candidate phrases, one per line',
    '  -w, --wordlist <path>   newline separated BIP39 wordlist file',
    '      --json              emit machine readable JSON output',
    '  -h, --help              show this help text'
  ].join('\n');
}

function main(): number {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    process.stdout.write(`${usage()}\n`);
    return 0;
  }

  const words = options.wordlist ? loadWordlistFile(options.wordlist) : SAMPLE_WORDS;
  const wordIndex = buildWordIndex(words);

  if (options.phrase !== null) {
    const result = checkPhrase(options.phrase, { wordIndex });
    if (options.json) {
      process.stdout.write(`${JSON.stringify(result)}\n`);
    } else {
      const verdict = result.ok ? 'valid' : 'invalid';
      process.stdout.write(
        `${verdict}: ${result.wordCount} words, ${result.entropyBits} entropy bits (${result.reason})\n`
      );
    }
    return result.ok ? 0 : 1;
  }

  if (options.file !== null) {
    const content = readFileSync(options.file, 'utf8');
    const report = scanLines(content.split(/\r?\n/u), { wordIndex });
    if (options.json) {
      process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
    } else {
      process.stdout.write(`${formatReport(report)}\n`);
    }
    return report.invalid > 0 ? 1 : 0;
  }

  process.stderr.write('no input given; pass --phrase or --file\n');
  process.stderr.write(`${usage()}\n`);
  return 2;
}

process.exitCode = main();
