import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Board } from '../../../widgets/board/ui/Board'
import { Scoreboard } from '../../../widgets/scoreboard/ui/Scoreboard'
import { Btn } from '../../../shared/ui/Btn'
import { ToolbarIcon, ToolbarText, ToolbarTextAlways } from '../../../shared/ui/Icons'
import { Logo } from '../../../shared/ui/Logo'
import { cloneGrid, gravity, makeGrid } from '../../../entities/grid/model'
import { Shape, canMove, canPlaceInitial, placeAges, placeShape, spawnShape } from '../../../entities/shape/model'
import { loadState as ygLoadState, saveState as ygSaveState } from '../../../platform/yandex/sdk'

type MergeEvent = { r: number; c: number; sr: number; sc: number; val: number; kind: 'V' | 'H' };

export function GamePage() {
  const ROWS = 12;
  const COLS = 6;
  const TICK_MS = 300;

  const [grid, setGrid] = useState<number[][]>(makeGrid(ROWS, COLS));
  const [ages, setAges] = useState<number[][]>(makeGrid(ROWS, COLS));
  const [tgtDelay, setTgtDelay] = useState<Record<string, number>>({});
  const [srcDelay, setSrcDelay] = useState<Record<string, number>>({});
  const [srcVec, setSrcVec] = useState<Record<string, { dx: string; dy: string }>>({});
  const [cur, setCur] = useState<Shape | null>(spawnShape(COLS));
  const [running, setRunning] = useState(true);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(() => Number(localStorage.getItem('numtetris_best') || 0));

  const tickRef = useRef<number | undefined>(undefined);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const [availPx, setAvailPx] = useState<number | undefined>(undefined);
  const dropIdRef = useRef(1);
  const wasRunningRef = useRef(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!running) return;
      switch (e.key) {
        case 'ArrowLeft': e.preventDefault(); move(-1); break;
        case 'ArrowRight': e.preventDefault(); move(1); break;
        case 'ArrowDown': e.preventDefault(); hardStep(); break;
        case 'ArrowUp': e.preventDefault(); softDropTwo(); break;
      }
    };
    window.addEventListener('keydown', onKey, { passive: false } as any);
    return () => window.removeEventListener('keydown', onKey as any);
  }, [running, grid, cur]);

  useEffect(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = window.setInterval(() => { if (running) step(); }, TICK_MS);
    return () => { if (tickRef.current) clearInterval(tickRef.current); };
  }, [running, cur, grid, ages]);

  // Пауза при сворачивании/скрытии приложения
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        wasRunningRef.current = running;
        setRunning(false);
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [running]);

  // Загрузка рекорда из Яндекс Storage c фолбэком на localStorage
  useEffect(() => {
    (async () => {
      try {
        const cloud = await ygLoadState<number>('best');
        if (typeof cloud === 'number' && !Number.isNaN(cloud)) {
          setBest(cloud);
          localStorage.setItem('numtetris_best', String(cloud));
        } else {
          const local = Number(localStorage.getItem('numtetris_best') || 0);
          if (local) await ygSaveState('best', local);
        }
      } catch {}
    })();
  }, []);

  // Измеряем доступную высоту под поле: 100vh - высота хедера (заголовок + панель)
  useLayoutEffect(() => {
    const calc = () => {
      const headerH = headerRef.current?.offsetHeight ?? 0;
      const vh = window.innerHeight;
      setAvailPx(Math.max(0, vh - headerH));
    };
    calc();
    window.addEventListener('resize', calc);
    return () => window.removeEventListener('resize', calc);
  }, []);

  function step() {
    if (!cur) return;
    if (canMove(cur, grid, 1, 0)) {
      setCur({ ...cur, r: cur.r + 1 });
    } else {
      const placedGrid = placeShape(grid, cur);
      const placedAges = placeAges(ages, cur, dropIdRef.current++);
      setCur(null);
      runSequentialResolve(placedGrid, placedAges).then(({ grid: finalG }) => {
        const next = spawnShape(COLS);
        if (!canPlaceInitial(next, finalG)) {
          setRunning(false);
          setBest((b) => {
            const nb = Math.max(b, score);
            try { localStorage.setItem('numtetris_best', String(nb)); ygSaveState('best', nb); } catch {}
            return nb;
          });
          setCur(null);
          return;
        }
        setCur(next);
      });
    }
  }

  function hardStep() { if (!cur) return; if (canMove(cur, grid, 1, 0)) setCur({ ...cur, r: cur.r + 1 }); else step(); }

  function softDropTwo() {
    if (!cur) return;
    let moved = 0; let temp = { ...cur };
    for (let i = 0; i < 2; i++) { if (canMove(temp, grid, 1, 0)) { temp.r += 1; moved++; } else break; }
    if (moved > 0) setCur(temp); else step();
  }

  function move(dc: number) { if (cur && canMove(cur, grid, 0, dc)) setCur({ ...cur, c: cur.c + dc }); }

  function restart() {
    setGrid(makeGrid(ROWS, COLS)); setAges(makeGrid(ROWS, COLS)); setTgtDelay({}); setSrcDelay({});
    const next = spawnShape(COLS); setCur(next); setRunning(true); setScore(0); dropIdRef.current = 1;
  }

  // Touch
  function touchPos(t: Touch) {
    const el = boardRef.current; if (!el) return { x: 0, y: 0, w: 1, h: 1 };
    const r = el.getBoundingClientRect(); return { x: t.clientX - r.left, y: t.clientY - r.top, w: r.width, h: r.height };
  }
  function onTouchStart(e: any) {
    if (!running) return; const t: Touch = e.touches?.[0]; if (!t) return;
    const { x, y, w, h } = touchPos(t); if (y > h * 0.7) softDropTwo(); else if (x < w * 0.33) move(-1); else if (x > w * 0.67) move(1);
  }
  function onTouchEnd() {}

  // Sequential resolve helpers
  function sleep(ms: number) { return new Promise((res) => setTimeout(res, ms)); }

  async function runSequentialResolve(startG: number[][], startA: number[][]) {
    let g = cloneGrid(startG);
    let a = cloneGrid(startA);
    const MERGE_MS = 280; const PAD_MS = 60;

    const applyGravity = () => { gravity(g, a); setGrid(cloneGrid(g)); setAges(cloneGrid(a)); };
    const findVertical = (): MergeEvent | null => {
      for (let r = g.length - 2; r >= 0; r--) {
        for (let c = 0; c < g[0].length; c++) {
          if (g[r][c] !== 0 && g[r + 1][c] === g[r][c]) return { r: r + 1, c, sr: r, sc: c, val: g[r + 1][c] * 2, kind: 'V' };
        }
      }
      return null;
    };
    const findHorizontal = (): MergeEvent | null => {
      for (let r = 0; r < g.length; r++) {
        for (let c = 0; c < g[0].length - 1; c++) {
          const v1 = g[r][c]; const v2 = g[r][c + 1];
          if (v1 !== 0 && v1 === v2) {
            const age1 = a[r][c]; const age2 = a[r][c + 1];
            if (age2 >= age1) return { r, c: c + 1, sr: r, sc: c, val: v2 * 2, kind: 'H' };
            else return { r, c, sr: r, sc: c + 1, val: v1 * 2, kind: 'H' };
          }
        }
      }
      return null;
    };

    while (true) {
      applyGravity();
      let e = findVertical();
      if (e) {
        const ev = e as MergeEvent;
        const src: Record<string, number> = { [`${ev.sr},${ev.sc}`]: 0 };
        // направление: источник (sr,sc) -> цель (r,c) всегда вниз
        setSrcVec({ [`${ev.sr},${ev.sc}`]: { dx: '0%', dy: '100%' } });
        const age1 = a[ev.r][ev.c]; const age2 = a[ev.sr][ev.sc];
        g[ev.r][ev.c] = ev.val; a[ev.r][ev.c] = Math.max(age1, age2);
        g[ev.sr][ev.sc] = 0; a[ev.sr][ev.sc] = 0;
        gravity(g, a); setGrid(cloneGrid(g)); setAges(cloneGrid(a));
        setScore((s) => s + ev.val); setTgtDelay({ [`${ev.r},${ev.c}`]: 0 }); setSrcDelay(src);
        await sleep(MERGE_MS + PAD_MS); setTgtDelay({}); setSrcDelay({}); setSrcVec({});
        continue;
      }

      applyGravity();
      e = findHorizontal();
      if (e) {
        const ev = e as MergeEvent;
        const src: Record<string, number> = { [`${ev.sr},${ev.sc}`]: 0 };
        // направление влево/вправо
        const dx = ev.c > ev.sc ? '100%' : '-100%';
        setSrcVec({ [`${ev.sr},${ev.sc}`]: { dx, dy: '0%' } });
        const age1 = a[ev.r][ev.c]; const age2 = a[ev.sr][ev.sc];
        g[ev.r][ev.c] = ev.val; a[ev.r][ev.c] = Math.max(age1, age2);
        g[ev.sr][ev.sc] = 0; a[ev.sr][ev.sc] = 0;
        gravity(g, a); setGrid(cloneGrid(g)); setAges(cloneGrid(a));
        setScore((s) => s + ev.val); setTgtDelay({ [`${ev.r},${ev.c}`]: 0 }); setSrcDelay(src);
        await sleep(MERGE_MS + PAD_MS); setTgtDelay({}); setSrcDelay({}); setSrcVec({});
        continue;
      }

      break;
    }

    return { grid: g, ages: a };
  }

  return (
    <div style={{ height: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingBottom: 8 }}>
      <div ref={headerRef} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', gap: 8, paddingTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Logo size={60} />
          <h1 className="text-2xl font-bold text-white" style={{ margin: 0, color: '#ffffff' }}>Number Tetris+</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Btn onClick={restart}><ToolbarIcon kind="restart" /><ToolbarText>Перезапустить</ToolbarText></Btn>
          <Btn onClick={() => setRunning((r) => !r)}><ToolbarIcon kind={running ? 'pause' : 'play'} /><ToolbarText>{running ? 'Пауза' : 'Продолжить'}</ToolbarText></Btn>
          <Btn onClick={() => {}}><ToolbarIcon kind="score" /><ToolbarTextAlways>Счёт: {score}</ToolbarTextAlways></Btn>
          <Btn onClick={() => {}}><ToolbarIcon kind="crown" /><ToolbarTextAlways>Рекорд: {best}</ToolbarTextAlways></Btn>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', width: '100%', paddingBottom: 8 }}>
        <Board rows={ROWS} cols={COLS} grid={grid} cur={cur} tgtDelay={tgtDelay} srcDelay={srcDelay} srcVec={srcVec} boardRef={boardRef} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} availPx={typeof availPx === 'number' ? Math.max(0, availPx - 8) : undefined} />
      </div>
    </div>
  )
}
