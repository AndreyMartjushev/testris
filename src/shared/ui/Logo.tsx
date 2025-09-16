import React from 'react'

export function Logo({ size = 28 }: { size?: number }) {
  // Простая иконка: два пастельных блока с цифрами и небольшой плюс
  const s = size
  return (
    <svg width={s} height={s} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-label="Number Tetris+ logo">
      {/* Блок 2 */}
      <rect x="6" y="22" width="22" height="22" rx="5" fill="#ffe5d4"/>
      <text x="17" y="37" textAnchor="middle" fontFamily="system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Helvetica Neue', sans-serif" fontSize="14" fontWeight="700" fill="#6b4e3d">2</text>

      {/* Блок 4 */}
      <rect x="30" y="22" width="22" height="22" rx="5" fill="#cfe1ff"/>
      <text x="41" y="37" textAnchor="middle" fontFamily="system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Helvetica Neue', sans-serif" fontSize="14" fontWeight="700" fill="#2e3a54">4</text>

      {/* Плюс */}
      <circle cx="52" cy="12" r="7" fill="#ffd9c7"/>
      <path d="M52 8v8M48 12h8" stroke="#6b4e3d" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

