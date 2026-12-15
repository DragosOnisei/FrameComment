'use client'

import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { Video, ProjectStatus, Comment } from '@prisma/client'
import { Button } from './ui/button'
import { AlertTriangle, CheckCircle2, GitCompareArrows, Loader2, Music } from 'lucide-react'
import CustomVideoControls from './CustomVideoControls'
import { PLAYBACK_SPEEDS, nearestSpeedIndex } from './PlaybackSpeedMenu'
import { prefersNativeHls } from '@/lib/native-hls'
import {
  advanceShuttle,
  formatSpeedFactor,
  isSaveableSpeedFactor,
  SPEED_REWRITE_STORAGE_KEY,
} from '@/lib/video-speed'
import VideoComparison from './VideoComparison'
import ProjectInfo from './ProjectInfo'
import AnnotationOverlay from './AnnotationOverlay'
import AnnotationCanvas from './AnnotationCanvas'
import SafeZoneOverlay, { type SafeZonePreset } from './SafeZoneOverlay'
import RulersOverlay from './RulersOverlay'
import type { QualityChoice } from './PlayerSettingsMenu'
import { useAnnotation } from '@/contexts/AnnotationContext'
import { secondsToTimecode } from '@/lib/timecode'
import { useDelayedFlag } from '@/lib/use-delayed-flag'
import { logError } from '@/lib/logging'
import { withoutRetiredCarryOvers } from '@/lib/comment-visibility'
import {
  IN_PAGE_FULLSCREEN_HISTORY_KEY,
  isInPageFullscreenHistoryState,
  prefersInPageFullscreen,
  resolveLandscape,
} from '@/lib/in-page-fullscreen'
import {
  isRangeEditActive,
  setRangeEditActive,
} from '@/lib/comment-range-edit'
import { apiJson, apiPost, apiPatch, apiDelete } from '@/lib/api-client'
import { getClientId } from '@/lib/client-id'
import AudioReactiveRing from '@/components/AudioReactiveRing'
import AudioArtwork from '@/components/AudioArtwork'

type CommentWithReplies = Comment & {
  replies?: Comment[]
}

// 4.1.0+: Premiere-style timeline marker (a coloured flag at a
// millisecond position). Distinct from comment pins.
export type MarkerFlag = {
  id: string
  videoId: string
  videoVersion: number | null
  timestampMs: number
  color: string // red | orange | green | blue
  label: string | null
  authorName: string | null
  isInternal: boolean
  createdAt: string
  mine: boolean
}

interface VideoPlayerProps {
  videos: Video[]
  projectId: string
  projectStatus: ProjectStatus
  defaultQuality?: '480p' | '720p' | '1080p' | '2160p' // Default quality from settings
  authenticatedEmail?: string | null // Email of OTP-authenticated user
  authenticatedName?: string | null // Name of OTP-authenticated user
  projectTitle?: string
  projectDescription?: string
  clientName?: string
  isPasswordProtected?: boolean
  watermarkEnabled?: boolean
  isAdmin?: boolean // Admin users can see all versions (default: false for clients)
  isGuest?: boolean // Guest mode - limited view (videos only, no downloads)
  activeVideoName?: string // The video group name (for maintaining selection after reload)
  initialSeekTime?: number | null // Initial timestamp to seek to (from URL params)
  // 1.9.4+ Phase B: when set together with initialSeekTime,
  // the player auto-plays after seeking to that timestamp. Used
  // by the "new tier arrived" auto-refresh path so the reload
  // resumes playback exactly where the user was watching.
  autoPlayOnInitialSeek?: boolean
  initialVideoIndex?: number // Initial video index to select (from URL params)
  allowAssetDownload?: boolean // Allow clients to download assets
  shareToken?: string | null
  hideDownloadButton?: boolean // Hide download button completely (for admin share view)
  comments?: CommentWithReplies[] // Comments for timeline markers
  timestampDisplayMode?: 'TIMECODE' | 'AUTO' // Timestamp display format (default: TIMECODE)
  onCommentFocus?: (commentId: string) => void // Callback when a timeline marker is clicked
  onVideoStateChange?: (state: {
    selectedVideo: any
    selectedVideoIndex: number
    displayVideos: any[]
    displayLabel: string
  }) => void // Callback to expose video state for mobile layout
  fillContainer?: boolean // Fill parent container height (for full-viewport layouts)
  // 4.x: fired once the real media duration is known (loadedmetadata). The
  // parent uses it to heal a stale stored `duration` — some source containers
  // report a wrong duration that the folder card then shows, while the player
  // (the actual decoded/encoded media) is the source of truth.
  onRealDurationDetected?: (videoId: string, realDuration: number) => void
}

/**
 * 2.2.4+ pure helper — picks the index in `levels` we should start
 * playback on for a fresh HLS attach (or an in-place reload that
 * didn't specify an explicit pinned height).
 *
 * Decision order:
 *   1. If the user has explicitly chosen a quality this session
 *      (`qualityChoice !== 'auto'`), honour that.
 *   2. Else, if the project's `previewResolution` (= `defaultQuality`)
 *      is a concrete tier ('720p' etc), use it as a CAP.
 *   3. Otherwise (both are 'auto'), pick the highest available —
 *      same behaviour as a fresh page load before 2.2.4.
 *
 * Within levels we use the SAME `height >= targetH * 0.9` rule the
 * worker uses for tier planning (90% tolerance for cinematic crops
 * like 1920×1008). `findIndex` returns the FIRST level that clears
 * the threshold; since hls.js lists levels in ascending height, that
 * gives us the cheapest-bitrate variant that still satisfies the
 * requested tier.
 *
 * Returns the highest available level as a safe fallback when no
 * variant clears the threshold.
 */
/**
 * 3.8.x: the AUTO cap is DEVICE-AWARE.
 *  - small screens (phones) → HD (720p): >720p is invisible on a phone
 *    and just wastes bandwidth,
 *  - larger screens (tablets / desktops) → HD+ (1080p).
 * 4K (2160p) is always opt-in on every device, and the user can still
 * pick ANY tier manually from the quality menu. This is a resolution-
 * only, auth-agnostic decision computed from the viewport, so it
 * applies identically on public share links (guests included).
 *
 * "Small" keys off the SHORTER viewport dimension so it's robust to
 * orientation — a phone in landscape (e.g. 932×430) still reads as
 * small because its short side (430) is < the threshold, while a
 * desktop or tablet stays large.
 */
const SMALL_DEVICE_MAX = 768
function isSmallDevice(): boolean {
  if (typeof window === 'undefined') return false
  return Math.min(window.innerWidth, window.innerHeight) < SMALL_DEVICE_MAX
}
function autoCapHeight(): number {
  return isSmallDevice() ? 720 : 1080
}

/**
 * AUTO caps playback at the device-appropriate height (see
 * `autoCapHeight`). Returns the index of the highest level whose height
 * is ≤ the cap; higher tiers are opt-in. If the clip somehow only has
 * higher variants, fall back to the lowest available.
 */
function pickAutoCappedLevelIdx(
  levels: Array<{ height?: number }>,
  capH: number = autoCapHeight(),
): number {
  if (!levels || levels.length === 0) return 0
  const CAP_H = capH * 1.1 // tolerance for cinematic crops (~1088 / ~792)
  let capIdx = -1
  for (let i = 0; i < levels.length; i++) {
    if ((levels[i]?.height || 0) <= CAP_H) capIdx = i // ascending → last ≤cap = highest ≤cap
  }
  return capIdx >= 0 ? capIdx : 0
}

function pickInitialHlsLevelIdx(
  levels: Array<{ height?: number }>,
  defaultQuality: string,
  qualityChoice: string,
): number {
  if (!levels || levels.length === 0) return 0

  const target =
    qualityChoice && qualityChoice !== 'auto'
      ? qualityChoice
      : defaultQuality && defaultQuality !== 'auto'
        ? defaultQuality
        : null

  // Both auto → device-aware cap (720p on phones, 1080p on larger
  // screens); never auto-start at 4K.
  if (!target) return pickAutoCappedLevelIdx(levels)

  const targetH =
    target === '2160p' ? 2160 :
    target === '1080p' ? 1080 :
    target === '720p'  ? 720  :
    480

  const idx = levels.findIndex(l => (l?.height || 0) >= targetH * 0.9)
  return idx >= 0 ? idx : levels.length - 1
}

/**
 * 6.2.1 — the loading slate used to say "Loading video…" for everything,
 * including stills. Name what is actually opening: the file extension when we
 * have it (PNG, JPG, MP4), otherwise the media type.
 */
function mediaLoadingLabel(video: any): string {
  // 6.3.1: use the SAME word the card's type tag shows — "Image" or "Video".
  // The previous version guessed from the file extension, which produced
  // "Loading PNG…" on one screen and "Loading video…" on the next.
  return video?.mediaType === 'IMAGE' ? 'Loading Image…' : 'Loading Video…'
}

