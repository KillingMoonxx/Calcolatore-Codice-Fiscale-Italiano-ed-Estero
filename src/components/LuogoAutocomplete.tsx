/**
 * Autocomplete per comune o Stato di nascita.
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { LuogoNascita } from '../lib/codiceFiscale'
import { cercaLuoghi, etichettaLuogo } from '../lib/luoghi'

type Props = {
  value: LuogoNascita | null
  onChange: (luogo: LuogoNascita | null) => void
}

export function LuogoAutocomplete({ value, onChange }: Props) {
  const listId = useId()
  const [query, setQuery] = useState(value ? etichettaLuogo(value) : '')
  const [open, setOpen] = useState(false)
  const [results, setResults] = useState<LuogoNascita[]>([])
  const [active, setActive] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const searchSeq = useRef(0)

  useEffect(() => {
    if (value) setQuery(etichettaLuogo(value))
  }, [value])

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [])

  async function runSearch(next: string) {
    const seq = ++searchSeq.current
    const found = await cercaLuoghi(next)
    if (seq !== searchSeq.current) return
    setResults(found)
    setActive(0)
    setOpen(found.length > 0)
  }

  function handleInput(next: string) {
    setQuery(next)
    onChange(null)
    void runSearch(next)
  }

  function select(luogo: LuogoNascita) {
    onChange(luogo)
    setQuery(etichettaLuogo(luogo))
    setOpen(false)
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!open || results.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % results.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i - 1 + results.length) % results.length)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const item = results[active]
      if (item) select(item)
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="field luogo-field" ref={wrapRef}>
      <label htmlFor="luogo">Luogo di nascita</label>
      <input
        id="luogo"
        type="text"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        placeholder="Comune italiano o Stato estero"
        value={query}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => {
          if (query.trim().length >= 2) void runSearch(query)
        }}
        onKeyDown={onKeyDown}
      />
      {open && (
        <ul id={listId} className="luogo-list" role="listbox">
          {results.map((luogo, i) => (
            <li key={`${luogo.codice}-${luogo.nome}`}>
              <button
                type="button"
                role="option"
                aria-selected={i === active}
                className={i === active ? 'active' : undefined}
                onMouseEnter={() => setActive(i)}
                onClick={() => select(luogo)}
              >
                <span className="luogo-nome">{luogo.nome}</span>
                <span className="luogo-meta">
                  {luogo.tipo === 'estero' ? 'Estero' : luogo.provincia}
                  {' · '}
                  {luogo.codice}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
