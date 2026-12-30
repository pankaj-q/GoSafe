'use client'

import { useState, useRef, useEffect, useSyncExternalStore } from 'react'
import { Bus, BadgePercent, Radio, CalendarDays, Search, Headphones, Clock, Navigation, Ticket, ArrowUpRight, X } from 'lucide-react'
import Link from 'next/link'

const STORAGE_KEY = 'gosafe-floating-bus'
const DEFAULT_X = 20
const DEFAULT_Y = 20
const BUS_W = 48
const BUS_H = 36

// Quick-links card measurements — used to keep the panel on-screen
// (open toward the side that has room, flip up when the bus sits low).
// Real height: header ~33 + nav padding 16 + 8 rows × 48 ≈ 445; round up.
const PANEL_W = 216
const PANEL_H = 448

const keywords = [
  { label: 'Offers', href: '/offers', icon: BadgePercent },
  { label: 'Track Bus', href: '/track', icon: Radio },
  { label: 'My Trips', href: '/my-bookings', icon: CalendarDays },
  { label: 'Book Now', href: '/search', icon: Search },
  { label: 'Help', href: '/help', icon: Headphones },
  { label: '24×7', href: '/help', icon: Clock },
  { label: 'Live GPS', href: '/track', icon: Navigation },
  { label: 'E-Ticket', href: '/help', icon: Ticket },
]

function loadSavedPos(): { x: number; y: number } {
  if (typeof window === 'undefined') return { x: DEFAULT_X, y: DEFAULT_Y }
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      if (typeof saved.x === 'number' && typeof saved.y === 'number') {
        return { x: saved.x, y: saved.y }
      }
    }
  } catch { /* ignore */ }
  return { x: DEFAULT_X, y: DEFAULT_Y }
}

// Snapshot plumbing for useSyncExternalStore: the server always renders the
// default corner; the client reads localStorage once and caches the result so
// getSnapshot returns a stable reference (React re-reads on identity change).
const SERVER_POS = { x: DEFAULT_X, y: DEFAULT_Y }
let savedPosCache: { x: number; y: number } | null = null

function subscribeToPos() {
  return () => {}
}

function getSavedPos() {
  if (!savedPosCache) savedPosCache = loadSavedPos()
  return savedPosCache
}

function getServerPos() {
  return SERVER_POS
}