export default function VideoPlayer({
  videos,
  projectId,
  projectStatus: _projectStatus,
  defaultQuality = '720p',
  projectTitle,
  projectDescription,
  clientName,
  isPasswordProtected,
  watermarkEnabled = true,
  isAdmin = false, // Default to false (client view)
  isGuest = false, // Default to false (full client view)
  activeVideoName,
  initialSeekTime = null,
  autoPlayOnInitialSeek = false,
  initialVideoIndex = 0,
  allowAssetDownload = true,
  shareToken = null,
  hideDownloadButton = false, // Default to false (show download button)
  comments = [], // Default to empty array
  timestampDisplayMode = 'TIMECODE', // Default to TIMECODE format
  onCommentFocus, // Callback when timeline marker is clicked
  onVideoStateChange, // Callback to expose video state for mobile layout
  fillContainer = false, // Default to false (standard aspect ratio)
  authenticatedEmail = null,
  authenticatedName = null,
  onRealDurationDetected, // 4.x: report true media duration to heal a stale stored value
}: VideoPlayerProps) {
  const t = useTranslations('videos')
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(initialVideoIndex)
  const [videoUrl, setVideoUrl] = useState<string>('')
  const [resolvedPlaybackQuality, setResolvedPlaybackQuality] = useState<'480p' | '720p' | '1080p' | '2160p'>(defaultQuality)
  // 1.9.4+ Phase B (Frame.io behaviour): User-chosen quality
  // preference. ALWAYS defaults to 'auto' on mount and never
  // hydrates from localStorage. This implements the user's
  // explicit requirement: "tot timpul iti da cea mai mare
  // calitate daca e deja procesata" — every fresh load of the
  // page (or every time the user re-enters a video) starts at
  // the highest available tier, not at whatever they last
  // selected in a previous session. The menu still works for
  // mid-session changes; those just don't persist past reload.
  const [qualityChoice, setQualityChoice] = useState<QualityChoice>('auto')
  // Safe-zone preset + rulers toggle. Session-only (no localStorage) —
  // these are spot-check tools, not preferences you want sticky.
  const [guidesPreset, setGuidesPreset] = useState<SafeZonePreset>('off')
  const [rulersEnabled, setRulersEnabled] = useState<boolean>(false)
  // 1.9.4+ Phase B: hlsUrl is computed further down (after
  // selectedVideo derivation), but `handleQualityChoiceChange`
  // needs it inside the manual destroy+recreate path. The ref
  // sidesteps the temporal dead zone — a small useEffect later
  // keeps it in sync with the current selectedVideo.hlsUrl.
  const hlsUrlRef = useRef<string | null>(null)

  // 1.9.4+ Phase B (transport stability): tracks WHICH videoId
  // we've already committed a videoUrl for. Once set, the
  // loadVideoUrl effect skips re-setting URL for the same clip,
  // even if the parent's hlsUrl/streamUrl* fields change. This
  // is what prevents the MP4 → HLS mid-session swap that used
  // to reset playback to frame 0 the moment a new tier landed.
  const committedVideoIdRef = useRef<string | null>(null)


  // 1.9.4+ Phase B hls.js instance ref. Surfaced so the quality
  // menu can call `hlsRef.current.currentLevel = N` to switch
  // tier without seeking back — seamless mid-playback upgrade.
  const hlsRef = useRef<any>(null)

  // 1.9.4+ Phase B: when the player needs to swap to a tier
  // that wasn't present in the master we originally loaded
  // (i.e. a higher tier finished encoding mid-watch), we tear
  // down the hls.js instance and rebuild it against a freshly
  // fetched master. The new MANIFEST_PARSED handler honours
  // `pendingPinnedHeightRef` so the new instance lands on the
  // exact tier the caller requested. If nothing's pinned, the
  // handler falls back to `pickInitialHlsLevelIdx` (project cap
  // + user preference) instead of always-highest.
  const pendingPinnedHeightRef = useRef<number | null>(null)

  // 2.2.4+: refs mirroring `defaultQuality` (project setting) and
  // `qualityChoice` (user runtime pick) so the `reloadHlsInPlace`
  // callback — which lives inside a `useCallback([])` and therefore
  // can't close over the live state — still reads fresh values when
  // it runs. Without these, a tier-landed silent reload would always
  // pick the highest level (the stale "no info" fallback) instead of
  // honouring the project's previewResolution cap.
  const defaultQualityRef = useRef<string>('720p')
  const qualityChoiceRef = useRef<string>('auto')

  const reloadHlsInPlace = useCallback((targetHeight?: number) => {
    const video = videoRef.current
    const hls = hlsRef.current
    const url = hlsUrlRef.current
    if (!video || !url) return

    // Snapshot exactly enough state to feel seamless on the other
    // side of the rebuild. We don't try to preserve the buffer —
    // hls.js will refill from the new variant starting at the
    // restored currentTime, which on a local network shows up as
    // a sub-second stall, visually identical to the initial-load
    // ABR ramp the user already considers "wonderful".
    const preservedTime = video.currentTime
    const wasPlaying = !video.paused
    pendingPinnedHeightRef.current = typeof targetHeight === 'number' ? targetHeight : null

    if (hls) {
      try {
        const onResize = (hls as any)._onResize
        if (onResize) {
          video.removeEventListener('resize', onResize)
          video.removeEventListener('loadedmetadata', onResize)
        }
        hls.destroy()
      } catch {
        // ignore — even partially destroyed is fine, we replace below
      }
      hlsRef.current = null
    }

    ;(async () => {
      try {
        const HlsModule = await import('hls.js')
        const Hls = HlsModule.default
        // 7.6.2: same native-HLS gate as the attach effect (AirPlay).
        if (!Hls.isSupported() || prefersNativeHls(video)) return

        const newHls = new Hls({
          manifestLoadingMaxRetry: Infinity,
          manifestLoadingRetryDelay: 1000,
          levelLoadingMaxRetry: Infinity,
          maxBufferLength: 30,
          backBufferLength: 30,
          // CRITICAL: don't fetch the first fragment automatically.
          // hls.js's default ABR picks the LOWEST level for the
          // initial fragment to stay safe under unknown bandwidth.
          // For our admin-review use case we'd much rather pin to
          // the requested tier first, then trigger loading. With
          // autoStartLoad:false the master is parsed and `levels`
          // populated, but no segment request goes out until we
          // call `startLoad(t)` below — at which point the level
          // is already pinned.
          autoStartLoad: false,
        })
        hlsRef.current = newHls
        newHls.attachMedia(video)

        // Append a cache buster so the server's `master.m3u8`
        // is re-fetched (even though it sets Cache-Control:
        // no-store, intermediaries / hls.js memoisation might
        // serve stale otherwise). The token in the URL is the
        // freshest one because hlsUrlRef.current is kept in
        // sync with parent token rotations.
        const sep = url.includes('?') ? '&' : '?'
        newHls.loadSource(`${url}${sep}_=${Date.now()}`)

        newHls.once(Hls.Events.MANIFEST_PARSED, () => {
          if (!newHls.levels || newHls.levels.length === 0) return
          const pinned = pendingPinnedHeightRef.current
          let chosen: number
          if (typeof pinned === 'number') {
            // 2.2.6+: strict ±15% height match (and NAME match
            // when hls.js exposes it). Same fix as the cheap path
            // in `handleQualityChoiceChange` — see the comment
            // there for the bug we're sidestepping (old `>= * 0.9`
            // happily picked a HIGHER tier when the requested one
            // wasn't in the freshly-fetched master either).
            const pinnedName =
              pinned >= 2160 * 0.85 ? '2160p' :
              pinned >= 1080 * 0.85 ? '1080p' :
              pinned >= 720 * 0.85 ? '720p' :
              '480p'
            const byName = newHls.levels.findIndex((l: any) => {
              const name = l?.name || l?.attrs?.NAME
              return name === pinnedName
            })
            const byHeight = byName >= 0 ? byName : newHls.levels.findIndex(
              (l: any) => {
                const h = l?.height || 0
                return h >= pinned * 0.85 && h <= pinned * 1.15
              },
            )
            chosen = byHeight >= 0 ? byHeight : newHls.levels.length - 1
          } else {
            // 2.2.4+: honour the project's previewResolution cap +
            // the user's runtime pick when no explicit pin was set
            // (e.g. silent reload after a new tier landed). Reads
            // refs because this callback lives in a useCallback([]).
            chosen = pickInitialHlsLevelIdx(
              newHls.levels as any,
              defaultQualityRef.current,
              qualityChoiceRef.current,
            )
          }
          newHls.nextLevel = chosen
          newHls.currentLevel = chosen
          pendingPinnedHeightRef.current = null

          // 4.0.x: reflect the pinned quality in the badge IMMEDIATELY,
          // at manifest-parse time (fast — just the master playlist),
          // instead of waiting for the first LEVEL_SWITCHED which only
          // fires AFTER the first HD/HD+ fragment has buffered (~seconds).
          // That wait is what made the badge sit on "SD" for a few
          // seconds before flipping to "HD+"; the stream was already
          // pinned to HD+ the whole time.
          const chosenH = (newHls.levels?.[chosen] as any)?.height || 0
          setResolvedPlaybackQuality(
            chosenH >= 2160 * 0.9
              ? '2160p'
              : chosenH >= 1080 * 0.9
                ? '1080p'
                : chosenH >= 720 * 0.9
                  ? '720p'
                  : '480p',
          )

          // NOW trigger fragment loading at the preserved time.
          // hls.js will request the variant playlist for the
          // pinned level (chosen), then the fragment containing
          // `preservedTime` — exactly what we want.
          const startAt = Number.isFinite(preservedTime) && preservedTime > 0
            ? preservedTime
            : -1
          newHls.startLoad(startAt)
        })

        // Mirror the badge logic from the main attach effect.
        newHls.on(Hls.Events.LEVEL_SWITCHED, (_: any, data: any) => {
          const lvl = newHls.levels?.[data?.level]
          if (!lvl) return
          const h = lvl.height || 0
          if (h >= 2160 * 0.9) setResolvedPlaybackQuality('2160p')
          else if (h >= 1080 * 0.9) setResolvedPlaybackQuality('1080p')
          else if (h >= 720 * 0.9) setResolvedPlaybackQuality('720p')
          else setResolvedPlaybackQuality('480p')
        })

        // Once the first fragment is fully buffered, resume
        // playback if the user was playing before the rebuild.
        // FRAG_BUFFERED fires AFTER the bytes are in MediaSource,
        // which is the earliest play() reliably succeeds without
        // a "no media data" stall.
        newHls.once(Hls.Events.FRAG_BUFFERED, () => {
          if (wasPlaying) {
            video.play().catch(() => {})
          }
        })
      } catch {
        // hls.js failed to load — silently degrade. The video
        // element is still attached to the previous MediaSource
        // (or empty); the parent page is unaffected.
      }
    })()
  }, [])

  const handleQualityChoiceChange = useCallback((q: QualityChoice) => {
    setQualityChoice(q)
    // 1.9.4+ Phase B (Frame.io behaviour): in-session preference
    // only — localStorage is intentionally not touched, so a
    // future reload still picks the highest available tier
    // automatically (the user explicitly asked for this).
    const video = videoRef.current
    const hls = hlsRef.current
    if (!video) return

    // 2.2.6+: predictive badge update.
    //
    // Both the cheap (hls.currentLevel = idx) and the expensive
    // (reloadHlsInPlace) paths can take a moment to settle —
    // the cheap path waits for LEVEL_SWITCHED to fire, the
    // expensive one for a brand-new MANIFEST_PARSED. In the
    // worst case the badge sits on the previous tier for the
    // half-second the buffer needs to flush, and the user's
    // click looks like a no-op. Flipping the badge state right
    // now reflects intent immediately; if the level switch
    // somehow fails the resize listener will still correct it
    // once the video element decodes the new variant.
    if (q !== 'auto') {
      setResolvedPlaybackQuality(q)
    }

    if (q === 'auto') {
      // 3.8.x: Auto caps at the device-appropriate height (720p on
      // phones, 1080p on larger screens) — pin to the highest level
      // ≤ cap, NOT the absolute highest. 4K stays opt-in. Cheap path,
      // instant; no reload, no destroy.
      if (hls && hls.levels && hls.levels.length > 0) {
        const idx = pickAutoCappedLevelIdx(hls.levels)
        hls.nextLevel = idx
        hls.currentLevel = idx
      }
      return
    }

    const targetH =
      q === '2160p' ? 2160 :
      q === '1080p' ? 1080 :
      q === '720p' ? 720 :
      480

    if (hls && hls.levels && hls.levels.length > 0) {
      // 2.2.6+ BUG FIX: pick the level whose tier MATCHES the
      // request exactly, not "first level whose height clears a
      // lowball threshold".
      //
      // Before: `findIndex(l => l.height >= targetH * 0.9)` on
      // an ASCENDING-by-bitrate array would happily match a HIGHER
      // tier when the requested one wasn't in the master. Concrete
      // reproductions:
      //   - hls.js attached with [1080p, 2160p]. User clicks 720p
      //     → old code: `1080 >= 648` ✓ → idx=0 → stays on 1080p,
      //     badge HD+ even though menu shows 720p ticked.
      //   - hls.js attached with [720p, 1080p, 2160p]. User clicks
      //     480p → old code: `720 >= 432` ✓ → idx=0 → stays on
      //     720p, badge HD even though menu shows 480p ticked.
      //
      // Matching strategy:
      //   1. NAME match — our master.m3u8 emits `NAME="480p"` etc,
      //      so a level's `attrs.NAME` (or `.name`) is authoritative.
      //   2. Strict height ±15% — falls back when hls.js builds
      //      without exposing the NAME attr at all. ±15% lets
      //      cinematic variants (e.g. 1920x1008 for 1080p) match
      //      while still rejecting cross-tier hits.
      //   3. -1 (no match) — caller drops to `reloadHlsInPlace`,
      //      which fetches a fresh master.m3u8 (the worker may
      //      have published the requested tier after we attached).
      const findLevelIdx = () => {
        // Pass 1: exact tier-name match.
        const byName = hls.levels.findIndex((l: any) => {
          const name = l?.name || l?.attrs?.NAME
          return name === q
        })
        if (byName >= 0) return byName
        // Pass 2: tight height window (±15%).
        return hls.levels.findIndex((l: any) => {
          const h = l?.height || 0
          return h >= targetH * 0.85 && h <= targetH * 1.15
        })
      }
      const idx = findLevelIdx()
      if (idx >= 0) {
        // Cheap path — tier already in hls.js's variant list.
        // Set all three knobs hls.js exposes so the switch is
        // unambiguous regardless of which internal state machine
        // the build version reads:
        //   - nextLevel: applied at next fragment boundary
        //   - loadLevel: which playlist to fetch next
        //   - currentLevel: hard switch, flushes buffer, disables ABR
        hls.nextLevel = idx
        hls.loadLevel = idx
        hls.currentLevel = idx

        // 2.3.0+ WATCHDOG: in some browsers / hls.js builds the
        // cheap path doesn't actually flush the buffer — the user
        // sees the menu update but playback continues on the old
        // variant. Without a fallback they'd think the switch
        // failed (this was the share-page regression report:
        // "menu shows SD but video stays HD").
        //
        // Strategy: snapshot the current level + buffered ranges,
        // give hls.js 1.5 s to actually do the switch (the buffer
        // flush + first new-variant fragment takes 300-800 ms in
        // the happy path), and if `hls.currentLevel` hasn't moved
        // to `idx` AND no LEVEL_SWITCHED has fired, escalate to
        // the expensive reload-in-place. The reload destroys the
        // current instance and fetches a fresh master pinned to
        // the requested tier — guaranteed visible switch.
        let levelSwitchSeen = false
        const onLevelSwitched = (_evt: any, data: any) => {
          if (data?.level === idx) {
            levelSwitchSeen = true
          }
        }
        try {
          hls.on('hlsLevelSwitched', onLevelSwitched)
        } catch {
          // If the event name isn't recognised by this build,
          // the watchdog still works via the currentLevel check.
        }
        setTimeout(() => {
          try {
            hls.off('hlsLevelSwitched', onLevelSwitched)
          } catch {
            // ignore
          }
          const stillNotSwitched =
            !levelSwitchSeen && hls.currentLevel !== idx
          if (stillNotSwitched && hlsRef.current === hls) {
            // Cheap path didn't take. Escalate.
            reloadHlsInPlace(targetH)
          }
        }, 1500)
        return
      }
    }

    // Expensive path — tier was added on the server AFTER the
    // master we loaded. Do a VIEWPORT-ONLY reload of hls.js:
    // destroy current instance, fetch a fresh master (with the
    // new variant listed), pin to the requested height. The
    // page (comments, timeline, header) stays exactly as it is.
    // Visually identical to the seamless ABR ramp-up the user
    // sees on a fresh page load.
    reloadHlsInPlace(targetH)
  }, [reloadHlsInPlace])
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0)
  /**
   * 7.6.0: reverse playback ("shuttle"). Browsers ignore a negative
   * playbackRate on <video>, so reverse is done the way Frame.io and Resolve
   * do it: the element stays paused and a frame-stepping loop walks
   * currentTime backwards at the chosen speed, silently. Two pieces of
   * state: `reverse` is the MODE (the button is lit, J/L behave as a
   * shuttle), `reverseRunning` is the MOTION (Space / the play button
   * pause and resume it without leaving the mode). Refs mirror them for the
   * document-level keyboard handlers, which are bound once.
   */
  const [reverse, setReverse] = useState(false)
  const [reverseRunning, setReverseRunning] = useState(false)
  const reverseRef = useRef(false)
  const reverseRunningRef = useRef(false)
  const playbackSpeedRef = useRef(1)
  // 7.5.0: the permanent-rewrite warning dialog behind the Save button next
  // to the speed pill. Opening it exits fullscreen first — the dialog is
  // rendered outside the player element, so inside fullscreen it would be
  // invisible while blocking every click.
  const [showSaveSpeed, setShowSaveSpeed] = useState(false)
  const [savingSpeed, setSavingSpeed] = useState(false)
  const [saveSpeedError, setSaveSpeedError] = useState<string | null>(null)
  const [videoDuration, setVideoDuration] = useState(0)
  const [currentTimeState, setCurrentTimeState] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showControls, setShowControls] = useState(true)

  const videoRef = useRef<HTMLVideoElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const videoWrapperRef = useRef<HTMLDivElement>(null)
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  // 4.7.x: mirror `isFullscreen` in a ref so the (stable-identity)
  // resetControlsTimeout can read the CURRENT value without re-creating the
  // callback / re-binding the mouse-move listener on every fullscreen toggle.
  const isFullscreenRef = useRef(false)
  /**
   * 7.1.13: mousemove is not trustworthy across a fullscreen transition.
   *
   * Entering fullscreen moves the viewport ORIGIN — the window used to sit at
   * some offset on the desktop, and now it is the whole screen. A pointer that
   * has not moved a millimetre therefore reports completely different
   * clientX/clientY, off by however far the window was from the corner. The
   * browser delivers that as a mousemove, and it reads exactly like a deliberate
   * one.
   *
   * That is why 7.1.12's 2px threshold did nothing here: the jump is typically
   * a hundred pixels or more. The delta cannot tell these apart; only the timing
   * can. Movement is ignored until the transition has settled, and the anchor is
   * still updated while ignoring so the first genuine move afterwards measures
   * from where the pointer actually is.
   */
  const fullscreenSettleUntilRef = useRef(0)
  const hasInitiallySeenRef = useRef(false) // Track if initial seek already happened
  const lastTimeUpdateRef = useRef(0) // Throttle time updates
  const previousVideoNameRef = useRef<string | null>(null)
  const currentTimeRef = useRef(0)
  const selectedVideoIdRef = useRef<string | null>(null)
  // 1.9.0+: refs that mirror the range-edit module state and the
  // pending comment IN/OUT range. The arrow-key handler reads them
  // synchronously to decide between stepping the playhead (normal
  // mode) and moving the yellow OUT handle frame-by-frame (range-
  // edit mode).
  const rangeEditingRef = useRef(false)
  const pendingInTimeRef = useRef<number | null>(null)
  const pendingOutTimeRef = useRef<number | null>(null)

  // 6.11.0: every version is shown.
  // This used to hide all other versions the moment one was approved — which
  // meant approving a cut silently deleted the review history from view.
  // Approval is gone; the reel shows what exists.
  const displayVideos = useMemo(() => videos, [videos])

  // Safety check: ensure index is valid
  const safeIndex = Math.min(selectedVideoIndex, displayVideos.length - 1)
  const selectedVideo = displayVideos[safeIndex >= 0 ? safeIndex : 0]

  // 6.3.1: what counts as "ready to paint". A video needs its resolved stream
  // URL; an image only needs one of its own sources. The gate used to wait on
  // `videoUrl` for BOTH, so opening a still left the spinner turning forever
  // because images never go through the HLS/MP4 ladder that sets it.
  const isImageAsset = (selectedVideo as any)?.mediaType === 'IMAGE'
  // 7.18.0: an audio file plays through the same <video> element (a media
  // element does not care that the stream has no picture), so the timeline,
  // the comments and every control work unchanged; the stage would just be
  // black, so an artwork overlay (below the <video>) names what is playing.
  const isAudioAsset = (selectedVideo as any)?.mediaType === 'AUDIO'
  const hasDisplayableSource = isImageAsset
    ? !!(
        (selectedVideo as any)?.thumbnailUrl ||
        (selectedVideo as any)?.streamUrl ||
        videoUrl
      )
    : !!videoUrl
  // 6.3.4: don't paint a loading slate for a wait nobody notices — the open
  // path already had several of them stacked back to back.
  const showPlayerSlate = useDelayedFlag(!hasDisplayableSource, 350)

  // 7.10.1: what the lock screen and the media notification show.
  //
  // With a <video> playing and no MediaMetadata set, iOS puts the site's app
  // icon on the Now Playing card and labels it with the page title — so the
  // lock screen read "FrameComment" over the logomark, where YouTube shows
  // the video's thumbnail and title. The Media Session API is how a page says
  // what is actually playing: title = the video, artist = the project, and
  // the poster as artwork. The URL is made absolute because the OS fetches
  // the artwork itself; a signed /api/content URL needs no cookies, so that
  // works. `sizes`/`type` are optional hints and are left out rather than
  // guessed. Cleared when the player unmounts so a stale card does not
  // outlive the video it described.
  const mediaSessionTitle = selectedVideo?.name ?? null
  const mediaSessionArtwork = ((selectedVideo as any)?.thumbnailUrl as string | undefined) || null
  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
    if (typeof (window as any).MediaMetadata === 'undefined') return
    if (!mediaSessionTitle) return
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: mediaSessionTitle,
        artist: projectTitle || 'FrameComment',
        artwork: mediaSessionArtwork
          ? [{ src: new URL(mediaSessionArtwork, window.location.origin).href }]
          : [],
      })
    } catch {
      /* an older engine with a partial implementation: the default card stays */
    }
    return () => {
      try {
        navigator.mediaSession.metadata = null
      } catch {
        /* same */
      }
    }
  }, [mediaSessionTitle, mediaSessionArtwork, projectTitle])

  // 3.9.x: comments are per-VERSION. `comments` arrives scoped to the
  // whole active version group (v1…vN), but a comment — and its saved
  // annotation — belongs to ONE specific version's videoId. Without this
  // filter, an annotation drawn on v2 (e.g. a red box at 00:22) kept
  // rendering on v3 at the same timecode even though v3 has no comments,
  // and v2's timeline marker showed on v3's scrubber too. We narrow to
  // the currently-playing version so annotations + markers match the
  // per-version comment sidebar. Comments with no videoId (rare, project-
  // level) stay visible on every version.
  // 7.13.1: and without carried-over notes that were marked Done on this
  // version — the list hides them, so the timeline must not keep their pin
  // (src/lib/comment-visibility.ts, one predicate for both).
  const activeVersionComments = useMemo(
    () =>
      withoutRetiredCarryOvers(
        (comments as any[]).filter(
          (c: any) => !c?.videoId || c.videoId === selectedVideo?.id,
        ),
      ),
    [comments, selectedVideo?.id],
  )

  // 4.1.0+: Premiere-style timeline markers (coloured flags). Fetched
  // right here so BOTH the admin review player and the client/share view
  // get them without threading a `markers` prop through every parent.
  // The comment toolbar (a separate component tree) asks us to drop a
  // marker via the `framecomment:addMarker` window event; we own the
  // create/delete + list so all the API auth branching lives in one place.
  const [markers, setMarkers] = useState<MarkerFlag[]>([])

  // 4.1.3+: gate the "ready" player behind REAL playback readiness. On the
  // server the first HLS fragment can take a few seconds to load off a cold
  // disk, so the controls used to appear (00:00/00:00) before playback was
  // buffered — pressing Play then did nothing for a few seconds. We keep a
  // buffering overlay until the <video> fires `canplay`, so once the play
  // button shows, playback is instant. Reset whenever the clip changes.
  const [mediaReady, setMediaReady] = useState(false)
  // 6.3.4: the buffering veil waits a beat too — a fast start shows nothing.
  const showBufferingSlate = useDelayedFlag(!mediaReady, 600)
  // 4.1.10+: touch devices (phones/tablets) don't pre-buffer video, so
  // `canplay` never fires until the user taps play — the buffering overlay
  // would stay stuck on "Loading video…". Skip the overlay there; the
  // poster + play button are the right affordance on mobile.
  const [coarsePointer, setCoarsePointer] = useState(false)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setCoarsePointer(window.matchMedia('(pointer: coarse)').matches)
    }
  }, [])
  // 7.13.3: Android browsers (7.21.4: and iPhone/iPad) get the player's OWN fullscreen — see
  // src/lib/in-page-fullscreen.ts for the why (Chrome's persistent "to exit
  // full screen…" notice, which no page can hide). `inPageFullscreen` drives
  // the `fc-inpage-fullscreen` class on the container; `isFullscreen` is set
  // alongside it so the floating bar, the auto-hide and every other
  // fullscreen behaviour need no second flag. The ref mirrors the state for
  // the stable-identity callbacks below.
  const [useInPageFullscreen, setUseInPageFullscreen] = useState(false)
  const [inPageFullscreen, setInPageFullscreen] = useState(false)
  const inPageFullscreenRef = useRef(false)
  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      setUseInPageFullscreen(
        prefersInPageFullscreen(navigator.userAgent, navigator.maxTouchPoints || 0),
      )
    }
  }, [])
  useEffect(() => {
    setMediaReady(false)
    // Safety net: never let the overlay stick — clear it after a few
    // seconds even if `canplay` never arrives (odd codecs / networks).
    const t = setTimeout(() => setMediaReady(true), 6000)
    return () => clearTimeout(t)
  }, [selectedVideo?.id])

  const buildShareMarkerQuery = useCallback(() => {
    if (typeof window === 'undefined') return ''
    const sp = new URLSearchParams(window.location.search)
    const v = (sp.get('v') || '').trim()
    const sig = (sp.get('sig') || '').trim()
    return v && sig ? `?v=${encodeURIComponent(v)}&sig=${encodeURIComponent(sig)}` : ''
  }, [])

  const fetchMarkers = useCallback(async () => {
    if (!projectId) return
    try {
      let data: any
      if (shareToken) {
        const res = await fetch(`/api/share/${shareToken}/markers${buildShareMarkerQuery()}`, {
          headers: {
            Authorization: `Bearer ${shareToken}`,
            'X-Framecomment-Client-Id': getClientId(),
          },
        })
        if (!res.ok) return
        data = await res.json()
      } else {
        data = await apiJson(`/api/markers?projectId=${encodeURIComponent(projectId)}`)
      }
      setMarkers(Array.isArray(data) ? data : [])
    } catch {
      /* non-fatal — markers are optional chrome */
    }
  }, [projectId, shareToken, buildShareMarkerQuery])

  const createMarker = useCallback(
    async (color: string, label: string | null) => {
      const videoId = selectedVideoIdRef.current
      if (!projectId || !videoId) return
      const timestampMs = Math.max(0, Math.round((currentTimeRef.current || 0) * 1000))
      const body: any = { projectId, videoId, timestampMs, color }
      if (label) body.label = label
      try {
        if (shareToken) {
          await fetch('/api/markers', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${shareToken}`,
              'X-Framecomment-Client-Id': getClientId(),
            },
            body: JSON.stringify(body),
          })
        } else {
          await apiPost('/api/markers', body)
        }
        await fetchMarkers()
      } catch (err) {
        logError('Failed to create marker:', err)
      }
    },
    [projectId, shareToken, fetchMarkers],
  )

  const deleteMarker = useCallback(
    async (id: string) => {
      try {
        if (shareToken) {
          await fetch(`/api/markers/${id}`, {
            method: 'DELETE',
            headers: {
              Authorization: `Bearer ${shareToken}`,
              'X-Framecomment-Client-Id': getClientId(),
            },
          })
        } else {
          await apiDelete(`/api/markers/${id}`)
        }
        await fetchMarkers()
      } catch (err) {
        logError('Failed to delete marker:', err)
      }
    },
    [shareToken, fetchMarkers],
  )

  const updateMarker = useCallback(
    async (id: string, patch: { color?: string; label?: string | null }) => {
      try {
        if (shareToken) {
          await fetch(`/api/markers/${id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${shareToken}`,
              'X-Framecomment-Client-Id': getClientId(),
            },
            body: JSON.stringify(patch),
          })
        } else {
          await apiPatch(`/api/markers/${id}`, patch)
        }
        await fetchMarkers()
      } catch (err) {
        logError('Failed to update marker:', err)
      }
    },
    [shareToken, fetchMarkers],
  )

  // Initial load + reload when the project changes.
  useEffect(() => {
    fetchMarkers()
  }, [fetchMarkers])

  // Marker-create requests from the comment toolbar + external refresh signals.
  useEffect(() => {
    const onAdd = (e: Event) => {
      const detail = (e as CustomEvent).detail || {}
      createMarker(detail.color || 'blue', typeof detail.label === 'string' ? detail.label : null)
    }
    const onChanged = () => {
      fetchMarkers()
    }
    window.addEventListener('framecomment:addMarker', onAdd as EventListener)
    window.addEventListener('framecomment:markersChanged', onChanged)
    return () => {
      window.removeEventListener('framecomment:addMarker', onAdd as EventListener)
      window.removeEventListener('framecomment:markersChanged', onChanged)
    }
  }, [createMarker, fetchMarkers])

  // Per-version markers, sorted by time — feeds the timeline pins + the
  // ↑/↓ jump navigation.
  const activeVersionMarkers = useMemo(
    () =>
      markers
        .filter((m) => m.videoId === selectedVideo?.id)
        .sort((a, b) => a.timestampMs - b.timestampMs),
    [markers, selectedVideo?.id],
  )
  const activeVersionMarkersRef = useRef<MarkerFlag[]>([])
  useEffect(() => {
    activeVersionMarkersRef.current = activeVersionMarkers
  }, [activeVersionMarkers])

  // 1.3.2+: Which stream qualities does THIS clip actually have?
  // We surface them to PlayerSettingsMenu so the Quality submenu only
  // shows options the server can satisfy (no point listing 4K when the
  // worker never produced a 2160p variant). Order is high → low so the
  // menu reads top-down.
  const availableQualities = useMemo(() => {
    // 1.9.4+ Phase A: 480p included as the fastest progressive
    // tier. Order is high → low so the quality menu reads
    // top-down with the best option first.
    //
    // 1.9.4+ Phase B: when HLS is active, qualities come from
    // `hlsQualities` (the server's source-of-truth list of
    // ready tiers) rather than the MP4 stream URL slots. That
    // way newly-finished tiers show up in the menu as soon as
    // the next poll lands, even though hls.js's internal level
    // list is still the original master snapshot.
    const out: ('2160p' | '1080p' | '720p' | '480p')[] = []
    const v: any = selectedVideo
    if (v?.hlsUrl && Array.isArray(v?.hlsQualities) && v.hlsQualities.length > 0) {
      if (v.hlsQualities.includes('2160p')) out.push('2160p')
      if (v.hlsQualities.includes('1080p')) out.push('1080p')
      if (v.hlsQualities.includes('720p')) out.push('720p')
      if (v.hlsQualities.includes('480p')) out.push('480p')
      return out
    }
    if (v?.streamUrl2160p) out.push('2160p')
    if (v?.streamUrl1080p) out.push('1080p')
    if (v?.streamUrl720p) out.push('720p')
    if (v?.streamUrl480p) out.push('480p')
    return out
  }, [selectedVideo])

  // 1.9.4+ Phase A: pending qualities — tiers the progressive
  // ladder PLANS to make but hasn't finished yet. We compute the
  // ladder client-side from the source short-side resolution (no
  // upscaling, same rule the worker uses). The lowest-not-ready
  // tier above the highest READY one is "processing" with the
  // current worker progress; everything past that is "queued".
  // Player picks the tier from the status board so the user
  // understands the full ladder, not just what's downloadable.
  const pendingQualities = useMemo(() => {
    const v: any = selectedVideo
    if (!v) return [] as Array<{ tier: '2160p' | '1080p' | '720p' | '480p'; status: 'processing' | 'queued'; progress?: number }>
    if (v.status !== 'PROCESSING' && v.status !== 'UPLOADING' && v.status !== 'READY') {
      return []
    }
    // 2.0.x+: once the worker writes processingProgress === 100,
    // it's fully done. Any tier still in the source-resolution
    // "universe" but missing from the ladder the worker actually
    // ran (i.e. the project's previewResolution was tighter than
    // the source) would otherwise be stuck in "Finalizing..."
    // forever. The worker is the source of truth — if it says
    // 100 % at READY, nothing more is coming. (UPLOADING /
    // PROCESSING still flow through normally.)
    if (
      v.status === 'READY' &&
      typeof v.processingProgress === 'number' &&
      v.processingProgress >= 100
    ) {
      return []
    }
    const shortSide = Math.min(v.width || 0, v.height || 0)
    if (shortSide <= 0) return []
    // The full universe of tiers the ladder COULD climb to for
    // this source. Mirrors computeProgressiveTiers's 90%
    // tolerance — cinematic / cropped sources like 1920×1008
    // are still considered "1080p enough" to deserve the tier.
    const meetsTier = (h: number) => shortSide >= h * 0.9
    const universe: Array<'480p' | '720p' | '1080p' | '2160p'> = ['480p']
    if (meetsTier(720)) universe.push('720p')
    if (meetsTier(1080)) universe.push('1080p')
    if (meetsTier(2160)) universe.push('2160p')

    // 1.9.4+ Phase B (Bug 5 fix): readiness source must MATCH
    // whatever `availableQualities` reads from, otherwise a
    // tier whose MP4 is done but HLS isn't done yet (or vice
    // versa) ends up in NEITHER bucket and disappears from the
    // menu for a few seconds. When HLS is active, the player
    // is HLS-only, so the source of truth is `hlsQualities`.
    // For legacy MP4-only videos, fall back to the per-tier
    // stream URL slots like before.
    const readySet = new Set<string>()
    if (v.hlsUrl && Array.isArray(v.hlsQualities) && v.hlsQualities.length > 0) {
      for (const q of v.hlsQualities) readySet.add(q)
    } else {
      if (v.streamUrl480p) readySet.add('480p')
      if (v.streamUrl720p) readySet.add('720p')
      if (v.streamUrl1080p) readySet.add('1080p')
      if (v.streamUrl2160p) readySet.add('2160p')
    }

    // 1.9.4+ Phase B (Bug 1+2 fix): per-tier progress map.
    // ALL not-ready tiers process in parallel, and each has
    // its OWN progress key in `transcodeProgressByTier` (e.g.
    // `{"720p": 45, "1080p": 23}`). Worker writes via atomic
    // jsonb_set so two parallel ffmpegs don't clobber each
    // other. This is what makes the menu actually show three
    // different percentages at once instead of three identical
    // ones.
    //
    // Fallback for legacy rows pre-migration: shared
    // `processingProgress` field (everyone sees same %, but
    // at least it's something).
    const pending: Array<{ tier: '2160p' | '1080p' | '720p' | '480p'; status: 'processing' | 'queued'; progress?: number }> = []
    const perTier: Record<string, number> = (v.transcodeProgressByTier && typeof v.transcodeProgressByTier === 'object')
      ? v.transcodeProgressByTier
      : {}
    const fallbackProgress = typeof v.processingProgress === 'number' ? v.processingProgress : 0
    for (const t of universe) {
      if (readySet.has(t)) continue
      const tp = perTier[t]
      const progress = typeof tp === 'number' ? tp : fallbackProgress
      pending.push({
        tier: t,
        status: 'processing',
        progress,
      })
    }
    return pending
  }, [selectedVideo])

  // 1.3.2+: Download Still — grab the current video frame at SOURCE
  // resolution (videoWidth × videoHeight, not the rendered size) and
  // save it as a PNG. Falls back gracefully on browsers that don't
  // expose the canvas API or block tainted-canvas exports.
  const handleDownloadStill = useCallback(() => {
    const video = videoRef.current
    if (!video) return
    const w = video.videoWidth || (selectedVideo as any)?.width || 0
    const h = video.videoHeight || (selectedVideo as any)?.height || 0
    if (w <= 0 || h <= 0) return
    try {
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(video, 0, 0, w, h)
      canvas.toBlob((blob) => {
        if (!blob) return
        const url = URL.createObjectURL(blob)
        const baseName = ((selectedVideo as any)?.originalFilename ||
          (selectedVideo as any)?.name ||
          'frame'
        ).replace(/\.[^./]+$/, '')
        const tc = secondsToTimecode(
          currentTimeRef.current,
          (selectedVideo as any)?.fps || 24,
        ).replace(/:/g, '-')
        const a = document.createElement('a')
        a.href = url
        a.download = `${baseName}_${tc}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        // Give the browser a tick to start the download before we
        // revoke the blob URL.
        setTimeout(() => URL.revokeObjectURL(url), 1000)
      }, 'image/png')
    } catch (err) {
      logError('[VideoPlayer] download still failed:', err)
    }
  }, [selectedVideo])

  // Comparison mode state
  const [showComparison, setShowComparison] = useState(false)
  // Mirror into a ref so the keyboard handlers (which don't re-bind on
  // every toggle) can cheaply check whether the compare overlay is open
  // and YIELD Space / shortcuts to it — otherwise pressing Space in
  // compare mode would play/pause the main player behind the overlay.
  const showComparisonRef = useRef(false)
  // 7.20.2: Shift+Enter toggles fullscreen from the keyboard handler below,
  // which is registered once per video (deps [selectedVideo]) and would
  // otherwise call a stale copy of `handleToggleFullscreen` — a plain
  // function re-created every render, declared further down. The ref is
  // pointed at the current one on every render, right after it is defined.
  const toggleFullscreenRef = useRef<(() => void) | null>(null)
  useEffect(() => {
    showComparisonRef.current = showComparison
  }, [showComparison])

  // Drawing mode state
  // Drawing/annotation state lives in a shared Context so the toolbar can
  // be rendered inside CommentInput while the canvas stays here on the video.
  const {
    drawing: annotationDrawing,
    isDrawingMode,
    pendingAnnotation,
    startDrawingMode,
    finishDrawingMode,
    cancelDrawingMode,
    setActiveCommentId,
  } = useAnnotation()

  // Listen for enterDrawingMode event from CommentInput
  useEffect(() => {
    const handleEnterDrawing = (e: CustomEvent) => {
      const fps = selectedVideo?.fps || 24
      const timecodeStart = secondsToTimecode(currentTimeRef.current, fps)
      startDrawingMode(timecodeStart, e.detail?.timecodeEnd || null)

      // Pause video when entering drawing mode
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause()
      }
    }

    window.addEventListener('enterDrawingMode' as any, handleEnterDrawing as EventListener)
    return () => {
      window.removeEventListener('enterDrawingMode' as any, handleEnterDrawing as EventListener)
    }
  }, [selectedVideo?.fps, startDrawingMode])

  const handleDrawingDone = useCallback(() => {
    finishDrawingMode(selectedVideo?.id)
  }, [finishDrawingMode, selectedVideo?.id])

  const handleDrawingCancel = useCallback(() => {
    cancelDrawingMode()
  }, [cancelDrawingMode])

  // Dispatch event when selected video changes (for immediate comment section update)
  useEffect(() => {
    if (selectedVideo?.id) {
      window.dispatchEvent(new CustomEvent('videoChanged', {
        detail: { videoId: selectedVideo.id }
      }))
    }
  }, [selectedVideo?.id])

  useEffect(() => {
    selectedVideoIdRef.current = selectedVideo?.id ?? null
  }, [selectedVideo?.id])

  // 6.9.0: every new clip starts at 1×. Playback rate is a property of how
  // you were watching THAT clip, not a setting — carrying 8× into the next
  // video meant the arrows appeared to fast-forward the whole folder.
  useEffect(() => {
    setPlaybackSpeed(1)
    setReverse(false)
    setReverseRunning(false)
  }, [selectedVideo?.id])

  // 7.9.0: loop. Off by default; the element's own `loop` flag does the wrap
  // without a seam, so 'ended' never fires while it is on. Re-asserted per
  // clip because a remounted element starts with the flag off.
  const [loopEnabled, setLoopEnabled] = useState(false)
  useEffect(() => {
    const video = videoRef.current
    if (video) video.loop = loopEnabled
  }, [loopEnabled, selectedVideo?.id])

  useEffect(() => {
    if (!activeVideoName) return
    if (previousVideoNameRef.current && previousVideoNameRef.current !== activeVideoName) {
      setSelectedVideoIndex(0)
      setVideoUrl('')
      currentTimeRef.current = 0
    }
    previousVideoNameRef.current = activeVideoName
  }, [activeVideoName])

  // Listen for the version dropdown in the top bar (ThumbnailReel) — when
  // the user picks a version, locate it in displayVideos by id and jump to
  // that index. We use a window event rather than prop drilling because
  // the dropdown lives several layers above this component (page → reel →
  // event), and the share/admin pages already use the same pattern for
  // other cross-component messages (commentPosted, seekToTime, etc).
  useEffect(() => {
    const handleSelectVersion = (e: Event) => {
      const detail = (e as CustomEvent).detail || {}
      const targetId: string | undefined = detail.videoId
      if (!targetId) return
      const idx = displayVideos.findIndex((v: any) => v.id === targetId)
      if (idx >= 0) setSelectedVideoIndex(idx)
    }
    window.addEventListener('selectVideoVersion', handleSelectVersion as EventListener)
    return () => {
      window.removeEventListener('selectVideoVersion', handleSelectVersion as EventListener)
    }
  }, [displayVideos])

  // 3.8.x: open the side-by-side version comparison overlay when the
  // top-bar "Compare" button (ThumbnailReel) is clicked. Same window-event
  // pattern as selectVideoVersion above. The overlay + button are gated to
  // ≥2 versions (and the button to large screens), so a stray event on a
  // single-version clip is a harmless no-op.
  // 7.9.0: hand the moment over. Compare used to open on two paused players
  // at 0:00 while the main clip kept playing underneath — the reviewer lost
  // their place and heard two soundtracks. Now the main player pauses, compare
  // starts both sides at the same time, playing if it was playing, at the
  // same speed, and on close the main player picks up where compare left off.
  const compareHandoffRef = useRef<{ time: number; playing: boolean; rate: number } | null>(null)
  useEffect(() => {
    const handleOpenComparison = () => {
      if (displayVideos.length < 2) return
      const video = videoRef.current
      compareHandoffRef.current = {
        time: video?.currentTime ?? 0,
        // In reverse (a paused element shuttled by seeks) this reads false,
        // which is right: compare has no reverse.
        playing: !!video && !video.paused && !video.ended,
        rate: video?.playbackRate ?? 1,
      }
      video?.pause()
      setShowComparison(true)
    }
    window.addEventListener('openVersionComparison', handleOpenComparison as EventListener)
    return () => {
      window.removeEventListener('openVersionComparison', handleOpenComparison as EventListener)
    }
  }, [displayVideos])

  // 1.9.4+ Phase B: prefer the HLS master URL when the worker has
  // produced HLS variants. Falls through to the MP4 ladder below
  // when HLS is missing (older videos, transcoding failure, etc.).
  const hlsUrl: string | null = (selectedVideo as any)?.hlsUrl || null

  // 1.9.4+ Phase B FREEZE FIX: stable identity for "which HLS
  // resource is this player attached to", computed by stripping
  // the query string (token + cache busters). Used as the dep
  // for the hls.js attach effect — token rotations on the parent
  // don't trip the destroy+recreate path, which was the source
  // of mid-playback freezes whenever a new tier finished. The
  // full URL (with token) is still used INSIDE the effect for
  // the actual `loadSource` call.
  const hlsResourceKey = useMemo(() => {
    if (!hlsUrl) return ''
    const qIdx = hlsUrl.indexOf('?')
    return qIdx >= 0 ? hlsUrl.slice(0, qIdx) : hlsUrl
  }, [hlsUrl])

  // Keep the ref in sync with the current value so the early-
  // declared `handleQualityChoiceChange` can read the latest URL.
  useEffect(() => {
    hlsUrlRef.current = hlsUrl
  }, [hlsUrl])

  // 2.2.4+: same trick for defaultQuality + qualityChoice so the
  // hls.js MANIFEST_PARSED handlers (both initial attach + reload-
  // in-place) read FRESH values when picking the start level.
  useEffect(() => {
    defaultQualityRef.current = defaultQuality
  }, [defaultQuality])
  useEffect(() => {
    qualityChoiceRef.current = qualityChoice
  }, [qualityChoice])


  // Load video URL with optimization
  useEffect(() => {
    async function loadVideoUrl() {
      try {
        // Safety check: ensure selectedVideo exists
        if (!selectedVideo) {
          return
        }
        // 1.9.4+ Phase B: if this video has HLS configured but
        // we don't yet have a token to build the HLS URL,
        // WAIT. Committing the MP4 path here would lock us in
        // for the session (per committedVideoIdRef), causing
        // the user's complaint: "intru pe video gata-procesat
        // si porneste pe 480p". A few hundred ms of "Loading…"
        // is a much better trade than starting on the wrong
        // tier for the whole session.
        const sv: any = selectedVideo
        const hasHlsConfigured = Array.isArray(sv?.hlsQualities) && sv.hlsQualities.length > 0
        if (hasHlsConfigured && !hlsUrl) {
          return
        }

        // 1.9.4+ Phase B: HLS path. Set videoUrl to the master
        // manifest; the hls.js useEffect below picks it up and
        // attaches to the <video> element (or, on Safari, the
        // browser handles HLS natively from src=).
        //
        // FREEZE FIX: when the parent rotates the token (because a
        // new tier landed and the cache key fingerprint changed),
        // `hlsUrl` here morphs from `...master.m3u8?token=ABC` to
        // `...master.m3u8?token=XYZ`. If we always `setVideoUrl`,
        // Safari (native HLS via <video src>) would reload from
        // scratch — visible freeze. So we keep the OLD videoUrl
        // when only the query string changed, swapping only when
        // the base path differs (new video / new resource). The
        // already-captured token stays valid in Redis long enough
        // to outlast any viewing session, and hls.js / Safari
        // never lose their connection.
        // 1.9.4+ Phase B (ROOT CAUSE FIX for "video resets when
        // 720p lands"): once we've committed to a transport
        // (MP4 or HLS) for this videoId, NEVER switch mid-
        // session. The race the user kept hitting was:
        //   1) page opens while only 480p MP4 is ready (HLS
        //      remux still running) → videoUrl = MP4 stream URL
        //   2) HLS remux finishes for 480p + 720p
        //   3) share page invalidates cache (tier fingerprint
        //      changed), full re-fetch builds a fresh hlsUrl
        //   4) old code saw a "different base" and replaced
        //      videoUrl with HLS master → <video src> changed
        //      → element reset to frame 0 → video freezes,
        //      timeline still at old position
        // The committedVideoIdRef tracks which clip's URL is in
        // the player. While it matches, we leave videoUrl alone
        // — even if the parent has a "better" URL now. Switching
        // to HLS mid-session would always cost the user their
        // playback position.
        if (hlsUrl) {
          if (committedVideoIdRef.current === (selectedVideo as any)?.id) {
            return
          }
          setVideoUrl((prev) => {
            committedVideoIdRef.current = (selectedVideo as any)?.id ?? null
            currentTimeRef.current = 0
            return hlsUrl
          })
          return
        }

        // Use token-based URLs from the video object
        // These are generated by the share API with secure tokens
        // 1.3.2+: the EFFECTIVE quality is the user's explicit choice
        // when set, falling back to the admin-configured defaultQuality
        // when the user has chosen "Auto". The fallback ladder below
        // is shared by both paths.
        // 2.2.0+: defaultQuality can also be the literal `'auto'`
        // string when the project's previewResolution is set to
        // auto (the default). In that case we pick the HIGHEST
        // available tier on first load — exactly what a user
        // expects when they share a fully-processed 1080p clip
        // and the share page opens at 480p ("default se duce la
        // cea mai mica calitate"). The cast to `any` here covers
        // the runtime sentinel that the type union doesn't model.
        const effectiveQuality: '480p' | '720p' | '1080p' | '2160p' | 'auto' =
          qualityChoice === 'auto' ? (defaultQuality as any) : qualityChoice
        let url: string | undefined
        let qualityUsed: '480p' | '720p' | '1080p' | '2160p' =
          (effectiveQuality === 'auto' ? '720p' : effectiveQuality) as '480p' | '720p' | '1080p' | '2160p'

        // 1.9.4+ Phase A: 480p is the "fastest first playable" tier
        // — included as the LAST fallback for every quality choice
        // so a freshly-transcoded video is playable as soon as
        // 480p lands. When we actually serve 480p the menu label
        // honestly says "480p" (not "720p HD") so the user
        // understands why higher options aren't visible yet.
        if (effectiveQuality === 'auto') {
          // 2.2.0+: project set to auto + user hasn't picked a tier
          // yet → start at the highest available tier so a shared
          // fully-processed clip doesn't open at 480p.
          // 3.8.x: BUT the auto pick is now DEVICE-CAPPED — HD (720p)
          // on phones, HD+ (1080p) on larger screens — matching the
          // HLS path (`pickAutoCappedLevelIdx`). We prefer the highest
          // tier AT/BELOW the cap, and only fall back UP to a bigger
          // tier when nothing at/below the cap was encoded. 4K is never
          // auto-selected; the user can still pick it (or any tier)
          // manually from the quality menu on any device. Auth-agnostic,
          // so guests on a public share get the same behaviour.
          const s = selectedVideo as any
          const urlByTier: Record<string, string | undefined> = {
            '2160p': s.streamUrl2160p,
            '1080p': s.streamUrl1080p,
            '720p': s.streamUrl720p,
            '480p': s.streamUrl480p,
          }
          // Highest→lowest ≤cap, then lowest→highest above cap as a
          // last resort.
          const order =
            autoCapHeight() >= 1080
              ? ['1080p', '720p', '480p', '2160p']
              : ['720p', '480p', '1080p', '2160p']
          for (const tier of order) {
            if (urlByTier[tier]) {
              url = urlByTier[tier]
              qualityUsed = tier as '480p' | '720p' | '1080p' | '2160p'
              break
            }
          }
        } else if (effectiveQuality === '2160p') {
          // Prefer 2160p, fall back through the ladder.
          if ((selectedVideo as any).streamUrl2160p) {
            url = (selectedVideo as any).streamUrl2160p
            qualityUsed = '2160p'
          } else if ((selectedVideo as any).streamUrl1080p) {
            url = (selectedVideo as any).streamUrl1080p
            qualityUsed = '1080p'
          } else if ((selectedVideo as any).streamUrl720p) {
            url = (selectedVideo as any).streamUrl720p
            qualityUsed = '720p'
          } else if ((selectedVideo as any).streamUrl480p) {
            url = (selectedVideo as any).streamUrl480p
            qualityUsed = '480p'
          }
        } else if (effectiveQuality === '1080p') {
          if ((selectedVideo as any).streamUrl1080p) {
            url = (selectedVideo as any).streamUrl1080p
            qualityUsed = '1080p'
          } else if ((selectedVideo as any).streamUrl720p) {
            url = (selectedVideo as any).streamUrl720p
            qualityUsed = '720p'
          } else if ((selectedVideo as any).streamUrl2160p) {
            url = (selectedVideo as any).streamUrl2160p
            qualityUsed = '2160p'
          } else if ((selectedVideo as any).streamUrl480p) {
            url = (selectedVideo as any).streamUrl480p
            qualityUsed = '480p'
          }
        } else if (effectiveQuality === '720p') {
          // Prefer 720p, fall back to 480p (fastest), then 1080p, then 2160p.
          if ((selectedVideo as any).streamUrl720p) {
            url = (selectedVideo as any).streamUrl720p
            qualityUsed = '720p'
          } else if ((selectedVideo as any).streamUrl480p) {
            url = (selectedVideo as any).streamUrl480p
            qualityUsed = '480p'
          } else if ((selectedVideo as any).streamUrl1080p) {
            url = (selectedVideo as any).streamUrl1080p
            qualityUsed = '1080p'
          } else if ((selectedVideo as any).streamUrl2160p) {
            url = (selectedVideo as any).streamUrl2160p
            qualityUsed = '2160p'
          }
        } else {
          // 480p chosen explicitly — prefer 480p, then climb.
          if ((selectedVideo as any).streamUrl480p) {
            url = (selectedVideo as any).streamUrl480p
            qualityUsed = '480p'
          } else if ((selectedVideo as any).streamUrl720p) {
            url = (selectedVideo as any).streamUrl720p
            qualityUsed = '720p'
          } else if ((selectedVideo as any).streamUrl1080p) {
            url = (selectedVideo as any).streamUrl1080p
            qualityUsed = '1080p'
          } else if ((selectedVideo as any).streamUrl2160p) {
            url = (selectedVideo as any).streamUrl2160p
            qualityUsed = '2160p'
          }
        }

        if (url) {
          if (committedVideoIdRef.current === (selectedVideo as any)?.id) {
            return
          }
          committedVideoIdRef.current = (selectedVideo as any)?.id ?? null
          // Reset player state
          currentTimeRef.current = 0
          setResolvedPlaybackQuality(qualityUsed)

          // Update video URL - this will trigger React to update the video element's src
          setVideoUrl(url)
        }
      } catch (error) {
        // Video load error - player will show error state
      }
    }

    loadVideoUrl()
  }, [selectedVideo, defaultQuality, qualityChoice, hlsUrl])

  // 1.9.4+ Phase B: hls.js attach for adaptive HLS streaming.
  //
  // CRITICAL: this effect must NEVER re-fire when only the token
  // (query string) in the HLS URL changes. The share page rotates
  // tokens whenever a new tier lands (cache key includes a tier
  // fingerprint), which would cause this effect to destroy +
  // recreate the hls.js instance and FREEZE playback — exactly
  // the bug the user kept reporting. We pin the effect's
  // dependency to `videoUrlBase` (everything before `?`), so
  // token rotations leave the running player untouched and only
  // a real source change (different video / different resource)
  // triggers a re-attach. The URL used for the actual
  // `loadSource` call is captured ONCE at attach time via a ref,
  // so segments load with whatever token was current when we
  // first attached — that token stays valid in Redis long enough
  // to outlast any sane viewing session.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    if (!videoUrl || !videoUrl.includes('.m3u8')) return

    // 1.9.4+ Phase B (Chrome 148+ fix): we no longer skip hls.js
    // for browsers that report native HLS support. Modern Chrome
    // returns `canPlayType('application/vnd.apple.mpegurl') ===
    // 'maybe'`, and the old check treated that as "Safari, let
    // the browser handle it" — meaning we never attached hls.js
    // and Chrome's own ABR was in control, producing the visible
    // 480p → 1080p ramp the user kept hitting. We now always
    // use hls.js when MediaSource is supported, which is true
    // on every desktop browser worth supporting. The async
    // `Hls.isSupported()` check below handles the only platform
    // where MSE is missing (iOS Safari) — there we fall through
    // and the <video src=...> below picks up native HLS as the
    // last resort.

    let hlsInstance: any = null
    let cancelled = false

    ;(async () => {
      try {
        const HlsModule = await import('hls.js')
        const Hls = HlsModule.default
        if (cancelled) return
        // 7.6.2: on iPhone/iPad Safari, hls.js would win this element over
        // the native `src` already set below — and an MSE stream cannot be
        // AirPlayed (the TV got audio only). Native HLS is the transport
        // there; see prefersNativeHls for the platform fingerprint.
        if (!Hls.isSupported() || prefersNativeHls(video)) {
          return
        }
        const hls = new Hls({
          manifestLoadingMaxRetry: Infinity,
          manifestLoadingRetryDelay: 1000,
          levelLoadingMaxRetry: Infinity,
          maxBufferLength: 30,
          backBufferLength: 30,
          // CRITICAL: prevent the initial 480p → 720p → 1080p
          // ABR ramp the user keeps hitting.
          //
          //  - autoStartLoad:false → no fragment fetched until
          //    we explicitly call startLoad(). Combined with
          //    pinning currentLevel inside MANIFEST_PARSED, the
          //    very first fragment is from the top tier.
          //  - abrEwmaDefaultEstimate:50Mbps → if ABR is still
          //    consulted somehow (e.g. on the very first probe
          //    before our pin takes effect), it assumes we have
          //    plenty of bandwidth and picks high.
          //  - testBandwidth:false → don't waste an HTTP round-
          //    trip measuring throughput; trust the high estimate.
          //  - capLevelToPlayerSize:false → don't downgrade the
          //    chosen level just because the <video> element is
          //    small on the page (e.g. while UI is still laying
          //    out, intrinsic player size might briefly be 100px
          //    wide and ABR would otherwise pick 480p).
          autoStartLoad: false,
          abrEwmaDefaultEstimate: 50_000_000,
          testBandwidth: false,
          capLevelToPlayerSize: false,
        })
        hlsInstance = hls
        hlsRef.current = hls
        hls.attachMedia(video)
        // FREEZE FIX: read the freshest token-bearing URL at attach
        // time. Subsequent token rotations are ignored — they live
        // in `hlsUrlRef.current` but never re-trigger this effect.
        const attachUrl = hlsUrlRef.current || videoUrl
        hls.loadSource(attachUrl)

        // 1.9.4+ Phase B / 2.2.4+: on initial manifest parse, pin
        // the player to the tier dictated by the project's
        // `previewResolution` cap (`defaultQuality` prop) — or to
        // the highest available when the project is set to "auto".
        // THEN call startLoad() to begin fetching. Because
        // autoStartLoad:false was set in the Hls() config, no
        // fragment has been requested yet, so when startLoad
        // triggers the first request it comes from the pinned
        // level. End result: the user never sees the 480p → 720p
        // → 1080p ABR ramp the hls.js default would produce, AND
        // a project capped at 720p no longer opens at 1080p just
        // because a stale 1080p tier still lives in storage.
        hls.once(Hls.Events.MANIFEST_PARSED, () => {
          if (!hls.levels || hls.levels.length === 0) return
          const chosen = pickInitialHlsLevelIdx(
            hls.levels as any,
            defaultQuality,
            qualityChoice,
          )
          hls.nextLevel = chosen
          hls.currentLevel = chosen
          // 4.0.x: set the badge to the pinned tier NOW (manifest parse
          // is fast) instead of leaving it on the "SD" anchor until the
          // first HD/HD+ fragment buffers seconds later.
          const chosenH = (hls.levels?.[chosen] as any)?.height || 0
          setResolvedPlaybackQuality(
            chosenH >= 2160 * 0.9
              ? '2160p'
              : chosenH >= 1080 * 0.9
                ? '1080p'
                : chosenH >= 720 * 0.9
                  ? '720p'
                  : '480p',
          )
          hls.startLoad(-1) // -1 = start from current playhead (0 on fresh load)
        })

        // 1.9.4+ Phase B: badge is driven by hls.js's own
        // LEVEL_SWITCHED event. This is authoritative — fires
        // the moment hls.js commits to playing a new level,
        // unlike `resize` which depended on the video element
        // catching up. With LEVEL_SWITCHED the SD/HD/HD+ badge
        // matches what's actually being decoded, not what was
        // decoded a moment ago. We keep the `resize` listener
        // below as a Safari-native-HLS fallback (Safari doesn't
        // expose hls.js events, so we depend on videoHeight
        // there).
        hls.on(Hls.Events.LEVEL_SWITCHED, (_: any, data: any) => {
          const lvl = hls.levels?.[data?.level]
          if (!lvl) return
          const h = lvl.height || 0
          if (h >= 2160 * 0.9) setResolvedPlaybackQuality('2160p')
          else if (h >= 1080 * 0.9) setResolvedPlaybackQuality('1080p')
          else if (h >= 720 * 0.9) setResolvedPlaybackQuality('720p')
          else setResolvedPlaybackQuality('480p')
        })

        // 4.0.x: we no longer anchor the badge to 480p on attach. The
        // stream is pinned to the target tier at MANIFEST_PARSED (above)
        // and the badge is set to that same tier right there — so it
        // reads HD/HD+ from the start instead of flashing "SD" for the
        // couple of seconds it took the first HD fragment to buffer
        // (which is when LEVEL_SWITCHED used to first fire). The
        // LEVEL_SWITCHED + resize listeners still keep it honest
        // afterwards (manual quality changes, Safari native HLS).

        // Source of truth for "what's actually playing" is the
        // video element's videoHeight — it changes the instant
        // hls.js swaps to a new variant's segments. Compared to
        // listening on Hls.Events.LEVEL_SWITCHED, this:
        //   - fires on the initial level too (LEVEL_SWITCHED only
        //     fires on changes after the first level loads, so
        //     the badge stayed stuck on whatever the initial
        //     useState value was), and
        //   - works for native HLS on Safari as well, where we
        //     bypass hls.js entirely.
        const onResize = () => {
          const h = video.videoHeight || 0
          if (h <= 0) return
          if (h >= 2160 * 0.9) setResolvedPlaybackQuality('2160p')
          else if (h >= 1080 * 0.9) setResolvedPlaybackQuality('1080p')
          else if (h >= 720 * 0.9) setResolvedPlaybackQuality('720p')
          else setResolvedPlaybackQuality('480p')
        }
        video.addEventListener('resize', onResize)
        video.addEventListener('loadedmetadata', onResize)
        // Stash on the cleanup so the listener is removed when
        // hls.js is destroyed.
        ;(hls as any)._onResize = onResize
      } catch {
        // hls.js failed to load (offline cache miss, blocked, etc.).
        // The <video src> will try to play the .m3u8 anyway —
        // Safari handles it, others will surface an error to the
        // user via the standard <video> error path.
      }
    })()

    return () => {
      cancelled = true
      // 1.9.4+ Phase B: destroy whichever instance hlsRef now
      // points to — `reloadHlsInPlace` may have swapped the
      // captured `hlsInstance` for a fresh one mid-life, and
      // we don't want to leak that new instance when the
      // viewer navigates to a different clip.
      const current = hlsRef.current
      if (current) {
        try {
          const onResize = (current as any)._onResize
          if (onResize) {
            video.removeEventListener('resize', onResize)
            video.removeEventListener('loadedmetadata', onResize)
          }
          current.destroy()
        } catch {}
        hlsRef.current = null
      } else if (hlsInstance) {
        // Race: async attach hadn't finished assigning hlsRef
        // when cleanup ran. Fall back to the local closure.
        try {
          hlsInstance.destroy()
        } catch {}
      }
    }
    // 1.9.4+ Phase B: depend on `videoUrl` directly. With the
    // `committedVideoIdRef` guard upstream, videoUrl no longer
    // mutates on token rotation (we commit a single URL per
    // videoId and never replace it mid-session), so this dep
    // doesn't trigger the cleanup→recreate freeze we used to
    // worry about. Using `[videoUrl]` is also necessary because
    // the body's early-return reads `videoUrl` from the closure;
    // depending on a memo derived from hlsUrl (the previous fix)
    // could fire the effect with a stale empty `videoUrl` and
    // miss the actual attach window.
  }, [videoUrl])

  // 1.9.4+ Phase B (Frame.io behaviour — NO auto-upgrade):
  //
  // When a higher tier finishes encoding mid-watch, the player
  // does NOTHING automatic. The new tier simply shows up in
  // the Quality menu as a clickable row (via the readySet
  // logic in `pendingQualities` + `availableQualities`).
  // Playback continues uninterrupted at whatever the user is
  // currently watching. If the user wants the higher quality,
  // they click it — `handleQualityChoiceChange` does the
  // switch (cheap path if the tier is already in hls.levels,
  // expensive `reloadHlsInPlace` if it isn't).
  //
  // No MP4 → HLS transition either: if the user opened while
  // only MP4 was ready, they stay on MP4 for that session.
  // A page refresh is the only way to pick up HLS once it
  // catches up — which the user explicitly confirmed they
  // prefer over any kind of mid-session swap.

  // Handle initial seek from URL parameters (only once on mount)
  useEffect(() => {
    const video = videoRef.current
    if (initialSeekTime !== null && video && videoUrl && !hasInitiallySeenRef.current) {
      const handleLoadedMetadata = () => {
        if (video && initialSeekTime !== null) {
          // Ensure timestamp is within video duration
          const duration = video.duration
          const seekTime = Math.min(initialSeekTime, duration)

          video.currentTime = seekTime
          currentTimeRef.current = seekTime

          // 1.9.4+ Phase B: when the URL signals autoplay (the
          // "new tier arrived, refresh-and-resume" path), call
          // play() here so the reload feels seamless from the
          // user's POV. Mobile browsers can still block this
          // silently — that's fine, they get a tap-to-play.
          if (autoPlayOnInitialSeek) {
            video.play().catch(() => {})
          }

          // Mark that we've done the initial seek
          hasInitiallySeenRef.current = true
        }
      }

      // If metadata already loaded, seek immediately
      if (video.readyState >= 1) {
        handleLoadedMetadata()
      } else {
        // Otherwise wait for metadata to load
        video.addEventListener('loadedmetadata', handleLoadedMetadata, { once: true })
      }

      return () => {
        video.removeEventListener('loadedmetadata', handleLoadedMetadata)
      }
    }
  }, [initialSeekTime, videoUrl])


  // Expose current time for CommentSection
  useEffect(() => {
    const handleGetCurrentTime = (e: CustomEvent) => {
      if (e.detail.callback) {
        // 6.2.1: read the element directly. `currentTimeRef` is updated by a
        // 200 ms-throttled `timeupdate`, so capturing at the very end of a
        // clip could land up to a fifth of a second short — and the last
        // update before playback stops is often swallowed entirely. The ref
        // stays as the fallback for the brief window before metadata loads.
        const live = videoRef.current?.currentTime
        const exact =
          typeof live === 'number' && Number.isFinite(live) ? live : currentTimeRef.current
        e.detail.callback(exact, selectedVideoIdRef.current)
      }
    }

    window.addEventListener('getCurrentTime' as any, handleGetCurrentTime as EventListener)
    return () => {
      window.removeEventListener('getCurrentTime' as any, handleGetCurrentTime as EventListener)
    }
  }, [])

  // Expose selected video ID
  useEffect(() => {
    const handleGetSelectedVideoId = (e: CustomEvent) => {
      if (e.detail.callback) {
        e.detail.callback(selectedVideoIdRef.current)
      }
    }

    window.addEventListener('getSelectedVideoId' as any, handleGetSelectedVideoId as EventListener)
    return () => {
      window.removeEventListener('getSelectedVideoId' as any, handleGetSelectedVideoId as EventListener)
    }
  }, [])


  // Handle seek to timestamp requests from comments
  useEffect(() => {
    const handleSeekToTime = (e: CustomEvent) => {
      const { timestamp, videoId } = e.detail

      // If videoId is specified and different from current, try to switch to it
      if (videoId && videoId !== selectedVideo.id) {
        const targetVideoIndex = displayVideos.findIndex(v => v.id === videoId)
        if (targetVideoIndex !== -1) {
          setSelectedVideoIndex(targetVideoIndex)
          // Wait for video to load before seeking
          setTimeout(() => {
            if (videoRef.current) {
              videoRef.current.currentTime = timestamp
              currentTimeRef.current = timestamp
              setCurrentTimeState(timestamp)
            }
          }, 500)
          return
        }
      }

      // Same video - just seek
      if (videoRef.current) {
        videoRef.current.currentTime = timestamp
        currentTimeRef.current = timestamp
        setCurrentTimeState(timestamp)
      }
    }

    window.addEventListener('seekToTime' as any, handleSeekToTime as EventListener)
    return () => {
      window.removeEventListener('seekToTime' as any, handleSeekToTime as EventListener)
    }
  }, [selectedVideo.id, displayVideos])

  // Pause video when user starts typing a comment
  useEffect(() => {
    const handlePauseForComment = () => {
      if (videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause()
      }
    }

    window.addEventListener('pauseVideoForComment', handlePauseForComment)
    return () => {
      window.removeEventListener('pauseVideoForComment', handlePauseForComment)
    }
  }, [])

  /**
   * Apply playback speed to the video element — and make it STICK.
   *
   * 7.5.1: `defaultPlaybackRate` is written alongside `playbackRate`, and
   * the rate is re-applied whenever the element loads media. Proven in a
   * browser, not assumed: setting `playbackRate = 2` and then calling
   * `load()` (or swapping `src`) leaves the element at 1×, because the HTML
   * media load algorithm resets the rate to `defaultPlaybackRate`. Setting
   * BOTH survives it. That mattered here because this player swaps `src`
   * behind the user's back — a quality switch, an HLS master re-attach, a
   * version change — and the effect above only ran when the React state
   * changed. So the pill kept saying 2× while the picture had quietly
   * dropped to 1×, with nothing in the UI admitting it.
   *
   * `ratechange` is watched too: hls.js and Safari's native HLS both touch
   * the rate on their own in some recovery paths, and this is the only
   * place that knows what the user actually chose. The guard on `!== ` is
   * what keeps that from being an infinite loop.
   */
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const apply = () => {
      // defaultPlaybackRate first: it is what a reload restores FROM.
      if (video.defaultPlaybackRate !== playbackSpeed) {
        video.defaultPlaybackRate = playbackSpeed
      }
      if (video.playbackRate !== playbackSpeed) {
        video.playbackRate = playbackSpeed
      }
    }
    apply()
    video.addEventListener('loadedmetadata', apply)
    video.addEventListener('canplay', apply)
    video.addEventListener('ratechange', apply)
    return () => {
      video.removeEventListener('loadedmetadata', apply)
      video.removeEventListener('canplay', apply)
      video.removeEventListener('ratechange', apply)
    }
    // videoUrl: a new source means a fresh element load to re-arm against.
  }, [playbackSpeed, videoUrl])


  useEffect(() => {
    reverseRef.current = reverse
    reverseRunningRef.current = reverseRunning
    playbackSpeedRef.current = playbackSpeed
  }, [reverse, reverseRunning, playbackSpeed])

  /** Enter reverse: native forward motion stops, the shuttle takes over at
   *  1x backwards. Speed is reset to 1 on the way in — reverse is its own
   *  gear, not "0.5x but backwards". */
  const enterReverse = useCallback(() => {
    const video = videoRef.current
    if (video && !video.paused) video.pause()
    setPlaybackSpeed(1)
    setReverse(true)
    setReverseRunning(true)
  }, [])

  /** Leave reverse at `speed`, resuming forward playback when the shuttle
   *  was in motion — so L out of a running reverse keeps playing, forwards. */
  const exitReverse = useCallback((speed: number, resume: boolean) => {
    setReverse(false)
    setReverseRunning(false)
    setPlaybackSpeed(speed)
    if (resume) {
      void videoRef.current?.play().catch(() => {})
      setIsPlaying(true)
    }
  }, [])

  /**
   * The shuttle itself, paced by seek COMPLETION.
   *
   * The first cut stepped currentTime back on every tick that owed a frame
   * and never waited for the seek to finish. A backward seek on H.264 decodes
   * from the previous keyframe up to the target — up to a whole GOP — so 25
   * of them a second saturated the decoder: the attribute moved (and the
   * timeline with it) while no frame was ever presented. The picture froze
   * on the frame where reverse began.
   *
   * Now exactly one seek is in flight; the next is issued only after
   * `seeked` (with a watchdog for the rare seek that never reports back).
   * Elapsed time keeps accruing meanwhile, so the next step skips however
   * many frames the clock says — real-time speed on average, every visible
   * frame a rendered one. Smoothness is whatever the decoder can sustain:
   * choppier on long-GOP HLS, but MOVING, which is the whole point. Stops
   * at 0 and leaves reverse mode there. Every step announces itself the way
   * the arrow keys do, so the comment box's timecode chip follows.
   */
  useEffect(() => {
    if (!reverse || !reverseRunning) return
    const video = videoRef.current
    if (!video) return
    const fps = selectedVideo?.fps && selectedVideo.fps > 0 ? selectedVideo.fps : 24
    const frame = 1 / fps
    const SEEK_WATCHDOG_MS = 600
    let last = performance.now()
    let debt = 0
    let inFlight = false
    let inFlightSince = 0
    let raf = 0
    const onSeeked = () => {
      inFlight = false
    }
    video.addEventListener('seeked', onSeeked)
    const announce = (time: number) => {
      currentTimeRef.current = time
      window.dispatchEvent(
        new CustomEvent('videoTimeUpdated', {
          detail: { time, videoId: selectedVideoIdRef.current },
        }),
      )
    }
    const tick = (now: number) => {
      // Something (an autoplay-on-seek path) may have started forward
      // motion under us — reverse owns the transport while it runs.
      if (!video.paused) video.pause()
      if (inFlight && now - inFlightSince > SEEK_WATCHDOG_MS) inFlight = false
      const step = advanceShuttle(debt, (now - last) / 1000, playbackSpeed, fps, !inFlight)
      debt = step.debt
      last = now
      if (step.frames > 0) {
        const next = video.currentTime - step.frames * frame
        if (next <= 0) {
          video.currentTime = 0
          announce(0)
          setReverseRunning(false)
          setReverse(false)
          return
        }
        inFlight = true
        inFlightSince = now
        video.currentTime = next
        announce(next)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      video.removeEventListener('seeked', onSeeked)
    }
  }, [reverse, reverseRunning, playbackSpeed, selectedVideo?.fps])

  // Keyboard shortcuts: Ctrl+Space (play/pause), Ctrl+,/. (speed), Ctrl+/ (reset speed), Ctrl+J/L (frame step), Shift+Enter (fullscreen)
  useEffect(() => {
    const handleKeyboard = (e: KeyboardEvent) => {
      // Compare overlay is open → it owns the player shortcuts.
      if (showComparisonRef.current) return
      if (!videoRef.current) return

      const video = videoRef.current

      // 7.20.2: Shift+Enter — fullscreen on, and off again, the way Esc
      // leaves it (Dragos's shortcut). Never while typing: in the comment
      // composer and the edit box Shift+Enter is a new line and continues a
      // list (src/lib/comment-list-keys.ts), and that must keep working. A
      // held key does not flicker in and out. Goes through the same toggle
      // as the button, so Android's in-page fullscreen and iPhone's native
      // one behave exactly as a click would.
      if (e.key === 'Enter' && e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null
        const tag = target?.tagName
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        ) {
          return
        }
        e.preventDefault()
        e.stopPropagation()
        if (!e.repeat) toggleFullscreenRef.current?.()
        return
      }

      // 1.1.1+: every Ctrl-based shortcut below also requires
      // `!e.metaKey` so the macOS Character Viewer (Ctrl+Cmd+Space)
      // and any other Cmd-augmented combos fall through to the OS
      // instead of being swallowed by the player. Previously
      // Ctrl+Cmd+Space matched the play/pause check and killed the
      // emoji picker via preventDefault().

      // Ctrl+Space: Play/Pause
      if (e.ctrlKey && !e.metaKey && e.code === 'Space') {
        e.preventDefault()
        e.stopPropagation()
        if (video.paused) {
          video.play()
        } else {
          video.pause()
        }
        return
      }

      // Ctrl+, / Ctrl+. : one step down / up the speed ladder.
      //
      // 7.5.1: these used to add or subtract 0.25 with their own 0.25–2.0
      // bounds, which since 7.5.0 could land on speeds that no longer
      // exist — 0.75× (slowdowns are gone) or 1.75× (never on the ladder),
      // neither of which the menu can display as active or the Save button
      // can write into the file. They now walk the same list as J/L and the
      // menu, so every surface agrees on which speeds exist.
      if (e.ctrlKey && !e.metaKey && (e.code === 'Comma' || e.key === '<')) {
        e.preventDefault()
        e.stopPropagation()
        setPlaybackSpeed((prev) => PLAYBACK_SPEEDS[Math.max(0, nearestSpeedIndex(prev) - 1)])
        return
      }

      if (e.ctrlKey && !e.metaKey && (e.code === 'Period' || e.key === '>')) {
        e.preventDefault()
        e.stopPropagation()
        setPlaybackSpeed(
          (prev) =>
            PLAYBACK_SPEEDS[
              Math.min(PLAYBACK_SPEEDS.length - 1, nearestSpeedIndex(prev) + 1)
            ],
        )
        return
      }

      // Ctrl+/: Reset speed to 1.0x — forwards. 7.6.0: leaving reverse too,
      // resuming forward playback if the shuttle was in motion.
      if (e.ctrlKey && !e.metaKey && (e.code === 'Slash' || e.key === '/' || e.key === '?')) {
        e.preventDefault()
        e.stopPropagation()
        if (reverseRef.current) {
          const wasRunning = reverseRunningRef.current
          setReverse(false)
          setReverseRunning(false)
          if (wasRunning) {
            void video.play().catch(() => {})
            setIsPlaying(true)
          }
        }
        setPlaybackSpeed(1.0)
        return
      }

      // Ctrl+J: Go back one frame
      if (e.ctrlKey && !e.metaKey && e.code === 'KeyJ') {
        e.preventDefault()
        e.stopPropagation()
        if (!selectedVideo?.fps) return

        if (!video.paused) {
          video.pause()
        }

        const frameDuration = 1 / selectedVideo.fps
        video.currentTime = Math.max(0, video.currentTime - frameDuration)
        currentTimeRef.current = video.currentTime // Update ref for comment timecode
        window.dispatchEvent(new CustomEvent('videoTimeUpdated', {
          detail: { time: currentTimeRef.current, videoId: selectedVideoIdRef.current }
        }))
        return
      }

      // Ctrl+L: Go forward one frame
      if (e.ctrlKey && !e.metaKey && e.code === 'KeyL') {
        e.preventDefault()
        e.stopPropagation()
        if (!selectedVideo?.fps) return

        if (!video.paused) {
          video.pause()
        }

        const frameDuration = 1 / selectedVideo.fps
        const duration = Number.isFinite(video.duration) ? video.duration : undefined
        video.currentTime = duration
          ? Math.min(duration, video.currentTime + frameDuration)
          : video.currentTime + frameDuration
        currentTimeRef.current = video.currentTime // Update ref for comment timecode
        window.dispatchEvent(new CustomEvent('videoTimeUpdated', {
          detail: { time: currentTimeRef.current, videoId: selectedVideoIdRef.current }
        }))
        return
      }

      // 1.9.0+: Escape exits range-edit mode (any focus context).
      if (e.code === 'Escape' && rangeEditingRef.current) {
        e.preventDefault()
        e.stopPropagation()
        setRangeEditActive(false)
        return
      }

      // ArrowUp / ArrowDown: jump between timeline markers on the active
      // version (4.1.0+). ↑ = previous marker before the playhead, ↓ =
      // next marker after it. When there's no marker left in that
      // direction we fall back to the very first frame (↑) or the last
      // frame (↓) — so the keys double as "back to start / go to end".
      // Skipped while typing in an input / textarea / contenteditable and
      // ignored with any modifier held so OS shortcuts fall through.
      if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const target = e.target as HTMLElement | null
        if (target) {
          const tag = target.tagName
          if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            tag === 'SELECT' ||
            target.isContentEditable
          ) {
            return
          }
        }
        e.preventDefault()
        e.stopPropagation()
        const goUp = e.code === 'ArrowUp'
        const nowMs = (video.currentTime || 0) * 1000
        const EPS = 20 // ms tolerance so we don't re-land on the marker we're on
        const flags = activeVersionMarkersRef.current // already sorted asc
        const duration = Number.isFinite(video.duration) ? video.duration : undefined
        let targetSec: number
        if (goUp) {
          const prev = [...flags].reverse().find((m) => m.timestampMs < nowMs - EPS)
          targetSec = prev ? prev.timestampMs / 1000 : 0
        } else {
          const next = flags.find((m) => m.timestampMs > nowMs + EPS)
          targetSec = next ? next.timestampMs / 1000 : duration ?? nowMs / 1000
        }
        targetSec =
          duration != null ? Math.max(0, Math.min(duration, targetSec)) : Math.max(0, targetSec)
        video.currentTime = targetSec
        currentTimeRef.current = targetSec
        window.dispatchEvent(
          new CustomEvent('videoTimeUpdated', {
            detail: { time: targetSec, videoId: selectedVideoIdRef.current },
          }),
        )
        return
      }

      // ArrowLeft / ArrowRight: step one frame (1.0.7+). Same
      // behaviour as Ctrl+J / Ctrl+L but without the modifier so it
      // matches Frame.io / DaVinci Resolve muscle memory. We skip the
      // shortcut when the user is typing in an input / textarea /
      // contenteditable so it doesn't fight with caret movement —
      // EXCEPT in range-edit mode, where ←/→ is intentionally
      // hijacked to move the yellow OUT handle.
      //
      // 1.9.1+: Shift + ←/→ jumps 1 second instead of 1 frame.
      // Frame.io / DaVinci convention for fast scrubbing. The
      // range-edit branch uses the same step size so the yellow
      // OUT handle also jumps 1 second at a time when Shift is
      // held — convenient for marking longer selections.
      if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
        // Still block other modifiers — those are browser / OS
        // shortcuts we shouldn't hijack.
        if (e.ctrlKey || e.metaKey || e.altKey) return
        const rangeEditing = rangeEditingRef.current
        const target = e.target as HTMLElement | null
        if (target && !rangeEditing) {
          const tag = target.tagName
          if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            tag === 'SELECT' ||
            target.isContentEditable
          ) {
            return
          }
        }

        e.preventDefault()
        e.stopPropagation()

        if (!video.paused) {
          video.pause()
        }

        // Fall back to ~30 fps when we don't know the real frame rate
        // yet — gives a sensible "one frame" step on the first key
        // press while the metadata is still loading.
        const fps = selectedVideo?.fps && selectedVideo.fps > 0 ? selectedVideo.fps : 30
        const frameDuration = 1 / fps
        // 1.9.1+: Shift = 1 second jump; no Shift = 1 frame step.
        const stepSize = e.shiftKey ? 1 : frameDuration
        const direction = e.code === 'ArrowLeft' ? -1 : 1

        // 1.9.0+: range-edit branch. Instead of stepping the
        // playhead, we move the YELLOW OUT handle. The IN point is
        // pinned at pendingInTimeRef (captured the moment the user
        // focused the input). The first arrow press in this mode
        // seeds OUT at IN + 1 step. Subsequent presses extend or
        // contract OUT by one step (frame or second depending on
        // Shift), clamped to [IN + 1 frame, duration]. We also
        // scrub the video to OUT so the user sees the exact frame
        // they're marking.
        if (rangeEditing) {
          const inTime = pendingInTimeRef.current ?? video.currentTime
          const currentOut = pendingOutTimeRef.current ?? inTime + stepSize
          // Quantise to whole frames so repeated taps land cleanly
          // even when Shift is held (1 second is rarely a whole
          // number of frames at 23.976/29.97 etc).
          const quantize = (t: number) => Math.round(t * fps) / fps
          const minOut = quantize(inTime + frameDuration)
          const proposedOut = quantize(currentOut + direction * stepSize)
          const duration = Number.isFinite(video.duration) ? video.duration : Number.POSITIVE_INFINITY
          const nextOut = Math.max(minOut, Math.min(duration, proposedOut))
          // Scrub video to the new OUT frame for visual feedback.
          video.currentTime = nextOut
          currentTimeRef.current = nextOut
          window.dispatchEvent(
            new CustomEvent('videoTimeUpdated', {
              detail: { time: nextOut, videoId: selectedVideoIdRef.current },
            }),
          )
          // Push the new range so the yellow handle + chip update.
          window.dispatchEvent(
            new CustomEvent('setCommentRange', {
              detail: {
                inTime,
                outTime: nextOut,
                videoId: selectedVideoIdRef.current,
              },
            }),
          )
          return
        }

        // Normal-mode behaviour.
        const next = video.currentTime + direction * stepSize
        const duration = Number.isFinite(video.duration) ? video.duration : undefined
        video.currentTime = duration
          ? Math.max(0, Math.min(duration, next))
          : Math.max(0, next)
        currentTimeRef.current = video.currentTime
        window.dispatchEvent(new CustomEvent('videoTimeUpdated', {
          detail: { time: currentTimeRef.current, videoId: selectedVideoIdRef.current }
        }))
        return
      }
    }

    // Use capture phase to intercept events before they reach other elements
    window.addEventListener('keydown', handleKeyboard, { capture: true })
    return () => {
      window.removeEventListener('keydown', handleKeyboard, { capture: true })
    }
  }, [selectedVideo])

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const now = Date.now()
      // Throttle to update max every 200ms instead of 60 times per second
      if (now - lastTimeUpdateRef.current > 200) {
        currentTimeRef.current = videoRef.current.currentTime
        setCurrentTimeState(videoRef.current.currentTime)
        lastTimeUpdateRef.current = now
        // 1.2.0+: broadcast playback ticks so the CommentInput's
        // always-on timestamp chip can reflect the live playhead even
        // when nothing is focused. Same payload shape as the existing
        // seek/skip emissions.
        window.dispatchEvent(new CustomEvent('videoTimeUpdated', {
          detail: { time: currentTimeRef.current, videoId: selectedVideoIdRef.current }
        }))
      }
    }
  }

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const dur = videoRef.current.duration

      // 6.14.0: carry the playhead across a version switch.
      //
      // Picking another version swaps the <video> src, and a fresh element
      // starts at 0 — but `currentTimeRef` (and with it the timeline UI) still
      // held the old position. So the bar looked right, the preview looked
      // right, and pressing Play jumped to the beginning. The bar was telling
      // the truth about where you were; the element simply hadn't been told.
      //
      // Only when the element really is at the start: an initial seek from a
      // comment deep-link has already positioned it by this point, and this
      // must not undo it.
      const resumeAt = currentTimeRef.current
      if (
        Number.isFinite(dur) &&
        dur > 0 &&
        resumeAt > 0.05 &&
        videoRef.current.currentTime < 0.05
      ) {
        const target = Math.min(resumeAt, Math.max(0, dur - 0.05))
        videoRef.current.currentTime = target
        currentTimeRef.current = target
        setCurrentTimeState(target)
      }

      setVideoDuration(dur)
      setVolume(videoRef.current.volume)
      setIsMuted(videoRef.current.muted)
      // 4.x: surface the true media duration so the parent can correct a
      // stale stored `duration` (the card's value). Guarded to a real,
      // finite, positive number so a not-yet-ready element never reports 0/∞.
      const vid = selectedVideoIdRef.current
      if (onRealDurationDetected && vid && Number.isFinite(dur) && dur > 0) {
        onRealDurationDetected(vid, dur)
      }
    }
  }

  const handleTimelineSeek = (timestamp: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp
      currentTimeRef.current = timestamp
      setCurrentTimeState(timestamp)
    }
  }

  const handlePlayPause = () => {
    // 7.6.0: in reverse mode the play button pauses/resumes the shuttle, not
    // the element (which is deliberately paused the whole time).
    if (reverse) {
      setReverseRunning((running) => !running)
      return
    }
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play()
        setIsPlaying(true)
      } else {
        videoRef.current.pause()
        setIsPlaying(false)
      }
    }
  }

  // 1.9.0+: keep refs in sync with the range-edit module + the
  // pending comment range. The arrow handler below reads these
  // synchronously, so the refs need to update the moment the chip
  // is clicked or the range hook recomputes its in/out times.
  useEffect(() => {
    rangeEditingRef.current = isRangeEditActive()
    const onEdit = (e: Event) => {
      const detail = (e as CustomEvent).detail as { active?: boolean } | undefined
      rangeEditingRef.current = Boolean(detail?.active)
    }
    const onRange = (e: Event) => {
      const detail = (e as CustomEvent).detail as
        | { inTime?: number | null; outTime?: number | null; videoId?: string }
        | undefined
      if (!detail) return
      // Filter by video so cross-clip events don't poison our refs.
      if (
        detail.videoId &&
        selectedVideoIdRef.current &&
        detail.videoId !== selectedVideoIdRef.current
      ) {
        return
      }
      pendingInTimeRef.current =
        typeof detail.inTime === 'number' ? detail.inTime : null
      pendingOutTimeRef.current =
        typeof detail.outTime === 'number' ? detail.outTime : null
    }
    window.addEventListener('commentRangeEditChanged', onEdit as EventListener)
    window.addEventListener('commentRangeStateChanged', onRange as EventListener)
    return () => {
      window.removeEventListener('commentRangeEditChanged', onEdit as EventListener)
      window.removeEventListener('commentRangeStateChanged', onRange as EventListener)
    }
  }, [])

  // 1.8.2+: Frame.io / YouTube-style Space-to-play/pause. Listens
  // on document so it works whether the user clicked the video
  // first or not. Critical guard: never trigger when the focus is
  // in an editable element — the comment input is right next to
  // the player and stealing Space mid-sentence would be terrible.
  //
  // 4.7.x: plain K / J / L shortcuts (same guards):
  //   Space        — play / pause
  //   K            — back to 1x forwards + play/pause toggle (7.6.1)
  //   J            — slower (playback rate −0.25×, floor 0.25×)
  //   L            — faster (playback rate +0.25×, ceil 2×)
  // Uses `e.code` so it's layout- and case-independent (Shift/CapsLock
  // don't matter). Speed changes go through `setPlaybackSpeed`, which the
  // existing effect applies to the <video> and the on-screen speed control.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Compare overlay is open → it owns the player shortcuts.
      if (showComparisonRef.current) return
      // Ignore when the user is typing somewhere: <input>,
      // <textarea>, <select>, or any element with contentEditable.
      const target = e.target as HTMLElement | null
      const isEditable =
        !!target?.isContentEditable ||
        (target instanceof HTMLElement &&
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
      if (isEditable) return
      // Ignore when a modifier is held — we don't want to hijack the
      // browser's Ctrl/Cmd shortcuts (and the Ctrl+J/L frame-step combos
      // are handled by the other keyboard effect).
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const video = videoRef.current
      if (!video) return

      // K or Space → play / pause.
      //
      // 7.5.1: pausing KEEPS the chosen speed. 6.9.0 reset it to 1× here on
      // the theory that "stopping means back to normal", which was wrong in
      // both directions: the mouse play/pause button never did it, so the
      // same action had two behaviours depending on how you triggered it,
      // and a speed is now a decision about the clip (you can even save it
      // into the file) rather than a scrubbing accident. Someone reviewing
      // at 2× pauses to write a note and expects 2× when they resume.
      // 7.6.1: K and Space part ways. K is "back to 1x, forwards" — whatever
      // the speed, in or out of reverse — AND a play/pause toggle on top: if
      // anything was moving (forwards at 2x, or the reverse shuttle) K stops
      // it at 1x; if the clip was paused, K starts it forwards at 1x. Space is
      // play/pause and nothing else (7.5.1 already stopped it from touching
      // the speed). One key that normalises and stops, one key that only
      // stops: neither ever surprises the other.
      if (e.code === 'KeyK') {
        e.preventDefault()
        const wasMoving = reverseRef.current ? reverseRunningRef.current : !video.paused
        if (reverseRef.current) {
          // Leave reverse at 1x without auto-resume; the toggle below decides.
          exitReverse(1, false)
        } else {
          setPlaybackSpeed(1)
        }
        if (wasMoving) {
          video.pause()
          setIsPlaying(false)
        } else {
          void video.play().catch(() => {})
          setIsPlaying(true)
        }
        return
      }
      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault()
        // 7.6.0: in reverse mode Space pauses/resumes the shuttle.
        if (reverseRef.current) {
          setReverseRunning((running) => !running)
          return
        }
        if (video.paused) {
          void video.play()
          setIsPlaying(true)
        } else {
          video.pause()
          setIsPlaying(false)
        }
        return
      }

      // J → one step slower, L → one step faster, both along the SAME ladder
      // the speed menu shows. 6.9.0: L used to add 0.25 and stop dead at 2×,
      // so 4× and 8× existed in the menu but were unreachable by keyboard.
      // Now both walk the real list and stop at its ends.
      //
      // 7.6.0: the ladder continues below its bottom rung into REVERSE, the
      // way a shuttle control does: at 1x, J goes to 0.5x; J again goes into
      // reverse (1x backwards); L out of reverse returns to 0.5x forwards
      // and keeps playing if the shuttle was running. Further J presses in
      // reverse do nothing — there is one reverse gear.
      if (e.code === 'KeyJ') {
        e.preventDefault()
        if (reverseRef.current) return
        const i = nearestSpeedIndex(playbackSpeedRef.current)
        if (i === 0) enterReverse()
        else setPlaybackSpeed(PLAYBACK_SPEEDS[i - 1])
        return
      }
      if (e.code === 'KeyL') {
        e.preventDefault()
        if (reverseRef.current) {
          exitReverse(PLAYBACK_SPEEDS[0], reverseRunningRef.current)
          return
        }
        const i = nearestSpeedIndex(playbackSpeedRef.current)
        setPlaybackSpeed(PLAYBACK_SPEEDS[Math.min(PLAYBACK_SPEEDS.length - 1, i + 1)])
        return
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [enterReverse, exitReverse])

  const handleVolumeChange = (newVolume: number) => {
    if (videoRef.current) {
      videoRef.current.volume = newVolume
      setVolume(newVolume)
      if (newVolume > 0 && isMuted) {
        videoRef.current.muted = false
        setIsMuted(false)
      }
    }
  }

  const handleToggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !videoRef.current.muted
      setIsMuted(videoRef.current.muted)
    }
  }

  /**
   * 7.13.3: in-page fullscreen (Android). A fixed-position container, a manual
   * `isFullscreen`, and one history entry so the Back gesture leaves it —
   * Chrome's own notice teaches "touch the back button" as the way out of
   * fullscreen, and without the entry that gesture would leave the page.
   */
  const enterInPageFullscreen = useCallback(() => {
    if (inPageFullscreenRef.current) return
    inPageFullscreenRef.current = true
    setInPageFullscreen(true)
    setIsFullscreen(true)
    try {
      if (!isInPageFullscreenHistoryState(window.history.state)) {
        // Next.js patches pushState to carry its router state along, so this
        // is a first-class entry: Back from it restores the same page without
        // a fetch or a reload.
        window.history.pushState({ [IN_PAGE_FULLSCREEN_HISTORY_KEY]: true }, '')
      }
    } catch {
      /* no history (sandboxed frame) — the Minimize button still exits */
    }
  }, [])

  const exitInPageFullscreen = useCallback(() => {
    if (!inPageFullscreenRef.current) return
    inPageFullscreenRef.current = false
    setInPageFullscreen(false)
    setIsFullscreen(false)
    // Pop our entry if it is still the current one, so a later Back goes
    // where it went before fullscreen rather than "leaving fullscreen" a
    // second time. If the page replaced the entry meanwhile (a version switch
    // runs router.replace) the marker is gone and there is nothing to pop;
    // the leftover entry then points at this same page, which is harmless.
    try {
      if (isInPageFullscreenHistoryState(window.history.state)) {
        window.history.back()
      }
    } catch {
      /* ignore */
    }
  }, [])

  /**
   * Leave fullscreen, whichever way we got in.
   *
   * Four exits, because there are four entrances: element fullscreen
   * (desktop, the usual path), the webkit-prefixed variant, iPhone Safari's
   * native <video> fullscreen — which `document.exitFullscreen` does not know
   * about at all, so it has to be dismissed on the element — and, since
   * 7.13.3, the in-page fullscreen Android gets instead of the browser's.
   */
  const exitFullscreenIfActive = useCallback(() => {
    if (inPageFullscreenRef.current) {
      exitInPageFullscreen()
      return
    }
    const video = videoRef.current as any
    if (document.exitFullscreen && document.fullscreenElement) {
      Promise.resolve(document.exitFullscreen()).catch(() => {})
    } else if ((document as any).webkitExitFullscreen && (document as any).webkitFullscreenElement) {
      ;(document as any).webkitExitFullscreen()
    } else if (video?.webkitDisplayingFullscreen && video.webkitExitFullscreen) {
      try {
        video.webkitExitFullscreen()
      } catch {
        /* already gone */
      }
    }
    setIsFullscreen(false)
  }, [exitInPageFullscreen])

  const handleToggleFullscreen = () => {
    if (!containerRef.current || !videoRef.current) return

    // 7.13.3: Android never asks the browser — see enterInPageFullscreen.
    if (useInPageFullscreen) {
      if (inPageFullscreenRef.current) exitInPageFullscreen()
      else enterInPageFullscreen()
      return
    }

    const el = containerRef.current as any
    const video = videoRef.current as any // Type cast for webkit APIs
    const isFs = !!(
      document.fullscreenElement || (document as any).webkitFullscreenElement
    )

    if (!isFs) {
      // Prefer ELEMENT fullscreen on the player container so our custom
      // controls (timeline, comments, markers) stay visible AND the
      // fill-CSS below stretches the video to the screen. Fall back to
      // native VIDEO fullscreen only where element fullscreen isn't
      // available (notably iPhone Safari, which fills natively anyway).
      if (el.requestFullscreen) {
        Promise.resolve(el.requestFullscreen()).catch(() => {})
        setIsFullscreen(true)
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen()
        setIsFullscreen(true)
      } else if (video.webkitEnterFullscreen) {
        // iPhone Safari path: no element fullscreen, only the NATIVE <video>
        // fullscreen. Its catch: it only works once the element has actually
        // started loading/presenting its media. Before the first play iOS
        // often keeps readyState low and `webkitEnterFullscreen()` silently
        // no-ops — that's the "fullscreen does nothing until I hit play" bug.
        // Fix: if the media isn't presentable yet, kick loading/playback in
        // THIS tap gesture and enter fullscreen the moment it's ready.
        const enterNativeFs = () => {
          try {
            video.webkitEnterFullscreen()
            setIsFullscreen(true)
          } catch (error) {
            logError('Failed to enter fullscreen:', error)
          }
        }
        // HAVE_CURRENT_DATA (2) or better → present a frame right away.
        if (video.readyState >= 2) {
          enterNativeFs()
        } else {
          let armed = false
          const fire = () => {
            if (armed) return
            armed = true
            video.removeEventListener('loadedmetadata', fire)
            video.removeEventListener('canplay', fire)
            enterNativeFs()
          }
          video.addEventListener('loadedmetadata', fire, { once: true })
          video.addEventListener('canplay', fire, { once: true })
          // play() both starts the media pipeline and satisfies iOS's
          // "user has played it" gate; the listeners above then fire
          // fullscreen as soon as a frame is available.
          try {
            const p = video.play()
            if (p && typeof p.then === 'function') {
              p.then(fire).catch(() => {
                /* gesture/autoplay edge — the media listeners still cover it */
              })
            }
          } catch {
            /* ignore — listeners cover the ready path */
          }
        }
      } else if (video.requestFullscreen) {
        Promise.resolve(video.requestFullscreen()).catch(() => {})
        setIsFullscreen(true)
      }
    } else {
      exitFullscreenIfActive()
    }
  }
  toggleFullscreenRef.current = handleToggleFullscreen

  // 4.1.10+: auto-fullscreen on device rotation (mobile). Rotating to
  // landscape enters fullscreen; rotating back to portrait exits it —
  // the standard mobile video-player behaviour. Best-effort: some
  // browsers (notably iOS Safari) block programmatic fullscreen without a
  // fresh tap, in which case this silently no-ops and the fullscreen
  // button still works.
  useEffect(() => {
    if (!coarsePointer) return
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mql = window.matchMedia('(orientation: landscape)')
    const onOrientation = () => {
      // 7.13.3: physical orientation first — the media query flips under the
      // on-screen keyboard in some browsers (see resolveLandscape).
      const landscape = resolveLandscape(
        typeof screen !== 'undefined' ? screen.orientation?.type : undefined,
        mql.matches
      )
      // 7.13.3: on Android the rotation goes through the in-page fullscreen
      // too, so the browser's notice never appears. It also starts working
      // there: Chrome grants requestFullscreen() only to a tap or to an
      // `orientationchange` handler, and a media-query listener is neither,
      // so the call below was most likely rejected on every Android phone.
      if (useInPageFullscreen) {
        if (landscape) enterInPageFullscreen()
        else exitInPageFullscreen()
        return
      }
      const isFs = !!(
        document.fullscreenElement || (document as any).webkitFullscreenElement
      )
      const el = containerRef.current as any
      const video = videoRef.current as any
      if (landscape && !isFs && el) {
        if (el.requestFullscreen) {
          Promise.resolve(el.requestFullscreen()).catch(() => {})
        } else if (el.webkitRequestFullscreen) {
          el.webkitRequestFullscreen()
        } else if (video?.webkitEnterFullscreen) {
          try {
            video.webkitEnterFullscreen()
          } catch {
            /* blocked without a gesture — ignore */
          }
        }
      } else if (!landscape && isFs) {
        if (document.exitFullscreen) {
          Promise.resolve(document.exitFullscreen()).catch(() => {})
        } else if ((document as any).webkitExitFullscreen) {
          ;(document as any).webkitExitFullscreen()
        }
      }
    }
    mql.addEventListener('change', onOrientation)
    return () => mql.removeEventListener('change', onOrientation)
  }, [coarsePointer, useInPageFullscreen, enterInPageFullscreen, exitInPageFullscreen])

  const handleFrameStep = (direction: 'forward' | 'backward') => {
    if (!videoRef.current || !selectedVideo?.fps) return

    if (!videoRef.current.paused) {
      videoRef.current.pause()
      setIsPlaying(false)
    }

    const frameDuration = 1 / selectedVideo.fps
    const newTime = direction === 'forward'
      ? Math.min(videoDuration, videoRef.current.currentTime + frameDuration)
      : Math.max(0, videoRef.current.currentTime - frameDuration)
    
    videoRef.current.currentTime = newTime
    currentTimeRef.current = newTime
    setCurrentTimeState(newTime)
    
    window.dispatchEvent(new CustomEvent('videoTimeUpdated', {
      detail: { time: currentTimeRef.current, videoId: selectedVideoIdRef.current }
    }))
  }

  /**
   * 6.9.0: the cursor goes with the bar. In fullscreen that means whenever the
   * controls are hidden, playing or paused — a mouse pointer floating over a
   * paused frame is as much of an obstruction as the bar was.
   *
   * 6.15.0: this has to be applied to the <video> too, not just the container.
   * Cursor is inherited, so any descendant that names its own wins, and the
   * video element is `cursor-pointer` for click-to-play — it covers the entire
   * stage, so it was always the cursor you saw.
   */
  const hideCursor = !showControls && (isPlaying || isFullscreen)

  // Keep the fullscreen ref in sync so the callback below reads it live.
  // Entering fullscreen mid-playback re-arms the fast (0.5s) auto-hide;
  // leaving it brings the bar back immediately.
  useEffect(() => {
    isFullscreenRef.current = isFullscreen
    // 7.1.13: 800ms covers the OS's own fullscreen animation, which is when the
    // spurious mousemove arrives. Entering AND leaving, because the origin moves
    // back on the way out too.
    fullscreenSettleUntilRef.current = Date.now() + 800
    if (isPlaying) resetControlsTimeout()
    else setShowControls(true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFullscreen])

  // Auto-hide controls while playing. 4.7.x: in FULLSCREEN they float over the
  // video and fade out fast (0.5s) for a clean, distraction-free view — like
  // Frame.io. Windowed keeps the standard 2s (there it only toggles the cursor;
  // the bar stays in layout).
  const resetControlsTimeout = useCallback(() => {
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current)
    }
    setShowControls(true)
    // 6.9.0: in fullscreen the bar hides on a still mouse even while PAUSED.
    // Fullscreen is for watching, and a paused frame with a control bar
    // pinned across it is still an obstructed frame. Windowed keeps the old
    // rule — the bar is part of the layout there, so hiding it while paused
    // would just leave a hole.
    if (isPlaying || isFullscreenRef.current) {
      const delay = isFullscreenRef.current ? 500 : 2000
      controlsTimeoutRef.current = setTimeout(() => {
        setShowControls(false)
      }, delay)
    }
  }, [isPlaying])

  // Start auto-hide timer when video starts playing
  useEffect(() => {
    // 7.1.11: in fullscreen a change of play state reveals nothing. This effect
    // re-runs on every space press, so it was the second path that kept
    // summoning the bar. The hide timer armed by the last mouse move is still
    // running, and the mouse is the only thing that brings the bar back.
    if (isFullscreenRef.current) return
    if (isPlaying) {
      resetControlsTimeout()
    } else {
      // Windowed + paused: the bar is part of the layout, so it stays.
      setShowControls(true)
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
  }, [isPlaying, resetControlsTimeout])

  // Track video play/pause events
  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const handlePlay = () => {
      setIsPlaying(true)
      // 7.1.11: not in fullscreen. Starting playback is not a request to see
      // the controls — pressing space to watch used to slide the bar back over
      // the frame every time. In fullscreen the bar answers to the mouse; this
      // is one of three places that used to disagree.
      if (!isFullscreenRef.current) resetControlsTimeout()
      /*
       * 6.26.0 — pressing play clears the selected comment.
       *
       * The context has documented this since it was written ("cleared on seek
       * / outside click") and nothing ever did it. Without it, a drawing you
       * opened stays armed: leave it selected, rewind, and it reappears the
       * next time the playhead crosses its timecode. Play means "I am watching
       * the video now", which is the moment to put the note away.
       */
      setActiveCommentId(null)
    }
    const handlePause = () => setIsPlaying(false)
    // 6.15.0: the clip is over, so the reason for being fullscreen is over.
    // Staying in it left a black screen with a frozen last frame and no
    // obvious way back except Escape — and the comments, versions and
    // everything else you'd want the moment a review finishes are all in the
    // windowed layout. Note this is 'ended', not "currentTime hit duration":
    // seeking to the end by dragging the playhead does not fire it, so
    // scrubbing to the last frame in fullscreen still keeps you there.
    const handleEnded = () => {
      // Not every browser fires 'pause' alongside 'ended', and without this the
      // player would still believe it was playing — so the bar would auto-hide
      // over a finished clip and the cursor would stay gone.
      setIsPlaying(false)
      if (!isFullscreenRef.current) return
      exitFullscreenIfActive()
    }
    const handleVolumeChangeEvent = () => {
      setVolume(video.volume)
      setIsMuted(video.muted)
    }

    video.addEventListener('play', handlePlay)
    video.addEventListener('pause', handlePause)
    video.addEventListener('ended', handleEnded)
    video.addEventListener('volumechange', handleVolumeChangeEvent)

    return () => {
      video.removeEventListener('play', handlePlay)
      video.removeEventListener('pause', handlePause)
      video.removeEventListener('ended', handleEnded)
      video.removeEventListener('volumechange', handleVolumeChangeEvent)
    }
    // 7.13.3: `selectedVideo?.id` and `videoUrl` are here for the same reason
    // they are on the webkit-fullscreen effect below — this effect used to run
    // once, before the <video> existed on a page whose source URL arrives
    // late (the share page), and `if (!video) return` then left play, pause,
    // ended and volumechange with no listener at all. The icon stayed on
    // "Play" while the clip ran from the lock screen, and the end of the clip
    // never left fullscreen there (6.15.0's rule). Found while wiring the
    // in-page fullscreen's exit to `ended`.
  }, [resetControlsTimeout, exitFullscreenIfActive, setActiveCommentId, selectedVideo?.id, videoUrl])

  // Fullscreen change events (desktop). 4.7.x FIX: these DOCUMENT-level
  // listeners must ALWAYS be attached — the old code gated them behind
  // `if (videoRef.current)` inside a `[]`-deps effect, so on a first render
  // where the <video> hadn't mounted yet (URL still loading) they never
  // registered. Entering fullscreen still worked (handleToggleFullscreen sets
  // the flag manually), but EXITING via Escape had nothing listening, so
  // `isFullscreen` stayed stuck `true` — leaving the controls auto-hidden and
  // the comments / yellow ball hidden even after leaving fullscreen.
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      )
      setIsFullscreen(isCurrentlyFullscreen)
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
    document.addEventListener('mozfullscreenchange', handleFullscreenChange)
    document.addEventListener('MSFullscreenChange', handleFullscreenChange)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange)
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange)
    }
  }, [])

  // 7.13.3: the Back gesture leaves in-page fullscreen. Our entry is the one
  // on top while in it, so the pop that removes it is the signal. The ref is
  // consulted rather than the state so an exit already under way (which pops
  // the entry itself) is not run twice.
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      if (!inPageFullscreenRef.current) return
      if (isInPageFullscreenHistoryState(event.state)) return
      exitInPageFullscreen()
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [exitInPageFullscreen])

  // iOS Safari native <video> fullscreen events. Re-bound whenever the video
  // element (re)mounts so it's never missed when the source arrives late.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const handleWebkitBegin = () => setIsFullscreen(true)
    const handleWebkitEnd = () => setIsFullscreen(false)
    video.addEventListener('webkitbeginfullscreen', handleWebkitBegin)
    video.addEventListener('webkitendfullscreen', handleWebkitEnd)
    return () => {
      video.removeEventListener('webkitbeginfullscreen', handleWebkitBegin)
      video.removeEventListener('webkitendfullscreen', handleWebkitEnd)
    }
    // `videoUrl` is included so this re-runs (and binds) when the <video>
    // element finally mounts after a late-arriving source URL.
  }, [selectedVideo?.id, videoUrl])

  // Show controls on mouse move and touch (only within video player)
  useEffect(() => {
    const container = containerRef.current

    /**
     * 7.1.12: only a pointer that actually MOVED counts as interaction.
     *
     * Entering fullscreen resizes the viewport in steps while the OS animates
     * it, and a browser synthesises `mousemove` when the layout shifts under a
     * stationary cursor. Each one was read as "the user is here" and revived the
     * bar, so the bar slid up and down by itself two or three times before the
     * transition settled — with the hand nowhere near the mouse.
     *
     * Comparing coordinates fixes the whole class rather than this one symptom:
     * any future layout change under a still cursor is ignored too. The 2px
     * threshold keeps a genuine slow drag counting while absorbing the 0px
     * events, and the first real move always passes because the stored position
     * starts off-screen.
     *
     * A touch is always interaction — there is no such thing as a synthesised
     * touchstart from a resize.
     */
    const anchor = { x: Number.NaN, y: Number.NaN }
    const handleInteraction = (e: Event) => {
      if (e.type === 'mousemove') {
        const me = e as MouseEvent
        // 7.1.13: inside the settle window this is the transition talking, not
        // the user — see `fullscreenSettleUntilRef`. The anchor is still moved
        // to the new coordinates, so the first real gesture afterwards is
        // measured from where the pointer actually sits rather than from where
        // it appeared to be in the old viewport.
        if (Date.now() < fullscreenSettleUntilRef.current) {
          anchor.x = me.clientX
          anchor.y = me.clientY
          return
        }
        const moved =
          Number.isNaN(anchor.x) ||
          Math.abs(me.clientX - anchor.x) >= 2 ||
          Math.abs(me.clientY - anchor.y) >= 2
        // The anchor only moves when the pointer genuinely did. Updating it on
        // every event instead would let a slow drag — 1px per event, which is
        // ordinary on a trackpad — never accumulate past the threshold, so the
        // bar would refuse to appear for someone easing the mouse across.
        if (!moved) return
        anchor.x = me.clientX
        anchor.y = me.clientY
      }
      resetControlsTimeout()
    }

    // Hide controls when mouse leaves video player area
    const handleMouseLeave = () => {
      if (isPlaying) {
        if (controlsTimeoutRef.current) {
          clearTimeout(controlsTimeoutRef.current)
        }
        // Hide controls immediately when mouse leaves during playback
        controlsTimeoutRef.current = setTimeout(() => {
          setShowControls(false)
        }, 500) // Short delay before hiding
      }
    }

    // 6.9.0: a keypress brings the bar back too. In fullscreen the mouse is
    // often parked while you drive with the keyboard (J/K/L, arrows) — without
    // this, every shortcut fired into an invisible interface.
    //
    // 7.1.11: except space, the third path. 6.9.0's reasoning holds for the keys
    // that MOVE the playhead, where the bar is what you steer by; it does not
    // hold for play/pause, which changes nothing you need to look at. Space is
    // also the key pressed most often, so it was the one covering the frame you
    // went fullscreen to watch.
    const handleKeyInteraction = (e: KeyboardEvent) => {
      if (e.code === 'Space') return
      if (isFullscreenRef.current) resetControlsTimeout()
    }

    if (container) {
      container.addEventListener('mousemove', handleInteraction)
      container.addEventListener('touchstart', handleInteraction)
      container.addEventListener('mouseleave', handleMouseLeave)
    }
    document.addEventListener('keydown', handleKeyInteraction)

    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleInteraction)
        container.removeEventListener('touchstart', handleInteraction)
        container.removeEventListener('mouseleave', handleMouseLeave)
      }
      document.removeEventListener('keydown', handleKeyInteraction)
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying])



  // Expose video state to parent for mobile layout
  useEffect(() => {
    if (onVideoStateChange && selectedVideo) {
      onVideoStateChange({
        selectedVideo,
        selectedVideoIndex,
        displayVideos,
        displayLabel: selectedVideo.versionLabel,
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedVideo?.id, selectedVideoIndex])

  // Safety check: if no videos available, show message
  if (!selectedVideo || displayVideos.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        No videos available
      </div>
    )
  }

  const displayLabel = selectedVideo.versionLabel

  return (
    <div className={`flex flex-col ${fillContainer ? 'h-full' : 'space-y-4 max-h-full'}`}>
      {/* Version selector pill row removed (1.0.6+). The top-bar
          ThumbnailReel already has a clean Frame.io-style version
          dropdown with filenames + approved checkmarks, so the
          duplicate row above/below the video added clutter without
          extra information. The "Compare versions" UX moved to the
          version dropdown's secondary menu (TODO). */}

      {/* Video Player Container.
          fillContainer=true is the standard player layout (share + admin
          share). flex-1 + min-h-0 makes this the box that absorbs all
          spare vertical space, so the inner video+controls stack always
          fits the viewport and the control bar never gets clipped. */}
      {/* 6.3.1: images don't go through the HLS/MP4 ladder, so `videoUrl`
          stays empty for them — and the gate below used to wait on it
          forever, leaving a still spinning on "Loading…" that never
          resolved. An image is displayable as soon as it has ANY source. */}
      <div
        ref={containerRef}
        className={`relative w-full flex flex-col ${
          fillContainer ? 'flex-1 min-h-0' : 'flex-shrink min-h-0 lg:order-1'
        } ${hideCursor ? 'cursor-none' : ''} ${inPageFullscreen ? 'fc-inpage-fullscreen' : ''}`}
      >
        {hasDisplayableSource ? (
          <>
            {/*
              Simple letterbox approach:
              - Container fills available space with 16:9 aspect ratio
              - Video uses object-contain to maintain its true aspect ratio
              - Background color matches theme for clean letterboxing
            */}
            {/*
              Fully responsive Frame.io-style stack:
              ┌────────────────────────────────────────────┐
              │  flex-1 min-h-0  → video wrapper           │
              │  (the <video> uses object-contain so it    │
              │   scales while keeping its own aspect      │
              │   ratio; vertical clips letterbox left/    │
              │   right, horizontal clips letterbox top/   │
              │   bottom)                                  │
              ├────────────────────────────────────────────┤
              │  flex-shrink-0   → control bar (timeline,  │
              │                    transport, time, etc.) │
              └────────────────────────────────────────────┘
              The outer container fills its parent. Resizing the
              window (or showing/hiding the comment sidebar)
              shrinks the video proportionally; the control bar
              stays at its natural size and never gets clipped.
            */}
            <div className="relative rounded-xl overflow-hidden bg-black flex flex-col w-full h-full min-h-0">
              <div
                ref={videoWrapperRef}
                className={`fc-video-stage relative group w-full bg-black flex items-center justify-center overflow-hidden
                  aspect-video max-h-[70vh]
                  lg:aspect-auto lg:max-h-none lg:flex-1 lg:min-h-0
                  ${isDrawingMode ? '' : ''}`}
              >
                {(selectedVideo as any)?.mediaType === 'IMAGE' ? (
                  // 1.0.9+: image assets render as a plain <img>. The
                  // video element + timeline + playback controls all
                  // become inert in this branch (videoRef.current is
                  // null), which is fine — there's no media to seek.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={selectedVideo?.id}
                    src={
                      (selectedVideo as any).thumbnailUrl ||
                      (selectedVideo as any).streamUrl ||
                      videoUrl
                    }
                    alt={selectedVideo?.name || 'Image asset'}
                    draggable={false}
                    onContextMenu={
                      !isAdmin ? (e) => e.preventDefault() : undefined
                    }
                    className="w-full h-full object-contain select-none"
                  />
                ) : (
                  <video
                    key={selectedVideo?.id}
                    ref={videoRef}
                    // 1.9.4+ Phase B: when the URL is an HLS
                    // manifest AND the browser can't play HLS
                    // natively (Chrome / Firefox), DON'T set
                    // `src` here — hls.js will attach a
                    // MediaSource via `attachMedia` + load the
                    // manifest internally via `loadSource`. If we
                    // set `src` first, the browser tries to play
                    // the .m3u8 as a regular file and throws
                    // "NotSupportedError: no supported sources"
                    // before hls.js gets a chance. Safari / iOS
                    // do play .m3u8 natively, so we keep `src`
                    // there.
                    src={
                      // 1.9.4+ Phase B (Chrome 148+ fix): when the
                      // URL is an HLS manifest AND MediaSource is
                      // supported, leave `src` undefined so the
                      // hls.js attach effect can wire up MSE
                      // playback. The old logic gated on
                      // `canPlayType('application/vnd.apple.mpegurl')`
                      // — but modern Chrome returns 'maybe' there,
                      // so we used to set src=videoUrl and let
                      // Chrome's native HLS handle it (with its
                      // own visible 480p→1080p ABR ramp). Using
                      // MediaSource availability instead correctly
                      // routes Chrome through hls.js where we can
                      // pin the level. Only iOS Safari (no MSE)
                      // falls back to the native src.
                      // 7.6.2: unless this is iPhone/iPad Safari, where
                      // the element plays HLS natively so AirPlay can hand
                      // the URL to a TV (prefersNativeHls) — an iPad has
                      // MediaSource too, so that check alone would leave
                      // its `src` empty with no hls.js coming to fill it.
                      videoUrl && videoUrl.includes('.m3u8') &&
                      typeof window !== 'undefined' &&
                      typeof (window as any).MediaSource !== 'undefined' &&
                      !prefersNativeHls()
                        ? undefined
                        : videoUrl
                    }
                    poster={(selectedVideo as any).thumbnailUrl || undefined}
                    className={`w-full h-full object-contain ${
                      isDrawingMode
                        ? 'pointer-events-none'
                        : // The <video> fills the stage, so its own cursor is
                          // the one you actually see — `cursor-none` on the
                          // container never won against `cursor-pointer` here.
                          // That was the whole reason the pointer stayed on
                          // screen after the bar had gone.
                          hideCursor
                          ? 'cursor-none'
                          : 'cursor-pointer'
                    }`}
                    // 1.4.x: belt-and-suspenders inline `object-fit:
                    // contain`. Some iOS Safari builds drop the
                    // Tailwind `object-contain` class after a seek on
                    // clips with rotation metadata — the video then
                    // stretches to fill the wrapper instead of
                    // letterboxing. Re-asserting via inline style
                    // survives that quirk because the runtime style
                    // wins over any class-derived rule.
                    style={{ objectFit: 'contain' }}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onCanPlay={() => setMediaReady(true)}
                    onLoadedData={() => setMediaReady(true)}
                    onPlaying={() => setMediaReady(true)}
                    onContextMenu={!isAdmin ? (e) => e.preventDefault() : undefined}
                    // 1.9.0+: while range-edit mode is active, a
                    // click on the <video> exits the mode and is
                    // consumed (no play/pause toggle). Second click
                    // resumes normal play/pause behaviour.
                    onClick={
                      isDrawingMode
                        ? undefined
                        : () => {
                            if (isRangeEditActive()) {
                              setRangeEditActive(false)
                              return
                            }
                            handlePlayPause()
                          }
                    }
                    crossOrigin="anonymous"
                    playsInline
                    preload="metadata"
                    // @ts-ignore - webkit attributes for iOS
                    webkit-playsinline="true"
                    x-webkit-airplay="allow"
                  />
                )}

                {/* 7.18.0: audio artwork — the stage has no picture, so say
                    what is playing. pointer-events-none: clicks still reach
                    the <video> (play/pause) and the annotation layer. */}
                {isAudioAsset && (
                  // 7.18.2: the shared AudioArtwork (also on the card and in
                  // Quick Look); here the live ring replaces the static one.
                  // 7.18.0: the ring of bars around the icon follows the music
                  // (AudioReactiveRing — Web Audio analyser on the same <video>
                  // element; same-origin only, see the file).
                  <AudioArtwork
                    circle={96}
                    icon={44}
                    staticRing={false}
                    className="absolute inset-0 z-[5] pointer-events-none"
                  >
                    <AudioReactiveRing
                      mediaRef={videoRef}
                      playing={isPlaying}
                      innerDiameter={96}
                      reach={44}
                      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                    />
                  </AudioArtwork>
                )}

                {/* 4.1.3+: buffering overlay — covers the player until the
                    video can actually play, so the controls don't tease a
                    Play button that stalls for a few seconds on first load
                    (cold HLS fragment on the server). */}
                {(selectedVideo as any)?.mediaType !== 'IMAGE' && !mediaReady && showBufferingSlate && !coarsePointer && (
                  <div
                    className="absolute inset-0 z-30 flex items-center justify-center gap-3 cursor-default"
                    style={{ backgroundColor: 'rgba(10, 12, 16, 0.55)' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white/85 animate-spin" />
                    <p className="text-sm font-medium text-white/85">
                      {mediaLoadingLabel(selectedVideo)}
                    </p>
                  </div>
                )}

                {/* Annotation Overlay (read-only, renders saved drawing annotations during playback) */}
                <AnnotationOverlay
                  comments={activeVersionComments as any[]}
                  currentTime={currentTimeState}
                  videoFps={selectedVideo?.fps || 24}
                  containerRef={videoWrapperRef}
                  videoRef={videoRef}
                  hidden={isDrawingMode}
                  pendingAnnotation={pendingAnnotation}
                />

                {/* Drawing Mode: just the interactive canvas. The toolbar is
                    rendered inline inside CommentInput via the shared
                    AnnotationContext, so the user can pick tools and colours
                    without leaving the comment area. */}
                {isDrawingMode && (
                  <AnnotationCanvas
                    containerRef={videoWrapperRef}
                    videoRef={videoRef}
                    shapes={annotationDrawing.shapes}
                    activeShape={annotationDrawing.activeShape}
                    onStartShape={annotationDrawing.startShape}
                    onUpdateShape={annotationDrawing.updateShape}
                    onFinishShape={annotationDrawing.finishShape}
                  />
                )}

                {/* 1.3.2+: social safe-zone overlay. Renders inside the
                    same positioned wrapper as the <video> so its lines
                    sit exactly on top of what the user sees. */}
                {(selectedVideo as any)?.mediaType !== 'IMAGE' && (
                  <SafeZoneOverlay
                    mode={guidesPreset}
                    videoWidth={(selectedVideo as any)?.width}
                    videoHeight={(selectedVideo as any)?.height}
                    containerRef={videoWrapperRef}
                  />
                )}

                {/* 1.3.2+: Premiere-style rulers + draggable guides. */}
                {(selectedVideo as any)?.mediaType !== 'IMAGE' && (
                  <RulersOverlay
                    enabled={rulersEnabled}
                    videoWidth={(selectedVideo as any)?.width}
                    videoHeight={(selectedVideo as any)?.height}
                    containerRef={videoWrapperRef}
                  />
                )}
              </div>

              {/* Frame.io-style control bar.
                  Windowed: rendered BELOW the video (flex-shrink-0), keeps its
                  natural size; the video absorbs the difference via
                  object-contain.
                  4.7.x FULLSCREEN: the bar FLOATS over the bottom of the video
                  as an absolute overlay with a soft gradient scrim, and fades
                  out 0.5s after playback starts (reappears on mouse move / on
                  pause). Being absolute, hiding it never reflows the video, so
                  the aspect ratio is untouched — exactly like Frame.io.
                  1.0.9+: hidden entirely for image assets. */}
              {(selectedVideo as any)?.mediaType !== 'IMAGE' && (
              <div
                className={
                  isFullscreen
                    ? // 6.9.0: it slides down as it fades, and back up when it
                      // returns. A bar that only fades looks like a rendering
                      // glitch; one that leaves downwards reads as "put away".
                      `absolute bottom-0 left-0 right-0 z-40 pt-16 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-[opacity,transform] duration-300 ease-out will-change-transform ${
                        showControls
                          ? 'opacity-100 translate-y-0'
                          : 'opacity-0 translate-y-full pointer-events-none'
                      }`
                    : 'bg-black border-t border-white/10 flex-shrink-0'
                }
              >
                <CustomVideoControls
                  videoRef={videoRef as React.RefObject<HTMLVideoElement>}
                  hideQualityBadge={isAudioAsset}
                  videoDuration={videoDuration}
                  currentTime={currentTimeState}
                  isPlaying={isPlaying || (reverse && reverseRunning)}
                  volume={volume}
                  isMuted={isMuted}
                  isFullscreen={isFullscreen}
                  onPlayPause={handlePlayPause}
                  reverseActive={reverse}
                  onToggleReverse={() =>
                    reverse ? exitReverse(1, reverseRunning) : enterReverse()
                  }
                  loopActive={loopEnabled}
                  onToggleLoop={() => setLoopEnabled((on) => !on)}
                  onSeek={(time) => {
                    // 7.6.0: a hand on the timeline pauses the shuttle — a drag
                    // would otherwise fight the loop for currentTime. Mode
                    // stays; play resumes reverse from the new spot.
                    if (reverse) setReverseRunning(false)
                    handleTimelineSeek(time)
                  }}
                  onVolumeChange={handleVolumeChange}
                  onToggleMute={handleToggleMute}
                  onToggleFullscreen={handleToggleFullscreen}
                  onFrameStep={handleFrameStep}
                  comments={activeVersionComments}
                  videoFps={selectedVideo?.fps || 24}
                  videoId={selectedVideo?.id}
                  /**
                   * 7.x: a dragged marker asks for the note to be moved.
                   *
                   * Admins only — passing nothing leaves the timeline read-only,
                   * so a reviewer on a share link cannot nudge somebody else's
                   * note by brushing past its bead.
                   *
                   * A window event rather than a prop chain: this player does not
                   * own comment mutations, CommentSection does, and threading a
                   * PATCH down through here would put the player in the business
                   * of editing comments. Same bridge the copy/paste and
                   * comment-range features already use.
                   */
                  onCommentTimecodeChange={
                    isAdmin
                      ? (commentId, timecode, timestampMs, timecodeEnd) => {
                          window.dispatchEvent(
                            new CustomEvent('comment:moveTimecode', {
                              // 7.3.3: the fourth argument only rides along when
                              // the controls actually sent one — see the note on
                              // `'timecodeEnd' in d` at the listener.
                              detail: {
                                commentId,
                                ...(timecode ? { timecode, timestampMs } : {}),
                                ...(timecodeEnd === undefined ? {} : { timecodeEnd }),
                              },
                            }),
                          )
                        }
                      : undefined
                  }
                  /** 7.5.0: Save next to the speed pill — admins only, videos
                   *  only, and only a READY row (mid-encode there are jobs in
                   *  flight that would race the master swap). The button
                   *  itself opens the warning dialog below; nothing happens
                   *  without the explicit confirm. */
                  onSaveSpeed={
                    isAdmin &&
                    isSaveableSpeedFactor(playbackSpeed) &&
                    (selectedVideo as any)?.mediaType !== 'IMAGE' &&
                    (selectedVideo as any)?.status === 'READY'
                      ? () => {
                          // 7.13.3: one exit for every kind of fullscreen —
                          // the in-page one included, whose fixed container
                          // is a sibling of this dialog.
                          exitFullscreenIfActive()
                          setSaveSpeedError(null)
                          setShowSaveSpeed(true)
                        }
                      : undefined
                  }
                  storyboardUrl={(selectedVideo as any)?.storyboardUrl || null}
                  storyboardCols={(selectedVideo as any)?.storyboardCols ?? null}
                  storyboardRows={(selectedVideo as any)?.storyboardRows ?? null}
                  storyboardDuration={(selectedVideo as any)?.duration ?? null}
                  isAdmin={isAdmin}
                  timestampDisplayMode={timestampDisplayMode}
                  onMarkerClick={onCommentFocus}
                  flagMarkers={activeVersionMarkers as any}
                  onFlagMarkerDelete={deleteMarker}
                  onFlagMarkerUpdate={updateMarker}
                  playbackSpeed={playbackSpeed}
                  onPlaybackSpeedChange={(speed) =>
                    reverse ? exitReverse(speed, reverseRunning) : setPlaybackSpeed(speed)
                  }
                  resolvedPlaybackQuality={resolvedPlaybackQuality as any}
                  availableQualities={availableQualities as any}
                  pendingQualities={pendingQualities}
                  qualityChoice={qualityChoice}
                  onQualityChoiceChange={handleQualityChoiceChange}
                  guidesPreset={guidesPreset}
                  onGuidesPresetChange={setGuidesPreset}
                  rulersEnabled={rulersEnabled}
                  onRulersEnabledChange={setRulersEnabled}
                  onDownloadStill={handleDownloadStill}
                  shareToken={shareToken}
                />
              </div>
              )}
            </div>
          </>
        ) : (
          /* 6.3.4: silent for the first moments; the glass slate only appears
             if the wait is long enough to notice (see useDelayedFlag).
             3.2.0+: frosted-glass loading slate inside the player frame —
             matches the share page's outer loading card so once the
             player wrapper mounts, the visual stays consistent (no flash
             from glass card → flat black box → real player). */
          <div
            className="w-full h-full aspect-video lg:aspect-auto max-h-[70vh] lg:max-h-none flex items-center justify-center gap-4 text-white rounded-xl ring-1 ring-white/15"
            style={{
              backgroundColor: 'rgba(22, 37, 51, 0.62)',
              backgroundImage:
                'radial-gradient(140% 80% at 0% 0%, hsl(var(--spotlight-tint) / 0.22) 0%, hsl(var(--spotlight-tint) / 0.06) 45%, transparent 75%)',
              backdropFilter: 'blur(40px) saturate(180%)',
              WebkitBackdropFilter: 'blur(40px) saturate(180%)',
              transform: 'translate3d(0, 0, 0)',
              willChange: 'backdrop-filter, transform',
              isolation: 'isolate',
            }}
          >
            {showPlayerSlate && (
              <>
                <div className="h-5 w-5 rounded-full border-2 border-white/20 border-t-white/85 animate-spin" />
                <p className="text-sm font-medium text-white/85">
                  {mediaLoadingLabel(selectedVideo)}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Video Comparison Modal */}
      {showComparison && displayVideos.length >= 2 && (
        <VideoComparison
          videoVersions={displayVideos}
          defaultQuality={defaultQuality as any}
          timestampDisplayMode={timestampDisplayMode}
          initialTime={compareHandoffRef.current?.time ?? 0}
          autoPlay={compareHandoffRef.current?.playing ?? false}
          initialPlaybackSpeed={compareHandoffRef.current?.rate ?? 1}
          onClose={(state) => {
            setShowComparison(false)
            // 7.9.0: resume where compare left off — same frame, same state.
            const video = videoRef.current
            if (!video || !state) return
            try {
              video.currentTime = state.time
            } catch {
              /* not seekable yet — keep the old position */
            }
            if (state.playing) void video.play().catch(() => {})
          }}
        />
      )}

      {/* 7.5.0: the permanent speed-rewrite warning. The Save button only
          opens this; the destructive request fires exclusively from the
          confirm below. On success the page reloads — the video has flipped
          to PROCESSING server-side and every surface must show that truth,
          and a full reload is the one path that cannot desync the player's
          transport from a master that is about to change identity. */}
      {showSaveSpeed && selectedVideo && (
        <div
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !savingSpeed) setShowSaveSpeed(false)
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl p-5 text-white ring-1 ring-white/15 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.8)]"
            style={{
              backgroundColor: 'rgba(18, 30, 44, 0.97)',
              backgroundImage:
                'radial-gradient(140% 80% at 0% 0%, hsl(var(--spotlight-tint) / 0.16) 0%, transparent 70%)',
            }}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/15 ring-1 ring-amber-400/30 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-4 h-4 text-amber-300" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-semibold">
                  Save {formatSpeedFactor(playbackSpeed)} speed into the video
                </h3>
                {/* 7.5.0 live feedback: short and blunt beats complete —
                    the first cut listed every consequence and nobody reads a
                    paragraph inside a danger dialog. */}
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">
                  This video will be re-encoded {formatSpeedFactor(playbackSpeed)}{' '}
                  faster and will replace the original.
                </p>
                <p className="mt-1.5 text-xs font-medium text-amber-300">
                  This cannot be undone.
                </p>
              </div>
            </div>
            {saveSpeedError && (
              <p className="mt-3 text-xs text-red-400">{saveSpeedError}</p>
            )}
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={savingSpeed}
                onClick={() => setShowSaveSpeed(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-white/15 text-white transition-colors disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingSpeed}
                onClick={async () => {
                  setSavingSpeed(true)
                  setSaveSpeedError(null)
                  try {
                    await apiPost(`/api/videos/${selectedVideo.id}/speed`, {
                      factor: playbackSpeed,
                    })
                    // Mark WHICH version is being rewritten before reloading:
                    // the admin page holds the processing card for it instead
                    // of falling back to an older version of the stack.
                    try {
                      sessionStorage.setItem(SPEED_REWRITE_STORAGE_KEY, selectedVideo.id)
                    } catch {
                      /* private mode — the page falls back to old behavior */
                    }
                    window.location.reload()
                  } catch (err) {
                    setSaveSpeedError(
                      err instanceof Error ? err.message : 'Failed to start the rewrite.',
                    )
                    setSavingSpeed(false)
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/20 hover:bg-amber-500/30 ring-1 ring-amber-400/40 text-amber-200 transition-colors disabled:opacity-60"
              >
                {savingSpeed ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  `Rewrite at ${formatSpeedFactor(playbackSpeed)}`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/*
        Bottom info bar (filename + Approve + Info + Download) was hidden
        in the v1.0.4 redesign — the filename now lives in the top bar
        and Approve/Info will move into the top bar's right-hand section
        in a follow-up. Kept the prop wiring intact so it's a one-liner
        to bring back if needed.
      */}
      {false && (
        <ProjectInfo
          selectedVideo={selectedVideo}
          displayLabel={displayLabel}
          projectId={projectId}
          projectTitle={projectTitle}
          projectDescription={projectDescription}
          clientName={clientName}
          isPasswordProtected={isPasswordProtected}
          watermarkEnabled={watermarkEnabled}
          defaultQuality={defaultQuality as any}
          isAdmin={isAdmin}
          isGuest={isGuest}
          hideDownloadButton={hideDownloadButton}
          allowAssetDownload={allowAssetDownload}
          shareToken={shareToken}
          activeVideoName={activeVideoName}
          authenticatedEmail={authenticatedEmail}
          authenticatedName={authenticatedName}
          className="mt-3 lg:order-3"
          playbackQuality={resolvedPlaybackQuality as any}
        />
      )}
    </div>
  )
}
