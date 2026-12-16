'use client'

import { plainTextListsToHtml } from '@/lib/comment-lists'
import { linkifyHtml } from '@/lib/comment-links'
import { commentCopyHtml, commentCopyText } from '@/lib/comment-copy-text'

import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useTranslations } from 'next-intl'
import { Comment } from '@prisma/client'
import {
  Trash2,
  Brush,
  Pencil,
  Check,
  Copy,
  X,
  MoreHorizontal,
  Reply as ReplyIcon,
  ThumbsUp,
} from 'lucide-react'
import DOMPurify from 'isomorphic-dompurify'
import { cn } from '@/lib/utils'
import { InitialsAvatar } from '@/components/InitialsAvatar'
import UserAvatar from '@/components/UserAvatar'
import CommentAttachments from './CommentAttachments'
import { useOptionalAnnotation } from '@/contexts/AnnotationContext'
import { emoticonOnChange } from '@/lib/emoticons'
import { EDIT_OUTSIDE_IGNORE_SELECTOR, shouldExitEditOnOutsideClick } from '@/lib/edit-outside-click'

type CommentWithReplies = Comment & {
  replies?: Comment[]
}

// 1.2.0+: shape of the per-emoji reaction groups returned by sanitizeComment.
type ReactionGroup = {
  emoji: string
  count: number
  mine: boolean
  reactors: { id: string; authorName: string | null; createdAt: string | Date }[]
}

/**
 * 7.11.0: one look for every action icon in a thread — root row and reply
 * rows alike. 28 px square, so it is a real target on a phone; muted until
 * hovered; a soft tint behind it on hover so the eye finds the button that
 * is about to act.
 */
/**
 * 7.12.0: how a link looks inside a comment — the classic hyperlink blue,
 * underlined, breaking anywhere so a long deep link cannot push the bubble
 * wider than the panel. Applied from the container because the anchors are
 * produced as a string (comment-links.ts) and injected as HTML.
 */
const COMMENT_LINK_CLASSES =
  '[&_a]:text-sky-400 [&_a]:underline [&_a]:underline-offset-2 [&_a]:decoration-sky-400/60 [&_a:hover]:text-sky-300 [&_a:hover]:decoration-sky-300 [&_a]:break-all'

/** 7.21.5: the like is the 👍 reaction (see `likeButton`). */
const LIKE_EMOJI = '👍'

const ACTION_ICON_BUTTON =
  'inline-flex items-center justify-center w-7 h-7 rounded-md text-muted-foreground/80 hover:text-foreground hover:bg-white/[0.08] transition-colors disabled:opacity-50 disabled:cursor-not-allowed'

/**
 * 7.18.12: the thread line, drawn as SEGMENTS in the avatar column.
 *
 * It used to be one absolute 1 px line from the root avatar to the last reply,
 * painted over the grid: off-centre (18 px into a 28 px column), faint, and
 * crossing over every avatar in between — the avatars are translucent, so it
 * showed straight through them. Each avatar cell now stretches to its row and
 * draws its own segment from just below its avatar to just above the next one
 * (6 px clear at both ends, through the 12 px row gap), centred on the column.
 * `top` is where the segment starts inside the cell: below the avatar, or
 * above the cell for a row with no avatar (the inline reply box's spacer).
 */
function ThreadConnector({ top }: { top: number }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 -bottom-2 w-0.5 rounded-full bg-white/25"
      style={{ top }}
    />
  )
}

interface MessageBubbleProps {
  comment: CommentWithReplies
  isReply: boolean
  /**
   * 6.15.2: clicking Reply on a REPLY routes here too — the thread stays one
   * level deep (that is deliberate: nested trees turn a review into a forum),
   * so the new reply attaches to the same root comment.
   *
   * 7.18.12: the argument is the id of the REPLY whose button was pressed
   * (null for the root's own button), so the box opens right under that
   * reply instead of under the root, above every answer. It used to be a
   * name, prefilled as "@Name " — Dragos asked for the box in place and
   * no prefill; the slight indent says who it answers.
   */
  onReply?: (replyId?: string | null) => void
  /**
   * 7.13.1: play the arrival pulse on this card. A number while it should
   * play (CommentSection's nonce for this arrival, used as the layer's `key`
   * so a repeat arrival restarts the animation), null/undefined otherwise.
   * State-owned by CommentSection — a DOM-added class would be wiped by the
   * re-render that selects the card at the same moment.
   */
  focusGlowKey?: number | null
  onSeekToTimecode?: (
    timecode: string,
    videoId: string,
    videoVersion: number | null,
    /** Sub-second precision capture moment in milliseconds. Takes priority
     *  over `timecode` for the actual seek when provided (1.0.3+). */
    timestampMs?: number | null
  ) => void
  onDelete?: () => void
  /**
   * 7.1.0: hand this one thread to the project paste clipboard.
   *
   * The sidebar kebab copies EVERY comment on the video, which is the wrong
   * granularity when a single note applies to the other cuts in the folder and
   * the rest do not. Copy here now does both jobs: the plain text still goes to
   * the system clipboard (for an email or a chat message, which is what it was
   * always for) and the thread also becomes the thing Paste will write.
   *
   * The host owns the conversion and the storage key, so this is a callback
   * rather than a direct write.
   */
  onCopyForPaste?: (comment: CommentWithReplies) => void
  /**
   * 7.3.0: multi-select.
   *
   * The avatar sits top-left of every bubble; this puts a hollow circle
   * bottom-left, in the row that already holds Reply. Selecting several threads
   * and right-clicking them is how you copy, resolve or delete a batch — the
   * alternative was doing it one comment at a time down a list of twenty.
   *
   * Replies are not selectable. A batch of answers detached from their questions
   * is not a thing anyone wants to copy, and deleting a reply out from under a
   * thread is what the per-reply control is for.
   */
  selectable?: boolean
  isSelected?: boolean
  onToggleSelect?: () => void
  /**
   * 7.3.0: clicking the bubble itself selects it, so the tick is a target you
   * can hit rather than the only one. Modifiers are forwarded because the
   * parent owns the range anchor: Shift extends, ⌘/Ctrl toggles — the same
   * three gestures the folder browser uses on videos.
   */
  onSelectFromClick?: (mods: { shift: boolean; toggle: boolean }) => void
  /** Called when the user saves an edited version of this comment */
  onEdit?: (newContent: string) => Promise<void> | void
  /** Called when the user saves an edited reply (only used in main bubble) */
  onEditReply?: (replyId: string, newContent: string) => Promise<void> | void
  /** Whether the current viewer is allowed to edit this comment */
  canEdit?: boolean
  /** Per-reply edit permission (mirrors `canEdit` for the main comment) */
  canEditReply?: (reply: Comment) => boolean
  formatMessageTime: (date: Date) => string
  commentsDisabled: boolean
  sequenceNumber?: number
  replies?: Comment[]
  onDeleteReply?: (replyId: string) => void
  timestampLabel?: string | null
  timecodeEndLabel?: string | null
  hasAnnotation?: boolean
  shareToken?: string | null
  /**
   * 1.2.0+: Frame.io-style "Mark as done". Toggling flips `isResolved` on
   * the server. Returns the updated comment so the parent can splice it
   * into its cache without a full refetch.
   */
  onResolveToggle?: (commentId: string, nextResolved: boolean) => Promise<void> | void
  /**
   * 1.2.0+: emoji reaction toggle. Same emoji from the same viewer twice
   * removes their reaction (toggle semantics handled server-side).
   */
  onReact?: (commentId: string, emoji: string) => Promise<void> | void
  /**
   * 1.3.2+: when the user is currently replying to THIS comment the
   * parent passes its `<CommentInput>` here so we can render it
   * directly under the bubble's action row — Frame.io style.
   */
  inlineReplyInput?: React.ReactNode
  /**
   * 7.18.12: which reply the inline box sits under — the one whose Reply was
   * pressed. Null/absent: under the root comment's action row, as before.
   */
  inlineReplyAnchorId?: string | null
}

