// Small SVG charts for the admin analytics page (no chart library).
// Specs: 2px lines, hairline grid, one y-axis, crosshair tooltip, values also in a table view.
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { formatNumber, shortDate } from '../utils/format'

function useWidth() {
  const ref = useRef(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return [ref, width]
}

// 0..max split into 4 clean steps (1, 2, 5 x 10^n), whole numbers only
function niceTicks(max) {
  const raw = Math.max(max, 4) / 4
  const pow = 10 ** Math.floor(Math.log10(raw))
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw))
  return [0, 1, 2, 3, 4].map((i) => i * step)
}


const M = { top: 12, right: 34, bottom: 26, left: 38 }

// series: [{ key, label, color }]. One series gets a light area wash and no legend.
export function LineChart({ data, series, height = 220, label }) {
  const [ref, width] = useWidth()
  const [active, setActive] = useState(null)
  const n = data.length
  const single = series.length === 1

  const plotW = Math.max(width - M.left - M.right, 10)
  const plotH = height - M.top - M.bottom
  const ticks = niceTicks(Math.max(0, ...data.flatMap((d) => series.map((s) => d[s.key]))))
  const max = ticks[ticks.length - 1]
  const x = (i) => M.left + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2)
  const y = (v) => M.top + plotH - (v / max) * plotH
  const baseline = M.top + plotH

  const labelEvery = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 70))))
  const xLabels = data.map((d, i) => i).filter((i) => i % labelEvery === 0)

  // Value labels at the line ends, skipped where they would collide
  const endLabels = []
  for (const s of [...series].sort((a, b) => y(data[n - 1][a.key]) - y(data[n - 1][b.key]))) {
    const ly = y(data[n - 1][s.key])
    if (endLabels.every((l) => Math.abs(l.y - ly) >= 14)) endLabels.push({ key: s.key, y: ly, value: data[n - 1][s.key] })
  }

  function pointerMove(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const i = Math.round(((px - M.left) / plotW) * (n - 1))
    setActive(Math.min(Math.max(i, 0), n - 1))
  }

  function keyDown(e) {
    if (e.key === 'ArrowLeft') setActive((i) => Math.max((i ?? n - 1) - 1, 0))
    else if (e.key === 'ArrowRight') setActive((i) => Math.min((i ?? n - 1) + 1, n - 1))
    else return
    e.preventDefault()
  }

  const tipTop = active !== null ? Math.min(...series.map((s) => y(data[active][s.key]))) : 0
  // Near the edges the tooltip opens towards the inside, so it never sticks out of the card
  const tipShift = active === null ? '-50%' : x(active) > width * 0.8 ? 'calc(-100% + 12px)' : x(active) < width * 0.2 ? '-12px' : '-50%'

  return (
    <div className="viz">
      {!single && (
        <div className="chart-legend mb-3">
          {series.map((s) => (
            <span key={s.key}>
              <span className="chart-key" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      )}
      <div ref={ref} style={{ position: 'relative' }}>
        {width > 0 && n > 0 && (
          <svg
            className="chart"
            width={width}
            height={height}
            role="img"
            aria-label={`${label}. Use the left and right arrow keys to read each day.`}
            tabIndex={0}
            onPointerMove={pointerMove}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(n - 1)}
            onBlur={() => setActive(null)}
            onKeyDown={keyDown}
            style={{ touchAction: 'pan-y' }}
          >
            {ticks.map((t) => (
              <g key={t}>
                <line className={t === 0 ? 'baseline' : 'gridline'} x1={M.left} x2={M.left + plotW} y1={y(t)} y2={y(t)} />
                <text x={M.left - 8} y={y(t) + 4} textAnchor="end">
                  {formatNumber(t)}
                </text>
              </g>
            ))}
            {xLabels.map((i) => (
              <text key={i} x={x(i)} y={height - 6} textAnchor={i === 0 ? 'start' : 'middle'}>
                {shortDate(data[i].date)}
              </text>
            ))}

            {single && (
              <path
                d={`M${x(0)},${baseline} ${data.map((d, i) => `L${x(i)},${y(d[series[0].key])}`).join(' ')} L${x(n - 1)},${baseline} Z`}
                fill={series[0].color}
                opacity={0.1}
              />
            )}
            {series.map((s) => (
              <path
                key={s.key}
                d={data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d[s.key])}`).join(' ')}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {endLabels.map((l) => (
              <text key={l.key} x={x(n - 1) + 8} y={l.y + 4} style={{ fill: 'var(--text-2)' }}>
                {formatNumber(l.value)}
              </text>
            ))}

            {active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y1={M.top} y2={baseline} stroke="var(--muted)" strokeWidth={1} />
                {series.map((s) => (
                  <circle
                    key={s.key}
                    cx={x(active)}
                    cy={y(data[active][s.key])}
                    r={4}
                    fill={s.color}
                    stroke="var(--surface)"
                    strokeWidth={2}
                  />
                ))}
              </g>
            )}
          </svg>
        )}

        {active !== null && (
          <div
            className="chart-tooltip"
            style={{ left: x(active), top: tipTop, transform: `translate(${tipShift}, calc(-100% - 10px))` }}
            role="status"
          >
            <div className="xs muted" style={{ marginBottom: 4 }}>
              {shortDate(data[active].date)}
            </div>
            {series.map((s) => (
              <div key={s.key} className="row">
                <span className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                  <span className="chart-key" style={{ background: s.color }} />
                  <span className="muted">{s.label}</span>
                </span>
                <strong>{formatNumber(data[active][s.key])}</strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Ranked horizontal bars, largest first, one hue. items: [{ key, label, value, detail, to }]
export function RankedBars({ items, color = 'var(--series-1)', unit = '' }) {
  const max = Math.max(1, ...items.map((i) => i.value))
  return (
    <div className="viz">
      {items.map((item) => (
        <div key={item.key} className="hbar-row" title={`${item.label}: ${formatNumber(item.value)}${unit}${item.detail ? ` (${item.detail})` : ''}`}>
          <div style={{ minWidth: 0 }}>
            {item.to ? (
              <Link to={item.to} className="small bold" style={{ color: 'var(--text)' }}>
                {item.label}
              </Link>
            ) : (
              <span className="small bold">{item.label}</span>
            )}
            {item.detail && <span className="xs muted"> · {item.detail}</span>}
          </div>
          <span className="small bold" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {formatNumber(item.value)}
            {unit}
          </span>
          <div className="hbar-track" style={{ background: 'none' }}>
            <div className="hbar-fill" style={{ width: `${(item.value / max) * 100}%`, background: color, borderRadius: '0 4px 4px 0' }} />
          </div>
        </div>
      ))}
    </div>
  )
}
