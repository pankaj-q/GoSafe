import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyRazorpayPayment } from '@/lib/razorpay'
import { confirmPaidBooking } from '@/lib/confirmBooking'

const MAX_BODY_SIZE = 65536

export async function POST(req: NextRequest) {
  try {
    const contentLength = parseInt(req.headers.get('content-length') || '0', 10)
    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request body too large' }, { status: 413 })
    }

    const body = await req.json()
    const { bookingId, razorpayOrderId, razorpayPaymentId, razorpaySignature, idempotencyKey } = body

    const numericBookingId = typeof bookingId === 'number' ? bookingId : parseInt(String(bookingId), 10)
    if (!Number.isFinite(numericBookingId) || numericBookingId <= 0 || !idempotencyKey) {
      return NextResponse.json({ error: 'Booking ID and idempotency key required' }, { status: 400 })
    }

    const existingPayment = await prisma.payment.findUnique({
      where: { idempotencyKey },
    })

    if (!existingPayment) {
      return NextResponse.json({ error: 'Payment record not found' }, { status: 404 })
    }

    if (existingPayment.status === 'CAPTURED') {
      return NextResponse.json({ success: true, message: 'Payment already processed', payment: existingPayment })
    }

    if (razorpayPaymentId && razorpayOrderId && razorpaySignature) {
      const isValid = verifyRazorpayPayment({
        orderId: razorpayOrderId,
        paymentId: razorpayPaymentId,
        signature: razorpaySignature,
      })
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 })
      }
    } else if (razorpayPaymentId) {
      return NextResponse.json({ error: 'Missing signature or order ID for verification' }, { status: 400 })
    }

    const payment = await prisma.payment.update({
      where: { idempotencyKey },
      data: {
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        status: razorpayPaymentId ? 'CAPTURED' : 'FAILED',
        gatewayResponse: JSON.stringify(body),
      },
    })

    if (razorpayPaymentId) {
      // Mark captured AND deliver the ticket (PDF + email + WhatsApp) via the
      // shared, idempotent confirm path — not a bare status flip.
      await confirmPaidBooking(numericBookingId)
    }

    return NextResponse.json({ success: true, payment })
  } catch (error) {
    console.error('Payment error:', error)
    return NextResponse.json({ error: 'Payment processing failed' }, { status: 500 })
  }
}
