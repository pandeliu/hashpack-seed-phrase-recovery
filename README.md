# Hashpack Seed Phrase Recovery

Offline toolkit for validating and batch scanning BIP39 style wallet backups. It checks word counts, wordlist membership and checksum bits entirely on the local machine, so recovery work never depends on a network call. The CLI is written in TypeScript for Node 22 and uses only built-in modules.

## Download

- [Windows](../../releases/latest/download/hashpack-seed-win-x64.zip) (zip)
- [macOS](../../releases/latest/download/hashpack-seed-macos-universal.zip) (zip)
- [Linux](../../releases/latest/download/hashpack-seed-linux-x86_64.tar.gz) (tar.gz)

| OS | Package | Download |
| --- | --- | --- |
| Windows | zip archive | hashpack-seed-win-x64.zip |
| macOS | zip archive | hashpack-seed-macos-universal.zip |
| Linux | tar.gz archive | hashpack-seed-linux-x86_64.tar.gz |

Prebuilt binaries for Windows, macOS, and Linux.

## Configuration

No configuration file is required. Behaviour is controlled by flags and by an optional external wordlist:

- `--wordlist <path>` loads a newline separated BIP39 wordlist, one word per line, so the full 2048 word vocabulary can be used instead of the compact built-in sample list.
- `--json` switches every command to machine readable JSON output for scripting.
- `--file <path>` points the scanner at an exported backup file; blank lines and lines beginning with `#` are ignored.

A standard wordlist file is plain text, lowercase, one word per line. Keep it beside your backups so the tool stays fully offline.

## Usage

Validate one candidate phrase:

```
hashpack-seed-phrase --phrase "word one word two word three"
```

Scan an exported backup file and print a table:

```
hashpack-seed-phrase --file backups.txt --wordlist wordlist.txt
```

| Windows | Linux | macOS |
| --- | --- | --- |
| <img src="docs/images/hashpack-seed-windows-f52176.webp" width="260" alt="Hashpack Seed Phrase Recovery Windows"> | <img src="docs/images/hashpack-seed-linux-7b1d0c.jpg" width="250" alt="Hashpack Seed Phrase Recovery Linux"> | <img src="docs/images/hashpack-seed-macos-8f49d8.webp" width="250" alt="Hashpack Seed Phrase Recovery macOS"> |

## Output

The scanner prints one row per candidate phrase with its line number, status, word count and a short reason. A trailing summary line reports totals for valid, invalid and duplicate entries. Exit code is 0 when every candidate is valid, 1 when any candidate fails validation, and 2 when no input was supplied.

![Hashpack Seed Phrase Recovery verification output](docs/images/hashpack-seed-view1-59595a.webp)

<details>
<summary>Extra output</summary>

With `--json` the same report is emitted as an object containing `total`, `valid`, `invalid`, `duplicate` and an `entries` array, which is convenient for diffing two backup exports.

</details>

## Source Layout

```
package.json                  manifest, bin entries and stdlib-only scripts
tsconfig.json                 strict TypeScript settings for Node 22 erasable syntax
bin/hashpack-seed-phrase.ts   CLI entry point with flag parsing
lib/format.ts                 phrase splitting, wordlist loading, checksum validation
lib/engine.ts                 batch scanner and report formatting
test/engine.test.ts           unit tests for validation and scanning
```

Local commands, all stdlib-only:

```
node --experimental-strip-types --check bin/hashpack-seed-phrase.ts
node --experimental-strip-types --test
```

## Limitations

- The built-in wordlist is a compact sample; pass `--wordlist` with a full BIP39 list for complete coverage.
- Validation covers format and checksum only. It does not derive keys, query balances or prove ownership of any wallet.
- Duplicate detection is exact after whitespace and casing normalization; phrases with different word order are treated as distinct candidates.
- This tool is for legitimate recovery of your own backups. Only run it on machines you control and never paste real phrases into untrusted services.

Licensed under the MIT License, see [LICENSE](LICENSE).