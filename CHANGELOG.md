# Changelog

One heading per published version, newest first. The gate refuses a version with no entry here.

## 1.0.9 (12-28-2026)
- Fixed: "closed" is printed only when the process is gone. One that is still running after 5 seconds is reported, with exit code 1.
- Fixed: names are matched as whole words, so Docker is no longer described as the macOS Dock.
- Removed: two packages it installed and never used.

## 1.0.8 (12-28-2026)
- Fixed: `logggggoff <pid> run` closes the process. It failed with "unknown command".
- It shows what it is about to close first, and takes only a positive whole number as the PID.
- On Windows the process is now ended at once, not asked to close.

## 1.0.7
- `repository` in package.json points to the public source, github.com/TheRiseCollection/logggggoff, so npm links to it.

## 1.0.6
- README in the same format as the other RISE packages: banner (loaded from jsDelivr, so `assets/social-preview.png` now ships in the package), one install block, no badge row. Shorter package description. `files` lists what is published.

## 1.0.5
- npm page: homepage is the package's therisecollection.co page (or its npm page), issues go to contact@therisecollection.co, and the repository link is gone: the source now lives in a private repo.
- `files` in package.json: the tarball holds the code and README only, no repo tooling such as .rise-gate.

## 1.0.4
- Current npm release (CLI metadata and docs). Since then: dropped the bogus child_process dependency (a Node builtin).
- Earlier versions: see the git history.
