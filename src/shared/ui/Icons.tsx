import React from 'react'

type IconProps = { size?: number; color?: string }

export function RestartIcon({ size = 16, color = '#fff' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 12a9 9 0 1 1-3.2-6.9" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M21 3v7h-7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export function PauseIcon({ size = 16, color = '#fff' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="4" width="4" height="16" rx="1" fill={color}/>
      <rect x="14" y="4" width="4" height="16" rx="1" fill={color}/>
    </svg>
  )
}

export function PlayIcon({ size = 16, color = '#fff' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M6 4l12 8-12 8V4z" fill={color}/>
    </svg>
  )
}

export function ScoreIcon({ size = 16, color = '#fff' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 19h16M8 17V7m4 10V5m4 12v-6" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

export function TrophyIcon({ size = 16, color = '#fff' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Чаша кубка */}
      <path d="M8 4h8v2a4 4 0 0 0 4 4v1a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6V10a4 4 0 0 0 4-4V4z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {/* Ручки */}
      <path d="M4 8a4 4 0 0 0 4 4" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      <path d="M20 8a4 4 0 0 1-4 4" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      {/* Ножка */}
      <path d="M12 17v3" stroke={color} strokeWidth="2" strokeLinecap="round"/>
      {/* Подставка */}
      <rect x="8" y="20" width="8" height="2" rx="1" fill={color}/>
    </svg>
  )
}

export function CrownIcon({ size = 16, color = '#fff' }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Корона с тремя зубцами */}
      <path d="M3 9l4 3 5-6 5 6 4-3v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M7 19h10" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

export function ToolbarIcon({ kind, size = 16, color = '#fff' }: { kind: 'restart' | 'pause' | 'play' | 'score' | 'trophy' | 'crown'; size?: number; color?: string }) {
  switch (kind) {
    case 'restart': return <RestartIcon size={size} color={color} />
    case 'pause': return <PauseIcon size={size} color={color} />
    case 'play': return <PlayIcon size={size} color={color} />
    case 'score': return <ScoreIcon size={size} color={color} />
    case 'trophy': return <TrophyIcon size={size} color={color} />
    case 'crown': return <CrownIcon size={size} color={color} />
  }
}

export function ToolbarText({ children }: { children: React.ReactNode }) {
  return (
    <span className="toolbar-text">
      {children}
      <style>{`
        @media (max-width: 640px) {
          .toolbar-text { display: none; }
        }
      `}</style>
    </span>
  )
}

export function ToolbarTextAlways({ children }: { children: React.ReactNode }) {
  return (
    <span className="toolbar-text-always">
      {children}
    </span>
  )
}
