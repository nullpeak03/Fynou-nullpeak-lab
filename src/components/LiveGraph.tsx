"use client";

import type { GraphModel } from "@/lib/graphs";

const W = 520;
const H = 230;
const PAD = { l: 48, r: 16, t: 16, b: 40 };

function niceTicks(min: number, max: number, count = 4): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max) || min === max) return [min];
  const step0 = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(step0));
  const norm = step0 / mag;
  // Standard 1/2/5/10 nice-number rounding.
  const nice = norm < 1.5 ? 1 : norm < 3 ? 2 : norm < 7 ? 5 : 10;
  const step = nice * mag;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let t = start; t <= max + step * 0.001; t += step) ticks.push(Number(t.toFixed(6)));
  return ticks;
}

const fmt = (n: number) => {
  if (Math.abs(n) >= 1000) return n.toFixed(0);
  if (Math.abs(n) >= 10) return n.toFixed(1);
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2);
};

export default function LiveGraph({ graph }: { graph: GraphModel }) {
  const innerW = W - PAD.l - PAD.r;
  const innerH = H - PAD.t - PAD.b;

  const xs = graph.points.map((p) => p.x);
  const ys = graph.points.map((p) => p.y);
  const xMin = graph.xDomain?.[0] ?? Math.min(...xs);
  const xMax = graph.xDomain?.[1] ?? Math.max(...xs);
  const yMin = graph.yDomain?.[0] ?? Math.min(0, ...ys, graph.marker.y);
  const yMax = graph.yDomain?.[1] ?? Math.max(...ys, graph.marker.y);
  const yPad = (yMax - yMin) * 0.08 || 1;
  const yLo = graph.yDomain ? yMin : yMin - yPad;
  const yHi = graph.yDomain ? yMax : yMax + yPad;

  const sx = (x: number) => PAD.l + ((x - xMin) / (xMax - xMin || 1)) * innerW;
  const sy = (y: number) => PAD.t + innerH - ((y - yLo) / (yHi - yLo || 1)) * innerH;

  const linePath = graph.points
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${sx(xMax).toFixed(1)},${sy(yLo).toFixed(1)} L${sx(xMin).toFixed(1)},${sy(yLo).toFixed(1)} Z`;

  const xTicks = niceTicks(xMin, xMax, 5);
  const yTicks = niceTicks(yLo, yHi, 4);
  const xStep = xTicks.length > 1 ? xTicks[1] - xTicks[0] : 1;
  const xDecimals = xStep > 0 && xStep < 1 ? 1 : 0;
  const zeroY = yLo < 0 && yHi > 0 ? sy(0) : null;

  return (
    <div className="graph-card">
      <div className="graph-head">
        <h3>{graph.title}</h3>
        <span>live relationship</span>
      </div>
      <svg
        className="graph-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`${graph.yLabel} versus ${graph.xLabel} graph with current value marked`}
      >
        {yTicks.map((t) => (
          <g key={`y-${t}`}>
            <line className="graph-grid" x1={PAD.l} x2={W - PAD.r} y1={sy(t)} y2={sy(t)} />
            <text className="graph-label" x={PAD.l - 7} y={sy(t) + 3} textAnchor="end">
              {fmt(t)}
            </text>
          </g>
        ))}
        {xTicks.map((t) => (
          <g key={`x-${t}`}>
            <line className="graph-grid" x1={sx(t)} x2={sx(t)} y1={PAD.t} y2={PAD.t + innerH} />
            <text className="graph-label" x={sx(t)} y={H - PAD.b + 16} textAnchor="middle">
              {t.toFixed(xDecimals)}
            </text>
          </g>
        ))}
        {zeroY !== null ? <line className="graph-axis" x1={PAD.l} x2={W - PAD.r} y1={zeroY} y2={zeroY} /> : null}
        <line className="graph-axis" x1={PAD.l} x2={PAD.l} y1={PAD.t} y2={PAD.t + innerH} />
        <line className="graph-axis" x1={PAD.l} x2={W - PAD.r} y1={PAD.t + innerH} y2={PAD.t + innerH} />
        <path d={areaPath} fill="rgba(13,145,184,0.08)" />
        <path className="graph-line" d={linePath} />
        <line
          className="graph-current"
          x1={sx(graph.marker.x)}
          x2={sx(graph.marker.x)}
          y1={PAD.t}
          y2={PAD.t + innerH}
        />
        <circle className="graph-marker" cx={sx(graph.marker.x)} cy={sy(graph.marker.y)} r={5.5} />
        <text className="graph-axis-label" x={W / 2} y={H - 4} textAnchor="middle">
          {graph.xLabel}
        </text>
        <text
          className="graph-axis-label"
          x={13}
          y={H / 2}
          textAnchor="middle"
          transform={`rotate(-90 13 ${H / 2})`}
        >
          {graph.yLabel}
        </text>
      </svg>
    </div>
  );
}
