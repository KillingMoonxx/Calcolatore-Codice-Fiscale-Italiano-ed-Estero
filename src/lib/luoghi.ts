/**
 * Ricerca comuni e Stati di nascita (codici catastali / Belfiore).
 */

import Fuse from 'fuse.js'
import type { LuogoNascita } from './codiceFiscale'

export type { LuogoNascita }

let luoghi: LuogoNascita[] | null = null
let fuse: Fuse<LuogoNascita> | null = null
let loading: Promise<LuogoNascita[]> | null = null

async function loadLuoghi(): Promise<LuogoNascita[]> {
  if (luoghi) return luoghi
  if (!loading) {
    loading = import('../data/luoghi.json').then((mod) => {
      luoghi = mod.default as LuogoNascita[]
      fuse = new Fuse(luoghi, {
        keys: [
          { name: 'nome', weight: 0.7 },
          { name: 'provincia', weight: 0.15 },
          { name: 'codice', weight: 0.15 },
        ],
        threshold: 0.35,
        ignoreLocation: true,
        minMatchCharLength: 2,
      })
      return luoghi
    })
  }
  return loading
}

export async function getLuoghiCount(): Promise<number> {
  const data = await loadLuoghi()
  return data.length
}

export async function cercaLuoghi(query: string, limite = 12): Promise<LuogoNascita[]> {
  const q = query.trim()
  if (q.length < 2) return []
  await loadLuoghi()
  return fuse!.search(q, { limit: limite }).map((r) => r.item)
}

export function etichettaLuogo(luogo: LuogoNascita): string {
  if (luogo.tipo === 'estero') {
    return `${luogo.nome} (estero) · ${luogo.codice}`
  }
  return `${luogo.nome} (${luogo.provincia}) · ${luogo.codice}`
}
