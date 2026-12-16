/**
 * 3.5.0+ In-app notification system (the admin "bell").
 *
 * This module is the single source of truth for the internal, in-app
 * notifications that power the bell in the admin top bar. It is
 * deliberately separate from `NotificationQueue` (which drives
 * EXTERNAL email / push delivery to clients + admins).
 *
 * Flow: a reviewer clicks "Send to editor" on a video → we create (or
 * bump) one `Notification` row addressed to that video's uploader
 * (`Video.createdById`) → we publish it on a Redis channel so the
 * editor's bell updates live over SSE, with no page refresh.
 *
 * Why the `prisma as any` cast below: the `Notification` model is new
 * in 3.5.0. The generated Prisma client always includes it after
 * `prisma generate` (which the Docker build runs), but keeping the
 * delegate access behind a single typed boundary here means the rest
 * of the codebase consumes fully-typed helpers and never has to know
 * about the model's generated delegate. All public functions in this
 * file are explicitly typed.
 */

import { prisma } from '@/lib/db'
import { getRedis } from '@/lib/redis'
import { logError, logMessage } from '@/lib/logging'
import { runWithOrgContext } from '@/lib/org-context'
import { sendBellPush } from '@/lib/push-notifications'

// Narrow accessor for the new delegate. Confined to this file.
const notificationDelegate = () => (prisma as any).notification

/** Redis pub/sub channel for one recipient's live bell stream. */
export function notificationChannel(userId: string): string {
  return `notif:user:${userId}`
}

/**
 * Shape sent to the client (bell list + SSE events). Dates are
 * serialized to ISO strings so it survives JSON.stringify over the
 * wire without any client-side Date reconstruction surprises.
 */
export interface InAppNotification {
  id: string
  type: string
  // 5.14: nullable — EARLY_ACCESS notifications have no project/video;
  // they carry `message` instead.
  projectId: string | null
  videoId: string | null
  videoName: string | null
  folderId: string | null
  actorName: string | null
  message: string | null
  /** 6.14.0: the comment to scroll to, when the row is about exactly one. */
  commentId: string | null
  isRead: boolean
  createdAt: string
}

interface NotificationRow {
  id: string
  type: string
  projectId: string | null
  videoId: string | null
  videoName: string | null
  folderId: string | null
  actorName: string | null
  message?: string | null
  commentId?: string | null
  isRead: boolean
  createdAt: Date | string
}

export function serializeNotification(row: NotificationRow): InAppNotification {
  return {
    id: row.id,
    type: row.type,
    projectId: row.projectId ?? null,
    videoId: row.videoId ?? null,
    videoName: row.videoName ?? null,
    folderId: row.folderId ?? null,
    actorName: row.actorName ?? null,
    message: row.message ?? null,
    commentId: row.commentId ?? null,
    isRead: row.isRead,
    createdAt:
      row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : String(row.createdAt),
  }
}

/**
 * Create a notification for the recipient, OR bump an existing unread
 * one for the same (recipient, video) to the top instead of stacking
 * duplicates. Returns the resulting row, serialized.
 *
 * Dedupe is intentional: a reviewer can leave a batch of comments and
 * hit "Send to editor" repeatedly; the editor should see one live
 * entry per video, freshened — not ten identical rows.
 */
