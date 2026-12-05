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

/**
 * Scan a list of raw lines (for example a wallet backup export) and report
 * every candidate phrase with its validation status. Blank lines and comment
 * lines starting with `#` are skipped. Duplicate phrases are counted once as
 * valid and flagged as duplicates afterwards so batch reports stay stable.
 */
export function scanLines(lines: readonly string[], options: ScanOptions = {}): ScanReport {
  const index = resolveIndex(options);
  const entries: ScanEntry[] = [];
  const seen = new Set<string>();
  let valid = 0;
  let invalid = 0;
  let duplicate = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const raw = lines[i].trim();
    if (raw.length === 0 || raw.startsWith('#')) {
      continue;
    }

    const canonical = canonicalPhrase(raw);
    const check = validatePhrase(canonical, index);

    if (!check.ok) {
      invalid += 1;
      entries.push({
        line: i + 1,
        phrase: canonical,
        status: 'invalid',
        wordCount: check.wordCount,
        reason: check.reason
      });
      continue;
    }

    if (seen.has(canonical)) {
      duplicate += 1;
      entries.push({
        line: i + 1,
        phrase: canonical,
        status: 'duplicate',
        wordCount: check.wordCount,
        reason: 'duplicate of an earlier phrase'
      });
      continue;
    }

    seen.add(canonical);
    valid += 1;
    entries.push({
      line: i + 1,
      phrase: canonical,
      status: 'valid',
      wordCount: check.wordCount,
      reason: check.reason
    });
  }

  return {
    total: entries.length,
    valid,
    invalid,
    duplicate,
    entries
  };
}

/** Render a scan report as a compact, deterministic text table. */
export function formatReport(report: ScanReport): string {
  const header = 'line  status     words  detail';
  const rows = report.entries.map((entry) => {
    const line = String(entry.line).padStart(4, ' ');
    const status = entry.status.padEnd(9, ' ');
    const words = String(entry.wordCount).padStart(5, ' ');
    return `${line}  ${status}  ${words}  ${entry.reason}`;
  });
  const summary =
    `total=${report.total} valid=${report.valid} ` +
    `invalid=${report.invalid} duplicate=${report.duplicate}`;
  return [header, ...rows, summary].join('\n');
}
