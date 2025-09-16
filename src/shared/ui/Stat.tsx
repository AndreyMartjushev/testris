import React from 'react'

export function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div style={{ padding: '4px 12px', background: 'rgba(255,255,255,0.1)', borderRadius: 10, textAlign: 'center', color: '#fff' }}>
      <div style={{ fontSize: 12, opacity: 0.8 }}>{label}</div>
      <div style={{ fontWeight: 700 }}>{value}</div>
    </div>
  );
}