export async function createOrBumpNotification(params: {
  recipientId: string
  projectId: string
  videoId: string
  videoName: string
  folderId?: string | null
  actorName?: string | null
  type?: string
  /** 6.14.0: the specific comment, when there is exactly one. */
  commentId?: string | null
  /** 5.0 multi-tenant: explicit owning org (worker paths run outside a
   *  request context). Defaults to 'org-1' when omitted. */
  organizationId?: string | null
}): Promise<InAppNotification> {
  const {
    recipientId,
    projectId,
    videoId,
    videoName,
    folderId = null,
    actorName = null,
    type = 'NEW_COMMENTS',
    commentId = null,
    organizationId = null,
  } = params

  const delegate = notificationDelegate()

  // 6.9.0: dedupe within a TYPE. Without this, a reply notification would
  // swallow an unread "new comments" row for the same video and relabel it —
  // two different things collapsing into one, with the older one silently
  // losing its meaning.
  const existing = await delegate.findFirst({
    where: { recipientId, videoId, isRead: false, type },
    orderBy: { createdAt: 'desc' },
  })

  let row: NotificationRow
  if (existing) {
    // Bump to "now" so it floats to the top of the bell, and refresh
    // the actor / denormalized name in case they changed.
    row = await delegate.update({
      where: { id: existing.id },
      data: {
        createdAt: new Date(),
        actorName,
        videoName,
        folderId,
        type,
        // Point at the NEWEST comment — that is the one the user wants to
        // land on when a bumped row finally gets clicked.
        commentId,
      } as any,
    })
  } else {
    row = await delegate.create({
      data: {
        recipientId,
        projectId,
        videoId,
        videoName,
        folderId,
        actorName,
        type,
        commentId,
        organizationId: organizationId ?? 'org-1',
      } as any,
    })
  }

  return serializeNotification(row)
}

/**
 * Publish a notification on the recipient's Redis channel so any open
 * SSE stream delivers it live. Best-effort: a Redis hiccup must not
 * fail the originating request (the row is already persisted and the
 * polling fallback will pick it up).
 *
 * 7.7.0: the same row also goes out as a web push to every device the
 * recipient enrolled (see PushEnrollmentBanner / sendBellPush). Fire-and-
 * forget: a slow push service never delays the comment that caused it, and
 * a failure is logged, never thrown. People without devices cost one query.
 *
 * `organizationId` is for callers outside the recipient's request context —
 * today only the founder answering feedback, whose request runs as the
 * platform organisation while the recipient belongs to a company. The push
 * lookup (the person's devices, the company's VAPID keys) goes through the
 * RLS-armed client, so it has to run AS the recipient's company; under the
 * founder's context it would match zero rows, silently, the way RLS always
 * fails (CLAUDE.md).
 */
export async function publishNotification(
  recipientId: string,
  notification: InAppNotification,
  opts?: { organizationId?: string | null },
): Promise<void> {
  try {
    await getRedis().publish(
      notificationChannel(recipientId),
      JSON.stringify(notification),
    )
  } catch (err) {
    logError('[inapp-notifications] publish failed:', err)
  }

  const push = () => sendBellPush(recipientId, notification)
  void (opts?.organizationId ? runWithOrgContext(opts.organizationId, push) : push()).catch(
    (err) => logError('[inapp-notifications] web push failed (non-fatal):', err),
  )
}

/**
 * 4.3.x: auto "Send to editor" on the FIRST comment of a review round, plus
 * Project Manager fan-out.
 *
 * Replaces the manual "Send to editor" button (people kept forgetting to press
 * it). Called from the comment-create route whenever a comment is posted.
 *
 * Recipients on the first comment of a round:
 *   - the video's uploader (the "editor"), and
 *   - every Project Manager (level 60): PMs are pinged for EVERY video that
 *     gets a comment, not only the ones they uploaded.
 * The person who just commented is never pinged about their own comment.
 *
 * A reviewer can easily leave 100 comments in one sitting, so to avoid 100 bell
 * pings we notify ONLY on the FIRST comment of a version, then stay silent no
 * matter how many more comments arrive — AND even after a recipient has read the
 * notification (we key off comment COUNT, not read state). The ping re-arms only
 * when a version's comment count is back at zero, which in practice means the
 * editor uploaded a NEW version: each stacked version is its own Video row with
 * its own, initially empty, comment set.
 *
 * Safe no-op (never throws): the video is gone, or there is no one left to
 * notify (no uploader on record and no Project Managers).
 */
