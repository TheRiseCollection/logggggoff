# Changelog

One heading per published version, newest first. The gate refuses a version with no entry here.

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