export default function FloatingBus() {
  // Restoring the dragged position in useState caused a hydration mismatch on
  // every page (server rendered 20px/20px, client rendered the saved spot).
  // React hydrates with getServerPos, then swaps to the saved value with no
  // mismatch — drag state takes over from there.
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null)
  const savedPos = useSyncExternalStore(subscribeToPos, getSavedPos, getServerPos)
  const pos = dragPos ?? savedPos
  const [dragging, setDragging] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const dragRef = useRef<{ dx: number; dy: number } | null>(null)
  const pressRef = useRef<{ x: number; y: number; moved: boolean }>({ x: 0, y: 0, moved: false })
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Hover open/close: the menu stays up while the pointer is anywhere on the
  // bus OR the list, and hides once it leaves both. The short grace period
  // bridges the gap between the two elements so crossing it doesn't flicker.
  // Tap-to-toggle still works on touch, where hover never fires.
  function openMenu() {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current)
      hoverCloseTimer.current = null
    }
    setMenuOpen(true)
  }

  function scheduleClose() {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current)
    hoverCloseTimer.current = setTimeout(() => setMenuOpen(false), 220)
  }

  // Clear a pending hover-close on unmount
  useEffect(() => {
    return () => {
      if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current)
    }
  }, [])

  // Persist position
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(pos))
    } catch { /* ignore */ }
  }, [pos])

  // Esc closes the quick-links menu
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  function onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
    pressRef.current = { x: e.clientX, y: e.clientY, moved: false }
    dragRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y }
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (!dragRef.current) return
    const moved = Math.abs(e.clientX - pressRef.current.x) + Math.abs(e.clientY - pressRef.current.y) > 6
    if (moved) pressRef.current.moved = true
    setDragPos({
      x: Math.max(0, Math.min(window.innerWidth - BUS_W, e.clientX - dragRef.current.dx)),
      y: Math.max(0, Math.min(window.innerHeight - BUS_H, e.clientY - dragRef.current.dy)),
    })
  }

  function onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
    const wasClick = !pressRef.current.moved
    dragRef.current = null
    setDragging(false)
    if (wasClick) setMenuOpen(o => !o)
    try { e.currentTarget.releasePointerCapture(e.pointerId) } catch { /* ignore */ }
  }

  // Panel placement: open toward the side with room, flip up when the bus
  // sits low. Only computed while open (after a click), so `window` exists.
  const vw = typeof window === 'undefined' ? 1280 : window.innerWidth
  const vh = typeof window === 'undefined' ? 800 : window.innerHeight
  const openLeft = pos.x + BUS_W + 12 + PANEL_W > vw - 12
  const panelX = openLeft ? Math.max(12, pos.x - PANEL_W - 12) : pos.x + BUS_W + 12
  const panelY = Math.max(12, Math.min(vh - 12 - PANEL_H, pos.y - 40))
  const panelStyle = {
    left: panelX,
    top: panelY,
    width: PANEL_W,
    maxHeight: 'calc(100vh - 24px)',
    '--menu-from': openLeft ? '16px' : '-16px',
  } as React.CSSProperties

  return (
    <>
      {/* Click-away backdrop */}
      {menuOpen && (
        <button
          aria-label="Close quick links"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-[59] cursor-default"
          style={{ background: 'transparent' }}
        />
      )}

      {/* Sliding quick-links menu — kept separate so bus dragging stays smooth */}
      {menuOpen && (
        <div
          id="gosafe-quick-links"
          className="fixed z-[61]"
          style={panelStyle}
          onMouseEnter={openMenu}
          onMouseLeave={scheduleClose}
        >
          <div className="animate-menu-in overflow-hidden rounded-2xl border border-gray-200 bg-white/95 shadow-2xl shadow-gray-900/25 backdrop-blur dark:border-gray-700 dark:bg-gray-900/95">
            <div className="flex items-center justify-between border-b border-gray-100 px-3.5 py-2.5 dark:border-gray-800">
              <span className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-400 dark:text-gray-500">
                Quick Links
              </span>
              <button
                type="button"
                aria-label="Close quick links"
                onClick={() => setMenuOpen(false)}
                className="rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <nav className="max-h-[calc(100vh-96px)] overflow-y-auto p-2" aria-label="Quick links">
              {keywords.map((k, i) => {
                const Icon = k.icon
                return (
                  <Link
                    key={k.label}
                    href={k.href}
                    onClick={() => setMenuOpen(false)}
                    className="animate-menu-in group/item flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-orange-50 dark:hover:bg-gray-800"
                    style={{ animationDelay: `${60 + i * 35}ms` }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#ff6b35] to-[#e14e18] shadow-sm shadow-orange-500/30">
                      <Icon className="h-4 w-4 text-white" />
                    </span>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{k.label}</span>
                    <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-gray-300 transition-colors group-hover/item:text-[#ff6b35] dark:text-gray-600" />
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}

      <button
        type="button"
        aria-label="Floating GoSafe bus — drag to place, hover or tap for quick links"
        aria-expanded={menuOpen}
        aria-controls="gosafe-quick-links"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onMouseEnter={openMenu}
        onMouseLeave={scheduleClose}
        style={{ left: pos.x, top: pos.y }}
        className={`fixed z-[60] select-none touch-none cursor-grab active:cursor-grabbing group transition-[transform] duration-150 ${
          dragging ? 'scale-110' : ''
        }`}
      >
        <div className={`relative flex flex-col items-center ${dragging ? '' : 'animate-float-bus'}`}>
          <div className="relative">
            {/* Bus body */}
            <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 shadow-lg shadow-blue-600/30 border border-blue-400/40 flex items-center justify-center transition-transform duration-150 group-hover:-translate-y-0.5">
              <Bus className="w-5 h-5 text-white" />
            </div>
            {/* Wheels */}
            <div className="absolute -bottom-1.5 left-1.5 w-3 h-3 rounded-full bg-gray-900 border-2 border-gray-700 animate-wheel-spin" />
            <div className="absolute -bottom-1.5 right-1.5 w-3 h-3 rounded-full bg-gray-900 border-2 border-gray-700 animate-wheel-spin" />
            {/* Headlights */}
            <div className="absolute top-1.5 right-1 w-1.5 h-1 rounded-full bg-yellow-300 animate-headlight" />
            {/* Moving trail */}
            {!dragging && (
              <div className="absolute -left-5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 animate-trail">
                <span className="w-2 h-1 rounded-full bg-blue-400/50" />
                <span className="w-1.5 h-1 rounded-full bg-blue-400/40" />
                <span className="w-1 h-1 rounded-full bg-blue-400/30" />
              </div>
            )}
          </div>
          <span className="mt-2 text-[9px] font-bold tracking-widest text-blue-700 dark:text-blue-400 bg-white/80 dark:bg-gray-900/80 px-1.5 py-0.5 rounded-full shadow-sm">
            GoSafe
          </span>
        </div>
      </button>
    </>
  )
}