export async function maybeNotifyEditorForComment(params: {
  videoId: string
  actorUserId: string | null
  actorName: string | null
  /**
   * 7.8.1: the comment that opened the round. Stored on the row (6.14.0's
   * `commentId`), so the bell lands on it and the push can quote a line of it.
   */
  commentId?: string | null
}): Promise<void> {
  try {
    const video = (await prisma.video.findUnique({
      where: { id: params.videoId },
      select: {
        id: true,
        name: true,
        projectId: true,
        folderId: true,
        createdById: true,
        deletedAt: true,
        // 5.0 multi-tenant: notifications follow the video's org.
        organizationId: true,
      } as any,
    })) as any
    if (!video || video.deletedAt) return

    // This helper runs AFTER the comment is created, so the just-posted comment
    // is already counted → count === 1 means it's the first of the round.
    //
    // 6.21.0: carried-over comments are excluded. Since 6.16.0 an editor can
    // paste the previous version's notes onto a new cut, so that cut can start
    // life with a dozen comments already on it — and the reviewer's first REAL
    // comment then arrived as number thirteen, the guard read "not the first of
    // the round", and nobody was ever told the new cut had feedback. The count
    // is a proxy for "has anyone said anything about this cut yet", and a note
    // copied from the previous cut is not somebody saying something.
    const commentCount = await prisma.comment.count({
      where: { videoId: video.id, isCopied: false },
    })
    if (commentCount > 1) {
      // 6.21.0: say so. Every silent `return` in this function was a place
      // where "notifications are broken" could only be investigated by reading
      // rows out of Postgres by hand. Each exit now leaves a line naming which
      // rule fired, so the log answers the question instead of the DBA.
      logMessage(
        `[maybeNotifyEditorForComment] skip video=${video.id}: not the first comment of this version (${commentCount} fresh)`,
      )
      return
    }

    // Build the recipient set: the uploader (if any) plus every Project Manager.
    //
    // 6.21.0: this lookup used to be `$queryRawUnsafe`, chosen back in 4.4.0 so
    // the then-new PROJECT_MANAGER enum value worked even if the generated
    // client predated it. That made it invisible to the RLS extension, which
    // arms MODEL operations only — so after the multi-tenant flip the statement
    // ran with no `app.current_organization_id`, the org_isolation policy on
    // "User" matched zero rows, and every Project Manager silently vanished
    // from the recipient list. No error and no log line, because RLS filters
    // rather than raises. The enum has been in the generated client for many
    // releases, so the original reason for the raw query is long gone; the
    // typed delegate is armed by the extension and is simply correct.
    const recipientIds = new Set<string>()
    if (video.createdById) recipientIds.add(video.createdById)
    try {
      const projectManagers = (await (prisma as any).user.findMany({
        where: { role: 'PROJECT_MANAGER' },
        select: { id: true },
      })) as Array<{ id: string }>
      for (const pm of projectManagers) recipientIds.add(pm.id)
      if (projectManagers.length === 0) {
        logMessage('[maybeNotifyEditorForComment] no Project Managers on record for this organization')
      }
    } catch (pmErr) {
      logError('[maybeNotifyEditorForComment] Project Manager lookup failed (non-fatal):', pmErr)
    }

    // Never ping the person who just commented about their own comment.
    if (params.actorUserId) recipientIds.delete(params.actorUserId)
    if (recipientIds.size === 0) {
      // This is the exit that hid the dead Project Manager lookup for months:
      // an editor annotating their OWN upload leaves the uploader (themselves,
      // removed above) and the Project Managers (silently none) — so the set
      // emptied and the function returned as if there were nobody to tell.
      logMessage(
        `[maybeNotifyEditorForComment] skip video=${video.id}: no recipients left ` +
        `(uploader=${video.createdById ?? 'none'}, actor=${params.actorUserId ?? 'guest'})`,
      )
      return
    }

    for (const recipientId of recipientIds) {
      const notification = await createOrBumpNotification({
        recipientId,
        projectId: video.projectId,
        videoId: video.id,
        videoName: video.name,
        folderId: video.folderId,
        actorName: params.actorName,
        commentId: params.commentId ?? null,
        organizationId: (video as any).organizationId ?? null,
      })
      await publishNotification(recipientId, notification)
    }
  } catch (err) {
    logError('[maybeNotifyEditorForComment] failed (non-fatal):', err)
  }
}

