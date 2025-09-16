export type Grid = number[][];

export function makeGrid<T>(R: number, C: number, fill: T = 0 as any): T[][] {
  return Array.from({ length: R }, () => Array(C).fill(fill));
}

export function cloneGrid(g: number[][]) { return g.map(r => r.slice()); }

export function gravity(g: number[][], a: number[][]) {
  let fell = true;
  while (fell) {
    fell = false;
    for (let r = g.length - 2; r >= 0; r--) {
      for (let c = 0; c < g[0].length; c++) {
        if (g[r][c] !== 0 && g[r + 1][c] === 0) {
          g[r + 1][c] = g[r][c]; a[r + 1][c] = a[r][c];
          g[r][c] = 0; a[r][c] = 0; fell = true;
        }
      }
    }
  }
}

export function cellAt(cur: { r: number; c: number; blocks: [number, number][]; val: number } | null, r: number, c: number) {
  if (!cur) return 0;
  for (const [dr, dc] of cur.blocks) if (cur.r + dr === r && cur.c + dc === c) return cur.val;
  return 0;
}

