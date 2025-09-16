import React from 'react'
import { Stat } from '../../../shared/ui/Stat'

export function Scoreboard({ score, best }: { score: number; best: number }) {
  return (
    <div style={{ display: 'flex', gap: 16, color: '#fff' }}>
      <Stat label="СЧЁТ" value={score} />
      <Stat label="РЕКОРД" value={best} />
    </div>
  )
}
