# bearwork-site

The Bearwork website: the one million days mission and free AI tools for busy parents.

## How to...

**Put a change live:** open a pull request into `main`, check the Azure preview link it
posts, then merge. The site updates a couple of minutes later.

**Update a free tool (like School Email Triage):** replace its zip in `downloads/` with the
same file name and merge. A new GitHub release is published automatically, the download
button points at it, and the counter keeps adding up downloads across all releases.

**Update days saved by business work:** change `businessDays` near the top of `main.js`.

More detail for Claude sessions is in `CLAUDE.md`.
