'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import s from './CardCarousel.module.css'

/**
 * CardCarousel: Swiper-Ersatz des Originals auf `/` (P1-4) ohne neue Lib.
 * Original-Parameter (Elementor-Loop-Carousel im Snapshot):
 *   slides_to_show 3 / tablet 2 / mobile 1, gap 20, autoplay 5000 ms,
 *   pause_on_hover yes, infinite yes, speed 500, arrows ja.
 * Umsetzung: nativer Scroll-Snap-Track (Touch/Trackpad nativ), Pfeile (16-px-Chevrons,
 * runde 34-px-Buttons weiss/#BFBFBF), Maus-Drag, Autoplay mit Pause bei Hover/Fokus/Drag.
 */
export function CardCarousel({
  count,
  head,
  labelledBy,
  children,
}: {
  count: number
  head?: ReactNode
  labelledBy?: string
  children: ReactNode
}) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [paused, setPaused] = useState(false)
  const dragRef = useRef<{ x: number; left: number; id: number } | null>(null)
  const movedRef = useRef(false)

  const step = useCallback(() => {
    const track = trackRef.current
    const first = track?.firstElementChild as HTMLElement | null
    if (!track || !first) return 0
    const gap = parseFloat(getComputedStyle(track).columnGap || '20') || 20
    return first.getBoundingClientRect().width + gap
  }, [])

  const go = useCallback(
    (dir: 1 | -1) => {
      const track = trackRef.current
      if (!track) return
      const s = step()
      const max = track.scrollWidth - track.clientWidth
      if (!s || max <= 2) return
      const maxIdx = Math.max(0, Math.round(max / s))
      let next = Math.round(track.scrollLeft / s) + dir
      if (next > maxIdx) next = 0
      if (next < 0) next = maxIdx
      track.scrollTo({ left: Math.min(max, next * s), behavior: 'smooth' })
    },
    [step],
  )

  // Autoplay 5000 ms, pausiert bei Hover/Fokus/Drag (prefers-reduced-motion: aus).
  useEffect(() => {
    if (paused || count <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => go(1), 5000)
    return () => window.clearInterval(id)
  }, [paused, go, count])

  const endDrag = useCallback(() => {
    dragRef.current = null
    setPaused(false)
    // Nach dem Drag auf die naechste Kachelkante einrasten.
    const track = trackRef.current
    if (track && movedRef.current) {
      const s = step()
      if (s) {
        const max = track.scrollWidth - track.clientWidth
        const idx = Math.round(track.scrollLeft / s)
        track.scrollTo({ left: Math.min(max, idx * s), behavior: 'smooth' })
      }
    }
  }, [step])

  const onPointerDown = (e: ReactPointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return
    const track = trackRef.current
    if (!track) return
    movedRef.current = false
    dragRef.current = { x: e.clientX, left: track.scrollLeft, id: e.pointerId }
    setPaused(true)
    const onMove = (ev: PointerEvent) => {
      const d = dragRef.current
      const t = trackRef.current
      if (!d || !t) return
      const dx = ev.clientX - d.x
      if (Math.abs(dx) > 3) movedRef.current = true
      t.scrollLeft = d.left - dx
    }
    const onUp = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      endDrag()
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <section
      className={s.section}
      data-block="cards"
      data-group="cards"
      data-carousel="true"
      data-count={count}
      {...(labelledBy ? { 'aria-labelledby': labelledBy } : { 'aria-label': 'Übersicht' })}
    >
      <div className={s.inner}>
        <div className={s.top} data-carousel-top>
          {head ? <div className={s.head}>{head}</div> : <span />}
          <div className={s.arrows}>
            <button type="button" className={s.arrow} aria-label="Voriger" onClick={() => go(-1)}>
              <svg viewBox="0 0 1000 1000" aria-hidden="true">
                <path d="M646 125C629 125 613 133 604 142L308 442C296 454 292 471 292 487 292 504 296 521 308 533L604 854C617 867 629 875 646 875 663 875 679 871 692 858 704 846 713 829 713 812 713 796 708 779 692 767L438 487 692 225C700 217 708 204 708 187 708 171 704 154 692 142 675 129 663 125 646 125Z" />
              </svg>
            </button>
            <button type="button" className={s.arrow} aria-label="Nächster" onClick={() => go(1)}>
              <svg viewBox="0 0 1000 1000" aria-hidden="true">
                <path d="M696 533C708 521 713 504 713 487 713 471 708 454 696 441L400 142C388 129 371 125 354 125 337 125 321 129 308 142 296 154 292 171 292 187 292 204 296 217 308 229L562 487 308 767C296 779 292 796 292 812 292 829 296 846 308 858 321 871 337 875 354 875 371 875 388 867 400 854L696 533Z" />
              </svg>
            </button>
          </div>
        </div>
        <ul
          ref={trackRef}
          className={s.track}
          data-carousel-track
          onPointerDown={onPointerDown}
          onDragStart={(e) => e.preventDefault()}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => {
            if (!dragRef.current) setPaused(false)
          }}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onClickCapture={(e) => {
            if (movedRef.current) {
              e.preventDefault()
              e.stopPropagation()
              movedRef.current = false
            }
          }}
        >
          {children}
        </ul>
      </div>
    </section>
  )
}