/**
 * Sanitize HTML content for display
 * Defense in depth: Even though content is sanitized on backend,
 * we sanitize again on frontend for extra security
 */
function sanitizeContent(content: string): string {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):)/i, // Only allow https://, http://, mailto: URLs
    ALLOW_DATA_ATTR: false,
    ADD_ATTR: ['rel'], // Add rel="noopener noreferrer" to all links for security
    FORCE_BODY: true, // Parse content as body to prevent context-breaking attacks
  })
}

export default function MessageBubble({
  comment,
  isReply,
  onReply,
  focusGlowKey,
  onSeekToTimecode,
  onDelete,
  onCopyForPaste,
  selectable,
  isSelected,
  onToggleSelect,
  onSelectFromClick,
  onEdit,
  onEditReply,
  canEdit,
  canEditReply,
  formatMessageTime,
  commentsDisabled,
  sequenceNumber,
  replies,
  onDeleteReply,
  timestampLabel,
  timecodeEndLabel,
  hasAnnotation,
  shareToken,
  onResolveToggle,
  onReact,
  inlineReplyInput,
  inlineReplyAnchorId = null,
}: MessageBubbleProps) {
  const t = useTranslations('comments')

  // Local edit state for the main comment
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState('')

  const [isSaving, setIsSaving] = useState(false)

  // Local edit state for replies (keyed by reply id)
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null)
  const [replyEditValue, setReplyEditValue] = useState('')
  const [isSavingReply, setIsSavingReply] = useState(false)

  // 1.2.0+: kebab dropdown open state + click-outside to close.
  // 4.x: the dropdown is now PORTALLED to <body> with fixed coords so it can
  // never be clipped / covered by the mobile "Leave your comment" bar (which
  // is a fixed z-40 layer) — the old `absolute top-full z-30` menu on the last
  // comment rendered underneath it. Coords are measured from the trigger and
  // the menu flips ABOVE the button when there isn't room below.
  const [menuOpen, setMenuOpen] = useState(false)
  // Brief "Copied" confirmation state for the menu's Copy action.
  const [copied, setCopied] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null)
  const menuPopoverRef = useRef<HTMLDivElement | null>(null)
  const [menuCoords, setMenuCoords] = useState<
    { top?: number; bottom?: number; right: number } | null
  >(null)
  useEffect(() => {
    if (!menuOpen) return
    const compute = () => {
      const el = menuTriggerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const right = Math.max(8, window.innerWidth - rect.right)
      const MENU_EST_HEIGHT = 108 // ~2 items + padding
      const spaceBelow = window.innerHeight - rect.bottom
      if (spaceBelow < MENU_EST_HEIGHT + 16) {
        // Not enough room below (last comment sits near the input bar) → open
        // upward, anchored just above the trigger.
        setMenuCoords({ bottom: window.innerHeight - rect.top + 4, right })
      } else {
        setMenuCoords({ top: rect.bottom + 4, right })
      }
    }
    compute()
    window.addEventListener('scroll', compute, true)
    window.addEventListener('resize', compute)
    return () => {
      window.removeEventListener('scroll', compute, true)
      window.removeEventListener('resize', compute)
    }
  }, [menuOpen])
  useEffect(() => {
    if (!menuOpen) return
    const onDocClick = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node
      if (menuRef.current?.contains(target)) return
      if (menuPopoverRef.current?.contains(target)) return
      setMenuOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    document.addEventListener('touchstart', onDocClick, { passive: true })
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      document.removeEventListener('touchstart', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  // 1.2.0+: optimistic guard so rapid clicks don't double-toggle.
  const [resolving, setResolving] = useState(false)
  const isResolved = !!(comment as any).isResolved

  // 1.2.0+: reactions array (grouped by emoji) — already shaped server-side.
  const reactions: ReactionGroup[] = Array.isArray((comment as any).reactions)
    ? ((comment as any).reactions as ReactionGroup[])
    : []

  /** Strip HTML tags so the textarea shows plain text the user can edit. */
  const htmlToPlainText = (html: string): string => {
    if (typeof document === 'undefined') return html
    const tmp = document.createElement('div')
    tmp.innerHTML = html
    return (tmp.textContent || tmp.innerText || '').trim()
  }

  /**
   * 7.21.4: one writer for every Copy on a note — the kebab item, the Copy
   * button beside Edit on a thread and the one on each reply. Plain text keeps
   * the note's shape ("1. …" lines, line breaks; see comment-copy-text.ts) and
   * an HTML flavour carries the real list for apps that paste rich text. The
   * async Clipboard API needs a secure origin; `writeText` alone is the next
   * step down, and a hidden-textarea `execCommand('copy')` the last.
   */
  const writeNoteToClipboard = async (raw: string): Promise<void> => {
    const clean = sanitizeContent(raw)
    const text = commentCopyText(clean)
    const html = commentCopyHtml(renderCommentHtml(raw))
    if (navigator?.clipboard?.write && typeof ClipboardItem !== 'undefined') {
      try {
        await navigator.clipboard.write([
          new ClipboardItem({
            'text/plain': new Blob([text], { type: 'text/plain' }),
            'text/html': new Blob([html], { type: 'text/html' }),
          }),
        ])
        return
      } catch {
        /* some browsers refuse a text/html item — plain text below */
      }
    }
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return
    }
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
  }

  /**
   * 7.21.5: a reply copied on its own pastes as a note of its own. Threads
   * are one level deep and a reply has no moment of its own that the paste
   * could trust, so it takes the THREAD's timecode, range and timestamp —
   * the reply is about that moment — and travels without replies. Its id
   * stays its own (`sourceCommentId`), so the server still credits the
   * reply's author on the copy, not the thread's.
   */
  const replyAsPastableNote = (reply: Comment): CommentWithReplies => ({
    ...reply,
    timecode: comment.timecode,
    timecodeEnd: comment.timecodeEnd ?? null,
    timestampMs: comment.timestampMs ?? null,
    replies: [],
  } as CommentWithReplies)

  /** Which Copy button shows its tick: the thread's id or a reply's. */
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null)
  const copiedNoteTimerRef = useRef<number | null>(null)
  useEffect(() => () => {
    if (copiedNoteTimerRef.current) window.clearTimeout(copiedNoteTimerRef.current)
  }, [])
  const copyNote = async (id: string, raw: string) => {
    try {
      await writeNoteToClipboard(raw)
      setCopiedNoteId(id)
      if (copiedNoteTimerRef.current) window.clearTimeout(copiedNoteTimerRef.current)
      copiedNoteTimerRef.current = window.setTimeout(() => setCopiedNoteId(null), 1200)
    } catch {
      /* clipboard refused — nothing to confirm */
    }
  }

  const handleCopy = async () => {
    // 7.1.0: the paste clipboard first, so it is populated even if the system
    // clipboard write is refused (insecure origin, denied permission). The two
    // are independent and the in-app one is the one Paste depends on.
    onCopyForPaste?.(comment)
    try {
      await writeNoteToClipboard(comment.content)
      setCopied(true)
      // Show the "Copied" confirmation briefly, then close the menu.
      window.setTimeout(() => {
        setCopied(false)
        setMenuOpen(false)
      }, 900)
    } catch {
      // Copy failed (permissions / no clipboard) — just close the menu.
      setMenuOpen(false)
    }
  }

  const handleStartEdit = () => {
    setEditValue(htmlToPlainText(comment.content))
    setIsEditing(true)
    setMenuOpen(false)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('commentEditStart', {
          detail: {
            commentId: comment.id,
            videoId: comment.videoId,
            timecode: comment.timecode,
            timecodeEnd: (comment as any).timecodeEnd ?? null,
          },
        })
      )
    }
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditValue('')
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('commentEditCancel', { detail: { commentId: comment.id } })
      )
    }
  }

  const handleSaveEdit = async () => {
    if (!onEdit) return
    const trimmed = editValue.trim()
    if (!trimmed) return
    try {
      setIsSaving(true)
      /*
       * 6.16.0: Save ends the drawing.
       *
       * Shapes live on the canvas until `finishDrawingMode` commits them, and
       * nothing else on screen calls it — the send arrow in the composer does,
       * but expecting someone to press THAT before pressing Save is a hidden
       * second step nobody would guess. So Save does it: you draw, you hit
       * Save, the arrow lands on the comment.
       *
       * The listener that stores the committed shapes runs synchronously off
       * the event, but we still yield a tick before the PATCH — the same
       * caution the composer's own submit path takes — so the value is
       * definitely readable by the time the request is built.
       */
      if (annotationCtx?.isDrawingMode) {
        if (annotationCtx.drawing.hasShapes) {
          annotationCtx.finishDrawingMode()
        } else {
          // Entered drawing mode and drew nothing. Leaving it open would keep
          // the canvas swallowing clicks on the video after the edit closed.
          annotationCtx.cancelDrawingMode()
        }
        await new Promise((resolve) => setTimeout(resolve, 0))
      }
      // No extras are gathered here. Anything drawn or attached while this edit
      // is open lives in the composer at the bottom — the same controls used
      // for a new comment — and CommentSection folds it into the PATCH.
      // Duplicating those buttons inside the edit box gave two places to
      // attach a file and no way to tell which one a drawing belonged to.
      await onEdit(trimmed)
      setIsEditing(false)
      setEditValue('')
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('commentEditCancel', { detail: { commentId: comment.id } })
        )
      }
    } finally {
      setIsSaving(false)
    }
  }

  const handleStartEditReply = (reply: Comment) => {
    setEditingReplyId(reply.id)
    setReplyEditValue(htmlToPlainText(reply.content))
  }

  const handleCancelEditReply = () => {
    setEditingReplyId(null)
    setReplyEditValue('')
  }

  const handleSaveEditReply = async (replyId: string) => {
    if (!onEditReply) return
    const trimmed = replyEditValue.trim()
    if (!trimmed) return
    try {
      setIsSavingReply(true)
      await onEditReply(replyId, trimmed)
      setEditingReplyId(null)
      setReplyEditValue('')
    } finally {
      setIsSavingReply(false)
    }
  }


  // Get effective author name for color generation
  // For internal comments without authorName, fall back to user.name or user.email
  const effectiveAuthorName = comment.authorName ||
    (comment.isInternal && (comment as any).user ?
      ((comment as any).user.name || (comment as any).user.email) :
      null)
  /**
   * 7.4.1: whether the author has a photo, and who they are.
   *
   * Only for a note whose `user` relation is populated — a guest on a share
   * link types a name and has no account behind it, so the initials stay. The
   * server sends a flag rather than the image; UserAvatar fetches the bytes
   * once per person and shares them with every other place that draws them.
   */
  const authorUserId: string | null = ((comment as any).user?.id as string | null) ?? null
  const authorHasAvatar: boolean = !!(comment as any).user?.hasAvatar

  // Drawing-annotation focus: click anywhere on the bubble to surface this
  // comment's drawing on the video. Toggles off when clicking the same
  // comment again. Falls back to no-op when no provider is mounted.
  const annotationCtx = useOptionalAnnotation()
  const isAnnotationFocused = annotationCtx?.activeCommentId === comment.id

  /**
   * 7.17.6: a click outside an open edit box closes it when nothing was
   * changed, and does nothing when something was (rules and the reasons in
   * src/lib/edit-outside-click.ts). One listener serves the comment's own
   * edit and a reply's edit; `editBoxRef` points at whichever box is open.
   * `pointerdown` in the capture phase: it fires before the click lands
   * anywhere, so a tap that starts a drag or focuses another field still
   * counts, and it is seen before any handler could stop propagation.
   * The latest facts are read through a ref so the listener is bound once
   * per edit session, not once per keystroke. Declared after
   * `annotationCtx`, which it reads — a `const` used before its line is a
   * crash at render, not a lint warning.
   */
  const editBoxRef = useRef<HTMLDivElement | null>(null)
  const editingReply = editingReplyId ? (replies ?? []).find((r) => r.id === editingReplyId) ?? null : null
  const outsideFactsRef = useRef<{ unchanged: boolean; drawing: boolean; cancel: () => void }>({
    unchanged: true,
    drawing: false,
    cancel: () => {},
  })
  outsideFactsRef.current = isEditing
    ? {
        unchanged: editValue === htmlToPlainText(comment.content),
        drawing: !!annotationCtx?.isDrawingMode,
        cancel: handleCancelEdit,
      }
    : {
        unchanged: !!editingReply && replyEditValue === htmlToPlainText(editingReply.content),
        drawing: !!annotationCtx?.isDrawingMode,
        cancel: handleCancelEditReply,
      }
  const editSessionOpen = isEditing || editingReplyId !== null
  useEffect(() => {
    if (!editSessionOpen) return
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Element | null
      if (!target) return
      const facts = outsideFactsRef.current
      const exit = shouldExitEditOnOutsideClick({
        insideEditor: !!editBoxRef.current?.contains(target),
        insideIgnoredLayer: !!target.closest(EDIT_OUTSIDE_IGNORE_SELECTOR),
        drawing: facts.drawing,
        unchanged: facts.unchanged,
      })
      if (exit) facts.cancel()
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => document.removeEventListener('pointerdown', onPointerDown, true)
  }, [editSessionOpen])
  const handleBubbleClick = (e: React.MouseEvent) => {
    // Don't toggle while interacting with form fields, buttons or links
    // inside the bubble — those have their own click semantics.
    const target = e.target as HTMLElement
    if (target.closest('button, a, input, textarea, select')) return

    /**
     * 7.21.4: a click that ENDS a text selection is not a click on the note.
     * Dragging across the text to copy it finishes with a mouseup on the card,
     * and the browser reports that as a click — which selected the note,
     * seeked the player and toggled its drawing, and the re-render that
     * followed could take the highlight away before ⌘C. "Sometimes I cannot
     * copy a comment" was exactly this. Double- and triple-click selections
     * land here too. A plain click leaves the selection collapsed and goes on
     * as before.
     */
    const sel = typeof window !== 'undefined' ? window.getSelection() : null
    if (
      sel &&
      !sel.isCollapsed &&
      sel.toString().trim() !== '' &&
      sel.anchorNode &&
      e.currentTarget.contains(sel.anchorNode)
    ) {
      return
    }

    // 7.3.0: the click selects first. A modified click (Shift, ⌘, Ctrl) is a
    // selection gesture and nothing else — seeking the playhead and opening a
    // drawing while somebody is building a range would be the player reacting to
    // a request that was never about it. A plain click still does both: it picks
    // the comment AND jumps to its moment, which is what clicking a note has
    // always meant here.
    const isRangeOrToggle = e.shiftKey || e.metaKey || e.ctrlKey
    if (selectable && onSelectFromClick) {
      onSelectFromClick({
        shift: e.shiftKey,
        toggle: e.metaKey || e.ctrlKey,
      })
    }
    if (isRangeOrToggle) return

    // Seek the playhead to this comment's timecode whenever the bubble is
    // clicked, so the user can jump to the moment the comment was left
    // without having to hit the small timestamp badge. We forward the
    // precise `timestampMs` (1.0.3+) so the parent can land on the exact
    // capture moment instead of the frame-quantized timecode.
    if (comment.timecode && onSeekToTimecode) {
      onSeekToTimecode(
        comment.timecode,
        comment.videoId,
        comment.videoVersion,
        (comment as any).timestampMs ?? null
      )
    }

    // Toggle annotation focus (highlights the bubble + surfaces drawing on
    // the video). Only relevant inside an AnnotationProvider.
    if (annotationCtx) {
      annotationCtx.setActiveCommentId(isAnnotationFocused ? null : comment.id)
    }
  }

  const handleTimestampClick = () => {
    if (comment.timecode && onSeekToTimecode) {
      onSeekToTimecode(
        comment.timecode,
        comment.videoId,
        comment.videoVersion,
        (comment as any).timestampMs ?? null
      )
    }
    // Also surface this comment's drawing.
    annotationCtx?.setActiveCommentId(comment.id)
  }

  const handleResolveToggle = async () => {
    if (!onResolveToggle || resolving) return
    try {
      setResolving(true)
      await onResolveToggle(comment.id, !isResolved)
    } catch (err) {
      // 2.2.6+: surface resolve failures to the user. Pre-2.2.6 the
      // catch was missing — if the PATCH 4xx'd (permission, expired
      // session, etc) the promise rejected, the `void` swallowed it,
      // the badge stayed un-toggled, and the user thought clicking
      // "Done" did literally nothing. An alert is unrefined but
      // strictly better than the silent failure; future iteration
      // can replace it with a toast.
      const message =
        err instanceof Error ? err.message : 'Failed to mark comment'
      if (typeof window !== 'undefined') {
        // eslint-disable-next-line no-alert
        window.alert(message)
      }
      // eslint-disable-next-line no-console
      console.error('[MessageBubble] resolve toggle failed:', err)
    } finally {
      setResolving(false)
    }
  }

  /**
   * 7.21.5: the thumb under a note is a LIKE, not a reply.
   *
   * 7.11.0 made it post a "👍" reply (or "@Name 👍" under a reply) so the
   * author got a bell; Dragos wanted the thread free of those one-emoji
   * messages: the thumb turns the accent colour for whoever liked it, counts
   * the likes, names them on hover, and the author still gets a bell and a
   * push (notifyCommentLiked, rung by the reactions route on an ADD only).
   * Underneath it is the 1.2.0 reaction toggle with the 👍 emoji, so it
   * works for replies too — each reply is its own Comment row.
   *
   * The click shows at once: `likeOverrides` holds the state the viewer just
   * chose until the refetched comment arrives (the effect below drops it when
   * the `comment` prop changes) or the request fails (rolled back).
   */
  const [likeOverrides, setLikeOverrides] = useState<Record<string, boolean>>({})
  useEffect(() => {
    setLikeOverrides({})
  }, [comment])
  const likeStateFor = (id: string, groups: ReactionGroup[] | undefined) => {
    const g = (groups || []).find((r) => r.emoji === LIKE_EMOJI)
    const serverMine = !!g?.mine
    const serverCount = g?.count ?? 0
    const names = (g?.reactors || []).map((rc) => rc.authorName || t('anonymous'))
    const o = likeOverrides[id]
    if (o === undefined || o === serverMine) return { mine: serverMine, count: serverCount, names }
    return { mine: o, count: Math.max(0, serverCount + (o ? 1 : -1)), names }
  }
  const toggleLike = async (id: string, currentlyMine: boolean) => {
    if (!onReact) return
    setLikeOverrides((prev) => ({ ...prev, [id]: !currentlyMine }))
    try {
      await onReact(id, LIKE_EMOJI)
    } catch (err) {
      setLikeOverrides((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
      console.error('[MessageBubble] like failed:', err)
    }
  }
  const likeButton = (id: string, groups: ReactionGroup[] | undefined) => {
    const like = likeStateFor(id, groups)
    const label = like.mine ? t('unlikeComment') : t('likeComment')
    const title = like.names.length > 0 ? `${label} · ${like.names.join(', ')}` : label
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          void toggleLike(id, like.mine)
        }}
        className={`${ACTION_ICON_BUTTON} ${like.count > 0 ? 'w-auto min-w-7 px-1.5 gap-1' : ''} ${like.mine ? '!text-primary' : ''}`}
        title={title}
        aria-label={label}
        aria-pressed={like.mine}
      >
        <ThumbsUp className={`w-3.5 h-3.5 ${like.mine ? 'fill-current' : ''}`} />
        {like.count > 0 && <span className="text-[11px] leading-none tabular-nums">{like.count}</span>}
      </button>
    )
  }

  // 7.12.0: links in the text. The app's own host is read after mount so the
  // first render (and any server render) agrees with itself — a link to this
  // app opens in the same tab, anything else in a new one. See comment-links.ts.
  const [linkHost, setLinkHost] = useState<string | null>(null)
  useEffect(() => {
    setLinkHost(window.location.host)
  }, [])
  const renderCommentHtml = (raw: string) =>
    linkifyHtml(plainTextListsToHtml(sanitizeContent(raw)), { sameHost: linkHost })

  const handleReactSelect = (emoji: string) => {
    if (!onReact) return
    void onReact(comment.id, emoji)
  }

  /**
   * 6.16.0: a note carried over from an earlier cut.
   *
   * `isCopied` (3.8.x) only said THAT a comment was pasted. The version label
   * is what makes it actionable — looking at v3, "written on v1" tells you the
   * note has survived two rounds without being addressed, which is a very
   * different signal from "someone pasted this".
   *
   * Comments pasted before 6.16.0 have no label; they keep the plain "Copied"
   * tag rather than being shown a version we never recorded.
   */
  const sourceVersionLabel: string | null =
    (comment as any).sourceVersionLabel || null
  const isFromPreviousVersion = !!sourceVersionLabel
  /**
   * Any carried-over note, whether it remembers its version or not.
   *
   * A pasted comment is a RECORD of what someone said on another cut. Editing
   * it would quietly rewrite history: the text in front of you would no longer
   * be the text that was written, and there is nothing left to check it
   * against. So carried-over notes are read-only — you resolve them, reply to
   * them, or delete them, but you do not put words in the original author's
   * mouth. If the note needs rewording for this cut, that is a new comment.
   */
  const isCarriedOver = isFromPreviousVersion || !!(comment as any).isCopied

  /**
   * 7.3.0: the right-click menu asks THIS bubble to start editing.
   *
   * Edit was in the kebab, which is gone for threads; the menu that replaced it
   * lives in CommentSection and cannot reach in here, because the edit textarea
   * and its draft are this component's own state. A window event addressed by id
   * is the pattern the file already uses for the copy/paste bridge, and it
   * beats hoisting an editing session up to the parent just so a menu item can
   * open it.
   */
  useEffect(() => {
    const onStartEdit = (e: Event) => {
      const id = (e as CustomEvent).detail?.commentId
      if (id !== comment.id) return
      if (!canEdit || isCarriedOver) return
      handleStartEdit()
    }
    window.addEventListener('comment:startEdit', onStartEdit as EventListener)
    return () =>
      window.removeEventListener('comment:startEdit', onStartEdit as EventListener)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [comment.id, canEdit, isCarriedOver, comment.content])

  const threadReplies = !isReply && replies && replies.length > 0 ? replies : []
  const hasReplies = threadReplies.length > 0

  return (
    // 1.9.1+: Frame.io-style cards. Each comment sits inside its own
    // rounded card (bg-card/50 + thin border) with breathing space
    // between cards (mb-2). Replies keep the flat-list look so the
    // thread reads as nested inside the parent card. Hover bumps the
    // card brightness one notch; the `comment-focused-glass` class
    // (toggled from CommentSection on avatar click) bumps it harder
    // with a frosted-glass feel — replaces the old box-shadow ring.
    <div
      className="w-full"
      id={`comment-${comment.id}`}
    >
      <div
        /**
         * 7.3.0: stop Shift-click from painting a text selection across the
         * range.
         *
         * The browser extends a text selection on MOUSEDOWN, not on click, so by
         * the time `handleBubbleClick` runs the highlight has already been drawn
         * from wherever the caret last was to here — every comment in between
         * turned blue behind the range that was being selected.
         *
         * Only for a Shift-click, and only where selection is offered. The
         * comments panel deliberately re-enables text selection on itself so
         * feedback stays copyable; suppressing it wholesale, or setting
         * `user-select: none`, would take that away to fix a modifier.
         *
         * `removeAllRanges` clears a highlight left over from an earlier drag —
         * preventDefault stops the extension but does not undo what is already
         * on screen.
         */
        onMouseDown={(e) => {
          if (selectable && e.shiftKey) {
            e.preventDefault()
            window.getSelection()?.removeAllRanges()
          }
        }}
        onClick={handleBubbleClick}
        // 2.5.1+: glass card. Drops `bg-card/50 + border` for the
        // v2.5 white-tint + hairline-ring pattern used everywhere
        // else (project cards, folder cards, profile sections).
        // Hover lifts the tint; focused / annotation-targeted
        // state uses the brand-blue accent ring.
        // 7.11.0: the order is still here for anyone who needs it (exports,
        // the right-click batch, a future "jump to #N"); it is just no longer
        // printed in the corner — that spot is the Done tick now.
        data-sequence={typeof sequenceNumber === 'number' ? sequenceNumber : undefined}
        className={`group relative cursor-pointer transition-colors py-3 px-3 ${
          isReply
            ? 'rounded-md hover:bg-white/[0.04]'
            : `rounded-xl bg-white/[0.04] hover:bg-white/[0.08] shadow-[0_6px_18px_-12px_rgba(0,0,0,0.5)] ${
                /* 7.4.0: selection is a RING now, the same one a selected video
                   or folder card wears, instead of a tick in the corner. One
                   visual language for "this is picked", whether the thing
                   picked is a clip or a note about one.

                   Written as one either/or rather than adding `ring-2` next to
                   the existing `ring-1`: two ring widths on the same element
                   resolve by stylesheet order, not by the order they appear in
                   the class string, so which one won would be a coincidence. */
                isSelected
                  ? 'is-picked'
                  : 'ring-1 ring-white/10 hover:ring-white/15'
              }`
        } ${
          // 2.5.1+: drop hard-coded primary tint here — the
          // `.comment-card.is-selected` global rule paints the
          // accent-tinted glass surface so the focused / selected
          // state stays in sync with the user's chosen accent and
          // the rest of the v2.5 system. Annotation focus still
          // gets a slightly brighter base bg as a hint, with the
          // ring delegated to .is-selected when it eventually fires.
          isAnnotationFocused ? 'bg-white/[0.08]' : ''
        } ${isResolved ? 'opacity-70' : ''} ${
          // Carried-over notes sit back a step so the eye finds feedback
          // written ON this cut first. Not hidden — often the old note is the
          // whole reason you are here — just clearly second in line. Full
          // opacity on hover, because the moment you reach for it you want to
          // read it properly.
          isCarriedOver && !isResolved ? 'opacity-60 hover:opacity-100' : ''
        } comment-card`}
      >
        {/* 7.13.1: the arrival pulse — see `focusGlowKey` and `.comment-focus-glow`. */}
        {focusGlowKey != null && (
          <span key={focusGlowKey} className="comment-focus-glow" aria-hidden="true" />
        )}

        <div className="grid grid-cols-[28px_1fr] gap-x-2.5 gap-y-3 items-start">
          {/* 7.4.0: the tick that used to sit under the avatar is gone, and
              with it the column of half-empty circles running down a long
              thread. Clicking the bubble has selected it since 7.3.0 — Shift
              takes a range, Cmd adds one — so the circle was a second control
              for something the whole card already did. What it signalled is now
              said by the ring, which is also what a picked video says. */}
          <div className="relative self-stretch flex justify-center items-start">
            <UserAvatar
              userId={authorUserId}
              hasAvatar={authorHasAvatar}
              name={effectiveAuthorName}
              size="sm"
              isInternal={comment.isInternal ?? false}
            />
            {/* 28 px avatar + 6 px clear. */}
            {hasReplies && <ThreadConnector top={34} />}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm font-semibold text-white truncate">
                {effectiveAuthorName || t('anonymous')}
              </span>
              <span className="text-[11px] text-white/55 flex-shrink-0">
                {formatMessageTime(comment.createdAt)}
              </span>
              {/*
                1.2.0+: resolved replaces the sequence number badge with a
                green check chip; otherwise we keep the #N indicator.
              */}
              <div className="ml-auto shrink-0 flex items-center gap-1.5">
                {/* 3.8.x: "Copied" tag for comments pasted in from another
                    version (Frame.io-style), so carried-over notes are
                    distinguishable from fresh ones.
                    6.16.0: when we know WHICH version, say it — and say it in
                    amber, because "this was already raised on an older cut" is
                    a thing you want to catch while scanning, not something to
                    find by reading every tag. */}
                {isFromPreviousVersion ? (
                  <span
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300 bg-amber-400/12 ring-1 ring-amber-400/25 whitespace-nowrap"
                    title={`Written on ${sourceVersionLabel}, carried over to this version`}
                  >
                    {t('previousVersion') || 'Previous version'}
                    <span className="font-mono normal-case text-amber-200/70">
                      {sourceVersionLabel}
                    </span>
                  </span>
                ) : (comment as any).isCopied ? (
                  // Pasted before 6.16.0, or pasted from the kebab rather than
                  // from a version — we know it was carried over, just not
                  // from where. Say exactly that much and no more.
                  <span
                    className="inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-300/80 bg-amber-400/10 ring-1 ring-amber-400/20 whitespace-nowrap"
                    title="Copied from another version"
                  >
                    Copied
                  </span>
                ) : null}
                {/* 7.11.0: the corner is the Done tick, in both states.
                    It used to print "#N" until the comment was resolved and
                    only then turn into the green tick (7.3.0), so marking a
                    note done meant knowing about the right-click menu. Now
                    the hollow tick is there from the start — tap it and it
                    fills green, tap again and it empties. The sequence
                    number survives in the tooltip and in `data-sequence` on
                    the card; the ordering itself never changed. A <button>,
                    so the bubble's own click handler skips it and toggling
                    does not also seek the player. */}
                {onResolveToggle && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      void handleResolveToggle()
                    }}
                    disabled={resolving}
                    className={`inline-flex items-center justify-center w-5 h-5 rounded-full transition-colors disabled:opacity-60 ${
                      isResolved
                        ? 'bg-emerald-500 text-white shadow-sm hover:bg-emerald-400'
                        : 'ring-1 ring-white/20 text-white/40 hover:ring-emerald-400/60 hover:text-emerald-300 hover:bg-emerald-500/10'
                    }`}
                    title={[
                      isResolved
                        ? t('markUnresolved') || 'Mark as not done'
                        : t('markResolved') || 'Mark as done',
                      isResolved && (comment as any).resolvedBy ? (comment as any).resolvedBy : null,
                      typeof sequenceNumber === 'number' && sequenceNumber > 0 ? `#${sequenceNumber}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    aria-label={
                      isResolved
                        ? t('markUnresolved') || 'Mark as not done'
                        : t('markResolved') || 'Mark as done'
                    }
                    aria-pressed={isResolved}
                  >
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </button>
                )}
              </div>
            </div>

            {/*
              1.2.0+: timestamp + content live on the SAME visual row. The
              timecode badge sits inline at the start of the text flow
              (like Frame.io), so a short reply reads as one continuous
              line instead of stacked.
            */}
            {isEditing ? (
              <div ref={editBoxRef} className="mt-1 flex flex-col gap-2">
                <EditTextarea
                  value={editValue}
                  onChange={setEditValue}
                  onSave={handleSaveEdit}
                  onCancel={handleCancelEdit}
                  disabled={isSaving}
                  ariaLabel={t('editComment')}
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    disabled={isSaving || !editValue.trim()}
                    className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                  >
                    {isSaving ? t('saving') : t('save')}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                    className="rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {t('cancel')}
                  </button>
                </div>
              </div>
            ) : (
              <div
                className={`mt-0.5 text-sm whitespace-pre-wrap break-words leading-snug ${
                  isResolved ? 'text-muted-foreground' : 'text-foreground'
                }`}
              >
                {!isReply && timestampLabel && (
                  <>
                    <button
                      type="button"
                      onClick={handleTimestampClick}
                      className="inline-flex items-center align-baseline gap-1 rounded-md bg-warning-visible px-1.5 py-0.5 text-[11px] font-semibold text-warning hover:opacity-90 transition-opacity mr-1.5"
                      title={t('seekToTimecode')}
                    >
                      <span className="font-mono tabular-nums">
                        {timestampLabel}
                        {timecodeEndLabel ? ` → ${timecodeEndLabel}` : ''}
                      </span>
                    </button>
                    {hasAnnotation && (
                      <span
                        className="inline-flex items-center rounded-md bg-blue-500/10 px-1.5 py-0.5 text-blue-600 dark:text-blue-400 mr-1.5 align-baseline"
                        title={t('hasAnnotation')}
                      >
                        <Brush className="w-3 h-3" />
                      </span>
                    )}
                  </>
                )}
                {/* 7.8.0: "1. …" / "- …" lines render as real lists — see
                    src/lib/comment-lists.ts. Display-only; the text is stored
                    as typed. */}
                <span
                  className={`[&>p]:m-0 [&>p]:inline [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-5 [&_ul]:pl-5 [&_ol]:my-0.5 [&_ul]:my-0.5 [&_li]:pl-0.5 ${COMMENT_LINK_CLASSES}`}
                  dangerouslySetInnerHTML={{ __html: renderCommentHtml(comment.content) }}
                />
              </div>
            )}

            {!isEditing && (comment as any).assets && (comment as any).assets.length > 0 && (
              <div className="mt-1.5">
                <CommentAttachments
                  assets={(comment as any).assets}
                  videoId={comment.videoId}
                  shareToken={shareToken}
                />
              </div>
            )}

            {/* 1.2.0+: reactions chip row */}
            {/* 7.21.5: the 👍 is the like button's, counted there — not a chip. */}
            {!isEditing && reactions.some((r) => r.emoji !== LIKE_EMOJI) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                {reactions.filter((r) => r.emoji !== LIKE_EMOJI).map((r) => (
                  <button
                    key={r.emoji}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleReactSelect(r.emoji)
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs leading-none transition-colors border ${
                      r.mine
                        ? 'bg-primary/10 border-primary/30 text-primary'
                        : 'bg-muted/40 border-border hover:bg-muted'
                    }`}
                    title={r.reactors
                      .map((rc) => rc.authorName || t('anonymous'))
                      .join(', ')}
                  >
                    <span className="text-base leading-none">{r.emoji}</span>
                    <span className="tabular-nums">{r.count}</span>
                  </button>
                ))}
              </div>
            )}

            {/*
              1.2.0+: action row. "Reply" is always visible; the rest of
              the cluster (react / kebab / done) only appears on hover so
              the comment list reads cleanly.
            */}
            {!isEditing && (
              <div className="mt-1.5 flex items-center justify-between gap-3 text-[11px] text-muted-foreground/80 min-w-0">
                {/* 7.3.0: Reply takes the slot the kebab and the tick used to
                    occupy — bottom right. Everything those two offered now lives
                    on right-click, so the row carries one control instead of
                    three, and it is always visible. Hiding the only remaining
                    control until hover meant a comment showed no way to answer
                    it, which is the one thing a comment is for. */}
                {/* 7.3.6: Edit comes back, as a visible control to the left of
                    Reply. 7.3.0 moved it onto the right-click menu along with
                    everything else the kebab used to hold, which is fine for
                    Delete and Copy — actions you reach for occasionally and can
                    hunt for — but fixing your own typo is the most ordinary
                    thing anyone does to a comment they just wrote, and it was
                    behind a gesture with no visible hint that it existed. It
                    stays on right-click too; this is a shortcut, not a move. */}
                {/* 7.11.0: icons, not words, and a 👍 in front of them. The
                    row read "Edit  Reply" in 11 px text; it is now four
                    28 px targets — 👍 (one-tap reply), Reply, Edit, Delete —
                    which is what a thumb can hit and exactly what a reply row
                    underneath shows, so the whole thread speaks one language. */}
                {!isReply && (
                  <div className="ml-auto flex items-center gap-0.5">
                    {!commentsDisabled && onReact && likeButton(comment.id, reactions)}
                    {!commentsDisabled && onReply && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onReply(null)
                        }}
                        className={ACTION_ICON_BUTTON}
                        title={t('reply')}
                        aria-label={t('reply')}
                      >
                        <ReplyIcon className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {/* Same gate the right-click menu and the reply kebab use.
                        A pasted note is not editable — that rule predates all
                        of this — and without `onEdit` there is nowhere to save
                        to, so offering the button would be a dead end. */}
                    {/* 7.21.4: Copy beside Edit, for everyone who can read the
                        note — a pasted one included, since copying rewrites
                        nothing. It puts the note's TEXT on the system
                        clipboard with its "1. …" lines intact (see
                        comment-copy-text.ts). 7.21.5: it ALSO loads the
                        in-app comment clipboard, exactly as the menu's Copy
                        does (the thread with its replies), so the panel
                        kebab's "Paste comments" on another video puts the
                        note there — Dragos expected the one icon to do
                        both. */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        onCopyForPaste?.(comment)
                        void copyNote(comment.id, comment.content)
                      }}
                      className={ACTION_ICON_BUTTON}
                      title={copiedNoteId === comment.id ? t('copiedComment') : t('copyCommentText')}
                      aria-label={copiedNoteId === comment.id ? t('copiedComment') : t('copyCommentText')}
                    >
                      {copiedNoteId === comment.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {canEdit && onEdit && !isCarriedOver && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStartEdit()
                        }}
                        className={ACTION_ICON_BUTTON}
                        title={t('editComment')}
                        aria-label={t('editComment')}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {/* 7.11.0: Delete is back on the row too, so the root
                        comment carries the same four controls its replies do.
                        7.3.0 had moved it to right-click alone; a control that
                        exists only behind a gesture is invisible on a phone,
                        where there is no right-click. Same gate as the menu —
                        the host passes `onDelete` only to admins and to the
                        author — and the same confirmation dialog behind it, so
                        a stray tap still costs nothing. */}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          onDelete()
                        }}
                        className={`${ACTION_ICON_BUTTON} hover:!text-red-400`}
                        title={t('deleteComment')}
                        aria-label={t('deleteComment')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* The cluster survives for REPLIES only.
                    A reply is not selectable — a batch of answers torn from
                    their questions is not something anyone copies — so it is
                    never covered by the right-click menu, and removing this from
                    replies as well would have left them with no way to be edited
                    or deleted at all. Threads get the menu; replies keep their
                    kebab until they get one of their own. */}
                {isReply && (
                <div
                  className="flex items-center gap-1 ml-auto opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/*
                    1.2.0+: reactions live behind the kebab dropdown — the
                    standalone smiley button was removed at the user's
                    request to keep the action row visually quiet. The
                    `onReact` prop is still wired in via the reactions
                    pills above, and a future iteration can move it into
                    the kebab menu if the picker is still desired.
                  */}

                  {/* Kebab → Edit / Delete. 2.5.1+: v2.5 glass styling to
                      match CommentsKebabMenu / PlayerTopMenu / FolderCard.
                      Trigger = soft white tint + hairline ring. Dropdown
                      = solid `#162533` + ring-white/10 (backdrop-blur
                      doesn't compose reliably in this stacking context
                      so we go solid like the rest of the dropdowns). */}
                  {((canEdit && !isCarriedOver) || onDelete) && (
                    <div ref={menuRef} className="relative">
                      <button
                        ref={menuTriggerRef}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuOpen((v) => !v)
                        }}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/[0.06] ring-1 ring-white/10 hover:bg-white/[0.12] hover:ring-white/20 transition-colors text-white/65 hover:text-white ${
                          menuOpen ? 'bg-white/[0.12] ring-white/20 text-white' : ''
                        }`}
                        title={t('moreActions') || 'More'}
                        aria-label={t('moreActions') || 'More'}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      {menuOpen && menuCoords && typeof document !== 'undefined' && createPortal(
                        <div
                          ref={menuPopoverRef}
                          role="menu"
                          className="fixed z-[120] min-w-[160px] rounded-lg ring-1 ring-white/15 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75)] p-1 text-white animate-in fade-in-0 duration-150 overflow-hidden"
                          // True glass surface: lighter navy base + accent
                          // radial bleed in the top-left so the dropdown
                          // reads as a translucent panel sitting on top of
                          // the comments sidebar, not the same flat slab
                          // as the comment card behind it. Portalled to <body>
                          // + z-[120] so the fixed mobile input bar (z-40) can
                          // never cover it.
                          style={{
                            top: menuCoords.top,
                            bottom: menuCoords.bottom,
                            right: menuCoords.right,
                            backgroundColor: 'rgba(28, 44, 64, 0.92)',
                            backgroundImage:
                              'radial-gradient(140% 80% at 0% 0%, hsl(var(--spotlight-tint) / 0.22) 0%, hsl(var(--spotlight-tint) / 0.06) 45%, transparent 75%)',
                            backdropFilter: 'blur(20px) saturate(150%)',
                            WebkitBackdropFilter: 'blur(20px) saturate(150%)',
                          }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              void handleCopy()
                            }}
                            className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-white hover:bg-white/[0.10] transition-colors text-left"
                            role="menuitem"
                          >
                            {copied ? (
                              <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="flex-1">
                              {copied
                                ? t('copiedComment') || 'Copied'
                                : t('copyComment') || 'Copy'}
                            </span>
                          </button>
                          {/* Carried-over notes are a record of what someone
                              said elsewhere; editing them would rewrite that
                              record with nothing left to check it against.
                              Delete and Copy stay — removing a note you no
                              longer need is not the same as rewording it. */}
                          {canEdit && onEdit && !isCarriedOver && (
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false)
                                handleStartEdit()
                              }}
                              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-white hover:bg-white/[0.10] transition-colors text-left"
                              role="menuitem"
                            >
                              <Pencil className="w-3.5 h-3.5 shrink-0" />
                              <span className="flex-1">{t('editComment') || 'Edit'}</span>
                            </button>
                          )}
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => {
                                setMenuOpen(false)
                                onDelete()
                              }}
                              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-red-400 hover:bg-red-500/20 hover:text-red-300 transition-colors text-left"
                              role="menuitem"
                            >
                              <Trash2 className="w-3.5 h-3.5 shrink-0" />
                              <span className="flex-1">{t('deleteComment') || 'Delete'}</span>
                            </button>
                          )}
                        </div>,
                        document.body
                      )}
                    </div>
                  )}

                  {/* Mark as done — same circular chip as the kebab so the
                      two sit balanced next to each other.
                      2.2.6+: when the comment is already resolved, the
                      chip flips to a red X to make the "click to
                      undo" affordance unambiguous. Previously it kept
                      showing a check (just with a slightly thicker
                      stroke) and several users read it as "still
                      pending" — clicking made the green badge in the
                      top corner disappear and felt like a regression
                      instead of an undo. */}
                  {onResolveToggle && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        void handleResolveToggle()
                      }}
                      disabled={resolving}
                      className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors ${
                        isResolved
                          ? 'bg-red-500/10 ring-1 ring-red-500/30 text-red-400 hover:bg-red-500/20 hover:ring-red-500/50 hover:text-red-300'
                          : 'bg-white/[0.06] ring-1 ring-white/10 text-white/65 hover:bg-emerald-500/15 hover:ring-emerald-400/40 hover:text-emerald-300'
                      }`}
                      title={
                        isResolved
                          ? t('markUnresolved') || 'Mark as not done'
                          : t('markResolved') || 'Mark as done'
                      }
                      aria-label={
                        isResolved
                          ? t('markUnresolved') || 'Mark as not done'
                          : t('markResolved') || 'Mark as done'
                      }
                      aria-pressed={isResolved}
                    >
                      {isResolved ? (
                        <X className="w-4 h-4" strokeWidth={2.5} />
                      ) : (
                        <Check className="w-4 h-4" strokeWidth={2} />
                      )}
                    </button>
                  )}
                </div>
                )}
              </div>
            )}

            {/* 1.3.2+: inline reply input — rendered directly under
                the action row when the user clicks "Reply" on THIS
                bubble. The parent (CommentSection) passes the actual
                <CommentInput> only for the matched comment so the
                reply lands in context instead of jumping to the
                global input at the top / bottom of the screen. */}
            {inlineReplyInput && !inlineReplyAnchorId && (
              <div className="mt-3">{inlineReplyInput}</div>
            )}
          </div>

          {threadReplies.map((reply, replyIndex) => {
            const hasNextReply = replyIndex < threadReplies.length - 1
            const replyEffectiveName = reply.authorName ||
              (reply.isInternal && (reply as any).user ?
                ((reply as any).user.name || (reply as any).user.email) :
                null)

            return (
              <div key={reply.id} className="contents">
                <div className="relative self-stretch flex justify-center items-start pt-0.5">
                  <UserAvatar
                    userId={((reply as any).user?.id as string | null) ?? null}
                    hasAvatar={!!(reply as any).user?.hasAvatar}
                    name={replyEffectiveName}
                    size="sm"
                    isInternal={reply.isInternal ?? false}
                  />
                  {/* 2 px padding + 28 px avatar + 6 px clear. The segment
                      continues when another reply follows, or when the reply
                      box is open under this one with more replies below. */}
                  {hasNextReply && <ThreadConnector top={36} />}
                </div>
                {/* 7.8.0: anchored like a card so a deep link (bell row, push
                    notification) can land ON the reply; `.comment-reply`
                    takes the same highlight classes a card does. */}
                <div
                  id={`comment-${reply.id}`}
                  className="min-w-0 comment-reply rounded-md transition-colors"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm font-semibold text-foreground truncate">
                      {replyEffectiveName || t('anonymous')}
                    </span>
                    <span className="text-[11px] text-muted-foreground flex-shrink-0">
                      {formatMessageTime(reply.createdAt)}
                    </span>
                  </div>
                  {editingReplyId === reply.id ? (
                    <div ref={editBoxRef} className="mt-1 flex flex-col gap-2">
                      <EditTextarea
                        value={replyEditValue}
                        onChange={setReplyEditValue}
                        onSave={() => handleSaveEditReply(reply.id)}
                        onCancel={handleCancelEditReply}
                        disabled={isSavingReply}
                        ariaLabel={t('editComment')}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEditReply(reply.id)}
                          disabled={isSavingReply || !replyEditValue.trim()}
                          className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
                        >
                          {isSavingReply ? t('saving') : t('save')}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelEditReply}
                          disabled={isSavingReply}
                          className="rounded-md px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {t('cancel')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`mt-0.5 text-sm text-foreground whitespace-pre-wrap break-words leading-snug [&>p]:m-0 [&_ol]:list-decimal [&_ul]:list-disc [&_ol]:pl-5 [&_ul]:pl-5 [&_ol]:my-0.5 [&_ul]:my-0.5 [&_li]:pl-0.5 ${COMMENT_LINK_CLASSES}`}
                        dangerouslySetInnerHTML={{ __html: renderCommentHtml(reply.content) }}
                      />
                      {(reply as any).assets && (reply as any).assets.length > 0 && (
                        <div className="mt-1.5">
                          <CommentAttachments
                            assets={(reply as any).assets}
                            videoId={reply.videoId}
                            shareToken={shareToken}
                          />
                        </div>
                      )}
                      {/* 7.11.0: the reply's controls sit UNDER its text, bottom
                          right, as icons — 👍, Reply, Edit, Delete — the same
                          row the root comment has. They used to sit in the
                          header next to the time, where on a phone they
                          crowded the name and read as part of the byline.

                          6.15.2: you can answer a reply. It attaches to the same
                          root comment rather than nesting deeper: the data model
                          allows arbitrary depth, but a review thread that indents
                          forever stops being readable next to a video.
                          Addressing the person by name keeps it clear who is
                          being answered — the 👍 does the same ("@Name 👍"). */}
                      <div className="mt-1 flex items-center justify-end gap-0.5 text-muted-foreground/80">
                        {!commentsDisabled && onReact && likeButton(reply.id, (reply as any).reactions as ReactionGroup[] | undefined)}
                        {!commentsDisabled && onReply && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onReply(reply.id)
                            }}
                            className={ACTION_ICON_BUTTON}
                            title={t('reply')}
                            aria-label={t('reply')}
                          >
                            <ReplyIcon className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            onCopyForPaste?.(replyAsPastableNote(reply))
                            void copyNote(reply.id, reply.content)
                          }}
                          className={ACTION_ICON_BUTTON}
                          title={copiedNoteId === reply.id ? t('copiedComment') : t('copyCommentText')}
                          aria-label={copiedNoteId === reply.id ? t('copiedComment') : t('copyCommentText')}
                        >
                          {copiedNoteId === reply.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        {canEditReply && canEditReply(reply) && onEditReply && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleStartEditReply(reply)
                            }}
                            className={ACTION_ICON_BUTTON}
                            title={t('editComment')}
                            aria-label={t('editComment')}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {onDeleteReply && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDeleteReply(reply.id)
                            }}
                            className={`${ACTION_ICON_BUTTON} hover:!text-red-400`}
                            title={t('deleteReply')}
                            aria-label={t('deleteReply')}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
                {/* 7.18.12: the reply box opens under the reply whose Reply
                    was pressed — two grid cells (an empty avatar column, then
                    the box), indented a little so it reads as an answer. */}
                {inlineReplyInput && inlineReplyAnchorId === reply.id && (
                  <>
                    {/* Spacer cell: carries the line through the box's row
                        (from the 12 px gap above) when replies follow. */}
                    <div aria-hidden className="relative self-stretch">
                      {hasNextReply && <ThreadConnector top={-4} />}
                    </div>
                    <div className="min-w-0 pl-4">{inlineReplyInput}</div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/** 7.17.5: the edit box grows with the comment up to this share of the
 *  viewport height (never below `EDIT_MIN_MAX_PX`), then scrolls inside. The
 *  composer applies the same idea (40% / 120 px in CommentInput). */
const EDIT_MAX_VH = 0.45
const EDIT_MIN_MAX_PX = 160

/**
 * 3.9.x: glass edit input for comments/replies. Replaces the old
 * `bg-background` (near-black) textarea with the app's v2.5 glass
 * vocabulary, and fixes two UX papercuts:
 *   - AUTO-GROW: the box expands to fit the whole comment instead of being
 *     capped at 8 rows.
 *   - Enter SAVES, Shift+Enter inserts a newline, Esc cancels — matches
 *     the "Leave your comment" composer.
 *
 * 7.17.5: the growth has a ceiling again, and the box scrolls past it.
 * "No inner scrollbar, ever" meant the box had to be exactly as tall as its
 * content, measured once from `scrollHeight` at mount. On Dragos's phone a
 * long comment opened for editing came up a few pixels short — the last
 * line cut in half, no scrollbar because overflow was hidden, and no way to
 * reach the end (2026-10-02). Whatever leaves a mobile WebKit measurement a
 * line short, a box that cannot scroll has no way to recover from it. So:
 * the height is re-measured whenever the box's width changes (the phone
 * keyboard, a resized panel, fonts arriving — a ResizeObserver on the
 * parent, plus `document.fonts.ready`), the measurement checks itself once
 * (if the content still overflows after the height is applied, the gap is
 * added), and above ~45% of the viewport the box stops growing and scrolls
 * inside, with the app's thin scrollbar — the Save / Cancel buttons stay
 * within reach under a 60-line comment.
 */
function EditTextarea({
  value,
  onChange,
  onSave,
  onCancel,
  disabled,
  ariaLabel,
}: {
  value: string
  onChange: (v: string) => void
  onSave: () => void
  onCancel: () => void
  disabled?: boolean
  ariaLabel?: string
}) {
  const ref = useRef<HTMLTextAreaElement>(null)

  // Grow the textarea to fit its content, up to the ceiling; past it the
  // box keeps its height and scrolls (see the 7.17.5 note above).
  const resize = () => {
    const el = ref.current
    if (!el) return
    const max = Math.max(EDIT_MIN_MAX_PX, Math.floor(window.innerHeight * EDIT_MAX_VH))
    el.style.height = 'auto'
    let wanted = el.scrollHeight
    el.style.height = `${Math.min(wanted, max)}px`
    // Self-check: if the content still overflows the height just applied,
    // the measurement was short — add the gap rather than cut a line.
    const gap = el.scrollHeight - el.clientHeight
    if (gap > 0 && wanted < max) {
      wanted = Math.min(wanted + gap, max)
      el.style.height = `${wanted}px`
    }
    el.style.overflowY = el.scrollHeight > el.clientHeight + 1 ? 'auto' : 'hidden'
  }

  // Size + focus (caret at end) on mount.
  useEffect(() => {
    resize()
    const el = ref.current
    if (el) {
      el.focus()
      const len = el.value.length
      try {
        el.setSelectionRange(len, len)
      } catch {
        /* some browsers throw on programmatic selection — ignore */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Re-grow whenever the value changes (typing, paste, external set).
  useEffect(() => {
    resize()
  }, [value])

  // 7.17.5: re-measure when the box's width changes (keyboard, panel
  // resize, rotation) or when web fonts land after the first paint — a
  // height measured at another width or in a fallback font is wrong.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const onViewport = () => resize()
    window.addEventListener('resize', onViewport)
    let ro: ResizeObserver | null = null
    if (typeof ResizeObserver !== 'undefined' && el.parentElement) {
      ro = new ResizeObserver(() => resize())
      ro.observe(el.parentElement)
    }
    const fonts = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts
    fonts?.ready?.then(() => resize()).catch(() => {})
    return () => {
      window.removeEventListener('resize', onViewport)
      ro?.disconnect()
    }
  }, [])

  return (
    <textarea
      ref={ref}
      value={value}
      disabled={disabled}
      aria-label={ariaLabel}
      rows={1}
      // 7.3.4: and while editing one, for the same reason.
      onChange={(e) => emoticonOnChange(e.currentTarget, onChange)}
      onKeyDown={(e) => {
        // Enter saves; Shift+Enter is a newline; Esc cancels.
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault()
          onSave()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          onCancel()
        }
      }}
      // 7.17.5: overflow-y is set by `resize` (hidden while the content
      // fits, auto past the ceiling); `custom-scrollbar` is the app's bar.
      className="w-full resize-none custom-scrollbar rounded-lg bg-white/[0.06] ring-1 ring-white/15 px-3 py-2 text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow"
    />
  )
}
