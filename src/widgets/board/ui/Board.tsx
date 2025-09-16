import React from 'react'
import { Cell } from '../../../shared/ui/Cell'
import type { Shape } from '../../../entities/shape/model'
import { cellAt } from '../../../entities/grid/model'

type Props = {
  rows: number
  cols: number
  grid: number[][]
  cur: Shape | null
  tgtDelay: Record<string, number>
  srcDelay: Record<string, number>
  srcVec?: Record<string, { dx: string; dy: string }>
  boardRef: React.RefObject<HTMLDivElement>
  onTouchStart: (e: any) => void
  onTouchEnd: (e: any) => void
  availPx?: number
}

export function Board({ rows, cols, grid, cur, tgtDelay, srcDelay, srcVec, boardRef, onTouchStart, onTouchEnd, availPx }: Props) {
  return (
    <div
      ref={boardRef}
      className="touch-manipulation select-none"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      style={{
        width: 'min(100vw, 600px, calc((var(--avail-h, 70vh) - 8px) / 2))',
        margin: '0 auto',
        ['--avail-h' as any]: availPx ? `${availPx}px` : undefined,
      }}
    >
      <div
        className="grid"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gap: 0,
          width: '100%'
        }}
      >
        {grid.map((row, r) =>
          row.map((val, c) => (
            <div key={r+"-"+c} className="relative" style={{ position: 'relative' }}>
              <div className={tgtDelay[`${r},${c}`]!==undefined? 'merge-target' : ''}
                   style={tgtDelay[`${r},${c}`]!==undefined? {animationDelay: `${tgtDelay[`${r},${c}`]}ms`} : undefined}>
                <Cell val={cellAt(cur, r, c) || val} />
              </div>
              {srcDelay[`${r},${c}`]!==undefined && (
                <div
                  className="merge-source"
                  style={{
                    animationDelay: `${srcDelay[`${r},${c}`]}ms`,
                    ['--dx' as any]: srcVec?.[`${r},${c}`]?.dx ?? '0%'
                    , ['--dy' as any]: srcVec?.[`${r},${c}`]?.dy ?? '0%'
                  }}
                >
                  <Cell val={cellAt(cur, r, c) || val} />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* CSS-анимации (более плавные) */}
      <style>{`
        @keyframes tgtGlow{0%{box-shadow:0 0 0 rgba(255,180,120,0)}40%{box-shadow:0 0 18px rgba(255,180,120,.45)}100%{box-shadow:0 0 0 rgba(255,180,120,0)}}
        @keyframes srcFlow{0%{transform:translate(0,0) scale(1);opacity:1}60%{transform:translate(var(--dx),var(--dy)) scale(1.06);opacity:.9}100%{transform:translate(var(--dx),var(--dy)) scale(.7);opacity:0}}
        .merge-target{animation:tgtGlow 360ms cubic-bezier(.2,.8,.2,1) forwards}
        .merge-source{position:absolute; inset:0; display:flex; align-items:center; justify-content:center; animation:srcFlow 360ms cubic-bezier(.2,.8,.2,1) forwards; will-change: transform, opacity}
      `}</style>
    </div>
  )
}
