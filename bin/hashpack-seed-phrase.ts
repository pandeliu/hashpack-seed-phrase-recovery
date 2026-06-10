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

