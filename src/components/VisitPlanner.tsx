'use client'

import { useMemo, useState } from 'react'
import { HOURS, pacificOffsetMinutes } from '@/lib/hours'

export type PlannerOffice = { slug: string; name: string; street: string; city: string; phone: string | null }

const pad = (n: number) => String(n).padStart(2, '0')
const TIMES: string[] = []
for (let h = HOURS.open; h < HOURS.close; h++) for (const m of [0, 15, 30, 45]) TIMES.push(`${pad(h)}:${pad(m)}`)
const label = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`
}
const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** The visit as a UTC start and end (an hour long), from a Pacific date and time. */
function visitTimes(date: string, time: string) {
  const [y, mo, d] = date.split('-').map(Number)
  const [h, mi] = time.split(':').map(Number)
  const guess = new Date(Date.UTC(y, mo - 1, d, h, mi))
  const start = new Date(guess.getTime() + pacificOffsetMinutes(guess) * 60000)
  return { start, end: new Date(start.getTime() + 60 * 60000) }
}
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')

/**
 * Plan a visit you've already booked: pick the office, day and time, then add it to your calendar
 * (with the address, phone and what to bring), open directions, or print a checklist.
 */
export function VisitPlanner({ offices, bring, mainPhone }: { offices: PlannerOffice[]; bring: string[]; mainPhone: string }) {
  const [office, setOffice] = useState(offices[0]?.slug || '')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('09:00')
  const o = offices.find((x) => x.slug === office) || offices[0]
  const ready = Boolean(o && date)
  const address = o ? `${o.street}, ${o.city}` : ''
  const phone = o?.phone || mainPhone
  const details = `SH Medical, ${o?.name || ''}\n${address}\nPhone ${phone}\n\nWhat to bring:\n${bring.map((b) => `- ${b}`).join('\n')}\n\nPlease arrive a few minutes early. To cancel, let us know at least 24 hours ahead.`

  const weekend = useMemo(() => {
    if (!date) return false
    const [y, m, d] = date.split('-').map(Number)
    const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay()
    return !HOURS.days.includes(day)
  }, [date])

  const downloadIcs = () => {
    if (!ready) return
    const { start, end } = visitTimes(date, time)
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//SH Medical//Visit planner//EN',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${stamp(start)}-${o.slug}@sh-medical`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:${esc(`SH Medical appointment · ${o.name}`)}`,
      `LOCATION:${esc(address)}`,
      `DESCRIPTION:${esc(details)}`,
      'BEGIN:VALARM',
      'TRIGGER:-P1D',
      'ACTION:DISPLAY',
      'DESCRIPTION:SH Medical appointment tomorrow',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
    a.download = `sh-medical-appointment-${date}.ics`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }

  const google = ready
    ? (() => {
        const { start, end } = visitTimes(date, time)
        const p = new URLSearchParams({ action: 'TEMPLATE', text: `SH Medical appointment · ${o.name}`, dates: `${stamp(start)}/${stamp(end)}`, location: address, details })
        return `https://calendar.google.com/calendar/render?${p}`
      })()
    : undefined
  const directions = o ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}` : undefined

  return (
    <div className="planner">
      <div className="planner-form">
        <label className="planner-field">
          <span>Office</span>
          <select value={office} onChange={(e) => setOffice(e.target.value)}>
            {offices.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        <label className="planner-field">
          <span>Date</span>
          <input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="planner-field">
          <span>Time</span>
          <select value={time} onChange={(e) => setTime(e.target.value)}>
            {TIMES.map((t) => (
              <option key={t} value={t}>
                {label(t)}
              </option>
            ))}
          </select>
        </label>
      </div>
      {weekend ? (
        <p className="planner-note" role="note">
          Our offices are open Monday to Friday. Please check the date of your appointment.
        </p>
      ) : null}
      <div className="planner-summary" aria-live="polite">
        <p className="serif" style={{ fontSize: 22, margin: 0 }}>
          {o?.name}
        </p>
        <p className="muted" style={{ margin: '4px 0 0' }}>
          {address} · {phone}
        </p>
      </div>
      <div className="btn-row">
        <button type="button" className="btn btn--teal" onClick={downloadIcs} disabled={!ready}>
          Add to calendar
        </button>
        <a className={`btn btn--outline${ready ? '' : ' is-disabled'}`} href={google} target="_blank" rel="noopener noreferrer" aria-disabled={!ready}>
          Google Calendar
        </a>
        <a className="btn btn--outline" href={directions} target="_blank" rel="noopener noreferrer">
          Directions
        </a>
        <button type="button" className="btn btn--outline" onClick={() => window.print()}>
          Print checklist
        </button>
      </div>
      {!ready ? <p className="muted" style={{ margin: 0, fontSize: 14 }}>Choose the date of your appointment to add it to your calendar.</p> : null}
    </div>
  )
}
