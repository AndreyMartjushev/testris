export type Shape = { r: number; c: number; blocks: [number, number][]; val: number };

export function spawnShape(C: number): Shape {
  const val = Math.random() < 0.9 ? 2 : 4;
  const type = Math.random();
  if (type < 0.33) return { r: 0, c: (Math.random() * C) | 0, blocks: [[0, 0]], val };
  else if (type < 0.66) return { r: 0, c: Math.max(0, ((Math.random() * (C - 1)) | 0)), blocks: [[0, 0], [0, 1]], val };
  else return { r: 0, c: Math.max(0, Math.min(C - 1, ((Math.random() * C) | 0))), blocks: [[0, 0], [1, 0], [2, 0]], val };
}

export function canPlaceInitial(shape: Shape, grid: number[][]) {
  for (const [br, bc] of shape.blocks) {
    const r = shape.r + br, c = shape.c + bc;
    if (r < 0 || r >= grid.length || c < 0 || c >= grid[0].length) return false;
    if (grid[r][c] !== 0) return false;
  }
  return true;
}

export function canMove(cur: Shape, grid: number[][], dr: number, dc: number) {
  for (const [br, bc] of cur.blocks) {
    const nr = cur.r + br + dr;
    const nc = cur.c + bc + dc;
    if (nr >= grid.length || nc < 0 || nc >= grid[0].length) return false;
    if (grid[nr][nc] !== 0) return false;
  }
  return true;
}

export function placeShape(grid: number[][], cur: Shape) {
  const g = grid.map((r) => r.slice());
  for (const [br, bc] of cur.blocks) g[cur.r + br][cur.c + bc] = cur.val;
  return g;
}

export function placeAges(ages: number[][], cur: Shape, stamp: number) {
  const a = ages.map((r) => r.slice());
  for (const [br, bc] of cur.blocks) a[cur.r + br][cur.c + bc] = stamp;
  return a;
}

