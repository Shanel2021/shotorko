import { useTranslation } from 'react-i18next'
import type { CheckIn } from '../api/types'
import { formatDateTime, formatNumber } from '../lib/format'
import { useLanguage } from '../lib/language'
import { formatTemperature, useTemperatureUnit } from '../lib/units'

const COLUMNS = ['time', 'temperature', 'warningSigns', 'fluids', 'urine', 'platelet', 'hematocrit'] as const

type CheckInTableProps = {
  checkIns: readonly CheckIn[]
}

export function CheckInTable({ checkIns }: CheckInTableProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  const unit = useTemperatureUnit()
  const notRecorded = t('common.notRecorded')
  const oldestFirst = [...checkIns].sort((a, b) => Date.parse(a.recordedAt) - Date.parse(b.recordedAt))

  return (
    <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised print:overflow-visible">
      <table className="w-full min-w-[640px] text-left text-sm tabular-nums print:min-w-0">
        <thead className="bg-brand-soft">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="px-3 py-2 font-semibold">
                {t(`summary.columns.${column}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {oldestFirst.map((checkIn) => (
            <tr key={checkIn.id} className="border-t border-border align-top">
              <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(new Date(checkIn.recordedAt), language)}</td>
              <td className="px-3 py-2 whitespace-nowrap">
                {checkIn.temperatureC === null ? notRecorded : formatTemperature(checkIn.temperatureC, unit, language)}
              </td>
              <td className={`px-3 py-2 ${checkIn.warningSigns.length > 0 ? 'font-semibold' : ''}`}>
                {checkIn.warningSigns.length > 0
                  ? checkIn.warningSigns.map((sign) => t(`signs.${sign}.label`)).join(', ')
                  : t('common.none')}
              </td>
              <td className="px-3 py-2">
                {checkIn.fluidIntakeGlasses === null ? notRecorded : formatNumber(checkIn.fluidIntakeGlasses, language)}
              </td>
              <td className={`px-3 py-2 ${checkIn.urineOutput !== null && checkIn.urineOutput !== 'normal' ? 'font-semibold' : ''}`}>
                {checkIn.urineOutput === null ? notRecorded : t(`checkIn.urine.${checkIn.urineOutput}`)}
              </td>
              <td className="px-3 py-2">
                {checkIn.plateletPerMicrolitre === null ? '–' : formatNumber(checkIn.plateletPerMicrolitre, language)}
              </td>
              <td className="px-3 py-2">
                {checkIn.hematocritPercent === null ? '–' : formatNumber(checkIn.hematocritPercent, language, 1)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
