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

