/** A stable link target for one FAQ answer, e.g. ent-how-do-i-know-if-it-s-sinusitis. */
export const faqId = (dept: string, question: string) =>
  `${dept}-${question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)}`
