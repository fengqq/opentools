# Notes for AI assistants working on Qiang's DIY Open Tools

Read this first. It is for any assistant (Claude, Codex, or another) that Qiang
asks to maintain this site or his personal website.

## What this is

- **Qiang's DIY Open Tools** (the brand name Qiang chose; always write it in full in titles and headers): Qiang Feng's open-source site for DIY tools he builds at home.
- Local folder on his Mac: `~/Documents/OpenTools`. Public repo: `github.com/fengqq/opentools`
  (MIT for code, CC BY 4.0 for designs). Address: `https://opentools.qiangfeng.me`
  (Cloudflare Pages project connected to the repo, no build step, output directory `/`).
- It is separate from the personal site on purpose. The personal site
  (`~/Documents/Homepage`, repo `fengqq/fengqqhomepage`, Jekyll al-folio on Cloudflare
  Pages at qiangfeng.me) only carries a "DIY" tab (`_pages/diy.md`) that links here.
  Do not build tool pages inside the Homepage repo.

## How Qiang wants changes made

1. Make the change locally.
2. Show him a preview.
3. Push only after he says OK. Never push, publish or change DNS unasked.

## Pages

- `index.html`: the portal. The tools themselves spell DIY on a green cutting mat: D is the
  play board as a half court, I is the humidifier seen from the front, Y is a dashed outline
  with a pencil, kept for the next tool (Qiang chose this on 2026-12-27). Below the letters,
  one color tile per tool: add a tile for each new tool, and draw the third tool as the Y.
  Its styles are in the page, not in `assets/site.css`. The font is `assets/fonts/outfit.woff2`.
  `assets/icon.svg` (tiny DIY) is the browser icon; `assets/share.png` is the 1200 x 630 picture
  shown when the link is shared. Redraw it if the letters change.
- `feed.xml`: the RSS feed, linked under the email box. For each new tool, add one `<item>` at the top
  and update `lastBuildDate`. Never change an old `guid`. The email box on the portal
  posts to Qiang's Kit form; send the email for a new tool from Kit, by hand.
- `humidifier/index.html`: the first tool. Top to bottom: title and chips, a 3D model
  window (rendered view by default, with a CAD-view switch), a Build it window
  (13 animated 3D steps), How it works, Parts and cut map, Cloth size,
  Step-by-step manual (the same 13 steps, each with a picture from `steps/`), Safety.
  Chinese and English, with the same three buttons as the play board (中文, English,
  中英 Both; Both is the default, `?lang=zh` or `?lang=en` in a link picks one). Every
  text is there twice: `.zh` and `.en` spans in the HTML, `zh` and `textZh` next to the
  English in the script. Change both together.
- `playboard/`: the basketball play board, a copy of the public repo `fengqq/playboard`
  (`https://fengqq.github.io/playboard/`, which stays up). One self-contained HTML file
  plus `sw.js`. Differences from the original: the "All tools" button (`#home`), the
  colors and logo, the humidifier link, the phone layout, the
  address tags in the head, the cache name and `cover.jpg`. Carry other changes to both.
  Jersey numbers only, never children's names. Plays live in each browser's localStorage,
  so the two addresses do not share saved plays.
- One table drives the piece key and cut map (`PIECES`, `PIPES`); `STEPS` drives both
  the Build it window and the manual; `BUILD3D` and `BENCH` say what each step shows in 3D.
- Plain static HTML, CSS and JavaScript. No build step, no frameworks, no outside CDNs.

## One style (Qiang asked for this on 2026-12-27)

- Every page is the green cutting mat (`#0d5a4d`, bars `#083f36`) with white sheets on it, the
  Outfit font and the DIY logo (`assets/logo.svg`).
- **Way home:** a yellow button (`#ffc52e`), "← 全部工具 All tools", at the top left of every tool page,
  always in sight. Each tool page also links to the other tools (`.more`).
- Each tool has one letter and one color: play board = D, court orange `#eda04c`; humidifier = I,
  cloth blue `#2459e6`. The color marks the tile on the main page and what is switched on in the tool.
- A new tool page: link `assets/site.css`, set `--tool` and `--tool-ink`, copy the header, `.hero` and
  `.more` from `humidifier/index.html`, and add the new tool to the `.more` of the other pages.
- The play board has its own styles inside its file, in the same colors, so it stays one file.
- **You are here:** a tool's header, GitHub banner and share picture light up only its own letter
  (`logo-d.svg`, `banner-d.png`, `share-d.png`, `icon-d.svg`, `touch-d.png`; same with `-i`). The
  other letters stay chalk outlines. The main page lights them all.
- Pictures and 3D views sit on the mat green too, never on black, grey or cream.
- One loud thing per page: the DIY sign, or the tool's letter. No second accent, no extra badges.
- Yellow means "home" or "next", nothing else.
- Play board: the bar holds only what is used while drawing. Court setup is behind "球场 Court".
  The three language buttons always stay visible.
- The collection is small and hand-picked. Y stays unfinished until Qiang has the next tool.
- GitHub: the root `README.md` lists the tools. Each tool folder has a `README.md` with the same
  banner, a link back to all tools and a link to the live page.

## What Qiang asked for (keep it this way)

- As few words as possible. Bullets, not paragraphs. No "how to use" essay.
- Cut map: every pipe vertical, drawn as a whole 10 ft length, with a tape measure
  beside it and the tape reading at every cut. No wrapped rows, no sideways scroll boxes,
  no horizontal layout.
- 3D model above, Build it below, with a gap. Not side by side, no tabs. No human figure.
- The build is 13 steps. He found 25 too many.
- No photos of his home or family. 3D views only.
- Prices: never a bare dollar amount, since it reads as a price Qiang charges. Lead with
  "Free plans" and say the visitor buys the parts. No dollar amount on the portal page.
- Writing: plain words, short sentences, no em dashes.

## Safety wording (important)

These are untested home projects. Never write that a design is safe, tested or
certified. Say what a feature is "meant to" do or "should" do. Keep every tool's
Safety section and the "build at your own risk" line. For the humidifier, the open
bottom bin, the unglued joints, no wall anchor and the long tray screws are Qiang's
own choices; the page must keep stating those risks.

## The humidifier design

- Source design: Qiang's 3D Builds artifact "Towel evaporative humidifier" in Claude.
  `model.json` is an export of it and the pictures in `steps/` are captures of its
  Build it steps. If the design changes, re-export and re-capture.
- As built: 3/4 in Sch 40 PVC push-fit frame, 14 tees, 4 elbows, no glue; three 1/2 in
  rods; two Sterilite 12 qt bins; top bin is an open pour-through tray fixed to the rods
  with 6 screws, with 18 drip holes of 1/16 in; bottom bin has no lid and holds about
  1 gallon; three cloths 13 x 63 1/2 in; about 40 in tall.
- Open question: how the cloth passes the six tray screws on his real unit. The page
  says to snip a small slit, which is an assumption.

## model.json format

```
{ "up": "z", "units": "mm",
  "shapes": { "<id>": { "p": base64 Float32 positions, "nrm": base64 Float32 normals, "i": base64 Uint32 indices, "w": 4 } },
  "bodies": [ { "n": part name, "s": shape id, "m": 4x4 matrix (column major), "c": "#rrggbb" } ] }
```
