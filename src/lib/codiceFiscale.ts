/**
 * Calcolo del codice fiscale italiano.
 * Riferimento normativo: D.M. 23 dicembre 1976.
 */

export type Sesso = 'M' | 'F'

export type LuogoNascita = {
  nome: string
  provincia: string
  codice: string
  tipo: 'comune' | 'estero'
}

export type CodiceFiscaleInput = {
  cognome: string
  nome: string
  sesso: Sesso
  dataNascita: Date
  luogo: LuogoNascita
}

export type CodiceFiscaleBreakdown = {
  cognome: string
  nome: string
  anno: string
  mese: string
  giorno: string
  luogo: string
  controllo: string
  completo: string
}

const VOCALI = new Set(['A', 'E', 'I', 'O', 'U'])
const CONSONANTI = new Set(
  'BCDFGHJKLMNPQRSTVWXYZ'.split(''),
)

const MESI = ['A', 'B', 'C', 'D', 'E', 'H', 'L', 'M', 'P', 'R', 'S', 'T'] as const

/** Valori per caratteri in posizione dispari (indice 1-based). */
const DISPARI: Record<string, number> = {
  '0': 1, '1': 0, '2': 5, '3': 7, '4': 9, '5': 13, '6': 15, '7': 17, '8': 19, '9': 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21,
  K: 2, L: 4, M: 18, N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14,
  U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
}

/** Valori per caratteri in posizione pari (indice 1-based). */
const PARI: Record<string, number> = {
  '0': 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9,
  A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7, I: 8, J: 9,
  K: 10, L: 11, M: 12, N: 13, O: 14, P: 15, Q: 16, R: 17, S: 18, T: 19,
  U: 20, V: 21, W: 22, X: 23, Y: 24, Z: 25,
}

const CONTROLLO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const OMOCODIA_CIFRA_A_LETTERA: Record<string, string> = {
  '0': 'L', '1': 'M', '2': 'N', '3': 'P', '4': 'Q',
  '5': 'R', '6': 'S', '7': 'T', '8': 'U', '9': 'V',
}

const OMOCODIA_LETTERA_A_CIFRA: Record<string, string> = Object.fromEntries(
  Object.entries(OMOCODIA_CIFRA_A_LETTERA).map(([k, v]) => [v, k]),
)

/** Indici (0-based) delle cifre sostituibili in caso di omocodia, da destra. */
const POSIZIONI_OMOCODIA = [14, 13, 12, 10, 9, 7, 6] as const

const CHAR_MAP: Record<string, string> = {
  À: 'A', Á: 'A', Â: 'A', Ã: 'A', Ä: 'A', Å: 'A', Æ: 'AE',
  È: 'E', É: 'E', Ê: 'E', Ë: 'E',
  Ì: 'I', Í: 'I', Î: 'I', Ï: 'I',
  Ò: 'O', Ó: 'O', Ô: 'O', Õ: 'O', Ö: 'O', Ø: 'O', Œ: 'OE',
  Ù: 'U', Ú: 'U', Û: 'U', Ü: 'U',
  Ý: 'Y', Ÿ: 'Y',
  Ç: 'C', Ñ: 'N', Š: 'S', Ž: 'Z', ß: 'SS',
  Đ: 'D', Ł: 'L',
}

export function normalizzaNome(value: string): string {
  let s = value.toUpperCase().normalize('NFD').replace(/\p{M}/gu, '')
  s = s.replace(/[^A-Z]/g, (ch) => CHAR_MAP[ch] ?? '')
  return s.replace(/[^A-Z]/g, '')
}

function splitLettere(value: string): { consonanti: string[]; vocali: string[] } {
  const cleaned = normalizzaNome(value)
  const consonanti: string[] = []
  const vocali: string[] = []
  for (const ch of cleaned) {
    if (VOCALI.has(ch)) vocali.push(ch)
    else if (CONSONANTI.has(ch)) consonanti.push(ch)
  }
  return { consonanti, vocali }
}

export function codiceCognome(cognome: string): string {
  const { consonanti, vocali } = splitLettere(cognome)
  const base = [...consonanti, ...vocali].join('')
  return (base + 'XXX').slice(0, 3)
}

