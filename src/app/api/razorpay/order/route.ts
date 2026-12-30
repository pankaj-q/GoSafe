import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { createRazorpayOrder } from '@/lib/razorpay'

const MAX_BODY_SIZE = 16384

export async function POST(req: NextRequest) {
  try {
    const contentLength = parseInt(req.headers.get('content-length') || '0', 10)
    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 })
    }

    const { bookingId } = await req.json()

    const numericBookingId = typeof bookingId === 'number' ? bookingId : parseInt(String(bookingId), 10)
    if (!Number.isFinite(numericBookingId) || numericBookingId <= 0) {
      return NextResponse.json({ error: 'Booking ID required' }, { status: 400 })
    }

    const booking = await prisma.booking.findUnique({
      where: { id: numericBookingId },
      include: { payments: true },
    })

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    if (booking.status === 'CONFIRMED' || booking.payments.some(p => p.status === 'CAPTURED')) {
      return NextResponse.json({ error: 'Booking already confirmed' }, { status: 409 })
    }

    const amountInPaise = Math.round(booking.totalAmount * 100)
    const receipt = `${booking.referenceCode}_${Date.now()}`
    const order = await createRazorpayOrder({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: {
        bookingId: String(booking.id),
        referenceCode: booking.referenceCode,
      },
    })

    // Reuse the payment record created with the booking instead of piling up
    // one row per checkout attempt (idempotencyKey/razorpayOrderId are unique).
    // Only CREATED rows are reused — a CAPTURED row must never be overwritten.
    const createdPayment = booking.payments.find(p => p.status === 'CREATED')

    if (createdPayment) {
      await prisma.payment.update({
        where: { id: createdPayment.id },
        data: {
          amount: amountInPaise,
          currency: 'INR',
          idempotencyKey: order.mock ? `mock_${receipt}` : receipt,
          razorpayOrderId: order.id,
        },
      })
    } else {
      await prisma.payment.create({
        data: {
          bookingId: booking.id,
          amount: amountInPaise,
          currency: 'INR',
          status: 'CREATED',
          idempotencyKey: order.mock ? `mock_${receipt}` : receipt,
          razorpayOrderId: order.id,
        },
      })
    }

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID || '',
      bookingId: booking.id,
      referenceCode: booking.referenceCode,
      mock: !!order.mock,
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}
