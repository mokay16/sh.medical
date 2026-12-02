/** Office hours for every SH Medical office: Monday to Friday, 8am to 5pm Pacific. */
export const HOURS = { tz: 'America/Los_Angeles', days: [1, 2, 3, 4, 5], open: 8, close: 17 }

const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** The current day (0 = Sunday) and minutes past midnight in Pacific time. */
function pacificNow(now: Date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: HOURS.tz, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(now)
  const get = (t: string) => parts.find((p) => p.type === t)?.value || '0'
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

const ampm = (h: number) => (h === 12 ? '12pm' : h > 12 ? `${h - 12}pm` : `${h}am`)

/** Whether offices are open right now, with a short line saying until when or when they next open. */
export function officeStatus(now = new Date()): { open: boolean; text: string } {
  const { day, minutes } = pacificNow(now)
  const isWorkday = (d: number) => HOURS.days.includes(d)
  if (isWorkday(day) && minutes >= HOURS.open * 60 && minutes < HOURS.close * 60) {
    return { open: true, text: `Open now · until ${ampm(HOURS.close)}` }
  }
  if (isWorkday(day) && minutes < HOURS.open * 60) return { open: false, text: `Closed · opens ${ampm(HOURS.open)} today` }
  let next = (day + 1) % 7
  while (!isWorkday(next)) next = (next + 1) % 7
  const when = next === (day + 1) % 7 ? 'tomorrow' : DAY[next]
  return { open: false, text: `Closed · opens ${ampm(HOURS.open)} ${when}` }
}

/** Minutes the Pacific time zone is behind UTC on a given date (420 in summer, 480 in winter). */
export function pacificOffsetMinutes(date: Date) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: HOURS.tz, year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(date)
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value)
  const asUtc = Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'))
  return Math.round((date.getTime() - asUtc) / 60000)
}
