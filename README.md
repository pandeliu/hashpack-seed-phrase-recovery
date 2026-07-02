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
