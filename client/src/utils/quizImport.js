// Import quiz questions from a CSV or Excel (.xlsx) file.
// Columns (first row = headers): question, option_a ... option_f, correct, explanation
// "correct" can be a letter (A-F), a number (1-6) or the exact text of the right option.

const LETTERS = 'abcdef'

// Minimal CSV parser: quoted fields, "" escapes, commas and new lines inside quotes, CRLF, BOM
export function parseCsv(text) {
  const rows = []
  let row = []
  let field = ''
  let quoted = false
  const input = text.replace(/^\uFEFF/, '')

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quoted) {
      if (ch === '"' && input[i + 1] === '"') {
        field += '"'
        i++
      } else if (ch === '"') {
        quoted = false
      } else {
        field += ch
      }
    } else if (ch === '"') {
      quoted = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && input[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += ch
    }
  }
  if (field !== '' || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows.filter((r) => r.some((cell) => String(cell).trim() !== ''))
}

const normalize = (header) => String(header ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')

function columnIndexes(headerRow) {
  const names = headerRow.map(normalize)
  const find = (...aliases) => names.findIndex((n) => aliases.includes(n))
  const options = [...LETTERS].map((letter, i) => find(`option${letter}`, `option${i + 1}`, letter, `opt${letter}`))
  return {
    question: find('question', 'questiontext', 'q'),
    options,
    correct: find('correct', 'answer', 'correctanswer', 'correctoption', 'key'),
    explanation: find('explanation', 'explain', 'reason', 'solution'),
  }
}

// rows (array of arrays, first row = headers) -> { questions, errors }
export function rowsToQuestions(rows) {
  if (rows.length < 2) return { questions: [], errors: ['The file has no question rows'] }
  const cols = columnIndexes(rows[0])
  if (cols.question < 0) return { questions: [], errors: ['Missing a "question" column'] }
  if (cols.options.filter((i) => i >= 0).length < 2) {
    return { questions: [], errors: ['Need at least two option columns (option_a, option_b, ...)'] }
  }
  if (cols.correct < 0) return { questions: [], errors: ['Missing a "correct" column'] }

  const cell = (row, i) => (i >= 0 && row[i] != null ? String(row[i]).trim() : '')
  const questions = []
  const errors = []

  rows.slice(1).forEach((row, index) => {
    const line = index + 2
    const question = cell(row, cols.question)
    const options = cols.options.map((i) => cell(row, i)).filter(Boolean)
    const correctRaw = cell(row, cols.correct)

    if (!question) return errors.push(`Row ${line}: question is empty`)
    if (options.length < 2) return errors.push(`Row ${line}: needs at least 2 options`)

    const lower = correctRaw.toLowerCase()
    let correctAnswer
    if (/^[a-f]$/.test(lower)) correctAnswer = LETTERS.indexOf(lower)
    else if (/^[1-6]$/.test(lower)) correctAnswer = Number(lower) - 1
    else correctAnswer = options.findIndex((o) => o.toLowerCase() === lower)

    if (correctAnswer < 0 || correctAnswer >= options.length) {
      return errors.push(`Row ${line}: "correct" must be A-${LETTERS[options.length - 1].toUpperCase()} or the option text`)
    }
    questions.push({ question, options, correctAnswer, explanation: cell(row, cols.explanation) })
  })

  return { questions, errors }
}

// Reads a .csv or .xlsx File into rows
export async function readQuizFile(file) {
  const name = file.name.toLowerCase()
  if (name.endsWith('.xlsx')) {
    const { readSheet } = await import('read-excel-file/browser') // loaded only when needed
    return readSheet(file)
  }
  if (name.endsWith('.csv') || name.endsWith('.txt')) return parseCsv(await file.text())
  throw new Error('Please choose a .csv or .xlsx file')
}

export const TEMPLATE_CSV = [
  'question,option_a,option_b,option_c,option_d,correct,explanation',
  '"Which data structure works on the LIFO principle?",Queue,Stack,Array,Tree,B,"A stack removes the most recently added item first."',
  '"What does SQL stand for?",Structured Query Language,Simple Query Language,Sequential Query Logic,Standard Question Language,A,',
  '"Which layer of the OSI model handles routing?",Data link,Transport,Network,Session,C,"Routers work at the network layer (layer 3)."',
].join('\r\n')