export function codiceNome(nome: string): string {
  const { consonanti, vocali } = splitLettere(nome)
  let base: string
  if (consonanti.length >= 4) {
    base = consonanti[0]! + consonanti[2]! + consonanti[3]!
  } else {
    base = [...consonanti, ...vocali].join('')
  }
  return (base + 'XXX').slice(0, 3)
}

export function codiceData(data: Date, sesso: Sesso): { anno: string; mese: string; giorno: string } {
  const anno = String(data.getFullYear()).slice(-2)
  const mese = MESI[data.getMonth()]!
  const giornoNum = data.getDate() + (sesso === 'F' ? 40 : 0)
  const giorno = String(giornoNum).padStart(2, '0')
  return { anno, mese, giorno }
}

export function carattereControllo(primi15: string): string {
  if (primi15.length !== 15) {
    throw new Error('Il codice parziale deve contenere esattamente 15 caratteri')
  }
  let somma = 0
  for (let i = 0; i < 15; i++) {
    const ch = primi15[i]!
    const valore = i % 2 === 0 ? DISPARI[ch] : PARI[ch]
    if (valore === undefined) {
      throw new Error(`Carattere non valido nel codice fiscale: ${ch}`)
    }
    somma += valore
  }
  return CONTROLLO[somma % 26]!
}

export function calcolaCodiceFiscale(input: CodiceFiscaleInput): CodiceFiscaleBreakdown {
  const cognome = codiceCognome(input.cognome)
  const nome = codiceNome(input.nome)
  const { anno, mese, giorno } = codiceData(input.dataNascita, input.sesso)
  const luogo = input.luogo.codice.toUpperCase()

  if (!/^[A-Z]\d{3}$/.test(luogo) && !/^Z\d{3}$/.test(luogo)) {
    if (!/^[A-Z][A-Z0-9]{3}$/.test(luogo)) {
      throw new Error('Codice catastale non valido')
    }
  }

  const primi15 = `${cognome}${nome}${anno}${mese}${giorno}${luogo}`
  const controllo = carattereControllo(primi15)

  return {
    cognome,
    nome,
    anno,
    mese,
    giorno,
    luogo,
    controllo,
    completo: primi15 + controllo,
  }
}

export function isCodiceFiscaleFormatoValido(cf: string): boolean {
  return /^[A-Z]{6}\d{2}[A-EHLMPRST]\d{2}[A-Z]\d{3}[A-Z]$/i.test(cf)
    || /^[A-Z]{6}[A-Z0-9]{2}[A-EHLMPRST][A-Z0-9]{2}[A-Z][A-Z0-9]{3}[A-Z]$/i.test(cf)
}

/** Sostituisce le lettere di omocodia con le cifre corrispondenti. */
export function normalizzaOmocodia(cf: string): string {
  const chars = cf.toUpperCase().split('')
  for (const pos of POSIZIONI_OMOCODIA) {
    const ch = chars[pos]!
    if (OMOCODIA_LETTERA_A_CIFRA[ch]) {
      chars[pos] = OMOCODIA_LETTERA_A_CIFRA[ch]!
    }
  }
  return chars.join('')
}

export function verificaCarattereControllo(cf: string): boolean {
  const upper = cf.toUpperCase()
  if (upper.length !== 16) return false
  try {
    return carattereControllo(upper.slice(0, 15)) === upper[15]
  } catch {
    return false
  }
}

/** Genera le varianti di omocodia (fino a 127) a partire dal codice base. */
export function generaOmocodie(cf: string): string[] {
  const base = cf.toUpperCase().slice(0, 15)
  const varianti: string[] = []

  for (let mask = 1; mask < 128; mask++) {
    const chars = base.split('')
    for (let bit = 0; bit < 7; bit++) {
      if (mask & (1 << bit)) {
        const pos = POSIZIONI_OMOCODIA[bit]!
        const cifra = chars[pos]!
        const lettera = OMOCODIA_CIFRA_A_LETTERA[cifra]
        if (!lettera) {
          chars.length = 0
          break
        }
        chars[pos] = lettera
      }
    }
    if (chars.length === 15) {
      const primi15 = chars.join('')
      varianti.push(primi15 + carattereControllo(primi15))
    }
  }
  return varianti
}

export function formattaDataInput(isoDate: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(y!, m! - 1, d!)
  if (
    date.getFullYear() !== y
    || date.getMonth() !== m! - 1
    || date.getDate() !== d
  ) {
    return null
  }
  return date
}
