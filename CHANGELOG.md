# Changelog

All notable changes to **FrameComment** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

> **Looking for the upstream (ViTransfer) history?** See
> [`CHANGELOG-upstream-history.md`](./CHANGELOG-upstream-history.md). FrameComment
> was forked from ViTransfer 1.0.2 by [MansiVisuals](https://github.com/MansiVisuals/ViTransfer)
> on 2026-05-02 and re-versioned starting at 1.0.0.

---

## [Unreleased]

## [7.21.7] - 2026-12-21

### Security

- **Nodemailer 9.1.1 → 10.6.10.** Every e-mail the app sends (invitations,
  comment notifications, password resets) goes through Nodemailer, and 9.x
  carried two High and nine Moderate advisories, most of them a crafted
  address or server reply that ties up the processor. 10.x fixes all of
  them; its one breaking change is requiring Node 20, and the image runs
  Node 24. Checked locally: typecheck, the production build, the image's
  critical-audit gate, and a full SMTP conversation (EHLO, AUTH, MAIL,
  RCPT, DATA) against a stand-in server with the same transport options
  the app uses, Romanian diacritics in the subject encoded correctly.
- **Left for later, on purpose.** An external report listed four more
  High findings. Zod's (memory use on oversized validated collections)
  needs Zod 4, a major that changes validation and error formats across
  19 files, and is planned as its own piece of work. Prisma's three are
  one advisory in deepmerge-ts, reached only when the Prisma CLI loads its
  own configuration at boot, never by a request; the fix is Prisma 7, a
  migration of the database layer that RLS depends on. The seven Moderate
  findings in archiver and BullMQ sit in glob matching the app never
  calls and in parsing our own Redis version string.

## [7.21.6] - 2026-12-16

### Changed

- **The thumb under a comment is now a like.** Tapping it used to post a
  "👍" reply into the thread — a message of its own for something that
  only meant "seen, agreed". Now the thumb lights up in the company's
  colour, a number beside it counts the likes and hovering names who
  liked it; tapping again takes the like back. It works on replies too.
  Nothing is written into the thread any more.
- **The author still hears about it.** A like sends the person who wrote
  the note a bell ("Alin liked your comment on …") and the same push a
  reply would, with the note's first line. Liking your own note rings
  nobody, a client's note has no account to ring, and liking, unliking
  and liking again within ten minutes rings only once.

### Fixed

- **Reactions on the client share page showed up only after a reload**,
  and a client's own reaction never showed as theirs: the page kept its
  old list after a reaction, and loaded comments without the browser id
  the reaction was saved under. Both are fixed, which the like needed.

## [7.21.5] - 2026-12-16

### Changed

- **The Copy icon beside Edit now copies for "Paste comments" too.** Until
  now it only put the note's text on the system clipboard, and sending a
  note to another video still meant the menu's Copy. One click on the icon
  now does both: the text goes to the clipboard as before, with its
  "1. / 2. / 3." lines, and the note goes to the app's own comment
  clipboard, so the panel's ⋮ → "Paste comments" on another video of the
  same project puts it there, as a copied note credited to its author. On
  a thread it takes the replies along, exactly like the menu's Copy; on a
  reply it takes that reply alone, pasted as a note of its own at the
  thread's timecode. Checked locally: Copy on one video, Paste comments on
  the next, and the note arrived there marked Copied.

## [7.21.4] - 2026-12-15

### Changed

- **Fullscreen on iPhone and iPad no longer shows Safari's "to exit full
  screen" banner.** Safari now answers a page's fullscreen request with a
  large notice of its own that cannot be dismissed. Like Android since
  7.13.3, iPhone and iPad now get the player's own fullscreen: the player
  fills the screen by itself, the banner never appears, our controls,
  timeline and comment beads stay on screen, and the Back swipe or the
  Minimize button leaves it. Safari's own bars stay visible, as Chrome's do
  on Android. An iPad that presents itself as a Mac is recognised too.
- **Every comment and reply has a Copy button next to Edit.** It copies the
  note's text with its shape intact — a numbered list arrives as "1. …",
  "2. …" lines in any app, and as a real list in apps that paste rich text.
  Selecting by hand could not do that: the numbers of a list are drawn by
  the browser and left out of a copied selection. The button only fills the
  system clipboard; "Paste comments" still pastes what the menu's Copy took.

### Fixed

- **Selecting a comment's text to copy it works every time.** Releasing the
  mouse at the end of a drag-selection counted as a click on the comment,
  which selected it and moved the playhead — and the redraw that followed
  could wipe the highlight before ⌘C. A click that ends a selection is now
  left alone.
- **The cursor no longer flickers over a comment's bead on the timeline.**
  The hover card's opening animation started it below its final place, over
  the bead, for about a tenth of a second, so the cursor jumped between the
  hand (or "not allowed" on a pasted note) and whatever the card showed.
  The card now opens above the bead and never crosses it.

## [7.21.3] - 2026-12-03

### Security

- **The release that makes 7.21.2 reach the server.** The 7.21.2 image was
  never built: on the day it was tagged a CRITICAL advisory was published
  for `cross-spawn` (command injection on Windows when spawning batch
  files), and the image's audit gate refused to build. `npm audit fix`
  takes it to 7.1.2, and with it Next.js 16.5.0 (seven moderate cache and
  disclosure advisories closed), DOMPurify 3.5.1 and a patched
  `fast-xml-parser`. The same run moved `effect` — a dependency of
  Prisma's config loader — to 4.2.0, which Prisma 6 cannot load, so the
  `effect` override is now held on 3.x (3.22.6). Everything 7.21.2
  describes — pasted comments that stay put on the timeline — ships here.

## [7.21.2] - 2026-12-03

### Changed

- **A pasted comment can no longer be dragged along the timeline.** In the
  comment list a note copied from another version was already grey and
  read-only, but its bead on the timeline could still be pulled left and
  right, quietly moving a note nobody on this cut wrote. Now the bead of a
  carried-over note stays where it is: pressing it still selects the
  comment, opens its popover and jumps the playhead there, but it never
  starts a drag, the cursor turns to "not allowed" when it hovers over it,
  and a pasted note that spans a range shows no handle to stretch it.
  Comments written on the version itself drag exactly as before.

## [7.21.1] - 2026-11-17

### Added

- **Clients see the campaign code.** A shared folder that is a Meta ad,
  or sits inside one, shows "Campaign code FC3" above "Powered by
  FrameComment", so the client can quote it back.
- **A folder's ZIP carries the campaign code after its name** —
  `Stephen_FC3.zip` — from the client's share link and from the admin
  grid alike. The files inside keep their codes in front, as before.

### Changed

- **"FrameComment" in "Powered by FrameComment" opens the sign-in
  page**, on both the folder share and the video share. The video
  share's link used to go to the GitHub repository; the source remains
  available at /source.

## [7.21.0] - 2026-11-16

### Changed

- **The Trash is personal.** Everyone sees what they deleted — videos,
  folders with everything in them, projects and documents — and the
  Trash badge counts only that. Owner and Admin get a **Mine / All
  team** switch to see the whole team's deletions, with "Deleted by …"
  on each row, so a mistaken deletion can still be recovered after its
  author has left. Restore and permanent delete of a single item work
  only for the person who deleted it, or for Owner and Admin; Empty
  Trash empties what you are looking at. Items already in the Trash
  before this release were never attributed to anyone, so they stay
  visible to everyone until they expire.
- **Deleting a user account empties that user's Trash.** Everything the
  person deleted is removed permanently, files included, so nothing is
  left behind that nobody can see. A project deleted in the last 24
  hours keeps its anti-mass-wipe protection: it moves to the team's
  Trash and expires on the normal schedule.

### Fixed

- **A paused upload is no longer treated as abandoned.** The server
  heard the same silence from a paused transfer and a dead one, so an
  upload paused for more than 30 minutes turned Failed on every
  colleague's card until it was resumed. Pause and Resume are now
  reported to the server: a paused upload is only cleared after 24
  hours, and the upload banner says "Paused" instead of "No data —
  retrying".
- **Resume no longer trips the stall watchdog.** After a pause longer
  than 30 seconds, Resume was read as a stall within five seconds: the
  transfer was restarted for nothing and lost its one automatic retry.
  Resume now starts the watchdog's clock again.

## [7.20.2] - 2026-11-06

### Added

- **Shift+Enter toggles fullscreen in the player.** Press it once to go
  fullscreen and again to come back, as Esc does — in the admin player
  and on public share links, through the same path as the fullscreen
  button. It never fires while typing: in the comment box and the edit
  box Shift+Enter is still a new line. Listed in the video's keyboard
  shortcuts dialog.

## [7.20.1] - 2026-11-04

### Fixed

- **Removing a Meta ID asks in the app's own dialog.** It was the
  browser's grey "localhost says" box; it is now the confirmation every
  other destructive action uses — the folder's name, what stops carrying
  the code, that the number is never given out again, and a red
  "Remove Meta ID" button. A failure is shown in the same dialog.

## [7.20.0] - 2026-11-04

### Changed

- **The FC code belongs to the Meta ad, not to the file.** Marketing runs
  every size of one edit (9:16, 4:5, 1:1, 16:9) as ONE Meta ad, so
  7.19.0's number-per-file gave them three codes for one ad. A folder
  is the ad now: right-click it → **Generate Meta ID** gives it the
  company's next `FC<n>` and copies it to the clipboard; the menu then
  offers Copy and Remove. Everything inside the folder, its 9_16 / 4_5 /
  1_1 subfolders included, carries the ID — a V2 uploaded next week or a
  file moved in included, with nothing to re-run.
- **Every video's code is `FC2E1V1`: ad, edit, version.** The sizes of
  one edit are exported under the same name with only the ratio
  changed, so they meet on one E: the name up to its ratio part (`_916`,
  `_45`, `_11`, `9x16`, `9_16`…), with a leading old FC code ignored and
  everything after the ratio — version, date — allowed to differ. Edit
  numbers are given once, in name order (C1 → E1), and never shift
  afterwards; a new edit takes the next free number. V is the card's
  version (v1, v2). Only videos carry a code — not briefs, music or
  stills.
- **The per-file IDs from 7.19.0 are gone.** Every video's old `FC<n>`
  is removed and the numbering starts again at FC1 for Meta IDs.

### Added

- The code is on every video card, in the player, Quick Look, the list
  view and search; an ad folder shows its ID as a tag after "Folder", a
  subfolder of an ad shows it quieter.
- Downloads — a single video, a video's ZIP, a folder ZIP from the admin
  grid or a public link, a multi-selection — put the code in front of
  every file name, replacing an old code already there instead of
  stacking two.
- Search understands `FC2`, `FC2E1` and `FC2E1V2`.
- A folder's full name appears in a tooltip when it is cut off on its
  card, like a video's.

## [7.19.1] - 2026-10-29

### Security

- **Next.js 16.4.3, sharp 0.35.5, dompurify 3.4.17.** The 7.19.0 image
  never built: the Dockerfile's `npm audit --audit-level=critical` gate
  stopped it, because the three Next.js advisories from last week's
  audit (unauthenticated RCE in the Image Optimization API with SVG,
  unauthenticated RCE in `use cache` functions, DoS in Server Actions)
  were published as CRITICAL that day, with three in dompurify beside
  them. `npm audit fix` without `--force` resolves all of them on the
  stable line; the remaining HIGHs (zod, nodemailer, deepmerge-ts) have
  only breaking fixes and the gate does not block on them. No code
  changed; this release carries 7.19.0's video IDs.

## [7.19.0] - 2026-10-29

### Added

- **Every video has an ID.** FC1 is the company's first upload, FC2 the
  next, and so on in upload order — one per file, so every version of a
  stack has its own, numbered per company. Every video that already
  existed was numbered retroactively by its upload date, Trash included.
  Postgres hands the numbers out at insert from a per-company counter
  with a row lock, and a unique index guarantees that no two videos of
  one company ever share one; a deleted video keeps its hole, numbers
  are never reused. Images, audio and documents carry no ID.
- **The ID is visible everywhere a video is.** A frosted `FC453` chip at
  the top-left of the card (the twin of the version tag), next to the
  version in the list view and in Quick Look, and in the player beside
  the version chip, in the versions menu and under each tile of the
  reel.
- **Search finds a video by its ID.** `FC453`, `fc 453` or just `453`
  match the video carrying that number, beside the usual name search;
  the ID leads the result's line.
- **Downloads carry the ID in front of the name.** A single download,
  a video's ZIP with its assets, a folder ZIP (admin and public link)
  and a multi-selection ZIP all name their files
  `FC453_<original name>`. Attached assets keep their own names.

## [7.18.12] - 2026-10-14

### Fixed

- **The thumbnail spinner can be seen.** 7.18.11's ring used the company's
  accent at 1.5 px, and on a dark accent it was invisible on the dark
  tiles. It is now the player's white buffering ring, 2 px and a little
  larger, readable on every accent.

### Changed

- **Replying to a reply opens the box right under it.** The reply box used
  to open under the original comment, above every answer, prefilled with
  "@Name". It now opens under the reply you clicked, slightly indented, and
  empty. The reply still joins the same thread.
- **The thread line is centred on the avatars and easier to see.** It no
  longer runs across the avatars; it is drawn between them, 2 px, and
  continues past an open reply box.

## [7.18.11] - 2026-10-08

### Added

- **Video thumbnails show a spinner while they load.** Each card, each tile
  of a folder's four-way cover, Quick Look's tiles, the list view and search
  results draw the app's spinner ring in their own spot until the picture
  arrives, then fade it in, instead of sitting as black boxes when the
  server is slow.

## [7.18.10] - 2026-10-08

### Changed

- **Folder and audio thumbnails are flat again.** The frosted icon stays,
  but it sits on the cover's own colour, the same one a video has around
  its thumbnail, instead of a tinted gradient. The player keeps its glow.

## [7.18.9] - 2026-10-08

### Fixed

- **Quick Look scrubs long clips correctly.** A folder's Quick Look tiles
  read every scrub sprite as a 10×10 sheet, so on a long clip (a 20×20
  sheet) hovering showed the same frame four times. The tiles now use the
  sprite's real grid, as the folder cards already did, and the sub-folder
  mosaic inside Quick Look too. The seek fallback for clips without a
  sprite is limited to short clips there as well, instead of painting a
  black tile while a long preview loaded.

## [7.18.8] - 2026-10-08

### Fixed

- **Hovering a long video without a scrub sprite no longer streams it.** A
  card whose video never got its storyboard sprite fell back to seeking a
  low-res copy on every mouse move — on a 37-minute 4K interview that was a
  4 MB request per seek, over 100 MB for one hover, enough to trip the rate
  limiter into 503s and leave the preview blank. The seek fallback is now
  for clips up to 3 minutes; a longer clip shows its cover, and an admin's
  hover asks the worker to build just the sprite (the cover is left alone),
  so the next visit scrubs.

## [7.18.7] - 2026-10-07

### Fixed

- **A folder's cover no longer goes blank because its siblings are busier.**
  The mosaic candidates were fetched for every folder on the page at once,
  newest first with one shared cap, so a folder whose clips were older than
  its neighbours' versions fell outside the cap and showed the folder glyph
  over "3 items". Candidates are now fetched per folder.

## [7.18.6] - 2026-10-07

### Changed

- **The top bar's controls are frosted glass.** Back, the search pill and
  the right-hand buttons blur what scrolls beneath them; the bar itself
  stays clear, so they float.
- **The search pill folds into an icon on a narrower window** (below
  1120 px), in the same centre spot, and the icon centres itself in the
  space left between Back and the right-hand buttons instead of sliding
  under them.

## [7.18.5] - 2026-10-07

### Fixed

- **The "New Folder" tile is as tall as the cards next to it.** The cards
  gained a type chip under the date line a while ago and the tile never
  followed, so it sat one row shorter than its neighbours.

## [7.18.4] - 2026-10-07

### Changed

- **Folders wear the same artwork as audio.** An empty folder's cover, a
  folder tile inside another folder's mosaic and the folder tiles in Quick
  Look show the folder glyph in the frosted circle with the accent glow and
  the resting ring, instead of a flat outline on the glass.

## [7.18.3] - 2026-10-06

### Fixed

- **The saved accent colour comes back after a reload.** A company's
  chosen accent (a preset or a custom colour) was stored, and the Settings
  swatches showed it, but every page painted the platform's default on
  load: the accent was fetched without the session, and without it the
  server answers with the platform's theme. The fetch now carries the
  session, and a custom colour is applied from the first paint instead of
  arriving a moment later.

### Changed

- **Appearance has explicit save buttons**: "Save Name" next to the company
  name and "Save Color" on the accent card, which confirms with "Color
  saved". The accent no longer rides a silent auto-save.

## [7.18.2] - 2026-10-06

### Changed

- **Audio cards wear the player's artwork.** The folder card and Quick Look
  for an audio file show the same picture the player does — the soft glow,
  the frosted circle with the note and the resting ring around it — in the
  app's accent colour, instead of a bare glyph on grey.
- The bottom-right upload banner says **"Uploading assets"**: video, audio
  and documents all go up through it now.

## [7.18.1] - 2026-10-06

### Fixed

- **Copied comments are credited to their original author.** Pasting a
  previous version's notes onto the current cut gave every copy the face
  (and, for a staff note, the name) of the person pasting — the client who
  wrote the note and the editor who answered both showed the admin's
  avatar. A copy now carries the original author's account: a guest's note
  shows the guest's initials, a colleague's note shows the colleague. Notes
  already copied before this fix keep the wrong face; delete them and paste
  again.

## [7.18.0] - 2026-10-05

### Added

- **Audio and document files can be uploaded.** `.mp3`, `.wav`, `.m4a` and
  `.aac` play in the player over a note-in-a-circle artwork, with the
  timeline and timecoded comments a video has; `.pdf`, `.txt` and `.docx`
  open in an in-page viewer (wheel zoom toward the centre with a smooth
  glide, click-and-drag pan with a rubber band so the page can never be
  dragged out of sight, ↑/↓ for pages, zoom back to fit on every page
  change, and a rubber band below 100% that springs back). Documents have no
  comments column, on the admin player and on share links alike. Cards carry
  the kind under the name — Audio, PDF, Text, Word — and documents stop at
  500 MB. None of the three kinds goes through the encoder; they are ready
  the moment the upload ends and stream the original.
- **A document's cover is the top of its first page**, where the title
  lives: the worker renders it (pdf.js for PDF, mammoth for Word, the first
  lines for text) right after the upload, and the folder fills it in without
  a refresh. "Regenerate thumbnail" works on documents too.
- **The audio player's ring moves with the music**: a circle of bars around
  the note follows the spectrum, with a soft halo that breathes on the bass,
  calibrated so a mastered track moves with the beat instead of pinning
  every bar at full length.
- **Quick Look for audio** is a compact card with the app's own play bar and
  a smooth playhead; Quick Look for a document shows its cover.

### Changed

- Audio is streamed through the app rather than redirected to the storage
  bucket, so the browser can read the sound for the ring (and keep playing
  it) on every storage backend.

## [7.17.10] - 2026-10-04

### Fixed

- **No more double scrollbars.** On the folder page the window grew a
  scrollbar of its own next to the content column's: elements positioned
  against an ancestor above the column escaped its clipping and stretched
  the document. The column is now the containing block for everything
  inside it, so on desktop only the column ever scrolls.

## [7.17.9] - 2026-10-04

### Fixed

- **The sidebar really stays put now.** 7.17.8's change was not enough on
  the live dashboard. From desktop widths up, the admin shell is exactly the
  height of the window and only the content column scrolls — the way
  Settings always worked — so the left menu and the top bar cannot move.
  Phones keep page scrolling.
- **Every scrollbar is the app's.** The thin, accent-coloured bar is now the
  default for every element and for the page itself, so no scrolling box
  can show the browser's grey bar again.

## [7.17.8] - 2026-10-04

### Fixed

- **The sidebar stays put while the dashboard scrolls.** On a dashboard
  taller than the screen the left menu scrolled away with the page and left
  a hole under it: the wrapper around sidebar and content carried an
  `overflow-x: hidden` that turned it into the sidebar's scroll container.
  The horizontal clamp now sits on the content column only.
- **Project cards are the same height.** The folders / videos / size line
  always reserves two lines, so a card whose stats fit on one line is as
  tall as a neighbour whose stats wrap onto two.

## [7.17.7] - 2026-10-04

### Changed

- **Compact counts on the project cards.** The dashboard shows
  "1.2k folders · 2.7k videos" instead of "1169 folders · 2668 videos";
  numbers under 1,000 stay exact, and the exact numbers remain in the
  tooltip. The table view's folder and video columns follow the same rule.

## [7.17.6] - 2026-10-02

### Added

- **Automatic deploys.** A release now reaches the server by itself: the tag
  builds the image, the release workflow moves `:latest`, and Watchtower on
  the TrueNAS box replaces the app and worker containers within five
  minutes — nobody edits the app in TrueNAS any more. `GET /api/health`
  reports the running `version` so a release can be confirmed live;
  `DEPLOY_TRUENAS.md` (in Romanian) documents the setup, the daily flow,
  rollback and troubleshooting.
- **Version and Feedback in the sidebar footer.** Under the account block,
  in its own section: the running version on the left, a Feedback button on
  the right. The round floating Feedback button remains on phones only.

### Changed

- **A click outside an open comment edit closes it when nothing changed,**
  as Cancel would; when the text was changed the click does nothing, as
  before. Clicks in the composer, in a menu or dialog, or while drawing
  never close the edit. Same for editing a reply.

## [7.17.5] - 2026-10-02

### Fixed

- **Editing a long comment no longer cuts off the end of the text.** The
  edit box was sized once to its content with the overflow hidden, so when
  that measurement came up short (seen on a phone) the last line was cut in
  half and there was no scrollbar to reach it. The box now grows with the
  text up to about 45% of the screen, then keeps that height and scrolls
  inside, with the app's thin scrollbar; the measurement checks itself and
  is redone when the box changes width or fonts finish loading. The inline
  reply box, which already scrolled past its ceiling, uses the same
  scrollbar.

## [7.17.4] - 2026-10-02

### Fixed

- **The comment composer's timecode chip scrolls away with the text.** On a
  comment long enough to make the box scroll, the text moved under a chip
  that stayed pinned to the top-left corner. The chip is a label for the
  first line, so it now travels with it: it moves up with the text, is cut
  off at the top edge of the box and is gone once the first line is, then
  comes back when the text is scrolled back, sent or cleared.
- **The composer uses the app's scrollbar.** It was the one text box still
  showing the browser's grey-on-white bar; it now has the same thin,
  accent-coloured bar as the comment list.

## [7.17.3] - 2026-10-02

### Fixed

- **The player's previous / next arrows walk the folder in the grid's
  order.** They sorted the videos plain alphabetically, whatever order the
  grid was set to, so with "Oldest → Newest" the first card opened with a
  "previous" arrow and "next" jumped to the alphabetical neighbour instead
  of the second card. The grid and the arrows now use one comparator
  (`compareBySortMode`), including the phone rule where the grid is always
  A→Z; the public share player keeps its alphabetical list.
- **Quick Look is as wide as the video, not as wide as its title.** Space
  on a 9:16 clip opened a wide window with black bars on both sides because
  the long filename wanted a single line. The window now takes exactly the
  width the video will have, and the title is fitted into it with the
  ellipsis in the middle — the first characters, "…", the last characters,
  as many as fit, refitted when the window is resized. The full name stays
  in the tooltip. Folder previews are unchanged.

## [7.17.2] - 2026-10-02

### Fixed

- **The invoice now counts the same storage the Billing page shows.** On
  2 October the page said $596.20 and Stripe collected $331.80: the users
  line matched, the storage line did not (318 GB billed against 2,962 GB
  shown). The page and the invoice are computed by two different
  processes — the web container and the worker container — and the rule
  deciding whether a company's pre-4.2.0 files (rows written before files
  carried a storage tag) count as FrameComment Server storage asked the
  process: an in-memory cache filled only by an org-1 Settings read, and
  the environment when that cache was empty. The web process had the
  company's chosen backend cached and counted 2.9 TB; the worker, restarted
  by the 7.17.1 deploy the evening before, still had an empty cache when the
  billing day came, read `STORAGE_PROVIDER=local` and left 2.6 TB out. The
  7.4.3 verification gate could not see it, because both of its
  recomputations run in the worker. Untagged files are counted
  unconditionally now — before tagging existed a file could only land on
  the operator's storage — so the two processes agree by construction. The
  worker logs the basis of every charge (users, GiB tagged + untagged, the
  formula), and a read-only command run inside the worker container
  reproduced the wrong total in seconds before the fix; the same command
  must print the page's total after it. The re-collection path is
  unchanged: refund in Stripe, then "Retry payment" on the Billing page
  opened with `?retry-payment=1`.

## [7.17.1] - 2026-10-01

### Security

- **Next.js updated to 16.3.8.** A critical advisory (remote code execution
  through `next/og`, which draws the link-preview image) was published
  against 16.2.0–16.3.5 and stopped the 7.17.0 image from building: the
  Dockerfile refuses to build with a critical vulnerability installed.
  7.17.1 is 7.17.0 with the patched Next.js; nodemailer and the DOM
  sanitizer moved to their patched releases in the same step. Four high
  nodemailer advisories remain — the fix is a major version and is a
  separate change.

## [7.17.0] - 2026-10-01

### Added

- **Esc works as Back.** On the player, Esc returns to the folder; in a
  folder, to the parent folder or the project; on a project or its
  analytics, one level up. It does so only when it had nothing else to
  close: with a menu, a dialog, Quick Look, the notification panel, the
  player settings, Compare, a drawing or a range edit open, Esc closes that
  first and the next press goes back. While typing in a field, or in
  fullscreen, Esc never leaves the page. Pages without a Back button are
  unchanged, and so is Project Settings, where Esc after an edit would throw
  unsaved changes away.

### Fixed

- **Editors are no longer notified about other people's videos.** The
  company-wide "New comment on …" push went to every enrolled device, so an
  editor's Mac rang for a client comment on a colleague's cut. It now reaches
  an editor (Editor, Senior Video Editor, Team Leader, Marketing, Producer)
  only for videos they uploaded; Owners, Admins and Project Managers keep
  receiving it for every video. The bell and its own push already worked
  this way.

## [7.16.2] - 2026-09-25

### Fixed

- **Clicking a notification on a Mac opens it.** Chrome on macOS 15 and
  later loses the click on notifications that stay on screen until clicked:
  Chrome comes to the front and the page is never told. Those notifications
  are drawn by a separate part of Chrome, and the click gets lost on the way
  back. Tested on a real Mac, the notification that stayed on screen did
  nothing when clicked, while the same notification as an ordinary banner
  opened on the first click. So on a Mac every FrameComment notification
  is now a banner: it slides into Notification Center after a few seconds,
  and clicking it there or on screen takes you to the comment or reply,
  highlighted. Windows and Android keep notifications that stay on screen.

### Added

- **The notification test shows whether your click arrived.** Settings →
  Notifications' test now has a fourth step that turns green when your click
  on the test notification reaches FrameComment, and a "Test as banner"
  button to compare the two notification styles on a device. The regular
  test keeps the style that stays on screen, so it will show when Chrome
  fixes the Mac bug.

## [7.16.1] - 2026-09-24

### Fixed

- **Clicking a comment notification on the Mac (or phone) lands on the
  comment, like clicking it in the bell.** The "New comment on …"
  notification carried the e-mail link, which goes through the sign-in page
  — and the sign-in page does not forward someone who is already signed in,
  so a click opened the login form instead of the comment. It now carries
  the same direct link as the bell. The click is also handled like a bell
  click: the FrameComment tab you are looking at comes to the front and
  moves to the video without reloading, the comment is selected, scrolled
  into view and pulses. Before, the first admin tab the browser listed —
  often one in the background — was reloaded. Notifications already waiting
  in Notification Center with the old link open the comment too.

### Added

- **Preview a video from inside a folder preview.** With a folder open in
  Quick Look (Space on a folder), click one of its videos and press Space:
  the video plays right there, in the same card the folder grid shows.
  The arrow keys step to the previous or next video of that folder, and
  Space or Esc goes back to the folder with the last video still selected —
  Space or Esc again closes it. Double-click still opens the video's page.

## [7.16.0] - 2026-09-24

### Changed

- **Only the author can edit a comment or a reply.** The Edit button on a
  comment, on a reply and in the right-click menu now appears only for the
  person who wrote it: for staff, the account that posted it; for a guest on
  a share link, the browser that left it. Until now any staff member could
  edit anyone's note. Delete is unchanged — staff can still remove any
  comment; removing a note is moderation, rewording it is authorship.

## [7.15.1] - 2026-09-23

### Changed

- **The .srt export is the editor's to-do list.** It now contains only the
  comments that are new on this cut and still open: notes carried over from
  an earlier version are left out, notes marked Done are left out, and
  replies no longer appear under a caption. The count next to the menu item
  shows the same set, so you know how many captions you get before you
  export.

## [7.15.0] - 2026-09-23

### Changed

- **Comments export as subtitles (.srt) instead of Premiere markers.** The
  comments menu's export now writes an .srt: one caption per comment at its
  exact moment, the author's name in front, replies underneath. Dropped on a
  caption track in Premiere Pro (File → Import), Resolve or any player, the
  notes are read over the picture at the moment they are about — which
  editors find easier than markers. A comment with no range stays on for four
  seconds and steps aside when the next one arrives, so captions never
  overlap; two notes on the same frame become one caption. The file is UTF-8
  with a byte-order mark and Windows line ends so Premiere reads ș and ț
  correctly. The Final Cut XML export is gone from the menu; importing
  Premiere markers (7.14.0) is unchanged.
- **The browser-notification test now names what can still hide a banner on
  a Mac.** Its third step lists the system-level causes in the order to
  check: a Focus mode (one switched on from the iPhone applies to the Mac,
  and Reduce Interruptions filters most third-party notifications), the
  "when mirroring or sharing the display" permission that is off by default,
  Chrome's own entry and scheduled summary in System Settings, and Chrome
  having to be running.

### Fixed

- **A notification about a comment lands with the comment in view.** Opening
  a "new comments" notification scrolled to the comment and then the list's
  own "jump to the newest comment" ran as it filled, cancelling that scroll
  midway — the target, usually the first card, ended half hidden under the
  top of the panel, ring and pulse out of sight. Replies sit mid-list, where
  the same collision still left the card visible, which is why highlights
  seemed to work for replies only. The jump now waits while a notification
  is landing, and the landing re-checks that the card is fully on screen.
- **Deleting a reply asks "Delete this reply?"**, not "Delete this comment?".

## [7.14.1] - 2026-09-23

### Fixed

- **A colleague's photo no longer turns into initials until you reload.**
  The comment list fetches each person's photo once per page and reuses it
  on every note — and it remembered a FAILED fetch the same way, for as long
  as the tab lived. One refused request, for any passing reason (a busy
  server, a token that expired in that second, a network blip, a deploy
  mid-request), meant initials for that person on every comment until a
  reload emptied the cache. A photo is still kept for the session, but "no
  photo" is now remembered for a minute and a refusal only for a few seconds,
  after which the list quietly asks again and the face appears by itself.
  A photo already on screen is never replaced by initials because a later
  payload forgot to say the person has one; and two routes that return
  comments with their author — the project route and the share page's
  comments route — now include the photo flag they used to leave out. A
  refusal is logged with its status so the next report can name the cause.

## [7.14.0] - 2026-09-22

### Added

- **Import Premiere Pro markers as comments.** The comments menu (the three
  dots, next to "Export markers for Premiere") now has "Import markers from
  Premiere…". Pick a Final Cut Pro 7 XML exported from Premiere Pro (File →
  Export → Final Cut Pro XML) and every marker on the sequence becomes a
  comment on the open video, at the marker's exact frame and in your name:
  the marker's name on the first line, its comment below, a marker with a
  duration as a ranged comment. A dialog shows what will happen before
  anything is posted — the file, the sequence and its frame rate, who the
  comments will be posted as, and what will be skipped: markers past the end
  of the video, empty markers, and markers identical to a comment already on
  the video, so importing the same file twice does not double the list.
  Frames are read at the sequence's own rate (29.97 and 23.976 included), so
  a 24 fps sequence lands on the right second of a 25 fps export. Clip
  markers and nested sequences are left alone. Admin only, like the export.

## [7.13.3] - 2026-09-22

### Fixed

- **No more "to exit full screen…" banner on Android phones.** That banner is
  the browser's own fullscreen notice — Chrome draws it over the bottom of
  the video whenever a page asks for fullscreen, and since it became a
  persistent snackbar this spring it stayed there for the whole clip. No page
  can hide it, so on Android the player now fills the screen by itself
  instead of asking the browser: the fullscreen button pins the player over
  the whole viewport with the same floating, auto-hiding controls, the Back
  gesture leaves fullscreen (not the page), rotating to landscape enters and
  rotating back leaves, and the end of the clip leaves as before. The trade:
  Chrome keeps its address bar and the system bars visible in this mode.
  iPhone, iPad and desktop are unchanged.
- **The share page's player now tracks playback it did not start.** Its
  play/pause/ended listeners were bound once, before the video element
  existed, so the Play icon stayed put when a clip was started from the lock
  screen and the end of a clip never left fullscreen there. They now bind
  when the element appears.

## [7.13.2] - 2026-09-21

### Changed

- **The arrival highlight pulses, and only on the thread.** Opening a comment
  from a notification now makes its accent ring breathe twice — bright, dim,
  bright, dim — over two seconds before settling into the steady selection;
  the single one-second fade of 7.13.1 was easy to miss under a scroll. Only
  the thread's card lights up: a notification about a reply lands on its
  thread, and the small reply box no longer gets a highlight of its own,
  which read as two competing highlights.

## [7.13.1] - 2026-09-21

### Fixed

- **A team member with a diacritic or an apostrophe in their name can comment
  again.** Posting a comment or a reply sends the author's name, and the
  server still checked it against the old watermark rule — plain letters,
  digits and a few marks — from the days the name was burned into the video.
  Watermarking has been off since 1.0.8, but the rule stayed, so anyone
  called Ștefan, Ionuț or Răzvan, or a client named O'Neil, got "Invalid
  characters in name" on every attempt, in every browser. Names are Unicode
  now; only angle brackets and control characters are refused, and the limit
  matches the Users page.
- **Opening a comment from a notification highlights it like a click does.**
  The deep link used to add a lift and a small scale beat, which read as a
  different highlight from the accent ring a clicked comment wears. It now
  selects the comment exactly the way a click does and adds a one-second glow
  in the same colour that fades and leaves the ring behind. Replies that are
  the target of "X replied to your comment" glow the same way.

### Changed

- **A carried-over note marked Done leaves the version.** A comment pasted in
  from an earlier cut is there so the editor sees, on the new version, what
  was said about the old one; once it is marked Done there it has served its
  purpose, and it used to stay in the list greyed out next to the fresh
  feedback. It now disappears from "All comments" and from the timeline pins
  of that version. Nothing is deleted: "Completed comments" still lists it,
  and marking it not done brings it straight back. A comment written on the
  version itself behaves as before — Done greys it, it does not vanish.
- **A "Copied comments" filter.** The comments menu (All / Incomplete /
  Completed) gains a fourth view listing only the notes carried over from
  another version, done or not — the place to review them, and to find a
  carried-over note that Done has removed from "All".

## [7.13.0] - 2026-09-18

### Added

- **Stack versions with a finger.** On a phone or tablet, hold a video card
  for a moment until it lifts, drag it over another video, and let go: it
  becomes that video's next version — the same layering a mouse drag does on
  a computer, which touch screens simply could not do (a finger either taps
  or scrolls; there is no drag). While you hold, the card dims, a small copy
  of its thumbnail rides above your fingertip, the card under it lights up
  with "New version", and the grid scrolls itself when you reach the top or
  bottom edge. A short tap still opens; moving straight away still scrolls.
  Multi-selections travel together, as with the mouse. Nothing changes for
  mouse users.
- **Drop a file on the comment box to attach it.** Dragging an image or a
  document over "Leave your comment" shows "Drop to attach" on the box
  itself and nowhere else; letting go uploads it as an attachment of the
  comment you are writing, the way pasting does.
- **Pasting an image works wherever you are on the page.** ⌘V with the
  cursor in the comment box attached an image before; now it also does so
  when the cursor is not in any text field — after a click on the video, on
  the timeline or on a comment — so the picture lands in the comment you
  are writing instead of nowhere. A paste into another text field (a reply,
  the search box) still belongs to that field.

### Fixed

- **Pasting a copied image file attaches it.** The paste reader accepted an
  image only by its MIME type, and a file copied in the Finder can arrive
  with that type empty, so the paste did nothing. Images are now recognised
  by type or by extension, from both lists a clipboard can carry.
- **No "Drop files to upload" over the video.** The full-page hint appeared
  on the player page too, where nothing uploads a dropped file as a video;
  it is no longer shown there, and in folders it steps aside while a drag is
  over the comment box.

## [7.12.0] - 2026-09-17

### Added

- **Links in comments are links.** A URL typed or pasted into a comment or a
  reply now shows in hyperlink blue, underlined, and opens when clicked — a
  link to the app itself in the same tab, anything else in a new one. The
  text is stored exactly as typed; the link is made when the comment is
  displayed, after sanitising, so only http(s) and www addresses can ever
  become one, and the comma or full stop after an address stays outside it.

### Fixed

- **"Regenerate thumbnail" works again after it has failed once.** The job
  is filed under a fixed id per video so a double-click cannot schedule it
  twice — but the queue treats a job that already finished or failed as
  "still there", and failed jobs are kept for a day. So after one failure,
  every click for the next 24 hours did nothing while the app reported
  success and the banner closed with "Thumbnail updated". A finished or
  failed job is now replaced; one still running is reported as already in
  progress.
- **Regenerating no longer downloads the whole master.** On a company whose
  storage is the FrameComment Server bucket, the job pulled the entire
  original into the worker's temporary disk to extract one frame — for a
  25-minute 4K interview that is tens of gigabytes, more than that disk
  holds, which is the likely reason such a video kept no cover. The job now
  reads the encoded 720p tier (or the next best one) and falls back to the
  original only when no tier exists yet; the log names the source and its
  size.
- **The thumbnail banner tells the truth.** It follows the job itself:
  "Waiting for the worker…", "Regenerating thumbnail…", and on failure the
  worker's own reason — instead of "Thumbnail updated" after a minute
  regardless. A card also retries its cover as soon as the row gets a new
  one, without a reload.

## [7.11.0] - 2026-09-16

### Changed

- **The comment thread's controls are icons, in one row, on every level.**
  A comment's row used to read "Edit  Reply" in small text at the bottom
  right, a reply kept its Reply / pencil / bin up in its header next to the
  author's name, and the corner of each comment showed its number ("#3")
  until it was resolved. Now: every comment and every reply carries the
  same four icons under its text, bottom right — 👍, Reply, Edit, Delete —
  each a 28 px target a thumb can hit. Edit and Delete appear for admins and
  for the author, as before, and Delete still asks first.
- **👍 is a one-tap reply.** Tapping it posts a reply that says "👍" (or
  "@Name 👍" when tapped under someone's reply) straight into the thread —
  no composer, no Send. It is a real reply, so whoever wrote the note gets
  the same bell and push as for any other answer.
- **The corner of a comment is the Done tick.** Hollow while the comment is
  open, green once done, and a tap flips it either way — marking a note done
  no longer requires knowing about the right-click menu. The sequence number
  is no longer printed; the order itself is unchanged (sorting, exports and
  the batch menu are as they were) and still shows in the tick's tooltip.

## [7.10.1] - 2026-09-16

### Fixed

- **A tab left open across an update recovers by itself.** Every release
  replaces the app's JavaScript files, whose names carry the build hash. A
  page opened before the update — a share link left in a phone's browser,
  say — still holds the old page, and the first time it lazily needs a file
  it has not loaded yet it asks for one that no longer exists: "Loading
  chunk 685 failed", presented as "Something broke on this screen". Nothing
  was broken; the page was old. The error screen now recognises that case
  and reloads once, automatically, with "Updating to the latest version…";
  a second failure inside a minute shows the card with the reason and a
  Reload button instead, so a genuinely missing file cannot become a reload
  loop. The service worker no longer intercepts page requests at all — its
  pass-through `fetch` handler cached nothing and only added a way for a
  load to fail on iOS — it exists for push notifications.
- **The player controls fit on a phone.** Since Loop arrived the left group
  held five controls, and on an iPhone it ran under the time display: the
  1x pill sat on the minutes, the speaker on the slash. Below the small
  breakpoint the buttons are tighter, Reverse is hidden (it is a J/L
  keyboard control that shuttles frames), the two groups are sized by their
  content instead of being handed equal halves of the bar, and a long time
  label (HH:MM:SS:FF, or an hour-long clip) shows only the current time
  there. Desktop is unchanged, with the time still dead centre.
- **The iPhone lock screen shows the video, not the app icon.** While a video
  played, the Now Playing card read "FrameComment" over the logomark. The
  player now tells the system what is playing — the video's name, the
  project, and its thumbnail as artwork — the way YouTube does.

## [7.10.0] - 2026-09-16

### Added

- **The upload and encoding banners are yours alone.** The bottom-right
  "Uploading videos" and "Encoding tiers" banners were company-wide: every
  person on the team got one — with a Cancel control in it — for whatever a
  colleague happened to be uploading. They now show only the videos the
  signed-in person uploaded, with counts computed for that person, and they
  say "All uploads complete" when YOUR uploads finish, not the company's. The
  cards in the folder are unchanged: a colleague's upload still shows its
  progress bar on its card for everyone, because the status list itself is
  still company-wide — each row now simply says whose it is. A reprocess or
  a speed change re-encodes an existing video, so that banner goes to the
  person who originally uploaded it.

### Fixed

- **Comment text wraps under the timecode chip again, and an emoji on the
  second line no longer collides with it.** The second line of a comment in
  the composer was meant to start below the chip since 7.8.0, which set 24 px
  lines; that line height never applied on desktop — the base text box
  re-declares its own at the small breakpoint and won — so the lines stayed
  20 px, the second line began under the chip and an emoji opening it sat
  half beneath the timecode. 7.9.1 mistook the cause and pushed the whole
  text into a block beside the chip. The line height is now set directly on
  the element at every width, the text starts beside the chip and wraps
  underneath it like the posted comment does, and the second line clears
  the chip with room for an emoji.
- **Lists in comments behave like lists while you type.** Typing "1." and a
  space at the start of a line indents the item, Shift+Enter continues with
  "2." (and renumbers what follows), Shift+Enter on an empty item below
  another item ends the list, and Backspace straight after a fresh "1. "
  removes it again. A lone "1. " followed by Shift+Enter used to be read as
  "end the list" and vanished — which is exactly how the feature was tried,
  and why it looked like Shift+Enter did nothing; it now continues to "2.".
  The reply box gets the same keys; it had no list behaviour at all. Posted
  comments still render as real numbered and bulleted lists.

## [7.9.1] - 2026-09-14

### Fixed

- **Two videos with the same name open the right one.** An editor uploaded a
  4:5 and a 9:16 cut with identical filenames. Since 6.1.0 they are two
  separate stacks and two cards — hover, the aspect tag and the Space preview
  all belonged to the card — but a double-click navigated by NAME, and the
  player page keys its groups by display name, calling the second stack
  "<name> (2)": the plain name resolved to whichever stack owned it, and the
  9:16 opened from the 4:5 card. The grid and the table now send the stable
  id of the card's latest version, the player page resolves the group by id
  first and no longer settles on the name before it has looked, and the
  public share page understands `?videoId=` the same way. E-mail and push
  deep links carry the id too (the queue always had it; it never reached the
  link), and the project's share dialog groups versions by stack instead of
  by name, so it no longer merges two same-named assets into one list.
- **The hover preview on the timeline shows up on long clips.** The sprite
  with the frames was fetched only on the first hover, being a CSS
  background; on a long clip it is a 20×20 grid at 3840×2160 and the box sat
  black until it landed — or showed nothing if the cursor had already moved
  on. It is fetched the moment the controls know its URL, so the first hover
  shows a frame. If it cannot load (a signed URL past its lifetime after a
  long session is the likely cause) the preview falls back to the timecode
  badge and says so in the console, instead of an empty black frame.
- **The yellow range handles step aside during playback.** The composer's
  ball rode along with the playhead while the clip played, reading as a
  second, yellow playhead. Both handles (the composer's and the one on a
  selected comment's range) are hidden while playing and reappear the
  instant playback pauses, with no fade; dragging and range-edit keep them.
- **Nothing sits under the timecode chip in the composer any more.** The
  second line of a comment started at the left edge, directly under the chip,
  and an emoji opening that line sat wedged beneath the timecode. The chip
  now owns a narrow gutter and the text is a block beside it on every line.

### Internal

- `VideoCard.onOpen` / `FolderBrowserTable.onOpenVideo` pass `(name,
  videoId)`; `buildTimecodeDeepLink` / `buildAdminTimecodeDeepLink` accept
  `videoId`; the e-mail item type carries it; `ProjectActions` uses
  `groupByStack`. CLAUDE.md records the "every player link carries the id"
  rule. Verified: tsc 0 errors; eslint with no new problems (the composer's
  twelve rules-of-hooks errors predate this release); in a browser, a public
  share link with a wrong name and a valid id opened the right video, the
  composer measured a 53 px gutter with no first-line indent, and the sprite
  request left at page load before any hover.

## [7.9.0] - 2026-09-13

### Added

- **Loop.** A Loop button sits to the right of Play, the same size as Play
  and Reverse, off by default and lit with the accent colour when on. It
  flips the video element's own `loop` flag, so the clip wraps without a
  seam.
- **Compare picks up where you were, and keeps playing.** Opening Compare
  used to put two paused players at 0:00 on top of a main clip that kept
  playing underneath — the reviewer lost their place and heard two
  soundtracks. Now the main player pauses, both sides start at the same
  time and speed, playing if it was playing, and closing Compare (Escape or
  the X) returns the main player to the exact moment compare left off, in
  the same state.

### Fixed

- **The encoding banner counts right from the first second.** Four HD+
  uploads read "2 / 8", then "4 / 12", then "25 / 27". Two things were wrong:
  - The total grew as the worker reached each file, because a video's tier
    ladder was decided only by `prepare-video` and counted as zero until
    then. The browser now reads the file's pixel dimensions before uploading,
    `/api/videos` stores them, and the status API predicts the ladder with the
    very function the worker uses — extracted into `src/lib/tier-ladder.ts`,
    so what the banner announces is what the worker will do. A file the
    browser cannot decode falls back to the project's cap; the worker corrects
    that one case when it probes.
  - The jump to 25 / 27 was double counting. After its first tier a video was
    listed only while one of its jobs was ACTIVE; between two tiers, waiting
    for a free slot, it vanished for a poll, the banner folded its whole
    ladder into "done", then counted it again when it came back — every
    transition added phantom tiers. The status API now keeps READY rows whose
    ladder is unfinished, and the tally holds a vanished video for two polls
    with its last numbers: a flicker resumes without double counting, a real
    finish folds once, and the header never moves backwards.

### Internal

- New: `src/lib/tier-ladder.ts` (`planTierSlugs`, `predictTierSlugs`),
  `src/lib/tier-tally.ts` (`tallyStep`, `tallyLive`),
  `src/lib/video-dimensions.ts` (`probeVideoDimensions`). The processing
  status response carries `plannedTiersPredicted`; the banner reads the real
  ladder when present and the prediction otherwise. `VideoComparison` takes
  `initialTime`, `autoPlay`, `initialPlaybackSpeed` and reports
  `{ time, playing }` on close; `CustomVideoControls` takes
  `loopActive` / `onToggleLoop`. CLAUDE.md records the one-function ladder
  rule and the grace-based tally.
- Verified: 228 ladder cases identical between the worker's decision and the
  pure function (three aspect ratios × nineteen short sides × four caps);
  prediction and tally cases including the flicker, the finish and a stopped
  video; tsc 0 errors; eslint with no new warnings (the five reported predate
  this release); the new status query run against the local database; in a
  browser, the Loop button sits right of Play at the same 36 px, toggles the
  element's `loop`, and Compare opened both sides at exactly the main
  player's second and handed the same second back on Escape. Not verifiable
  from the sandbox: the "keeps playing" half of the handoff (media does not
  start in its hidden browser) — it uses the same play calls Compare's own
  Play button does.

## [7.8.4] - 2026-09-12

### Changed

- **Push notifications stay on screen until read, and arrive at once.**
  Every notification now carries `requireInteraction: true`, so it waits to
  be clicked or dismissed instead of sliding away after a few seconds — on
  macOS Chrome delivers such notifications through its "alerts" helper,
  which keeps them visible whatever Banners/Alerts style Chrome itself is
  set to. Each one is stamped with the time it happened. Every push is sent
  with `urgency: high` (RFC 8030): the push service delivers it immediately,
  including to a phone that is saving power, rather than batching it with
  the next low-priority wake-up.
  - Stated plainly: a "Time Sensitive" interruption level that pierces
    Focus mode exists only for native iPhone/Mac apps; no platform exposes it
    to web notifications. Persistent + immediate + sound is the ceiling for
    web push, and it is what this release sets.

### Internal

- The service worker honours `requireInteraction` and `timestamp` from the
  payload (defaults: persistent, now); `sendToSubscription` stamps both and
  passes `urgency: 'high'` per call. CLAUDE.md records the rule. Verified:
  service worker syntax, tsc 0 errors, eslint clean, push formatting cases,
  and a real test push with the new options accepted by the push service
  with HTTP 201.

## [7.8.3] - 2026-09-12

### Changed

- **Push notifications are about comments, and nothing else.** Every
  enrolled device now receives every client comment — the video in the
  title, the author and a line of the comment in the body — plus the person's
  own bell notifications (feedback on their cuts, replies to them, cuts sent
  to them). The other company-wide events (share opened, admin login,
  uploads, security alerts, deadlines) are not pushed to anyone. Devices
  enrolled from the entry bar start this way, and the migration
  `push_comments_only` sets every existing device to exactly that and
  changes the column default — no device ever had its list chosen by a
  person, because the screen for it had been hidden since 3.0.0.
  - One notification per video: every push about a video's comments — the
    bell's "new comments" and "replied to you", and the company-wide client
    comment — shares the tag `comments:<videoId>`, so a person who is both
    the uploader and on the company-wide list gets one banner, the later
    replacing the earlier, instead of two for the same comment.
- **Settings → Notifications is hidden again**, the 7.8.1 test button with
  it: with every device receiving the same thing there is nothing left to
  configure. `/admin/settings?section=notifications` still opens the section
  as a debugging door (devices, rename, the three-step test).

### Internal

- Entry-bar copy updated (client comments, replies, cuts sent to you; no
  pointer to a hidden Settings page). CLAUDE.md records the comments-only
  rule and the shared tag.
- Verified: tsc 0 errors, eslint clean; the push formatting cases updated
  for the shared tag; the migration applied to the local database (the one
  device row → `{CLIENT_COMMENT}`, column default changed) and
  `prisma migrate diff` from that database to the schema shows no line for
  the column — only the long-standing staged-migration noise.

## [7.8.2] - 2026-09-12

### Fixed

- **Settings → Notifications is back, for browser push.** The 7.8.1 test
  button was unreachable: the Notifications entry had been removed from the
  Settings sidebar in 3.0.0 ("no managed delivery infrastructure yet") and
  `?section=notifications` was not accepted either, so the whole section —
  and with it the only place to see one's push devices, rename them, pick
  company-wide events and run the test — could not be opened from anywhere.
  Browser push needs no infrastructure of ours (the VAPID keys are the
  company's own, delivery is the browser vendor's), so the entry returns for
  the Browser tab alone; the Email and External tabs stay hidden exactly as
  before, and the section shows no tab strip when it has one tab.
  `?section=notifications` deep-links to it. Owners and Admins only, like
  every Settings page; other roles enrol from the entry bar.

## [7.8.1] - 2026-09-12

### Fixed

- **Push notifications appear on macOS.** Since 7.7.0 every push reported
  "delivered" by the push service and nothing ever showed on a Mac — no
  banner, no entry in Notification Center, no error anywhere, with Chrome's
  site permission and the system's permission for Chrome both on. The cause
  was the icon: every payload pointed at `/brand/icon-192.svg`, and Chrome on
  macOS hands notifications to the system, which accepts only raster images
  as attachments and drops the whole notification for an SVG. Dragos's own
  A/B on another site was the tell — "service worker, no icon" showed, the
  variant with an SVG icon did not. A new `/brand/icon-192.png` route renders
  the logomark with sharp from the same SVG the favicon uses (accent colour
  included), every payload and the service worker's default use it, and the
  default badge is gone (Android paints a badge as a white silhouette; a
  coloured logomark there is a blob). The first push with the PNG icon, sent
  through the local server at 14:00, was the first one to show on Dragos's
  Mac.
- **Push text mirrors the bell and quotes the comment.** "New comments on
  {video}" with "{author}: {a line of the comment}", and "{author} replied to
  your comment" with "{video}: {a line of the reply}". For this the row that
  opens a review round now stores the id of the comment that opened it
  (6.14.0's `commentId`, previously set only for replies), so the bell also
  lands on that comment when clicked. One notification per video and round,
  exactly the bell's rule: the push fires when the bell row is created or
  bumped, and a newer one for the same video replaces the older on the
  device instead of stacking.

### Added

- **Test notification button** in Settings → Notifications → Browser → This
  device, reporting the three steps of a test as they happen: accepted by the
  push service (with the HTTP code, or the service's refusal), received by
  this browser (the service worker now posts `fc:push-received` to open pages
  the moment a push arrives), and shown — with the precise place to look when
  a step fails: `chrome://gcm-internals` and its Connection State when the
  browser never receives what the service accepted (managed Macs, VPNs, a
  second copy of Chrome holding the subscription), System Settings →
  Notifications → Google Chrome and Focus when the browser received it and
  nothing was drawn. Temporary by agreement: once push is confirmed working
  it can be hidden without removing the plumbing, the way Retry payment was.

### Internal

- `/api/push/test` returns the push service's `statusCode` (502 when the
  service refuses); `sendToSubscription` returns it too and logs the
  service's response body — the number alone never said why. The service
  worker falls back to a plain notification if the full option set is
  refused, so a silent failure cannot hide there again. CLAUDE.md records
  the PNG rule.
- Verified: tsc 0 errors, eslint clean, service worker syntax checked, 30
  cases on the push formatting (snippets, one-line collapse, 120-char cut,
  PNG icon, no badge); the PNG route renders and serves a 192×192 logomark;
  under the restricted `framecomment_app` role the subscribe upsert and the
  bell send both work in the request's organisation context; three real
  pushes to Dragos's Chrome were accepted by the push service with HTTP 201.
  Not verifiable from the sandbox: the receipt indicator in Settings (its
  browser blocks service workers).

## [7.8.0] - 2026-09-09

### Added

- **Export markers for Premiere.** The three-dot menu next to Copy / Paste
  comments has a third entry: it downloads a Final Cut Pro 7 XML file that
  Premiere Pro imports (File → Import) as a sequence named after the cut, with
  one marker per comment at the comment's frame — the author and the first
  line as the marker name, the full text and the replies as the marker
  comment, ranged comments as markers with a duration. The same markers sit on
  the clip inside the sequence so they can be copied onto the real timeline.
  The referenced media is offline on purpose (we cannot know the editor's
  local path); relinking is one click and the markers do not depend on it.
  Frame numbers go through the player's own timecode arithmetic, drop-frame
  included. Admin view only; images have no timeline and get no entry.
- **Lists in comments.** Type "1. " and press Shift+Enter: the next line
  starts with "2. ", and any numbered lines that follow are renumbered;
  Shift+Enter on an empty item ends the list. "- " bullets do the same. The
  composer is a plain text box, so the indent shows where it can: the posted
  comment renders those lines as a real numbered or bulleted list, with the
  hanging indent. The text is stored exactly as typed — copy, paste, e-mail
  and the Premiere export keep seeing "1. …".

### Fixed

- **Clicking a notification lands on the comment again, highlight included.**
  Three things had broken the promise made in 6.14.0, and they hid behind each
  other:
  - Inside the review page, a bell click is a client-side navigation: the
    query string changes, the page does not remount — and every URL-derived
    value was read once, at mount. The focused comment stayed the first one
    ever targeted, the active video stayed the one already open; the click
    looked like nothing happened, sometimes not even the right video. The
    same link from the Projects page worked, because that mounts fresh. The
    page now follows the URL while mounted: the comment, the video group and
    the exact version inside a stack (a note on v2 of three cuts was never in
    the visible list before — the player opened the group at its first cut).
    Clicking the same notification twice tells the comments panel directly,
    since the URL does not change at all.
  - A notification opened from a push loads the page from scratch, and the
    comments arrive after the project and the video have resolved — routinely
    later than the 1.3 s the scroll-to-comment used to wait. Worse, the id was
    latched before the first attempt, so when the comments finally landed the
    retry was skipped. It now latches only once the card is found and keeps
    trying as comments arrive.
  - A reply had no anchor at all, so "X replied to your comment" could never
    scroll to X's reply. Replies are anchored like cards and get the same
    selection and pulse.
- **A notification opened from a push is marked read.** The bell marked a row
  read when clicked, but a push opens the page straight from the operating
  system and never passes through the bell — the row stayed unread and the
  badge kept counting it. The link now carries the notification id and the
  review page marks it read on arrival (idempotent, so the bell path doing it
  twice costs nothing).
- **Re-registering a push device kept its name and switches** (7.7.1 shipped
  the fix; noted here because the same batch of testing found it).
- **An emoji on the composer's second line no longer sits under the timecode
  chip.** The chip is 20.5 px tall and reaches 22.5 px down; with 19 px lines
  the second line began underneath it, and an emoji — taller than a letter —
  was drawn half under the chip. Lines are 24 px now.

### Internal

- New: `src/lib/premiere-markers.ts` (pure XML builder, `fpsToRate`,
  `timecodeToFrame`, `commentPlainText`), `src/lib/comment-lists.ts`
  (`continueListOnNewline`, `plainTextListsToHtml`). `notificationDeepLink`
  takes an optional `notificationId`; the review page follows
  `urlTargetVideoName` and `urlVideoId` while mounted and fires the existing
  `selectVideoVersion` / `selectVideoForComments` events for the version;
  `handleVideoSelect` drops a deep link's `videoId`, `comment` and
  `notification` params when the reviewer picks another video, so a stale id
  no longer wins over the chosen name on reload. CommentSection's focus
  routine is one function reached by the prop and by the `comment:focus`
  window event.
- Verified: tsc 0 errors, eslint clean on new files (the composer's 12
  rules-of-hooks errors predate this release and are untouched); 40 cases
  against the pure functions; the generated XML parsed by a standard XML
  parser (sequence and clip markers, sorted, ranges, escaping); in a browser
  on the public share page — a full page load with a deep link to a reply
  selected and pulsed the reply, a client-side query change (no reload)
  moved the selection to the new comment, the `comment:focus` event lit the
  same card twice in a row, list text rendered as `<ol>`/`<ul>`, Shift+Enter
  continued and ended a list, the composer's line height measured 24 px. Not
  verifiable from the sandbox: the import in Premiere Pro itself, and the
  admin-only video-group / version follow (no sign-in from the sandbox).

## [7.7.1] - 2026-09-09

### Fixed

- **Enabling notifications failed on production with "Could not enable
  notifications on this device."** The browser prompt appeared and "Allow"
  was pressed; the failure came one step later, when the page asked the
  server for the VAPID public key and `/api/push/vapid-public-key` answered
  500. The route was public ("anyone can request the public key"), so it ran
  with no session and therefore no organisation context; the RLS-armed client
  then ran the Settings lookup unarmed, row-level security hid the company's
  row, `getOrCreateVapidKeys` concluded there were no keys, tried to insert a
  fresh pair, and the insert was refused. Locally the database is a
  superuser, RLS filters nothing, and the same code returns the key — the
  asymmetry CLAUDE.md warns about. This has been the state of push enabling
  since the RLS flip: the Settings → Browser → Enable button failed the same
  way; the 7.7.0 entry bar merely put the button in front of everyone.
  - The route now requires a signed-in staff session, which arms the
    caller's organisation. That is also the correct answer for a
    multi-company instance: keys are per company, and an unauthenticated
    route could only ever have handed out org-1's key.
  - The bar appends the server's own message to its error line, so the next
    failure names itself instead of hiding behind the generic text.
  - Reproduced before the fix and verified after it against the local
    database as the restricted `framecomment_app` role: unarmed, the lookup
    fails exactly like production; inside the organisation context it
    returns the stored key. CLAUDE.md documents how to run that check, and
    the `runWithOrgContext` trap it surfaced (a lazy PrismaPromise returned
    from the callback executes outside the context; the callback must await
    its queries).

## [7.7.0] - 2026-09-09

### Added

- **The app now offers to notify you the moment you enter it.** Every team
  member arriving in the admin sees a bar at the top — "Get notified when
  something needs you" — and one click on **Enable notifications** opens the
  browser's own permission prompt; on "Allow" the device subscribes itself.
  No more Settings → Notifications → Browser → Enable: web push has existed
  since 3.x, and that path is the reason almost nobody was on the list.
  "Not now" keeps the bar away for a week. A browser where permission is
  already granted but the device is not registered (fresh login, cleared site
  data) is subscribed quietly, with no bar at all. Blocked notifications, or
  Disable pressed in Settings, keep the bar away for good — Settings already
  explains how to change either.
  - Why a bar and not the browser prompt on page load: Safari and Firefox
    ignore `Notification.requestPermission()` outside a user gesture, and
    Chrome demotes sites that ask on load to a "quiet" prompt most people
    never notice. One click is the only way the native prompt reliably
    appears everywhere.
  - iPhone and iPad: Safari delivers web push only to sites added to the
    Home Screen. In a plain Safari tab the bar names exactly that step
    instead of staying silent.
- **What lands in the bell now lands on your phone.** Every bell notification
  — new feedback on a cut you uploaded, someone replying to your comment, a
  cut sent to you, the founder answering your feedback — is also delivered
  as a push to every device you enrolled, and clicking it opens the same
  page the bell row opens, comment included (through /login and back when
  the browser is signed out, per 7.5.0). Until now those rows lived only in
  the bell, so a phone in a pocket learned nothing until the app was opened.
  Devices enrolled by the bar get these and nothing else; the company-wide
  events (share link opened, admin login, client comments on every project,
  uploads, security alerts, deadlines) stay opt-in per device in Settings,
  exactly as before — a team of thirty enrolled into every event would turn
  notifications off within a day. Settings says so next to the switches.

### Fixed

- **Re-subscribing a device no longer resets it.** Registering a device the
  server already knew (the same browser enabling again) overwrote the
  company-wide event switches with "everything on" and replaced the name the
  owner typed with the user-agent guess. Both now survive; the switches
  change only when the request says so.
- **VAPID signing details are passed per send** instead of through
  web-push's module-global `setVapidDetails`. Keys are per company, and with
  the bell mirror a request can push on behalf of a company other than the
  one it is browsing as (the founder answering feedback). Two sends racing
  through a global setter could sign one company's push with another's key
  and fail with a signature error; per-call details cannot race.

### Internal

- New: `src/lib/push-enrollment.ts` (the pure ask / subscribe quietly / stay
  silent decision), `src/lib/push-client.ts` (browser plumbing shared by the
  bar and Settings), `src/lib/notification-links.ts` (the bell's deep link,
  now shared with the server so push and row cannot drift), and
  `src/components/PushEnrollmentBanner.tsx`. `publishNotification` mirrors
  every bell row via `sendBellPush`; a caller outside the recipient's org
  context passes `{ organizationId }`, because the RLS-armed lookup would
  otherwise match zero devices, silently — the founder's feedback reply is
  that caller. CLAUDE.md records the rule. No schema change, no migration.
- Verified: tsc 0 errors and eslint clean on every touched file; 30 cases
  against the real decision, iOS-hint, deep-link and payload functions; and
  the real `sendBellPush` against the local database with a fake Mozilla
  endpoint — the push service answered with the expiry code and the row was
  removed, both directly and inside the founder's org-context wrapper. Left
  for the manual test: the bar and a real push in a browser (the sandbox
  cannot sign in, and its browser blocks service workers).

## [7.6.3] - 2026-09-09

### Security

- **Next.js 16.2.11 → 16.3.4, and every other compatible dependency fix.**
  The 7.6.2 image never built: the Dockerfile's audit gate
  (`npm audit --audit-level=critical`) failed the build on a CRITICAL
  advisory against Next.js — unauthenticated RCE in the Image Optimization
  API via AVIF (GHSA-2xp9-vwfh-vxw4), plus a Windows-only one — which is
  exactly the job that gate exists to do. `npm audit fix` without `--force`
  resolved it and nine more: nodemailer 9.1.1 (four HIGHs, including
  recipient-domain validation bypasses — real ones for an app that sends
  mail), sharp 0.35.4, postcss, undici, js-yaml, nanoid, dompurify,
  @simplewebauthn/server. All within the version ranges `package.json`
  already declared; `package.json` itself is unchanged. The one advisory
  left is `deepmerge-ts` under `@prisma/config`, whose only fix is a
  breaking downgrade to prisma 6.12 — HIGH, not critical, so the gate
  passes; the Dockerfile comment records why the gate cannot yet be
  re-tightened to `high`.
  - Verified before tagging: the gate run exactly as the Dockerfile runs it
    exits 0; `npm ci --dry-run` confirms the lockfile is in sync; the
    lockfile carries the linux/amd64 binaries for next and sharp at the
    new versions; tsc 0 errors; and a full `next build --webpack` with the
    Dockerfile's environment succeeds (31/31 pages) in an isolated
    worktree.
  - This release carries 7.6.2's changes into a published image: native HLS
    on iPhone/iPad Safari so AirPlay sends the picture, and the Play-on-TV
    button.

## [7.6.2] - 2026-09-09

### Fixed

- **AirPlay from an iPhone sends the picture, not just the sound.** Casting a
  video to a TV played audio only. The player assumed iPhones had no Media
  Source Extensions and would fall back to native `<video src=master.m3u8>`
  — true until iOS 17.1 (October 2023), when Safari shipped
  ManagedMediaSource and hls.js 1.5+ started using it, so `Hls.isSupported()`
  became true on the phone and hls.js quietly took over the very element
  whose native `src` was already set. An MSE stream is a blob assembled
  inside the browser with no URL a television can fetch, so AirPlay handed
  the TV nothing but decoded sound. iPhone and iPad Safari now play HLS
  natively — hls.js's own README recommends exactly that for modern Safari —
  and the TV fetches the tokenized playlist itself (the HLS route already
  accepts it: admin tokens skip the session check, share tokens carry their
  session in the token, and there is no referer check). The fingerprint is
  UA-free and deliberately narrow: iOS exposes only ManagedMediaSource,
  iPadOS exposes both but reports touch points; macOS Safari, Chrome and
  Android are untouched, so the studio's pinned-quality menu stays where it
  is. (`src/lib/native-hls.ts`)

### Added

- **"Play on TV" in the player bar**, left of Fullscreen — the AirPlay picker
  on Safari, the Cast prompt on Chrome/Android — rendered only while a
  device is actually available, so a desk with no TV never sees a dead
  button. No screen mirroring needed: the TV plays the stream itself, at its
  own quality, and the phone stays free.

## [7.6.1] - 2026-09-03

### Fixed

- **Reverse actually moves the picture.** 7.6.0's shuttle issued a seek on
  every tick that owed a frame and never waited for one to finish. A
  backward seek on H.264 decodes from the previous keyframe up to the target
  — up to a whole GOP per step — so 25 of them a second saturated the
  decoder: the `currentTime` attribute kept moving (and the timeline with
  it) while no frame was ever presented, and the picture froze on the frame
  where reverse began. The shuttle is now paced by seek COMPLETION: exactly
  one seek in flight, the next only after `seeked` (with a watchdog for the
  rare seek that never reports back). Elapsed time keeps accruing meanwhile
  as debt, so the next step skips however many frames the clock says —
  real-time speed on average, every visible frame a rendered one. The debt
  is capped at half a second, so a decoder that cannot keep up makes
  reverse run slower rather than lurch. Smoothness is whatever the decoder
  sustains (choppier on long-GOP HLS), but moving. Simulated against fast,
  slow and hopeless decoders; the conservation law `distance travelled +
  debt in flight = speed × time` holds to the frame.

### Changed

- **K and Space part ways.** K is now "back to 1x, forwards, and toggle":
  whatever the speed, in or out of reverse, K returns to 1x — stopping
  anything that was moving (2x forwards or the reverse shuttle), or starting
  a paused clip forwards. Space is play/pause and nothing else (it already
  stopped touching the speed in 7.5.1). One key that normalises and stops,
  one key that only stops.

## [7.6.0] - 2026-09-03

### Added

- **Reverse playback.** A rewind button sits to the left of Play, and the
  speed ladder now continues below its bottom rung into reverse, the way a
  shuttle control does: at 1x, J goes to 0.5x; J again goes into reverse (1x
  backwards); L out of reverse returns to 0.5x forwards and keeps playing if
  the shuttle was running. Space and the play button pause and resume the
  backward motion without leaving reverse; the reverse button, the speed
  menu and Ctrl+/ leave it; reaching 0 leaves it too. A hand on the timeline
  pauses the shuttle so a drag never fights it for the playhead. While in
  reverse the speed pill reads "⏪ 1x".
  - Browsers ignore a negative `playbackRate` on `<video>`, so reverse is
    done the way Frame.io and Resolve do it: the element stays paused and a
    frame-stepping loop walks `currentTime` backwards at the clip's frame
    rate — 25 seeks a second on a 25fps clip, never 60 — carrying the
    fractional remainder so wall-clock speed stays exact when a seek runs
    late. Silent by nature. The step is clamped to a quarter second per tick
    because `requestAnimationFrame` stops in a hidden tab; without the clamp
    the first frame after switching back would have carried minutes of
    "elapsed" time and teleported the playhead to 0. The arithmetic lives in
    `advanceShuttle` (lib/video-speed) so the simulation runs the same code.
- **0.5x is back on the speed ladder** (0.5 · 1 · 1.1 · 1.15 · 1.2 · 1.25 ·
  1.5 · 2 · 4). It is a viewing speed only: the Save button does not offer
  0.5x, because the rewrite pins the source frame rate and a 0.5x master
  would be slow motion by frame duplication — a stuttering deliverable
  nobody asked for. A real slow-mo export needs interpolation, not a flag.

## [7.5.1] - 2026-09-03

### Fixed

- **A chosen playback speed stays chosen.** Two separate causes, both real:
  - Space (and K) reset the speed to 1x on pause. That was deliberate in
    6.9.0 — "stopping means back to normal" — and wrong in two directions:
    the mouse play/pause button never did it, so the same action behaved
    differently depending on how you triggered it, and since 7.5.0 a speed
    is a decision about the clip (you can save it into the file) rather
    than a scrubbing accident. Pausing at 2x to write a note now resumes
    at 2x.
  - The speed silently fell back to 1x whenever the player reloaded its
    source — a quality switch, an HLS master re-attach, a version swap —
    while the pill kept claiming the chosen speed. Verified in a browser
    rather than reasoned about: setting `playbackRate = 2` and then calling
    `load()` (or swapping `src`) leaves the element at 1x, because the HTML
    media load algorithm restores the rate from `defaultPlaybackRate`.
    Both properties are now written, and the rate is re-applied on
    `loadedmetadata` / `canplay` / `ratechange` — the last one because
    hls.js and Safari's native HLS touch the rate themselves in some
    recovery paths, and this is the only place that knows what the user
    actually picked. Seeking and pausing never reset it on their own, so
    the arrow keys were only ever a symptom of this.
- `Ctrl+,` / `Ctrl+.` walk the speed ladder instead of stepping by 0.25.
  Their old arithmetic could land on speeds that stopped existing in 7.5.0
  — 0.75x (slowdowns are gone) or 1.75x (never on the ladder) — which the
  menu cannot show as active and the Save button cannot write into a file.
- The "Press Enter to send & Shift+Enter for new line" hint under the
  comment box is no longer selectable. It is a keyboard hint, not content,
  and it sits directly under the textarea — a drag that starts a hair too
  low highlighted the instructions instead of the words being selected.

## [7.5.0] - 2026-09-03

### Added

- **Save a playback speed INTO the video.** The player's speed menu is now
  1x · 1.1x · 1.15x · 1.2x · 1.25x · 1.5x · 2x · 4x (no slowdowns, 4x tops),
  and picking anything but 1x reveals a Save button between the speed pill
  and the volume. Save opens a short, blunt warning — the video is re-encoded
  that much faster and replaces the original, irreversibly — and on confirm a
  worker job re-encodes the master (`setpts` for the picture, a
  pitch-preserving `atempo` chain for the sound; 4x is two chained doublings),
  swaps it in, and re-enters the normal prepare → encode → finalize pipeline,
  so every quality, HLS rung, thumbnail and storyboard is rebuilt from the new
  master. Share links and every download play the new speed from then on.
  - Every existing comment and marker is repositioned to `time ÷ factor` in
    the SAME transaction as the master swap — a note left on a frame stays on
    that frame — and the transaction is guarded so a stalled-job redelivery
    can never rescale twice.
  - A duration sanity gate (new ≈ old ÷ factor, ±2%) refuses to swap a master
    the filter graph mangled; on any failure the old tiers are rebuilt from
    the untouched old master, so a failed rewrite leaves the video exactly as
    it was instead of unplayable.
  - From the moment of confirm the old qualities are unhooked, so nothing
    old-speed can play mid-rewrite; the page holds the processing card on the
    version being rewritten (instead of silently falling back to an older
    version of the stack) and re-fetches the comments when it lands.
  - The rewrite invalidates the video's cached access tokens, forcing fresh
    streaming URLs everywhere — without that, the browser's HTTP cache
    happily replayed the old-speed bytes at the old URLs (previews are cached
    an hour, HLS segments a year) while the page showed the new duration:
    "plays at normal speed and stops at the end".
  - Admin only, videos only, READY only; a stray press costs nothing — the
    button only opens the dialog.
- **Copying comments carries only a version's OWN notes.** A comment that was
  itself pasted from another version (`isCopied`) no longer travels again: v2
  holding ten notes pasted from v1 plus two of its own offers v3 exactly the
  two. Applies to the sidebar kebab, the player's top menu, the folder
  right-click copy, and the "Paste N comments from vX" button — whose source
  now falls through to the version the notes actually came from when the
  newer one holds only copies. Every menu count says what the copy would
  actually carry (the folder routes ship a dedicated copyable count), and
  explicitly copying ONE comment still works on a copied note — pointing at
  it wins.
- **Timeline beads group only on the exact same frame.** Grouping used to
  cluster anything within 1.5–3% of the duration — over a second on a short
  clip — merging notes on visibly different moments into one bead. Notes on
  different frames now each get their own bead; near-neighbours fan out like
  cards, 5px apart, pulled back inside the track at the edges (pure layout in
  `marker-layout.ts`, display-only — seeks and drags use the stored time).
  Clicking a note in the sidebar lifts its bead in front of the fan, opens a
  stacked bead's popover on it, and a click-and-drag on the stack pulls out
  exactly the selected note. Sorting also fixed same-frame notes written far
  apart in time never stacking (the walk only compared list neighbours).
- **Signing back in returns you to the link you were opening.** A forced
  bounce to /login — expired token, or the everyone-logged-out a deploy can
  cause — now carries the interrupted location (path, query and hash) in
  `returnUrl`, and the login page goes back there instead of the default
  projects page. One shared validator guards every hop of the round trip.

### Fixed

- **One admin can no longer rate-limit himself out of a paste.** Comment
  creation was capped at 10/minute keyed on IP + User-Agent — the "Known"
  item recorded in 7.3.5 — so pasting onto v4 after normal activity on
  v2/v3 got one comment through and a lockout. Authenticated sessions now
  get their own 60/minute bucket (the bearer is only a bucket key — a forged
  one buys a bucket where every request 401s); share-side commenters keep an
  IP+UA bucket at 20/minute, doubling the old office-IP headroom. The
  paste's lockout countdown also ticks visibly every second now — the old
  static "Waiting 55s…" read as a hang and invited the page reload that
  killed the batch — and a still-refused retry waits again within the
  3-wait budget instead of dropping the note.
- The login page's returnUrl check also rejects `/\host` — browsers fold
  backslashes into slashes when parsing URLs, so that shape slipped past the
  old `startsWith('/') && !startsWith('//')` guard as an open redirect. An
  invalid returnUrl now also counts as absent, so it no longer pins a
  founder to the projects fallback instead of /founder.

## [7.4.4] - 2026-09-02

### Changed

- **The "Retry payment" button is hidden by default** — the September 2026
  re-collection it was added for (7.4.3) is done. The functionality is kept,
  not removed: pressed by accident the button would double-charge, so it now
  renders only when the Billing page is opened with `?retry-payment=1`
  (`/admin/settings?retry-payment=1`). The `/api/billing/charge-now` route
  stays live behind the same protections as always — settings-admin auth,
  rate limiting, and the line-by-line verification gate in front of every
  charge — so the next refund-and-recollect needs no redeploy, just the URL
  parameter.

## [7.4.3] - 2026-09-02

### Fixed

- **The monthly invoice now charges exactly what the Billing page shows.** On
  2026-09-02 a customer was invoiced $392.70 while their Billing page said
  $574.30. The two numbers came from two different definitions of "usage":
  the page priced the storage of the moment, while the invoice priced the
  AVERAGE of the daily snapshots over the period — and a company that tripled
  its storage during the month landed $181.60 apart on the two. The average
  is gone from the money path: the invoice bills current usage through
  `computeCurrentBillable`, the same function whose numbers the page
  displays. Daily snapshots are still recorded, but only the founder history
  charts read them.
  - The Billing pane no longer does money math in the browser at all — the
    usage endpoint returns the priced breakdown (billable quantities and
    cents) computed server-side, and the pane renders it verbatim. One
    formula, two readers.
  - The pricing footnote stops saying "prorated over the period", which
    would now be a lie; it says the invoice always equals the total the page
    shows at the billing moment.

### Added

- **A verification gate in front of every charge** (`billing-verify.ts`).
  After the Stripe draft invoice is assembled and before any money moves,
  the draft is read back and compared — line by line and in total — against
  a second, independent recomputation of the bill. Anything off (a missing
  line, the historical "$0 invoice" item-attach failure, a foreign product's
  line on the shared Stripe account, quantities or totals that differ, the
  wrong currency, a customer balance that would bend the collected amount)
  deletes the draft, charges NOTHING, and logs `CHARGE BLOCKED` with the
  exact mismatch. The monthly cycle then re-arms 30 minutes out instead of a
  month out, so a transient cause clears on the next attempt and a systemic
  one repeats in the log until someone looks. A post-payment tripwire also
  logs loudly if the amount Stripe collected ever differs from the verified
  total.
- **Temporary: a "Retry payment" button on the Billing pane** (with
  `POST /api/billing/charge-now`), so the under-collected September invoice
  can be refunded in Stripe and re-collected at the correct, current amount.
  Two-step confirm — the first press shows the exact amount ("Charge $574.30
  now?"), the second charges, through the same verification gate. It does not
  touch the regular billing anchor. To be removed once the re-collection is
  confirmed done.

## [7.4.2] - 2026-08-28

### Added

- **Right-clicking a video can copy its comments**, directly above Paste. Paste
  has been in that menu since 7.1.0 while the only way to FILL the clipboard was
  to open a video and use the kebab beside "All comments" — so the folder
  offered half a gesture. Copying in the folder now lights Paste up immediately,
  there and in the player.
  - Offered for exactly one selected video that actually has notes. Copying from
    a batch would be ambiguous about whose notes reached the clipboard, and
    copying nothing is a menu entry that does nothing.
  - It is the same operation the player's kebab performs, not a second one:
    `toClipped` — what a copied comment carries, replies and drawings and
    attachment references included — moved out of CommentSection into the
    clipboard library. Two definitions of that would have drifted the first time
    one of them learned a new field.

### Changed

- The paste entry says "Paste 2 comments" rather than "Paste 2 comments to 2
  videos". The count worth reading is how many notes are about to be written;
  how many videos are selected is already on every other line of that menu.
- The context menu's row component is defined once, at module scope, instead of
  being recreated inside the menu on every render — which made React discard and
  rebuild each item's DOM rather than update it. That file goes from 17 lint
  errors to none.

## [7.4.1] - 2026-08-28

### Added

- **A comment shows its author's photo, on the note and on its timeline pin.**
  Three separate things stopped it: the avatar component could only ever draw
  two letters, the comment queries never selected `avatarUrl`, and the response
  sanitiser rebuilt the author as `{ id, name, email }` and dropped the rest —
  so even with the first two fixed it would not have arrived.
  - The image is fetched once per person per session through a shared cache and
    reused by the note, its replies and its pin. Avatars are stored as base64
    data URIs — 27KB on this deployment — so putting one on each comment would
    have meant 27KB per note: a thread of fifty from one person is 1.3MB of
    JSON, re-sent on every refetch, and the list refetches after every paste,
    resolve and delete. The server sends a flag; the bytes come from their own
    route.
  - That route reads through the RLS-armed client, so "may this viewer see this
    person" is answered by the policies rather than by a check that could be
    forgotten: an id from another organisation matches no row.
  - Carried-over notes keep their grey "C". Telling leftovers apart from
    feedback written on this cut is the whole point of that treatment, and a
    face would say the opposite. Share viewers are unchanged — the sanitiser
    does not expose the author object to them, and this did not widen that.

### Fixed

- **A note you have just posted shows your photo straight away.** The optimistic
  row — the one drawn before the server answers — was built with no author on
  it at all, which was harmless while an author was a name and a colour and
  stopped being harmless the moment a comment showed a face: your own note
  appeared with your initials and only became your photo after a reload,
  because the row on screen genuinely did not know it was yours. It carries
  who wrote it now.
  - Your own avatar is taken from the session rather than fetched. It is
    already in memory — it is what draws the account menu — so asking the
    server for it again to put the same face on your own comment was a round
    trip for something already held. Everyone else's still comes from the
    route, once per person per session.
- **Dragging a timeline pin works again.** An `<img>` is draggable by default,
  so the moment a pin had a face on it, pressing it started the browser's own
  image drag and the marker never moved. The initials it replaced were a
  `<span>`, which is why nothing was wrong until there was a photo. Avatars are
  now transparent to the pointer and not independently draggable, wherever they
  appear — the cards own drag gestures of their own.

## [7.4.0] - 2026-08-28

### Added

- **A slider in the bottom-left corner makes the thumbnails bigger.** Projects,
  folders, videos and stills all follow it, and it is one setting rather than
  one per page: the size you like for a thumbnail is the size you like
  everywhere. Grid view only — the table has its own row height and a thumbnail
  control there would govern nothing. Remembered per browser.
  - A level removes a column from whatever the layout would otherwise use at
    that breakpoint, rather than setting a card width and letting the browser
    fit what it can. The first approach reads better on paper and fails in the
    hand: at any given window two adjacent settings can round to the same number
    of columns, so a step of the slider changed nothing on screen. Subtracting a
    column cannot do that — every drag is visible at every window size.
  - Level 0 sets nothing at all, so the default density is exactly what shipped
    before and cannot drift from it.

### Changed

- **The selection checkbox is gone from folder, video and comment cards.** It
  was never the only way to select — clicking the card has always done it, with
  Cmd to extend and Shift for a range — so it was a second control for something
  the whole card already did, parked permanently on top of the frame you were
  trying to look at. What it signalled is now said by a ring around the card,
  and comments use the same ring a picked video does.
  - The comment ring is declared after the existing focus highlight and with the
    same weight, deliberately: that rule paints with `box-shadow`, which is also
    how a Tailwind ring is drawn, so a comment that was both focused and selected
    would have had its ring silently swallowed — and in a range of five, the one
    clicked last would have looked different from the other four.
  - One thing this costs: on a touch device with no modifier keys, the checkbox
    was the only way to add to a selection without replacing it.

### Fixed

- **Dragging one of two comments stacked on the same moment no longer appears to
  drag both.** The grouping that draws them as a single bead is built from their
  saved positions, so while a drag was in progress both stayed in the stack and
  the bead did not move at all. The note being dragged is now pulled out of the
  grouping and drawn at the position under the pointer, so it visibly leaves the
  stack; it rejoins on its own if it is dropped near another note.
- **Paging a stacked marker with the popover's arrows changes what a press acts
  on.** The bead's handlers always used the first note in the stack, so after
  arrowing to the second one, grabbing the bead moved the first — the one note
  you could see you had not chosen.

## [7.3.9] - 2026-08-27

### Fixed

- **Downloads work again for a signed-in user.** Picking a resolution did
  nothing at all — no error, no file, and no request even left the browser. The
  parent menus close on `mousedown` when the press lands outside their own
  element, and the resolution list is portalled to `<body>`, so it counts as
  outside: pressing a resolution closed the menu, React unmounted the portalled
  list with it, and the click never landed on a mounted button. The list is now
  marked and the three menus that host it treat it as inside.
  - Not new. The player's kebab has had this since 6.9.2, when its submenu was
    portalled; 7.3.4 reproduced the same structure for the card menu and the
    right-click menu, which turned one broken menu into three. A folder download
    kept working because it is a plain menu item, and the share page kept
    working because it is a plain button.
- **The single-video content route arms its organisation before looking the
  video up.** It uses the RLS-wrapped client but never set the org context, and
  the request arrives as a plain browser navigation with no session to derive it
  from — so on production the policies match zero rows, the lookup returns
  nothing, and the route answers 404 while the UI says nothing at all. The
  sibling ZIP route was fixed in 5.8.1 and this one was missed, which is exactly
  why a folder download worked and a single video did not.
  - Invisible on a development database, which runs as a superuser and does not
    enforce the policies. That asymmetry is the one CLAUDE.md warns about, and
    it is why this shipped alongside a fix that could be reproduced locally.

### Changed

- Every download now hands the file to the browser through one shared helper
  instead of five copies of it and three callers that used `window.open`. The
  anchor was already the proven mechanism — FolderBrowser's copy carries the
  comment "to avoid the popup blocker" — and it downloads in place rather than
  flashing a tab open and shut.

## [7.3.8] - 2026-08-27

### Fixed

- **The yellow handle follows the bead on a comment that has no range.** It sat
  at the note's saved position while the bead was dragged away from it. On a
  note with no range the handle IS the bead — zero width — so leaving it behind
  was the one case the previous release had not covered.
  - Fixed at the source rather than patched: the live position of the note is
    now resolved ONCE, and both ends read from it. Three rounds of this feature
    have broken the same way, each time because a value was half live and half
    stored — the handle, the strip and the clamp on the out-drag each decided
    for themselves whether to trust the drag or the saved comment, and disagreed
    while a save was in flight.
  - The change makes the surrounding code smaller, not larger: the end-position
    chain loses two of its cases, and a guard added a release ago is no longer
    needed. It existed because the start came from the saved comment while the
    end came from the drag, so the difference between them grew with every mouse
    move; both now come from the same place.

## [7.3.7] - 2026-08-27

### Added

- **A comment that has no range can be given one on the timeline.** Selecting a
  note without a range used to leave the COMPOSER's yellow ball on the track, so
  dragging it set a range for the comment you were about to write rather than
  the one you had just clicked — the gesture looked like it worked, drew a
  yellow stretch, and attached it to nothing. The handle now parks on the note's
  own bead at zero width, which is the honest position: it ends where it begins
  until somebody says otherwise. Dragging right gives it a range, and from that
  moment the two travel together.
  - A provisional strip is drawn while the drag is in progress. The saved-range
    strips are built from saved comments, so a note being given its first range
    has none — without this you moved a lone ball across the track with nothing
    between it and the bead.

### Fixed

- **A range created a second ago now travels with its bead.** Two separate
  faults, both only visible in the order Dragos wrote down: give a point comment
  a range, then immediately drag it.
  - The held end position is absolute — "the end is at 35%" — and was checked
    before the bead's held position, which describes the whole object. So the
    bead walked away and the range stayed pinned to a number until the save came
    back, which made it look intermittent rather than wrong. Active gestures are
    now resolved first, then the held ones with the bead ahead of the end.
  - The bead reads its width from the saved comments, which still describe the
    note as a point while the save is in flight, so it slid away leaving the new
    range behind. It now prefers the live width when there is one.
- **Clicking a marker selects its note in the list every time, not just once.**
  7.3.3 drove this from a piece of page state that the list watched: clicking
  the same bead twice writes the value that state already holds, React bails out
  of the render, and the effect never runs. Since clicking empty space clears
  the selection, the second click on any bead did nothing at all — which reads
  as the feature never having been built. It is an event now, and an event has
  no previous value to be equal to.
- **Pressing and dragging a marker selects it too.** The claim happened on
  click, and a click never arrives when the press turns into a drag — the
  trailing click is swallowed so releasing a bead does not also seek the video.
  Grabbing a note left it unselected while tapping it selected it: the same
  gesture, one press longer, with a different result. Both the list selection
  and the annotation focus are now claimed on the first pointer event, together,
  since splitting them would only move the inconsistency somewhere quieter.

## [7.3.6] - 2026-08-27

### Added

- **Edit is a visible control again, to the left of Reply.** 7.3.0 folded it
  into the right-click menu with everything else the kebab used to hold, which
  suits Delete and Copy — actions you reach for occasionally and can hunt for.
  Fixing a typo in a note you just wrote is the most ordinary thing anyone does
  to a comment, and it was behind a gesture with no visible hint that it
  existed. It stays on right-click too; this is a shortcut, not a move.
  - Same conditions as everywhere else: not offered on a pasted note, which has
    never been editable, and not offered without permission to edit, where the
    button would lead nowhere.

### Changed

- **A pasted comment can be dragged along the timeline again.** 7.3.3
  deliberately stopped it, on the argument that a carried-over note's timecode
  records where the problem sat in the previous cut. In use that turns out to be
  backwards: carrying notes forward is not archiving them, it is a worklist for
  the new cut, and the edit has moved — so a pin frozen where the old version
  had it points at the wrong frame in every version after the first. The range
  handle comes back with it, since allowing a stretch to be slid but not resized
  is a half-state rather than a rule.
  - Editing the words stays shut, and the two are not the same rule. The text is
    a record of what was said last round and rewriting it would falsify that
    record. The timecode is only where the note applies now.

## [7.3.5] - 2026-08-27

### Fixed

- **"Paste them here" no longer does nothing without saying so.** Pasting a
  previous version's notes would show "Pasting…", finish, and leave the list
  exactly as it was — most of the time, with no explanation, and working again
  after a few page refreshes.
  - The cause: `POST /api/comments` allows 10 requests per 60 seconds and sets a
    further 60-second lockout on the eleventh, a cap written to stop a reviewer
    spamming. A paste trips it simply by being one action that makes one request
    per thread plus one per reply. `apiFetch` retries a 429 once with at most a
    five-second delay, which accomplishes nothing against a sixty-second
    lockout, and the paste loop then skipped every refused post with a bare
    `continue`. The caller never looked at the count, so a paste that lost
    everything was indistinguishable from a paste with nothing to do. Refreshing
    "fixed" it only because it passed the time.
  - The batch now sits out the lockout — once per lockout rather than once per
    batch, because the window allows another ten after it resets, so waiting a
    single time rescued exactly one comment and dropped the rest. Capped at
    three waits, which covers a batch of about thirty; past that the honest
    answer is a count of what did not make it, not a five-minute spinner.
  - Anything still refused is counted and named: how many of how many arrived,
    and that the server's per-minute limit is why. The button says "Waiting
    47s…" while it waits, because a silent minute-long spinner is
    indistinguishable from a hang, which is how this was reported.
  - The kebab's "Paste comments" no longer reports a partial paste as a success.
    Six of twelve announced as "pasted" is a reassuring lie.

### Known

- The comment-creation limit is keyed by IP + User-Agent with no per-user key,
  so a review team behind one office connection on the same browser version
  shares a single ten-comments-per-minute budget — two people typing notes
  throttle each other. Raising `maxRequests` for `comments-create`, or passing a
  per-user `customKey`, is the real fix; it is left as a deliberate decision
  rather than a side effect of this one, because it is an abuse-protection
  setting on a live multi-tenant deployment.

## [7.3.4] - 2026-08-27

### Added

- **The classic text faces become emoji as they are typed.** `:)` `:D` `;)` and
  the rest of the well-known set, including the versions with a nose (`:-)`), in
  the composer, in an inline reply, and while editing a comment. Everyone types
  these without thinking and every other chat turns them into a face; a review
  tool that leaves them as punctuation reads as though it is not listening.
  - A face only converts when what precedes it is whitespace or the start of the
    text, which is what lets a URL survive: `:/` lives inside every `http://`.
    And only what was just typed converts — editing a word in the middle of a
    finished sentence never rewrites something further along that happens to
    look like a face.
  - `8)` is deliberately not in the set, though `8-)` is. People write numbered
    lists, and "point 8) is wrong" turning into sunglasses is a worse trade than
    a face nobody can type.
- **Right-clicking a video offers Download with its encoded versions**, the same
  list the player's kebab has offered since 6.9.1. The same file used to give a
  choice of renditions in one place and only the original in another, which
  reads as a missing feature rather than a moved one. It is also on the card's
  three-dot menu, which is a different component and needed the same fix.
  - Still one click for a batch, because renditions are per-video and offering
    "1080p" across differently-encoded files is a promise this app cannot keep,
    and for a still image, which has none.

### Changed

- **The inline reply box carries the workspace accent** instead of being flat
  dark grey. It was the one surface in the comments panel that looked the same
  in every organisation while everything around it — the menus, the selected
  card, the Send button beside it — followed the accent.

### Fixed

- **The watcher that catches system-level text insertions no longer goes blind
  at the moment it is needed.** It stopped on any blur, and opening the macOS
  emoji panel takes focus away from the browser window — so it switched itself
  off exactly when an insertion was about to land. It now keeps watching while
  the window is unfocused and reads the box the instant focus returns.
  - Worth recording plainly: the macOS emoji panel failing to insert is a
    documented macOS Sequoia fault reported across many applications, not
    something in this app, and the in-app emoji button has existed since 1.1.1
    for that reason. Switching the panel to the full Character Viewer (the icon
    at its top right) is the workaround Apple's own forums land on.

## [7.3.3] - 2026-08-27

### Added

- **A comment's range can be adjusted on the timeline.** Until now a range could
  only be set while writing the note; fixing one that was a beat too short meant
  deleting the comment and writing it again, losing its replies, its drawing and
  its files. Click a note with a range and the yellow handle moves to the end of
  it: drag the avatar to slide the whole stretch, drag the handle to change where
  it finishes.
  - It arms off the comment in focus rather than a mode, so it turns on when you
    click a note and off when you click it again, pick another, or press play —
    no new state, and no new way to exit to learn.
  - Sliding a range rebuilds its end from the start plus the length captured when
    it was grabbed, so the length is arithmetically identical after fifty moves
    instead of breathing by a frame each time. Dragging the handle sends no start
    at all, so the beginning is never rewritten from a screen position.
  - The whole thing stops when its tail reaches the end of the film, and the end
    can never pass the start.
- **Right-clicking the empty space in the comment list offers Paste**, or says
  "No actions available" when there is nothing to paste. A gesture that produced
  no response at all was indistinguishable from one that had not registered.
- **A paste says what it just added.** The first pasted note is scrolled to and
  all of them wash with the workspace accent for a moment, because the list is
  ordered by timecode — pasted notes land wherever their moments put them,
  scattered through everything already there, and before this a paste changed a
  number and nothing else. They also arrive already selected, since a paste is
  rarely the last step.
- **Clicking a marker on the timeline selects its note in the list.** It scrolled
  to the card and lifted it but never selected it, so the timeline and the list
  disagreed about what was picked and the batch actions did not apply to it.

### Fixed

- **Shift-clicking a range of comments selected the wrong ones.** The list is
  drawn in timecode order but the range was measured against the order the server
  returned, which is by creation time. Those two agree only while everybody
  writes their notes front to back; one note written a day earlier about a later
  moment was enough to make Shift-click pick two comments and skip everything
  dragged across. It looked like a fault that only happened on the live site
  because it is a fault in the DATA, and local test comments happened to be in
  timecode order.
- **The comment count on a stacked marker stays inside the player.** Two notes on
  the last frame pushed it onto the sidebar.
- **A pasted comment can no longer be re-timed by dragging it.** These have never
  been editable in the thread, but the timeline did not know, so the one property
  of a carried-over note you could still change was the one that matters most:
  when it applies.
- **A click outside the comments deselects them.** They only cleared after a batch
  action ran, so notes stayed ticked long after the user had moved on and the next
  right-click offered to act on all of them.
- A copied batch pastes in the order it was read on screen rather than the order
  it was created.
- The id of a pasted note is recorded even when it has no replies. It was read
  from the response header only on the path that attaches answers to a parent,
  which is the minority of pastes.

### Changed

- **The scrollbar follows the workspace accent.** The comment list never had the
  themed bar the overlays have used since 2.5.0 and showed the raw system one — a
  bright slab against a dark workspace. The shared utility is now accent-tinted,
  so every scrollbar in the app takes the organisation's colour instead of being
  the one piece of chrome that looked the same everywhere.
- `PATCH /api/comments/[id]` accepts a range change without a start, so moving
  the end of a range does not rewrite its beginning.

## [7.3.2] - 2026-08-27

### Added

- **A feedback attachment opens full size.** Clicking a screenshot enlarges it,
  and pressing play on a recording opens it large and plays it there rather than
  in a box 144 pixels tall — which is a size at which a screen recording of a
  bug shows nothing. Escape, the close button or a click outside puts it away.
  The enlarged copy reuses the bytes the card already holds, so nothing is
  fetched twice.

## [7.3.1] - 2026-08-27

### Added

- **A report can be deleted.** The attachment rows go with it through the
  cascade, and so do the files — nothing else in the schema knows those exist,
  so removing the row without unlinking them would leave bytes on the volume
  with no record pointing at them. Asked for once, and the question says how
  many attachments go with it.
- **The person who sent a report hears back.** Marking one handled now opens a
  dialog showing what they wrote, with a note prefilled for the kind of report
  it is; the note is delivered to their own notification bell, where it reads
  as "<name> replied to your feedback". Someone who takes the trouble to
  describe a bug and attach a recording has no way of knowing whether it landed
  on a desk or in a bin, and the second time they wonder that, they stop
  reporting.
  - Leaving the note empty marks the report handled and tells nobody, which is
    the right behaviour for the ones filed against the app while testing it.
  - Putting a report BACK in the list stays a single click with no dialog: that
    corrects the founder's own bookkeeping and is not news to anyone.
  - The notification is stamped with the recipient's CURRENT organisation, not
    the one recorded on the report. `Notification` is an ordinary tenant table
    read back through the armed client, so a row carrying a stale organisation
    would be created successfully and then never be visible to the person it
    was written for.

### Fixed

- **Feedback attachments now appear in the founder inbox.** Every screenshot and
  recording sent with 7.3.0 came out as a broken-image icon. The endpoint was
  put straight into `<img src>`, and this app authenticates with a bearer token
  held in memory — a native `<img>` sends no header at all, so the request
  arrived with no credentials and the founder guard answered 404. The bytes are
  now pulled with `apiFetch` and handed over as a blob, the same way a project
  cover has been served since 1.2.0. Nothing was ever lost: the files were
  stored correctly the whole time and are visible on reload.
- **The same endpoint was also returning its file wrongly.** `downloadFile`
  hands back a Node stream, which was passed into the response behind a cast
  that hid the mismatch; it is now bridged to a web stream like the cover route
  does. The stored `Content-Length` header is gone with it — it was the size the
  uploader reported, and a header that disagrees with the body by one byte fails
  the whole response.

### Changed

- **A report says which browser and which kind of machine it came from, as
  icons** — Chrome on a desktop, Safari on a phone — instead of printing the raw
  `chrome:macos` signature. Chrome, Safari and Opera are drawn; lucide dropped
  its brand icons, and a freehand Firefox or Edge logo reads as a mistake, so
  those two get the shared globe in their brand colour.
- **The page URL is no longer printed on the card.** A hundred characters of
  admin link on every report buried the two facts worth reading at a glance. It
  is still recorded with the report.
- The paperclip and its count are gone from under each report. The attachments
  are shown directly above it, so the number was counting what you could see.

## [7.3.0] - 2026-08-27

### Added

- **Select several comments and act on all of them at once.** A circle sits
  bottom-left of every thread, under the avatar. Tick as many as you like and
  right-click to copy them, mark them completed, or delete them together — a
  review pass that leaves twenty notes and wants the same verdict on eight no
  longer means eight trips through a menu.
  - Selection works the way the folder browser works: click one, Shift-click for
    the range, ⌘/Ctrl-click to add or drop. One habit covers files and notes
    alike. The range runs over the order on screen, since the list is sorted and
    filtered before anyone looks at it.
  - The whole bubble is the target. A plain click still jumps the playhead to
    that moment and opens its drawing, as it always has; a modified click only
    selects, because assembling a range should not drag the player around.
  - Copy writes the clipboard the existing paste already reads, so a batch goes
    onto another video from the kebab beside "All comments", or onto several
    videos at once from the folder. Neither needed new code.
- **Drag a comment along the timeline to move it.** A note left a second late
  could previously only be fixed by deleting it and writing it again, losing its
  replies, its drawing and its files. Now you slide the bead: the video scrubs
  with it, a timecode chip shows where it will land, and the hover popover gets
  out of the way so you can see the stretch you are aiming at.
  - The bead stays where you dropped it until the save comes back, instead of
    snapping to its old moment for the few hundred milliseconds in between.
  - Admin only. On a share link the timeline is read-only, so a reviewer cannot
    move somebody else's note by brushing past it.
- **A feedback button, and a founder inbox to read it in.** Bottom right of the
  admin app: say whether something is broken or something should exist, attach a
  screenshot or a short recording, send. Who, which build, which page and which
  browser are collected without asking, because a report is far more useful with
  them and nobody types them voluntarily.
  - The inbox at `/founder/feedback` is one list across every organisation, with
    an unread count — the tenth report of the same fault is only recognisable as
    the tenth when they sit together.
  - The tables are platform-level like `AccessAttempt`: no tenancy boundary, read
    through the privileged role, and explicitly revoked from the app role so a
    stray tenant query cannot reach another company's reports. Attachments are
    served behind a founder session rather than a signed URL, which could be
    forwarded.

### Fixed

- **In fullscreen, space no longer summons the control bar**, and the bar no
  longer pumps up and down on its own while the transition animates. Entering
  fullscreen moves the viewport origin, so a stationary pointer reports wildly
  different coordinates and the browser delivers that as a mouse move; movement
  is ignored for 800ms after the change. Other shortcuts still reveal the bar,
  because with J/K/L and the arrows it is the thing you steer by.
- **The playhead no longer escapes when dragged.** A horizontal drag is never
  level, and the movement was read from a handler bound to a bar a few pixels
  tall. It now follows the pointer across the document and reads only the X axis.
- **The version tag on a thumbnail can be read on a pale frame.** It was white
  tinted with white.
- **The comment menus wear the workspace accent** and stay inside the window.
  They were built from the glass PANEL recipe — a fixed navy that ignored the
  accent — and positioned against a guessed width that stopped being true once
  the labels carried counts.
- **Shift-clicking comments no longer paints a text highlight across them.** A
  browser extends a selection on mousedown, before the range handler ever runs.
- **A comment marked complete can be un-marked.** The green tick was a label with
  no way to say otherwise once the resolve button left the hover row.

### Changed

- A comment's actions live on right-click; Reply is the only control left on the
  bubble. Replies keep their kebab, since they are not selectable and would
  otherwise have no way to be edited or deleted at all.
- `PATCH /api/comments/[id]` accepts a `timestampMs`, and its `content` is now
  optional — moving a note must not require echoing its text back, which is a
  race against a concurrent edit.
- `CLAUDE.md`: `prisma generate` works in this environment again, so the note
  about patching the generated client by hand after a schema change is gone.

## [7.1.12] - 2026-08-26

### Fixed

- **The control bar stopped sliding up and down by itself on entering
  fullscreen.** It appeared, dropped away, appeared again and dropped again,
  two or three times, with nobody touching the mouse.
  - Entering fullscreen resizes the viewport in steps while the operating system
    animates it, and a browser synthesises `mousemove` when the layout shifts
    under a stationary cursor. Each of those was read as "the user is here" and
    revived the bar, which then hid itself 500ms later, repeatedly, until the
    transition settled.
  - A mouse move now has to actually move the pointer — at least 2px from where
    it was last seen — before it counts as interaction. That covers the whole
    class rather than this one symptom: any future layout change under a still
    cursor is ignored too. The reference position only advances on a genuine
    move, so easing the mouse across at 1px per event still accumulates past the
    threshold and still brings the bar back. A touch always counts; there is no
    such thing as a synthesised touchstart from a resize.

## [7.1.11] - 2026-08-26

### Fixed

- **The playhead no longer escapes when you drag it.** A horizontal drag is
  never quite horizontal: the hand rises or falls a few pixels, the pointer
  leaves a bar that is only a few pixels tall, and the scrub stopped following
  while the button was still held. The movement was being read from a handler on
  the timeline element; it now follows the pointer across the whole document and
  reads only the X axis, so vertical travel is simply ignored. The OUT-handle
  drag has worked this way since it was written — the main playhead was the one
  that had not.
- **The version tag on a thumbnail can be read on a pale frame.** It was white
  tinted with white, so over a bright picture — a logo on a light background, a
  white brick wall — the tag and the image behind it were the same colour and
  the version was invisible. The fill is dark now; the blur and hairline ring
  stay, so it still belongs with the rest of the frosted chrome.
- **In fullscreen, space no longer summons the control bar.** Pressing space to
  watch slid the timeline back over the frame every time. Three separate paths
  were doing it — the keydown handler, the video's `play` event, and the effect
  watching play state — and all three now leave the bar alone in fullscreen. The
  mouse is what reveals it, and stillness is what hides it.
  - The other keyboard shortcuts still reveal it. 6.9.0 added that deliberately,
    because in fullscreen the mouse is often parked while you drive with J/K/L
    and the arrows — and there the bar is the thing you are steering by. Space
    changes nothing you need to look at, and it is the key pressed most.

## [7.1.10] - 2026-08-26

### Fixed

- **Following a share link while signed in no longer walks you through the
  pages on the way.** It arrived where it should, eventually, but a stack of
  screens flicked past first and the whole trip was slow.
  - The steps ran one after another: fetch the share payload, then refresh the
    access token, then read the session, then check project access, then
    redirect. The session question does not need the payload, so it is now asked
    on mount and the two run side by side.
  - The client page no longer renders on the way out. A signed-in viewer sees
    one loading screen from arrival to redirect. A guest clears it in
    milliseconds — with no refresh token to spend, the check gives up
    immediately — and a 2.5s ceiling means a hanging session endpoint cannot
    strand anyone on a spinner; expiry counts as "no session", which fails open
    to the client page.
  - The signed tokens for the page being left are no longer minted at all:
    thumbnail tokens, up to 120 of them on a project-wide share, and the
    480p/720p/1080p/2160p/HLS/original set for the active clip. All of it was
    being fetched and thrown away on every redirect.
  - A viewer whose session cannot read the project still lands on the client
    page, and now gets its thumbnails and its player — the effects re-run when
    the redirect is called off.

## [7.1.9] - 2026-08-26

### Changed

- **A signed-in viewer following a share link is taken into the app again —
  and a single-video link lands on the video, not the folder around it.** This
  restores what happened before 7.1.0, with the one correction that made it
  worth removing in the first place.
  - A link to one clip opens the admin player for that clip, addressed by
    `videoId` rather than by name, so it cannot go stale when a new version
    renames the stack. Landing in the player is the point: it is where comments
    are left.
  - A folder link opens that folder, exactly as it always did. For a folder link
    the old destination was never wrong — the same folder the link points at.
  - Nothing changes for a visitor who is not signed in. They see the client
    page, which is the correct answer for them.
  - The redirect now asks whether the session can actually READ this project,
    not merely whether somebody is signed in. Before 7.1.0 it asked the weaker
    question, so a person signed into a different organisation was thrown into a
    project row-level security would refuse them.
- **"Open in project folder" is gone**, along with the component behind it. A
  viewer who could use it is redirected before either share page renders, so it
  only ever appeared to people it could not help.

## [7.1.8] - 2026-08-26

### Fixed

- **A share link for one video opens that video.** It was supposed to already,
  and usually did — until a new cut was uploaded over the shared clip. A version
  stack takes the name of its newest delivery, so that upload renamed every row
  in the stack, and the link, which was signed against the OLD name, matched
  nothing. The share route then served the whole project rather than an empty
  page, and the reviewer landed on a grid of tiles instead of the film they were
  sent.
  - Links now carry a second signature bound to the stack's id, which nothing
    renames, and the share route prefers it. `CLAUDE.md` has warned since the
    6.0.x bug family not to infer stack membership from names; this signature
    was still doing exactly that.
  - Links already in a client's inbox keep working. They carry only the old name
    signature, which is still honoured on the same path it always was — the
    stack check simply runs first when a link has one.
  - The player also opens now even when the name in the URL has gone stale: a
    link that says it is scoped to one video, on a payload the server has scoped
    to one video, is that video. The page used to insist the URL's name match a
    group key before it would show the player.
  - **This closes a leak, not only an annoyance.** The widen-to-everything
    fallback meant a link cryptographically scoped to a single clip quietly
    became a link to the whole project the moment a new version landed. On a
    project holding one video that was invisible; on a project holding ten, the
    reviewer saw all ten.

## [7.1.7] - 2026-08-26

### Changed

- **"Open in project folder" no longer appears in the player when a Back button
  already does the job.** Reaching a clip by clicking a tile in the grid, or
  from a folder share, leaves a Back arrow in the reel that walks to the folder
  the clip lives in — so a second button beside it offered a second route to the
  same place and crowded the bar. A link locked to a single clip is the
  exception: it draws no Back arrow, because there is no grid behind it to
  return to, so there the button stays as the only way a signed-in admin reaches
  the full app. Both are gated on the same condition, so they can never both be
  missing.
- **The download button is blue again.** Against the blue beside it, 7.1.6's
  accent green read as a warning rather than as the friendlier button it was
  meant to be. Both actions share the default primary, which is what the folder
  share uses too.

## [7.1.6] - 2026-08-26

### Changed

- **The download button moved down beside "Open in project folder", and is
  green.** Those two are the only things a visitor can DO on this page, so they
  now sit together at the foot of it rather than at opposite corners. The green
  comes from the palette's `success` token rather than a literal colour, so it
  follows the theme instead of fighting it. A guest sees no "open in project
  folder" button at all, in which case the download simply centres on its own.
- The reverse-share upload stays in the top row, and the failure message moved
  down with the download button it describes.

## [7.1.5] - 2026-08-26

### Fixed

- **A share holding one video downloaded a ZIP of one video, slowly.** The
  button called the bulk-archive handler, which is right for "Download All" on a
  folder and wrong for a single clip: the server built an archive nobody asked
  for, the transfer was slow enough to look broken — it sat at 64KB "Resuming…"
  — and what arrived was `<project>_all_videos.zip` instead of the film. A
  single-clip share now takes the route the player takes: an `original` token
  for the newest version, saved straight to disk. `allowAssetDownload` still
  gates it, on the server as well as on the button.
- **A failed download said nothing at all.** The handler ended in
  `catch { // Silently fail - user can retry }`, which makes a broken download
  look exactly like a slow one — the confusion this whole report started as. The
  reason now appears beside the button.

### Changed

- **The share grid uses the folder share's layout.** Same boxed container, same
  title row with the action and the item count on the right, same `1 item` /
  `N items` wording. It had been running edge to edge with its controls pinned
  to the corners of the viewport, so two links from the same product opened two
  differently-shaped pages.
- The download button is now the same `Button` component the folder share uses,
  rather than the hand-rolled classes it carried in 7.1.4. "Looks like the
  folder page" only holds if it is the folder page's button.

## [7.1.4] - 2026-08-25

### Changed

- **The share grid now matches the folder share it sits beside.** Four things
  Dragos listed after comparing the two side by side:
  - The download button moved to the top right, where the folder share puts
    "Download All", and it appears for a share holding a single video. It had
    been gated behind two or more clips, so a one-video share offered no
    download at all. One video gets its own wording rather than "Download All 1
    Videos as ZIP".
  - The AGPL-3.0 link is gone from the footer, leaving "Powered by
    FrameComment" as the folder share has it. Worth recording what was traded:
    6.7.1 added the link because a reviewer reaches this page without ever
    seeing the public site, and AGPL §13 is about everyone who uses the software
    over a network. The repository link beside it still reaches the source, and
    /source serves it as well.
  - The "N versions" line under each tile is gone. The layers badge on the
    thumbnail already carries the count, and spelling it out made these tiles
    taller than the folder cards they sit next to.
  - The strip under each thumbnail carries the same translucent tint FolderCard
    uses, instead of `bg-card` — a near-black slab that sat on the spotlight
    rather than in it, and was the last piece still making this page look like a
    different product.

## [7.1.3] - 2026-08-25

### Fixed

- **The grid a share link can land on had no thumbnails at all.** The page
  decided it was showing the player from the mere presence of `?video=<name>`
  in the URL, not from that name resolving to something. When a single-video
  link no longer matches — the server then serves the whole project rather than
  an empty page — the test stayed true, so the thumbnail fetch was narrowed to a
  name that is not there and returned nothing. The grid rendered anyway, every
  tile blank. That empty grid, under the old header, is what read as "an older
  platform".

### Changed

- **The share grid drops the client name, the project title and "select a video
  to begin".** They were the visual signature of the share page this product
  started with, and meeting them is what told Dragos he had been sent somewhere
  old. The folder share — the newer surface, and the one this should resemble —
  introduces itself with a breadcrumb and gets on with showing the work. The
  project description stays: that is a sentence the studio wrote for this
  client, not chrome.
- **The strip across the top of the grid is transparent.** It carried
  `bg-background/95` and a border, painting a band of the flat pre-2.5 #121212
  over the spotlight that runs underneath. The controls are unchanged.
- **Grid thumbnails scrub under the pointer**, the same gesture the version reel
  and the cards inside the app use. The sprite geometry is read from the same
  row the sprite was minted for, rather than from the newest version — since
  6.9.3 sized that grid by duration, two cuts of different lengths would
  otherwise scrub to the wrong frames.

### Known

- A single-video share link is still scoped by NAME, and a stack takes the name
  of its newest delivery — so uploading a new version over an already-shared
  video can stop the link resolving, after which the server serves the whole
  project and the visitor gets the grid. The grid now looks like the rest of the
  product, but the cause is untouched: the link should be bound to the stack's
  identity, the way a folder share is bound to a slug that belongs to the folder
  row. The server logs `[share] single-video scope "…" no longer matches` each
  time it happens.

## [7.1.2] - 2026-08-25

### Fixed

- **A share link could still land a client on the pre-2.5 design.** The grid a
  reviewer meets when a share holds more than one video was painted with a flat
  `bg-background`, which in dark mode is exactly the #121212 this app looked like
  before the 2.5 refresh. Every other screen, including the player one branch
  away, carries the spotlight wash — so a client opened the old product and
  stepped into the current one by picking a clip.
  - Seven more client-facing surfaces had the same flat background and are now
    consistent: the expired-link and password screens on both the per-video and
    the folder share, the "share not found" page, "can't open this folder", and
    the admin's "project not found".
  - The password prompt is worth calling out: for a protected share it is the
    first thing a client ever sees of this product, and it was the old surface.
  - This went unnoticed inside the company because a signed-in admin was
    redirected straight into the admin app. 7.1.0 removed that redirect, which
    put the page back in front of us. Clients had been seeing it all along.
- **Eleven admin pages covered the dashboard's own background.** The admin shell
  has carried `spotlight-bg` since 2.5.0, and the layout says in as many words
  that inner pages must drop their own `bg-background` wrapper so the wash can
  bleed across. Clients, Calendar, Analytics, Security, the new-project page and
  several loading states never did, so they painted flat #121212 over it. This
  enforces the existing rule rather than changing the design.
- **Grid mode had no way back into the full app.** The "open in project folder"
  button added in 7.1.0 was only wired into the player branch, so a
  project-level share — the case that lands on the grid — offered nothing.

### Changed

- The "you're signed in, this is the client view" notice is gone; only its
  button remains. The sentence told the one person who already knew, and the
  banner ran across the top of the content the link existed to show. The button
  now sits at the bottom, directly above the "Powered by" line, on both the
  folder share and the grid. In the player it stays top-right: that layout is a
  locked 100dvh with the reel, video and comments filling it exactly, so a
  bottom row would have to take height from the video.

## [7.1.1] - 2026-08-25

### Fixed

- **"Unfinished upload" cards appeared and vanished on their own during a
  perfectly healthy upload.** Uploading a folder of four videos produced a
  couple of them; nothing was actually wrong, and nothing needed resuming.
  - The offer to resume is decided from two facts: metadata sitting in
    localStorage, and the absence of that video from the list of uploads this
    tab is running. Both are briefly true of every normal upload, because they
    are written at different moments — the metadata lands synchronously the
    instant the server hands over a video id, while the row in the list receives
    that same id through a state update committed later, with an `await` in
    between on the drop-onto-video path. In the gap the entry existed, the
    server said UPLOADING, and no row carried the id yet, so a live transfer was
    indistinguishable from one abandoned by a page reload.
  - The scan re-runs whenever the pending list changes length, which is once per
    file added — so a folder upload walked into that gap repeatedly.
  - The guard now lives beside the metadata it shadows rather than inside one
    component: it is set by the same function that writes the entry and released
    by the one that removes it, so no caller can forget to take part. That also
    covers the second upload component, which writes the same metadata and is
    mounted at the same time by the video manager — a guard in either component
    alone could not have covered the other.
  - Resuming after a real page reload is unaffected. The set lives for the life
    of the tab, so a reload starts with it empty, which is exactly the case the
    offer exists for.

## [7.1.0] - 2026-08-25

### Added

- **A comment can be pasted onto other videos, including several at once.** A
  folder often holds near-identical cuts of one edit — the same grade with a
  different subtitle colour — and a note about the edit applies to all of them.
  Select the videos in the folder, right-click, and the copied threads are
  written onto each one.
  - Copy on a single comment now feeds that clipboard too. It still puts the
    comment's text on the system clipboard, as it always did, but the thread
    also becomes what Paste will write — so one note can travel without copying
    the whole list, which was the only option before.
  - Pasting runs one video at a time on purpose. The comment endpoint is
    rate-limited, and a parallel batch would have some of it refused, which here
    would mean a few of the selected videos quietly receiving fewer notes than
    the rest.
- **Compare mode says who delivered each version and when**, under the
  filename, in both the side-by-side and the overlaid layout — the same line the
  player has always shown. Comparing two cuts without it meant comparing two
  filenames and guessing which was the newer delivery, which is the question
  compare mode exists to answer.
- **In the overlaid comparison the sound follows the divider.** Drag it right
  and the left version fills more of the frame, so the left version is what you
  hear; drag it left and the right one takes over. A dead-centre split goes to
  the left, so the audio never flickers while the divider sits on the middle.
  Both sides carry the same audio badge the side-by-side layout has, and mute
  stays independent — dragging the divider never starts playing sound at you.

### Fixed

- **"Paste comments" was greyed out on any video other than the one you copied
  from.** Nothing was ever restricted to a version stack: the clipboard has been
  per-project since it was written, the paste posts to whichever video is open,
  and the server checks attachments against the project. Only the button's
  enabled state was wrong.
  - Two menus offer Paste — the sidebar kebab and the title-bar kebab — and each
    kept its own copy of "is there anything to paste". The title bar refreshed
    that copy on mount, on cross-tab `storage` events, and on a bridge event
    fired only when the copy STARTED from the title bar. A `storage` event never
    fires in the tab that wrote the value, so copying from the sidebar — the
    natural place, since that is where the comments are — left the title bar
    believing the clipboard was empty for the rest of the page's life. The
    clipboard now announces its own changes and both menus listen.
- **A share link no longer takes a signed-in viewer somewhere else.** Following
  a link to one video used to drop anyone with a session into the admin folder
  listing every video in it, so when a folder held several near-identical cuts
  the person who followed the link could no longer tell which one had been
  shared with them. The link now always shows what was shared; a banner offers
  the trip to the folder instead.
  - It also checks that the session can actually read the project, which the old
    redirect did not. Someone signed into a different organisation was being sent
    into a project their session cannot open, landing on a refused or empty page
    — and the offer would have confirmed to an outsider that the project exists.
- **The relative upload time stopped going stale.** "5 Minutes ago" was computed
  while rendering, so it only changed when something else re-rendered the title
  bar; a player left open kept the same figure for an hour. It now refreshes on
  its own.

### Changed

- The title in the player has no surface behind it, matching the comparison
  overlay. It also stops the title claiming to be a control — the element has
  had no click behaviour since 3.2.x, the version reel opens from the version
  chip, yet it wore the same glass pill as the buttons beside it.
- The coloured dot beside each name in compare mode is gone. It marked which
  side was which, a job the version label and the new uploader line do without
  asking anyone to learn a colour.
- A bulk paste no longer reports a summary. The pasted comments are the
  confirmation, visible on opening any of the videos. Anything that did NOT land
  is still recorded in the log rather than swallowed.

## [7.0.1] - 2026-08-24

### Fixed

- **One side of Compare Versions never started playing.** Most obvious in the
  overlaid (slider) mode, where a frozen half sits directly against a half that
  is moving: press play and the left clip ran while the right one stayed on its
  first frame.
  - The side that froze was any version whose only encoded progressive tier is
    480p — a 480p source, since nothing is upscaled. Compare mode picked its
    file through a quality ladder that listed 720p, 1080p and 2160p and simply
    did not mention 480p, so for such a version it produced an empty string.
    The `<video>` was handed `src=""`, which can never play; it showed its
    poster, which is why it read as a stuck video rather than a missing file.
    The ladder now matches the one the main player uses, 480p included — which
    is also why the same clip always played fine in the normal player.
  - The failure was silent by construction: both play attempts were wrapped in
    a `catch` that discarded the error. The browser had been reporting
    "NotSupportedError: The element has no supported sources" on every press.
    Each side now says why it did not start.
- **In overlaid mode the timeline stopped following the video.** Switching
  between side-by-side and overlaid replaces both `<video>` elements, but the
  effect that listens for time updates was keyed only to the video URL, so it
  kept listening to the element that had just been discarded. After one switch
  the clock, the play/pause state and the handler that keeps the second clip
  following the first were all attached to something no longer on screen.

## [7.0.0] - 2026-08-20

The major version marks a change of authorship, not of behaviour. Every release
up to and including 6.26.0 was published from a personal account; this is the
first from the company one. Nothing here breaks compatibility — no schema
changes, no migrations, no API or configuration differences. Upgrading from
6.26.0 is a plain image swap.

### Changed

- **The version badge in the player's title bar is now the same height as the
  arrow buttons beside it.** It was 28px tall in a row where everything else is
  36px — the previous/next video buttons and the title pill sitting between
  them — so the one element carrying the most important piece of state in that
  bar was also the smallest thing in it. The badge keeps its pill shape; only
  the height, the label size and the dropdown chevron grow to match their
  neighbours.
  - The label is centred now too. Its padding was 10px on the left against 6px
    on the right, which only balances when the dropdown chevron is there to
    fill the gap. On a video with a single version no chevron is drawn, so "V1"
    was visibly pushed off-centre inside its own badge; the padding is
    symmetric in that case.

## [6.26.0] - 2026-08-19

### Fixed

- **Saved drawings appeared over the video on their own during playback.** Most
  visible after pressing the up arrow to jump back to the start while playing:
  the clip then crossed every annotated comment in turn and each one painted its
  shapes on screen.
  - The arrow key was not the cause. Annotation visibility was decided purely by
    the playhead sitting inside a comment's timecode window — no other
    condition, playing or paused. Ordinary playback showed them too; it just
    missed most of them, because the clock feeding the overlay is throttled to
    200ms while a point comment's window is about 83ms at 24fps. Roughly two
    crossings in three fell through the gap, which is why normal play *looked*
    correct. Range comments, whose window is the whole range, appeared every
    single time. Rewinding to zero simply guaranteed a crossing of every one of
    them.
  - A saved drawing now shows because somebody asked to see it: the overlay
    reads `activeCommentId`, which the context has declared since it was written
    as "the comment whose saved annotations are currently being shown" and which
    nothing had ever read — the import was sitting in the file, unused. Clicking
    a comment in the sidebar is unchanged, since that already selects it and
    seeks to its timecode. The time window still applies on top, so the drawing
    leaves when the playhead leaves the moment it belongs to.
  - Pressing play clears the selection, which the context also documented and
    nothing did. Without it a drawing stayed armed: leave it selected, rewind,
    and it returns on the next crossing.
  - The not-yet-posted drawing is untouched and still always visible. Hiding the
    thing you are currently drawing would be a different, worse bug.

## [6.25.0] - 2026-08-19

### Added

- **"Leaving" on the founder Dashboard.** A company that has scheduled its
  deletion sat in the Companies table indistinguishable from a healthy one —
  same revenue, same tier pill, no hint it would be gone in a fortnight. There
  is a 30-day grace period, which is 30 days to pick up the phone, and nothing
  on the dashboard said the clock was running. The new card lists who is
  leaving, soonest first, with the account holder's address as a one-click
  mailto, who pressed the button when that was somebody else, and the countdown
  — computed with the same arithmetic as the tenant's own banner, so the two can
  never disagree about how long is left. It renders only when there is somebody
  to call: a permanently empty card trains the eye to skip the space. Rows in
  the Companies table now carry a "leaving" tag for the same reason.
- **An optional parting question.** The deletion dialog asks what made them
  decide to leave, after the confirmations and explicitly optional — the button
  does not wait for it. Somebody at that screen has already decided, and a
  product that made them justify it before letting go would be at its least
  gracious in the moment that matters most. The answer appears in the panel
  above; it is cleared if the deletion is cancelled, because a reason for a
  departure that did not happen is a note about a bad afternoon kept against a
  company still paying. The security event records only THAT a reason was given,
  never the words — that log has a wider audience than the one panel that needs
  them.

### Fixed

- **Retention was overstated at both ends.** `computeRetention` has always
  documented "churned" as "suspended or scheduled for deletion", and only ever
  checked the status. Requesting deletion does not change `status` — it sets
  `deletionScheduledAt` and leaves the company ACTIVE for its grace period — so
  a departing customer counted as retained right up until the row was deleted,
  and then left the denominator as well. Both the cohort table and the active
  rate now treat a scheduled deletion as churn from the moment it is requested.
  **This lowers the reported retention figure**, which is the honest direction,
  and it is the number most likely to have been quoted to an investor.

## [6.24.0] - 2026-08-19

### Added

- **"Recent link opens" on the founder Security page.** The page answered one
  question — who tried to get IN — and had nothing to say about the people you
  deliberately let in. Clients opening share links were already recorded for
  per-project analytics; this surfaces them platform-wide: which project, how
  they got past the gate (email code, password, guest, or an open link with no
  gate at all), from where, and when. A separate feed rather than a merged one,
  because four real sign-in failures must not be buried under two hundred
  routine client visits.
- Share opens now record the country they came from, resolved at the moment of
  the open. Not derived later from the stored address: the address is blunted to
  its network without cookie consent, and a country is precisely the coarse,
  non-identifying fact that anonymisation is meant to leave behind — so
  resolving it at write time is both more accurate and no less private. Existing
  rows are deliberately not backfilled; an open recorded before this release has
  no country, and inventing one from a present-day lookup would record a guess
  as an observation.
- Every flag has a tooltip naming the country. An emoji alone is unreadable to
  anyone who does not recognise the flag and invisible to a screen reader — and
  the stored country NAME is empty on this installation, because the country
  arrives as a bare code in Cloudflare's header with no local database to expand
  it. The name is derived from the code through `Intl.DisplayNames`, which ships
  with the runtime, so there is no country table to maintain.

### Changed

- "Recent activity" is now "Recent sign-in attempts", which is what it has
  always contained.
- Failed and Critical events show their number in red rather than amber. Amber
  read as "worth a look" for something that means somebody tried to get in and
  failed. Zero stays green: a red 0 is an alarm about nothing, and a page that
  cries wolf gets ignored on the day it is right.

### Fixed

- **Share opens were kept forever.** `SharePageAccess` holds visitor IP
  addresses and had no retention limit, while the Security page carried a line
  promising deletion after 90 days — a promise the database was not keeping.
  They now expire on the same window and in the same worker sweep as sign-in
  records, and the scan's retention check counts both tables instead of
  reporting the policy as honoured after looking at only one of them.
- The Cloudflare-country preference and the flag helper each existed in two
  places — the second copy of the first was about to be written for share opens,
  and the founder page had reimplemented the second while `geoip.ts` exported an
  identical one that nothing imported. Both now have one home. Two copies of a
  rule is how the mail stage ended up reading a variable the app does not use.

## [6.23.0] - 2026-08-19

### Fixed

- **The security report was quietly claiming the opposite of what it found.**
  Every check carried one title, phrased as the desired state, and reused it
  whether it passed or not — so a failing check announced itself in the language
  of a passing one. The second production report opens with "No high-severity
  dependency vulnerabilities" above the line "Observed: 10 high", and continues
  with "Shared projects are password-protected · 8 of 8 share without a
  password" and "No expired invitations left open · 1 expired invite". Anyone
  skimming — which is what happens to a document sent to an investor or a
  client's IT department — reads the headline and takes away the reverse of the
  finding. Thirty-seven warn and fail titles now state what was observed;
  passing checks keep the positive phrasing, and `checkId` is untouched, so
  history and the weekly diff still line up.
- **The PDF ended with as many blank pages as it had real ones.** The footer is
  written below the bottom margin, and pdfkit reads any write past that margin
  as an overflow and starts a new page — so a two-page report shipped as four,
  the last two carrying nothing but a footer line each. `bufferPages` in 6.20.1
  fixed the related bug where every footer read "page 1 of 1" and I called the
  problem solved; the smoke test I wrote then counted content streams rather
  than pages, so it passed on a document that was visibly wrong. Verified in
  both directions this time: with the bug reintroduced the new check reports
  "1 of 2 pages have a footer" and the page count doubles.
- **The mail stage read a variable the application does not use, and lost a
  check doing it.** SPF and DMARC resolved the domain from
  `NEXT_PUBLIC_APP_URL`, while the app — and, since 6.20.1, the transport check
  three sections earlier — resolves it from `Settings.appDomain`. On a correctly
  configured production the mail stage therefore concluded there was no domain
  and skipped, in the same report where the transport check named the domain out
  loud. Worse, that branch returned early after pushing a single SPF skip, so
  `mail.dmarc` appeared nowhere at all: not passed, not failed, not listed as
  unverifiable. A check that silently disappears is worse than one that admits
  it could not run, because its absence is invisible. Both now resolve through
  one shared helper — the duplication is what caused this, since 6.20.1 fixed
  one copy and left the other.

### Added

- `npm run verify:report` — a regression test for the report PDF that asserts
  the property which actually broke: every page carries a footer. It runs
  against the real builder rather than a replica, because a test that
  reimplements its subject can only confirm the reimplementation agrees with
  itself.

## [6.22.0] - 2026-08-19

### Added

- **A pasted comment brings its drawing and its files.** Carrying only the text
  meant "the logo is wrong, see the screenshot" arrived on the new cut without
  the screenshot, and a voice message — which is nothing *but* its attachment —
  arrived as an empty bubble. Annotations travel as data. Attachments do not:
  new `VideoAsset` rows point at the same `storagePath`, the way
  `assets/copy-to-version` already does, because duplicating bytes would make
  storage bills grow by pasting. The delete path already counts other rows
  sharing a path and removes the file only when it is the last one, so the shared
  reference is safe from both ends. Unlike that older endpoint, this one carries
  `storageBackend` and `storageLocations` across — dropping them leaves the row
  claiming to live on the default backend, which resolves only until the default
  moves.
  - The client sends the id of the source COMMENT, never a list of files. The
    server checks that comment belongs to the same project as the paste target
    and only then copies, and the field is ignored for anyone who is not
    signed-in staff: otherwise a guest holding a single-video share link could
    pull files off videos they cannot see.
  - A voice note is a comment with no text, no shapes and no `assetIds`, which
    the schema rejected outright — the new field now counts as content.
  - An annotation that fails validation would have failed the whole request and
    dropped the comment with it. The drawing gives way instead: losing a drawing
    is a shame, losing the note it belonged to is a bug.
  - When a file cannot come along — the source comment deleted between the copy
    and the paste — the toast says so rather than reporting a clean paste.
- **Sound controls in compare mode.** There were none: one of the two clips was
  always audible, so two cuts could not be watched in silence — which is what you
  want when the room is not yours, or when you are looking at grading rather than
  listening to a mix. Mute is now a state of its own, separate from which side
  has focus, and both survive switching sides. Volume lives on the left with the
  slider sliding out on hover, matching the main player's group exactly rather
  than inventing a second one; clicking the live pane's red badge silences both,
  clicking the other pane moves the audio there and lifts the mute, because that
  is what the click means. Volume zero and the mute button agree with each other,
  so the icon can never show sound while nothing is audible.

### Changed

- Compare mode's timeline is the main player's timeline. It was a near-miss of
  it: a permanently thick bar instead of 3px thickening on hover, a white disc
  with an accent ring instead of the thin vertical tick, `blur(24)` against
  `blur(32)`. And the bar read visibly bluer, because the player's translucent
  surface sits on a `bg-black` wrapper while compare mode's sits on the overlay's
  own tinted backdrop — so the accent was bleeding through into the one place it
  should not. The black is now stated locally, an opaque shell with the
  translucent bar inside, which is the player's structure rather than a guess at
  its output; both composite to the same colour. The backdrop-filter is gone with
  it: nothing left to see through, and blurring under an opaque fill is pure GPU
  cost.
- Compare mode's bottom row is the player's row too: play, speed and volume on
  the left, the time centred in the same size and weight with the same dimmed
  separator, compare-only controls on the right. The frame back/forward buttons
  are gone, as they went from the normal player in 4.1.0 — stepping is on
  Ctrl+J / Ctrl+L, which compare mode already binds, and two extra buttons only
  made the two bars look like different products.
- The account menu in both sidebars is opaque. `glass-panel` is white at 4% over
  a 20px blur — fine for a panel on a flat page, wrong for a menu, because
  whatever sits underneath shows through the item labels. It now uses the same
  accent-tinted opaque surface as the topbar account menu, the notification bell
  and the sort menu, so all of them read as one family, plus the compositing
  guard that stops iOS Safari painting backdrop-filter siblings over them.

## [6.21.0] - 2026-08-19

### Fixed

- **Notifications reached almost nobody, and had been failing silently for
  weeks.** Three separate faults with one root cause. The Prisma extension that
  arms `app.current_organization_id` intercepts `$allModels`, so it covers model
  operations and nothing else — `$queryRaw*` and `$executeRaw*` are client-level
  operations and were never wrapped. After the multi-tenant RLS flip every bare
  raw statement therefore reached Postgres with no organization context, where
  the `org_isolation` policies matched zero rows. RLS filters rather than
  raising, so a raw SELECT returned an empty list and a raw UPDATE changed
  nothing, both reporting success. Verified on production: as the application
  role, with no context armed, `SELECT count(*) FROM "User"` returns 0.
  - Project Managers are meant to be told about every video that receives a
    comment. Their lookup was raw SQL (chosen in 4.4.0 so the then-new
    `PROJECT_MANAGER` enum value worked with an older generated client), so it
    returned nobody. Across nineteen recently-commented videos the count of
    notifications was never higher than two, where it should have been one per
    Project Manager plus the uploader — they only ever received the videos they
    had uploaded themselves. Now read through the typed delegate, which the
    extension arms.
  - The provenance write for pasted comments (`isCopied`, `sourceVideoId`,
    `sourceVersionLabel`) was a raw UPDATE, so on production it changed nothing:
    carried-over comments were never marked, which is why they showed neither
    the "from vX" tag nor grey timeline markers there while working perfectly on
    a superuser development database.
  - Consequently, the "only notify on the first comment of a version" guard
    counted pasted comments as real feedback. Paste eight notes onto a new cut
    and the reviewer's first genuine comment arrived as number nine, the guard
    read "not the first of the round", and the editor was never told the cut had
    feedback. The count now excludes carried-over comments.
- New `rawArmed()` wraps a raw statement in the array form of `$transaction`,
  which has been armed since 5.10.3. Applied to every remaining raw statement on
  a request path, each of which was silently doing nothing on production: role
  changes from the user-edit dialog (which then reported the new role in the
  response, so the interface showed a save that had not happened — this now
  fails loudly instead), closing out an expired ownership-transfer grace window,
  re-tagging a row after a storage transfer completed and verified, and reading
  back the stored OpenAI key.
- Every silent exit in the notification helper now logs which rule fired and
  why. The empty-recipient path — an editor annotating their own upload, leaving
  only the Project Managers, of whom there were silently none — is what hid all
  of the above for months, and it could only be investigated by reading rows out
  of Postgres by hand.
- Releases no longer race each other. The workflow gains a `concurrency` group,
  so tags queue instead of running in parallel. Pushing four tags at once had
  each build end by moving `:latest` to its own image, last finisher winning: the
  batch through v6.20.2 left `:latest` on 6.20.1, and the 6.20.2 image never
  published at all. `cancel-in-progress` is false — a release already uploading
  layers must finish rather than be killed by the next tag.

### Added

- `scripts/backfill-copied-comments.mjs` repairs comments that were pasted in
  before the fix above and so were never marked. It recognises a carried-over
  comment by its twin on an earlier version of the same stack — identical text at
  an identical timecode — which is inference rather than knowledge, because the
  fact itself was never recorded. Dry run by default: it prints what it would
  change, grouped by cut, and writes only with `--apply`.

## [6.20.2] - 2026-08-19

### În zona de fondator scrolează conţinutul, nu fereastra

Shell-ul era `min-h-screen` cu bara laterală `sticky top-0`, deci o pagină
lungă scrola tot documentul. Sticky ţinea bara în cadru, dar doar marginea ei
de sus: panoul are înălţimea unui ecran, aşa că dincolo de punctul acela se
termina şi lăsa o coloană goală sub numele tău pentru tot restul paginii.

Acum shell-ul e fixat la înălţimea ferestrei şi doar coloana de conţinut are
overflow. Bara laterală e mereu exact cât fereastra, nu mai există nimic sub ea
care să rămână gol, iar navigaţia nu mai poate ieşi din cadru.

`100dvh`, nu `100vh`: pe browserele mobile bara de unelte se strânge la scroll
şi `vh` nu o urmăreşte — de acolo vine clasa de bug-uri cu conţinut ascuns sub
bara de adresă.

## [6.20.1] - 2026-08-19

### Primul raport de producţie a găsit trei bug-uri — în scan, nu în server

Ambele CRITICAL din raport erau greşelile mele. Le scriu aici pentru că un scan
de securitate care dă alarme false e mai rău decât unul care omite verificarea:
te învaţă să ignori exact ecranul pe care l-ai construit ca să fii atent.

**„Application connects as a non-superuser" — fals.** Check-ul întreba
`SELECT current_user` prin `prismaPrivileged`, care e clientul greşit. Acela
există tocmai ca să deţină rolul de admin: rulează migrările şi citirile
cross-org de care depinde scanul însuşi. Întrebat dacă e privilegiat, răspunde
mereu „da" — deci verificarea raporta CRITICAL pe un sistem configurat corect.
Acum citeşte numele rolului din `DATABASE_URL` (cel folosit de fiecare
interogare a clienţilor) şi întreabă Postgres despre acel rol pe nume, deci
răspunsul nu mai depinde de cine pune întrebarea.

**„Application files unmodified since build" — tot fals.** Manifestul se
genera peste `scripts/`, pe care stage-ul builder îl are şi runner-ul nu — deci
12 fişiere „lipsă" şi un CRITICAL care spunea că nu rulezi codul pe care l-ai
livrat. Manifestul acoperă acum exact ce copiază runner-ul.

**Ultima pagină goală, şi „page 1 of 1" în subsol.** `bufferedPageRange` are
nevoie de `bufferPages: true`; fără el pdfkit trimite fiecare pagină pe măsură
ce o termină, raportează una singură, iar `switchToPage` adaugă o pagină nouă
în loc să se întoarcă la una veche.

**Al patrulea, mai blând:** avertismentul „Public URL is HTTPS" citea doar
`NEXT_PUBLIC_APP_URL`, dar aplicaţia îşi rezolvă adresa din setarea `appDomain`
din baza de date, iar apoi din antetele cererii. Un avertisment despre o
variabilă pe care aplicaţia n-o consultă nu se putea rezolva: setarea ei n-ar
fi schimbat nimic. Acum întreabă acelaşi lanţ pe care îl foloseşte aplicaţia.

Scorul de 44 din primul raport era, în bună parte, artefactul celor două
critice inventate.


## [6.20.0] - 2026-08-19

### Raport PDF, descărcabil după scan

Butonul apare doar pentru o rulare terminată. Un PDF al unui scan încă în curs
ar avea cifre care nu se adună, iar cine îl primește n-are cum să știe de ce —
ar concluziona doar că raportul e greșit, ceea ce ar fi concluzia corectă din
motivul greșit.

Documentul pleacă din clădire: cineva îl va trimite unui investitor, unui
asigurător sau departamentului IT al unui client, și va fi citit de oameni care
nu pot pune o întrebare de clarificare. Asta a decis fiecare alegere din el.

Spune pe ce instalație a rulat, în antet **și** în subsolul fiecărei pagini. Un
raport al unui laptop prezentat drept producție e cel mai rău lucru pe care
l-ar putea produce funcția asta, iar singura apărare e ca documentul s-o spună
pe fiecare pagină.

Eșecurile și avertismentele vin primele, cu linia în limbaj obișnuit. Un raport
care se deschide cu patruzeci de bife verzi e un material de marketing; unul
care se deschide cu ce e stricat e un document de securitate.

Check-urile care n-au putut rula sunt un grup separat, niciodată amestecate cu
trecerile. Diferența dintre „am verificat asta" și „n-am putut verifica asta" e
toată valoarea raportului, iar amestecarea lor e felul în care un document
devine necinstit fără ca nimeni să fi mințit.

Fără logo-uri, fără gradiente, fără cadran de scor. Se printează alb-negru pe
imprimanta cuiva din birou și tot se citește. Foloseşte `pdfkit`, acelaşi
renderer ca raportul de platformă — o singură stivă PDF în proiect, nu două
care se depărtează una de alta.

### Scan zilnic, cu doar ce se poate schimba fără deploy

Împărțirea nu e „important vs neimportant" — toate etapele contează. E „se
poate schimba asta fără un deploy?".

O vulnerabilitate de dependință, un fișier modificat, un DMARC lipsă: niciuna
nu poate deveni adevărată între două deploy-uri ale aceleiași imagini, deci
verificarea lor zilnică e zgomot care costă interogări DNS și un hash pe tot
directorul. Un worker mort peste noapte, o politică RLS pe care a modificat-o
cineva, un link făcut public azi după-amiază, un purge care s-a oprit: alea
sunt exact lucrurile care se strică fără să deployeze nimeni.

Deci zilnic rulează opt etape, iar săptămânal toate douăsprezece. Dacă amândouă
sunt scadente în aceeași oră, rulează doar cea completă — un scan complet
acoperă tot ce face cel zilnic, iar rularea ambelor ar scrie două rânduri care
spun același lucru.

Comparația pentru alerte se face **între rulări de același fel**. Un scan zilnic
comparat cu unul săptămânal ar vedea dispărând fiecare check exclusiv-complet
și l-ar raporta ca rezolvat, apoi ca nou-stricat când rulează iar cel
săptămânal — o alertă care strigă „lupul" după orar.

Pagina spune explicit când te uiți la o rulare zilnică, și ce nu acoperă ea.


## [6.19.0] - 2026-08-19

### Fiecare avertisment spune şi ce înseamnă, pe înţelesul omului

Un finding avea două rânduri: valoarea observată şi comanda de rulat. Amândouă
presupun că deja ştii de ce există check-ul. Lipsea propoziţia din mijloc — ce
se poate întâmpla rău, fără jargon — iar fără ea lista e un set de ordine de
executat, nu o situaţie de înţeles. Exact persoana care trebuie să decidă ce
repară prima e cea pe lângă care erau scrise.

Acum fiecare avertisment şi eşec are o linie în limbaj obişnuit, aşezată
*înaintea* soluţiei, pentru că a decide dacă îţi pasă vine înaintea deciziei ce
faci. „Application connects as a non-superuser" a devenit „fiecare zid dintre
clienţi e ignorat pe conexiunea asta; un bug într-o interogare ar putea
întoarce datele altei companii". Şi la fel pentru toate celelalte 37.

### Fără bare de scroll orizontale

Banda de etape era o şină `min-w-max` într-un `overflow-x-auto` — adică o bară
orizontală prin construcţie. E un răspuns mai prost decât un al doilea rând,
pentru că etapele de dincolo de margine devin invizibile, nu doar mai jos. Acum
e o grilă care curge, iar liniile de legătură au dispărut cu ea: aveau sens
doar pe un singur rând.

Tabelele renunţă la coloane pe măsură ce ecranul se îngustează, în loc să
crească o bară. Adresa şi numărătoarea rămân până la cea mai mică lăţime — ele
sunt motivul pentru care există rândul; ţara şi clientul sunt context, iar
contextul e primul lucru la care renunţi.

Barele verticale folosesc acum `custom-scrollbar`, stilul aplicaţiei, nu griul
implicit al browserului.

### Scan automat săptămânal, cu notificare doar când merită

Un scan pe care trebuie să-ţi aminteşti să-l apeşi e un scan apăsat o singură
dată, în săptămâna în care l-ai construit. Problemele care contează apar *mai
târziu*: o vulnerabilitate publicată luna viitoare, un link făcut public în
martie, un certificat expirat. Niciuna nu se anunţă singură.

Rulează în worker, nu în containerul web — acela poate avea mai multe replici,
şi un timer acolo ar porni câte un scan de fiecare. Ceasul bate din oră în oră,
dar întrebarea „a trecut o săptămână?" se pune bazei de date, deci un container
care reporneşte de două ori pe zi nici nu sare săptămâna, nici nu scanează la
fiecare boot.

Notificarea pleacă doar pentru ce e **nou** faţă de scanul precedent. Un mail
săptămânal care spune „tot 3 avertismente" te învaţă să-l ştergi necitit, şi
apoi îl ştergi şi pe cel din săptămâna în care scria altceva. Prima dată când
un check se strică e o alertă; a cincea oară e un task, iar task-urile stau în
pagină, nu în inbox.

Corpul mesajului începe cu linia în limbaj obişnuit, nu cu detaliul tehnic.
Cine îl citeşte duminică pe telefon trebuie să ştie dacă se ridică de pe
canapea, iar „relforcerowsecurity is false" nu răspunde la asta.


## [6.18.1] - 2026-08-19

### Scanul spune cât a durat, ce n-a putut verifica şi pe ce sistem

„A apucat să verifice ceva? Parcă prea repede." E prima întrebare pe care şi-o
pune oricine în faţa unui scan care se termină într-o secundă, iar numărătorile
de passed/warnings/failures nu răspund la ea: o rulare cu 34 de check-uri şi
zero sărituri arată identic cu una în care jumătate din etape au renunţat în
tăcere.

Acum antetul spune „34 checks in 0.8s", iar dacă ceva n-a putut rula spune şi
câte — separat de treceri, pentru că un check care n-a rulat nu e o dovadă de
nimic. Linia din log a fiecărei etape numeşte la fel săriturile: înainte, o
etapă care n-a putut rula şi una care a rulat curat scriau amândouă „all
clear", ceea ce e cel mai înşelător lucru pe care îl poate spune un raport de
securitate.

Şi scrie pe ce instalare a rulat — mod plus hostul bazei de date. Un scan al
unui laptop nu e o dovadă despre producţie, iar un raport care nu spune la care
s-a uitat invită exact confuzia asta, inclusiv la cine l-a rulat.

## [6.18.0] - 2026-08-19

### Security — un tab nou în zona de fondator

Două întrebări care se pun în orice discuție de due diligence, cu date live în
loc de o afirmație: **cine încearcă să intre** și **suntem configurați ca să
rezistăm**.

#### Cine încearcă să intre

Fiecare încercare de autentificare, cu adresă, origine cu steag, ce nume a fost
încercat și dacă a mers. Top IP-uri, top țări, top nume de utilizator — plus un
buton de Block direct pe rând: un tablou care îți arată o adresă care îți bate
la login și te trimite în altă parte ca să faci ceva e un raport, nu un
control.

Tabelul nu e org-scoped, spre deosebire de tot restul schemei, și asta e
intenționat. Un login eșuat n-are organizație — credențialele n-au rezolvat la
niciun user, ceea ce e fix cazul care contează. Sub row-level security acele
rânduri ar aparține nimănui și ar fi invizibile pentru toată lumea, adică
echivalentul cu a nu le scrie.

Se înregistrează și succesele, nu doar eșecurile. „O autentificare dintr-o țară
din care n-ai lucrat niciodată" e vizibilă doar dacă succesele sunt acolo, iar
la întrebarea „cum ai ști dacă ai fost spart?" răspunsul „logăm eșecurile" nu e
suficient.

Ce **nu** se stochează, deliberat: parole sub nicio formă — nici hash-uite,
nici trunchiate, nici la eșec. O breșă a acestui tabel nu trebuie să fie o
breșă a credențialelor nimănui. Și nici User-Agent-ul brut, ci doar semnătura
grosieră `browser:os`.

#### Geolocalizarea nu pleacă nicăieri

Bază MaxMind locală, citită de pe disc. Alternativa evidentă — un apel la
ip-api sau ipinfo — ar trimite IP-ul fiecărui vizitator unui terț la fiecare
căutare. Sub GDPR asta e un transfer de date personale către un împuternicit pe
care trebuie să-l numești în politica de confidențialitate și cu care semnezi
un DPA, pentru privilegiul de a desena un steag. Ar strica și instalările
air-gapped, și ar da rate-limit exact la vârful de trafic pe care vrei cel mai
mult să-l măsori.

Fără bază locală, țara vine din antetul Cloudflare când există. Fără niciuna,
rândul se stochează fără țară și interfața arată adresa fără steag. Pagina se
degradează, nu cade.

Retenție 90 de zile, aplicată de worker la pornire și la fiecare șase ore.
Adresele IP sunt date personale; o politică de retenție pe care n-o aplică
nimic e mai rea decât lipsa ei, pentru că e o afirmație pe care o faci
clienților în timp ce ții datele la nesfârșit. Scanul are un check exact pentru
asta, care pică dacă purge-ul nu-și face treaba.

#### Scanul

Douăsprezece etape, cu bandă de progres și log live, ca la Wordfence.

Etapele **nu** sunt însă copiate. Jumătate dintre cele din Wordfence sunt
probleme de WordPress — „Spamvertising", scanat PHP după `eval()` injectat —
care nu pot apărea într-o aplicație Next.js compilată, rulată dintr-o imagine
de container imutabilă. Să livrez numele acelea cu nimic în spate ar fi
teatru, iar primul consultant tehnic pe care îl aduce un investitor ar găsi
check-urile goale într-un minut — ceea ce strică încrederea mai rău decât dacă
pagina n-ar exista.

Deci fiecare etapă citește stare reală: o setare din bază, o variabilă de
mediu, un fișier de pe disc, un număr de rânduri. Niciun check nu returnează o
constantă. Un check care nu poate rula spune SKIPPED și spune de ce, în loc să
treacă.

Ce verifică: starea serverului, transportul, tăria secretelor (entropie
Shannon, nu doar lungime), **izolarea între companii** (RLS activat *și* forțat
pe fiecare tabel cu `organizationId`, plus dacă aplicația se conectează ca
superuser — care ocolește orice politică), igiena sesiunilor, conturile,
expunerea datelor, integritatea fișierelor, siguranța conținutului,
dependențele, reputația de mail și postura de confidențialitate.

Izolarea între companii e cea pe care i-aș arăta-o primul unui investitor. Un
tabel cu RLS activat dar neforțat arată configurat și nu face nimic: rolul
proprietar e exceptat, iar acela e rolul cu care se conectează aplicația.

Scorul e ponderat, ca o singură problemă critică să nu se ascundă sub douăzeci
de check-uri trecute — modul de eșec al oricărei insigne „97% secure".
Check-urile sărite sunt excluse din calcul, nu numărate ca treceri.

Două etape au nevoie de artefacte generate la build (`.integrity-manifest.json`
și `.audit-report.json`, scrise de `scripts/build-security-artifacts.mjs`).
Fără ele raportează SKIPPED cu motivul. Un check care n-a putut rula nu
trebuie să arate niciodată ca unul care a trecut — distincția asta e diferența
dintre un scan și o insignă.

Documentație completă în `docs/SECURITY-CENTRE.md`.


## [6.17.1] - 2026-08-19

### Un update de browser te dădea afară din cont

„Iar am primit asta când am deschis calculatorul." Nu era inactivitate — era
Chrome care se actualizase peste noapte.

Legarea sesiunii de dispozitiv, introdusă în 6.13.0, stoca `sha256` peste
User-Agent-ul **brut**. Şirul acela conţine versiunea browserului, iar
browserele se actualizează singure: build-ul nou intră în vigoare la
relansare, adică exact când închizi laptopul seara şi îl deschizi dimineaţa.
Semnătura se schimba fără ca tu să fi făcut nimic, refresh-ul citea asta ca
„token folosit de pe alt dispozitiv", iar răspunsul la furt e maxim prin
construcţie: `revokeTokenFamily` omora toate sesiunile.

Acum semnătura e ce identifică de fapt maşina — familia de browser plus
sistemul de operare — cu versiunile scoase. Un token folosit din alt browser
sau alt OS tot cade, care e cazul pentru care există verificarea. Acelaşi
browser, un point release mai încolo, nu — n-a fost niciodată o ameninţare.
Mai grosier intenţionat: legarea de dispozitiv e a patra linie de apărare, în
spatele rotaţiei, detecţiei de replay şi plafonului absolut de 30 de zile, şi
nu merită să blochezi omul din propriul cont ca să strângi un backstop.

Definiţia stă acum într-un singur fişier. Patru rute o calculau — login,
register, accept-invitaţie şi refresh — fiecare cu copia ei privată. Se
potriveau doar din coincidenţă, iar modul de eşec când încetează să se
potrivească e tăcut şi total: login stochează o valoare, refresh calculează
alta, nepotrivirea e citită ca furt, şi omul îşi pierde toate sesiunile la
primul refresh.

Sesiunile create înainte de acest release nu sunt sacrificate: hash-ul vechi e
acceptat o singură dată, dacă vine de pe acelaşi dispozitiv, iar rotaţia îl
rescrie imediat în forma nouă. Altfel deploy-ul ar fi delogat pe toată lumea
simultan — fix eşecul pe care versiunea asta îl repară.

### Trezirea laptopului putea fi citită ca furt de token

La rotaţie, token-ul vechi era revocat **înainte** să se scrie succesorul în
cache, cu o scriere de fingerprint între ele. Orice refresh care nimerea
intervalul găsea un token revocat şi niciun succesor, concluziona „replay" şi
revoca toată familia de sesiuni. Intervalul e lat cât două drumuri la Redis —
invizibil la uz normal, şi lovit în plin când se trezeşte un laptop şi toate
tab-urile deschise fac refresh în aceeaşi milisecundă.

Ordinea e inversată. În fereastra rămasă, cel mai rău caz e o a doua rotaţie
concurentă: două token-uri de refresh valide pentru o sesiune, ambele în mâna
aceluiaşi om, iar rotaţia următoare taie unul. Un token în plus dat
proprietarului de drept e un preţ mai bun decât să-l încui pe dinafară de pe
toate dispozitivele lui.

### Ecranul de login nu mai dă vina pe inactivitate pentru orice

„Your session has expired due to inactivity" se afişa la **orice** eşec de
refresh — familie revocată, plafon absolut atins, o secundă în care baza de
date n-a răspuns. Mesajul trimitea pe toată lumea, inclusiv pe mine, să caute
o setare care nu era problema.

Acum doar cronometrul de inactivitate — singurul care chiar a văzut timpul
scurgându-se — spune „inactivity". Restul spun „Your session has ended", ceea
ce e adevărat şi nu inventează o cauză.


## [6.17.0] - 2026-08-18

> Acesta e conţinutul care purta numărul 6.16.0. Tag-ul acela a ajuns pe
> GitHub cu o eroare de tipuri şi build-ul a picat, deci nu există nicio
> imagine `6.16.0` — iar a-l rescrie ar fi însemnat două lucruri diferite sub
> acelaşi nume. Numărul e ars; conţinutul se livrează ca 6.17.0.
>
> Eroarea merită numită: CI-ul rulează `prisma generate`, aşa că `Comment` a
> primit coloanele noi de provenienţă, iar `as CommentWithReplies` de pe
> rândul optimist a încetat să se suprapună cu tipul. Local trecuse pentru că
> verificam împotriva unui client generat înainte de migrare.


### Un comentariu trimis poate primi ulterior fișier și adnotare

Scrii nota, dai send, și abia atunci îți dai seama că voiai să atașezi cadrul
de referință sau să încercuiești lucrul despre care vorbeai. Singura cale era
ștergi și scrii din nou — ceea ce arunca răspunsurile (se șterg în cascadă),
starea de rezolvat, reacțiile și locul comentariului în fir.

Nu există butoane noi. Cât timp un comentariu e deschis în edit, bara de jos —
aceeași pe care o folosești pentru un comentariu nou — lucrează pentru el:
desenul și fișierele adunate acolo intră în PATCH când dai Save pe comentariu.
Prima variantă dubla controalele în caseta de edit și era greșită: două locuri
din care poți atașa un fișier, și niciun mod de a spune cărui comentariu îi
aparține un desen.

Amănuntul care a costat două iterații: nu există niciun buton de „gata cu
desenul". Formele părăsesc pânza doar când rulează `finishDrawingMode`, iar
inițial singurul lucru care îl apela era butonul de trimitere din composer.
Deci săgeata desenată nu era comisă niciodată — stătea vie pe pânză, Save
n-avea ce să atașeze, iar forma rămânea pictată peste video fiindcă sesiunea de
desen nu se încheiase. Prima corectură a fost să nu mai blochez acel buton cât
ține editul; asta a mutat problema, n-a rezolvat-o, pentru că presupunea că
apeși un buton înainte de Save — un al doilea pas ascuns pe care nimeni n-are
de unde să-l ghicească.

Acum **Save** încheie desenul. Desenezi, dai Save pe comentariu, săgeata
aterizează pe el. Dacă ai intrat în modul de desen fără să desenezi nimic, Save
îl închide oricum, altfel pânza ar fi continuat să înghită clicurile pe video
după ce editul s-a închis.

Rutarea nu mai depinde nici de evidența de interval. Aceasta se populează doar
dacă timecode-ul comentariului se parsează — corect pentru scopul ei, dar un
comentariu cu timecode lipsă sau ciudat ar fi pierdut tăcut adnotarea. Id-ul
comentariului editat se reține separat, necondiționat.

Un lucru de subliniat: **nu** e delete-and-recreate, deși rezultatul vizibil e
același. E un UPDATE. Ai cerut „ca și cum șterge comentariul vechi și adaugă
unul nou cu tot ce trebuie" — rezultatul e exact acela, dar fără să detoneze
conversația agățată de el.

Serverul validează atașamentele la fel ca la creare: un id de asset venit din
browser e o pretenție, nu un fapt, deci trebuie să existe, să fie pe videoul
comentariului, să fie neatașat, iar pentru non-admini să provină din propria
sesiune de upload.

### Comentariile aduse din altă versiune nu se mai pot edita

Un comentariu lipit e o **consemnare** a ceea ce a spus cineva pe altă
tăietură. Editarea lui ar rescrie tăcut acea consemnare: textul din fața ta n-ar
mai fi textul care s-a scris, și n-ar mai exista nimic cu care să-l verifici.
Deci sunt read-only — le rezolvi, le răspunzi, le ștergi, dar nu pui cuvinte în
gura autorului. Dacă nota trebuie reformulată pentru tăietura curentă, aia e un
comentariu nou.

Tratamentul se aplică oricărui comentariu lipit, nu doar celor care își știu
versiunea: card estompat, fără Edit în meniu, pin gri pe timeline. Iar pinul
arată „C", nu inițialele autorului — pe un marker inițialele răspund la „cine a
spus asta", ceea ce pentru o notă adusă e întrebarea greșită și un răspuns ușor
înșelător: omul n-a spus-o aici.

### Ataşamentele: se închide singur, şi vezi poza

Dialogul de upload afişa „All files uploaded ✓" şi apoi aştepta să apeşi Done.
Nu mai avea nimic de spus: treaba era gata, pastila era deja în composer în
spatele lui, iar singurul lucru pe care îl obţinea clicul era să închidă o
cutie goală. Acum se închide instantaneu.

Prima variantă îl ţinea 700ms pe bifa verde, pe teoria că o clipă de
confirmare linişteşte. În practică se citea ca un fulger de interfaţă la care
n-ai apucat să reacţionezi — mai rău decât ori să-l arăţi ca lumea, ori să nu-l
arăţi deloc. Confirmarea e thumbnail-ul care apare în composer, şi ăla rămâne.

Dacă un fişier a dat eroare, dialogul rămâne deschis: acolo chiar mai e ceva de
spus, iar închiderea ar ascunde exact fişierul care are nevoie de atenţie.

Preview şi în lista din dialog, cât fişierul aşteaptă să plece. Iar pastila din
composer arată tot imaginea, nu numele ei. Un screenshot
numit „CleanShot 2026-08-18 at 21.33.49.png" nu-ţi spune nimic despre dacă ai
prins cadrul corect, şi ăsta e singurul lucru pe care vrei să-l verifici
înainte de send. Thumbnail-ul e fişierul local, deci apare instantaneu şi nu
costă niciun request. URL-urile se fac o dată, la alegerea fişierului, nu în
JSX: acolo ar fi însemnat un URL nou la fiecare re-randare — şi sunt multe cât
se mişcă o bară de progres — scurgând câte unul pe cadru, fără să mai rămână
vreo referinţă cu care să-l eliberezi. Se eliberează când rândul sau pastila
dispare, şi când dialogul se închide.

Odată ce începe upload-ul, preview-ul lasă locul spinner-ului şi bifei:
atunci întrebarea e progresul, nu identitatea fişierului.

### Textul din composer curge sub timestamp

Chip-ul de timecode și textarea erau două coloane surori într-un flex, deci
textul avea propria lui coloană mai îngustă și fiecare rând nou rămânea
indentat lângă chip — un bloc zdrențuit care nu semăna deloc cu comentariul
după send, unde textul revine la lățimea întreagă pe sub timecode.

O textarea nu poate curge în jurul unui float, așa că acum chip-ul e poziționat
peste colțul din stânga-sus, iar textarea primește un `text-indent` cât
lățimea lui. Indentul se aplică doar primei linii, adică exact regula dorită:
începe după chip, continuă pe sub el. Lățimea se măsoară, nu se ghicește —
eticheta variază de la „0:14" la „11:06 → 13:03", iar butonul X apare abia
după ce există un IN point.


### Comentariile versiunii precedente, aduse pe versiunea nouă

Exportezi v2 și panoul de comentarii e gol, deși tot feedback-ul pe care vrei
să-l bifezi e pe v1. Frame.io pune aici „N comments on other versions" cu un
buton View, care te duce în altă parte. Pentru omul care tocmai a exportat v2
asta e direcția greșită: nu vrea să citească notele lui v1 altundeva, le vrea
în fața tăieturii noi, ca să le poată rezolva.

Deci: „No comments on this version · 4 on v1" și un buton care le aduce aici.
Versiunea sursă e cea mai recentă **care are comentarii**, nu strict v(n-1) —
un fix rapid pe care nu l-a comentat nimeni n-ar trebui să ascundă notele de
pe tăietura dinainte. Butonul apare doar în review-ul intern: e o decizie de
flux de lucru, nu de feedback.

Comentariile aduse primesc un tag chihlimbariu „Previous version · v1" și stau
estompate, ca ochiul să găsească întâi feedback-ul scris pe tăietura curentă;
la hover revin la opacitate completă, pentru că adesea nota veche e chiar
motivul pentru care ești acolo. Pe timeline, pinii lor se desenează gri în loc
de culoarea autorului. Identitatea contează mai puțin decât „e proaspăt sau e
rămas din runda trecută", iar griul răspunde la asta fără legendă.

Tag-ul rămâne permanent, inclusiv după ce marchezi comentariul rezolvat.
Peste o lună tot vrei să știi că nota s-a scris pe v1 — mai ales dacă între
timp a supraviețuit la două runde fără să fie rezolvată. Provenanța se
stochează denormalizat, cu etichetă cu tot: un join către rândul sursă ar
returna gol exact când versiunea veche e ștearsă sau redenumită, adică fix
când informația contează cel mai mult.

Copy/paste manual din meniul cu trei puncte rămâne exact cum era, pentru
mutări între videouri care nu sunt versiuni unul altuia.

### Copy la comentarii ia și răspunsurile

Copy aplatiza firul: răspunsurile ori se pierdeau, ori aterizau ca note
separate de nivel unu. Rezultatul era un perete de întrebări orfane pe
versiunea nouă — inclusiv unele la care se răspunsese deja cu „rezolvat, vezi
la 0:14". O notă de review fără discuția ei nu doar că pierde detalii, ci
induce activ în eroare pe următorul recenzent.

Acum răspunsurile călătoresc cu părintele lor și se recreează tot ca
răspunsuri. Un nivel de adâncime, ca în interfață. Ruta de comentarii întoarce
id-ul rândului nou creat într-un antet `X-Comment-Id`: corpul rămâne ce
așteaptă fiecare apelant existent — toate comentariile proiectului — dar
pentru a agăța un răspuns e nevoie de id-ul părintelui, iar scormonitul după
el prin listă, după conținut și oră, ar fi fost o ghicitoare.

### Tagurile de sub video încap pe două rânduri când trebuie

6.14.0 le-a fixat pe un singur rând, ca un card HD+ să nu stea cu un rând mai
înalt decât vecinii lui. Corect la lățimi de desktop, greșit imediat ce grila
se îngustează: trei tag-uri pur și simplu nu intră într-un card de 180px, iar
`nowrap` plus `overflow-hidden` răspundea la asta tăind ultimul cuvânt în
două. Un al doilea rând e răspunsul onest, iar cardurile dintr-un rând se
întind oricum să se potrivească, deci grila rămâne dreaptă în ambele cazuri.


### „Start free with your team" promitea ceva ce nu vindem

CTA-ul final de pe landing spunea „Start free with your team and your first
10 GB". Tierul gratuit e **un singur loc** — owner-ul — plus 10 GB, exact cum
scrie cardul de pricing cu două secțiuni mai sus: „1 team member". Fraza se
citea ca „toată echipa e gratis", adică se contrazicea cu propriul tabel de
prețuri de pe aceeași pagină.

Acum: „Start free on your own, with your first 10 GB. Invite a client at no
cost." Clienții n-au fost niciodată locuri plătite, deci partea care chiar e
gratis e spusă explicit, în loc să fie subînțeleasă greșit.

Restul paginii era deja corect — cardul de pricing, JSON-LD-ul din `page.tsx`
și `llms.txt` spun toate „1 team member".


### Scrub-ul pe coperta unui folder arăta patru cadre deodată

Sprite-ul de storyboard nu mai e 10×10 din 6.9.3 — worker-ul îl dimensionează
după durată (aproximativ un cadru pe secundă, între 100 și 400 de celule, până
la 20×20). Cardul de video a învățat asta în 6.12.0, dar plăcuțele din coperta
folderului nu: API-ul le trimitea `storyboardUrl` **fără** dimensiuni, iar
componenta cădea pe fallback-ul de 10×10. Pe o foaie de 20×20 asta înseamnă că
fiecare „cadru" desenat era de fapt un bloc de 2×2 cadre reale — exact
împărțirea în patru din captură. De aceea se vedea doar la scrub pe folder: în
interiorul folderului cardul primea dimensiunile corecte.

Acum grila călătorește întotdeauna împreună cu foaia. Am reparat și grila de
videouri din share-ul de folder pentru clienți, care avea aceeași scăpare —
`storyboardUrl` fără `storyboardCols` / `storyboardRows`.

### Poți răspunde la un răspuns

Doar comentariul rădăcină avea buton de Reply, deci în momentul în care un fir
primea un răspuns conversația nu mai avea unde să continue: trebuia să deschizi
un comentariu nou de nivel unu și pierdeai contextul.

Răspunsul se atașează tot de comentariul rădăcină, nu se cuibărește mai adânc.
Modelul de date permite orice adâncime, dar un fir de review care se indentează
la nesfârșit devine ilizibil lângă un video. În schimb, composer-ul se deschide
cu „@Nume " deja scris și cu cursorul după el, ca să fie clar cui i se răspunde.

### O eroare de randare nu mai aruncă tot afară din aplicație

Nu exista niciun `error.tsx` în arbore, deci orice excepție în timpul
randării ajungea la pagina implicită din Next: „This page couldn't load", în
afara layout-ului nostru, fără stil, fără navigație și — partea care chiar
costă — fără nicio indicație despre *ce* a crăpat. Cine o nimerea putea doar să
raporteze „s-a stricat", iar noi ghiceam.

Acum apare ecranul aplicației, cu „Try again" și „Go back", și cu mesajul erorii
plus `digest`-ul de la Next la vedere. Mesajul nu e ascuns după o verificare de
mediu: e un produs pe care oamenii îl rulează cu materialul lor pe serverul lor,
iar „Cannot read properties of null" respectă mai mult timpul lor decât o
ridicare din umeri. Stack trace-ul rămâne în consolă.

## [6.15.0] - 2026-08-18

### În fullscreen dispare și cursorul, nu doar bara

Regula exista din 6.9.0 — „cursorul pleacă odată cu bara" — și era scrisă pe
containerul player-ului. Doar că `cursor` se moștenește, iar orice descendent
care își declară propriul cursor câștigă: elementul `<video>` e `cursor-pointer`
pentru click-to-play și acoperă tot ecranul în fullscreen. Deci cursorul pe care
îl vedeai era mereu al lui, iar `cursor-none` de pe părinte n-a avut niciodată
ce să suprascrie.

Acum regula se aplică și pe `<video>`, nu doar pe container.

### Când se termină clipul, ieși din fullscreen

Motivul pentru care erai în fullscreen s-a încheiat odată cu clipul. Înainte
rămâneai pe un ecran negru cu ultimul frame înghețat, fără o ieșire evidentă în
afară de Escape — iar comentariile, versiunile și tot ce vrei fix în momentul în
care s-a terminat un review sunt în layout-ul normal.

Se declanșează pe evenimentul `ended`, nu pe „currentTime a ajuns la durată":
dacă tragi playhead-ul până la capăt, `ended` nu se emite, deci scrub până la
ultimul frame în fullscreen te lasă acolo. Ieșirea acoperă toate cele trei
moduri de intrare, inclusiv fullscreen-ul nativ de `<video>` de pe iPhone
Safari, pe care `document.exitFullscreen` nu îl cunoaște deloc.

Pe lângă asta, `ended` marchează acum explicit player-ul ca oprit — nu toate
browserele emit `pause` împreună cu `ended`, iar fără asta bara s-ar fi ascuns
peste un clip terminat.

## [6.14.0] - 2026-08-17

### Bannerul de upload spune cât de repede merge, și te lasă să-l oprești

„Iar nu apare viteza" avea o explicație pe care n-o spusesem: **viteza n-a fost
niciodată în banner**. MB/s trăia doar în lista din modalul de upload, peste
evenimentele lui TUS. Bannerul din colț e altă suprafață — o citire de pe
server — deci arăta un procent care uneori stătea pe loc minute întregi, fără
să poți deosebi „încet" de „mort".

Acum bannerul calculează viteza din diferența de `uploadProgress` între două
poll-uri, cu o medie exponențială ca să nu sară de la 40 MB/s la 0 când două
chunk-uri cad în aceeași fereastră. Merge pentru orice sursă: alt tab, alt
browser, sau `bulk-upload.mjs` de pe alt calculator — browserul care se uită
nu are nevoie de niciun transfer propriu ca să măsoare.

Fără bytes 20 de secunde, rândul spune „No data for 24s — retrying" și se
stinge vizual. Nu mai pretinde că lucrează.

### Timeout-ul chiar închide bannerul

Watchdog-ul din modal făcea deja partea grea: fără bytes 30 de secunde reia o
dată transferul, iar dacă se blochează iar îl marchează eșuat. Dar se oprea
acolo — rândul rămânea `UPLOADING` în baza de date, deci bannerul global
continua să arate „1 in progress" la procentul unde murise, până când mătura
de upload-uri abandonate observa. Aia rulează la 30 de minute.

Clientul știa cu o jumătate de oră mai devreme. Acum spune.

### Cancel din cerculețul de status

Treci cu mouse-ul peste bulina de upload sau peste inelul SD/HD/4K de la
encoding și devine un coș de gunoi. Click → confirmare → se oprește.

Pipul e deja obiectul de stare al rândului, deci ieșirea de urgență stă exact
unde se uită ochiul, fără să adaug un buton pe fiecare rând. Anularea șterge
rândul, nu îl trimite în Trash: un fișier pe jumătate urcat sau pe jumătate
encodat nu e ceva ce vrei să recuperezi. Iar dacă fișierul fusese pus peste un
video existent ca versiune nouă, ștergerea rândului îl scoate automat din
stiva aia — reel-ul revine la versiunile care chiar există.

### „Stop" nu oprea de fapt encodarea

Prima variantă doar refuza să SALVEZE tierul după ce se termina — ffmpeg
continua să mestece un 4K încă zece minute după click, vizibil în meniul de
calitate din player ca tiere care încă urcau. Mecanismul de abort exista deja,
pentru cazul „videoul a fost șters în timpul encodării"; acum e folosit și
aici. Verificarea se face pe același tick throttled ca scrierea progresului,
deci costă un GET Redis la 1,5 secunde per encode activ, iar procesul ffmpeg
chiar primește SIGTERM.

### Tag-ul de calitate nu apărea

Datele erau în răspunsul API, dar `FolderBrowser` construiește pentru fiecare
card un obiect cu câmpuri enumerate explicit, iar `completedTiers` nu era
printre ele — ajungea `undefined` la card, deci chip-ul nu se randa niciodată.

### Bannerul rămânea agățat după „Stop and keep"

Rândul se oprea corect, dar nu pleca. `/api/processing-status` păstrează
intenționat în banner un video READY cât timp BullMQ mai raportează un job
activ pentru el — altfel rândul ar dispărea în clipa în care aterizează primul
tier, deși worker-ul e evident încă ocupat. După un stop, regula lucra
împotriva noastră: tierul deja intrat în ffmpeg rămâne „activ" până se termină,
deci videoul oprit stătea în banner la 100%, fără nimic de făcut și fără cale
de a-l închide.

Acum un video oprit explicit e scos din acel set. Un singur MGET peste câteva
id-uri, deci poll-ul rămâne ieftin.

### Badge-ul „Encoding HD…" de pe thumbnail a dispărut

Spunea exact ce spune bannerul din dreapta-jos, într-un loc unde se bătea cu
eticheta de versiune și cu durata, și îl deducea din `plannedTiers` — o
intenție stocată, pe care un encode oprit o lasă învechită. Două suprafețe care
raportează același lucru, una dintre ele dintr-o sursă mai proastă, înseamnă o
suprafață în plus. Bannerul e viu (citește BullMQ), acolo stă și butonul de
Stop, și e singurul loc care mai susține că un video se encodează.

### Scrub-ul pe carduri arăta un mozaic pe clipurile lungi

Sprite-ul e dimensionat după durată din 6.9.3 (aproximativ un cadru pe
secundă, până la 20×20), dar cardul, picker-ul de comparație și copiile lor
private citeau în continuare foaia ca 10×10. Sub ~100 de secunde cele două
coincid și nimic nu părea greșit — de asta a supraviețuit. Peste, o foaie de
20×20 citită ca 10×10 arată patru cadre deodată, exact mozaicul din captură.

6.9.3 a reparat player-ul și reel-ul de versiuni și a ratat celelalte două
locuri. Acum toate folosesc același cititor, cu geometria înregistrată pe
versiune, și nu mai există nicio copie locală a presupunerii 10×10.

### Scrub pe thumbnail: un seek pe frame, nu unul pe mișcare de mouse

Cardurile fără sprite de storyboard cad pe varianta veche de scrub — un
`<video>` ascuns căruia i se schimbă `currentTime`. Fiecare `mousemove` făcea
un seek, iar fiecare seek cere altă bucată din fișier: un trackpad la 120 Hz
care traversează un card genera ~120 de cereri autentificate pe secundă,
fiecare cu verificare de token și citire de fișier. Câțiva oameni care se
plimbă prin grilă puteau ține serverul ocupat derulând înainte și înapoi
același clip.

Acum poziția cea mai nouă e reținută și aplicată o dată per frame. Ochiul nu
distinge 120 de seek-uri pe secundă de 60 — decodorul oricum le aruncă pe
majoritatea.

### Tag de calitate pe cardul de video

Înainte de „Video 16:9" apare acum SD / HD / HD+ / 4K. Se citește din tierele
**terminate**, nu din cele planificate: planul e o intenție, iar de la 6.14.0
poate fi oprit intenționat la jumătate — un video oprit la SD nu are voie să
se laude cu 4K.

Rândul de tag-uri a fost scos din coloana cu numele și mutat sub ea, pe toată
lățimea cardului. Înăuntru primea doar cât spațiu rămânea de la butonul kebab,
deci al treilea tag se rupea pe rândul doi (cardul creștea și grila arăta
neuniform) sau se tăia — „Personal Se…" — cu jumătate de card gol în dreapta.

### Stop la encoding păstrează calitățile deja gata

Anularea unui encode nu mai înseamnă „aruncă videoul". Înseamnă „oprește-te
aici".

- Stop în timpul **SD**: nu există încă nicio calitate redabilă, deci videoul
  se șterge — ca până acum.
- Stop în timpul **HD**: videoul rămâne, redabil la SD.
- Stop în timpul **HD+**: rămâne cu SD și HD.

Dialogul spune exact ce supraviețuiește, iar butonul se numește „Stop and keep
SD + HD" în loc de un „Cancel" care nu promitea nimic.

Trei lucruri trebuie să se întâmple împreună, altfel scara crește la loc: un
semnal către worker (tierul aflat în ffmpeg chiar acum e abandonat, nu salvat
un minut mai târziu), scoaterea tierelor din coadă, și micșorarea lui
`plannedTiers` la ce s-a terminat — altfel fiecare bară de progres din aplicație
ar continua să împartă la un numitor care nu mai poate fi atins, iar videoul ar
rămâne „83% encodat" pentru totdeauna.

Tierul întrerupt e abandonat, nu salvat: dacă HD se termină la două secunde
după click, nu apare oricum în listă — ai spus că nu îl vrei. Reprocesarea
manuală șterge semnalul, deci un encode nou pornește curat.

### Pauza la upload arunca o excepție necapturată în proces

Vizibil doar în log, și exact genul de lucru care nu trebuie ignorat:

    Error: aborted { code: 'ECONNRESET' }
    ⨯ uncaughtException: Error: aborted

Pauza întrerupe cererea PATCH în zbor. `IncomingMessage` emite atunci `aborted`
și o eroare `ECONNRESET`, iar fiindcă stream-ul era predat serverului TUS fără
ca nimeni să ascluste `error` pe cererea originală, eroarea rămânea fără
handler. În dev, Next o afișează și merge înainte. În producție,
`uncaughtException` e un eveniment la nivel de proces — un upload pus pe pauză
nu are ce să decidă despre soarta serverului.

Nici nu e o eroare, de fapt: utilizatorul a apăsat Pause, iar TUS e construit
să reia exact de acolo. Acum abandonul e recunoscut ca atare (pauză, cancel,
tab închis), nu se mai scrie pe un socket deja închis, iar zgomotul din log
apare doar cu `DEBUG_UPLOADS=true`.

### „Failed to load folders (HTTP 500)" în timpul encodării

Aceeași eroare de BigInt ca la 6.9.1, într-un loc pe care nu-l acoperisem
atunci. `enrichVideosForAdmin` — helperul din spatele listei de foldere —
converteà de mână doar `originalFileSize`, în timp ce `...v` copia mai departe
toate celelalte coloane. În clipa în care worker-ul scria prima dimensiune
per-tier (`preview480Size`, exact după ce se termina SD-ul), ruta începea să
arunce „Do not know how to serialize a BigInt" și lista de foldere pica la
fiecare 3 secunde, în timp ce encodarea mergea liniștită mai departe. De asta
revenea aplicația când dădeai stop: nu mai apărea nicio dimensiune nouă.

Enumerarea câmpurilor pe nume e o listă care se învechește de fiecare dată când
se adaugă o coloană BigInt. Conversia după TIP nu poate. Helperul folosește
acum `jsonSafe`, ca celelalte două rute reparate în 6.9.1.

### Bannerele terminate dispar în 2 secunde

Starea „All uploads complete" / „All processing complete" stătea pe ecran mult
mai mult decât scria în cod. Întârzierea era declarată 5 secunde, dar nu era un
timer — era o comparație de timestamp evaluată la fiecare poll, iar pollul
rulează la 3 secunde. Pollul care vedea primul `count === 0` doar nota
momentul; comparația se făcea la pollul următor (3s, sub prag), deci resetul
cădea abia la al treilea. Real: 6–9 secunde, plus până la 3 secunde până când
pollul observa că lucrarea s-a terminat. Între 6 și 12 secunde de banner
terminat peste grid — se citea ca interfață blocată, nu ca o confirmare.

Acum e un `setTimeout` adevărat de 2 secunde, deci valoarea din cod e valoarea
pe care o vezi. Timerul se armează o singură dată — re-armarea la fiecare poll
cât timp contorul stă pe zero ar împinge termenul la infinit, exact capcana pe
care versiunea cu timestamp o evita și din cauza căreia depășea propriul prag —
și se anulează dacă apare lucru nou în fereastra de grație. Bannerul de upload
din modal a trecut de la 5s la aceleași 2s, ca ambele stive din dreapta-jos să
se golească în același ritm.

### Un upload întrerupt de refresh se poate relua

Nu automat — și merită spus de ce, pentru că e o graniță, nu o scăpare.
Bytes-ii vin dintr-un obiect `File` pe care browserul l-a dat paginii când ai
ales fișierul. La reîncărcare acel obiect dispare, iar nicio pagină nu poate
redeschide singură un fișier după cale. Asta e voit, din motive de securitate.

Restul supraviețuiește însă complet: serverul are fișierul parțial și offsetul
exact, iar amprenta e în `localStorage`. Lipsea doar puntea. Acum, după un
refresh, apare un card care spune că ai un upload neterminat și cere fișierul
din nou. Îl alegi, transferul continuă **de unde a rămas** — nimic din ce s-a
urcat deja nu se retrimite.

Se verifică mărimea fișierului înainte de reluare, ca să nu poți continua din
greșeală cu alt fișier peste sesiunea veche, iar oferta apare doar dacă
serverul mai consideră rândul `UPLOADING`. „Discard" șterge sesiunea și
amprenta.

Cardul folosește aceeași rețetă de sticlă ca bannerele de status de sub el —
navy translucid, spălare radială în culoarea de accent, blur de 40px, inel de
un pixel. Iar odată ce transferul e reluat, oferta dispare: rândul rămâne
`UPLOADING` (corect, se urcă din nou) și amprenta rămâne în localStorage
(corect, tus are nevoie de ea), deci fără o evidență a ceea ce tabul curent a
preluat deja, scanarea următoare re-oferea exact uploadul tocmai pornit.

### Re-upload după un refresh: fișierul se urca în gol

Cel mai urât bug din release, pentru că se termina cu „succes".

Reîncarci pagina în timpul unui upload, anulezi transferul rămas la jumătate,
apoi alegi din nou același fișier. `tus-js-client` își găsește amprenta în
`localStorage` și reia vechea sesiune — a cărei metadată numește un rând
`Video` pe care anularea tocmai l-a șters. Fiecare chunk ateriza pe nimic
(`No record was found for an update`, apoi `Video not found`), transferul „se
încheia", și videoul nu apărea niciodată.

Două straturi de reparație, pentru că fiecare acoperă ce celălalt nu poate:

- **Client**: înainte să aibă încredere într-o reluare salvată, întreabă
  serverul dacă rândul mai există. Dacă nu, șterge amprenta și pornește curat.
  Bytes-ii se retrimit — prețul corect pentru un upload anulat.
- **Server**: un `P2025` la scrierea progresului nu mai e înghițit ca o
  nimica toată. Înseamnă că sesiunea aparține unui rând șters, deci sesiunea e
  terminată pe loc, la primul chunk care observă. Clientul primește o eroare
  clară în loc de un gol. Înainte, asta se prindea abia la final, după ce tot
  fișierul fusese retrimis.

### X-ul întreabă înainte, și pune pe pauză cât întreabă

Anula din prima apăsare. Pe un fișier care se urcă de zece minute asta e o
greșeală scumpă, iar butonul stă exact lângă Pause. Acum un transfer în curs e
pus pe pauză — ca să nu se mai consume bytes cât stă întrebarea pe ecran — și
demontarea se face doar la confirmare. „Keep uploading" reia exact de unde a
rămas, singurul lucru la care TUS chiar se pricepe. Dacă transferul era deja
pus pe pauză de tine, rămâne pe pauză.

Rândurile care nu transferă — în așteptare, eșuate, terminate — se scot direct.
Nu e nimic în zbor de pierdut, iar o confirmare pentru „scoate asta din listă"
e doar un click în plus.

### X-ul din modal chiar anulează

Pauza mergea. X-ul nu: pornea demontarea și ștergea rândul din listă imediat,
fără să aștepte nimic. Două urmări. `abort(true)` trimite un DELETE către
serverul TUS — exact apelul care șterge fișierul pe jumătate scris de pe disc —
și nimeni nu-l aștepta, deci pe o legătură lentă bucata rămânea acolo. Iar
rândul dispărea din modal în timp ce în baza de date videoul era încă
`UPLOADING`, așa că bannerul din colț revenea cu bulina lui albastră: din
punctul de vedere al serverului, upload-ul continua.

Acum rândul rămâne pe ecran, scrie „Cancelling — removing what was uploaded…",
și abia după ce transferul e oprit pe server și rândul e șters dispare. Ordinea
contează: întâi oprim transferul, apoi ștergem înregistrarea — invers, un chunk
în zbor aterizează pe un rând care nu mai există. Modalul nu se închide cât
timp o anulare e în curs.

### „Encoding tiers · 0 / 2 done" lângă o bară la 16%

Ambele numere erau adevărate — zero *videouri* terminate — dar puse alături
arătau ca un bug. Eticheta spune „Encoding tiers", așa că acum se numără
tierele: se termină la câteva minute, nu la o jumătate de oră, și se mișcă
sub ochii tăi. Videourile care se termină ies din listă, deci tierele lor
sunt ținute într-o bază separată — altfel numitorul ar scădea pe măsură ce
lucrarea avansează și „3 / 8" ar deveni „1 / 4".

### Play după schimbarea versiunii pornea de la început

Schimbi versiunea: bara rămânea corect la momentul unde erai, previzualizarea
la fel, dar Play sărea la zero. Bara spunea adevărul — elementul `<video>` nou
pur și simplu nu fusese informat. Acum poziția e reaplicată la
`loadedmetadata`, cu clamp pe durata versiunii noi dacă e mai scurtă.

### Notificarea de reply te duce fix la comentariu

Ducea corect la video și te lăsa în capul firului să cauți singur răspunsul.
Pagina de review știe de mult să focalizeze un comentariu (`?comment=`) — doar
că notificarea nu avea id-ul ca să-l pună în link. Acum îl are: firul derulează
la cardul potrivit și acesta primește o singură pulsație de scale, ca ochiul
să aterizeze unde trebuie. Se respectă `prefers-reduced-motion`.


## [6.13.0] - 2026-08-17

> Livrat împreună cu 6.14.0, în aceeași imagine. Nu există tag `v6.13.0`:
> modificările de sesiune și cele de upload/encoding s-au întrepătruns în
> aceleași fișiere înainte să apuc să tai release-ul, iar un commit intermediar
> care să compileze singur n-ar fi fost sincer. Notele rămân separate pentru
> că sunt două subiecte diferite.

### Sesiuni de 30 de zile, făcute în siguranță

Fereastra de inactivitate pentru admin urcă de la 12 ore la **720 de ore**
pentru toate companiile. Panoul Security e ascuns tenanților din 5.11.0, deci
valoarea din baza de date *este* comportamentul produsului — un default, nu o
opțiune. Migrarea actualizează și rândurile existente, nu doar default-ul.

Ridicarea singură ar fi fost o înrăutățire, nu o îmbunătățire. Restul
release-ului există ca să o facă apărabilă.

### Refresh token-ul iese din localStorage

OWASP numește explicit `localStorage` ca loc nepotrivit pentru credențiale:
orice script de pe origine îl poate citi, deci un singur XSS — al nostru sau al
unei dependențe — preda sesiunea întreagă. La 12 ore era o idee proastă cu
fitil scurt; la 30 de zile ar fi fost una cu fitil de o lună.

Acum refresh token-ul călătorește într-un cookie `HttpOnly` + `Secure` +
`SameSite=Strict`, limitat pe calea `/api/auth`. JavaScript-ul aplicației nu-l
mai poate citi — acesta e tot rostul. Access token-ul rămâne în memorie, unde
era deja.

CSRF, pe scurt: toate rutele autentificate citesc un header `Bearer`, niciodată
cookie-ul, deci un POST cross-site n-are pe ce călări. Singurele două rute care
citesc cookie-ul sunt refresh și logout.

### Access token-ul redevine scurt

Un lucru găsit la review-ul propriei schimbări, înainte de livrare: access
token-ul era semnat cu durata sesiunii de admin. Cu 720h, bearer-ul pe care
îl acceptă fiecare rută API ar fi devenit valabil o lună — iar mutarea
refresh-ului în cookie n-ar mai fi însemnat aproape nimic. Acum access token-ul
are 15 minute și se reînnoiește tăcut; numărul mare spune cât stai autentificat,
cel mic spune cât valorează o credențială scursă.

### Plafon absolut de sesiune

Un `sat` (session started at) trece nemodificat prin fiecare rotație, iar
sesiunea moare la 30 de zile de la login indiferent cât de activă e. Rotația
reînnoiește token-ul, nu sesiunea. OWASP cere explicit un timeout absolut peste
cel de inactivitate: „încă ești logat" trebuie să înceteze cândva.

Consecință de spus direct: cu inactivitate 720h și plafon absolut de 30 de zile,
plafonul absolut e granița reală. Cronometrul de inactivitate nu mai apucă să se
declanșeze — exact efectul cerut.

### Furt de token: detectat, cu marjă pentru taburi

Rotația revocă token-ul vechi. Dacă unul deja rotit revine, cineva rejoacă o
copie — iar răspunsul sigur la un semnal ambiguu e „furt": toată familia de
token-uri moare. Verificarea amprentei de dispozitiv rulează prima, ca un token
prezentat de pe altă mașină să nu treacă.

Cu o marjă de 20 de secunde, totuși: două taburi care pornesc simultan prezintă
același token, iar al doilea nu e un hoț, e o cursă cu sine. În fereastra aceea
token-ul rejucat primește propriul succesor în loc de un logout global.

### Toate sesiunile vechi sunt invalidate

Orice refresh token emis înainte de 6.13.0 e refuzat. Cele vechi au stat în
`localStorage` și au 30 de zile de viață: o copie exfiltrată ieri ar fi rămas o
sesiune validă până luna viitoare, iar curățarea din browserul victimei șterge
doar copia ei. Toată lumea se autentifică o dată, iar asta e costul întreg al
migrării.

### Ce protejează acțiunile distructive

Ștergerea companiei, transferul de proprietate și schimbarea parolei cer parola
inline, ca înainte. Ștergerea definitivă din Trash NU cere — a fost încercată
în timpul dezvoltării acestui release și scoasă înainte de livrare: elementele
sunt deja șterse o dată de aceeași persoană, iar un prompt de parolă la fiecare
curățare de Trash e fricțiune care se învață să fie ignorată, nu securitate.

### Eliminat

- `framecomment_refresh_token` din `localStorage`. Este șters automat la prima
  încărcare după update — un rest de credențială nu se lasă în browserul
  nimănui.


## [6.12.0] - 2026-08-17

### Preview-ul din scrub arăta alt moment decât cel de sub cursor

6.9.3 a tratat simptomul. Sprite-ul e generat în worker din fișierul
**original**, cu `fps = celule / durata_probată`, în timp ce player-ul măsoară
cursorul față de durata **fișierului transcodat**. Când cele două durate diferă
— export cu frame rate variabil, pistă audio mai lungă decât imaginea, un
container care rotunjește în sus — sprite-ul e întins față de timeline: exact
la început, tot mai greșit spre final. Pe un clip de 82 s, hover la 01:16 putea
arăta deja cartonul de final.

Densitatea nu avea cum să repare asta: celule mai scurte pe o scară greșită
înseamnă tot cadrul greșit. Acum căutarea în sprite se face pe **durata cu care
a fost generat** (`Video.duration`), nu pe cea a player-ului. Se repară toate
sprite-urile existente, fără re-encodare.

Rămâne limita reală, spusă direct: un sprite este un eșantion. La ~1 cadru/
secundă preview-ul e cel mai apropiat cadru eșantionat, nu exact cadrul unde
ajunge click-ul. Pentru cadru identic garantat ar fi nevoie de un seek video
real la fiecare mișcare de mouse.

### Limita de inactivitate urcă la 720 de ore

Plafonul pentru logout-ul din inactivitate era 24 h — și era impus în trei
locuri, dintre care unul (`Math.min(seconds, 24h)` din `SessionMonitor`)
tăia în tăcere orice valoare mai mare setată din interfață. Acum maximul e
720 h (30 de zile), adică exact durata refresh token-ului: peste ea sesiunea
oricum nu poate supraviețui, deci un număr mai mare ar fi o promisiune pe care
stratul de autentificare nu o ține.

### Eliminat

- Textul „N files sent to your browser's downloads." de lângă Download All pe
  pagina publică de folder. Contorul de fișiere nu spunea nimic ce utilizatorul
  să nu vadă deja în bara de descărcări a browserului.


## [6.11.0] - 2026-08-15

### Aprobarea nu mai există

Un video nu mai poate fi „aprobat" sau „neaprobat". Conceptul a dispărut din
produs, nu doar din interfață: butoanele, rutele, notificările, emailurile,
setările și sortările care depindeau de el au fost șterse.

Motivul concret: descărcarea unui folder plat cerea aprobare per-video, în timp
ce arhiva ZIP nu o cerea. Aceeași cerere primea două răspunsuri diferite în
funcție de drum, iar clientul vedea „browserul a blocat descărcările" pentru
ceva ce serverul refuzase. Regula unică — dacă proiectul permite descărcarea,
fișierul se descarcă — face ca acel dezacord să nu mai poată exista.

### Ce se schimbă vizibil

- **Toate versiunile sunt vizibile în player.** Înainte, aprobarea unei
  versiuni le ascundea pe celelalte. Acum reel-ul arată stiva completă.
- **Comentariile nu se mai blochează niciodată.** Aprobarea îngheța firul de
  discuție; nu mai are ce să-l înghețe.
- **Descărcarea individuală funcționează pentru orice clip gata procesat**, deci
  regula „sub 15 fișiere, fără subfoldere → fișiere individuale" chiar se aplică
  în loc să cadă mereu pe ZIP.
- **Numele fișierului descărcat este cel real**, fără ofuscarea care ascundea
  titlurile de lucru înainte de aprobare.

### Eliminat

- Butoanele Approve / Unapprove, modalul de unapprove și badge-urile de status
- `POST /api/projects/[id]/approve` și `/unapprove`
- Emailurile `PROJECT_APPROVED` și `ADMIN_PROJECT_APPROVED`, plus evenimentul de
  notificare externă / push `VIDEO_APPROVAL`
- Setările „Allow client approval", „Auto-approve project" și „Use preview for
  approved playback" (proiect + valori implicite)
- Pasul „approve" din tutorialul clientului și permisiunea `approve`
- Worker-ul `clean-preview` — watermark-urile sunt oprite la nivel de aplicație
  din 1.0.8, deci previzualizarea „curată" era o copie identică a celei normale

### Bază de date

Coloanele rămân (ca să nu se piardă istoricul `approvedAt`), dar
`Video.approved` are acum default `true` și toate rândurile existente sunt
setate pe `true`. Proiectele blocate în statusul `APPROVED` — de negestionat
acum că rutele au dispărut — revin la `IN_REVIEW`.

### Site public, docs și metadate

Landing page-ul, metadatele SEO/JSON-LD, imaginea OpenGraph, `llms.txt`,
`llms-full.txt`, README, wiki-ul din `docs/`, manifestul PWA, catalogul TrueNAS
și `package.json` nu mai promit aprobare. Nu e cosmetică: vindeai o funcție
care nu mai există. Chip-ul „Approved by client" din hero a devenit numărul de
comentarii, butonul „Approve" din mock-ul de telefon a devenit câmpul de
comentariu, iar secțiunile „Approvals without accounts" / „Approve on the go"
au devenit „Review without accounts" / „Deliver on the go".

Ghidul de client din wiki a fost rescris acolo unde descria realitatea veche:
capitolul „Approving videos" a dispărut, iar regulile de descărcare descriu
acum comportamentul real (folder plat ≤ 15 fișiere → fișiere individuale, în
rest ZIP). Screenshot-ul „Share Page - Approved" a fost șters.

### Contabilitatea de fondator

Metrica „Approvals" a fost scoasă din dashboard, din raportul PDF și din
agentul de digest: ar fi rămas permanent 0, iar un zero pus într-un raport
pentru investitori arată ca o problemă, nu ca o funcție ștearsă.

## [6.10.1] - 2026-08-15

### „Your browser blocked multiple downloads" era un diagnostic greșit

Browserul nu bloca nimic. **Serverul refuza**: ruta de download per video
cere ca videoul să fie **aprobat**, în timp ce ruta de ZIP pe folder nu
cere asta. Deci un folder pe care clientul îl poate descărca ca arhivă
avea, fișier cu fișier, toate cererile respinse cu 403 — iar pagina îi
spunea utilizatorului să schimbe o setare de browser care n-avea nicio
legătură.

Două lucruri reparate:

1. **Fallback automat.** Dacă primul fișier e refuzat, calea individuală
   se abandonează imediat și se descarcă arhiva — care era oricum
   autorizată pentru acel folder. Fără mesaje, fără intervenția
   utilizatorului.
2. **Mesajul nu mai ghicește.** Spune doar ce s-a întâmplat efectiv —
   „4 files sent to your browser's downloads" — pentru că pagina chiar
   nu poate ști de ce n-a apărut un fișier.

**Rămâne o inconsecvență reală**, semnalată dar neatinsă: ZIP-ul pe folder
permite videouri neaprobate, iar descărcarea per video nu. Una dintre cele
două reguli e greșită. N-am relaxat un gate de permisiuni de capul meu.

## [6.10.0] - 2026-08-15

### Folder plat → fișiere, nu arhivă

Un folder partajat **fără subfoldere** și cu cel mult **15 fișiere** se
descarcă acum ca fișiere separate, nu ca ZIP. Cu subfoldere, sau peste 15
fișiere, rămâne arhiva.

Nu e doar mai curat — sunt trei câștiguri concrete: progres nativ per
fișier, reluare de către browser dacă pică unul, și dispare plafonul de
memorie. Managerul de descărcări acumulează **toată arhiva în memoria
browserului** înainte s-o salveze, deci un folder de 20 GB pur și simplu
nu se putea descărca. Ca fișiere separate, se poate.

Regulile sunt în `lib/download-mode.ts`, ca să nu se rătăcească: cu
subfoldere se face ZIP obligatoriu (patruzeci de fișiere aruncate în
Downloads în locul unui arbore e un răspuns mai prost, nu mai simplu), iar
peste 15 fișiere șiragul de descărcări e mai enervant decât o arhivă.

Decizia se ia pe server, în ruta de `/stat` care oricum era apelată
înainte de descărcare — acolo se cunoaște structura, nu se ghicește în
client. Dacă ceva eșuează, se cade înapoi pe ZIP, calea care a funcționat
mereu.

**Browserele cer permisiune** la prima descărcare multiplă de pe un site.
Dacă toate fișierele sunt refuzate, pagina spune asta explicit — un buton
care pare că nu face nimic e cel mai prost rezultat posibil.

### ZIP-ul nu mai comprimă degeaba

Arhivele treceau prin deflate nivel 6. Conținutul e video și imagini deja
comprimate: câștigul era ~0%, dar CPU-ul și timpul se consumau la fiecare
descărcare. Acum e `store` — același ZIP, aceeași mărime, sensibil mai
repede.

**Ce rămâne deschis:** un folder **cu** subfoldere și zeci de GB tot nu se
poate descărca, din cauza plafonului de memorie din browser. Pentru ăla e
nevoie de scriere directă în folder (File System Access API, doar pe
Chromium). Nu s-a făcut aici.

## [6.9.3] - 2026-08-15

### Preview-ul de pe timeline nu corespundea cu locul unde ajungea click-ul

Cauza, exact: sprite-ul de hover era un grid **fix 10×10 = 100 cadre**,
indiferent de lungimea clipului. Pe un video de 7:02 asta înseamnă **un
cadru la 4,2 secunde** — deci cadrul de sub cursor putea fi la ±2 secunde
de unde ajungea click-ul. Preview-ul nu mințea despre timp; arăta cel mai
apropiat cadru **pe care îl avea**. Ai fixat momentul în care actorul
întoarce capul, ai dat click și ai aterizat în altă parte.

Acum grid-ul **crește cu durata**, țintind ~1 cadru pe secundă (100–400
celule), iar geometria se salvează per video — un cititor care presupune
10×10 ar citi greșit orice sprite nou. Pe clipul tău de 7 minute:
**1,05 s/cadru în loc de 4,2 s**, adică eroarea scade de la ±2 s la
±0,5 s. Fixat și maparea în `FolderCard` și `QuickPreviewOverlay`, care
aveau același 10×10 hardcodat.

**Limita, spusă direct:** un sprite e un **eșantion**. Nici la un cadru pe
secundă preview-ul nu e cadrul exact în care aterizezi — e cel mai
apropiat cadru eșantionat. Preview frame-exact ar cere un seek video real
la fiecare mișcare de mouse, adică o cerere și o decodare de fiecare dată.
Asta e diferența dintre „alt cadru" și „același moment", nu identitate
perfectă.

**Videourile deja încărcate** păstrează sprite-ul vechi de 10×10 (citit
corect, ca legacy) până la regenerare. De aceea „Regenerate thumbnail"
reface acum **și** sprite-ul, la noua densitate — fără re-encodare, e o
singură trecere ieftină peste sursă.

## [6.9.2] - 2026-08-15

### Submeniul de rezoluții arăta transparent

Cauza: era randat **în interiorul** popover-ului părinte, care are el
însuși `backdrop-filter`. Un `backdrop-filter` imbricat filtrează un
fundal deja filtrat și tentat, așa că aceeași rețetă de sticlă ieșea
spălată. Acum e portat în `<body>`, ca sibling al meniului părinte,
poziționat din dreptunghiul rândului „Download" — amândouă eșantionează
pagina reală și arată identic.

### Badge-ul de notificări numără doar ziua de azi

Un număr permanent în colț încetează să mai fie semnal: după o săptămână
de „17" înveți să-l ignori, adică exact opusul scopului unui badge.
Clopoțelul arată acum doar **necitite de azi** — dacă azi n-a venit
nimic, nu apare niciun număr. Restanța întreagă a rămas la un click
distanță, în roșu, pe tabul **Unread**.

## [6.9.1] - 2026-08-15

### Fix urgent: un proiect nu se mai deschidea („Do not know how to serialize a BigInt")

Coloanele de mărime per rezoluție adăugate în 6.9.0 sunt `BIGINT`, iar
`JSON.stringify` aruncă pe BigInt. Ruta de proiect returna rândurile de
video prin spread, convertind **manual doar** `originalFileSize` — singura
coloană BigInt care exista atunci. În clipa în care un video primea o
mărime înregistrată, proiectul lui pica întreg. De aceea doar DFT era
afectat: acolo se deschisese meniul de download.

Fix-ul nu e încă o conversie pe câmp, ci `lib/json-safe.ts`: convertește
**după tip**, recursiv, la ieșire. Conversia câmp cu câmp e o regulă pe
care trebuie s-o ții minte; asta face imposibilă repetarea aceleiași
avarii la următoarea coloană BigInt. Aplicat pe rutele de proiect și de
folder (share și search construiau deja obiecte explicite, deci erau
în regulă).

### Meniul de download

- **Un singur buton.** Erau două — „Download" și „Download resolution" —
  ceea ce te punea să alegi între un verb și un verb-cu-substantiv
  înainte să fi văzut opțiunile. Acum „Download" deschide lista, iar
  **Original** e ultima intrare din ea.
- **Se închide după o secundă**, nu instant. Submeniul se deschide spre
  stânga, deci cursorul are de traversat un spațiu gol; cu închidere
  imediată, drumul trebuia făcut la pixel. Deschiderea rămâne instantă.
- **Aceeași sticlă ca meniul părinte** — înainte era un navy aproape opac
  care arăta ca o altă componentă lipită alături.
- **Scos textul „watermarked"** — niciun video nu mai are watermark.

## [6.9.0] - 2026-08-15

### Player: 12 lucruri reparate sau adăugate

**Meniul de viteză nu mai iese din ecran.** Era `absolute` în bara de
control, care are backdrop-filter și trăiește în containere cu scroll —
cu opt viteze, panoul de ~290px se desena în afara zonei vizibile. Acum
se randează într-un portal, poziționat din dreptunghiul butonului și
limitat la viewport, deci funcționează la fel în pagină, în fullscreen și
în share.

**Săgețile prev/next nu mai fac buclă.** „Next" pe ultimul clip
reporrnea tăcut folderul de la început. Fiecare săgeată există acum doar
dacă există unde să te duci, deci capetele listei se văd.

**`L` și `J` merg pe scara reală de viteze.** `L` adăuga 0.25 și se
oprea la 2×, deși meniul afișa 4× și 8× — de neatins din tastatură. Acum
ambele parcurg exact lista din meniu (0.5×…8×) și se opresc la capete.
**`K` (și space) readuc viteza la 1× când pun pauză**: rămâneai parcat pe
8× și următoarea apăsare pornea tot pe 8×. **Fiecare clip nou începe la
1×** — viteza e felul în care te uitai la ACEL clip, nu o setare.

**Click pe timeline în timpul redării pune pauză.** Trăgeai playhead-ul
înapoi două secunde, dar videoul continua de acolo, așa că până te uitai,
cadrul dorit trecuse deja. Scrubbing-ul e un act de inspecție.

**Click în caseta de comentariu NU mai pune pauză.** Punctul IN se
capturează în continuare la focus — asta era partea utilă. Dacă vrei
pauză, apeși K, și atunci e decizia ta, nu a aplicației.

**Fullscreen:** bara alunecă în jos când dispare și urcă la loc când
miști mouse-ul sau apeși o tastă (înainte doar se stingea, ceea ce arăta
a defect de randare). Cursorul dispare odată cu ea, inclusiv pe pauză. O
tastă apăsată readuce bara — înainte scurtăturile intrau într-o interfață
invizibilă. Și liniuța galbenă rămasă suspendată sub bara de progres a
dispărut: barele de interval erau poziționate să treacă prin avatarele
comentariilor, iar rândul de avatare e ascuns în fullscreen — barele nu
erau.

**Download pe rezoluții.** Meniul are acum „Download resolution": SD /
HD / HD+ / 4K, fiecare cu mărimea fișierului. Mărimile se înregistrează
la encoding de acum înainte; videourile mai vechi se măsoară o singură
dată, la prima deschidere a meniului, și se rețin. Descărcarea servește
**exact** tierul ales — fără scară de rezervă, pentru că altfel mărimea
afișată ar fi o minciună.

### Notificări

**Reply-urile ajung la autorul comentariului.** Până acum notificarea
pleca o singură dată pe versiune, către cel care a încărcat videoul și
către Project Manageri — despre „videoul are feedback". Un răspuns e
altceva: cineva ți-a răspuns ȚIE, și trebuie să afli de fiecare dată.

Tabul **All** devine **Today**, urmat de **Unread** (cu badge) și
**Read**. O listă plată cu tot răspunde la o întrebare pe care n-o pune
nimeni. Grupele pe zile numără acum în zile prima săptămână — „acum 4
zile" te orientează mai bine decât o dată seacă.

## [6.8.0] - 2026-08-14

### Founder Dashboard, Faza 5: pachetul pentru investitori

O secțiune nouă, **Investors**, cu ce se cere la due diligence — dar
măsurat, nu declarat.

**Uptime real, cu limitele scrise pe pagină.** Fiecare serviciu (app și
worker) scrie un puls pe minut. Când un puls lipsește, golul se
înregistrează ca avarie în momentul în care serviciul revine. O linie per
serviciu plus una per avarie reală — fără serie de timp de curățat.

Ce vede și ce nu vede, spus explicit în interfață: vede aplicația,
worker-ul sau baza de date căzute; **nu** vede cazul în care serverul e
sănătos dar utilizatorii nu ajung la el (DNS, TLS, proxy, rețea). Pentru
asta e nevoie de o sondă din afara mașinii. Cifra înseamnă „serviciul
rula", nu „clienții puteau folosi produsul", și așa scrie.

**Audit log de platformă.** Tabel separat, nu `SecurityEvent` — acela e
per-companie, nu are actor și poate fi oprit dintr-o setare de tenant. Un
jurnal de audit pe care clientul îl poate reduce la tăcere nu e jurnal de
audit. Se înregistrează fiecare acțiune din zona Founder, cu cine a
făcut-o.

**Arhivă de rapoarte.** „Archive last month" îngheață **cifrele** unei
perioade, nu PDF-ul. Un raport pentru martie continuă să spună ce spunea
martie, chiar după ce datele se mișcă; iar formatul poate fi îmbunătățit
fără să falsifice trecutul. PDF-ul se regenerează din cifrele înghețate,
cu același randator ca raportul live (extras în `founder-report-pdf.ts`,
ca să nu existe două randări care diverg).

**Cohorte și retenție** pe luna de înregistrare, cu o precizare care
contează: schema **nu** reține data la care o companie devine inactivă,
deci ce se afișează e unde stă fiecare cohortă **azi**, nu o curbă lunară
de churn. „A folosit produsul" înseamnă upload sau comentariu —
autentificările nu se înregistrează nicăieri, iar a pretinde altceva ar
umfla fiecare cifră de pe pagină.

**Postura de securitate, verificată.** RLS se citește din catalogul
Postgres în timp real, TTL-urile din configurația care rulează. Ce nu
poate fi verificat din interiorul aplicației — backup-uri testate,
monitorizare externă, pentest independent — apare marcat ca neverificat,
nu omis. O listă numai cu bife verzi e cel mai puțin credibil document
dintr-un data room.

Tabelele noi sunt platform-level, cu `REVOKE` explicit pentru rolul de
tenant, ca cele de CRM și de agenți.

## [6.7.1] - 2026-08-14

### Oferta de cod sursă cerută de AGPL §13, pe site

Repo-ul era în regulă — `LICENSE`, `NOTICE`, `LICENSING-NOTES.md`, creditul
din README. Site-ul nu era. AGPL are o clauză pe care GPL n-o are:
dacă lași oameni să folosească software-ul **prin rețea**, trebuie să le
oferi vizibil codul sursă, chiar dacă nu le dai niciun fișier.
framecomment.com e servit chiar de această aplicație, deci clauza se
aplică fiecărui vizitator, iar oferta lipsea cu totul.

- **Linie de licență în footer-ul site-ului public**, pe fiecare pagină:
  AGPL-3.0, link către sursă, și originea din ViTransfer de la Mansi
  Visuals.
- **Pagină nouă `/source`** — oferta onorată în întregime: unde e sursa
  pentru versiunea care rulează chiar acum (cu numărul de versiune citit
  din `package.json` la build, nu dintr-o variabilă de mediu care poate
  lipsi), imaginea Docker, o adresă de email ca alternativă dacă GitHub e
  inaccesibil, ce ai voie să faci cu codul, și ce ține de marcă și nu e
  acoperit de licență.
- **Pagina de login** poartă și ea nota — mulți ajung direct acolo, fără
  să vadă vreodată footer-ul site-ului.
- **Pagina de share** numește acum licența lângă „Powered by FrameComment".
  Clienții care revizuiesc un video folosesc software-ul prin rețea la fel
  ca oricine altcineva, și nu văd niciodată site-ul public.
- `/source` intră în sitemap, iar `llms.txt` menționează licența și originea.

### „All rights reserved" a fost scos

Footer-ul spunea `© 2026 MINDQUB S.R.L. All rights reserved.` fără să
numească vreo licență. Pe o pagină generată de cod AGPL, asta comunica
exact opusul realității. MINDQUB deține ce a adăugat și marca, nu codul
moștenit — iar o rezervare generală de drepturi peste tot contrazice atât
§5, cât și §10. Linia devine `© 2026 MINDQUB S.R.L. Brand and original
additions.`, deasupra ei fiind licența numită explicit.

Nicio schimbare funcțională în aplicație.

## [6.7.0] - 2026-08-12

### Fix: venitul recurent era greșit

Dashboard-ul Founder citea venitul din ultimul `BillingSnapshot`, iar
snapshot-urile se scriu **doar când cineva deschide pagina de Billing a
companiei**. Pentru o companie care nu intrase de câteva săptămâni,
snapshot-ul era vechi: dashboard-ul raporta $6 de storage acolo unde
pagina de Billing a clientului arăta $270.

Acum se măsoară live, exact ce va fi facturat: utilizatorii curenți și
octeții curenți de pe backendul FrameComment. Cele două pagini arată
aceeași cifră, pentru că fac aceeași măsurătoare. Snapshot-urile rămân
doar pentru graficul istoric, iar sub grafic scrie de ce are goluri —
sunt citiri lipsă, nu venit pierdut.

Formularea s-a schimbat și ea: „$300 users · $6 storage" devine
**„$300 din utilizatori + $6 din storage"**, cu cantitate × preț și
alocația gratuită scrise explicit.

### Founder Dashboard, Faza 4: AI Agents

Trei agenți care **citesc** ce știe deja instanța și scriu un raport:
**Weekly digest** (ce s-a schimbat pe platformă săptămâna asta),
**Pipeline review** (cine te așteaptă și cine a tăcut) și
**Churn watch** (companii care plătesc dar nu au mai încărcat sau
comentat de 30 de zile).

Trei lucruri stabilite explicit, pentru că sunt ușor de greșit în tăcere:

1. **Cifrele se calculează în cod, niciodată de model.** Modelul e
   întrebat doar să scrie propoziția de sinteză peste cifrele deja
   măsurate.
2. **Fără cheie OpenAI, raportul tot se produce** — cu cifrele, marcat
   „figures only". Nu inventează nimic ca să pară complet.
3. **Agenții doar citesc.** Nu scanează, nu sondează, nu atacă nimic și
   nu modifică nimic — nici aplicația, nici datele vreunei companii.

Fiecare rulare se înregistrează cu durată, model și cost estimat, ca un
agent scump să se vadă. Rulare manuală în această versiune; câmpul de
cadență există deja pentru programare.

Tabelele (`Agent`, `AgentRun`, `AgentReport`) sunt la nivel de platformă,
cu `REVOKE` explicit pentru rolul de tenant, ca și cele de CRM.

## [6.6.0] - 2026-08-12

### Founder Dashboard, Faza 3: CRM

Zona Founder are acum un pipeline propriu: **Lead**, **LeadActivity** și
**FollowUp**, tabele la nivel de platformă (fără `organizationId`), la care
rolul de bază de date al aplicației **nu are niciun drept** — accesul se
face exclusiv prin conexiunea privilegiată, în spatele
`requirePlatformAdmin`. Nicio companie nu poate vedea nimic de aici.

Cererile de acces de pe site devin automat lead-uri (upsert pe email, deci
o a doua cerere nu duplică persoana), iar butonul **Import access requests**
recuperează retroactiv tot ce a venit înainte să existe CRM-ul — rulat de
două ori, nu importă nimic în plus.

Când cineva își înregistrează compania, lead-ul trece singur pe
**CUSTOMER** și reține **care** organizație a devenit, ca afirmația să
rămână verificabilă. Tot ce schimbă starea scrie o intrare de tip
`STATUS_CHANGE` în istoric — un pipeline care mută statusuri pe tăcute e un
pipeline în care nu mai ai încredere după prima surpriză.

Interfața: filtre pe status cu numere, căutare, panou de detaliu cu istoric,
notă/apel/email/demo, follow-up-uri cu scadență, valoare estimată.
Conversia se afișează doar când există decizii luate — un procent din zero
decizii nu înseamnă nimic.

### Fix la Faza 2

Venitul recurent arată acum din ce e făcut: cât vine din utilizatori și cât
din storage, cu cantitate × preț și alocația gratuită scrise pe pagină.
Coloana „Billing" din tabelul de companii devine **Tier: Free / Paid**
(peste sau sub alocația gratuită), iar o companie pe Paid fără card sau cu
plată restantă e marcată separat — asta e informația care contează.

## [6.5.0] - 2026-08-12

### Founder Dashboard, Faza 2: metrici reale + export PDF

Zona Founder arată acum cifre calculate din datele instanței, nu
placeholdere: venit recurent la utilizarea curentă, companii
(total / active / suspendate / noi / plătitoare), utilizatori, storage
stocat vs. facturabil, activitate (upload-uri, comentarii, aprobări,
proiecte) și un tabel pe companii. Selector de perioadă 30 zile /
90 zile / 12 luni, grafic din snapshot-urile zilnice de facturare.

**Export PDF** pe aceeași perioadă, cu `pdfkit`.

**Ce NU raportează, și de ce.** Venitul „facturat" este un prag minim,
nu un total: local se păstrează doar ultima factură per companie, iar
registrul complet e la Stripe — scrie explicit atât în interfață, cât
și în PDF. Churn nu apare deloc, pentru că nu există nicăieri data la
care o companie a devenit inactivă, deci orice procent ar fi ghicit.

Companiile fără snapshot încă (companie nouă, bază de date proaspătă)
sunt măsurate live, după exact aceeași definiție ca snapshot-ul, ca să
nu apară „0 GB" acolo unde există fișiere.

Toate rutele noi (`/api/founder/metrics`, `/api/founder/report`) sunt
în spatele `requirePlatformAdmin` și răspund 404 pentru oricine
altcineva. Nicio schimbare în aplicația folosită de companii.

## [3.5.6] - 2026-06-28

### Multi-stack, root uploads, Finder-style selection, search scrollbar

**Stack multiple videos at once.** Selecting several videos and
dragging them onto another now stacks them ALL as new versions,
ordered by the `_V<n>` suffix in their names (V2, V3, V4 …). The clip
with the highest version lands on top and names the stack. Files
without a suffix keep their selection order.

**Upload at the project root.** Dragging video files onto the project
root now uploads them there (previously only worked inside a folder),
and the "Upload Folder" right-click item is enabled at the root too.
Newly uploaded root videos — and their processing/encoding banner —
now appear live instead of only after a manual refresh.

**Finder-style selection.** A plain click selects only the clicked
item; Cmd/Ctrl-click toggles items in/out of the selection; Shift-click
selects a contiguous range. No more building a selection by accident.

**Hover-scrub works as soon as SD is ready.** The grid now keeps
polling through the HD encode ladder, so the storyboard sprite (which
powers hover-scrub) is picked up live instead of needing a refresh.

**Search results readability + scrollbar.** The global-search results
column sits on a darker backdrop (legible over bright project
gradients), the preview pane shows the video on a black stage, and the
results lists use the app's themed scrollbar instead of the default
grey one.

## [3.5.5] - 2026-06-25

### Player rulers, no accidental selection, search polish

**Rulers fixes.** Dragging a guide from a ruler no longer drops TWO
lines on touch devices (the release event was firing twice). Both
rulers now sit on the video's edges with a modern frosted-glass look,
so the left ruler is no longer a solid black strip over the pillarbox,
and the top-left corner where they meet is clean (no stray white seam
or 1px tick).

**No more accidental selection.** Click-dragging across the player
(video, title, controls) and the admin shell (sidebar, breadcrumbs,
grid, buttons) no longer selects UI text/elements. The comments panel
and all form fields stay fully selectable, so feedback text is still
copyable.

**Global search readability.** The results column now sits on a darker
backdrop so result text is legible over bright project gradients
(while the panel keeps its glass look). The preview pane shows the
video on a black "stage" that blends with the clip's own bars; the
metadata below stays on the glass panel.

## [3.5.4] - 2026-06-24

### Release plumbing

No app changes — fresh build/tag to force a clean image pull on
TrueNAS after a failed update. Same code as 3.5.3 (notification bell +
share-modal short-link fix), including the `Notification` table
migration that runs on container start.

## [3.5.3] - 2026-06-24

### Share modal always uses the short link when a domain is configured

Fixed a regression where opening a share (folder or video) briefly
showed the long URL and auto-copied it before the short link
resolved. Now, when a short-link domain is configured, the modal shows
"Generating link…" until the short link arrives and shows / copies
**only** the short URL — the long URL is never displayed or copied. If
no short-link domain is configured, the long URL is used as before. A
generous 8s safety net only kicks in if the short-link request never
responds at all.

## [3.5.2] - 2026-06-24

### Notifications: clicked items now clear

Clicking a notification now marks it read AND removes it from the bell
immediately — the bell is a list of pending items, so a handled
notification disappears instead of lingering as a greyed-out "read"
row. It won't reappear on the next refresh. "Mark all read" clears the
whole list.

## [3.5.1] - 2026-06-24

### Notification bell polish

- The unread badge is now **red** instead of blue, so it reads as an
  alert at a glance.
- Long video names in the bell are truncated to a single line with an
  ellipsis — a long unbroken title (e.g. underscore-joined names) can
  no longer push a horizontal scrollbar into the dropdown.

## [3.5.0] - 2026-06-24

### Internal notification system — the live "Send to editor" bell

**A live bell in the admin top bar.** A new bell icon sits at the far
right of the top bar (after the sort/view controls) with an unread
badge. Clicking it opens a list of "New comments on <video>"
notifications; clicking a row marks it read and deep-links you
straight to that video in the review view. "Mark all read" clears the
badge. An editor working on several videos collects one notification
per video.

**"Send to editor" button.** The comments header (between the "All
comments" filter and the kebab) gains a Send to editor button, in both
the admin review view and the client share view. After leaving
feedback, a reviewer taps it and the editor who uploaded that video is
notified. The button shows its result inline (Sending → Sent).

**Live, no refresh.** Notifications arrive instantly over a
Server-Sent Events stream (Redis pub/sub). If a reverse proxy buffers
the stream, the bell automatically falls back to polling so it still
updates within a few seconds — no page refresh either way.

**Only the uploader is notified.** Notifications go to the video's
uploader (`createdById`) only. If a video has no uploader on record
(legacy upload / deleted user) the button reports "No editor
assigned"; an admin reviewing their own upload isn't notified.

> Ships a database migration (`Notification` table) that runs
> automatically on container start.

## [3.4.0] - 2026-06-24

### Global search now finds folders too — Videos / Folders tabs

**Folders are searchable.** The global search (⌘K) previously matched
only video names, so folders never showed up. The search API now also
queries folder names (case-insensitive, same trash exclusion as
videos) and returns both result sets in a single payload — so there's
no extra round-trip and switching is instant.

**Videos / Folders tabs.** The search bar gained two tabs on the right
side: **Videos** (default, unchanged two-pane experience) and
**Folders**. The Folders tab is a fast full-width list — folder name,
project + parent breadcrumb, and video / subfolder counts — and
clicking a row opens that folder. Enter on the Folders tab opens the
top match.

**Search always opens on Videos.** Opening the search overlay always
lands on the Videos tab, even if you last left it on Folders. The
placeholder now reads "Search videos, folders…" (dropped "projects" —
projects aren't searched here).

## [3.3.1] - 2026-06-23

### Trash + Security performance, Share modal, profile/voice/template fixes

**Empty Trash no longer freezes the app.** Emptying Trash now runs in
the background with a bottom-right progress banner ("Emptying Trash —
N / M items", trash icon) instead of one giant blocking request. Items
are deleted through a 3-wide concurrency pool (projects → videos →
folders) so it's faster too, and you can keep navigating while it runs.

**Security → Folder share links no longer freezes on big lists.** The
list now shows 10 rows with a "Load more" button (for EVERY range,
including Today), and short links are minted only for the visible rows
instead of one POST per folder for the whole project (which flooded
`/api/short-links` on open).

**Create project / template reliability.** Both now run their DB
transaction with a 30s timeout (up from Prisma's 5s default) so a
momentarily busy database can't abort a create that would otherwise
commit — the "Failed to create… but it's there on refresh" case. The
share-link minting fix above also removes the main source of that DB
contention.

**Share modal — no more long "Generating link…" hang.** The short link
shows instantly when it resolves quickly (no long-URL flash); if it's
slow, the long URL is revealed as a usable fallback within ~0.6s
instead of blocking. Copy + auto-copy follow suit.

**Single-video share — client can download the video.** When the
project allows downloads (`allowAssetDownload`), the top-right Download
button now appears on a single-video share and serves the original
source even before approval (server + content routes gated on the same
rule).

**Profile photo cropper + instant save.** Uploading an avatar opens an
interactive circular crop modal (drag + zoom, zoom slider below the
image). The photo saves and propagates everywhere the moment you hit
Apply/Remove — independent of "Save profile" (now scoped to name /
username, enabled only when changed) — so a photo change can't be
blocked by an unrelated "Username already taken" error.

**Voice comments hidden on HTTP.** The mic button now only appears in a
secure context (HTTPS / localhost) where the browser actually exposes
the microphone; on a plain-HTTP LAN origin it's hidden instead of
showing an error. Plus a stale-saved-mic fallback so recording isn't
hard-blocked by an unavailable device.

**Player version reel.** Shows real per-version thumbnails (v1 → v2 →
v3, left to right), opens from the Vx chip, smooth click-and-drag
scroll past 4 versions, and sits above the comments resize handle.

**Resize grips.** Visible centered pill grip on the desktop comments
sidebar (drag only from there) + a new mobile grip to drag the
video/comments split.

**New Folder dialog.** A single click opens it and it stays — it no
longer dismissed on mouse-release.

**Split versions modal** reskinned to the v2.5 frosted glass.

### Files changed

- `src/app/admin/trash/page.tsx`, `src/contexts/DownloadManager.tsx`,
  `src/components/DownloadBanners.tsx` — background Empty-Trash banner.
- `src/app/admin/projects/[id]/settings/page.tsx` — share-links
  pagination + scoped minting.
- `src/app/api/projects/route.ts`,
  `src/app/api/folders/from-template/route.ts` — 30s tx timeout.
- `src/components/ShareModal.tsx` — short-link grace fallback.
- `src/app/share/[token]/SharePageClient.tsx`,
  `src/app/api/share/[token]/video-token/route.ts`,
  `src/app/api/content/[token]/route.ts` — single-video original
  download.
- `src/components/VoiceRecorderButton.tsx` — hide on insecure origin.
- `src/components/NewFolderDialog.tsx`,
  `src/components/SplitVersionsModal.tsx` — dialog fixes / glass.

## [3.3.0] - 2026-06-23

### Clean release — rolls up the 3.2.x line

No code changes from 3.2.9. Cut as a clean minor release that bundles
the whole 3.2.x run (client share polish, M4V encoding fix, player
version reel + resize grips, profile-photo cropper, voice-comment mic
fix, Security share-link filter, etc.) under one version, and to force
a fresh image pull on the TrueNAS app after a flaky 3.2.9 deploy. See
the 3.2.1–3.2.9 entries below for the full detail.

## [3.2.9] - 2026-06-23

### Player version reel + share UX, mobile/desktop resize grips, profile
photo cropper, and a voice-comment mic fix

**Voice comments — mic fix.** A stale saved microphone id (persisted in
localStorage) made `getUserMedia` hard-fail with the old
`{ deviceId: { exact } }` constraint, so the composer showed "Could
not access microphone." even with a working mic. Now we request the
saved device as a preference and retry with the default on
Overconstrained/NotFound, clearing the bad id. Also added a clear
message for insecure (plain-HTTP) origins, where browsers disable the
mic entirely (it needs HTTPS or localhost).

**Single-video share.** Sharing one video no longer shows a "Back"
button (there's no grid to return to — folder/project shares keep it),
and the player toolbar gained a top-right Download button so the client
can grab the video when the project allows downloads.

**Player version reel.** On the client share, the version strip now
shows each version's real thumbnail (v1 → v2 → v3 …, left to right) —
it was passing no tokenized data so the tiles were blank. Clicking the
**Vx** chip opens the reel (clicking the filename no longer does);
thumbnails are centered when they fit and switch to a horizontal,
draggable, smooth scroll past 4 versions. Raised the reel above the
comments resize handle so dragging through it doesn't grab the resizer.

**Resize grips.** The desktop comments-sidebar resize handle is now a
visible, centered pill grip (drag only from there). On mobile, a new
grip between the video and comments lets you drag the split up/down
(double-click resets).

**Profile photo cropper.** Uploading an avatar opens an interactive
circular crop modal (drag + zoom, zoom slider below the image) so the
subject isn't beheaded by a blind centre-crop. The photo now saves and
propagates the moment you hit **Apply** (or Remove) — independent of
the **Save profile** button, which is now scoped to Display name +
Username and only enabled when one of those actually changed. This
fixes a photo change being blocked by an unrelated "Username already
taken" error.

### Files changed

- `src/components/VoiceRecorderButton.tsx` — mic device fallback +
  secure-context message.
- `src/app/share/[token]/SharePageClient.tsx` — single-video back/
  download, version-reel tokenized data, mobile resize grip.
- `src/components/ThumbnailReel.tsx` — version reel opens from the Vx
  chip, alignment, drag-to-scroll, z-index above the resize handle.
- `src/components/ResizableSidebar.tsx` — centered pill grip.
- `src/components/CoverImageCropper.tsx` — optional external zoom
  controls (`showZoomControls`, `onZoomChange`, `setZoom`/`resetZoom`).
- `src/components/AvatarCropModal.tsx` — NEW: circular avatar crop.
- `src/app/admin/profile/page.tsx` — crop modal, instant avatar save,
  Save-profile scoped to name/username.
- `src/components/AuthProvider.tsx` — `updateUser` for instant propagation.
- `src/locales/en.json` — `share.downloadVideo`.

## [3.2.8] - 2026-06-23

### M4V uploads now encode, User Management shows avatars + glass
delete dialog

**CRITICAL — M4V videos were silently rejected and never encoded.**
Uploading a video whose content `file-type` detects as `video/x-m4v`
(Apple's M4V — an MPEG-4 container, common even for files named
`.mp4`, exported from QuickTime / iTunes / some editors) passed the
upload's extension check but then failed the worker's magic-byte
validation in `prepare-video` with "File content does not match a
valid video format. Detected: video/x-m4v". No tiers ever encoded, no
SD/HD/HD+/4K progress banner appeared, and the player showed "No
videos are ready for review yet." (the thumbnail / quick preview still
worked because they use the original file). ffmpeg handles M4V exactly
like MP4, so the rejection was needless. Added `video/x-m4v` to the
worker's `VALID_VIDEO_TYPES` and to the upload-side
`ALLOWED_VIDEO_TYPES` + video-asset MIME list, plus the `.m4v`
extension to the allowed-extension lists. (A video already stuck in
ERROR from this can be recovered with the per-video Re-process action,
or re-uploaded.)

**User Management — profile pictures in the list.** Each admin row
showed a generic person icon even when the user had a profile picture
set (the sidebar account chip already showed it). The list now renders
the user's `avatarUrl` (inline data URL), with an initials disc
fallback. Added `avatarUrl` to the `/api/users` response, which had
been omitted.

**User Management — glass Delete dialog.** The "Confirm Delete" popup
still used the old flat dark modal. Reskinned it with the v2.5 frosted-
glass recipe (transparent backdrop, blurred shell, white text, glass
Cancel button; the destructive Delete button stays red) so it matches
the Add User dialog.

### Files changed

- `src/worker/video-processor-helpers.ts` — accept `video/x-m4v`.
- `src/lib/file-validation.ts` — `video/x-m4v` + `.m4v` in the video
  MIME / extension / asset lists.
- `src/lib/asset-validation.ts` — `.m4v` in the video asset category.
- `src/app/api/users/route.ts` — return `avatarUrl`.
- `src/app/admin/users/page.tsx` — avatar in the list row; glass
  Delete confirmation dialog.

## [3.2.7] - 2026-06-22

### Security tab — date filter on the folder share-links list, the
list scrolls on its own, and the Share modal defaults to no expiry

**Date-range filter on "Folder share links".** Projects with a lot of
folders turned the Security tab into a very long wall of share links.
Added a segmented filter above the list — **Today** (default), **Last
week**, **Last month**, **Last year**, **All time** — that filters by
when each folder's share link was last (re)created/activated (the
folder's `updatedAt`, which bumps on create, slug rotation/re-share,
and expiry change — so a folder re-shared today shows under "Today",
not just folders first created today). The default opens showing only
links from today; the admin widens the window as needed. The filter is
fail-open: a row with a missing/unparseable timestamp is shown rather
than hidden, so a freshly-shared folder never vanishes. When a range
has no links, the panel shows "No share links created in this period.
Try a wider range." instead of an empty list. Added `createdAt` +
`updatedAt` to the `/api/projects/[id]/shared-folders` payload.

**The links list now scrolls internally.** Previously a long list grew
the page and the whole thing scrolled, carrying the left settings nav
out of view. The list is now capped (`max-height` + `overflow-y-auto`
+ `overscroll-contain`), so only the list segment scrolls when it
reaches the bottom — the left nav and the rest of the page stay put.

**Share modal defaults to "No expiration date" again.** A folder that
had been revoked via Project Settings → Delete link keeps its
`shareExpiresAt` pinned to the epoch-0 sentinel (1970-01-01). When
re-sharing such a folder the Share modal treated that as a real
expiration — it opened with the toggle OFF and showed "Expires Thu, 1
Jan 1970". The modal now treats the epoch sentinel (and any invalid /
pre-2000 timestamp) as "no expiration", so it opens with the "No
expiration date" toggle ON by default. Folders with a genuine future
expiry still open with the toggle OFF and the date shown.

### Files changed

- `src/app/api/projects/[id]/shared-folders/route.ts` — return
  `createdAt` + `updatedAt` per folder.
- `src/app/admin/projects/[id]/settings/page.tsx` — `shareLinkRange`
  state + segmented filter UI, `createdAt`/`updatedAt` on the row type,
  fail-open `updatedAt` filtering, and internal scroll on the list.
- `src/components/ShareModal.tsx` — treat the epoch-0 / invalid
  expiry sentinel as "no expiration" so the toggle defaults ON.

## [3.2.6] - 2026-06-22

### Client share polish — no light-mode toggle, glass name field,
download banner that survives navigation

**Removed the light/dark theme toggle from the client share.** The
public share is dark-only by design, but the sun/moon toggle still
showed up in the player toolbar (via `ThumbnailReel`), the folder/video
grid header, and the password/OTP auth gate. All three are gone for
clients now. `ThumbnailReel` gained a `showThemeToggle` prop (default
`true`, so the admin share page is unchanged); the client player passes
`showThemeToggle={false}`. The admin player keeps its consolidated
top-right menu (which already has a "Switch theme" entry).

**Client name field is now frosted glass.** The "Name: …" field in the
comments panel (where a client sets their display name) still used the
pre-2.5 flat `bg-background` (#121212) box, which stood out as a black
rectangle against the glass sidebar. Both the editable input and the
click-to-edit display button now use the v2.5 glass recipe
(`bg-white/[0.06]` + `ring-1 ring-white/10`, accent focus ring) so the
field reads as part of the same translucent surface.

**Download banner now survives navigating into a video and back.**
When a client downloaded a whole folder, the bottom-right progress
banner appeared correctly and correctly hid while watching a video —
but on "Back" it never reappeared, so the client couldn't tell whether
the download was still running or how long was left. Root cause: the
`DownloadManagerProvider` + `<DownloadBanners />` were mounted INSIDE
the folder share page. Opening a video routes to `/share/[token]`,
which unmounted that page (and its provider) — the ZIP kept downloading
in the background (held by an in-memory stream that isn't aborted on
unmount), but the banner state was gone. Moved the provider + banner up
into a new shared `/share` layout (`app/share/layout.tsx`), a common
ancestor of both the folder grid and the player that Next.js preserves
across client-side navigation. The job state and its banner now persist
seamlessly between grid and player.

### Files changed

- `src/components/ThumbnailReel.tsx` — `showThemeToggle` prop.
- `src/app/share/[token]/SharePageClient.tsx` — drop theme toggle from
  the auth gate + grid header; pass `showThemeToggle={false}` to the
  player reel; remove the now-unused import.
- `src/components/CommentSection.tsx` — glass styling on the client
  name input + display button (both desktop and mobile blocks).
- `src/app/share/layout.tsx` — NEW: shared layout hosting the
  `DownloadManagerProvider` + `<DownloadBanners />`.
- `src/app/share/folder/[slug]/page.tsx` — drop the page-level provider
  wrapper (now inherited from the layout); consume it via context.

## [3.2.5] - 2026-06-22

### Clean re-release of the 3.2.4 fixes under a correct tag

No new code — this is a packaging fix. The `v3.2.4` tag already existed
locally and on the remote, pointing at the **3.2.3** commit (a stale
leftover), so when the 3.2.4 fixes were committed the `git tag -a
v3.2.4` step failed with "tag already exists" and the tag never moved
to the fix commit. The release workflow therefore never built a valid
`framecomment:3.2.4` image (and would have failed its tag-vs-version
check anyway, since the tagged commit still said `3.2.3`).

The fix commit itself landed on `main` fine; only the tag was wrong.
3.2.5 bumps the version files and ships the exact same three fixes
under a clean, correctly-pointed tag. See the [3.2.4] notes below for
the full detail:

- Client share player stuck on "Loading video…" — the 3.2.2 admin
  thumbnail fan-out fix, now applied to the public client share
  (`/share/[token]`): player-view skips the bulk thumbnail fetch, grid
  view runs a 4-wide concurrency pool. Kills
  `ERR_INSUFFICIENT_RESOURCES` on 250+ clip shares.
- Share-link auto-copy showed "Copied" but left the clipboard empty on
  plain-HTTP deployments — copy now reads from the visible input, which
  is `readOnly` (not `disabled`) so it stays selectable.
- Added the missing `share.loadingVideo` i18n key.

## [3.2.4] - 2026-06-22

### CRITICAL — client share player stuck on "Loading video…" (same
fan-out as the 3.2.2 admin fix), broken auto-copy, missing i18n key

Three issues found on prod after v3.2.3.

**`ERR_INSUFFICIENT_RESOURCES` on the CLIENT share, identical to the
3.2.2 admin bug.** The 3.2.2 hotfix capped the thumbnail fan-out on
the *admin* share page but the public client share
(`/share/[token]`) still fired one
`/api/share/<token>/video-token?quality=thumbnail` per clip in a
single `Promise.all` on mount. On a 250+ clip share that's 250
parallel fetches → Chrome's renderer hits the global concurrent-fetch
ceiling → the active video's own token fetch (480p / 720p / 1080p /
2160p / hls / original / thumbnail) lands on the exhausted pool, all
come back errored, every `streamUrl` is empty, and the player spins on
"Loading video…" forever. Ported the exact 3.2.2 fix to the client
page: in player view (`?video=<name>`) only the active clip's
thumbnail is fetched; grid view runs through a 4-wide concurrency-
limited worker pool instead of all-parallel `Promise.all`; player-view
results merge into existing state and don't mark the fingerprint as
complete (so the grid still lazy-loads the rest later).

**Share-link auto-copy showed "Copied" but left the clipboard empty.**
On the TrueNAS deployment (plain HTTP, `HTTPS_ENABLED=false`),
`navigator.clipboard` is undefined — a secure-context-only API — so
`writeClipboard` always took the legacy `execCommand('copy')` path.
That path copied from a hidden, off-screen, opacity:0 textarea, which
Chrome reports as successful (`execCommand` returns `true`) while
silently refusing to populate the clipboard from an unfocused, hidden
element. The button flashed green but nothing was copied. Now the
insecure-context fallback selects the VISIBLE share `<input>` (which
already holds the exact URL) and copies from there — Chrome honours
that reliably. The input is now `readOnly` instead of `disabled` while
the short link resolves, because a `disabled` field can't be focused
or selected (which was blocking the copy). The "don't flash the long
URL" behaviour from 3.2.3 is preserved.

**Missing i18n key `share.loadingVideo`.** The 3.2.x glass loading
cards on the public share page call `t('loadingVideo')` against the
`share` namespace, but the key only existed under `projects` and
`videos`. Console logged `MISSING_MESSAGE: share.loadingVideo (en)`
and the spinner rendered the raw key. Added `loadingVideo` to the
`share` namespace.

### Files changed

- `src/app/share/[token]/SharePageClient.tsx` — client thumbnail
  fan-out fix (player-view skip + 4-wide worker pool, mirror of 3.2.2).
- `src/components/ShareModal.tsx` — insecure-context clipboard copies
  from the visible input; input `readOnly` not `disabled`.
- `src/locales/en.json` — add `share.loadingVideo`.

## [3.2.3] - 2026-06-22

### Mobile & share polish — Quality submenu fits the viewport, glass
loading states on share pages, comment composer matches the glass surface

A small UI/UX polish pass spotted on prod after the v3.2.2 hotfix:

**Quality submenu off-screen on phones.** The settings popover opens
its side submenu (Quality / Guides) using the desktop
`right = mainRight + mainWidth + 6px` math, which on a 390 px-wide
phone pushed the submenu's left edge into negative coordinates —
the "Recommended / HD / HD / SD" rows ended up cropped past the
left edge of the device. On viewports `< 640px` the submenu now
stacks BELOW the main menu instead, anchored to the same right
edge with a 6 px gap. Animation direction switches from
`slide-in-from-right-2` to `slide-in-from-top-2` to match the
new orientation. Desktop behaviour is unchanged.

**Mobile composer used the pre-2.5 background.** The fixed-bottom
"Leave your comment…" wrapper on phones still rendered with
`bg-background/95 backdrop-blur-sm`, the old solid dark surface
from before the v2.5 glass redesign. Replaced with the same
recipe used elsewhere — `rgba(22, 37, 51, 0.62)` + radial
spotlight + `backdropFilter: blur(40px) saturate(180%)` +
`border-t border-white/10` — so the composer reads as part of
the same translucent layer when the soft keyboard floats it
above the player. Safe-area inset bottom padding is preserved
for notched devices.

**Share pages still flashed the pre-2.5 flat surface while
loading.** The public share page (while it figured out
password / OTP auth), the public folder share, and their
initial loaders rendered on the legacy `bg-background`
(#121212) before the gate / grid mounted. Replaced with the
v2.5 glass recipe — `spotlight-bg-tr` background plus a frosted
`rgba(22, 37, 51, 0.62)` card with the radial spotlight overlay
and `blur(40px) saturate(180%)` — so the client never sees the
old pure-dark flash before content renders. Matches the admin
look.

**ShareModal flashed the long URL before the short link
resolved.** The share input briefly showed the 200-character
signed URL for the ~200 ms it took the short-link POST to come
back, then swapped to the tidy `fcmt.io/<slug>` — confusing,
and a user copying mid-flight could grab the wrong URL. The
input now shows a discreet "Generating link…" placeholder
(disabled) until `shortResolved`, then the real URL slides in.
The Copy button is disabled until then too. The auto-copy
effect already gated correctly — this just fixes the visual.

### Files changed

- `src/components/PlayerSettingsMenu.tsx` — viewport-aware
  submenu positioning, mobile stacks below instead of beside.
- `src/components/CommentSection.tsx` — mobile-only fixed-bottom
  composer wrapper switched to the v2.5 glass recipe.
- `src/app/share/[token]/SharePageClient.tsx` — glass loading
  card on the public share initial-load state.
- `src/app/share/folder/[slug]/page.tsx` — glass loading card +
  `spotlight-bg-tr` wrapper on the public folder share.
- `src/components/ShareModal.tsx` — "Generating link…"
  placeholder + disabled Copy until the short link resolves.

## [3.2.2] - 2026-06-22

### CRITICAL hotfix — `ERR_INSUFFICIENT_RESOURCES` from thumbnail fan-out drowned the active video's token fetches

On large projects (200+ video clips) the admin share player was getting
**permanently stuck on "Loading video…"**. The diagnostic logs added in
3.2.0 ([SP-DIAG] / [VP-DIAG]) finally pinpointed the chain on prod:

1. Double-click a video from the folder grid → navigate to
   `/admin/projects/[id]/share?video=<name>`.
2. The thumbnail-fetch effect (admin share `page.tsx`) sweeps every
   video group in `project.videosByName` and fires one
   `/api/admin/video-token?quality=thumbnail` per clip — all in a
   single `Promise.all`. On a 250-clip project that's 250 parallel
   fetches the moment the page mounts.
3. Chrome's renderer hits the global concurrent-fetch ceiling and
   starts returning `net::ERR_INSUFFICIENT_RESOURCES` for *all*
   subsequent requests in the burst.
4. The ACTIVE video's own 7-request token fetch (480p / 720p /
   1080p / 2160p / hls / original / storyboard) lands on the
   exhausted pool and *all 7 come back errored*. `fetchAdminVideoToken`
   sees `!response.ok` and returns empty string → every
   `streamUrl*` and `hlsUrl` on the tokenized object is empty.
5. `VideoPlayer` sees `hasHlsConfigured=true` (the DB row legitimately
   has `hlsQualities` populated) but `hlsUrl=null`, hits the
   wait-for-HLS-before-MP4-commit guard added in 1.9.4 Phase B, and
   never moves on. Loading spinner forever.

**Verified on prod:** the diagnostic console log shows
`hasHlsConfigured: true, hlsQualities: ['480p','720p','1080p'],
streamUrl480p: false, streamUrl720p: false, streamUrl1080p: false,
streamUrl2160p: false, hlsUrl_field: "(empty)"` for the stuck video.
DB row for the same video has all preview*Path columns set ✓ and a
valid `hlsBasePath`. Pure browser-side resource exhaustion, not a
worker / DB bug.

### Fix

Two-part defence in admin share `page.tsx` `fetchThumbnails` effect:

1. **Skip bulk fetch in player view.** When the page enters with
   `?video=<name>` set (now the dominant path since the v3.2.1
   double-click flow lands here directly), only fetch the thumbnail
   for the active video group. The other 249 thumbnails belong to a
   grid the user isn't looking at, and the version reel
   (`ThumbnailReel`) only uses the active clip's thumbnails.
   Net effect: 1 thumbnail fetch instead of 250 before the active
   video's tokens even queue up.
2. **Concurrency-limited pool for grid view.** When we genuinely
   do need bulk thumbnails (grid view, no URL video param), run
   them through a small worker pool (`CONCURRENCY = 4`) instead of
   `Promise.all`. Stays under Chrome's per-origin TCP cap, leaves
   bandwidth for the auth + processing-status + theme polls running
   in parallel, and the cached entries (`thumbnailUrlCacheRef`) are
   served synchronously so they don't count toward the limit.

Plus: player-view single-fetch merges into existing
`thumbnailsByName` state instead of overwriting it, and only
advances the `lastThumbnailFingerprintRef` when a FULL sweep
completed. Otherwise the grid view's first effect run would
short-circuit on the stale "we already saw this set" check.

### Files changed

- `src/app/admin/projects/[id]/share/page.tsx` — `fetchThumbnails`:
  player-view single-fetch + 4-wide worker pool for grid view;
  `urlVideoName` added to the effect deps so navigating between
  grid and player re-fires the appropriate fetch strategy.

## [3.2.1] - 2026-06-22

### Hotfix — admin share double-click no longer flashes confidential metadata

3.2.0 shipped the public-share fix but missed the same bug on the
**admin** share preview (`/admin/projects/[id]/share`). Reviewers
double-clicking a video from the folder grid saw a 3-frame flash
sequence before the player chrome painted:

1. **Flat `#121212` "Loading…"** — the file had TWO `if (loading)`
   branches stacked; the first (flat dark) shadowed the v3.2.0 glass
   card below. The glass branch was unreachable. Removed the flat
   branch entirely; glass card now renders for the full duration of
   the initial project fetch.
2. **Full project grid with EVERY video name + version count** — same
   bug as the public share: `viewState` defaults to `'grid'` and the
   URL-sync useEffect (which flips it to `'player'` when
   `?video=<name>` is in the URL) runs one tick AFTER `project`
   resolves, painting the grid for one frame. On a screen-recording
   this exposed confidential project metadata to whoever happened to
   be recording at that moment. Added the same render-time override
   from `SharePageClient.tsx`: when `urlVideoName` matches a video in
   `project.videosByName`, force `effectiveViewState='player'`
   regardless of the reactive state, plus an extra glass guard while
   `activeVideoName` settles so the player never mounts with empty
   `readyVideos`.

### Files changed

- `src/app/admin/projects/[id]/share/page.tsx` (removed duplicated
  `if (loading)` branch, added URL-aware effective view state +
  glass loading guard)

## [3.2.0] - 2026-06-22

### UI polish — frosted glass everywhere, share view alignment, transparent favicon

The headline of this release is the carry-through of the v2.5 frosted-glass
visual recipe into every loading surface the user might land on, plus the
fix for two reproducible flashes between page navigations on the public
share routes.

**Glass loading on every entry point.** Previously the public share page
landed with a flat "Loading…" string on `bg-background`, then crossfaded
into the new v2.5 player chrome. Now `if (!project)`, `if (loading)`,
empty `readyVideos`, and the player's own internal `videoUrl === ''` slot
all render the SAME frosted card recipe — `rgba(22, 37, 51, 0.62)` +
radial spotlight gradient + `backdropFilter: blur(40px) saturate(180%)` +
`ring-1 ring-white/15` + shadow elevation. Reaching the player feels
like one continuous surface, no two distinct loading states.

Applied at:

- `src/app/share/[token]/SharePageClient.tsx` — `if (!project)` early
  return + `readyVideos.length === 0` empty card now use the glass
  recipe (dropped the flat `Card` + `Spinner`)
- `src/components/VideoPlayer.tsx` — internal "Loading video…" slot
  when `videoUrl` hasn't committed yet
- `src/components/AuthProvider.tsx` — admin auth bootstrap card
- `src/app/admin/projects/[id]/share/page.tsx` — admin share's
  `if (loading)` gate + empty-state card

**Fix: "all videos" flash when share link targets a specific video.**
Tapping a share link of the form `/share/<slug>?video=<name>` would
briefly paint the entire grid (every video in the project) for one
frame between (a) `project` resolving via the fetch and (b) the URL-sync
useEffect calling `setViewState('player')`. Visible to the reviewer as a
jarring "everything → just the requested clip" transition. Fixed in
`SharePageClient.tsx` with a render-time override: when
`urlVideoName && project.videosByName?.[urlVideoName]` we force
`effectiveViewState='player'` regardless of the reactive state, plus a
secondary glass-loading guard that keeps the initial card on screen
until `activeVideoName` settles (so the player doesn't mount with
`readyVideos=[]` and flash a secondary spinner).

**Fix: favicon black background on prod.** `layout.tsx`, `manifest.json`,
`sw.js`, and `push-notifications.ts` all reference `/brand/icon.svg`,
`/brand/icon-192.svg`, `/brand/icon-512.svg` — but the SVGs we cleaned
up for transparency in v3.0 lived at `/public/icon.svg` and
`/public/icons/icon-{192,512}.svg`. Locally the orphan files were the
only source so dev showed transparent / default; the prod Docker image
3.1.2 still had the OLD black-rect SVGs at `/public/brand/` from the
pre-cleanup builds. Restored the canonical location — created three
transparent SVGs at `/public/brand/icon.svg`, `/public/brand/icon-192.svg`,
`/public/brand/icon-512.svg` matching all four reference sites. Locally
+ on prod 3.2.0 the tab icon now sits on the browser's own theme
background (transparent), with the i-stem flipping colour via
`prefers-color-scheme`.

**Admin layout: providers hoisted outside `hidesChrome` ternary.**
`<AuthProvider><DownloadManagerProvider><ProcessingStatusProvider>` used
to live INSIDE the `if (hidesChrome)` arm only, which meant the entire
React tree torn down + remounted every time the user navigated between
a chrome-bearing route (admin projects) and a no-chrome route (admin
player). Refresh tokens were re-fetched, processing-status polls
restarted, download-manager queues blanked. Moved the providers OUTSIDE
the ternary so the chrome/no-chrome split is purely visual.

**`activeVideoName` initialised from URL on admin share.** Mirrors the
public share fix from earlier — when the admin player opens with a
`?video=<name>` deep-link, `activeVideoName` now starts at `urlVideoName`
instead of `''`, eliminating the brief first-frame where the player
showed a different version than the URL requested.

### Diagnostic logs (temporary) — root-causing the "Loading video forever" bug on prod

A 36-min 2.6 GB video on prod gets stuck on "Loading video…" indefinitely
in the admin player; re-uploading the same source locally plays cleanly.
The mismatch points at half-baked DB state inherited from the v3.1.0
`downloadTime` recovery: `hlsQualities` populated but the matching HLS
files missing (or vice-versa). Added two console.warn instrumentation
blocks tagged `[VP-DIAG]` (VideoPlayer state on each `loadVideoUrl`
tick) and `[SP-DIAG]` (admin share page token-fetch result per video)
so the next time a video gets stuck we can read the actual state from
the console instead of guessing. These logs ship in 3.2.0 and will be
removed in a follow-up release once we've captured the prod state of
the offending row.

### Files changed

- `public/brand/icon.svg`, `public/brand/icon-192.svg`,
  `public/brand/icon-512.svg` (new — transparent SVG at canonical path)
- `src/app/share/[token]/SharePageClient.tsx` (glass loading + URL-aware
  view override)
- `src/app/admin/projects/[id]/share/page.tsx` (glass loading +
  diagnostic logs)
- `src/components/VideoPlayer.tsx` (glass loading slot + diagnostic
  logs)
- `src/components/AuthProvider.tsx` (glass loading card)
- `src/app/admin/layout.tsx` (providers hoisted)
- `src/app/admin/settings/page.tsx` (boxed/centered layout — Global
  Settings now matches Project Settings)

## [3.1.2] - 2026-06-14

### CRITICAL hotfix — `downloadTime is not defined` killed 1000+ prepare-video jobs

3.1.0 refactored `downloadAndValidateVideo` (`src/worker/video-processor-helpers.ts`)
to skip the /tmp copy when reading from local STORAGE_ROOT, but the
`debugLog('Download speed: …', downloadTime)` line was left at the
outer scope while `const downloadTime = …` only got declared inside
the S3 `else` branch. Every prepare-video job that took the local-
source path (i.e. all of them on TrueNAS deploys) threw
`ReferenceError: downloadTime is not defined` right after the magic-
byte validation step. BullMQ marked the job failed after retries and
moved on — no encode-tier jobs were ever enqueued for those videos.

By the time it was caught, **1006 prepare-video jobs had failed**
silently on a single TrueNAS deploy: worker idle, GPU at 0%, queue
empty, but the DB showed hundreds of videos still pending tier
completion. The processing banner kept showing "encoding…" but
nothing was actually encoding.

**Fix**: move the download-speed debug line into the S3 branch
(`else { … const downloadTime = … debugLog(…) }`). `downloadTime` is
only meaningful when we actually streamed bytes; in local mode there
is no download to measure.

**Recovery**: after deploying 3.1.1, retry the failed prepare-video
jobs in BullMQ. They'll re-run the validation step (this time
without the ReferenceError) and enqueue their encode-tier siblings
normally. See `docs/recovery-3.1.1.md` (or the release notes) for
the one-liner.

### Notes

- No schema changes. No API changes.
- The local-source code path itself works correctly — the bug was
  purely a misplaced debug log reference. Encodes that did make it
  past prepare-video have been processing at the expected speed all
  along.

---

## [3.1.0] - 2026-06-10

### Worker: zero-copy source reads — kill the /tmp pressure

The encode pipeline used to copy every uploaded original into
`/tmp/framecomment/<videoId>-original` before each ffmpeg pass. On
Docker (and TrueNAS SCALE Custom Apps especially) `/tmp` is a tmpfs
ramdisk that gets reset between jobs, and the per-job cleanup was
deleting the cached copy after each tier finished. The net effect:
a single 4K master uploaded at 16 GB was getting copied into /tmp
once for every tier (480p / 720p / 1080p / 2160p) — **~64 GB of
pointless I/O per video**, and constant `cached original missing,
re-downloading` lines in the worker log.

Fix is structural: in **local storage mode** (the only mode TrueNAS
Custom App users run), the worker now reads the source file
**directly from STORAGE_ROOT** — i.e. straight off the uploads
volume. The file is still validated through the same path-traversal
guard as `downloadFile()`. Zero copy, zero /tmp pressure, instant
job start. In S3 mode the legacy download-to-/tmp path is preserved
unchanged because ffmpeg can't seek inside an HTTP response body.

Touched processors:

- `encode-tier` (the big one — 4 tiers × every video)
- `regenerate-thumbnail` (one-off thumbnail rebuild)
- `prepare-video` (initial validate + probe pass)

Net result on a typical TrueNAS deployment encoding a 4K master:

| | before | after |
|---|---|---|
| /tmp writes per video | 4 × source size | 0 |
| disk I/O during encode | source size × (1 + N_tiers) | source size × 1 |
| job startup latency | seconds → minutes | constant <100 ms |

### Quick Preview + Global Settings polish (carried over from 3.0.1)

- **Quick Preview folder peek — zero-flash open**: contents are
  pre-fetched by the parent overlay before the modal mounts, so the
  popup appears in one shot at its final width with real thumbnails.
  No empty frame, no skeleton, no width snap. Fetch is cancellable
  on Esc / Space.
- **Quick Preview sub-folder tiles use the chunky FolderCard glyph**:
  same `bg-white/[0.03]` glass fill, `w-14` empty-state, `w-10` /
  `w-7` mosaic glyphs — Quick Preview sub-folders now read as a
  direct echo of the cards behind them.
- **Global Settings page is boxed**: same `max-w-screen-2xl mx-auto
  w-full` wrapper as Project Settings. Appearance / Branding /
  Security panels no longer stretch edge-to-edge on wide monitors.

### Notes

- Schema: unchanged. No migrations.
- API: unchanged.
- S3 mode (`STORAGE_PROVIDER=s3`): no behaviour change — still
  downloads to /tmp before encoding.

---

## [3.0.1] - 2026-06-10 (unreleased — folded into 3.1.0)

### Quick Preview + Global Settings polish

A small follow-up to v3.0.0 cleaning up two surfaces that didn't
quite land the v2.5 glass treatment first time around.

- **Quick Preview folder peek — zero-flash open**: opening a
  folder's Quick Preview popup used to flash a wide "Loading…"
  bar at the default 720 px width, then snap to whatever
  narrower width the actual contents required (520 px for two
  items, 360 px for one). Contents are now pre-fetched by the
  parent overlay before the modal mounts, so the popup appears
  in one shot at its final width with real thumbnails — no
  empty frame, no skeleton, no width snap. The fetch is
  cancellable: Esc / Space during the brief invisible delay
  closes cleanly.
- **Quick Preview sub-folder tiles use the chunky FolderCard
  glyph**: sub-folder tiles inside the popup were rendering on a
  flat `bg-black/30` box with small `w-5` / `w-8` glyphs,
  reading as a separate visual treatment from the main folder
  grid one level up. They now use the same recipe as FolderCard
  — `bg-white/[0.03]` glass fill, `w-14` empty-state glyph,
  `w-10` / `w-7` mosaic glyphs — so the Quick Preview reads as
  a direct echo of the cards behind it instead of a different
  component.
- **Global Settings page is now boxed**: on wide monitors the
  Appearance / Branding / Security panels were stretching
  edge-to-edge, while Project Settings was already centred and
  capped at `max-w-screen-2xl` (1536 px). Global Settings now
  picks up the same `max-w-screen-2xl mx-auto w-full` wrapper,
  so the sidebar + content panel sit centred with symmetric
  margins. Independent scroll on the right pane is preserved —
  the flex chain wasn't touched.

### Notes

- Schema: unchanged. No migrations.
- API: unchanged. Pure UI polish on top of 3.0.0's glass system.

---

## [3.0.0] - 2026-06-10

### Big v2.5 → v3.0 polish pass — frosted glass everywhere

A long pass over every admin surface to align it with the
v2.5 "frosted glass + spotlight" design system that landed in
2.5.0. Most v2.x surfaces were either flat `bg-card` dark grey
(`#1f1f1f`) or a slightly mixed `#13181d/65%` recipe; this
release rolls every one of them onto the same vocabulary —
translucent navy (`rgba(22, 37, 51, 0.62)`), a soft spotlight-
tinted radial wash from the top-left, a 40px backdrop blur, a
hairline white-15 ring and a heavy elevation shadow. Net
effect: the admin stops feeling like a collage of panels and
starts feeling like one cohesive lit room.

The major version bump signals "the chrome is rewritten end-
to-end" rather than any backwards-incompatible API change —
data, settings, share URLs, projects, comments are all
unchanged and migrate automatically.

### Added — GlassCalendar shared component

- **`src/components/GlassCalendar.tsx`** — extracted from the
  inline calendar that landed in ShareModal (2.5.x) and
  promoted to a reusable component so Project Settings →
  Folder share links can use it too. Glass popover portalled
  to body, month nav, today ring + selected day pill, Clear /
  Today shortcuts. New `inDialog` prop forces
  `pointer-events: auto` so the popover stays clickable when
  rendered inside a Radix `Dialog modal={true}` (which
  otherwise paints `pointer-events: none` on body and silently
  swallows clicks on portalled descendants).

### Changed — Project Settings page refresh

- **Topbar slots** — title + Save Changes now portal into the
  shared `AdminTopBar` slots (Back pill on the left, gear icon
  + "Project Settings" title beside it, Save Changes glass pill
  on the right). The bottom Save button was dropped.
- **Sidebar nav (desktop)** — wrapped in its own glass
  container with `bg-primary/15 text-primary` brand-blue active
  pill, same recipe as Global Settings.
- **CollapsibleSection panels** (Project Details, Video
  Processing, Security) — switched from flat `border-border` to
  the full v2.5 glass recipe. Two-stage bug: the initial
  replace_all only caught the mobile renderer; desktop
  CollapsibleSection invocations still carried `border-border`
  and rendered as solid `#1f1f1f`. Fixed both.
- **Inner cards** — flipped from `border + bg-muted/30` to
  `p-4 rounded-xl bg-white/[0.04] ring-1 ring-white/10` and
  pulled apart the Project Title + Description into separate
  cards (one field per card).
- **Inputs / textareas** — glass variant (`bg-white/[0.04]
  border-white/10 focus-visible:ring-primary/60`). Labels
  white, hints `text-white/55`.
- **Folder share links** — full URL with app origin instead of
  bare `/share/folder/<slug>`. Short links auto-minted via
  `/api/short-links` when `Settings.shortLinkDomain` is
  configured, so admins see the same `https://fcmt.io/abc123`
  URL their clients receive, with a one-click Copy icon
  button. The native `<input type="date">` was replaced by the
  GlassCalendar trigger. "Delete link" became a red glass pill
  with a Trash icon.
- **Cover image** — preview thumb wrapped in glass ring,
  Upload / Change image moved to glass outline, Remove turned
  into a red-tinted glass pill.

### Changed — Modals and overlays

- **ConfirmDialog** — base modal repainted in v2.5 so every
  "are you sure?" prompt (Delete project, Reprocess Videos,
  Delete share link, etc.) inherits the glass treatment for
  free. Overlay scrim softened from `bg-background/80` to
  `bg-black/50` + 4px blur so the page glass stays partially
  visible. Cancel button became a glass pill, AlertTriangle
  icon ring picks up brand colours (`red-400/30` destructive,
  `primary/30` default).
- **QuickPreviewOverlay** — modal repainted in v2.5 glass,
  close button became a glass pill, metadata strip switched to
  white/55 text and white/10 backgrounds. Backdrop scrim
  removed entirely (per design call — Quick Preview is a
  glance, not a focus modal).
- **TemplateModal** picker (YouTube / UGC) — trimmed to a
  narrow `max-w-md` glance card. Right-pane template title +
  marketing blurb dropped; only the tree preview survives.
  Picker on the left becomes glass pills separated by a
  hairline divider, footer Cancel / Use this template buttons
  centered.
- **GlobalDropOverlay** — glass card refresh, plus a new
  smart-skip: when FolderBrowser is already rendering its big
  "Drag files and folders to begin" empty-state placeholder,
  the floating overlay no longer also appears on top. Wired by
  tagging the empty-state with `data-empty-drop-zone`.

### Changed — Floating banners and tables

- **ProcessingStatusBanners** (Encoding + Upload),
  **DownloadBanners**, **VideoUploadModal banner** — all three
  floating bottom-right banners share the v2.5 glass recipe
  now instead of the legacy `bg-card/95` flat dark wash.
  Progress bar tracks → `bg-white/10`, completion swatch →
  `bg-emerald-400`.
- **ProjectsList table view** (Projects dashboard) — bumped
  from `bg-[#13181d]/65` to the v2.5 system recipe with the
  spotlight radial wash.
- **FolderBrowserTable** (Table view inside a project /
  folder) — same upgrade. Inner rows + thumbnail placeholders
  swapped to white-tint glass; selection painted in
  `bg-primary/15 ring-primary/40`.
- **Processing video... share-page card** — glass refresh so
  admins joining a session mid-encode no longer see the only
  flat dark surface on an otherwise glass page.

### Changed — Project / folder navigation

- **Folder Back button** — used to always navigate to the
  project root; now reads `folder.parentFolderId` and walks
  ONE step up the tree. VDA → Test Folder → YouTube → Back
  now lands on Test Folder, not VDA.
- **Folder grid "+ New Folder" tile** — label centred under
  the icon (was left-aligned).
- **Project tiles + table rows on the Projects dashboard** —
  Frame.io-style **double-click to open**. Single click is now
  a no-op (matching FolderCard / VideoCard); Cmd/Ctrl-click
  and middle-click still open the project in a new tab.
  Keyboard users can press Enter or Space on a focused tile.
  `onMouseDown preventDefault` blocks the focus-on-click flash
  that a focusable div would otherwise paint.

### Fixed

- **Project Settings dropdowns and glass containers** — some
  inputs and outline buttons inside the v2.5 glass panels kept
  the legacy `bg-card` solid `#1f1f1f` background because the
  Card primitive had `bg-card` baked into its default class
  string and the `cn(...)` chain wasn't always merging it
  away. Walked every callsite and applied the override
  explicitly.
- **ShareModal `useMemo not defined`** — when extracting the
  GlassCalendar into its own file we trimmed the React imports
  too aggressively. ShareModal still relies on `useMemo`; put
  it back.

### Notes on shipping

This is purely a UI-system release. The schema is unchanged,
no migrations run on update, share URLs remain stable, and
projects / folders / videos / comments are not touched. Roll
back to 2.4.2 by reverting the image tag — nothing on disk
changes.

## [2.4.2] - 2026-06-08

### Added — Folder templates (YouTube / UGC)

- **New "Template" wizard on the projects dashboard.** Sits right
  next to "+ New Project" and opens a split-pane modal: left lists
  the available templates, right shows a live tree preview of the
  structure that will be created. Two templates ship in this
  release:
    - **YouTube** — `<day>` / `<episode>` / { `01_IN EDIT`,
      `02_CLEAN`, `03_FINAL` }. The classic per-episode review
      flow, in one click.
    - **UGC** — `<campaign>` / `<actor>` / { `9:16`, `4:5` } for
      each actor. The actor list is a dynamic input row — `+ Add
      actor` to grow it, `X` to remove. No upper bound that you'd
      hit in practice (API guards at 50).

  Both templates pick the top-level folder name (`Day7`, `Spring
  2026 Push`) from the user input, then materialise the rest of
  the tree underneath. Submitting deep-links the user straight
  into the freshly-created top-level folder so they can start
  uploading immediately. Backed by the new
  `POST /api/folders/from-template` endpoint, which builds the
  whole tree inside a single Prisma transaction — partial trees
  on failure are not a thing.

  Collision policy: if `Day7` already exists in the project, the
  endpoint auto-renames to `Day7 (1)`, `Day7 (2)`, etc., walking
  up until it finds a free slot. This means re-running the wizard
  for the same shoot day is safe and never overwrites prior work.
  Deeper folders inside the freshly-created wrapper can't collide,
  so we skip the check there.

### Changed — Admin session timeout default raised to 12 HOURS

- **`SecuritySettings.adminSessionTimeoutValue` / `Unit` defaults
  changed from `15 MINUTES` → `12 HOURS`.** The 15-minute default
  was a hangover from upstream ViTransfer's password-vault
  posture and didn't fit FrameComment's actual admin UX (long
  edit + upload + review sessions across a single workday). The
  hard cap at 24 HOURS is unchanged, so admins can still tune it
  down via Settings → Security if they want a tighter window.

  Three places kept defaults in sync with the schema:
    - `prisma/schema.prisma` — `@default(12)` / `@default("HOURS")`
    - `src/lib/settings.ts` — fallback when no SecuritySettings
      row exists yet (fresh install before the seed runs)
    - `src/components/SessionMonitor.tsx` — frontend fallback
      while the `/api/settings/security` fetch is in flight (was
      causing a sub-minute "session expired" flash on first page
      of the day)

  **Existing installs are automatically migrated.** The shipped
  `20260608000000_bump_admin_session_timeout_default` Prisma
  migration nudges any `SecuritySettings` row still on the legacy
  implicit default (exactly `15 MINUTES`) forward to the new
  `12 HOURS`. Admins who deliberately picked a different value
  (anything other than `15 MINUTES`) are left untouched — their
  choice was intentional and we don't override it. The migration
  runs once at startup via the app entrypoint's `prisma migrate
  deploy` step, no manual SQL required.

### Changed — Processing banner reads X / Y, lists only active

- **Encoding tiers banner copy went from `2 in progress · 400 /
  3945 done` → `400 / 3945 done`.** On a 1300-video bulk backfill
  the "in progress" leading clause was noise dominated by worker
  concurrency rather than batch shape — the user only cares about
  overall progress through the queue, and the per-row pip already
  shows which specific videos are live.
- **The expanded panel now lists ONLY the actively-encoding rows
  (those marked `isActive` by the API — i.e. BullMQ getActive +
  the oldest-N fallback).** Previously it dumped every PROCESSING
  row in the project, with the queued ones at 50% opacity — on a
  big backfill that turned into an unscrollable wall of greyed-
  out duplicates that all looked the same. Now the panel shows
  exactly what the worker is currently chewing on (2 rows on
  default concurrency), full opacity, with the pip.
- Fallback: if NOTHING is active (worker between jobs, or the API
  hasn't replied yet) we fall back to the unfiltered list so the
  panel never appears empty for a healthy queue.

## [2.4.1] - 2026-06-07

### Fixed — TrueNAS update reliability (cement-fix)

- **The recurring `Failed 'up' action ... container framecomment-
  postgres is unhealthy` cascade on every TrueNAS update is over.**
  2.3.3 introduced `start_period: 60s` for postgres + `90s` for
  redis, but a `docker inspect` on the running container showed
  `StartPeriod: 10000000000` (10 s) — i.e. the fix never reached
  operators upgrading from older versions. TrueNAS caches each
  app's rendered docker-compose locally on first install and
  doesn't necessarily re-render from the catalog on every
  release, so a template change in 2.3.3 only takes effect for
  brand-new installs unless we force the cache to refresh.

  2.4.1 leans into Docker Compose's belt-and-suspenders healthcheck
  knobs:
    - **`start_period: 300s` on postgres + `180s` on redis** —
      generous worst-case grace covering cold-start crash
      recovery, busy ZFS pool, parallel Prisma migration on the
      app container.
    - **`start_interval: 2s` on both** — during the grace window,
      ping the health command every 2 s instead of every 10 s.
      So the moment postgres / redis is actually ready, the
      container flips to healthy and unblocks `depends_on:
      service_healthy`. Best-case startup is ~2 s, worst-case
      (still healthy) caps at the grace window.

  Net effect: even on a stressed TrueNAS box mid-encode + a
  long-running Prisma migration on the app, the postgres
  container won't be marked Error before it's actually ready.

  **Operator note:** after pulling 2.4.1, do a one-time *Refresh
  All Catalogs* in TrueNAS (Apps → Discover Apps → kebab menu) so
  the local docker-compose cache picks up the new healthcheck
  values. Without the refresh the upgrade re-uses the old
  10 s start_period.

## [2.4.0] - 2026-06-06

### Added — Frame.io-style short links

- **Tidy share URLs via a dedicated short-link domain.** Pre-2.4.0
  every share copied a 200-character signed HMAC URL like
  `https://framecomment.com/share/<slug>?video=…&v=…&sig=…&folderId=…`.
  2.4.0 introduces a Frame.io-style shortener that maps each share
  to an 8-character random slug behind a separate ultra-short
  hostname (defaults to `fcmt.io`, configurable from Settings) so
  the link the admin pastes into Slack / email reads like
  `https://fcmt.io/aBc12XyZ` instead.

  Architecture:
    - New `ShortLink { slug, targetUrl, expiresAt }` table +
      Prisma migration `20260606000000_short_links`.
    - New `Settings.shortLinkDomain` column — bare hostname like
      `fcmt.io`, null when the feature is off. UI under
      Settings → Branding with an explanatory hint.
    - `src/lib/short-link.ts` — 8-char slug generator over a
      51-char URL-safe alphabet that excludes the
      look-alike chars `0/O/o/1/I/l`. Collision retry loop with
      a hard cap so we surface alphabet exhaustion instead of
      looping forever.
    - `POST /api/short-links` — admin-only endpoint, validates
      `targetUrl` is a 2 KB-or-shorter `http(s)://` URL, copies
      the share's expiration into the ShortLink row, returns
      `{ shortUrl, shortDomainConfigured, targetUrl }`. Falls
      back to `<appDomain>/s/<slug>` when no short domain is set,
      so the slug still resolves either way.
    - `GET /s/[slug]` Route Handler — single DB read, 302 to
      `targetUrl`, 410 Gone when the short link is past
      `expiresAt`, 404 when the slug is unknown. No click
      tracking in 2.4.0 (per the user's spec — can add later
      without a breaking change).
    - Short-link rewrite in `src/proxy.ts` — when a request
      lands on a hostname listed in `SHORT_LINK_DOMAINS` env var
      (default `fcmt.io`), the path's first segment is rewritten
      to `/s/<slug>` and the existing Route Handler takes over.
      Runs before the CSP / returnUrl-sanitisation logic so
      resolution stays fast. API + framework + asset paths
      (`/api`, `/_next/`, `/favicon.ico`, …) bypass the rewrite.
    - `ShareModal` integration — on open, fires `POST /api/short-links`
      with the current share's expiration, and once the response
      lands swaps the long URL for the short one in both the
      visible input and the clipboard. If the short domain isn't
      configured or the request fails, we silently keep the long
      URL so there's no UX regression vs pre-2.4.0. Auto-copy
      waits for `shortResolved` (set true after the POST resolves
      success-or-failure) to avoid the race where the clipboard
      received the long URL before the short one arrived.

  **Why a separate domain instead of `<appDomain>/s/<slug>`:**
  the URL on `<appDomain>/s/<slug>` is ~40 characters; the
  Frame.io-style `fcmt.io/<slug>` is ~22. For a feature whose
  whole point is the user-visible URL length, paying for the
  short domain ($10-30/yr) is worth it. Self-hosters who don't
  want the second domain can still leave `shortLinkDomain` null
  and the feature stays off — share modals copy the long URL
  exactly like before.

  **Why slug length 8 over 6:** 51^8 ≈ 4.5×10^13 combinations
  vs 51^6 ≈ 1.8×10^10. A self-hosted instance won't dent either,
  but the longer slug gives a wider safety margin if we ever
  enable click-tracking exports + the admin starts handing out
  thousands of links per project.

## [2.3.4] - 2026-06-04

### Fixed — banner stuck on HD+ while video player already showed 4K

- **Encoding-tiers banner froze on HD+ / 75 % once the worker
  moved on to the 2160p tier**, even though the in-video Quality
  menu correctly showed `2160p · 11 %` next to a spinning ring.
  Caching wasn't the issue here (`?t=` buster from 2.3.2
  guarantees fresh data) — the banner's per-tier logic just
  predated the parallel-encoding pipeline from 2.3.0.

  Two changes:
    - `getInProgressTier` now walks `TIER_ORDER` from highest to
      lowest and returns the first non-completed tier with an
      active progress signal (`> 0` and `< 100`). The old loop
      returned whichever non-completed tier appeared first in
      ascending order, so during the race window where 1080p had
      hit 100 % but `completedTiers` hadn't been atomically
      promoted yet AND 2160p already had fresh progress, it kept
      reporting HD+. Falls back to the first non-completed tier
      when nothing is yet in flight (i.e. between jobs).
    - The smooth bar progress now sums an **effective fraction
      per tier** (1.0 if completed OR per-tier progress ≥ 100,
      else `pct/100`) divided by total planned tiers. Old shape
      `(completedCount + nextTierFraction) / planned.length`
      assumed strictly sequential encoding and lost the
      contribution of every tier in flight beyond the first one,
      stalling at 75 % until the slowest tier finally promoted.

## [2.3.3] - 2026-06-04

### Fixed — TrueNAS update failures from postgres + redis healthcheck

- **Updating the app on a busy TrueNAS box could fail with
  `dependency failed to start: container framecomment-postgres
  is unhealthy`**, even though postgres started successfully when
  rolled back. The root cause was the absence of `start_period`
  on the postgres + redis healthchecks in
  `templates/docker-compose.yaml`. With `interval: 10s` and
  `retries: 5`, every failed `pg_isready` (and every
  `LOADING Redis is loading the dataset` reply from redis-cli
  during AOF replay) counted toward the unhealthy threshold from
  tick #1 — total budget 50 s. On a TrueNAS pool actively serving
  ffmpeg encode jobs, postgres took longer than that to reach
  "ready to accept connections" and got marked Error, cascading
  the app + worker shutdown.

  Added `start_period: 60s` to postgres and `start_period: 90s`
  to redis. During the grace window failed health checks DON'T
  count toward the unhealthy threshold; once the container is
  healthy at least once, the normal interval/retries/timeout
  pattern kicks in for ongoing monitoring. Generous on purpose —
  it costs nothing on a fast install and prevents the cascade on
  a slow one.

## [2.3.2] - 2026-06-04

### Fixed — banner freeze (follow-up to 2.3.1)

- **The `force-dynamic` + `Cache-Control: no-store` +
  `cache: 'no-store'` trio from 2.3.1 still didn't fully unblock
  the banner on TrueNAS prod**. The in-video Quality menu polled
  fresh data the whole time and was the user's hint to the right
  pattern: `/api/projects/[id]` is dynamic by URL (the `[id]`
  segment changes per call site), so every cache layer in the
  chain — browser memory, traefik, anything in front of the app —
  treats each request as a distinct resource.
  `/api/processing-status` has a static URL; even with the right
  hints, some layer kept returning the first snapshot.
  Adding a per-call `?t=<Date.now()>` query reproduces the same
  "always-unique URL" effect at the client. No cache layer can
  memoise a URL it's never seen before. This is the exact same
  trick already used in `VideoPlayer.reloadHlsInPlace` to defeat
  stale HLS masters.

## [2.3.1] - 2026-06-04

### Fixed — production-only banner freeze

- **Processing banner showed the same 75 % / HD+ snapshot across
  every 3-second poll on TrueNAS prod**, while the per-video
  quality menu (which reads a different endpoint) correctly showed
  the next tier already at 28 %. Refresh didn't help. Local dev
  never reproduced because Next.js dev mode disables route caching
  and emits no-cache headers automatically.

  Three belt-and-suspenders changes to `/api/processing-status`:
    1. `export const dynamic = 'force-dynamic'` + `revalidate = 0`
       so Next.js's static-analysis can't accidentally short-circuit
       the route into the Data Cache. The handler IS dynamic
       (`requireApiAdmin` reads request headers), but going through
       the helper hid that from the analyser in some builds.
    2. `Cache-Control: no-store, must-revalidate` on the response
       so neither browsers nor any reverse proxy in front of the
       app (TrueNAS's traefik, a CloudFlare tunnel, an nginx
       terminator…) can memoise the JSON between polls.
    3. `cache: 'no-store'` on the client-side `apiFetch` in
       `ProcessingStatusContext` — mirrors the server header so
       the browser's heuristic GET cache can't return the first
       response to every subsequent fetch on the same URL.

## [2.3.0] - 2026-06-04

### Changed — annotation stroke

- **Bumped the default annotation stroke from 0.004 → 0.006** (≈ 5 px
  → 7.7 px on a 1280 px render width). The Frame.io-style thin
  default introduced in 1.3.2 read too delicate on busy frames
  (vehicle interiors, foliage, anything bright) — a red rectangle
  could disappear into a sun visor. New width is still slim
  compared to the legacy chunky stroke but registers cleanly at a
  glance. Arrow dynamic range (which grows with drag length)
  shifted 0.003..0.008 → 0.005..0.011 with the same slope, so a
  short arrow no longer reads thinner than a freshly-drawn
  rectangle. The toolbar's thickness slider still spans the full
  MIN..MAX range — only the per-tool default and the arrow scaling
  changed.

- **Fixed: line + rectangle were quietly ignoring the toolbar
  thickness.** A leftover hardcoded `0.003` initial value in
  `startShape` meant that even though the user (or the bumped
  DEFAULT_STROKE_WIDTH) said "draw thicker", line and rectangle
  spawned with a 0.003 stroke — and their `updateShape` only ever
  touches the `end` point, never strokeWidth, so they stayed
  hairline forever. Arrow got away with it because its
  `updateShape` recomputes strokeWidth dynamically from drag
  length. Now only ARROW keeps a thin spawn value (so it can grow
  with the drag); line, rectangle, and freehand all start from
  the toolbar's chosen thickness. End result: bumping
  DEFAULT_STROKE_WIDTH to 0.006 now actually thickens every tool,
  not just pen + arrow.

### Fixed — modal layout

- **Long filenames pushed the "Delete asset?" confirm dialog past
  its own right edge** (clipping the action buttons so the Delete
  label read "Delet"). Two missing rules: `ConfirmModal` rendered
  the description body in a plain `<div>` rather than
  `DialogDescription`, so the shared `[overflow-wrap:anywhere]`
  rule from `dialog.tsx` never kicked in and an unbroken token
  like `260602_VDA_YT_EDU_NEWS_BILL_6047_BOGDAN_916_…` couldn't
  break to wrap. Added `[overflow-wrap:anywhere] break-words` on
  that wrapper, `min-w-0` on the outer flex container so the
  content column actually shrinks below intrinsic width, and
  `sm:flex-wrap` on the action row so Cancel + Delete fall to a
  second line on narrow desktop widths rather than clipping.

  Affected every soft-delete confirmation (videos, folders,
  projects), bulk-delete confirmations, and any other ConfirmModal
  caller that interpolates a user-supplied name.

### Changed — encoding pipeline pacing

- **480p is now exclusive across the whole worker pool.** Previously
  the breadth-first queue happily started 720p on one video while
  480p was still encoding on another, which delayed the "first
  watchable preview" that the share page depends on. Each
  `encode-tier` job now spins inside an await loop until no other
  480p job is active or waiting across the entire queue before any
  non-480p tier proceeds. The gate uses a 250 ms tick (no more
  defer-by-re-enqueue spam in the worker log) and lifts the instant
  the last 480p drains, so 720p and 1080p still run in parallel
  once 480p is universally complete.

- **Status pip on the upload banner became an SVG progress ring.**
  The square HD / HD+ / 4K chip now sits inside a circular stroke
  that fills from 0 → 100 % of the currently-encoding tier. No
  percentage number on the ring — the tier label stays the focus,
  the ring just confirms progress is happening. Smoothness comes
  from a 300 ms `stroke-dashoffset` transition.

### Fixed — encoding pipeline UX

- **Banner showed "All processing complete" after only SD finished.**
  `computeSmoothProgressForVideo` was short-circuiting on
  `status === 'READY'`, but the worker flips READY the moment 480p
  is playable — the higher tiers were still queued. Smooth progress
  now reads `completedTiers / plannedTiers` directly: the banner
  reports `(completedCount + nextTierFraction) / planned.length` and
  only declares "done" when every planned tier has landed.

- **Re-entering a video mid-encode showed 100 % instead of real
  progress.** Same root cause as above — the banner cache assumed
  READY meant fully done. The new formula reflects the actual
  ladder state on revisit.

- **1-minute lull between SD finishing and the next tier starting.**
  The 480p exclusive gate above replaces the previous "re-enqueue
  the job at the back of the queue until 480p drains" strategy,
  which left BullMQ idle for the duration of the BACKOFF until the
  next polling tick. The intra-processor await loop hands off
  instantly — the moment the last 480p completes, the held 720p
  jobs unblock on their next 250 ms tick.

- **5-10 s gap between upload reaching 100 % and encoding starting.**
  The instant-thumbnail generation was awaited synchronously in
  the TUS finalize handler, blocking the `prepare-video` enqueue
  for the duration of the ffmpeg thumbnail extraction. Now it's
  fire-and-forget (`void Promise.race([...]).catch(logError)`) so
  the BullMQ job hits the queue the moment finalize returns. The
  thumbnail still arrives but no longer holds up encoding.

### Fixed — share-page client experience

- **Clients on a shared link couldn't leave voice comments.** The mic
  button was gated behind the project's "Allow client attachments"
  toggle (`allowClientAssetUpload`), so unless the admin had also
  flipped that on the project was effectively text-only for clients.
  Voice comments are part of the commenting flow — capped to 5 minutes
  by the recorder UI, recorded in-browser — not arbitrary file
  uploads, so they shouldn't share the same permission gate.

  The mic button now renders for any client who can comment. The
  three server-side enforcement points (`/api/videos/[id]/client-
  assets`, the TUS `/api/uploads`, and `lib/s3-upload-auth.ts`)
  special-case `category === 'audio'` and let voice uploads through
  even when `allowClientAssetUpload` is `false`. A 100 MB sanity cap
  is enforced on the create-asset side — a 5 min webm/opus voice
  message is typically <10 MB, so this blocks attempts to smuggle a
  full-size video file in as "audio" while leaving real voice
  messages untouched. Generic file attachments still respect the
  project toggle.

- **Quality menu showed the new tier checked but playback didn't
  actually switch on the share page.** The 2.2.6 fix made the cheap
  hls.js path (`hls.currentLevel = idx` after a strict NAME/height
  match) reliable on admin but, on some hls.js builds and on Safari
  in particular, the assignment silently no-ops without firing
  `LEVEL_SWITCHED`. The menu's predictive badge update flipped to SD
  (right) but the buffer kept playing HD (wrong).

  Added a watchdog: after a non-`auto` click on the cheap path, we
  attach a one-shot `LEVEL_SWITCHED` listener AND snapshot
  `hls.currentLevel`. After 1.5 s, if hls.js neither fired the event
  for the requested index nor moved `currentLevel`, we escalate to
  `reloadHlsInPlace(targetH)` — the expensive destroy + re-attach
  path that pins the new instance to the requested tier via a fresh
  master fetch. End result: an explicit manual quality pick always
  produces a visible variant change within ~2 s, regardless of
  browser quirks.

## [2.2.9] - 2026-06-03

### Security

- **CRITICAL: "Share Video" in the player kebab leaked the whole project**.
  Pre-2.2.9 the player's "Share Video" action called `/api/share/url` which
  returns the PROJECT share URL (`/share/<projectSlug>`) and silently
  copied it to the clipboard. Anyone given that link could see every
  video in the project, not just the one the admin thought they were
  sharing. Reviewers pasted those links into chats believing they were
  per-video — the side panel listed all siblings.

  Now `PlayerTopMenu.handleShare` mirrors the folder-browser share flow:
  hits `/api/share-video-link` for an HMAC-signed URL that the server
  enforces down to a single video name (+ folder when present), opens
  the same `ShareModal` used by every other share entry point (with the
  expiration toggle pre-seeded from the project), and only writes to
  the clipboard via the modal's Copy button. The fallback path (when
  `SHARE_TOKEN_SECRET` isn't configured) now also returns a per-video
  URL with `?video=NAME&folderId=…` instead of the bare project URL.

  **Action for installs that may have shared kebab links**: rotate the
  project's share slug (Project Settings → Share Link) on any project
  whose video share link from the player was sent externally — old
  links remain valid until then.

## [2.2.8] - 2026-06-03

Re-tag of 2.2.7 (which was itself a re-tag of 2.2.6). Both prior
attempts pushed the local lightweight git tag with `git push --follow-tags`,
which silently ignores non-annotated tags — so the tag never reached
GitHub, the `Release` workflow never ran on it, and the Docker image
never landed on Hub. TrueNAS upgrades kept failing with `manifest
unknown`. Same code, fresh tag, this time pushed explicitly so the
release pipeline runs cleanly.

## [2.2.7] - 2026-06-03

Re-tag of 2.2.6 — the 2.2.6 GitHub Actions Release workflow did not
publish the Docker image to Hub, so TrueNAS upgrades to 2.2.6 failed
with `manifest unknown`. Same code, fresh tag so the release pipeline
runs cleanly.

## [2.2.6] - 2026-06-03

### Fixed

- **HLS auto-pick 4K on refresh**: `admin/projects/[id]/share` page was
  mapping `previewResolution === 'auto'` to a hard-coded `'1080p'` before
  passing it to `VideoPlayer`. That mapping was correct in 1.9.4 when the
  player couldn't read `'auto'`, but it became a bug once the player learned
  to interpret `'auto'` as "pick the highest level the master.m3u8
  advertises". On a fully-processed 4K clip the player got pinned to
  `findIndex(height >= 972)` = 1080p forever; refreshing the page kept
  opening at HD+ instead of climbing to the 2160p variant the
  Quality menu was already showing. Now the share page passes
  `previewResolution` through verbatim and the player honours `'auto'`.
- **Manual quality switching from the gear menu**: the cheap path in
  `handleQualityChoiceChange` used `levels.findIndex(l => l.height >= targetH * 0.9)`
  on hls.js's ascending-by-bitrate array. When the master we attached only
  contained higher tiers than the requested one (eg `[1080p, 2160p]` because
  720p HLS hadn't landed yet), the threshold check happily matched the
  HIGHER tier and silently pinned the player to it — clicking 720p left
  playback at 1080p with the checkmark on 720p. The matching is now strict:
  prefer hls.js's `level.name` / `attrs.NAME` (we emit `NAME="720p"` etc),
  fall back to a tight `±15%` height window, and only then drop to the
  expensive `reloadHlsInPlace` path. Same fix was applied to the reload
  handler's `pendingPinnedHeightRef` lookup. Also set `nextLevel`,
  `loadLevel`, AND `currentLevel` so the switch is unambiguous, and
  predictively flip `resolvedPlaybackQuality` on click so the badge
  doesn't lag.
- **`Cannot read properties of undefined (reading 'writeText')` on Copy share link**:
  `navigator.clipboard` is only defined in secure contexts (HTTPS,
  http://localhost). FrameComment running on a LAN over plain HTTP (TrueNAS
  reverse proxies, dev tunnels) hit the unguarded
  `await navigator.clipboard.writeText(url)` call as soon as the user clicked
  Share Video from the player kebab. New shared helper `src/lib/clipboard.ts`
  wraps the modern API with a `document.execCommand('copy')` fallback on a
  hidden textarea, and swaps every unguarded call site: `PlayerTopMenu`,
  `ProjectActions`, `GlobalSearchOverlay`, `EmailTemplatesSection`,
  `users/page`, `users/[id]/page`, `users/new/page`, `calendar/page`,
  `projects/page`, `projects/new/page`, and `projects/[id]/settings/page`.
- **Share page no longer renders for soft-deleted projects**:
  `src/app/share/[token]/page.tsx` used `findUnique({ where: { slug: token } })`
  without filtering `deletedAt`, so a trashed project's slug still passed the
  SSR check. The client shell then mounted and immediately failed its
  `/api/share/[token]` call (which DOES filter `deletedAt: null`) with a 401,
  rendering as a generic "Link Not Found" with no obvious cause. Now the
  server-side check uses `findFirst({ where: { slug, deletedAt: null } })`
  and `notFound()` fires honestly.
- **Trailing slash in `appDomain` no longer produces `//share/…`**:
  `lib/url.ts` now strips a trailing slash from the configured
  `appDomain` before composing share URLs. The Settings UI explicitly says
  "no trailing slash" but typing one used to produce `https://framecomment.com//share/…`
  — works in most browsers, breaks reverse proxies / curl / Slack unfurls.
- **"Done" comments stayed marked until manual refresh**:
  `CommentSection.handleResolveToggle` updated `localComments` after the
  PATCH but the render uses the parent's `comments` prop when it's non-empty
  (line 844). Edit + Delete already dispatched a `commentDeleted` window
  event so the parent refetches via its hook; resolve was the odd one out.
  Now resolve dispatches the same event and the badge flips instantly.
- **Resolve failures no longer fail silently**: `MessageBubble.handleResolveToggle`
  now catches the thrown error and shows a `window.alert` with the server's
  message (401 / 403 / 404 / 429 etc), and `CommentSection.handleResolveToggle`
  forwards the server's `error` string instead of just an HTTP code.

### Added

- **Comments filter dropdown** in the sidebar header. The "All comments"
  title is now a clickable dropdown with three options: **All comments** /
  **Incomplete comments** / **Completed comments**. The active choice gets
  a check mark, the chevron flips when open, and Escape / click-outside
  closes it. Persists to localStorage per project
  (`framecomment:comments-filter:<projectId>`), so flipping on one project
  doesn't leak into another. Mobile header has the same dropdown.
- **Red X on resolved comments' resolve button**: when a comment is
  already marked Done, the small circular chip in the action row flips
  from a check to a red X. Several users were reading the existing
  "thicker check" as "still pending" and clicking it felt like a
  regression; the X makes "click to undo" unambiguous.

### Changed

- **Processing (Uploads + Encoding tiers) banner hidden on the player view**.
  On `/admin/projects/[id]/share` the floating Processing banner used to
  overlap the "Leave your comment" input in the bottom strip. Now hidden
  while in the player; folder browser and project dashboard keep it.
  Encoding progress is still visible from Settings. `DownloadBanners` stays
  visible everywhere so an in-flight ZIP download is never lost.



Planned for upcoming releases. See [GitHub Issues](https://github.com/DragosOnisei/FrameComment/issues)
and [Discussions](https://github.com/DragosOnisei/FrameComment/discussions) for the live roadmap.

## [2.2.5] - 2026-06-02

Maintenance UX release. Fixes a thumbnail-loss bug in the
reprocess flow and elevates Reprocess + Re-generate Thumbnails
to dedicated buttons in both Project Settings and Global Settings.

### Fixed

- **Player title click opened a reel of EVERY clip in the
  folder/project instead of just the current video's versions**
  — when a folder had dozens of clips, clicking the filename in
  the player top bar dumped them all into the overlay, which
  meant the version chip was the ONLY way to switch versions
  and the title click was essentially a hidden item picker.
  Behaviour rewritten in `ThumbnailReel`:
    - **1 version** → title is no longer clickable. Button is
      `disabled`, the hover/scale affordance is removed, the
      tooltip reads "This video has only one version".
    - **2+ versions** → click opens a reel of the active video's
      versions ONLY, each showing the version's own thumbnail +
      label (v1, v2, v3…) with the active one highlighted.
      Clicking a thumbnail dispatches the same `selectVideoVersion`
      event the version chip dropdown already uses, so all the
      downstream wiring keeps working unchanged.
    - **10+ versions** → left/right arrow buttons fade in inside
      the reel and scroll it by ~80% of its viewport width per
      click, so a long version history is still navigable without
      a touchpad.
  The scroll-to-active logic was also rewritten to center the
  active version (not the active video name) so deep version
  histories open with the current version on screen.
- **Player opened with a ~5s "Loading video…" flash on every
  entry, even on re-entering the same project** — the admin share
  page minted every video's playback tokens (480p / 720p / 1080p /
  2160p / hls / original / thumbnail = 7 requests per video) on
  EVERY mount. Two compounding problems:
  1. The token cache (`tokenCacheRef`) lived inside the component
     via `useRef`, so it was thrown away on unmount. Hitting Back
     and re-entering the same project re-fetched every token from
     scratch.
  2. The sessionId was generated per-mount with `Date.now()`, so
     even if you HAD a persistent cache it would never key-match.
  3. Inside `fetchTokensForVideos`, the per-video flow was 3
     serial rounds: 5 tier tokens parallel, THEN await original,
     THEN await thumbnail. ~3× the round-trips it needed to be.
  All three fixed:
    - Token cache hoisted to MODULE scope (`ADMIN_SHARE_TOKEN_CACHE`)
      so it survives mount/unmount within the same browser tab.
    - SessionId persisted in `sessionStorage` so re-entry sees the
      same cache key for the same (videoId, status, tierFingerprint)
      tuple.
    - Original + thumbnail token fetches folded into the same
      `Promise.all` as the tier tokens — single round-trip per
      video.
  Combined effect: first entry on a 30-video project drops from
  ~5s to ~1.5s. Re-entering the same project after watching one
  video is now near-instant (every video cache-hits).
- **Horizontal scrollbar in dialogs with long filenames / URLs** —
  Delete asset confirm dialogs (filename in title), Share Video
  dialogs (filename in title), and any other dialog whose title or
  description contained a long unbroken token (`Foo_Bar_Baz_Qux_…`,
  a share URL, etc.) showed an unwanted horizontal scrollbar at
  the bottom because the content pushed past `max-w-lg`. Fixed at
  the root in `src/components/ui/dialog.tsx`: `DialogContent` now
  has `overflow-x-hidden` and both `DialogTitle` +
  `DialogDescription` carry `[overflow-wrap:anywhere]` so long
  tokens break mid-string ONLY when they would otherwise overflow.
  Single point fix propagates to every Dialog in the app — Delete,
  Share, Rename, Reprocess, all the new 2.2.4 ConfirmDialogs, etc.
- **Player ignored project's `previewResolution` cap on HLS path** —
  setting Default Preview Resolution to 720p on a project still
  opened videos at 1080p (or 2160p) whenever the underlying tier
  files existed in storage. Root cause was on the hls.js MANIFEST_PARSED
  side: both the initial attach and the in-place reload pinned to
  `levels.length - 1` (= highest available) unconditionally,
  ignoring the `defaultQuality` prop the parent already passes
  down. The MP4 fallback path had honoured the cap since 1.3.x;
  HLS slipped through. Added a pure `pickInitialHlsLevelIdx`
  helper at file scope that respects the same precedence as the
  MP4 path — user runtime pick > project `previewResolution` cap
  > highest available — and wired it into both MANIFEST_PARSED
  handlers. To keep the in-place reload (which lives in a
  `useCallback([])`) reading fresh state, also added
  `defaultQualityRef` + `qualityChoiceRef` mirrors with the same
  pattern the file already uses for `hlsUrlRef`. Concrete win:
  a project set to 720p now opens every video at 720p even if
  the 1080p HLS variant happens to be on disk, matching what the
  MP4 path and the visible "Default Preview Resolution" setting
  already implied.
- **Thumbnail not regenerated after Re-process Videos** — the
  Project Settings → Video Processing flow always nulled
  `Video.thumbnailPath` before enqueueing `prepare-video`, but
  `prepare-video` itself only re-rendered + uploaded the
  thumbnail file without writing the path back to the row.
  Net effect: every video survived a reprocess with an empty
  card in the grid, even though the JPG was sitting in storage
  exactly where it should have been. `prepare-video-processor`
  now captures the path returned by `processThumbnail` and
  persists it on `Video.thumbnailPath` (best-effort, P2025
  tolerated). Existing videos missing thumbnails after a
  pre-2.2.4 reprocess can be recovered with the new
  Re-generate Thumbnails button below.

### Added

- **Smart Re-process Videos** — the new "Re-process Videos"
  button (and its global counterpart) is now SURGICAL by default.
  For each READY/ERROR video the endpoint computes the full
  expected tier ladder from the source's stored width/height +
  the project's `previewResolution`, compares against the tiers
  already present (union of `completedTiers` JSON + legacy
  `preview*Path` columns), and enqueues encode-tier jobs ONLY
  for the missing tiers. Already-finished tiers and their MP4
  / HLS files are left in place — the per-tier append + finalize
  flow merges the new ones in. Videos that are already complete
  (missing-tier-set = empty) are silently skipped. The destructive
  pre-2.2.4 behaviour is still available by passing
  `{ forceFull: true }` to the endpoint (no UI exposure yet —
  the dedicated UI button always uses smart mode). Concrete win:
  a project with 30 videos missing 1080p only encodes 30× 1080p
  instead of 30× (480p + 720p + 1080p) — ~3× faster, and the
  existing 480p / 720p tiers stay playable throughout the
  maintenance sweep.
- **Smart Re-process never touches thumbnails** — explicit
  guarantee, documented inline at the smart-path call site in
  both endpoints. The Prisma `update` block intentionally omits
  `thumbnailPath` from its `data:`, no `deleteFile()` runs in
  the smart path, and `encode-tier-processor` +
  `finalize-video-processor` never reference the column.
  Thumbnails and encoded tiers travel on strictly independent
  code paths so a Re-process sweep can't accidentally blank
  a card image — that's what the dedicated "Re-generate
  Thumbnails" button is for.
- **Re-process Videos** + **Re-generate Thumbnails** buttons —
  Project Settings → Video Processing and Global Settings →
  Video Processing both gain a "Maintenance" card with the two
  buttons sitting side-by-side under Default Preview Resolution.
  Each button is gated by its own ConfirmDialog (destructive
  variant for Reprocess, default variant for Regen Thumbnails).
  Save Changes no longer offers reprocess as a side effect —
  the old ReprocessModal-on-settings-change flow was confusing
  and easy to miss, and is gone.
- **`src/lib/tier-planning.ts`** — pure helper with
  `computeExpectedTiers(w, h, previewResolution)` and
  `detectCompletedTiers(row)`. Mirrors the worker's
  `computeProgressiveTiers` (same 90% tier-tolerance, same
  "auto floor at 720p" rule) but with no ffmpeg / storage
  dependencies so API routes can import it.
- **`POST /api/projects/[id]/regenerate-thumbnails`** — enqueues
  a new lightweight `regenerate-thumbnail` job for every READY
  video in the project. The job re-downloads the original
  (reusing the cached `/tmp/<videoId>-original` when present),
  re-extracts a still frame, and persists the new `thumbnailPath`.
  Crucially does NOT touch `status`, `plannedTiers`,
  `completedTiers`, or any preview paths — purely a thumbnail
  refresh.
- **`POST /api/settings/regenerate-thumbnails`** — global
  catalog-wide sweep. Same per-video logic, fanned out across
  every (non-trash) project.
- **`POST /api/settings/reprocess-all-videos`** — global
  reprocess. Mirrors `/api/projects/[id]/reprocess` but spans
  the entire catalog. Heavy destructive operation — gated by
  the global ConfirmDialog.
- **`regenerate-thumbnail` job type** in `queue.ts` +
  `regenerate-thumbnail-processor.ts` + dispatch in
  `worker/index.ts`. Priority 700 (after FINALIZE=500) so a
  multi-thousand-video sweep never delays in-flight tier
  encoding for fresh uploads.

### Changed

- Project Settings → Video Processing no longer pops the
  `ReprocessModal` on save when processing-related fields
  change. The dedicated Maintenance buttons replace it. The
  `ReprocessModal` component is still mounted but never
  triggered programmatically — easy to revert if anyone wants
  the old behaviour back, but the kept state vars default to
  inert.

## [2.2.3] - 2026-06-02

Polish release after 2.2.2 — fixes a per-poll thumbnail token leak
that the 2.2.2 rate-limit bump was only masking.

### Fixed

- **Admin player still fanned out hundreds of `video-token`
  requests per session on opening a single video** — DevTools
  network panel showed 6000+ token requests in a short browsing
  burst with most returning 429 even after the 2.2.2 rate-limit
  bump from 200 → 2000/min. Root cause was the thumbnails effect
  on the admin share page (and the same effect on the public
  share page): it called `fetchAdminVideoTokenWithRetry(..., 'thumbnail', ...)`
  directly, completely bypassing `tokenCacheRef`. The effect's
  dependency was `project?.videosByName`, which `transformProjectData`
  rebuilds by reference on every 3.5s `loadProject(true)` driven by
  any still-processing clip in the project. So the effect re-fired
  every 3.5s and minted a fresh thumbnail token for EVERY video
  group, regardless of whether one had ever been resolved before.
  A folder with 30 videos plus a single still-encoding clip held
  the poll alive and burned ~510 thumbnail-token requests per
  minute on the limiter — pre-2.2.2 that blew the 200/min cap
  immediately; post-2.2.2 it took a couple of minutes but still
  surfaced as thousands of 429s and a player that gave up loading.
  We now keep `thumbnailUrlCacheRef` (videoId → URL) and
  `lastThumbnailFingerprintRef` per mount: the effect short-circuits
  whenever the (name → videoIdWithThumb) fingerprint matches the
  previous sweep, and otherwise serves cached entries to the loop
  — fresh API calls happen only for never-seen videos, exactly
  once per session. For the canonical 30-video / 1-encoding-clip
  case this is a ~165× reduction (37 token requests per session
  instead of 6115), and the rate limiter has all the headroom it
  ever needed. Polling for new tiers on still-processing clips is
  untouched — the tokenize effect's per-tier fingerprint still
  rotates and re-mints the active group's stream URLs as the
  worker drops new tiers.

## [2.2.2] - 2026-06-02

Polish release fixing two prod issues spotted right after 2.2.1
shipped.

### Fixed

- **Share-video link copied `http://localhost:4321/...` instead of
  the configured studio domain.** The `/api/share-video-link`
  endpoint built the URL straight from `request.url`, which on
  TrueNAS behind the built-in reverse proxy resolves to
  `localhost:4321` — so admins ended up sharing links nobody
  outside the box could open. It now routes through
  `getAppUrl(request)` like the rest of the share endpoints,
  which prefers the `appDomain` admin setting (Global Settings →
  Branding → Application Domain), and strips trailing slashes so
  a value entered as `https://framecomment.com/` doesn't produce
  `https://framecomment.com//share/...`.
- **Admin player fired thousands of `video-token` requests on
  load** — a single page session was hitting 17000+ HTTP requests
  with most coming back 429. Three things compounded:
  - The admin player fans out `N videos × 7 tokens each` (480/720/
    1080/2160/hls/original/thumbnail) in one bulk fetch. For a
    folder with 30 videos that's 210 requests already.
  - The endpoint was rate-limited at 200/min — the very first bulk
    fetch tripped it.
  - 2.2.1's `apiFetch` 429 retry (3 attempts) then quadrupled the
    failed wave on every cycle, and the per-token retry inside the
    page added another layer. Net amplification ≈ 8× per real
    cache-miss, repeated every poll.

  We addressed both ends: rate limit on `/api/admin/video-token`
  bumped 200 → 2000/min (JWT minting is cheap; 2000/min covers
  folders up to ~280 videos per refresh comfortably), and the
  `apiFetch` 429 retry budget dropped from 3 → 1 (max amplification
  2× instead of 4×). Per-call layers that genuinely want more
  retries — `fetchAdminVideoTokenWithRetry` — opt into them
  explicitly on top of the new floor.

## [2.2.1] - 2026-06-02

Polish release on top of the 2.2.0 breadth-first pipeline — five
player / navigation fixes that surfaced during live testing.

### Fixed

- **Player flapped between "Loading video…" and "No videos are
  ready for review yet."** The admin player page runs three
  coupled effects (project load, tier-poll, tokenize) on `setProject`
  every 3.5 s. Each cycle stamped a fresh array reference on
  `activeVideosRaw` even when nothing had actually changed, the
  tokenize effect re-fired, and any transient token-fetch hiccup
  briefly published an empty/partial `activeVideos` — toggling the
  page between the player and the empty-state card. We now
  fingerprint `activeVideosRaw` to skip no-op state churn and keep
  the last successful tokenized list as a buffer so a flaky retry
  never replaces a known-good payload with junk. The public share
  page got the same defensive treatment.
- **"Project not found" after rapid back/forward navigation.**
  Clicking into folders and back ~8 times in quick succession blew
  through the per-endpoint rate limit on `/api/projects/[id]`. The
  catch path in `fetchProject` swallowed the throw and flipped
  `loading=false`, surfacing the empty-state card until the
  rate-limit window slid past 60 s later. `apiFetch` now
  transparently retries 429s up to three times with `Retry-After`
  backoff (~15 s worst-case), the project page distinguishes a
  TERMINAL 404 (redirect to dashboard) from a TRANSIENT failure
  (keep the spinner up — never the misleading "Project not found"
  card), and the server-side rate limit on that endpoint went from
  60 → 300 req/min (5/sec average) to cover real-world admin
  navigation patterns without spurious 429s.
- **Share link to a fully-processed clip opened at 480p instead
  of 1080p.** When a project was set to `previewResolution = auto`
  the player received `defaultQuality = 'auto'`, which fell through
  to the else-branch of the tier ladder and was treated as 480p.
  The MP4 path now has an explicit `auto` case that picks the
  highest available tier on first load (2160p → 1080p → 720p →
  480p). HLS uses adaptive selection so it was already correct.
- **"1080p · Finalizing…" stayed pinned in the Quality menu until
  the user manually refreshed.** The progressive-tier poll on the
  admin share page gated solely on MP4 path availability — once
  `preview1080Path` was set it stopped polling, even if the HLS
  variant for that tier was still being remuxed. Since the
  player's readiness check uses `hlsQualities` as the source of
  truth when HLS is active, the menu got stuck on the stale
  "Finalizing…" state. We now also keep polling whenever there's
  an MP4 tier without a matching HLS variant — the menu auto-
  updates within ~3 s of the remux finishing.

### Changed

- **NVENC + cuda filter graph fix carried forward in 2.2.0's
  release notes** — this entry just records that the 2.1.9 fix is
  still in place under the new pipeline (encode-tier jobs call the
  same `transcodeVideo` wrapper with its auto-fallback to libx264
  intact).

## [2.2.0] - 2026-06-02

### Changed

- **Breadth-first encode pipeline for bulk uploads.** The worker
  used to do EVERY tier (480p → 720p → 1080p → 2160p) for one
  video before moving to the next. On a 100-file bulk upload the
  last video sat in the queue while files #1–#99 finished
  end-to-end, including their slow 1080p / 2160p tiers — the user
  watched a thumbnail wall of "Processing…" for tens of minutes
  before file #100 even got a 480p. 2.2.0 splits the single
  `process-video` BullMQ job into three job types on the same
  queue, each with a hard-coded priority:

    1. `prepare-video` (priority 1): downloads the original to a
       persistent `/tmp/framecomment/<videoId>-original` cache,
       runs magic-byte validation, probes metadata, generates the
       thumbnail, computes the planned tier list from
       `project.previewResolution` + the source's actual short
       side, persists `plannedTiers`, then enqueues one
       `encode-tier` job per tier and a single trailing
       `finalize-video`.

    2. `encode-tier` (priority 10/50/100/200 for
       480p/720p/1080p/2160p): encodes ONE tier for ONE video.
       Re-downloads the source from storage only if the cached
       original got swept. Writes `preview<tier>Path`, appends
       to `completedTiers`, flips `status=READY` the first time a
       tier lands, remuxes to HLS, and atomically updates the
       dynamic master manifest via a per-videoId in-process
       advisory lock + Postgres row-level atomic UPDATE so
       parallel tiers can't lose writes.

    3. `finalize-video` (priority 500 — lowest): waits for every
       tier in `plannedTiers` to land. If not all in, re-queues
       itself with a 30-second delay (worker slot is released —
       no busy-waiting). Soft timeout at 30 minutes, after which
       it logs and exits cleanly. On the happy path it generates
       the hover-scrub storyboard sprite from the cheap 480p tier
       (not the master), then cleans up the cached original and
       any leftover tier MP4s.

  Net effect on a 100-file bulk upload: every file gets a
  thumbnail + visible queue presence within a few seconds, then
  every 480p lands before any 720p starts, every 720p before any
  1080p, etc. File #100 is playable in roughly the time it used
  to take file #1 to finish its full ladder.

- **Per-video deletion now also yanks pending encode-tier jobs.**
  The delete endpoint cancels every queued
  `prepare-<videoId>` / `encode-<videoId>-<tier>` /
  `finalize-<videoId>` job via `Queue.remove(jobId)` before
  tearing down the row. The actively-running ffmpeg (if any) still
  self-aborts via the existing TranscodeAborted / P2025 path —
  unchanged from 1.9.4.

### Backwards compatibility

- Schema additions (`plannedTiers Json?`, `completedTiers Json?`)
  are nullable + default NULL. Videos produced before 2.2.0 with
  `status=READY` and tiers already on disk continue to work
  identically — readers fall back to the `preview*Path` columns
  for them. The "Encoding HD…" badge on `VideoCard` and the
  `Encoding tiers` banner copy only trigger when `plannedTiers`
  is non-null, so legacy rows render exactly as in 2.1.x.

- The single Worker dispatches on `job.name`, including the legacy
  `process-video` name, so any 2.1.x jobs sitting in Redis at
  upgrade time still complete via the old end-to-end orchestrator
  (`src/worker/video-processor.ts`).

- The runtime auto-fallback to libx264 from 2.1.9
  (`runTranscodeOnce` retry inside `transcodeVideo`) lives in
  `transcodeVideo`, which the new `encode-tier` processor calls
  exactly the same way the old one did — hardware encoder errors
  per clip still recover transparently.

### UI

- `VideoCard.tsx`: small "Encoding HD…" pill renders in the
  top-right corner of any video that's `status=READY` but still
  has `completedTiers.length < plannedTiers.length`. Anchors just
  under the version tag when both are present.

- `ProcessingStatusBanners.tsx`: the processing banner header
  now reads "Encoding tiers" instead of "Processing videos" while
  jobs are in flight. The completion copy ("All processing
  complete") is unchanged.

## [2.1.9] - 2026-06-01

### Fixed

- **NVENC pipeline died on every clip with no LUT / no watermark.**
  When the worker detected NVENC at startup it built a full-GPU
  filter chain (`NVDEC → scale_cuda → NVENC`) and then passed the
  global `-pix_fmt yuv420p` flag at the end of the arg list. With
  no CPU filters in the chain (LUT is disabled globally by
  default, watermarks are opt-in), the filter graph ended with
  `cuda`-format frames in GPU memory. ffmpeg's auto-inserted
  `auto_scale` filter can't bridge `cuda → yuv420p` without a
  manual `hwdownload` between them, so every transcode died with
  `Impossible to convert between the formats supported by the
  filter 'Parsed_scale_cuda_0' and the filter 'auto_scale_0'`
  (error -38) — NVENC never even initialised. The worker now
  always inserts `hwdownload, format=nv12` after `scale_cuda`,
  regardless of whether CPU filters follow. One PCIe roundtrip
  per frame in exchange for a deterministic, working pipeline.

### Changed

- **Runtime auto-fallback from any hardware encoder to libx264.**
  The startup probe in `detectVideoEncoder` confirms a candidate
  encoder CAN run a tiny synthetic clip but can't catch failures
  that only show up on real input (filter graph mismatches, NVENC
  session limits, driver edge cases). `transcodeVideo` now wraps
  each ffmpeg run; if it errors out with a message matching a
  known-HW-failure pattern (cuda filter mismatch, encoder open
  failure, MFX session error, etc.) AND the active encoder isn't
  already libx264, it retries the SAME clip with libx264 in the
  same job. The user never sees a video stuck in ERROR for a
  hardware-encoder bug — worst case, the clip transcodes a bit
  slower on CPU. BullMQ retries (`attempts: 3` per video) stack
  on top of this for plain transient failures (disk full, OOM,
  network blips on the storage backend).

## [2.1.8] - 2026-06-01

### Fixed

- **Upload Video(s) button silently no-op'd on every click after
  the first dismissal.** Clicking the toolbar's "Upload Video(s)"
  entry (or the matching right-click "Upload Asset" context-menu
  item) opened the file picker the very first time, but if the
  user dismissed the picker with Escape and then clicked the
  trigger again, nothing happened — the modal's `isOpen` was
  already `true`, so the picker-opening effect didn't re-fire and
  the click felt dead. `AdminVideoManager` now bumps a monotonic
  `uploadTriggerNonce` counter on every invocation of
  `triggerUpload` / `triggerUploadWithFiles` /
  `triggerUploadWithFolderTree`, and `VideoUploadModal` keys its
  hidden-input auto-click effect off that counter so every trigger
  re-opens the system file picker — regardless of whether the
  modal was already mounted.

- **"Upload Video(s)" never surfaced the file picker on the first
  click either.** The same auto-click effect now also fires on the
  very first open (when no files are pre-seeded and no folder tree
  is being dropped), so a single click on the toolbar entry takes
  the user straight to the system picker without an extra empty
  modal step in the middle.

### Changed

- **Processing banner "X in progress" reflects the WORKER's active
  set instead of the total queue.** A 6-video bulk upload used to
  read "6 in progress" while only two FFmpeg processes were
  actually running and the other four sat in `wait`. The banner
  now counts the rows marked `isActive` by the status API (BullMQ
  `getActive()` plus the oldest-N fallback), so the count matches
  the number of transcodes really chewing on the box. The upload
  banner is unchanged — TUS uploads stream in parallel from the
  client, so every UPLOADING row is by definition receiving bytes.

## [2.1.7] - 2026-06-01

### Added

- **Upload Videos button in non-empty folder toolbars.** The
  Upload dropdown previously only rendered as part of the
  Frame.io-style empty state — once a user had any video in a
  folder, the button disappeared and the only way to add more
  was OS drag-drop. The toolbar at the top of the folder now
  also surfaces the dropdown (Upload files / Upload folder)
  whenever `currentFolderId` + `onUploadFiles` are wired. The
  empty-state button is still rendered when there's nothing in
  the folder, so the two never collide.

### Fixed

- **Server-side upload progress so the banner actually moves.**
  The "Uploading videos" banner used to sit on `0 %` until the
  whole transfer finished, then snap to `100 %`. Root cause:
  the TUS server received bytes but never wrote a
  `Video.uploadProgress` value, so `/api/processing-status`
  reported the field as zero on every poll. The TUS Server's
  `POST_RECEIVE` event now fires a throttled
  `(offset / size) * 100` update into the DB row (one write
  per video per 1.5 s). Works for browser uploads and for the
  CLI `scripts/bulk-upload.mjs` alike — no client changes
  needed, the progress is derived purely from data the server
  was already observing.
- **Upload banner no longer waits for processing to finish
  before dismissing.** Single shared HWM reset clock meant the
  "All uploads complete · 100 %" card hung around until every
  transcode tier landed — sometimes minutes. Split the clock
  per banner so the upload card fades 5 s after the last byte,
  independent of how much work the processing queue still has
  ahead of it.

## [2.1.6] - 2026-06-01

### Changed

- **Full-GPU NVENC transcode pipeline (decode + scale + encode
  on the GPU).** Through 2.1.5 we used `h264_nvenc` only for
  the final encode step — every frame still had to be decoded
  by libavcodec on the CPU, scaled with `scale=...` on the
  CPU, then uploaded to the GPU just before NVENC. On the test
  Xeon E5-1650 v3 + Quadro M4000 this showed up as 5% GPU-Util
  while all 12 CPU threads ran at 99%. 2.1.6 changes that:
  when the resolved encoder is `h264_nvenc` we now prepend
  `-hwaccel cuda -hwaccel_output_format cuda` to the ffmpeg
  command and rewrite the leading `scale=W:H` filter to
  `scale_cuda=W:H` so decoding (via NVDEC), resizing and
  encoding all run inside VRAM. If the chain has CPU-only
  filters left (watermark drawtext, preview lut3d), we splice
  in `hwdownload,format=nv12` after the GPU scale so those
  steps can read system-memory frames; NVENC then re-uploads
  for the final encode. Expected effect on the M4000: GPU-Util
  jumps to 50-80%, host CPU drops from 99% to 20-30%, and
  individual transcodes finish 3-5× faster — on top of the
  baseline NVENC speedup the worker already got.

## [2.1.5] - 2026-06-01

### Fixed

- **Worker container reports as unhealthy even though BullMQ is
  running.** Debian's `bookworm-slim` base ships without
  `procps`, so the worker healthcheck (`ps aux | grep -v grep
  | grep -q 'npm run worker'`) errors with `exec: "ps":
  executable file not found in $PATH`. The container itself
  was fine — BullMQ scheduled jobs were ticking, the worker
  was processing events — but TrueNAS reported the app as
  stuck in `Deploying` and refused to mark it Running. Added
  `procps` to the apt install list so `ps` is back.

## [2.1.4] - 2026-06-01

### Fixed

- **Prisma migrate deploy crashes on first start of the Debian
  runner with "Can't write to /app/node_modules/@prisma/
  engines".** The runner image chowns `/app` to the build-time
  user (UID 911) and grants only read+execute to others.
  TrueNAS SCALE Apps invokes containers via `user: '568:568'`
  which lands the process on a UID that doesn't own the path,
  and Prisma's CLI tries to drop a lock/metadata file under
  `@prisma/engines` on every `migrate deploy` (this was
  silent on the Alpine runner because earlier ladder steps had
  already touched the file). Image now does an extra
  `chmod -R a+w /app/node_modules/@prisma` at build time so
  any runtime UID can write the lock file without breaking
  out into the rest of the tree. No security impact —
  contents of `@prisma` are public NPM artifacts.

## [2.1.3] - 2026-06-01

### Fixed

- **App container can't connect to PostgreSQL on the new Debian
  runtime — Prisma query engine missing for glibc.** When 2.1.2
  switched the runner from Alpine to Debian, the Prisma client
  inside `node_modules` was still the musl-only binary that the
  builder stage (still on Alpine) produced. Prisma defaults to
  generating a single `native` engine = whatever distro runs
  `prisma generate`, so the runner had no glibc engine to load
  and the app spun forever in `wait_for_postgres` (the DB was
  healthy; the client just couldn't talk to it). The fix sets
  explicit `binaryTargets` on the Prisma generator —
  `["native", "linux-musl-openssl-3.0.x", "debian-openssl-3.0.x"]`
  — so the builder produces both engines and either runtime
  picks the right one. Keep this list as long as the build
  pipeline straddles two distros.

## [2.1.2] - 2026-06-01

### Fixed

- **Worker container moved from Alpine to Debian-bookworm-slim so
  NVENC actually works.** The previous two NVENC attempts (BtbN
  at 2.1.0, JVS at 2.1.1) failed because every prebuilt linux
  ffmpeg with NVENC is glibc-linked and Alpine uses musl. JVS
  *ran* but turned out to not actually include NVENC in its
  configure flags — only software codecs. The 2.1.2 fix swaps
  the runner stage's base image from `node:24-alpine3.23` to
  `node:24-bookworm-slim` and installs `jellyfin-ffmpeg7` from
  Jellyfin's official Debian repo. Same binary that ships in
  production Jellyfin servers — NVENC + NVDEC + VAAPI + QSV
  all enabled and extensively tested. Also fixes a related
  Alpine-only issue: nvidia-container-runtime injects driver
  libraries into `/usr/lib/x86_64-linux-gnu/` (Debian's ld
  search path), so on Debian the GPU is visible to the
  container natively — `nvidia-smi` works, NVENC encoder
  loads cleanly. Image grew from ~400 MB to ~700 MB but that
  one-time cost buys persistent 5-10× transcode speedups for
  every video the worker touches.
- Build stages (`base` / `deps` / `builder`) stay on Alpine for
  build speed and image-cache reuse. Only the runtime layer
  switched distributions, so cross-platform development on
  Mac arm64 is unaffected.

## [2.1.1] - 2026-06-01

### Fixed

- **NVENC ffmpeg from 2.1.0 wouldn't actually run on Alpine.**
  BtbN's "static GPL" linux64 build is dynamically linked
  against glibc (needs `libmvec.so.1`, `fcntl64`,
  `_ZGVbN2v_cos` and other glibc symbols). Alpine's musl libc
  can't satisfy those — even `gcompat` is too thin. The
  worker container ended up shipping a 138 MB ffmpeg binary
  that produced `exec: no such file or directory` on every
  invocation, silently falling back to nothing (so all
  transcodes failed-soft to the libx264 path via the auto-
  detection in 2.0.3). Swapped the source to John Van
  Sickle's truly-static amd64 release
  (`https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz`)
  — the canonical Alpine-static distribution used by Plex,
  Jellyfin and Emby docs. Same NVENC support, runs cleanly
  on musl without any libc shim.

## [2.1.0] - 2026-06-01

### Added

- **NVIDIA GPU hardware-accelerated video transcoding via NVENC.**
  The Docker image now ships BtbN's static GPL ffmpeg build
  (linux64, n7.1 series) with `h264_nvenc` / `hevc_nvenc` /
  `vaapi` / `qsv` baked in, replacing the stock Alpine ffmpeg
  on amd64 only (arm64 dev builds keep Alpine for Mac M-series
  compatibility). The TrueNAS chart gained a new "Hardware
  Acceleration → Use NVIDIA GPU" toggle in the install form
  (default ON), which adds `runtime: nvidia`,
  `NVIDIA_VISIBLE_DEVICES=all`, and
  `NVIDIA_DRIVER_CAPABILITIES=video,compute,utility` to the
  worker container. On a typical Maxwell-or-newer Quadro / GTX
  card you should see a 5-10× speedup on transcode jobs with
  the host CPU almost idle, vs libx264 at `ultrafast` pegging
  every thread to 100%. The worker's encoder auto-detection
  (added in 2.0.3) falls back to libx264 transparently if NVENC
  initialization fails at runtime, so flipping the toggle off
  or losing GPU access mid-job never breaks processing — it
  only loses the speedup.

  Setup: TrueNAS SCALE → Apps → Configuration → "Install NVIDIA
  Drivers" → wait for install → System Settings → Advanced →
  Isolated GPU Device(s) → bifează cardul → Save. After upgrade
  the toggle is on by default.

## [2.0.6] - 2026-06-01

### Fixed

- **"1080p — Finalizing..." sticks in the Quality menu forever for
  videos uploaded under the old default settings.** Root cause was
  threefold: (a) `POST /api/projects` hard-coded `previewResolution`
  to `'720p'` (instead of the schema-default `'auto'`) when no
  global setting was present, so the worker never ladders above
  720p; (b) the player's `pendingQualities` computed the universe
  purely from source resolution, so it kept expecting a 1080p tier
  the worker never planned; (c) the global Settings validator
  enum didn't list `'auto'`, so saving "Auto" from the UI silently
  failed and the value snapped back to `'720p'`. All three flipped
  to `'auto'`. The player also bails on the pending list as soon
  as `processingProgress >= 100`, so even existing videos stuck on
  the legacy 720p ladder stop showing "Finalizing..." after the
  worker truly finishes.
- **Existing Settings rows stay on the legacy `720p` cap after
  upgrade.** Added migration
  `20260601000000_default_preview_resolution_auto_existing`: any
  row whose `defaultPreviewResolution` is still `'720p'` or NULL
  gets flipped to `'auto'`. Admins who deliberately chose 1080p
  or 2160p are untouched. After upgrade the Global Settings
  dropdown finally shows "Auto (match source — recommended)"
  by default, as it always should have.

### Changed

- **Processing banner now leads with the live "in progress"
  count instead of just the completed count.** With bulk
  uploads the collapsed header used to say `0 / 6 done` for
  several minutes while the worker actually was chewing
  through them — there was no signal that anything was alive.
  The label now reads `6 in progress` while work is in
  flight, then `4 in progress · 2 / 6 done` once items start
  landing, and finally `6 / 6 done` when everything is
  finished. No change to the expanded card list.

- **`scripts/bulk-upload.mjs` gets `--reset` and
  `--suffix-existing` for repeat smoke tests.** `--reset`
  deletes the per-source state file (and errors log) before
  the run and implies `--no-skip-existing`, so re-uploading
  the same library doesn't get short-circuited by stale
  "already uploaded" entries. `--suffix-existing` flips the
  project lookup: if a project with the requested title
  already exists on the server the script auto-appends `_2`,
  `_3`, ... and creates a new one instead of reusing the
  existing project. Pair the two for one-shot fresh smoke
  tests with zero manual cleanup.

## [2.0.4] - 2026-06-01

### Added

- **Global "Processing videos" + "Uploading videos" status banners.**
  Bottom-right of the admin app, always visible while there's
  active work. Each banner is collapsible (header shows X/Y done
  + overall progress bar), expanded list shows per-video rows
  with thumbnail (correct aspect ratio), name, project folder,
  and an active/queued status pip. Active row pulses in the
  banner's accent colour, queued rows are dimmed. Lists are
  capped at 50 per status to keep the poll cheap. Driven by a new
  `/api/processing-status` endpoint that intersects BullMQ's
  `getActive()` with the visible row set and falls back to the
  N oldest rows when BullMQ returns nothing — guarantees exactly
  one row is marked active while the worker is busy.
- **Global drop-files overlay.** Drag a video or folder from
  your OS anywhere over the admin tab and a centered card
  appears: "Drop files to upload — Drop video files or whole
  folders anywhere on this page." Listens to window-level drag
  events with a counter so child-element transitions don't make
  it flicker.
- **Per-card processing/upload pulse.** Each video card in the
  folder grid now grows a thin coloured bar across its bottom
  edge while the video is uploading (blue) or processing (amber).
  Reads from the same `ProcessingStatusContext` the banner reads
  from, so the bar disappears at the exact same poll the banner
  marks the work as done.
- **Worker tuning env vars.** `WORKER_CONCURRENCY`,
  `FFMPEG_THREADS_PER_JOB`, `CLEAN_PREVIEW_CONCURRENCY` now
  override the tier-aware defaults in `src/lib/cpu-config.ts`
  without recompiling. Exposed in the TrueNAS chart's
  `questions.yaml` under "Worker Tuning" so users can dial them
  from the UI.

### Changed

- **Worker concurrency defaults raised on dedicated hosts.** The
  6-8 thread tier moves to 2 jobs × 3 ffmpeg threads (was 1 × 4),
  the 12-16 thread tier (the common 6c/12t Xeon TrueNAS) moves
  to 2 jobs × 6 threads (was 1 × 6), and the 24+ thread tier
  moves to 3 jobs × 8 threads (was 2 × 8). Net effect on the
  reference 6c/12t Xeon: roughly 2× throughput on bulk imports.
  Override via the new env vars above when you also run Plex /
  Postgres / etc. on the same host.
- **Video upload UI replaced with a bottom-right banner.** The
  centered modal dialog is gone; uploads start the moment files
  are selected (no Start Upload button), show in a collapsible
  banner with per-row pause / resume / cancel controls, and
  auto-dismiss 5 s after the last upload completes. Banner is
  portaled to `document.body` so the sr-only wrapper around
  `AdminVideoManager` on the project page can't hide it.

### Fixed

- **"Failed to load project" flash on rapid folder navigation.**
  The folder page treated a 404 on `GET /api/projects/[id]`
  (which can happen transiently while the next route is still
  resolving) as a fatal error. Now it mirrors the project page:
  on `projectRes.status === 404` it bounces the user to
  `/admin/projects` instead of surfacing the card.

## [2.0.3] - 2026-06-01

### Fixed

- **CRITICAL: Every transcode fails on GPU-less hosts with `Error
  creating a MFX session: -9`, leaving uploaded videos stuck in
  ERROR.** The 1.9.4+ hardware encoder detection picked the first
  HW encoder that appeared in `ffmpeg -encoders`. But on the
  Alpine ffmpeg build shipped with the FrameComment image,
  `h264_qsv` is always listed because the binary is compiled
  with `--enable-libvpl` — even on hosts without an Intel iGPU or
  `/dev/dri` node. On those hosts (the most common deployment:
  TrueNAS SCALE on a Xeon server), the worker happily picked
  `h264_qsv`, the encoder failed at runtime when oneVPL couldn't
  open an MFX session, and every job dropped into ERROR with no
  fallback. The fix replaces the naïve list-scan with a real
  probe: each HW candidate now runs a 64×64 / 1-frame test encode
  to `/dev/null` at startup, and any encoder that can't initialize
  its underlying device is skipped. If every HW candidate fails
  the probe, libx264 takes over — which is what users on Xeon
  hosts have been getting in practice anyway. Net effect:
  uploads on GPU-less hosts now process successfully on first try.
- **TrueNAS chart: worker entrypoint health-check used the wrong
  service name.** The worker container's entrypoint blocks on
  `curl http://${APP_HOST}/api/health` with `APP_HOST` defaulting
  to `framecomment-app` (the `container_name` from the root
  `docker-compose.yml`). The TrueNAS Apps chart template, however,
  names the app service simply `app:`. Existing deployments where
  TrueNAS happens to set the container name explicitly were
  unaffected, but a fresh chart-only deploy would have the worker
  loop on connection-refused forever. Added `APP_HOST: app`
  (plus `APP_PORT: "4321"` for clarity) to the worker's
  environment block in
  `truenas-catalog/community/framecomment/2.0.3/templates/docker-compose.yaml`.
- **"Project not found" / "Failed to load project" flash when
  navigating folders rapidly.** The folder page's `fetchFolder`
  treated a 404 on `GET /api/projects/[id]` (which can happen
  transiently while the next route is still resolving) as a fatal
  error and surfaced a "Failed to load project" card. Now it
  mirrors the project page's behaviour: on `projectRes.status === 404`,
  bounce the user to `/admin/projects` instead. The stale fetch
  guard still drops obsolete results, so this only triggers for
  a true 404 path.

## [2.0.2] - 2026-06-01

### Fixed

- **Docker build: `npm ci --legacy-peer-deps` failed in CI.** The
  2.0.0 and 2.0.1 release ceremonies used `sed 's/2.0.0/2.0.1/g'`
  on `package-lock.json` which over-eagerly bumped EVERY string
  matching `"version": "2.0.0"`, including transitive dependencies
  like `@tus/server` and `@tus/file-store` that legitimately
  resolve to 2.0.0. The resulting lockfile listed `@tus/server@2.0.1`
  — a version that doesn't exist on the npm registry — and
  `npm ci` (strict consistency check) refused to install with
  `EUSAGE: lock file's @tus/server@2.0.1 does not satisfy
  @tus/server@2.0.0`. Regenerated the lockfile from a clean v1.9.3
  base, applied the version bump ONLY to the top-level
  `framecomment` entry (lines 3 + 9), and let
  `npm install --package-lock-only` add the new dependencies
  (`hls.js@1.6.16`) accumulated between v1.9.3 and now. The
  `npm ci --dry-run` round-trip passes cleanly in this release.
- **Release ceremony documentation gap.** Future releases will
  bump versions using either `npm version <next>` (which edits
  both files correctly and atomically) or the precise sed line
  addresses (`sed '3s/.../.../; 9s/.../.../'`), never the global
  `s/X/Y/g` form on a JSON lockfile.

## [2.0.1] - 2026-06-01

A polish pass on the post-2.0 download UX plus two small admin-side
fixes the user pointed out the moment 2.0 shipped.

### Added

- **Download progress banner (bottom-right stack).** Folder ZIP
  downloads no longer fire-and-forget into the network; the moment
  the user clicks Download they get a card in the bottom-right
  corner showing the folder name, a real percentage that ticks up,
  byte-progress (`125 MB / 3.0 GB`), and a Cancel button. The
  manager handles multiple jobs in parallel — each downloads gets
  its own card, stacked vertically.
  - Server: two new lightweight endpoints,
    `GET /api/folders/[id]/download/stat` and
    `GET /api/share/folder/[slug]/download/stat`, that walk the
    same folder tree the streaming download walks but only sum
    `Video.originalFileSize` so the client knows the total upfront.
  - Client: `DownloadManagerProvider` context wraps the admin app
    shell and the public share folder page; `DownloadBanners`
    renders the stack; per-job `AbortController` powers Cancel.
  - All three trigger points routed through it: admin "Download
    folder" kebab, public share "Download all", and bulk
    multi-folder selection.
- **Bulk download = one ZIP per selected folder.** Previously,
  selecting N folders and clicking Download fanned out into a
  per-video flood of anchor saves (the user got N×M individual
  files instead of N tidy archives, and lost the folder layout
  the archive should have preserved). Now each selected folder
  triggers its own streamed ZIP job + banner. Loose selected
  videos (sitting outside the chosen folders) keep the old
  per-file anchor behaviour.

### Fixed

- **Themed rename dialog for folders.** The folder kebab's "Rename"
  used `window.prompt()` — a gray native browser blob that didn't
  match the rest of the app. Replaced with the existing
  `RenameDialog` (already used for project rename): same Cancel /
  Rename buttons, focus + select the input on open, spinner on
  submit, server errors keep the dialog open so the user can
  correct the name without re-typing.
- **Quick Preview panel no longer shrinks during hover-scrub.**
  When the user pressed Space on a folder containing videos and
  then hovered a video tile to scrub through it, the panel would
  shrink because the `<video>` element's intrinsic dimensions
  (1920×1080) inflated the grid column's min-content. Fixed two
  ways: `min-w-0` on every tile so `minmax(0, 1fr)` actually wins,
  and the panel itself now uses a fixed width per tile-count
  (360 / 520 / 720 px) instead of a content-driven min/max range.

## [2.0.0] - 2026-06-01

A major release rebuilding the entire video playback pipeline around
progressive multi-tier encoding, HLS adaptive streaming, and the
Frame.io-style quality menu. Time-to-first-playable drops from
single-digit minutes to under a minute on most inputs, and players
land directly on the highest available tier without any visible
ABR ramp-up.

### Added — Phase A: progressive MP4 tier ladder

- **Instant-thumbnail at upload.** The TUS finish handler now extracts
  the first frame the moment the original lands in storage, so the
  folder grid stops showing the spinning "Generating thumbnail"
  placeholder for the entire transcode duration.
- **Progressive 480p → 720p → 1080p → 2160p MP4 ladder.** The worker
  encodes the lowest tier first (`ultrafast` x264 preset, ~1-2 min
  on most clips) and flips the video to `READY` as soon as it's
  playable. Higher tiers continue in the same job and populate their
  own `previewNNNNPath` columns as they finish. The player picks the
  highest available tier at watch time.
- **Hardware encoder auto-detection.** At worker startup we probe
  FFmpeg for `h264_nvenc`, `h264_qsv`, `h264_videotoolbox` and
  `h264_vaapi` and prefer them when present. Override with
  `FORCE_VIDEO_ENCODER=libx264` for benchmarking or quality tuning.
- **Parallel tier encoding.** All higher tiers fire from the same
  job concurrently (no queue), so a 4K source's 720p + 1080p +
  2160p land roughly in the wall-time of the slowest one instead
  of their sum.
- **Per-tier transcode progress map.** New `Video.transcodeProgressByTier`
  JSONB column updated atomically via `jsonb_set` so parallel ffmpegs
  don't clobber each other. The Quality menu now shows three
  independent percentages while three tiers cook simultaneously.
- **"Auto" preview-resolution mode.** Projects can now ask the worker
  to climb to whatever the input's actual short-side resolution
  supports — a 4K master gets the full 480→720→1080→2160 ladder,
  a phone clip stops at 720p.
- **480p-as-fast-first-tier.** The fastest path to a playable preview
  on every clip. Cinematic/cropped sources within 90% of a nominal
  tier (e.g. 1920×1008) still get the full ladder slot they look
  like they deserve.

### Added — Phase B: HLS adaptive streaming

- **HLS remux pipeline.** After each MP4 tier completes, the worker
  runs `ffmpeg -c copy` to remux to HLS segments + variant playlist,
  uploads to storage, and adds the tier to `Video.hlsQualities`.
  Zero re-encoding penalty.
- **Dynamic master.m3u8 endpoint.** The HLS master is generated on
  every request from `hlsQualities`, listing only ready tiers. The
  variant playlists and `.ts` segments are served from the API with
  token-bearing URLs (one signed token per session covers the
  whole HLS read path).
- **Token forwarding for HLS segments.** Variant playlists are
  rewritten server-side so `?token=...` propagates from master →
  variant → segment, working around RFC 3986 relative-URL query
  stripping.
- **`hls.js` integration on Chrome / Firefox / Edge.** The player
  lazy-loads hls.js, attaches via MSE, pins `currentLevel` to the
  highest variant at `MANIFEST_PARSED` and triggers `startLoad(-1)`
  — so the very first fragment requested is from the top tier and
  the user never sees the default ABR ramp from 480p.
- **Chrome 148+ native-HLS fix.** Modern Chrome reports
  `canPlayType('application/vnd.apple.mpegurl') === 'maybe'`. The
  old check treated this as Safari and skipped hls.js entirely,
  letting Chrome's built-in native HLS run its own slow ABR ramp.
  We now route on `MediaSource` availability instead — Chrome goes
  through hls.js, only iOS Safari (no MSE) falls back to native.
- **Frame.io-style Quality menu.** Ready tiers appear as clickable
  rows; tiers still encoding appear with a per-tier percentage and
  switch to a "Finalizing…" state once MP4 is done but HLS remux
  is still finishing. Clicking a tier in `hls.levels` flips
  `nextLevel` (smooth, no buffer flush); clicking a tier the master
  doesn't yet list does a viewport-only `reloadHlsInPlace` that
  destroys + recreates hls.js with the same `<video>` element,
  pinning the new pick and seeking back to the saved timestamp.
- **`LEVEL_SWITCHED`-driven badge.** The SD / HD / HD+ / 4K chip
  next to the gear icon now reads the level hls.js just committed
  to instead of relying on `videoHeight` race conditions.
- **Transport stability per videoId.** Once the player commits a
  `videoUrl` for a clip (HLS master or MP4 stream), it never
  swaps mid-session — even if the parent rotates tokens or HLS
  becomes available after we started on MP4. The user keeps the
  transport they opened with; a refresh is the only way to switch.
  This is what finally stopped the "video jumps to frame 0 when a
  new tier lands" class of bug.

### Added — supporting infrastructure

- **`hlsBasePath` + `hlsQualities` columns** on `Video`. Migration
  `20260531100000_video_hls` adds both with safe defaults.
- **`transcodeProgressByTier` column** on `Video`. Migration
  `20260531120000_transcode_progress_by_tier` adds the JSONB map.

### Fixed

- **No more "ramp-up" on fully-processed videos.** Opening a clip
  whose `1080p` or `2160p` is already done now starts on that tier
  from the first frame — no audible / visible 480p → 720p → 1080p
  ladder.
- **No more freeze when a new tier lands mid-watch.** The MP4 →
  HLS mid-session swap that used to reset the `<video>` element to
  frame 0 (the moment a higher HLS variant became available) is
  gone for good thanks to the per-videoId commit ref.

### Why 2.0?

The 1.x series matured the Frame.io review surface (comments,
annotations, voice, range edits, folders, billing). 2.0 catches
the playback layer up to the rest of the product: progressive
encoding for sub-minute time-to-first-playable, adaptive
streaming for bandwidth-friendly reviews, and a quality menu that
actually behaves the way reviewers expect. The schema changes are
additive (no breaking column drops); existing videos keep playing
through the MP4 path and grow HLS variants on next reprocess.

## [1.9.3] - 2026-05-29

### Fixed
- **Billing storage now counts master video files.** The 1.9.2
  Billing pane only summed `VideoAsset.fileSize` (extra
  attachments — project files, comment audio, image uploads) +
  `ProjectUpload.fileSize` (reverse-share). The actual master
  files uploaded by admins live in `Video.originalFileSize`, which
  is by far the bulk of storage — a project with 4.3 GB of videos
  was reporting 268 KB. Fixed by also aggregating
  `prisma.video.aggregate({ _sum: { originalFileSize } })` and
  including it in `storageBytes`. Numbers should now match the
  folder-level "X.X GB" sizes shown on project tiles.
- **Removed the Billing preview-only banner.** The "Billing is
  currently preview-only" warning at the top of the Billing pane
  was retired at user request — the placeholder Connect Stripe
  button below already signals the integration isn't live yet.

## [1.9.2] - 2026-05-29

### Added
- **Billing pane in Global Settings.** Owner-facing usage summary
  with the current month-to-date estimate, broken down per line:
  number of users × $25/user/month + storage GB × $0.10/GB/month,
  with the next-billing date (last day of the current month) and
  a payment-method placeholder ("Connect Stripe", disabled until
  the real integration lands). Storage counts every file the app
  holds (`VideoAsset` + `ProjectUpload`), including soft-deleted
  projects in Trash. Users counts every row in the User table.
  No money is moved yet — UI-only, but the numbers are accurate.

  Wired via a new admin-only `GET /api/settings/billing/usage`
  endpoint that aggregates the two sums + returns the pricing
  tariff as JSON so the client doesn't hard-code dollar amounts.

## [1.9.1] - 2026-05-29

### Added
- **Shift + ←/→ jumps 1 second** in the player (vs 1 frame without
  Shift). Works in both normal mode and range-edit mode (so the
  yellow OUT handle can also be extended in 1-second increments
  for longer selections).
- **Google Meet-style mic picker.** A small chevron next to the mic
  icon opens a popover with all detected audio inputs; click one
  to select it. The choice persists to `localStorage` so it
  survives reloads and tab restarts. `getUserMedia` is called with
  `{ deviceId: { exact: ... } }` so the chosen mic is used reliably.
- **Voice messages auto-post.** Recording + clicking the official
  paper-plane Send button uploads the audio AND posts the
  comment in one step. No need to also type text or click again.
- **Themed inline audio player.** Saved voice attachments in
  comments now use a custom play/pause + continuous-line scrubber
  + draggable thumb in our theme colours — replacing the native
  `<audio controls>` white pill that didn't fit the dark UI.

### Changed
- **Timeline overhaul, Frame.io-style.** Hairline-thin (3 px) at
  rest, thickens to 6/8 px on hover via group-hover transitions.
  Range comments (with timecodeEnd) render as a separate thin
  yellow strip BELOW the main track, passing THROUGH the avatar
  circles like a thread — the avatars sit on top.
- **Playhead is now a thin vertical tick** (2 × 3/6/8 px white)
  instead of the chunky disc with a primary border. Matches the
  hairline aesthetic of the rest of the timeline.
- **Smooth motion for everything on the timeline.** Playhead,
  yellow OUT handle, and live range fill all glide via 200 ms
  linear `left`/`width` transitions (matched to the 200 ms
  `videoTimeUpdated` throttle). Transitions are disabled while
  actively dragging the yellow handle so it tracks the cursor 1:1.
- **Volume slider redesigned.** Custom div-based slider mirroring
  the timeline pattern — track + filled portion + thumb, drag or
  click to seek, 200 ms smooth glide between updates. Fade-in +
  slide-out animation on hover of the volume icon. Native
  `<input type=range>` was replaced because browsers don't let
  CSS transitions move its thumb position.
- **Comments rendered as cards.** Each top-level comment sits in
  its own rounded `bg-card/50 border` card with breathing space
  between (`space-y-3` in the list). Replies keep the flat-list
  look so threads read as nested inside the parent.
- **Persistent glossy selection on the focused comment.** Clicking
  an avatar in the timeline (or directly on a comment card) lifts
  the card with a brighter `bg-card/95` + `border-primary/45`
  treatment that stays put until the user clicks another comment
  or anywhere outside the comment list. Replaces the previous
  1.1-second fade animation that the user said looked off.
- **Tighter spacing between comments** (24 px → 12 px) so more
  comments fit on screen without the list feeling cramped.
- **Attachments enabled by default on every project.** The default
  for `Project.allowClientAssetUpload` flipped from `false` to
  `true`. A migration also flips every existing project to `true`
  — admins who actively disabled attachments on a specific
  project will need to re-disable from Settings.

### Fixed
- **Space-to-play/pause on the video player** with a strict guard
  that skips when focus is in an editable element, so writing a
  comment with spaces in it never accidentally pauses the video.
- **Frame-by-frame stepping with ←/→ works in range-edit mode too**
  (already shipped in 1.9.0 but documented here for completeness).
- **Range-edit mode polish:** the white playhead is now locked while
  range-edit is active — clicking or dragging the timeline track
  no longer scrubs it. Clicking the X on the timestamp chip, the
  `<video>`, or submitting the comment cleanly exits the mode.
- **Range bar starts at the avatar's CENTER**, not its left edge.
  Two root causes: (1) the range bar used `timecodeToSeconds`
  while the marker used `timestampMs/1000 + frame quantization`,
  drifting up to a frame; (2) the timeline wrapper had a `px-1`
  that the avatar row didn't, so the same `left: X%` mapped to
  different absolute positions. Both fixed; bar + avatar now
  share the exact computation AND containing-block width.
- **Voice recorder analyser stays flat-line no more.** Without a
  connection to `ctx.destination`, Chromium optimised the Web
  Audio graph out and the analyser stopped pulling samples. Routed
  `source → analyser → muted gain → destination` (gain at 0 = no
  audio out) and switched to time-domain `getByteTimeDomainData`
  for far more reactive RMS waveform bars.
- **Voice preview UI no longer uses the native `<audio controls>`.**
  Replaced with a play/pause button + continuous-line scrubber +
  draggable thumb in our theme. Bars colour in as playback
  progresses; rAF drives the position at 60 fps so the thumb glides
  instead of stuttering between sparse `timeupdate` events.
- **Voice playback bar started behind the play button.** Added an
  8 px inset to the track + adjusted seek math so the 12 px thumb
  is fully visible at both 0 % and 100 %.
- **Admin auth on voice uploads.** Voice recorder was hitting
  `/api/videos/[id]/client-assets` + `/api/uploads` (TUS) without
  an Authorization header on admin view (it only sent the share
  token for client viewers). Added an `getAccessToken()` fallback
  on both paths so admins can record + upload voice comments.
- **Saved voice attachments now show actual scrubbing duration.**
  WebM blobs from `MediaRecorder` have `audio.duration === Infinity`
  by default. We force-resolve it via a seek-past-end trick — and
  critically, only do that WHILE THE AUDIO IS PAUSED (in
  `togglePlay`, not on metadata-load). Doing the seek mid-playback
  caused the thumb to visibly jump to the end + back to start + fire
  `ended`, requiring the user to click Play a second time.
- **Voice messages now auto-post on first Send click**, not the
  second. The original event-based pattern had a stale-closure
  race where `voice:autoPost` dispatched before React committed
  the new attachment to state, so `handleSubmitComment` saw an
  empty `pendingAttachments` and bailed. Replaced with a
  `pendingAttachments` watcher + a "user clicked Send during
  voice preview" ref flag — the watcher fires `onSubmit` when the
  attachment lands AND the flag is set, capturing the LATEST
  `onSubmit` closure naturally.
- **"Cannot update a component while rendering" error** in
  CommentInput. `setVoiceSend(uploadRecording)` made React
  interpret the function as a setState updater and call it
  during render. Switched to a `useRef` + boolean flag pattern
  for the disabled-prop trigger.
- **Single official Send button** for voice messages. The voice
  recorder no longer renders its own paper-plane button — the
  CommentInput's official Send handles voice uploads via an
  `onReadyToSendChange` prop callback. Discard (trash) icon
  stays in the recorder UI.

## [1.9.0] - 2026-05-28

### Added
- **Range-edit mode for the comment composer.** Click the timestamp
  chip ("00:13") in "Leave your comment" and the player drops into
  a Frame.io-style frame-by-frame range editor: the white playhead
  handle dims to ~40 %, the ←/→ arrow keys now move the YELLOW
  OUT handle (not the playhead) one frame at a time, and the video
  scrubs to the new OUT frame for visual confirmation. The IN
  point stays pinned wherever it was captured on input focus, so
  every arrow press grows or shrinks the existing selection.
  Quantises to whole frames so repeated taps land cleanly even on
  weird FPS values.

  Exits cleanly when the user:
  - clicks the chip again (toggle),
  - presses Escape,
  - clicks the `<video>` (first click is consumed as "exit"; the
    next click resumes normal play/pause),
  - clicks the X on the timestamp chip,
  - submits the comment with Enter,
  - clicks anywhere else outside the timeline / chip.

  Timeline scrubbing (mouse + touch) is hard-blocked while
  range-edit is active so the white playhead can't drift — the
  user can ONLY move the yellow OUT handle via ←/→ or its own
  drag handle.

  Internals: module-level state in `src/lib/comment-range-edit.ts`
  broadcasts changes via a `commentRangeEditChanged` window event.
  CommentInput renders the chip + visual toggle, CustomVideoControls
  dims the white ball, VideoPlayer's global keydown handler reads
  the state from a ref to swap the arrow behaviour. New
  `data-comment-range-chip` + `data-timeline-track` attributes keep
  the document-level click-outside detector honest.
- **Space-to-play/pause on the video player** (carried over from
  1.8.2 dev). Global document keydown listener with a strict guard
  that skips when focus is inside an editable element (so writing
  a comment with spaces in it never accidentally pauses the
  video).

## [1.8.1] - 2026-05-28

### Fixed
- **Rename project actually renames now.** The themed RenameDialog
  shipped in 1.8.0 was a no-op: pressing Enter or clicking "Rename"
  did nothing. Same root cause as the Change Logo bug — the
  dialog is rendered as a React child of `ProjectCardKebab`'s
  wrapper `<div onClick={stop}>`, and React synthetic events
  bubble through the React tree (not the DOM tree) even though
  Radix portals the dialog to `<body>`. The wrapper's
  `preventDefault()` was cancelling the default action of the
  `type="submit"` button → form never submitted. Added
  `onClick={(e) => e.stopPropagation()}` on the dialog form so
  clicks inside the dialog don't reach the wrapper.

## [1.8.0] - 2026-05-28

### Fixed
- **Change Logo button now actually opens the file picker.** The
  hidden `<input type="file">` lives inside the kebab wrapper,
  which calls `e.preventDefault()` on every click (to block the
  parent card's `<Link>` from navigating). The synthetic click
  from `fileInputRef.current.click()` bubbled up through the
  React tree to that wrapper and got its default action
  cancelled — so picking "Change Logo" did nothing. Fix: render
  the input via a portal at `<body>` AND add
  `onClick={e => e.stopPropagation()}` directly on the input so
  the synthetic event halts before it can reach the wrapper's
  `preventDefault()`. (React synthetic events propagate through
  the React tree, so a portal alone is not enough — the
  stopPropagation on the input itself is the actual fix.)

### Changed
- **Spinner on "Change Logo" while the OS picker loads.** Cold
  file dialogs (macOS Finder with mounted network drives) take
  ~1s to render, which used to make the menu item feel dead.
  Now the kebab stays open and the icon swaps to a spinning
  loader with "Opening picker…" until the dialog closes
  (detected via `blur` → `focus` round-trip on `window`), at
  which point the menu collapses on its own.
- **Rename uses a themed dialog instead of `window.prompt`.** A
  new `RenameDialog` component (built on the project's Dialog +
  Input primitives) replaces the browser's gray native prompt
  when renaming a project. Auto-focus + auto-select, Enter to
  submit, spinner while the PATCH is in flight, and validation
  errors keep the dialog open so the user can fix typos without
  retyping the whole name.

## [1.7.9] - 2026-05-27

### Changed
- **A-Z / Z-A sort toggle stays visible inside projects.** It
  was hidden once the user navigated past the dashboard; now the
  same toggle drives the FolderBrowser folder + video order
  (sub-folder pages too), so flipping it in the header re-orders
  whatever is on screen — projects, folders, or videos.

## [1.7.8] - 2026-05-27

### Changed
- **Share Project removed from the project card kebab.** Sharing
  an entire project at the card level is no longer offered; the
  user-facing flow goes via folder share / single-video share
  instead. Menu is now Rename · Change Logo · Settings · Delete.

### Fixed
- **ShareModal no longer falls back to `window.prompt` on
  insecure contexts.** When the clipboard API rejects (HTTP
  origin — TrueNAS over LAN), both auto-copy on open AND the
  manual Copy button fall through to a hidden
  `document.execCommand('copy')` path via a temporary textarea.
  Copy stays silent and lands the link on the clipboard whether
  the user clicks once or five times.

## [1.7.6] - 2026-05-27

### Added
- **Rename + Change Logo on the project card kebab.** Two new
  quick actions at the top of the menu: Rename opens a prompt
  pre-filled with the current title and PATCHes
  `/api/projects/[id]`, Change Logo triggers a hidden file input
  and uploads via the existing `/api/projects/[id]/cover` route.

### Changed
- **Project card kebab trimmed and reordered.** New flow:
  Rename · Change Logo · *divider* · Share Project · Settings
  · Delete. View Analytics and Archive (plus its confirm dialog)
  were dropped — Analytics already lives on the project page
  kebab, and Archive overlaps with Trash.

### Fixed
- **Table view selection corners.** Selecting the last row in
  FolderBrowserTable used to leave the bottom-left/right
  corners visually clipped because the outer container's
  `rounded-lg` + `overflow-hidden` chopped the row's selection
  ring flat. Each row now opts into `rounded-b-lg` when it sits
  at the bottom of the list so the highlight follows the curve.

## [1.7.5] - 2026-05-27

Cumulative re-release on top of 1.7.4. 1.7.4 never made it to
Docker Hub (the tag was prepared locally but not pushed), so
1.7.5 ships every change accumulated since 1.7.3 as a single
clean build:

### Fixed
- TrueNAS catalog `ix_values.yaml` pins `images.app.tag` to the
  release version (`1.7.5`) so upgrading via the TrueNAS UI
  actually pulls the matching container instead of falling back
  to the legacy `1.2.0` default that lived on every prior
  version directory.

## [1.7.4] - 2026-05-27

### Fixed
- **TrueNAS app stuck on the old container tag.** The catalog's
  `ix_values.yaml` had `tag: 1.2.0` hardcoded for the
  `images.app` entry on every previous version, so the TrueNAS
  template rendered the wrong image regardless of the
  `app_version` field. Pinning the tag to `1.7.4` in this
  release's `ix_values.yaml` makes upgrades actually pull the
  matching image. A follow-up to the release recipe updates the
  app tag whenever a new catalog version directory is minted so
  this can't drift again.

## [1.7.3] - 2026-05-27

### Changed
- **A-Z / Z-A sort toggle moved to AdminHeader.** Lives in the
  centered cluster next to the Grid / Table view toggle so both
  layout controls sit together and stay one click away from any
  admin page. Restyled as a segmented pill so it mirrors the
  view toggle visually. New `useAdminSortMode` hook keeps the
  preference per-admin in `admin_sort_mode:<userId>` with cross-
  component + cross-tab broadcast (same pattern as
  `useAdminViewMode`). Only visible on the projects dashboard
  route where sorting actually applies.
- **AdminHeader trimmed.** The Help / About dialog is removed
  from the right cluster — the same info still lives on the
  public README and repo page. Right cluster is now just
  Search · Theme · User.

## [1.7.2] - 2026-05-27

### Fixed
- **Empty folders survive drag-and-drop uploads.** The folder
  walker now records every directory it visits (not just the
  ones derived from file paths), and the project + folder upload
  handlers route those into `createFolderHierarchy`. Dropping a
  folder with no media inside now creates the matching
  FrameComment folder instead of silently dropping it.

## [1.7.1] - 2026-05-27

### Fixed
- **Admin upload rate limits removed.** The 50-uploads-per-hour
  cap on `POST /api/videos` and the 60-batch-ops-per-minute cap
  on `POST /api/videos/batch` were breaking legitimate bulk
  uploads (50–200 files at a time when dropping a whole export
  folder). Both routes are already gated by `requireApiAdmin`,
  so editors no longer hit "Too many video uploads. Please try
  again later." mid-upload.

## [1.7.0] - 2026-05-27

A big quality-of-life release focused on global navigation,
discoverability, and Frame.io-feel polish across the admin app.

### Added
- **Global video search.** Magnifier in the admin header (or
  `Cmd/Ctrl+K`) opens a full-screen overlay. 3+ characters runs an
  admin-only search over every video name across every project,
  with a resizable split between the scrollable result list (up to
  200 matches) and a live preview panel — real `<video>` player at
  the source's native aspect ratio, plus Copy URL / Download /
  View in Project actions. Copy URL rewrites the LAN origin to the
  admin-configured public domain so links work for remote clients.
  New `/api/search?q=...&limit=N` endpoint backs it, with stack
  dedupe so versioned uploads don't surface every sibling.
- **Quick Preview (macOS-style Quick Look).** Select exactly one
  folder or video and press `Space` to open a centered preview
  overlay. Videos play with native controls at the real aspect
  ratio; folders show their contents as a fluid 1/2/3-column grid
  of Frame.io mosaic tiles with hover-scrub on video thumbnails.
  Double-click any tile inside the preview to drill into the
  sub-folder or open the video player. Space or Esc dismisses.
- **Unified Grid / Table view toggle in the admin header.** Lives
  centered between the nav rail and the utility cluster so it's
  always one click away. Flipping it instantly updates the
  projects dashboard AND every open folder browser (cross-tab too,
  via storage events). Preference is persisted per-admin
  (`admin_view_mode:<userId>`) with synchronous hydration so there
  is no grid → table flash on navigation.
- **Folder browser table view.** Compact rows with thumbnail,
  Name, Type, Duration and Size columns. Selection, double-click
  open and right-click context menu still work.
- **"Press Space for quick preview" hint** below the selection
  toolbar when exactly one item is selected — surfaces the new
  shortcut to editors who'd otherwise never find it.
- **Player kebab — Share Video / Download / Delete.** New
  Download action (mints a one-shot token and opens the original
  in a new tab); Share Video replaces "Copy share link" copy;
  Delete drops the version suffix (label still appears in the
  confirm dialog and title bar).

### Changed
- **Single-click selects, double-click opens** on both video and
  folder cards. Matches Finder / Frame.io and clears the path for
  the Space-to-preview shortcut.
- **Player title bar:** removed the small CheckCircle in front of
  the filename; the active version chip is now a bigger primary-
  blue pill so it reads as a clear status badge.
- **Folder mosaic thumbnails** use `object-contain` everywhere
  (cards + Quick Preview) so vertical 9:16 clips show their full
  frame instead of being cropped to a horizontal slice.
- Player kebab no longer carries a duplicate theme toggle — the
  global one in AdminHeader covers it.

### Fixed
- Race condition that flashed "Project not found" / "Failed to
  load project" when navigating rapidly between folders. Both the
  project page and folder page now tag every fetch with a
  monotonically-increasing seq number; stale results are
  discarded so they can't clobber the live state.
- Race between `router.push` and overlay close in the search
  overlay's "View in Project" — onClose is now deferred by a
  frame so the destination resolves before the overlay unmounts.
- Copy URL in the search overlay built `framecomment.com:3000`
  when the admin was browsing LAN — host swap now uses `hostname`
  + `port` separately so the LAN port is dropped cleanly.

## [1.6.1] - 2026-05-26

Share links now always point at the public domain.

When an admin browses the dashboard over LAN
(`http://192.168.x.x:port`, via WireGuard for fast uploads),
copied share links used to be minted from `window.location.origin`
— which meant the client on the other end got a `192.168.x.x`
URL they couldn't reach. The fix reads `appDomain` from Admin
Settings → Branding and uses it for every share / folder / video
copy action. Falls back to `window.location.origin` only when
the admin hasn't configured a domain yet.

### Added

- `@/lib/public-share-origin` helper + auto-refresh hook in
  `AccentColorProvider` so the cached origin survives a page
  reload and is available synchronously the moment the admin
  clicks Share.
- `appDomain` is now exposed on the public `/api/settings/theme`
  endpoint so it can be cached client-side alongside theme +
  accent color.

### Changed

- `FolderBrowser` folder-share and video-share copy actions, and
  `ProjectCardKebab`'s "Copy share link" action, mint URLs via
  the new helper instead of `window.location.origin`.

## [1.6.0] - 2026-05-26

Folder size display. Each folder card on the admin dashboard
now shows its recursive byte total next to the item count, the
same way the project tile does in the project list. A new
`computeFolderSizesByProject()` helper runs one tree-walk per
project to back this, exposed through `totalSize` on
`GET /api/folders` and `GET /api/folders/[id]`. The FolderCard
gains an optional `totalSize` prop — public client-share folder
lists pass through with the existing fallback to just "N items".

### Added

- **Folder cards now show storage size.** `FolderCard` renders
  the subtitle as "N items · X GB" when an admin-visible
  `totalSize` is supplied. Falls back to plain item count on the
  public client share page (no admin endpoint there).

### Changed

- `GET /api/folders` and `GET /api/folders/[id]` include a
  stringified `totalSize` for every folder + subfolder they
  return. Computed once per request via a new
  `@/lib/folder-sizes` helper and cached only in memory for that
  request.

## [1.5.9] - 2026-05-26

Settings declutter across the whole app, plus a few user-visible
upgrades (per-project cover image edit, folder share-link
management, progressive-backoff lockout). Everything hidden in
the UI stays wired through the data layer, so existing values
keep being honored — the goal is "fewer knobs, same behavior."
Re-released as 1.5.9 because 1.5.8 was already tagged on the
remote without these changes.

### Added

- **Edit cover image from Project Settings.** New Cover Image
  card under Project Details lets admins replace or remove the
  dashboard tile image without going back through the New
  Project modal. Preview uses `<ProjectCoverImage>` (bearer
  auth + blob URL) so it stays visible on the admin-only GET
  endpoint. `POST` and `DELETE` were added to
  `/api/projects/[id]/cover`.
- **Folder share-link management panel.** New "Folder share
  links" card under the Security tab lists every shareable
  folder in the project with its current share URL, auth-mode
  badge, and humanised expiry countdown. Inline controls per
  folder: switch Unlimited ↔ Limited (date picker), or Delete
  link. Backed by a new `GET /api/projects/[id]/shared-folders`
  endpoint and a new `POST /api/folders/[id]/rotate-share-link`
  endpoint that rotates the slug and stamps `shareExpiresAt` to
  epoch 0 as the "revoked" sentinel.
- **Progressive-backoff lockout** on every share / folder / OTP
  verify endpoint. Replaces the flat 15-min window with a tier
  ladder: 1st lockout 15 min, 2nd consecutive 1 hour, 3rd+ 4
  hours. Consecutive counter decays after 24h of quiet so a
  forgotten-password incident next month doesn't carry forward.
  All three verify routes share `@/lib/auth-lockout.ts` and the
  existing security-event logging + admin notifications stay
  intact.

### Changed

- **Project Settings sidebar trimmed** to Project Details,
  Video Processing, and Security. "Client Information &
  Notifications" and "Client Share Page" tabs hidden from both
  the desktop sidebar and the mobile collapsible stack. State
  and `clientInfoContent` / `clientShareContent` blocks stay
  defined so existing per-project values continue to apply.
- **Project Details declutter.** Hid the Custom Link toggle +
  Share Link card, Enable Revision Tracking section, and the
  Due Date section. Slug, revision tracking, and due-date logic
  still run server-side for projects that already have them
  configured.
- **Video Processing simplified** to a single field renamed
  *Default Preview Resolution*. Skip Transcoding, Enable
  Watermarks (with all sub-controls), and Apply Preview LUT
  cards hidden both at project level and at Global Settings.
- **Security tab focused** on Folder share links. Authentication
  Method and Guest Mode cards hidden — DB values still apply,
  admins just don't toggle them from here anymore.
- **Global Settings sidebar trimmed.** Dropped the "Project
  Defaults" tab entirely and hid the Application Language card
  (only English ships right now).
- **Single Save button per page.** Removed the top-right Save
  Changes button from both Project Settings and Global
  Settings; the bottom-right button is the only one rendered.
  Same for the duplicate "Settings saved successfully!" banner
  on Project Settings — only the top one remains.
- **Upload Security: Max File Submissions per Session is now
  effectively unlimited.** Card hidden, state pinned to a
  99999 sentinel on every load + save, server validation
  ceiling lifted from 500 to 1,000,000 (sanity guard).
  Migration backfills any row still on the legacy default of
  10. Operator-side rationale: clients should never hit a cap
  on reverse-share submissions.
- **Native date inputs render legibly on dark theme.** Calendar
  picker indicator now uses `filter: invert(1)` with
  hover-opacity treatment, so the dark SVG that Chrome / Edge
  ship by default doesn't disappear into `bg-background` cards
  on the Folder share links panel.

### Fixed

- **"Delete link" now uses the themed Radix Dialog** instead of
  the browser-native `window.confirm()` blob, matching the rest
  of the app's destructive-action UX. Revoked rows drop out of
  the list immediately and stay out across reloads (epoch-0
  sentinel filter on the server).
- **Canceled / failed uploads bypass Trash.** Hitting Remove on
  a row in the Upload Videos modal, or a TUS / S3 error that
  unwinds an in-flight upload, now calls
  `DELETE /api/videos/[id]?permanent=1` instead of soft-delete.
  Half-finished uploads never produced anything the user would
  want to recover, so the Trash bin stays clean.

### Operator notes

The hidden controls all carry a `1.5.8:` comment in source. To
restore any of them, search for the comment and remove the
`{false && (...)}` wrapper (or the entry that was dropped from
the sidebar `settingSections`).

The reverse-share unlimit ships with a one-time migration that
sets `maxReverseShareFiles = 99999` on existing rows that still
carry the legacy `10`. Custom values raised manually above 10
are preserved.

## [1.5.7] - 2026-05-26

Small UX polish on top of the 1.5.5 / 1.5.6 upload investigation.
After debugging a multi-hour 0.5 MB/s upload that turned out to be
Cloudflare proxy throttling (not the disk, not the chunk size,
not ZFS sync), we confirmed: same file uploaded at 100+ MB/s the
moment we bypassed Cloudflare and hit the LAN IP directly.

For self-hosted operators putting FrameComment behind a public
reverse proxy / tunnel (Cloudflare, Caddy proxy, ngrok, etc.),
sustained large uploads will be capped by the proxy regardless
of what the app does. The right fix is to upload over the LAN —
either physically on-site, or through a VPN (WireGuard,
Tailscale) that drops the editor into the local network.

### Added

- **VPN/LAN hint in the upload modal.** When admins open the
  Upload Video(s) dialog while accessing FrameComment via a
  public hostname (anything that isn't `localhost`, `*.local`,
  or an RFC1918 / link-local / ULA range), a small amber
  "Tip" appears under the dialog header suggesting they switch
  to the local network for fastest uploads. The hint vanishes
  once an upload is already in flight to avoid distracting from
  the progress UI, and never appears for admins who are already
  on the LAN.

### Operator notes

If your editors are remote and you don't want to spin up a VPN,
the upload speed they see is bottlenecked by your proxy /
tunnel, not by FrameComment. For a more involved fix, the
codebase has partial S3 multipart-upload support — editors
could upload directly to S3 / R2 / B2 without traversing your
proxy at all.

## [1.5.6] - 2026-05-26

Hotfix for 1.5.5. The 256 MiB chunk size shipped in 1.5.5 cut
PATCH request count from ~123 to ~12 for a 3 GB upload, but it
exceeded Cloudflare's free-plan 100 MB body limit so every PATCH
returned `413 Payload Too Large` for users proxying the app
through Cloudflare. Self-hosted users using direct exposure or a
local-only ingress weren't affected, but anyone running behind CF
saw uploads fail immediately with "File is too large".

### Fixed

- **Desktop chunk size lowered 256 MiB → 96 MiB for big uploads.**
  Stays safely under Cloudflare's 100 MB free-plan body ceiling
  and under nginx's default `client_max_body_size` of 100M, while
  still cutting a 3 GB upload to ~32 PATCH requests (4x fewer
  than the 1.5.0 baseline of 25 MiB chunks). Per-chunk overhead
  is mostly amortized away at this size. Mobile chunk strategy is
  unchanged.

### Upgrade notes

No DB migration, no env changes. Redeploy and the next desktop
upload picks it up. If you're on an HDD-backed dataset, the
`zfs set sync=disabled` recommendation from 1.5.5 still applies
and the two changes compose well.

## [1.5.5] - 2026-05-26

Third attempt at fixing multi-GB upload speed on self-hosted HDD
deploys. 1.5.2 moved the staging dir off `/tmp`. 1.5.4 changed the
finalize step from copy to rename. This release attacks the
remaining bottleneck: the number of PATCH requests.

### Changed

- **Desktop chunk size raised 25 MiB → 256 MiB for big uploads.**
  A 3 GB video used to upload as ~123 sequential PATCH requests at
  25 MiB each. Per-chunk overhead (lock acquire, `.json` read, fs.stat,
  WriteStream creation/teardown) is cheap individually but compounds
  badly on HDD-backed deploys where IOPS are already split between
  postgres / redis / the upload itself. tus-js-client's own docs
  recommend NOT capping chunkSize when the server has no body-size
  limit — a single PATCH streams the file through with bounded
  backpressure, no per-chunk work to repeat. We keep a 256 MiB
  ceiling (not Infinity) so a 3 GB upload still resumes from
  approximately the last 250 MiB on a network blip instead of from
  byte 0. Mobile chunk strategy is unchanged.

### Upgrade notes

No DB migration, no env changes. Pure client + server transport
behaviour. Redeploy and the next desktop upload picks it up.

### Suggested ZFS dataset tweaks (operator-side)

If you're on TrueNAS SCALE with HDD-backed datasets and still see
upload throttling after this release, the dataset's `sync` setting
is worth checking. By default ZFS issues sync writes for any file
that requests durability; without an SSD ZIL/SLOG those serialize
on the HDD platter rotation:

```bash
# View current setting on your uploads dataset
zfs get sync apps/ix-applications/framecomment/uploads

# Lift it to async (writes return as soon as they're in ARC; the
# downside is the last ~5 s of writes are lost if the box loses
# power. For video uploads this is usually a fine trade — the user
# just re-uploads.)
zfs set sync=disabled apps/ix-applications/framecomment/uploads
```

Replace the dataset path with whatever your TrueNAS instance
actually maps `/app/uploads` to. This is an operator decision, not
something the app changes for you.

## [1.5.4] - 2026-05-26

Follow-up to the 1.5.2 upload-staging fix. On HDD-backed TrueNAS
datasets (no SSD ZIL/SLOG, no L2ARC) the upload would still
collapse partway through — not because of tmpfs this time, but
because the server was effectively writing the file twice.

### Fixed

- **Halve disk writes on upload finalize.** When the TUS upload
  completed, the server used to STREAM-COPY the staging file at
  `${STORAGE_ROOT}/.tus-uploads/<id>` into its final home at
  `${STORAGE_ROOT}/projects/<id>/<videoId>/original.<ext>`. On
  the same dataset that meant the 3 GB upload incurred 6 GB of
  disk writes total (3 GB of TUS staging chunks + 3 GB of final
  copy), plus the read of the staging file to drive the copy.
  On an HDD without an SSD cache that's where throughput
  collapsed — the user saw uploads start near line rate and
  then drop to under 1 MB/s as the disk queue saturated.
  We now `fs.rename` the staging file into the final path. Same
  filesystem → instant metadata-only operation, no second pass
  over the bytes. Falls back to the old stream-copy on `EXDEV`
  (operator pointed `TUS_UPLOAD_DIR` at a different volume). S3
  mode is unchanged — it has no local staging to rename FROM.

### Upgrade notes

No DB migration, no env changes. Just redeploy. The fix kicks in
on the next upload.

## [1.5.3] - 2026-05-26

Two paper-cuts on the upload modal: clicking Cancel/Remove now
fully tears the upload down, and retrying the same file no longer
gets stuck on a dead resume session.

### Fixed

- **Cancel on the video upload modal didn't actually cancel.** The
  Cancel/Remove button used to call `tusUpload.abort(true)` and
  that was it — the partial TUS chunk was deleted, but the
  `Video` row stayed in the database with `status='UPLOADING'`.
  If the upload had already finished server-side (or the worker
  had picked up the job a moment before the click landed), the
  worker kept marching toward READY: the user would refresh the
  page later and find a thumbnail being generated for content
  they thought they'd thrown away. Cancel now also DELETEs the
  `Video` record so the worker job becomes a no-op.
- **"Upload session expired. Please try again." on retry of a
  cancelled file.** After cancelling, the TUS fingerprint +
  upload metadata in `localStorage` were left behind. The next
  attempt at the same file would have tus-js-client try to
  RESUME the dead session — server returns 404/410 because the
  staging file is gone — and the user got the cryptic "session
  expired" error before the upload even started. Cancel now
  also wipes both `localStorage` keys (`tus::…` fingerprint and
  the upload-metadata blob) so retry starts a brand-new session.

### Upgrade notes

No DB migration, no env changes. Pure client + worker
behaviour. Just redeploy.

## [1.5.2] - 2026-05-26

Single-issue patch: large uploads no longer collapse to a crawl on
memory-constrained containers (TrueNAS SCALE, Docker, k8s) because
the TUS staging directory is no longer pinned to the pod's tmpfs.

### Fixed

- **Upload speed collapse on multi-GB files.** The TUS server
  used to stage every PATCH chunk to `/tmp/framecomment-tus-
  uploads`. On Linux containers `/tmp` is a tmpfs whose default
  size is half the pod's memory limit — so a 2 GB container has
  a ~1 GB `/tmp`. A 3 GB video filled the tmpfs partway through,
  the kernel started thrashing to swap (or returned ENOSPC), and
  the perceived throughput dropped from 50+ MB/s to well under
  1 MB/s. Locally on macOS — where `/tmp` is on the disk — the
  bug was invisible, which is why it survived this long.
  TUS now stages chunks under `${STORAGE_ROOT}/.tus-uploads/`
  (same dataset as the final payload, so the move-into-place
  step becomes a rename instead of a cross-FS copy). Operators
  can override the path with `TUS_UPLOAD_DIR=…` if they want to
  keep staging on a separate volume.

### Upgrade notes

No DB migration. Pure code change. Just redeploy. The old
`/tmp/framecomment-tus-uploads` directory can be left alone — it
will simply stop receiving new chunks. The existing cleanup job
(`runCleanup`) now looks at the new path automatically.

## [1.5.1] - 2026-05-25

Two small but visible fixes on top of 1.5.0 — thumbnails finally
reflect the actual opening frame of every clip, and the upload
limit no longer pretends 1 GB is a sensible cap for video.

### Changed

- **Default upload cap raised 1 GB → 1000 GB (= 1 TB).** Fresh
  installs no longer artificially reject anything over 1 GB.
  Existing deployments still sitting on the legacy "1 GB" default
  are auto-bumped to 1000 GB by
  `20260525210000_lift_max_upload_size_default`. The Settings UI
  ceiling is also raised from 1000 → 10000 GB so 4K+ master
  uploads have headroom without DB surgery.

### Fixed

- **Thumbnail is now the literal first frame.** The worker used
  to grab the frame at `clamp(duration * 10%, 0.5 s, 10 s)`,
  which landed near the start for short 9:16 phone clips but at
  *exactly* 10 s for longer 16:9 clips — producing thumbnails
  that bore no relation to what the viewer saw when they hit
  play (talking-head intros routinely landed on mid-roll b-roll).
  Now we always grab `-ss 0`, so the card matches the opening
  frame of the clip. Existing thumbnails are not regenerated
  automatically; re-upload to rebuild old cards.

### Migration notes

One new migration ships with 1.5.1:

- `20260525210000_lift_max_upload_size_default` — raises
  `Settings.maxUploadSizeGB` column DEFAULT from `1` to `1000`
  and auto-bumps any existing row still sitting at the legacy
  default of 1.

Apply with:

```bash
npx prisma migrate deploy
```

## [1.5.0] - 2026-05-25

Share-link controls + admin-link hardening. The headline feature is a
Frame.io-style share modal with auto-copy on open and an opt-in
expiration date (1 day / 1 week / 1 month or a custom calendar
picker) that enforces a hard cut-off on the public share routes,
plus two important security fixes around how share URLs are minted
and how a folder-share recipient is scoped.

### Added

- **Share-link expiration.** The folder/project/video share modal
  now exposes a "No expiration date" toggle (ON by default — links
  never expire unless you opt in). Flipping it OFF reveals quick
  presets (1 day / 1 week / 1 month) plus a native date picker. The
  chosen date is persisted as `Folder.shareExpiresAt` /
  `Project.shareExpiresAt`; once past the cut-off the public share
  routes return `410 Gone` for everyone except admins, and the
  public page renders a friendly "This share link has expired"
  notice with the exact moment it stopped working.
- **Countdown banner on share pages.** Both `/share/[token]` and
  `/share/folder/[slug]` render a thin banner above the player
  showing "Expires in N days (Wed, Jun 3, 2026)" so the recipient
  knows ahead of time when the link will go dark. The banner
  switches to amber once the link is within 24 h.
- **Auto-copy on share modal open.** Opening the share modal now
  silently writes the share URL to the clipboard so the admin can
  paste it straight into the chat they're about to send — the
  Copy button flashes green ("Copied") for ~1.8 s as visual
  confirmation. Falls back to the manual Copy button when the
  clipboard API is blocked (Safari Private Mode, http://, etc.).
- **Folder Download-All on public share.** Recipients of a folder
  share can now bulk-download the whole folder tree as a ZIP that
  preserves both folder structure and original filenames.
  Gated behind the project's existing `allowAssetDownload` flag
  and the folder's share auth.
- **Admin Download-Folder kebab action.** Mirrors the public
  Download All; same ZIP shape so the file the client receives
  matches what the admin would download from the dashboard.

### Changed

- **Project share slugs are now random tokens.** Newly created
  projects mint a base64url-encoded `crypto.randomBytes(9)` slug
  instead of one derived from the project title. Old links
  guessed by title (`/share/myproject`) no longer exist; existing
  rows must be migrated through the one-off
  `scripts/regenerate-project-share-slugs.ts` helper — run it
  once after upgrading. **(Security)**
- **Folder-share breadcrumb stays in scope.** A folder share now
  carries the share-root slug through the URL via `?root=...` and
  the breadcrumb is built server-side by walking the parent chain
  from the current folder UP TO that root only. Recipients can no
  longer pivot from a single shared subfolder to the parent
  project's root and inventory the rest of the studio's work; the
  back/breadcrumb buttons stop at the share root. **(Security)**
- **ShareModal toggle is a real button.** The "No expiration date"
  switch used to be a `<span role="switch">` plus a hidden
  `<input type="checkbox">` inside the same `<label>`; a single
  click fired both handlers in the same tick, the state flipped
  twice, and the toggle felt "stuck" / needed multiple clicks.
  Replaced with a single `<button role="switch">` — one click =
  one flip, plus keyboard Space/Enter and a focus ring for free.
- **Move Up refreshes the folder grid.** Right-clicking a video
  or sub-folder and choosing "Move Up" used to leave the previous
  folder rendering its cached contents — Next.js' router cache
  held on to the old listing until a hard reload, so to the user
  it looked as if the destination had been wiped (the test folder
  vanished). The grid now dispatches `framecomment:folders-changed`
  and calls `router.refresh()` after a successful move so every
  open browser tab pulls fresh contents immediately.
- **Mobile share grid uses kebab, not toggle.** The little
  "All comments" toggle on mobile was replaced with the same
  three-dot kebab menu desktop already uses (Copy / Paste /
  Settings). Cleaner thumb-reachable target, fewer tap states.
- **Copy/Paste comments removed from player top menu.** Those
  actions already live in the comments-panel kebab; the player
  top menu now keeps only Share / Approve / Delete-version.
- **Themed delete-version + delete-asset dialogs.** Both used to
  bounce a native `window.confirm("localhost:3000 says...")` —
  now use the same ConfirmModal as the rest of the app
  (translucent card, destructive red button, full-width buttons
  stacked on mobile).
- **Mobile yellow OUT-handle hit-zone enlarged.** The yellow ball
  itself stays the same visual size, but an invisible hit-zone
  child extends UP and to the sides on mobile only so thumbs land
  on it cleanly without overlapping the white playhead. Hover
  time tooltip is hidden on touch.
- **Worker reads rotation metadata from ffprobe.** Portrait clips
  shot on phones (notably 2160×3840 iPhone exports) used to render
  letterboxed correctly on first paint but then stretched after a
  scrub because the browser swapped to pre-rotation pixel
  dimensions. The worker now reads the Display Matrix rotation
  side-data (and the legacy `tags.rotate`) and swaps width/height
  on the way INTO the DB, so every consumer (player, thumbnails,
  storyboard, downloads) starts with the same display dimensions.
  Also adds `-metadata:s:v:0 rotate=0` to the ffmpeg args so the
  output containers don't carry a rotation flag that browsers
  might re-apply.

### Fixed

- **Reply author label.** Inline replies posted by the admin used
  to show "Admin" instead of the admin's real name (the request
  body wasn't carrying `authorName` for the internal-reply
  branch). Fixed in `useCommentManagement.submitInlineReply`.
- **Next.js 16 `<script>` warning.** The bootstrap inline script
  in `layout.tsx` is now a `next/script` `<Script id="...">` with
  `strategy="beforeInteractive"`, silencing the framework's
  "synchronous Scripts should not be used" console warning.
- **Item count on public folder share.** "Download All" used to
  badge "4 items" while only two cards were visible (it was
  counting raw version rows, not grouped video cards). Now uses
  `videoGroups.length + subfolders.length` so the count, the grid
  and the actual ZIP all agree.

### Migration notes

`20260525201053_add_share_expiration` adds
`Project.shareExpiresAt` and `Folder.shareExpiresAt`. Rows default
to `NULL` (links never expire) so the upgrade is non-breaking for
previously-shared content. Apply with:

```bash
npx prisma migrate deploy
```

After upgrading, the **one-off** project-slug rotation script
re-keys any pre-1.5.0 projects from their title-derived slugs to
random tokens. Run it once and only once:

```bash
npx tsx scripts/regenerate-project-share-slugs.ts
```

Old share URLs that used the title-derived slug will return 404
after the rotation — re-send the new link from the project page.

## [1.4.0] - 2026-05-25

Major UX release built around a Frame.io-style player toolkit:
production-friendly comment range selection, an in-player settings
menu with quality switching, social-media safe-zones, draggable
rulers, and a one-click frame export. Plus a pile of polish work
on comment threading and the timeline popover.

### Added

- **Player settings menu (gear icon).** The old read-only SD/HD/4K
  badge is now a real gear button that opens a Frame.io-style popup.
  Submenus open on hover (with a 180 ms grace period for cursor
  travel) and slide in with a subtle 200 ms fade. Contains:
  - **Quality switcher** — Auto / 1080p / 720p / 540p / 360p,
    showing only the variants the worker actually produced for this
    clip. The choice is persisted per browser in
    `localStorage['framecomment:playerQuality']`, defaulting to
    "Auto" (which honours the admin's `defaultQuality` setting).
  - **Guides (social safe-zones)** — Off / 9:16 Shorts / 4:5 IG
    Feed / 16:9 YouTube. Draws the platform's crop frame on top of
    the video plus translucent red zones where the platform's own
    UI (like / share / comment buttons, title strip, transport
    overlay) sits — so you can immediately see if a title card or
    important element collides with native UI.
  - **Rulers** — toggle for a Premiere/Photoshop-style ruler strip
    along the top + left of the video. Drag DOWN from the top ruler
    to spawn a horizontal guide, RIGHT from the left ruler for a
    vertical guide. Drag a guide back onto its ruler — or double-
    click it — to delete it. Guide positions are stored as
    fractions of the painted video rect, so they survive resizes,
    aspect-ratio changes, and orientation flips.
  - **Download Still** — captures the current frame at the SOURCE
    resolution (`video.videoWidth × video.videoHeight`, not the
    rendered size) and downloads a PNG named
    `<clipname>_<HH-MM-SS-FF>.png`. Frame-accurate stills for
    deliverables, contact sheets, or PSD comp work.
- **Always-on yellow OUT handle.** The comment-range workflow was
  rebuilt from scratch: a yellow ball is permanently visible on top
  of the white playhead. Grabbing it snapshots the IN point at the
  white ball's position and the yellow follows your finger /
  cursor; the video scrubs underneath so you can see the exact OUT
  frame; the white ball stays frozen at IN. Release saves the range
  and the comment input picks it up via an atomic
  `setCommentRange` event. Tapping anywhere else on the timeline
  clears the range and snaps both balls back together.
- **Themed delete-comment dialog.** Replaces the native
  `window.confirm()` ("localhost:3000 says...") with the same
  ConfirmDialog used for project/archive deletes — translucent
  card + destructive red button + Cancel.

### Changed

- **Inline timeline notches removed.** The small coloured dots that
  used to paint directly on the timeline track were dropped at user
  request — only the avatar in the row below the timeline remains.
  Hover + click + touch behaviour on the avatar is unchanged.
- **Avatar row moved up.** The DR-style comment avatars now sit the
  same distance BELOW the white playhead as the yellow OUT handle
  sits ABOVE it (~18 px on mobile, ~23 px on desktop) — visually
  mirrored, so the playhead anchor reads as a clean horizontal
  three-point alignment.
- **Marker positions snap to frames.** Comment markers (and the
  seek target they fire on click) are now quantized to the
  nearest video frame using the clip's fps. Before, sub-frame
  `timestampMs` values produced an avatar at e.g. 4.123 s but a
  playhead at 4.0833 s after seek (24 fps frame boundary); now the
  two land on the same horizontal pixel.
- **Stacked-comment popover slides.** When the user swipes (or
  taps Prev/Next) through stacked comments at the same timestamp,
  the new card now slides in from the matching edge (next →
  right-edge, prev → left-edge) via custom CSS keyframes
  (`stack-slide-in-right` / `-left`) instead of the tailwindcss-
  animate fallback that was being silently dropped by
  `overflow:hidden` and backdrop-root quirks.
- **Cross-marker swipe navigation.** Horizontal swipe on the
  timeline-comment popover now walks across the ENTIRE timeline,
  not just the current stack — leaving the end of one marker's
  comments jumps to the first comment of the next marker (and
  vice versa), with the playhead seeking along.

### Fixed

- **Reply author label was wrong.** Admin-authored replies used to
  render as "Admin" because `submitInlineReply` didn't set
  `requestBody.authorName`, so the server stored `null` and the UI
  fell back to `User.name` (which is literally "Admin" in many
  installs). Replies now mirror `handleSubmitComment` and send
  `adminUser?.name || 'Admin'`, matching what the top-level
  comment shows for the same author.
- **White playhead jumped onto yellow ball after drag.** A
  long-standing race condition between `setCommentRange` and a
  legacy `videoTimeUpdated` listener (used to keep IN synced when
  frame-stepping a single-frame comment) was overwriting
  `selectedTimestamp` with the OUT time during the drag, because
  `onSeek(safeOut)` fires `videoTimeUpdated`. The listener now
  bails when `selectedTimecodeEnd !== null` (range OUT is set),
  preserving IN through the entire drag.
- **Drawing annotations failed while Rulers were on.** The
  RulersOverlay wrapper used the default `pointer-events: auto`,
  so it captured every click in the middle of the video and the
  AnnotationCanvas underneath never saw them. The wrapper is now
  `pointer-events-none` and only the ruler strips + guide
  hit-zones re-enable interactions.
- **Yellow OUT handle clipped into the timeline-comment popover.**
  The popover wrapper sat at `z-30` while the yellow handle was at
  `z-40`, so a marker near the start of the timeline (where the
  yellow ball lives) painted over the popover's avatar. Wrapper
  bumped to `z-50`.
- **Prev / Next showed for single-comment popovers.** The
  navigation buttons and "Tap or swipe to see other comments"
  hint used to appear whenever the timeline had more than one
  comment, even for a stack of one. They now only render when
  the current stack has 2+ comments — single-comment popovers
  read as clean info cards.
- **Re-focus on comment input cleared the range.** Clicking the
  textarea after dropping IN + OUT used to wipe `selectedTimecodeEnd`
  and re-capture IN at the live playhead, killing the selection
  the user had just made. The focus handler now bails if a range
  is already set, so re-focus is a no-op for users who already
  chose their window.
- **Mobile comment input drifted off the device bottom.** The
  "Leave your comment" composer on phones is now `position: fixed`
  pinned to the device bottom with safe-area inset padding, and
  the messages list above gets `padding-bottom` equal to the
  composer's measured height (tracked via `ResizeObserver`) so
  comments never disappear under the keyboard.

### Internal

- New `SafeZoneOverlay` and `RulersOverlay` components mounted
  inside `videoWrapperRef` (siblings of `AnnotationOverlay` /
  `AnnotationCanvas`). Both compute the painted video rect on
  every resize using a `ResizeObserver` so the overlays line up
  with the letterboxed / pillarboxed video frame regardless of
  wrapper aspect.
- New `PlayerSettingsMenu` component, rendered via `createPortal`
  to `document.body` to escape parent backdrop-root stacking so
  the menu's own `backdrop-filter: blur(20px)` paints correctly
  on iOS Safari (same pattern used for `PlayerTopMenu` and the
  timeline-comment popover).
- New `PlayerTopMenu` component (top-right kebab on the share
  page) with Copy share link / Delete current version (red,
  confirm-protected) / Copy & Paste comments / Switch theme.
  Also portal-rendered so its own blur is unaffected by parent
  backdrop-roots.
- New atomic `setCommentRange` event wired through
  `useCommentManagement` so IN + OUT are committed in a single
  React batch — eliminates the order-of-events race that broke
  the older two-event (`setCommentRange` → `setCommentOutPoint`)
  flow on slow renders.

## [1.3.2] - 2026-05-24

A small follow-up to 1.3.1 that brings the Frame.io-style timeline
comment popover to desktop and fixes a couple of hover ergonomics
issues spotted in real use.

### Changed

- **Unified popover design across breakpoints.** Desktop now uses
  the same translucent card (50 % `bg-card` + `backdrop-blur-sm` +
  yellow timestamp chip) as mobile instead of a separate compact
  black tooltip. The two surfaces now read as the same component
  at any width.
- **Prev/Next buttons are real buttons.** The stack-navigation
  controls inside the popover have a filled `bg-muted` background +
  `ring-border` outline + medium-weight label, so they read as
  clickable actions instead of dim text links.

### Fixed

- **Popover overflowed at the start / end of the timeline on
  desktop.** A marker at position < 20 % (or > 80 %) used to push
  half the 220 px tooltip off-screen because an inline
  `translateX(-50%)` overrode the alignment classes. The transform
  is gone, the alignment helper now emits `sm:left-0` / `sm:right-0`
  / `sm:left-1/2 sm:-translate-x-1/2`, and the card stays inside
  the viewport regardless of where the marker is.
- **Popover dismissed before the mouse could reach it.** There's an
  8 px gap between the avatar marker and the popover above it —
  crossing that gap used to fire `mouseleave` immediately and close
  the popover before the cursor landed on it. A 220 ms close-debounce
  on the hover state lets the cursor traverse the gap and re-enter
  the popover without losing it.

## [1.3.1] - 2026-05-24

A polish pass on top of 1.3.0's responsive work, focused on the
real-world phone experience after testing FrameComment on an actual
device. Touches almost every interactive surface — uploads, menus,
the timeline comment popover, the comment input — to make each one
feel native on small screens.

### Added

- **Mobile single-PATCH TUS upload path.** Mobile browsers (iOS
  Safari, Chrome on Android, Brave) would drop the XHR connection
  between TUS PATCH requests, stalling the upload after the first
  10 MB chunk. We now send the entire file in a single PATCH on
  phones for anything under 100 MB, which fully sidesteps the
  "between chunks" failure mode. Files above that still chunk at
  8 MB to avoid memory pressure.
- **Frame.io-style timeline comment popover.** Tapping a comment
  avatar on the timeline now opens a card centred on the viewport
  with a yellow timestamp chip, the full body text (no line-clamp,
  word-break safe), and a 50 % opaque background that lets you see
  the drawn annotations through the popover. When several comments
  share a timestamp, the card shows one at a time with a 1/N
  indicator and swipe navigation (← / → buttons on desktop). The
  popover stays open until you tap outside it — no auto-dismiss
  timer.
- **Smart-positioned kebab menus everywhere.** Video, folder, and
  project cards now compute the kebab's screen position when the
  menu opens and place the popover at the right offset so it never
  overflows the viewport — exactly how Frame.io behaves. Helper
  lives in `src/lib/popover-position.ts`.
- **`computePopoverStyle` helper.** Shared smart-positioning code
  with horizontal clamping and vertical flip ("open above when not
  enough room below") so the kebab popovers on the dashboard work
  the same as the ones inside folders.
- **`allowedDevOrigins` config.** Lets the dev server accept
  requests from LAN IPs (used for live phone testing). Dev-only —
  production builds are unaffected.

### Changed

- **Iconize the project folder top bar on phones.** Back, Upload,
  Download All, New Folder, and Project Settings collapse to
  icon-only buttons that all fit on one row at 360 px instead of
  stacking 2x2.
- **Trash row controls upgraded.** Delete (X) button now uses the
  outline-destructive style so it reads as a real action on phones
  instead of disappearing into the dark row. Empty Trash header
  button also picks up the destructive accent.
- **Comment input auto-grows.** The composer textarea now expands
  vertically with the user's typing, capped at 40 % of the
  viewport with internal scroll for very long messages. New
  `maxLength={6000}` matches the server-side validator.
- **Comment popover transparency.** Background at 50 % opacity
  with a subtle backdrop-blur so the annotations underneath stay
  visible without losing legibility on the text.
- **Avatar wrapper z-index.** Bumped to z-30 so the timeline
  popover paints above the annotation overlay (z-10) and the
  drawing canvas (z-20) — previously the SVG drawings could
  appear to cut through the popover surface.

### Fixed

- **iOS Safari auto-zoom on input focus.** All text inputs and
  textareas use 16 px font on mobile (`text-base sm:text-sm`) so
  iOS doesn't trigger its automatic zoom when the user focuses an
  input. Pinch-zoom for accessibility still works.
- **Layout shift on first paint on Android Chrome.** Added an
  explicit `<meta name="viewport">` as the very first `<head>`
  child plus `viewport-fit=cover` so the browser sees device-width
  before it starts laying anything out — fixes the "everything is
  zoomed in / clipped" first render.
- **Horizontal overflow on the Trash page.** Long file names
  pushed the Empty Trash / Delete buttons off the visible viewport
  edge on phones. The header and row containers now have
  `min-w-0 w-full` so the truncate utility actually shrinks them.
- **Smooth-scroll attribute.** Added `data-scroll-behavior="smooth"`
  on `<html>` so Next.js doesn't smooth-scroll the entire page when
  the user navigates between admin tabs.
- **`overflow-x: clip` on `<html>`.** A stronger guard than
  `overflow: hidden` on `<body>` for Android Chrome, which can
  still scroll the document element if any descendant breaks out.
- **No auto-scroll to comment on phones.** Tapping a dot on the
  timeline used to scroll the comment list into view, which threw
  the video off-screen on phones. We now seek + highlight without
  scrolling so the player stays visible — Frame.io style.

## [1.3.0] - 2026-05-23

A responsive pass across the entire admin surface. Every page the
admin sees on a 360-414px phone or a 768-1024px tablet has been
tightened up: titles shrink, action buttons collapse to icon-only
on phones, and content blocks gain `min-w-0` so they can actually
shrink in their flex containers.

### Changed

- **Admin dashboard (Projects).** Page header uses a proper flex
  layout (`min-w-0 flex-1` on the title block + `shrink-0` on the
  New Project button) so the title can truncate gracefully and the
  button never gets pushed off-screen at 360px. Title drops to
  `text-xl` on phones, the subtitle to `text-xs`, and the button
  becomes icon-only below sm:. Table view rows get tighter side
  padding on mobile (`px-3` instead of `px-5`) so the thumbnail +
  name + kebab all fit.
- **Project detail page (folder browser).** Back / New Folder /
  Project Settings buttons no longer claim `min-w-[150px]` on
  phones — they're proper `size="sm"` icon-only buttons below sm:
  and restore the desktop look from sm: up. All three fit on one
  row at 360px now (used to wrap awkwardly).
- **Folder browser grid.** Switched from `grid-cols-1` on mobile
  to `grid-cols-2`. A single-column layout was wasting screen
  space on phones — two cards per row reads much better and
  matches the Frame.io reference. Gap tightens from `gap-4` to
  `gap-3` on phones.
- **Empty state inside a folder.** Vertical padding drops from
  `py-20` to `py-10` on phones and the minimum height from 400px
  to 280px so the "drop files here" prompt doesn't dominate the
  screen on small viewports.
- **Trash page.** Header title shrinks + description truncates so
  the Empty Trash button stays visible. Empty Trash collapses to
  icon-only below sm:. Each Trash row gets tighter horizontal
  padding on phones, Restore button hides its label below sm:,
  and the per-level indent halves on phones (12px steps instead
  of 24px) so deeply nested items don't push the action controls
  off-screen.
- **Users + Settings pages.** Same header pattern as the dashboard:
  title block gets `min-w-0 flex-1`, icon shrinks to `w-6 h-6`,
  primary action button (Add User / Save) becomes icon-only on
  phones. Settings page's existing mobile-stacked layout (vs.
  desktop sidebar) was already in place — this release just
  polishes the title row.

### Notes

- The share page (the public viewer clients see) was already
  rebuilt for mobile in 1.0.4 (stacked player + comments,
  resizable sidebar from lg+, mobile-collapsible comment panel).
  This release leaves that work in place.
- Login / Setup pages already used a centered `max-w-md` card so
  they were mobile-friendly out of the box — no change needed.

## [1.2.1] - 2026-05-22

A small polish release focused on the Trash workflow.

### Added

- **Trash count badge on the admin nav.** A compact red pill sits
  over the Trash icon in the admin header whenever there are
  recoverable items. The count refreshes automatically on tab focus
  and after every delete / restore / empty-Trash action so it
  always reflects the live state without needing a manual reload.
  Backed by a new lightweight `GET /api/trash/count` endpoint that
  only returns the number (no thumbnails, no signed tokens) so the
  header stays cheap to render.
- **Empty containers skip Trash entirely.** Deleting a folder that
  holds no videos in its entire subtree — or a project with no
  folders and no videos — now hard-deletes right away instead of
  parking an empty shell in Trash for 30 days. Trash stays focused
  on items that actually carry recoverable work.
- **No confirm dialog on empty deletes.** The "Move to Trash"
  confirmation now skips itself when the folder or project being
  deleted is empty. There's nothing to lose, so the prompt would
  just be friction — clicking Delete on an empty container removes
  it in one tap.

### Fixed

- **"Delete permanently" on a project from Trash.** The Trash page
  used to fall through to the video DELETE path for projects,
  silently 404 on a missing video id, and leave the project stuck
  in Trash. Projects now route to their own DELETE endpoint with
  `?permanent=1`, which calls the same teardown helper the cleanup
  cron uses.

## [1.2.0] - 2026-05-20

### Added

- **Frame.io-style "Mark as done" on every comment.** A new check
  icon appears in the hover cluster on each comment — clicking it
  flips the comment to resolved (and clicking again unflips). When
  resolved, the small `#N` indicator in the top-right of the
  comment is replaced by a green ✓ badge and the whole comment
  body dims so reviewers can focus on what's still actionable.
  Backed by three new columns on `Comment` (`isResolved`,
  `resolvedAt`, `resolvedBy`); any viewer with comment permission
  can toggle, mirroring Frame.io's collaborative workflow.
- **Emoji reactions on comments.** Hover a comment to reveal the
  emoji button, pick one from the in-app picker, and it lands as
  a pill under the comment grouped by emoji with a per-emoji
  count. Tapping a pill again removes your reaction (idempotent
  on (comment, viewer, emoji)). Backed by a new `CommentReaction`
  table with a unique constraint per viewer + emoji + comment, so
  duplicate clicks don't fan out into multiple rows.
- **Editable display name for guests.** A name field under the
  "Feedback & Discussion" header lets a reviewer replace their
  auto-assigned "Client N" label with their real name. The
  rename endpoint bulk-updates every existing comment owned by
  that viewer, so the change is retroactive across the whole
  share link. Persists to localStorage, predicts the next
  available "Client N" before the viewer posts, and pushes
  through to new comments without a flash of the wrong name.
- **Single-video share links.** Admin "Copy link" on one video now
  produces an HMAC-signed URL (`?v={name}&sig={hmac}`). The share
  GET endpoint validates the signature and serves only that video
  — no neighbouring videos in the thumbnail reel, no comments
  from other videos. Tampering with the URL breaks the
  signature so clients can't widen scope. No DB / migration
  required.
- **Live playhead + always-on timestamp chip in the comment input.**
  The chip displays the playhead position in real time before the
  user even focuses the input (driven by a throttled
  `videoTimeUpdated` event), freezes on the captured IN point
  once they click in, and clears back to the live playhead when
  the chip's X is pressed.
- **Shimmer placeholder animation** sweeps across the "Leave your
  comment…" text via a 3.6s gradient + `background-clip: text`,
  reinforcing that the input is interactive.
- **Upload date under the player title** shows the active version's
  creation time (`12-05-2026 23:05 (7 Days ago)`), so reviewers
  can tell at a glance how long passed between v1 / v2 / v3 just
  by switching versions.
- **Project cover images.** Optional upload at New Project time
  (or via a future Settings field) replaces the deterministic
  gradient on the dashboard card. Stored under
  `projects/{id}/cover.{ext}` via the existing storage abstraction
  and served by a new admin-only endpoint
  (`GET /api/projects/[id]/cover`). Frontend pulls the image
  through `apiFetch` + `URL.createObjectURL` so the bearer token
  is honoured even though it's an `<img>` source.
- **Soft-deleted projects + 30-day Trash.** `DELETE /api/projects/[id]`
  no longer hard-deletes — it stamps `Project.deletedAt`, kicks
  every share session, and hides the project from listings + the
  share endpoint (clients get 404 immediately). The Trash page
  now lists projects alongside videos and folders, with Restore
  bringing the whole subtree back instantly. The daily cleanup
  cron permanently removes projects (and their files) once
  `deletedAt` is older than 30 days, mirroring the existing
  video/folder pattern.
- **Frame.io-style New Project modal.**
  - Single-card composer with a big square preview area on top.
    Whole tile is the file picker — drop or click anywhere to
    upload a cover image. A centered `ImagePlus` icon hints at
    the affordance when empty; a remove button shows when a
    cover is attached.
  - Title input pinned inline at the bottom of the preview,
    over a subtle dark fade so it stays readable on any image.
  - "Make Restricted" toggle replaces the legacy
    authentication checkbox + password field. Server
    auto-generates a strong password when the toggle is on;
    admins view/rotate it later from Project Settings.
  - Lock chip in the corner mirrors the toggle with a
    `LockOpen` ↔ `Lock` swap animation.
  - Enter submits the form, no `+` icon on the Create button,
    `Untitled Project` placeholder follows Frame.io.
- **Modern in-app confirm dialog.** Replaces the native
  `window.confirm()` for destructive actions (Delete / Archive
  project). Themed Radix Dialog with a warning icon, descriptive
  copy, and a busy spinner while the action runs.

### Changed

- **MessageBubble redesign — closer to Frame.io.** The timecode
  badge now sits inline at the start of the comment body (so a
  one-line reply reads as one line, not three), the action row
  shows only "Reply" by default, and the rest of the cluster
  (emoji react / kebab / mark as done) only appears on hover so
  the comment list stays quiet. The kebab dropdown is now the
  single source of truth for Edit + Delete — the old inline
  pencil / trash icons are gone, and "Copy Link" is no longer
  surfaced as a per-comment action.
- **Comment input layout** is now a single Frame.io-style row:
  no separate textarea card, transparent background, timestamp
  inline with the placeholder/text, action row tucked
  underneath. Inline icons (annotation, attachment, mic, emoji)
  share one borderless style so the strip reads as one unit.
- **MM:SS everywhere** for comment timestamps. `formatCommentTimestamp`
  now ignores the `TIMECODE`/`AUTO` setting and always emits
  clock format (MM:SS, or HH:MM:SS for clips ≥ 1 hour) — the
  frames component was just noise next to the per-second
  granularity of the live playhead.
- **Trim leading `00:` segments** from every other timecode
  display too (player time, range chip, badges).
- **Muted gradient palette** for the project tiles. Saturation
  pinned to 18–28% and lightness to 12–19% so the dashboard
  reads as a quiet family of dark tiles instead of a wall of
  primary colours. Two distinct projects still get visibly
  different tints; nothing looks neon.
- **Hover-zoom dropped on project tiles** — only the ring
  highlight remains, the cover/gradient itself stays still.
- **`+ New Project` tile + empty state CTA** open the new modal
  directly instead of navigating to the legacy `/admin/projects/new`
  page.

### Fixed

- **Range selection only via the orange handle.** Clicking the
  timeline ahead of the IN point used to silently set the
  comment's OUT (and the scrub drag did the same), making it
  impossible to seek inside the marked range without clobbering
  it. Range now only moves when the user drags the dedicated
  orange handle above the timeline.
- **Re-focusing the comment input re-syncs the IN point** to the
  current playhead, so adjusting the starting frame is just a
  matter of scrubbing and re-clicking the input.
- **Edit / Delete now appear on the guest's own comments.** The
  ownership check used `clientSessionId` (share-token id) but
  comments store `client:<browserId>` since 1.0.7+; the new
  helper accepts both, matching the server-side authorization
  that already worked.
- **New comments use the chosen guest name + instant rename.**
  Posting now carries the editable name to the server; renaming
  optimistically patches every existing row of the viewer in the
  same listing so the change is visible the instant Enter is
  pressed instead of flickering once the network reply lands.
- **Project cover endpoint** is admin-gated; the frontend fetches
  it through `apiFetch` + blob URL so the bearer token is
  honoured. Cards never flash the wrong-colour gradient before
  the cover loads — we render a neutral `bg-muted` underneath
  instead, and the gradient outline that bled out at hover is
  gone.
- **Single-video share — client-side fetches forward the signed
  params.** The share page used to scope correctly only on the
  initial SSR-style fetch; subsequent client refreshes pulled
  the whole project. Both `loadProject` and `fetchComments`
  now thread `v` + `sig` from `window.location.search`.
- **i18n keys** added for the new comment actions
  (`addReaction`, `moreActions`, `markResolved`,
  `markUnresolved`, `resolved`) so `next-intl` no longer throws
  `MISSING_MESSAGE` on the redesigned hover cluster.

## [1.1.1] - 2026-05-14

### Fixed

- **macOS emoji picker (Ctrl+Cmd+Space) now opens AND inserts**
  while writing a comment in the player. Two stacked bugs:
  1. The player's global keyboard shortcut for play/pause checked
     `e.ctrlKey && e.code === 'Space'` without excluding `metaKey`,
     so Ctrl+Cmd+Space matched the play/pause branch and
     `preventDefault()` killed the OS shortcut before macOS could
     even open the picker. Every Ctrl-based shortcut in both
     `VideoPlayer` and `VideoComparison` (Ctrl+Space, Ctrl+, / `<`,
     Ctrl+. / `>`, Ctrl+/, Ctrl+J, Ctrl+L) now also requires
     `!e.metaKey`, so any Cmd-augmented combo falls through to the
     OS.
  2. Even with the picker open, clicking an emoji did nothing.
     After instrumenting the textarea with every plausible event
     listener (`input`, `beforeinput`, `composition*`, `keydown`,
     `keypress`, `paste`) we confirmed that **Chrome on macOS
     Sequoia fires zero events for the system Apple Intelligence
     emoji picker** — the OS believes it inserted but no event
     ever reaches the page. Slack / Discord / Frame.io all ship
     their own picker for this reason, so we did the same.

### Changed

- **Re-focusing the comment input re-syncs the IN point.** If you
  clicked the textarea, then scrubbed the timeline to a different
  position, then clicked the textarea again, the IN marker used to
  stay at its original spot. Now it follows the playhead on every
  focus, so you can keep adjusting your starting frame just by
  re-clicking the input. Any user-defined OUT is dropped since a
  range anchored to a now-stale IN is more confusing than useful.
- **Comment range is now set ONLY by dragging the orange handle.**
  Clicking the timeline ahead of the IN point used to silently set
  the comment's OUT point (and the playhead-scrub drag did the
  same), which made it impossible to seek inside the marked range
  without accidentally clobbering it. Now those gestures just
  scrub like normal — the OUT only moves when you drag the
  dedicated orange handle above the bar.
- **Trim leading `00:` segments from every timecode display.**
  Short clips no longer waste pixels on the unused hours/minutes
  fields: a 4-second-23-frame timestamp now reads `04:23` instead
  of `00:00:04:23`, and a 1m23s clip reads `01:23:04`. The trim
  applies everywhere the timecode is rendered — comment badges,
  the range chip above the comment input, and the player time
  display below the video. Hours stay visible when the clip is
  actually an hour or longer.

### Added

- **In-app emoji picker.** A new smile-icon button sits next to
  the paperclip / mic icons under the comment input. Clicking it
  opens a Frame.io-style popover (floating via `position: fixed`
  so it doesn't push the sidebar around) with:
  - A **"Recently used"** row right under the search — picks are
    persisted in `localStorage` and survive reloads, so the
    emojis you actually use are always one click away.
  - Categorised emojis (Smileys, People & gestures incl. 🙏,
    Hearts, Work & video, Reactions) plus a search box.
  - Selecting an emoji inserts it at the current caret position
    via the textarea ref and restores focus + cursor.
  - ~500 hand-picked emojis shipped inline. No external deps.
- The native `input` / `compositionend` listener added in the
  previous fix attempt is kept in place — it's a no-op for the
  Sequoia picker (no events fire) but still useful insurance for
  legitimate IME inputs that might bypass React's `onChange`.

## [1.1.0] - 2026-05-14

In progress.

### Changed

- Clicking empty space in the folder grid now clears the current
  multi-select (Finder / Frame.io semantics). Clicks on a video
  card, a folder card, the floating selection toolbar, or any
  menu / dialog surface are excluded — only a click on genuinely
  empty grid space drops the selection.
- The **Upload Video(s)** button on the folder page top bar is
  now the solid primary-blue style (`variant=default`) instead of
  the neutral outline. It's the page's primary action, so it
  earns the emphasis; the other three (Download All / New Folder
  / Project settings) stay outline.
- The **video card footer** (the title + meta strip below the
  thumbnail) now has an explicit light-gray background
  (`bg-zinc-200 dark:bg-zinc-800`) instead of inheriting the
  card's base colour, so video cards read as clearly distinct
  from folder cards in the same grid. Uses concrete zinc shades
  rather than the (very subtle) `muted` token so the contrast
  is obvious in both light and dark mode.

### Changed — Action menu reorder + Duplicate

- Every action menu (right-click context menu, video kebab, folder
  kebab) is now organised into 4 visually-separated sections:
  1. **Download · Share**
  2. **Duplicate · Rename** (+ Split versions on video cards with
     more than one version)
  3. **Move up one folder · New Folder with selection**
  4. **Delete**
- New **Duplicate** action everywhere — creates a real file-level
  copy of every selected video and/or folder in the **current
  folder** with a `(1)`, `(2)`, … suffix appended to the name.
  Implemented via a new admin endpoint
  `POST /api/items/duplicate` that:
  - For each video group, copies the underlying storage file
    (via `downloadFile` → `uploadFile` streaming) for every
    version, creates new Video records with status=PROCESSING,
    and enqueues the worker to regenerate thumbnail / preview /
    storyboard from the freshly-copied original.
  - For image assets, marks the new record READY immediately and
    reuses the new original as its own thumbnail (no worker step).
  - For folders, walks the subtree depth-first and mirrors the
    structure under a freshly-minted parent folder.
- Share and Rename hide automatically at ≥ 2 selected (they
  don't make sense across a multi-select). Single-target sections
  collapse their separator when nothing renders, so the menu
  doesn't show empty dividers.

### Added — Multi-select on folder cards

- Folder cards now participate in the same Frame.io-style multi-
  select as videos. Each folder card gets:
  - A top-left checkbox (visible on hover or always when the
    selection is active), a primary ring when selected, and a
    click-to-toggle interaction in selection mode (clicking the
    card no longer drills into the folder while any items are
    selected — it toggles selection instead, mirroring VideoCard).
  - A bulk-aware kebab: at ≥ 1 selected, **New Folder with
    selection** and **Download** appear (the download path
    descends recursively into selected folders and gathers every
    video). At ≥ 2 selected, **Rename** and **Share** hide, and
    **Move up** / **Delete** swap to count-aware labels
    ("Move 3 up one folder", "Delete 3 items").
  - Right-click on a folder card auto-selects it (Finder
    semantics) and opens the context menu with the combined
    bulk actions.
- A new `selectedFolderIds` state runs in parallel with the
  existing `selectedVideoIds`. All bulk handlers
  (`handleDelete`, `handleMoveFolderUp`, `handleMoveVideoUp`,
  `handleNewFolderWithSelection`, `handleBulkDelete`,
  `handleBulkDownload`, `handleMoveVideoToFolder`,
  `handleDropOnFolder`) now branch on the **combined** count
  (`totalSelected = selectedVideoIds.size +
  selectedFolderIds.size`) so a mixed selection (videos AND
  folders) is treated as one batch.
- Bulk drag-and-drop crosses kinds: dragging a *selected* folder
  card onto a target folder moves every selected folder + every
  selected video group into the target in one pass. Same for
  dragging a *selected* video card. Dragging an unselected card
  still moves only that one (Finder semantics — selection stays
  untouched).
- "New Folder with selection" wraps mixed selections: the new
  folder ends up containing every previously-selected folder AND
  every previously-selected video group.
- "Download" recurses through selected folders client-side via
  the existing `/api/folders/[id]` endpoint, collecting the
  latest version of every video under the subtree, then triggers
  sequential browser downloads.
- The floating selection toolbar now reports the **combined**
  count ("3 items selected") instead of video-only ("3 videos
  selected").

## [1.0.10] - 2026-05-14

A polish + bug-fix follow-up to 1.0.9. Unifies the "Back" buttons
and top action bars across the project, folder, and player pages;
drops the redundant Shortcuts button; and fixes a handful of
image-asset and navigation bugs that surfaced once 1.0.9 was in use.

### Changed — Unified "Back" + top action bars

- The "Back to project" / "Back to Projects" buttons (folder page
  AND project root page) now use the unified neutral outline style
  + `min-w-[150px]`, and both just read **"Back"** with the arrow
  icon. They stay on the left, separated from the action group by
  the row's `justify-between`.
- The **project root page** top bar got the same treatment as the
  folder page: "New Folder" is hoisted out of the FolderBrowser
  breadcrumb row up alongside "Project settings". FolderBrowser is
  mounted with `hideHeaderActions` there too, driven through its
  imperative ref.
- In the video player header, the "All Videos" button (grid glyph)
  is now a plain **"Back"** arrow button too. The `backLabel`
  override — e.g. folder-share's "Back to folder" — still takes
  precedence when set.

### Added

- Right-clicking a video card now **auto-selects** it (Finder
  semantics): right-clicking a card that isn't part of the current
  selection replaces the selection with just that card, so the
  context menu instantly exposes Download / Move up / New Folder /
  Delete for it without ticking the checkbox first. Right-clicking
  a card that's already selected leaves the multi-select untouched.

### Removed

- The **"Shortcuts" button** is gone from the comment input area
  (both the normal and comments-disabled states). The keyboard
  hint ("press Enter to send") stays on wide sidebars; the
  shortcuts overlay was redundant.

### Fixed

- **Clicking a comment on an image no longer refreshes the page.**
  Image comments have no timeline, but clicking one still ran the
  seek path — and `handleSeekToTimestamp`'s "no `<video>` element"
  fallback (an image renders as `<img>`) did a full-page
  `window.location` navigation. Now: image assets short-circuit
  the seek entirely, image comments never render a timecode badge
  and don't seek on click, and newly-created image comments don't
  store a `timestampMs` at all.
- **Attachment + voice-recorder buttons now show in the admin
  comment box.** They were gated behind `allowClientAssetUpload`,
  which the admin share page never passed — so the paperclip and
  mic buttons silently never rendered for the admin. The admin
  share page now passes it explicitly: attaching files and
  recording audio is an admin capability, independent of the
  client-facing upload toggle.
- **Player "Back" button now returns to where you came from.**
  Previously, clicking "Back" while watching a video always dropped
  you on the in-page "Select a video" grid — which looks like the
  client-facing share view and isn't where an admin started. Now
  the player tracks how it was reached: if you opened the video by
  clicking a card on the admin folder / project page, "Back" leaves
  the share route entirely and returns to **that folder** (or the
  project root when there's no folder context). The in-page grid
  is still the "Back" target only when you genuinely picked the
  video from that grid. Everything stays on the admin side — it
  never bounces you out to the client view.
- The admin share/grid "Back to Project" button also reads the
  `folderId` from the share URL, so it returns to the originating
  folder instead of always jumping to the project root.

## [1.0.9] - 2026-05-14

The "bulk hygiene" release. The video kebab now understands the
selection, single-target actions disappear when they don't make
sense across a multi-select, and a brand-new **New Folder with
Selection** action turns a pile of selected clips into a tidy
folder in one click — with the name already in edit mode so you
can type the real name immediately.

### Added — Multi-select aware kebab

- Selecting 2+ videos and clicking **Delete** or **Move up one
  folder** from *any* card's kebab now applies the action to the
  whole selection, not just the card the kebab was opened on. The
  button labels swap to read "Delete N videos" / "Move N up one
  folder" so it's obvious you're acting on the selection.
- Selecting 2+ videos *hides* **Rename**, **Share video**, and
  **Split versions** from the kebab — those don't make sense
  across a selection.
- New **New Folder with Selection** kebab item. Shows up as soon
  as at least one video is selected. It:
  1. Creates a folder named `New Folder` (with a `(2)`, `(3)`
     suffix when there's already a sibling with that name) at the
     current location.
  2. Batch-moves every selected video's entire version group into
     it via the existing `PATCH /api/videos/batch` endpoint, so
     the move stays atomic.
  3. Mounts the brand-new folder card in **inline auto-rename
     mode** — the title swaps for an `<input>` with the placeholder
     name already focused and selected, exactly like Frame.io. Hit
     Enter or click away to commit; Escape reverts.

### Added — Bulk drag-drop into folder

- Dragging a card that's *part of* a selection of 2+ onto a folder
  now moves the **entire selection** in one batch call. Finder /
  Frame.io semantics: dragging a card that *isn't* in the
  selection still moves only that card, leaving your selection
  untouched.
- While a selected card is being dragged, every other selected
  sibling renders ghosted so it's obvious the whole batch is
  travelling together. Non-selected cards stay un-ghosted and
  available as stack-onto targets where the previous behaviour
  allowed it.
- The mouse cursor now carries a Frame.io-style **stacked
  preview** during a bulk drag: up to three thumbnails layered
  at slight rotational offsets with a blue count badge ("3") in
  the corner — so it's immediately clear how many videos are in
  flight. Built via a hidden DOM element passed to
  `dataTransfer.setDragImage` and torn down on the next tick.
- Re-enabled the HTML5 drag handle on video cards in selection
  mode. In 1.0.6 we'd intentionally disabled dragging once any
  card was selected to keep click-to-toggle behaviour predictable;
  with bulk drag-to-folder now in scope that guard had to come
  off. The HTML5 DnD API still distinguishes click from drag by
  mouse-move threshold, so single-click toggling continues to work
  as before.

### Added — Image asset support (MVP)

- Image uploads are now first-class citizens of FrameComment. JPG,
  PNG, WebP, and GIF files travel through the same upload pipeline
  as videos and appear in the same Frame.io-style grid. The file
  pickers + drag-and-drop drop zones accept the new extensions
  automatically.
- New `MediaType` enum (`VIDEO` | `IMAGE`) on the `Video` model
  (migration `20260514120000_add_media_type`) — defaults to `VIDEO`
  so every existing row is unchanged. The upload route detects the
  media kind from the request MIME (with a filename-extension
  fallback) and stamps the new column.
- The TUS upload-finish handler short-circuits for image uploads:
  no worker queue, no FFmpeg, no storyboard. The original image
  doubles as its own thumbnail (`thumbnailPath = originalStoragePath`)
  and the row jumps straight from UPLOADING to READY.
- Image cards in the grid swap the empty-state Film icon for a
  Photo icon, hide the duration badge and version badge, and skip
  hover-scrub entirely. The Frame.io thumbnail layout (cover image
  + comment count + selection checkbox + kebab) stays unchanged so
  videos and images read as a single grid.
- The player renders a plain `<img>` for image assets — no `<video>`
  element, no playback controls, no timeline below. Comments still
  work as text-only against the asset; annotations / timeline pins
  are intentionally out of scope for the MVP and will come later if
  needed.
- Re-uses every Frame.io-style affordance you already have: drag
  into folders, drag-to-stack, multi-select, bulk delete / move /
  download, trash, restore. None of those needed code changes.

### Changed — Unified top action bar (folder page)

- On a folder page, **Upload Videos**, **Download All**, **New
  Folder**, and **Project settings** now sit on a single row at
  the top of the page, all sized to `min-w-[150px]` so they read
  as one cohesive bar.
- All four buttons share the neutral outline style; the icon is
  the differentiator, not the colour. (A first pass tried distinct
  colours per action — blue/green/yellow/neutral — but the row read
  too noisy.)
- `FolderBrowser` gained a `hideHeaderActions` prop and a `ref`
  with an imperative handle (`openNewFolderDialog`, `downloadAll`).
  The folder page hides the inline buttons and drives the dialog +
  download flow via the ref, so there's no duplicated UI. The
  project root page is untouched — its `FolderBrowser` continues
  to render the inline buttons next to the breadcrumb.

### Added — Bulk actions in the right-click menu

- The right-click context menu now mirrors the video kebab when
  there's a multi-select active: **Move N up one folder**, **New
  Folder with N videos**, **Download N videos**, and **Delete N
  videos** show up at the top of the menu, above the usual Upload
  / New Folder block. Right-click and kebab are now at parity —
  pick whichever gesture you prefer.
- Both menus widened and switched to `whitespace-nowrap` so bulk
  labels ("Move 3 up one folder", "New Folder with 3 videos")
  sit on a single line instead of wrapping to two.

### Added — Inline rename on folder cards

- `FolderCard` gained `autoEditOnMount`, `onRenameCommit`, and
  `onAutoEditDone` props (1.0.9+). When `autoEditOnMount` is true
  the card mounts with the input focused + select-all'd. Commits
  PATCH `/api/folders/[id]` and clears the pending-edit flag on
  the parent so a sibling refresh doesn't retrigger the editor.
- While the input is focused, clicking the card no longer drills
  into the folder and drag is disabled so you can select text
  inside the input freely.

### Changed

- `VideoCard` accepts a new `bulkSelectionCount` prop. The kebab
  reads this number to decide which actions to show, which to
  rename ("Delete" → "Delete N videos"), and whether to surface
  the new folder action.
- `FolderBrowser.handleDeleteVideo` and `handleMoveVideoUp` now
  branch on `selectedVideoIds.size`: ≥ 2 routes through a bulk
  path that iterates the selection and refreshes once at the end;
  the single-card behaviour for 0–1 selected is unchanged.

### Notes

- No schema changes — every server-side route used by this
  release (`/api/folders` POST, `/api/videos/batch` PATCH,
  `/api/folders/[id]` PATCH, `/api/videos/[id]` DELETE) was
  already present in 1.0.8.
- The bulk semantics treat the *selection* as the source of
  truth. Clicking Delete from a card that isn't part of the
  selection still deletes the selection (not the clicked card)
  when 2+ are selected — this matches how Frame.io behaves and
  avoids accidentally adding/removing items from the selection
  through the kebab.

## [1.0.8] - 2026-05-14

The "safety net" release. Deleting an asset now drops it into a
30-day Trash, every confirmation prompt is a real modal, and the
ancient watermark feature is gone for good.

### Added — Trash (30-day soft delete)

- New `deletedAt: DateTime?` column on `Video` and `Folder` (migration
  `20260513120000_add_soft_delete`). Indexed so the cleanup query
  stays fast on large libraries.
- DELETE endpoints become soft-deletes by default. Pass
  `?permanent=1` to skip the bucket entirely (used by the Trash UI's
  Delete-permanently action and the cron). Folder soft-delete
  cascades to every descendant folder + every video inside the
  subtree so the whole subtree lands in Trash atomically.
- New routes:
  - `GET /api/trash` — every soft-deleted folder + video across the
    admin's scope, grouped by version, with thumbnails, parent
    location, `deletedAt`, and a precomputed `expiresAt`.
  - `POST /api/trash/{kind}/{id}/restore` — un-trash a folder or
    video group. When the original parent folder is itself in Trash,
    the item is re-parented to the project root so the user actually
    sees it after restore.
  - `POST /api/trash/empty` — permanently delete every soft-deleted
    item now.
- `src/lib/trash-cleanup.ts` centralises the hard-delete logic
  (storage file cleanup + DB row removal) and exposes
  `purgeExpiredTrash()` so the Empty Trash button and the cron share
  the same path.
- Worker cron (1.0.8+) — daily `setInterval` calling
  `purgeExpiredTrash()` to remove anything older than 30 days. Runs
  once at worker startup so a server that's been off for days
  catches up on first boot.
- New admin page at `/admin/trash` — Frame.io-style **collapsible
  tree** grouped by project. When a folder is trashed, every cascaded
  child (sub-folders + videos) nests inside it instead of cluttering
  the top level. Click the chevron to expand / collapse; arbitrary
  nesting depth is preserved. Each row has Restore + Delete-
  permanently buttons; "Empty Trash" in the header nukes everything.
- Top-bar nav adds **Trash** between Projects and Users so admins
  can reach it from any page.
- Every folder/video listing endpoint now filters `deletedAt: null`
  so trashed items never leak into the grids, share pages, mosaic
  previews, or item counts.

### Added — Split versions

- New **"Split versions"** action in the VideoCard kebab (1.0.8+).
  Surfaces only when the group has more than one version. Opens a
  Frame.io-style modal listing every version (thumbnail + label +
  filename + date) with checkboxes; picking one or more extracts
  them back out into standalone cards.
- New endpoint `POST /api/videos/split` performs the rename atomically:
  each extracted row gets a fresh group `name` derived from its
  `originalFileName` (extension stripped), with `" (2)"`, `" (3)"`
  suffixes to dodge collisions. Then it renumbers the donor group
  so the remaining versions stay `v1..vN` contiguous in `createdAt`
  order.
- Undoes accidental drag-to-stack: drop the wrong version onto a
  group? Split it back out without re-uploading.

### Added — Frame.io-style confirmation + share modals

- `ConfirmModal` (`src/components/ConfirmModal.tsx`) — generic
  confirmation dialog built on top of the existing Radix Dialog.
  `default` and `destructive` variants, optional spinner during
  long-running confirms.
- `ShareModal` (`src/components/ShareModal.tsx`) — Frame.io-clone
  share dialog. Big read-only link field with a `Copy` button that
  briefly flips to a green check, plus an explanatory caption.
  Falls back to `window.prompt` when the clipboard API is blocked.
- All in-app destructive flows now route through `ConfirmModal`
  instead of the OS `window.confirm`:
  - Delete on a video card (single + bulk in selection mode)
  - Delete on a folder card
  - Empty Trash + Delete-permanently in the Trash page
- All share flows now route through `ShareModal` instead of
  `alert("Link copied")`:
  - Share video (kebab on VideoCard)
  - Share folder (kebab on FolderCard)

### Fixed

- Grids refresh instantly after Delete / Restore / Move /
  drag-onto-folder / drag-to-stack / Split. Previously the user had
  to reload the page because the FolderBrowser was only being told
  to refresh by the parent (which in turn re-fetched a different
  endpoint than the one feeding `rootVideos`). All mutation handlers
  now call BOTH `fetchFolders()` (local refresh) and `onMutated()`
  (parent refresh) so it doesn't matter which surface is feeding the
  grid.
- The loading spinner on FolderBrowser no longer flashes after every
  mutation. `fetchFolders` accepts `{ silent: true }` to skip
  `setLoading(true)` on background refreshes; the parent folder
  page passes `silent: true` to its own `fetchFolder` when called via
  `onMutated`. Initial mounts and manual reloads still show the
  spinner.
- "Delete permanently" in Trash now wipes every version of a video
  group, not just the latest. `TrashItem.allIds` is wired through
  the page and the handler iterates the full list, then the row
  group disappears from the listing.

### Removed

- Watermark feature is gone. `getProcessingSettings` always returns
  `watermarkText: undefined`, so the FFmpeg drawtext filter is
  never applied. The legacy `Project.watermarkEnabled` /
  `watermarkText` / `watermarkPositions` / `watermarkOpacity` /
  `watermarkFontSize` columns stay in the schema for backward
  compatibility but are no longer consulted.

## [1.0.7] - 2026-05-13

The "Frame.io polish" release. Folders learn to upload whole trees,
cards grow real mosaic covers, anonymous reviewers stop collapsing
into a single "Client", and the admin player stays admin even when
its parent folder is shared.

### Added — Whole-folder drag-and-drop upload

- Drop an OS folder onto a project or sub-folder and FrameComment
  walks the tree via `webkitGetAsEntry`, filters to video extensions
  (mp4, mov, mkv, webm, avi, m4v, mxf, prores; hidden files like
  `.DS_Store` get dropped), and recreates the hierarchy as
  FrameComment folders before uploading each video into its matching
  destination. The "Upload Folder" picker in the empty-state dropdown
  also routes through the same path via `webkitdirectory`.
- `src/lib/folder-upload.ts` — `snapshotDataTransferEntries`,
  `walkSnapshotEntries`, `uniqueDirectoryPaths`,
  `createFolderHierarchy`, plus a shared video-extension whitelist.
  Snapshots happen synchronously in the drop handler because
  `DataTransferItem` references are invalidated as soon as the
  handler returns.
- `VideoUploadModal` learns `initialFilesWithFolders` so each pending
  upload remembers its own `folderId` override for the
  `POST /api/videos` call. `AdminVideoManager` exposes a new
  `triggerUploadWithFolderTree` imperative method.
- A global `framecomment:folders-changed` event makes the
  FolderBrowser refetch its sub-folder list immediately after a
  programmatic create, so the new folders appear in the grid without
  a manual refresh.

### Added — Frame.io-style folder cards

- Folder cards now render a full-width mosaic cover (`aspect-video`)
  instead of a small icon in the corner. The cover shows up to 4
  preview tiles arranged the same way Frame.io does:
  - 1 item → one full tile
  - 2 items → split 50/50 vertical
  - 3 items → 1 big left + 2 stacked right
  - 4 items → 2×2 grid
  Tiles are separated by a 4px gap that picks up the card background
  so the slices read as deliberate Frame.io seams.
- Item composition mixes sub-folder glyphs and video thumbnails:
  sub-folders take priority (up to 4), remaining slots fill with the
  most recent READY videos. So `1 sub-folder + 6 videos` reads as
  `[folder, v1, v2, v3]`; `0 sub-folders + 3 videos` reads as the
  3-cell mosaic.
- New `src/lib/folder-previews.ts` (`fetchFolderPreviewData`) fetches
  preview tiles + corrected item counts in a single round trip for
  every folder. The "N items" label now counts *video groups* (one
  per distinct `name`), not raw rows — so a folder holding
  `1 sub-folder + 1 video with 3 versions` reads as "2 items", not 4.
- Both `/api/folders` (root) and `/api/folders/[id]` (sub-folders)
  emit `previewItems` + `itemCount`. The public folder share at
  `/share/folder/[slug]` now reuses the same FolderCard component
  (kebab hidden for clients) so reviewers see the same large mosaic
  as admins.

### Added — Numbered guest reviewers + deterministic colours

- `Client 1` / `Client 2` / `Client N` labels for anonymous viewers
  on a share link, indexed in first-comment-time order across the
  whole project. Implemented via `buildGuestSessionIndex` in
  `comment-sanitization.ts`, applied in:
  - `GET /api/share/[token]/comments`
  - `POST /api/comments` (both the listing GET and the create
    response, so the UI doesn't flash back to plain "Client" after
    each new post)
  - `GET /api/projects/[id]` (admin view)
- Per-tab `framecomment.clientId` UUID in `sessionStorage` (not
  `localStorage` — Chrome incognito windows share a private
  `localStorage` jar). The browser sends it as
  `X-Framecomment-Client-Id` on every POST/PATCH/DELETE to
  `/api/comments`, and the server uses it as the authoritative
  `editorSessionId` (`client:<uuid>`) so two anonymous viewers on
  the same public IP stay distinguishable. Edit/delete authorization
  accepts both the new `client:<uuid>` and legacy `none:<ip>` forms
  for backward compatibility.
- `getUserColor` now snaps "Client N" labels to a deterministic slot
  in the receiver palette (`RECEIVER_PALETTE[(n-1) % 20]`), so Client
  3 is the same colour on every browser regardless of registry load
  order. Used by sidebar avatars, timeline marker dots, and tooltips.

### Added — Smaller, opaque timeline markers

- Comment dots on the timeline are now solid-filled circles (saturated
  500-tier fills, white initials, thin `ring-black/40` outline) instead
  of translucent pastel bubbles. Sized down to `w-4 h-4 sm:w-[18px]
  sm:h-[18px]` to match Frame.io. The mini-avatars in the marker
  tooltip get the same solid treatment.

### Added — Move-up, drag-into-folder, share-this-video

- "Move up one folder" menu item on both VideoCard and FolderCard.
  Videos / folders inside a top-level folder bubble up to the project
  root via `PATCH /api/videos/batch` (`folderId` may now be null) or
  `PATCH /api/folders/[id]`. The button is hidden only at the project
  root, where there is nothing above.
- Drag-and-drop a video card onto a folder card to move the whole
  version group at once. `/api/videos/batch` PATCH now accepts an
  optional `folderId` (string | null) and validates that the target
  folder belongs to the same project. FolderCard lights up with a
  primary-ring affordance whenever any video is being dragged.
- "Share video" item in the VideoCard kebab — copies a deep-link to
  the project share with `?video=NAME&folderId=...` so the recipient
  lands straight on this video in the public player. Clipboard fallback
  uses `window.prompt` when the clipboard API is restricted.
- Project root grid now displays root-level videos (those moved up
  out of folders). `/api/folders?parentFolderId=root` returns
  `{ folders, videos }` with thumbnails/previews tokenised the same
  way as the folder GET; shared enrichment lives in
  `src/lib/folder-video-enrichment.ts`.

### Added — Player + share polish

- ArrowLeft / ArrowRight on the player step one frame at a time
  (falls back to ~30 fps when metadata isn't loaded yet, auto-pauses
  on first keypress, ignored while typing in an input).
- Sort dropdown on the projects dashboard is now a real dropdown
  (A-Z / Z-A); legacy Status / Due-Date entries removed.
- Public share folder page kebab is hidden for clients (no Rename /
  Share / Delete / Move up).
- "All Videos" button keeps its label when the player is opened from
  a folder share, but uses `router.back()` so admin returns to the
  admin folder browser instead of being kicked into the public share
  folder page. Title flyout + version dropdown are scoped to the
  source folder when one is present.

### Removed

- Calendar and Clients items in the admin top navigation. The
  underlying pages remain on disk; they just aren't linked anymore.

### Fixed

- Folder drag-drop with sub-folders no longer fails silently —
  the entry walk now snapshots `FileSystemEntry` objects inside the
  synchronous drop handler so awaits across the recursion don't
  invalidate the browser's drag references.
- `Move up one folder` on a video sitting in a top-level folder now
  succeeds, sending the group to the project root (`folderId = null`).
- Admin who clicks a video from a folder browser stays in the admin
  player (`/admin/projects/[id]/share?video=...`) instead of being
  bounced into the public share URL — preserves their delete/rename
  privileges and admin badges.
- Folder kebab and folder cover were sharing a stacking context with
  the page header; the dropdown now sits above any later page
  content (header gained explicit `relative z-50`).
- Comment delete no longer surfaces "Video not found" for stale rows
  — a 404 on one of the version ids is now treated as already gone
  and the listing refreshes so the ghost card disappears.
- POST `/api/comments` response now carries the same `Client N`
  guest index as the GET, so the UI doesn't briefly flash back to
  plain "Client" right after submitting.

## [1.0.6] - 2026-05-12

The "Frame.io parity" release. Projects become folders, folders become
real, videos stack as versions, and the whole admin grid is rewritten
to look + feel like Frame.io.

### Added — Folder tree inside projects

- New `Folder` model with self-referencing parent, project-scoped slugs,
  per-folder share `authMode` (NONE / PASSWORD; OTP deferred). Migration
  `20260512141041_add_folder_hierarchy`.
- Full CRUD API:
  - `POST /api/folders`, `GET /api/folders` (project root)
  - `GET/PATCH/DELETE /api/folders/[id]` with cycle detection, encrypted
    share password, cascade subfolder delete, `SetNull` for videos on
    folder delete.
  - `POST /api/videos/[id]/move` to drop a video into a folder.
- Public folder share endpoints:
  - `GET /api/share/folder/[slug]` with NONE / PASSWORD auth, share token
    issuance, descendant gating.
  - `POST /api/share/folder/[slug]/verify` with Redis lockout, security
    events, constant-time password compare.
- Admin folder browser UI: breadcrumb, drag-drop to move folders
  between levels, Frame.io-style right-click context menu (Upload Asset,
  Upload Folder, New Folder, New Restricted Folder).
- Public folder share page at `/share/folder/[slug]` renders the same
  `VideoCard` the admin uses — same size, version badge, comment
  count, duration, hover-scrub, uploader + date. Kebab is hidden.

### Changed — Frame.io-style dashboard

- Projects dashboard redesigned: each tile shows a deterministic gradient
  cover (HSL hashed from project id), lock overlay for password-protected
  projects, project name + folder count + total size (MB/GB/TB) +
  "Updated 2h ago", per-project kebab (Settings / Analytics / Copy share
  link / Archive / Delete). "+ New Project" tile lives at the end of the
  grid. `/api/projects` returns `folderCount` and `totalSize`.
- Project page collapses to a single folder grid: removed the right
  sidebar with status badge, client info, share link, project actions
  card. Project-level actions move into a top-bar ⋮ kebab next to
  Project Settings.
- Status tag (IN REVIEW / APPROVED / ARCHIVED / SHARE_ONLY) removed from
  the dashboard cards and from the project page sidebar — the lock
  overlay on the tile and the kebab's actions cover the same ground.
- "Create New Project" modal trimmed: Description, Company Name, Name,
  Email, Share Only fields gone. Authentication Method dropdown gone —
  it's now Password only by default. Require Authentication is
  unchecked by default.
- Filter chip on Projects Dashboard removed. The grid always shows
  every project, regardless of status.
- Stats bar above the dashboard (Projects / Videos / Visits / Downloads)
  removed.

### Added — Frame.io VideoCard

- New `VideoCard` component matching `FolderCard`'s rhythm: aspect-video
  cover, version badge top-right, comment count + duration overlays
  along the bottom, name + uploader + date subtext, kebab with
  Rename / Delete. Covers and folders sit in the same uniform grid
  inside `FolderBrowser`.
- Hover-scrub: every VideoCard preloads a tiny **storyboard sprite-
  sheet** (10×10 grid of 192×108 cells, ~50–150 KB) generated by a new
  FFmpeg pass in the worker. CSS `background-position` shifts cells as
  the cursor moves left-to-right — instant frame-accurate scrub, no
  network round-trip per frame. Falls back to seeking a 720p preview
  for legacy rows. Migration `20260512190000_add_video_storyboard`.
- `originalFileName` is preserved exactly on upload (no rename when
  filenames collide — instead we suffix the displayed name `(2)`,
  `(3)` etc., file-system style). Admin downloads use the original
  filename verbatim; client downloads on unapproved videos still use
  the obfuscated `ProjectTitle_quality.ext` form.
- Per-video uploader tracking via `Video.createdById` (migration
  `20260512175022_add_video_created_by`). The folder GET surfaces it as
  `createdBy` for the card subtext.

### Added — Frame.io versioning

- Every new upload starts as `v1` in its own group. Filename collisions
  no longer auto-stack — they get `(2)`, `(3)` suffixes instead.
- **Drag a video onto another video** to stack: the source's whole
  group is renumbered `targetMax+1, +2, …` and renamed to the source's
  filename (Frame.io convention: the freshly added video drives the
  display name of the stack). Comments stay attached to each
  `Video` row — switching to `v1` in the player dropdown shows v1's
  comments. New endpoint `POST /api/videos/[id]/stack` runs the
  whole renumber inside one Prisma transaction.
- Player header (ThumbnailReel) now displays the SELECTED version's
  original filename instead of the group name, matching Frame.io's
  per-version display.
- The duplicate v1/v2/v3 button row below the player is gone — the
  top-bar dropdown is the sole version surface.

### Added — Multi-select + bulk download

- Always-visible checkbox top-left of each VideoCard. Selecting one
  enters "selection mode" — clicking anywhere on another card toggles
  its selection without opening the video.
- Floating action bar (bottom-center) when items are selected: count,
  Clear (X), Download, Delete. Bulk download iterates the selected
  videos through `POST /api/videos/[id]/download-token` with a short
  delay between hits to defeat the popup blocker.
- "Download All" button next to "New Folder" pulls every video in the
  current folder.

### Added — Upload UX

- Frame.io empty state in folders: dashed drop zone with cloud icon,
  "Drag files and folders to begin." text, Upload button with a
  dropdown for **Upload files** / **Upload folder**
  (`webkitdirectory`).
- Drag-drop file upload works **anywhere** in the folder (empty or
  populated) thanks to a container-level handler + overlay.
- Drag-drop uploads now auto-start the pipeline and the modal
  auto-closes when every seeded file finishes — no more "Start
  Upload" click for drag-drop flows. The modal only stays open on
  error so the user can see what went wrong.
- New uploads land in the correct folder (the `folderId` now flows
  through `POST /api/videos` and is validated server-side).
- "Generating thumbnail…" placeholder + spinner inside the cover
  while the worker is still processing the upload. Replaced by the
  real thumbnail automatically — the folder page silently polls
  every 4s while any video is in `UPLOADING` / `PROCESSING`.

### Fixed

- `/api/folders/[id]` no longer 500s once a folder contains uploaded
  videos. `Video.originalFileSize` (BigInt) is serialised to string
  before `NextResponse.json`.
- Auto-polling on the folder drill page no longer flashes the
  full-screen "Loading…" view on every tick — `fetchFolder` accepts a
  `silent` option used by the poll loop.
- Worker dev script switched to `tsx watch` so schema / handler
  changes are picked up automatically (`npm run worker:dev`).
- Defensive folder GET surfaces the real Prisma `detail` error in the
  response body during 1.0.6 rollout so an un-migrated DB doesn't
  reduce to a generic "Failed to load folder".

### Removed

- Videos can no longer live at the project root. The project page is
  exclusively a folder grid; uploads happen inside folders. Existing
  root-level videos are not deleted but are not surfaced in the UI;
  use the API or move them into a folder by re-upload.
- Status badges (IN REVIEW / APPROVED / SHARE_ONLY / ARCHIVED) hidden
  from the admin dashboard and project sidebar surfaces.

## [1.0.5] - 2026-05-08

### Added

- **Range comments via the timeline.** Clicking the comment input
  captures the current playhead as the comment's IN point and paints
  a yellow bracket on the timeline plus a draggable handle above it.
  Pull the handle to the right (or click later on the track) to set
  the OUT point — the range is shown as a yellow bar and as an inline
  chip in the input (`[clock 02:19 → 02:24 ×]`). Drags snap to whole
  frames so it's easy to land on clean cuts. The video scrubs along
  with the drag so the user sees the exact frame the OUT lands on.
  Submitting the comment posts a comment with `timecodeEnd` set; the
  X on the chip clears the whole range.
- **Edit a comment's range.** Clicking Edit on a saved comment
  re-paints its IN/OUT range on the timeline with the same draggable
  handle. Adjusting the handle changes the comment's duration; the
  new `timecodeEnd` is sent in the `PATCH /api/comments/[id]` body
  alongside the new content. The PATCH schema now accepts optional
  `timecode` and `timecodeEnd`.
- **Copy / paste comments between versions.** Three-dot menu in the
  top-right of the comments sidebar (Frame.io-style) with two
  actions: **Copy comments** stores the active video's comments in a
  per-project localStorage clipboard; **Paste comments** POSTs each
  one against the currently-selected video, so a v1 → v2 review can
  re-use the same notes without typing them again. Copies text + IN/OUT
  range. Attachments and annotations are skipped in this MVP.
- **Resizable comments sidebar.** A thin drag handle on the left edge
  of the sidebar lets the user widen or narrow it on demand. Width
  persists in localStorage per project, clamped to 280px..55vw.
  Double-click the handle to reset to the default. Active only from
  the `lg` breakpoint up — on mobile the sidebar still stacks below
  the player.

### Changed

- **Frame.io-style flat-list comments.** The boxed card wrapper
  around each comment (border, shadow, large padding) is gone — the
  sidebar now reads as a flat conversation feed: small avatar, bold
  name + small timestamp + sequence number on a single header row, a
  compact yellow timecode chip, body text, and a minimal action row
  (Reply / pencil / trash). Replies inherit the same compact
  treatment.
- **Input placeholder reads "Leave your comment…".** Replaces the
  generic "Type your message…" so the call-to-action matches the
  product domain.

### Fixed

- **Horizontal scrollbar in the comments sidebar at xl widths.** The
  per-comment action row used to wrap when the sidebar narrowed
  below ~300px, producing a horizontal scrollbar at typical laptop
  resolutions. Edit / Delete labels now collapse to icons below `2xl`
  with hover tooltips, the gap is tighter, and the messages
  container uses `overflow-x-hidden` as a backstop.

### Internal

- New `PATCH /api/comments/[id]` schema accepts optional
  `timecode` / `timecodeEnd` (validated as proper SMPTE-style strings)
  so range edits land in the same request as the content edit.
- New `commentRangeStateChanged` window event broadcasts the pending
  IN/OUT range to whichever component owns the timeline; new
  `setCommentOutPoint` event flows the other direction (timeline drag
  → state holder).
- New `commentEditStart` / `commentEditCancel` window events
  coordinate edit-mode range editing between MessageBubble and
  CommentSection without prop drilling.
- New components: `CommentsKebabMenu`, `ResizableSidebar`. New
  utility: `src/lib/comments-clipboard.ts`.

## [1.0.4] - 2026-05-06

### Changed

- **Frame.io-style player layout.** The control bar and timeline now sit
  *below* the video in normal flow, on a black background that visually
  extends the video frame. The bar is permanently visible — the
  previous mouse-activity-based auto-fade is gone, and the video itself
  no longer has chrome painted on top of frames during playback.
- **Reorganised control bar.** Three sections, left → right: *transport*
  (play/pause, frame-by-frame on desktop, **playback speed selector**,
  volume) │ *time* (current / total) │ *quality badge* (HD/SD/4K,
  read-only) and *fullscreen*.
- **Top bar shows the filename and a version chip.** Replaces the older
  prev/next + "1/N" counter — that was just an ordinal and didn't tell
  you which file you were on. Clicking the chip opens a dropdown
  listing every version of the active video (newest first, with
  approval ticks). Selecting a version dispatches a
  `selectVideoVersion` window event that VideoPlayer picks up to swap
  streams in place. To switch to a *different* video, the user goes
  back to the All-Videos grid.
- **Bottom info strip is hidden.** The legacy filename + Approve + Info
  + Download row that sat under the player has been hidden — the
  filename now lives in the top bar, and Approve/Info will move into
  the top-right of the title bar in a follow-up.
- **Comments sidebar narrowed.** Width caps moved from 30% / 25% to
  **30% / 22% / 18%** across lg / xl / 2xl, with a 280px floor. Closer
  to Frame.io's proportions and gives the player more room.
- **Side-by-side layout from `lg`** (was `xl`). On a 1200px laptop or
  Nest Hub-style 1024×600, the comments no longer stack below the
  player and squeeze the video to ~70px tall.

### Added

- **Playback speed popup** (`PlaybackSpeedMenu`) with discrete steps
  **0.5 / 0.75 / 1 / 1.25 / 1.5 / 2 / 4 / 8**. Triggered by the small
  `1.0x` button in the control bar. Active step is highlighted; click
  sets `HTMLVideoElement.playbackRate`. Closes on outside click or
  Escape.
- **Mobile player matches the video's natural aspect ratio.** On
  phones, the wrapper now uses a CSS variable
  (`--video-ar = ${width}/${height}`) so a 9:16 portrait clip renders
  tall and a 16:9 landscape clip renders short. `max-h-[70vh]` keeps
  very tall portraits from monopolising the viewport, leaving room
  for controls and a peek at the comments.

### Fixed

- **Voice recorder UI overflowed the comments sidebar at narrow
  widths.** Both the recording-in-progress state (live waveform +
  duration + stop) and the post-record preview (audio + cancel +
  confirm) used `inline-flex` with fixed widths and pushed the Send
  button off the edge. They now use `flex flex-1 min-w-0` and the
  waveform / native audio control fluidly resize.
- **Voice recorder takes the full input row while active.** Sibling
  icon buttons (draw, paperclip) hide while recording or previewing
  via a new `onActiveChange` callback, so the recorder UI is no longer
  cramped.
- **Inline microphone-device picker removed from the comment row.**
  The row was overflowing on narrow sidebars; matches the Frame.io /
  Slack pattern of "use the OS default; switch in Settings".
- **Saved voice attachments now show a play button.** Chrome was
  collapsing the native &lt;audio&gt; element to just a 3-dot menu
  when squeezed below ~150px. The audio attachment row is now stacked
  (player on top, file size underneath) so the player gets the full
  width.
- **Comment action row no longer wraps awkwardly.** Edit and Delete
  collapse to icon-only with hover tooltips below `xl`, so
  `Reply [pencil] [trash]  #1` fits on a single tidy line at typical
  sidebar widths. Labels return at `xl+`.
- **"Feedback & Discussion" title** truncates with ellipsis instead
  of wrapping onto two lines on narrow sidebars.
- **"Press Enter to send & Shift+Enter for new line" hint** is hidden
  below `2xl` (the Shortcuts button covers the same ground; the hint
  was wrapping awkwardly at narrow widths).
- **Comments expanded by default on mobile.** Was hidden behind a tap
  on the section header; the user explicitly wanted Frame.io-style
  "video centred, comments below, no extra step".
- **Player layout no longer clips the control bar** at smaller
  windows. Switched to a fully-responsive `flex` column where the
  video wrapper uses `flex-1 min-h-0` (and `object-contain` on the
  &lt;video&gt; tag) and the control bar is `flex-shrink-0`. Total
  stack always fits the viewport from `lg+`.

### Internal

- New `playbackSpeed` / `onPlaybackSpeedChange` /
  `resolvedPlaybackQuality` props on `CustomVideoControls`.
- New `activeVideoId` prop on `ThumbnailReel`, plumbed through both the
  public share page and the admin share page via `onVideoStateChange`.
- New `selectVideoVersion` window event consumed by `VideoPlayer`.
- New `onActiveChange` callback on `VoiceRecorderButton`.
- Several layout breakpoint thresholds bumped from `xl:` to `lg:` so
  the desktop layout activates at 1024px instead of 1280px.

## [1.0.3] - 2026-05-06

### Added

- **Delete your own comments and replies.** A trash-can button now appears
  next to each comment for both admins and the original author. Authors
  are matched server-side via the per-share-session id stored at comment
  creation, so the same browser that wrote a comment can delete it later.
  `DELETE /api/comments/[id]` was extended to accept author session match
  in addition to admin auth.
- **Click a comment to jump the playhead.** Clicking anywhere on a
  comment bubble in the sidebar now seeks the video to that comment's
  exact moment, not just clicking the small clock badge.
- **Sub-second seek precision (`timestampMs` column).** Comments now
  store the millisecond-accurate moment they were left at, in addition
  to the frame-quantised `timecode` string used for display. Click-to-
  seek lands the playhead exactly where the user paused, instead of on
  the nearest frame boundary (which lost up to ~21ms at 24fps). Legacy
  comments without `timestampMs` fall back gracefully to the timecode-
  derived seconds. Migration: `20260505172906_add_comment_timestamp_ms`.
- **Frame.io-style timeline markers.** Comment markers on the player
  timeline are now small fully-opaque coloured notches sitting on the
  track itself, with a separate row of identity chips (initials avatars)
  rendered immediately below. Click + hover behave like before — seek,
  scroll-to-comment, tooltip — but the markers no longer fight visually
  with the playhead.

### Fixed

- **Voice-only comments rejected with a misleading "too long" error.**
  `validateCommentLength` treated empty content as "too long" and
  surfaced a 10,000-character ceiling error when posting an audio-only
  comment. Empty content is now valid at the helper layer; the upstream
  zod refinement still requires *something* (text, attachment, or
  annotation) before the request is accepted.
- **"Only admins can delete comments" alert blocked authors from using
  Delete.** A leftover client-side guard in `useCommentManagement` was
  tripping before the request reached the server. Removed; authorisation
  is now exclusively server-side. Also removed a duplicate `confirm()`
  prompt — the dialog now fires once.
- **Share session revocation could permanently lock `authMode=NONE`
  projects.** For NONE-mode projects the share `sessionId` is
  deterministic (`none:<projectId>:<ip>`); a stale `revoked:share_session:*`
  Redis entry would reject every freshly-issued JWT, leaving the player
  stuck on "Loading video…" with no way to recover via reload.
  `verifyShareToken` now skips session revocation for NONE-mode tokens
  (token-level revocation still works for surgical kills).
- **Admin couldn't preview unapproved videos when transcoding was
  skipped.** The admin share page only requested an `original` token as
  a fallback if `video.approved === true`, which combined with
  `skipTranscoding=true` (no 720p/1080p/2160p variants) left every
  stream URL empty until approval. The fallback is now unconditional —
  the admin endpoint already enforces admin auth, so the original is
  never exposed past the studio.

### Internal

- New `Comment.timestampMs Int?` column (nullable, backward-compatible).
- `verifyShareToken` no longer consults `isShareSessionRevoked` for
  `authMode=NONE` JWTs.
- Diagnostic scripts in `scripts/` (`debug-video-state.ts`,
  `debug-share-token.ts`, `clear-share-session-revocation.ts`,
  `redis-inspect.ts`) for reproducing the share/Redis lockout offline.

## [1.0.2] - 2026-05-04

### Added

- **Edit your own comments and replies.** A pencil "Edit" button now appears
  next to each comment for the original author and for admins. The new
  endpoint is `PATCH /api/comments/[id]`. Authorization is enforced via a
  per-share-session id (admins can override).
- **Voice messages on comments.** A new microphone icon next to the
  attachment paperclip records audio (up to 5 minutes) and attaches it to
  the comment. Includes a live waveform during recording, an inline audio
  player on saved comments, and a microphone-device picker for users with
  multiple inputs.
- **New annotation shapes — arrow, line, rectangle.** The comment drawing
  tools used to be freehand-only; you can now drop arrows, straight lines,
  and rectangles on top of any frame. Arrows scale with drag length so a
  short arrow stays delicate and a long arrow gets visibly thicker.
- **Inline annotation toolbar.** The drawing toolbar is now rendered inside
  the comment input row (Frame.io-style), so picking a tool/colour and
  reviewing your sketch happens without leaving the comment area. The video
  is no longer dimmed while drawing.
- **Single back arrow replaces the old Cancel/Done pair.** Pressing back
  commits the drawing if any shapes exist, otherwise cancels. Pressing
  Send (or Enter) while drawing now auto-commits the drawing first, so you
  can post in one click without a separate finish step.
- **Click-to-pin annotation.** Clicking a comment in the sidebar surfaces
  its drawing on the video and seeks to its timecode. Drawings stay strictly
  bound to their comment's timecode — they appear when the playhead reaches
  the frame and disappear once it moves on.
- **Image attachments render as previews + click-to-zoom lightbox.** Image
  files attached to comments now show as a small grid of thumbnails inline.
  Clicking a thumbnail opens a full-screen lightbox; Esc / outside-click
  closes it. Non-image attachments keep the existing download row.
- **Submit without text.** Comments containing only an attachment, voice
  message, or annotation can now be posted with an empty text body. We no
  longer auto-fill placeholder text such as `Attachments uploaded #1` or
  `Drawing annotation`.
- **Annotation colour palette restricted to 3.** The toolbar now offers
  red / orange / green only, mapped to a clearer shared meaning across
  reviewers (problem / note / approved). Existing annotations with other
  colours continue to render correctly.
- **Cmd+Z / Cmd+Shift+Z redo support.** The drawing surface now keeps both
  an undo and a redo stack, with the standard keyboard shortcuts.

### Changed

- **Localisation reduced to English.** Dutch (`nl`) and German (`de`)
  translation bundles have been removed. The single-language language
  switcher is hidden automatically when only one locale is available.
- **`Permissions-Policy` allows microphone for the comment recorder.**
  Camera and geolocation remain disabled.
- **Stricter annotation render gating.** Drawings on saved comments only
  render while the playhead is inside the comment's timecode window.
  Pending (just-drawn) drawings render on a slightly more generous window
  while the user is still composing their comment.

### Fixed

- **Annotations were silently dropped server-side.** The validation schema
  for `Comment.annotations` only accepted the legacy `freehand` shape; the
  new `arrow`, `line` and `rectangle` shapes were stripped during request
  parsing and never persisted. Schema is now a discriminated union over
  all four shape types.
- **`audio/webm` was rejected by the asset uploader.** Browser voice
  recordings produce `audio/webm` (Chrome/Firefox) or `audio/mp4` (Safari);
  both are now allowed extensions and MIME types.
- **PostgreSQL 18 fresh-install error revisited.** Already pinned in 1.0.1
  for the project compose files; the TrueNAS catalog template now also
  pins `PGDATA` to `/var/lib/postgresql/data`.

### Improved (developer experience only — no production impact)

- New `npm run worker:dev` is registered as a script alias.
- Added a configurable preview-LUT path via `PREVIEW_LUT_PATH` for local
  development outside Docker.
- Inline TUS auth header added to the voice recorder upload path so it
  authenticates the same way attachment uploads do.

### Internal

- New `editorSessionId` column on `Comment` (Prisma migration
  `20260504184125_add_comment_editor_session_id`). Stores the share-token
  session id of the original author so they can edit their own comment
  later from the same browser.
- New `AnnotationProvider` React context wraps the share and admin share
  pages. Drawing state, mode, and pending-annotation lifecycle are now
  shared between `VideoPlayer` and `CommentInput` via context instead of
  window events alone.

## [1.0.1] - 2026-05-04

### Removed

- **Client-facing onboarding tutorial.** New share links no longer trigger a
  `driver.js`-based "Welcome / This page lets you watch videos…" walkthrough
  for clients. The `<ShareTutorial>` component is no longer rendered on the
  public share page, and the per-project default for `showClientTutorial` has
  been flipped from `true` to `false` for newly created projects.

### Fixed

- **Postgres 18 fresh-install failure.** Postgres 18 changed its default data
  directory layout (`PGDATA` now points at `/var/lib/postgresql/<major>/docker`
  instead of `/var/lib/postgresql/data`), which made fresh installs against an
  empty `/var/lib/postgresql/data` mount fail with *"unused mount/volume"*. We
  now pin `PGDATA` to the legacy path in `docker-compose.yml`,
  `docker-compose.truenas.yml`, `docker-compose.unraid.yml`, and the TrueNAS
  catalog template. Existing 1.0.0 installs are unaffected.

### Improved (developer experience only — no production impact)

- **`npm run worker:dev`** new script that loads `.env` (or `.env.local`) before
  starting the worker, so local-dev runs of the worker pick up `STORAGE_ROOT`,
  `DATABASE_URL`, etc. without manual env exports.
- **CSP relaxed in development mode** — `'unsafe-eval'` and `'unsafe-inline'`
  are added in dev so React Refresh / Turbopack work without console errors.
  Production CSP is unchanged (strict nonce-based policy).
- **`PREVIEW_LUT_PATH` env var** — overrides the hard-coded `/usr/share/ffmpeg/previewlut.cube`
  so the worker can find the LUT file when running natively on a developer's
  machine. Default unchanged in Docker.
- **`docs/DEV-LOCAL.md`** added with a step-by-step local-development guide.

## [1.0.0] - 2026-05-02

### Initial release

FrameComment 1.0.0 is the inaugural release of this project. It is a friendly
fork of [ViTransfer 1.0.2](https://github.com/MansiVisuals/ViTransfer) by
[MansiVisuals](https://github.com/MansiVisuals), licensed under AGPL-3.0-only.
All upstream functionality is preserved; the project has been rebranded and
re-packaged for independent distribution and a new release cycle.

### Changed

- **Project rename** — every occurrence of `ViTransfer` / `vitransfer` /
  `VITRANSFER` has been replaced with `FrameComment` / `framecomment` /
  `FRAMECOMMENT` across source, configuration, documentation, translations
  (en, nl, de), Docker / Quadlet manifests, GitHub Actions workflows, and the
  PWA manifest.
- **Docker image** — the published image moves from `mansivisuals/vitransfer`
  (and the older `crypt010/vitransfer`) to `dragosonisei/framecomment`.
- **Repository home** — the canonical source repository is now
  `https://github.com/DragosOnisei/FrameComment`.
- **Author / maintainer metadata** in `package.json` updated to Dragos Onisei
  &lt;dragosonisei@gmail.com&gt;. License remains AGPL-3.0-only.
- **Quadlet unit files** renamed from `vitransfer-*.{container,network}` to
  `framecomment-*.{container,network}`.

### Added

- **Attribution** — a `NOTICE` file documenting the upstream attribution and
  AGPL-3.0 obligations, plus a "Credits & Attribution" section in the README
  and a discreet upstream link in the in-app footer.
- **TrueNAS SCALE app catalog skeleton** — `truenas-catalog/framecomment/`
  containing the chart layout (`app.yaml`, `questions.yaml`, `templates/`,
  `metadata.yaml`, `README.md`) so FrameComment can be installed via a custom
  TrueNAS SCALE catalog while we work toward a fully polished chart in 1.1.x.
- **Release tooling** — `docs/RELEASING.md` with a documented SemVer + GitHub
  Releases flow, plus a GitHub Actions workflow that builds a multi-arch
  Docker image and publishes a GitHub Release on tag push (`v*`).

### Removed

- Donation / sponsorship links to the upstream author have been removed from
  the README, in-app footer, and wiki. (The legal AGPL-3.0 attribution to
  MansiVisuals is preserved.)

### Notes for users coming from ViTransfer

- The application schema, environment variables, and HTTP routes are
  unchanged in 1.0.0; an existing ViTransfer install can be migrated by
  swapping the Docker image and updating `container_name` references.
- The configuration variable prefixes (e.g. database name defaults, network
  names) have been renamed; review `docker-compose.yml` and your `.env`
  before upgrading. Detailed migration notes will be added in 1.0.1.

[Unreleased]: https://github.com/DragosOnisei/FrameComment/compare/v1.0.5...HEAD
[1.0.5]: https://github.com/DragosOnisei/FrameComment/compare/v1.0.4...v1.0.5
[1.0.4]: https://github.com/DragosOnisei/FrameComment/compare/v1.0.3...v1.0.4
[1.0.3]: https://github.com/DragosOnisei/FrameComment/compare/v1.0.2...v1.0.3
[1.0.2]: https://github.com/DragosOnisei/FrameComment/compare/v1.0.1...v1.0.2
[1.0.1]: https://github.com/DragosOnisei/FrameComment/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/DragosOnisei/FrameComment/releases/tag/v1.0.0
