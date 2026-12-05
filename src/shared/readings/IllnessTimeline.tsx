import { differenceInMinutes, parseISO } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { CRITICAL_WINDOW } from '../../config/clinical-rules'
import type { CheckIn } from '../api/types'
import { formatNumber } from '../lib/format'
import { useLanguage } from '../lib/language'
import { fromCelsius, useTemperatureUnit } from '../lib/units'

const SIZE = { width: 360, height: 228 }
const PLOT = { left: 40, right: 12, top: 44, bottom: 52 }
const SCALE = {
  F: { min: 97, max: 105, ticks: [98, 101, 104] },
  C: { min: 36, max: 40.5, ticks: [37, 38.5, 40] },
} as const

type IllnessTimelineProps = {
  feverStartDate: string
  illnessDay: number
  checkIns: readonly CheckIn[]
}

export function IllnessTimeline({ feverStartDate, illnessDay, checkIns }: IllnessTimelineProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  const unit = useTemperatureUnit()
  const scale = SCALE[unit]
  const dayCount = Math.max(10, illnessDay + 2)
  const plotWidth = SIZE.width - PLOT.left - PLOT.right
  const plotHeight = SIZE.height - PLOT.top - PLOT.bottom
  const columnWidth = plotWidth / dayCount
  const feverStart = parseISO(feverStartDate)

  const dayX = (day: number) => PLOT.left + (day - 1) * columnWidth
  const temperatureY = (value: number) => {
    const clamped = Math.min(scale.max, Math.max(scale.min, value))
    return PLOT.top + ((scale.max - clamped) / (scale.max - scale.min)) * plotHeight
  }

  const points = [...checkIns]
    .filter((checkIn) => checkIn.temperatureC !== null)
    .sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt))
    .map((checkIn) => ({
      id: checkIn.id,
      x: PLOT.left + (differenceInMinutes(parseISO(checkIn.recordedAt), feverStart) / (24 * 60)) * columnWidth,
      y: temperatureY(fromCelsius(checkIn.temperatureC ?? 0, unit)),
    }))
    .filter((point) => point.x >= PLOT.left && point.x <= SIZE.width - PLOT.right)

  const windowStart = dayX(CRITICAL_WINDOW.firstDay)
  const windowEnd = dayX(CRITICAL_WINDOW.lastDay + 1)
  const windowLabel = t('history.criticalWindow', {
    first: formatNumber(CRITICAL_WINDOW.firstDay, language),
    last: formatNumber(CRITICAL_WINDOW.lastDay, language),
  })
  const linePath = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ')

  return (
    <figure className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${SIZE.width} ${SIZE.height}`}
        className="h-auto w-full"
        role="img"
        aria-label={t('history.timelineLabel', {
          first: formatNumber(CRITICAL_WINDOW.firstDay, language),
          last: formatNumber(CRITICAL_WINDOW.lastDay, language),
          today: formatNumber(illnessDay, language),
        })}
      >
        <rect
          x={windowStart}
          y={PLOT.top - 8}
          width={windowEnd - windowStart}
          height={plotHeight + 16}
          className="fill-status-watch-soft"
          rx={8}
        />
        <text x={windowStart + 6} y={PLOT.top - 16} className="fill-status-watch text-[11px] font-semibold">
          {windowLabel}
        </text>

        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PLOT.left}
              x2={SIZE.width - PLOT.right}
              y1={temperatureY(tick)}
              y2={temperatureY(tick)}
              className="stroke-border"
              strokeDasharray="2 4"
            />
            <text
              x={PLOT.left - 6}
              y={temperatureY(tick) + 4}
              textAnchor="end"
              className="fill-text-muted text-[10px] tabular-nums"
            >
              {formatNumber(tick, language, 1)}°
            </text>
          </g>
        ))}

        {illnessDay <= dayCount ? (
          <rect
            x={dayX(illnessDay) + 1}
            y={PLOT.top - 8}
            width={columnWidth - 2}
            height={plotHeight + 16}
            rx={6}
            className="fill-none stroke-brand"
            strokeWidth={2}
          />
        ) : null}

        {linePath ? (
          <path
            d={linePath}
            pathLength={1}
            className="timeline-line fill-none stroke-brand"
            strokeWidth={2.5}
            strokeLinejoin="round"
          />
        ) : null}
        {points.map((point) => (
          <circle key={point.id} cx={point.x} cy={point.y} r={4} className="fill-surface-raised stroke-brand" strokeWidth={2.5} />
        ))}

        {Array.from({ length: dayCount }, (_, index) => index + 1).map((day) => (
          <text
            key={day}
            x={dayX(day) + columnWidth / 2}
            y={SIZE.height - PLOT.bottom + 22}
            textAnchor="middle"
            className={`text-[11px] tabular-nums ${day === illnessDay ? 'fill-brand font-semibold' : 'fill-text-muted'}`}
          >
            {formatNumber(day, language)}
          </text>
        ))}
        {illnessDay <= dayCount ? (
          <text
            x={dayX(illnessDay) + columnWidth / 2}
            y={SIZE.height - PLOT.bottom + 38}
            textAnchor="middle"
            className="fill-brand text-[11px] font-semibold"
          >
            {t('history.todayMarker')}
          </text>
        ) : null}
      </svg>
      <figcaption className="text-sm text-text-muted">
        {t('history.dayAxis', { unit: `°${unit}` })}
      </figcaption>
    </figure>
  )
}
