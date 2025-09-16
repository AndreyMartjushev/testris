import React from 'react'

function colorFor(v: number) {
  // Тёплая пастельная палитра
  const map: Record<number, { bg: string; fg: string }> = {
    0: { bg: "#f2efe9", fg: "#8c7b75" },      // теплый почти-беж
    2: { bg: "#ffe5d4", fg: "#6b4e3d" },       // персиковый
    4: { bg: "#ffd9c7", fg: "#6b4e3d" },       // светло-коралловый
    8: { bg: "#ffc9de", fg: "#5c3e49" },       // розовый
    16: { bg: "#ffe8a3", fg: "#5a4c2e" },      // мягкий янтарь
    32: { bg: "#f7e7a9", fg: "#5a4c2e" },      // кремово-жёлтый
    64: { bg: "#e6f0c2", fg: "#3e4a2f" },      // пастельный лайм-сейдж
    128: { bg: "#cfe8d6", fg: "#2f3f36" },     // мягкая мята
    256: { bg: "#cfe1ff", fg: "#2e3a54" },     // нежно-голубой
    512: { bg: "#d9d3ff", fg: "#2e2e54" },     // лавандовый
    1024: { bg: "#ffd0e1", fg: "#5a2f3d" },    // теплый пион
    2048: { bg: "#ffc7a6", fg: "#5a3a2f" },    // мягкий апельсин
  };
  return map[v] || { bg: "#ffe5ef", fg: "#4b3a3f" };
}

export function Cell({ val }: { val: number }) {
  const color = colorFor(val);
  return (
    <div
      style={{
        background: color.bg,
        color: color.fg,
        width: '100%',
        aspectRatio: '1 / 1',
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 6,
        fontWeight: 700,
        fontSize: 14,
        userSelect: 'none'
      }}
    >
      {val || ""}
    </div>
  );
}
