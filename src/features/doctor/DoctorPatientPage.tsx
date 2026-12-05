import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router'
import { useAddDoctorNote, useConfirmReferral, useDoctorPatient } from '../../shared/api/queries'
import type { DoctorPatientRecord } from '../../shared/api/types'
import { formatDateTime, formatNumber, formatTime, localiseDigits } from '../../shared/lib/format'
import { useLanguage } from '../../shared/lib/language'
import { getPatientOverview } from '../../shared/lib/overview'
import { CheckInTable } from '../../shared/readings/CheckInTable'
import { IllnessTimeline } from '../../shared/readings/IllnessTimeline'
import { Button } from '../../shared/ui/Button'
import { CheckCircleIcon, PhoneIcon } from '../../shared/ui/Icons'
import { ErrorState, Skeleton } from '../../shared/ui/LoadState'
import { StatusLabel } from '../../shared/ui/status'
import { useStatusReasons } from './statusReasons'

type SectionProps = {
  record: DoctorPatientRecord
}

function ReferralAction({ record }: SectionProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  const confirm = useConfirmReferral(record.patient.id)
  if (record.referral) {
    return (
      <p className="flex items-center gap-2 font-semibold">
        <CheckCircleIcon className="size-5 shrink-0 text-status-stable" />
        {t('doctor.referralConfirmedAt', { time: formatTime(new Date(record.referral.confirmedAt), language) })}
      </p>
    )
  }
  return (
    <div className="flex flex-col gap-2">
      <Button variant="urgent" disabled={confirm.isPending} onClick={() => confirm.mutate()}>
        {confirm.isPending ? t('doctor.confirming') : t('doctor.confirmReferral')}
      </Button>
      {confirm.isError ? <p role="alert">{t('doctor.actionError')}</p> : null}
    </div>
  )
}

function FamilyContact({ record }: SectionProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  if (record.caregiverPhone === null) return <p className="text-text-muted">{t('doctor.noPhone')}</p>
  return (
    <div className="flex flex-col gap-1">
      <a
        href={`tel:${record.caregiverPhone}`}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-control border border-border bg-surface-raised px-4 font-semibold hover:border-text"
      >
        <PhoneIcon className="size-5" />
        {t('doctor.callFamily')}
      </a>
      <p className="text-sm text-text-muted tabular-nums">
        {t('doctor.familyPhone', { phone: localiseDigits(record.caregiverPhone, language) })}
      </p>
    </div>
  )
}

function Notes({ record }: SectionProps) {
  const { t } = useTranslation()
  const language = useLanguage()
  const addNote = useAddDoctorNote(record.patient.id)
  const [text, setText] = useState('')
  const [showEmptyError, setShowEmptyError] = useState(false)

  return (
    <section className="flex flex-col gap-3">
      <h2 className="text-lg font-semibold">{t('doctor.notesTitle')}</h2>
      {record.notes.length === 0 ? (
        <p className="text-text-muted">{t('doctor.noNotes')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {record.notes.map((note) => (
            <li key={note.id} className="rounded-control border border-border bg-surface-raised p-3">
              <p>{note.text}</p>
              <p className="text-sm text-text-muted tabular-nums">
                {t('doctor.noteMeta', { doctor: note.doctorName, time: formatDateTime(new Date(note.writtenAt), language) })}
              </p>
            </li>
          ))}
        </ul>
      )}
      <form
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (text.trim() === '') {
            setShowEmptyError(true)
            return
          }
          setShowEmptyError(false)
          addNote.mutate(text, { onSuccess: () => setText('') })
        }}
      >
        <label htmlFor="doctor-note" className="font-semibold">
          {t('doctor.noteLabel')}
        </label>
        <textarea
          id="doctor-note"
          rows={3}
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-invalid={showEmptyError}
          aria-describedby="doctor-note-error"
          className="rounded-control border border-border bg-surface-raised px-3 py-2"
        />
        {showEmptyError ? (
          <p id="doctor-note-error" className="text-sm font-semibold">
            {t('doctor.noteError')}
          </p>
        ) : null}
        {addNote.isError ? <p role="alert">{t('doctor.actionError')}</p> : null}
        <Button type="submit" variant="secondary" disabled={addNote.isPending}>
          {addNote.isPending ? t('doctor.sending') : t('doctor.sendNote')}
        </Button>
      </form>
    </section>
  )
}

export default function DoctorPatientPage() {
  const { t } = useTranslation()
  const language = useLanguage()
  const { patientId = '' } = useParams()
  const patientQuery = useDoctorPatient(patientId)
  const reasonsFor = useStatusReasons()

  if (patientQuery.isPending) return <Skeleton lines={6} />
  if (patientQuery.isError) {
    return <ErrorState message={t('doctor.patientLoadError')} onRetry={() => void patientQuery.refetch()} />
  }

  const backLink = (
    <Link to="/doctor" className="inline-flex min-h-11 items-center font-semibold text-brand underline">
      {t('doctor.backToList')}
    </Link>
  )

  const record = patientQuery.data
  if (record === null) {
    return (
      <div className="flex flex-col gap-3">
        <p>{t('doctor.notFound')}</p>
        {backLink}
      </div>
    )
  }

  const overview = getPatientOverview(record.patient, record.checkIns, new Date())
  const conditions = record.patient.knownConditions.map((condition) => t(`patient.conditions.${condition}`))

  return (
    <div className="flex flex-col gap-5">
      {backLink}
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">{record.patient.name}</h1>
        <p className="text-text-muted">
          {t(`patient.age.${record.patient.ageGroup}`)}, {t('doctor.area')}: {record.area ?? t('doctor.unknown')}
        </p>
        <p className="text-text-muted">
          {t('summary.conditions')}: {conditions.length > 0 ? conditions.join(', ') : t('common.none')}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:items-start">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">
              {t('history.timelineTitle')}, {t('doctor.day', { day: formatNumber(overview.illnessDay, language) })}
            </h2>
            <IllnessTimeline
              feverStartDate={record.patient.feverStartDate}
              illnessDay={overview.illnessDay}
              checkIns={record.checkIns}
            />
          </section>
          <section className="flex flex-col gap-2">
            <h2 className="text-lg font-semibold">{t('summary.readingsTitle')}</h2>
            <CheckInTable checkIns={record.checkIns} />
          </section>
        </div>

        <aside className="flex flex-col gap-6">
          <section className="flex flex-col gap-3 rounded-panel border border-border bg-surface-raised p-4">
            <StatusLabel status={overview.assessment.status} />
            <h2 className="font-semibold">{t('doctor.whyTitle')}</h2>
            <ul className="list-disc ps-5">
              {reasonsFor(overview.assessment).map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
            {overview.assessment.status === 'urgent' ? <ReferralAction record={record} /> : null}
            <FamilyContact record={record} />
          </section>
          <Notes record={record} />
        </aside>
      </div>
    </div>
  )
}