/**
 * 6.9.0 — someone replied to your comment.
 *
 * Separate from `maybeNotifyEditorForComment` on purpose. That one fires once
 * per version and goes to the uploader plus the Project Managers; it is about
 * "this video has feedback". A reply is about YOU: someone answered something
 * you wrote, and you should hear about it every time, not only on the first
 * comment of the round.
 *
 * Only in-app: a reply from a client to another client's comment has no
 * account to deliver to (guest comments carry an `editorSessionId`, not a
 * user), so those are skipped rather than pretended.
 *
 * Never throws — a failed notification must not fail the reply.
 */
export async function notifyCommentReply(params: {
  parentCommentId: string
  /** 6.14.0: the reply itself — what the bell row should scroll to. */
  replyCommentId?: string | null
  actorUserId: string | null
  actorName: string | null
}): Promise<void> {
  try {
    const parent = (await prisma.comment.findUnique({
      where: { id: params.parentCommentId },
      select: {
        id: true,
        userId: true,
        videoId: true,
        video: {
          select: {
            id: true,
            name: true,
            projectId: true,
            folderId: true,
            deletedAt: true,
            organizationId: true,
          },
        },
      } as any,
    })) as any

    if (!parent?.userId) return // guest author — no account to notify
    if (params.actorUserId && parent.userId === params.actorUserId) return // replying to yourself

    const video = parent.video
    if (!video || video.deletedAt) return

    const notification = await createOrBumpNotification({
      recipientId: parent.userId,
      projectId: video.projectId,
      videoId: video.id,
      videoName: video.name,
      folderId: video.folderId,
      actorName: params.actorName,
      type: 'COMMENT_REPLY',
      commentId: params.replyCommentId ?? params.parentCommentId,
      organizationId: video.organizationId ?? null,
    })
    await publishNotification(parent.userId, notification)
  } catch (err) {
    logError('[notifyCommentReply] failed (non-fatal):', err)
  }
}

/**
 * 7.21.5: someone liked your comment.
 *
 * The 👍 under a note used to post a "👍" REPLY (7.11.0) so the author would
 * get a bell; Dragos wanted the thumb to be a like instead — a coloured icon,
 * no message in the thread — while the author still hears about it. So the
 * like is a reaction row (CommentReaction, emoji 👍) and this sends the bell
 * (and, through publishNotification, the push) that the reply used to.
 *
 * Who hears it: the comment's account holder (`userId` — for a pasted note
 * that is the ORIGINAL author, 7.18.1). A guest's note has no account and is
 * skipped; liking your own note is skipped. Unlike-then-like within ten
 * minutes does not ring again: a thumb is easy to tap twice, and every ring
 * is a push on someone's phone. Rows dedupe per video like the other types
 * (createOrBumpNotification), pointing at the newest liked comment.
 *
 * Called only when a like is ADDED. Never throws.
 */
export const LIKE_RENOTIFY_WINDOW_MS = 10 * 60 * 1000

