# Bearwork site: notes for Claude

Static site (plain HTML, CSS and JS, no build step) deployed to Azure Static Web Apps
by `.github/workflows/azure-static-web-apps-*.yml` on every push to `main`. Pull requests
get an Azure preview link posted as a comment. Kyle merges; never merge yourself.

## Who it's for
Busy, non-technical parents (mostly iPhone users). The homepage is about the
"one million days returned" mission, with free tools as one section. Write in the first
person as Kyle ("I"), in plain English. Business work is secondary and labelled "(not free)".

## Files
- `index.html`, `home.css`: homepage. Guides in `guides/` share `home.css`.
- `main.js`: the million-days counter (homepage only) and the slow, smooth scroll for
  in-page links. Keep the glide at 1.2 to 2 seconds; Kyle tuned it.
- `downloads/`: the free tools' files. They're published as GitHub releases (see below).

## Design rules
Family wall planner look: ballpoint navy `#22304A`, red pen `#D83A2C`, felt-tip green
`#1E6E4E`, highlighter `#FFE14D` used sparingly. Fonts: Lexend (plain zeros matter to
Kyle), with Kalam only for handwriting. Avoid cream-and-terracotta (it looks like Claude's
own branding), small labels above headings, card grids and arrows on links. Buy Me a
Coffee links (https://buymeacoffee.com/bearwork) stay quiet and confident, never apologetic.

## Updating a free tool (e.g. School Email Triage)
1. Read the new zip's contents in full before publishing it. Check it contains the tool's
   folder with `SKILL.md` inside, and no personal details (names, schools, addresses).
2. Replace `downloads/<tool>.zip`, keeping the same file name. Renaming it breaks the
   download button and resets that tool's count.
3. Update `guides/<tool>.html` if the setup steps changed.
4. Open a pull request. When Kyle merges it, `.github/workflows/publish-downloads.yml`
   publishes everything in `downloads/` as a new GitHub release. Confirm the run succeeded
   and that `releases/latest/download/<tool>.zip` redirects to the new release. Use
   `curl -I` so you don't add a download to the count.

## Adding a new free tool
- Add its zip to `downloads/`, a guide page in `guides/`, and a row in the homepage's
  Free tools list.
- In `main.js`, add an entry to `COUNTER.tools` with `asset` set to the zip's file name,
  plus honest `minutesSaved`, `workingDays` and `stillUsing` assumptions. Point its download
  button at `https://github.com/kylespencer-ai/bearwork-site/releases/latest/download/<file>`.

## Analytics
Umami Cloud (free plan, no API access), cookieless. The script tag with the website ID is in
the `<head>` of every page; add it to any new page. Clicks are tracked with
`data-umami-event` attributes on the Download, Set it up, Buy me a coffee (with
`data-umami-event-place`), Tool idea and Business enquiry links. Give new tools' buttons
the same events with `data-umami-event-tool`. The footer says visits are counted anonymously.

## The counter
Downloads come from the GitHub releases API, summed across all releases by file name.
`businessDays` in `main.js` is set by hand. "How we count" on the homepage must always
match the assumptions in `main.js`.
