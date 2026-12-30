import { createHmac, timingSafeEqual } from 'crypto'
import type { NextRequest, NextResponse } from 'next/server'

// Booking IDs are sequential integers, so /api/bookings/[id] and the ticket
// PDF were enumerable by anyone. Access is granted to either the owner's
// session or the browser that created the booking, via a per-booking HMAC
// cookie (nothing stored server-side, unguessable without NEXTAUTH_SECRET).

const COOKIE_PREFIX = 'gosafe-bk-'

export function bookingAccessCookieName(bookingId: number): string {
  return `${COOKIE_PREFIX}${bookingId}`
}

export function bookingAccessToken(bookingId: number): string {
  return createHmac('sha256', process.env.NEXTAUTH_SECRET || '')
    .update(`booking-access:${bookingId}`)
    .digest('hex')
    .slice(0, 32)
}

export function setBookingAccessCookie(res: NextResponse, bookingId: number): void {
  res.cookies.set(bookingAccessCookieName(bookingId), bookingAccessToken(bookingId), {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days — long enough to revisit the ticket
  })
}

export function canAccessBooking(
  req: NextRequest,
  booking: { id: number; userId: number | null },
  sessionUserId?: string | null,
): boolean {
  if (
    sessionUserId &&
    booking.userId !== null &&
    Number.parseInt(sessionUserId, 10) === booking.userId
  ) {
    return true
  }
  const token = req.cookies.get(bookingAccessCookieName(booking.id))?.value
  const expected = bookingAccessToken(booking.id)
  if (!token || token.length !== expected.length) return false
  return timingSafeEqual(Buffer.from(token), Buffer.from(expected))
}