export async function notifyCommentLiked(params: {
  commentId: string
  actorUserId: string | null
  actorName: string | null
}): Promise<void> {
  try {
    const comment = (await prisma.comment.findUnique({
      where: { id: params.commentId },
      select: {
        id: true,
        userId: true,
        video: {
          select: {
            id: true,
            name: true,
            projectId: true,
            folderId: true,
            deletedAt: true,
            organizationId: true,
          },
        },
      } as any,
    })) as any

    if (!comment?.userId) {
      logMessage(`[notifyCommentLiked] ${params.commentId}: guest author, no account to notify`)
      return
    }
    if (params.actorUserId && comment.userId === params.actorUserId) {
      logMessage(`[notifyCommentLiked] ${params.commentId}: liked by its own author, skipped`)
      return
    }
    const video = comment.video
    if (!video || video.deletedAt) {
      logMessage(`[notifyCommentLiked] ${params.commentId}: video gone, skipped`)
      return
    }

    const recent = await notificationDelegate().findFirst({
      where: {
        recipientId: comment.userId,
        type: 'COMMENT_LIKED',
        commentId: comment.id,
        actorName: params.actorName,
        createdAt: { gte: new Date(Date.now() - LIKE_RENOTIFY_WINDOW_MS) },
      },
      select: { id: true },
    })
    if (recent) {
      logMessage(`[notifyCommentLiked] ${params.commentId}: same person liked it in the last 10 min, not ringing again`)
      return
    }

    const notification = await createOrBumpNotification({
      recipientId: comment.userId,
      projectId: video.projectId,
      videoId: video.id,
      videoName: video.name,
      folderId: video.folderId,
      actorName: params.actorName,
      type: 'COMMENT_LIKED',
      commentId: comment.id,
      organizationId: video.organizationId ?? null,
    })
    await publishNotification(comment.userId, notification)
  } catch (err) {
    logError('[notifyCommentLiked] failed (non-fatal):', err)
  }
}

/**
 * Recent notifications for a recipient, newest first.
 *
 * 4.x: the bell is now an inbox, not a "pending" queue — we return BOTH
 * read and unread rows (capped at `limit`) so a notification stays visible
 * after it's been read (it just loses its unread dot) and can be filtered
 * client-side into All / Unread / Read tabs. A row leaves the list only when
 * it's explicitly deleted. `unreadCount` is the authoritative badge number
 * (all unread rows, not just the ones in this page).
 */
export async function listNotifications(
  recipientId: string,
  limit = 50,
): Promise<{ notifications: InAppNotification[]; unreadCount: number }> {
  const delegate = notificationDelegate()
  const [rows, unreadCount] = await Promise.all([
    delegate.findMany({
      where: { recipientId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    }),
    delegate.count({ where: { recipientId, isRead: false } }),
  ])
  return {
    notifications: (rows as NotificationRow[]).map(serializeNotification),
    unreadCount,
  }
}

/** Mark a single notification read (scoped to the owner). */
export async function markNotificationRead(
  recipientId: string,
  id: string,
): Promise<void> {
  const delegate = notificationDelegate()
  await delegate.updateMany({
    where: { id, recipientId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  })
}

/** Mark a single notification UNread again (scoped to the owner). */
export async function markNotificationUnread(
  recipientId: string,
  id: string,
): Promise<void> {
  const delegate = notificationDelegate()
  await delegate.updateMany({
    where: { id, recipientId, isRead: true },
    data: { isRead: false, readAt: null },
  })
}

/** Permanently remove a single notification (scoped to the owner). */
export async function deleteNotification(
  recipientId: string,
  id: string,
): Promise<void> {
  const delegate = notificationDelegate()
  await delegate.deleteMany({ where: { id, recipientId } })
}

/** Mark every unread notification for a recipient as read. */
export async function markAllNotificationsRead(
  recipientId: string,
): Promise<void> {
  const delegate = notificationDelegate()
  await delegate.updateMany({
    where: { recipientId, isRead: false },
    data: { isRead: true, readAt: new Date() },
  })
}

/** Mark every notification for a recipient as UNread. */
export async function markAllNotificationsUnread(
  recipientId: string,
): Promise<void> {
  const delegate = notificationDelegate()
  await delegate.updateMany({
    where: { recipientId, isRead: true },
    data: { isRead: false, readAt: null },
  })
}
