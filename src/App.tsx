import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import { LuogoAutocomplete } from './components/LuogoAutocomplete'
import {
  calcolaCodiceFiscale,
  formattaDataInput,
  generaOmocodie,
  type CodiceFiscaleBreakdown,
  type LuogoNascita,
  type Sesso,
} from './lib/codiceFiscale'
import { getLuoghiCount } from './lib/luoghi'
import './App.css'

type FormState = {
  cognome: string
  nome: string
  sesso: Sesso
  dataNascita: string
  luogo: LuogoNascita | null
}

const INITIAL: FormState = {
  cognome: '',
  nome: '',
  sesso: 'M',
  dataNascita: '',
  luogo: null,
}

type Burst = { id: number; x: number; y: number }

export default function App() {
  const [form, setForm] = useState<FormState>(INITIAL)
  const [result, setResult] = useState<CodiceFiscaleBreakdown | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [showOmocodie, setShowOmocodie] = useState(false)
  const [luoghiCount, setLuoghiCount] = useState<number | null>(null)
  const [bursts, setBursts] = useState<Burst[]>([])
  const [charPop, setCharPop] = useState(false)
  const formId = useId()
  const burstId = useRef(0)

  useEffect(() => {
    void getLuoghiCount().then(setLuoghiCount)
  }, [])

  useEffect(() => {
    const data = formattaDataInput(form.dataNascita)
    if (!form.cognome.trim() || !form.nome.trim() || !data || !form.luogo) {
      setResult(null)
      return
    }
    try {
      setResult(
        calcolaCodiceFiscale({
          cognome: form.cognome,
          nome: form.nome,
          sesso: form.sesso,
          dataNascita: data,
          luogo: form.luogo,
        }),
      )
      setError(null)
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Errore nel calcolo.')
    }
  }, [form])

  function spawnBurst(e: MouseEvent<HTMLButtonElement>) {
    const id = ++burstId.current
    setBursts((list) => [...list, { id, x: e.clientX, y: e.clientY }])
    window.setTimeout(() => {
      setBursts((list) => list.filter((b) => b.id !== id))
    }, 420)
  }

  async function copyCf(e: MouseEvent<HTMLButtonElement>) {
    if (!result) return
    await navigator.clipboard.writeText(result.completo)
    setCopied(true)
    spawnBurst(e)
    setCharPop(true)
    window.setTimeout(() => setCharPop(false), 480)
    window.setTimeout(() => setCopied(false), 1600)
  }

  function resetForm() {
    setForm(INITIAL)
    setResult(null)
    setError(null)
    setShowOmocodie(false)
    setCopied(false)
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!form.cognome.trim() || !form.nome.trim()) {
      setError('Inserisci cognome e nome.')
      return
    }
    if (!formattaDataInput(form.dataNascita)) {
      setError('La data di nascita non è valida.')
      return
    }
    if (!form.luogo) {
      setError('Seleziona un comune o uno Stato dalla lista.')
      return
    }
    document.getElementById('stage-codice')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const omocodie = result ? generaOmocodie(result.completo) : []
  const stage1Done = Boolean(form.cognome.trim() && form.nome.trim())
  const stage2Done = Boolean(formattaDataInput(form.dataNascita) && form.luogo)
  const stage3Done = Boolean(result)

  return (
    <div className="page">
      <header className="hero" id="top">
        <div className="hero-copy">
          <h1 id={formId}>Il tuo codice fiscale, un passo alla volta</h1>
          <p className="lede">
            Compila i dati anagrafici: il codice si forma mentre scrivi, secondo
            il DM 23/12/1976, con comuni e Stati esteri.
          </p>
          <a className="btn btn--mint" href="#stage-anagrafica">
            Inizia da 01
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </div>

        <div className="hero-character" aria-hidden="true">
          <div className={`starter ${charPop ? 'is-pop' : ''}`}>
            <span className="starter__lid" />
            <span className="starter__glass">
              <span className="starter__fill" />
              <span className="starter__bubble" />
              <span className="starter__bubble" />
              <span className="starter__bubble" />
              <span className="starter__bubble" />
            </span>
          </div>
          <p className="starter-caption">16 caratteri · calcolo locale</p>
        </div>
      </header>

      <main className="workflow">
        <form className="calc-form" onSubmit={onSubmit} noValidate>
          <section
            className={`stage stage--pear ${stage1Done ? 'is-done' : ''}`}
            id="stage-anagrafica"
            aria-labelledby="label-01"
          >
            <div className="stage-rail">
              <span className="stage-num" id="label-01">
                01
              </span>
              <span className="stage-label">Anagrafica</span>
            </div>
            <div className="stage-body card tint-pear">
              <h2>Chi sei</h2>
              <p className="stage-lede">Cognome, nome e sesso formano le prime sei lettere.</p>
              <div className="row two">
                <div className="field">
                  <label htmlFor="cognome">Cognome</label>
                  <input
                    id="cognome"
                    name="cognome"
                    autoComplete="family-name"
                    value={form.cognome}
                    onChange={(e) => setForm((f) => ({ ...f, cognome: e.target.value }))}
                    placeholder="Cognome"
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="nome">Nome</label>
                  <input
                    id="nome"
                    name="nome"
                    autoComplete="given-name"
                    value={form.nome}
                    onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
                    placeholder="Nome"
                    required
                  />
                </div>
              </div>
              <fieldset className="field sesso-field">
                <legend>Sesso</legend>
                <div className="sesso-options">
                  <label className={form.sesso === 'M' ? 'selected' : undefined}>
                    <input
                      type="radio"
                      name="sesso"
                      value="M"
                      checked={form.sesso === 'M'}
                      onChange={() => setForm((f) => ({ ...f, sesso: 'M' }))}
                    />
                    Maschio
                  </label>
                  <label className={form.sesso === 'F' ? 'selected' : undefined}>
                    <input
                      type="radio"
                      name="sesso"
                      value="F"
                      checked={form.sesso === 'F'}
                      onChange={() => setForm((f) => ({ ...f, sesso: 'F' }))}
                    />
                    Femmina
                  </label>
                </div>
              </fieldset>
            </div>
          </section>

          <section
            className={`stage stage--cyan ${stage2Done ? 'is-done' : ''}`}
            id="stage-nascita"
            aria-labelledby="label-02"
          >
            <div className="stage-rail">
              <span className="stage-num" id="label-02">
                02
              </span>
              <span className="stage-label">Nascita</span>
            </div>
            <div className="stage-body card tint-cyan">
              <h2>Quando e dove</h2>
              <p className="stage-lede">
                Anno, mese, giorno (+40 se donna) e codice catastale del luogo.
              </p>
              <div className="row two">
                <div className="field">
                  <label htmlFor="data">Data di nascita</label>
                  <input
                    id="data"
                    type="date"
                    name="dataNascita"
                    value={form.dataNascita}
                    onChange={(e) => setForm((f) => ({ ...f, dataNascita: e.target.value }))}
                    required
                  />
                </div>
                <LuogoAutocomplete
                  value={form.luogo}
                  onChange={(luogo) => setForm((f) => ({ ...f, luogo }))}
                />
              </div>
            </div>
          </section>

          <section
            className={`stage stage--coral ${stage3Done ? 'is-done' : ''}`}
            id="stage-codice"
            aria-labelledby="label-03"
            aria-live="polite"
          >
            <div className="stage-rail">
              <span className="stage-num" id="label-03">
                03
              </span>
              <span className="stage-label">Codice</span>
            </div>
            <div className="stage-body card tint-coral climax">
              <h2>Il risultato</h2>
              <p className="stage-lede">
                {result
                  ? 'Pronto. Copialo o esplora le varianti per omocodia.'
                  : 'Completa i passi 01 e 02: il codice appare qui.'}
              </p>

              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}

              {!result ? (
                <p className="cf-empty">In attesa dei dati…</p>
              ) : (
                <>
                  <p className="cf-code" aria-label={`Codice fiscale ${result.completo}`}>
                    {result.completo}
                  </p>

                  <dl className="breakdown">
                    <div>
                      <dt>Cognome</dt>
                      <dd>{result.cognome}</dd>
                    </div>
                    <div>
                      <dt>Nome</dt>
                      <dd>{result.nome}</dd>
                    </div>
                    <div>
                      <dt>Data</dt>
                      <dd>
                        {result.anno}
                        {result.mese}
                        {result.giorno}
                      </dd>
                    </div>
                    <div>
                      <dt>Luogo</dt>
                      <dd>{result.luogo}</dd>
                    </div>
                    <div>
                      <dt>Check</dt>
                      <dd>{result.controllo}</dd>
                    </div>
                  </dl>

                  <div className="actions">
                    <button
                      type="button"
                      className="btn btn--coral"
                      data-state={copied ? 'success' : undefined}
                      onClick={(e) => void copyCf(e)}
                    >
                      {copied ? 'Copiato!' : 'Copia codice'}
                    </button>
                    <button
                      type="button"
                      className="btn btn--soft"
                      onClick={() => setShowOmocodie((v) => !v)}
                    >
                      {showOmocodie ? 'Nascondi omocodie' : 'Omocodie'}
                    </button>
                  </div>

                  {showOmocodie && (
                    <div className="omocodie">
                      <h3>Varianti omocodia</h3>
                      <p>
                        {omocodie.length} sostituzioni ufficiali delle cifre con
                        lettere.
                      </p>
                      <ul>
                        {omocodie.map((cf) => (
                          <li key={cf}>
                            <code>{cf}</code>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              <div className="actions stage-foot">
                <button type="submit" className="btn btn--pear">
                  Vai al codice
                </button>
                <button type="button" className="btn btn--outline" onClick={resetForm}>
                  Pulisci
                </button>
              </div>

              <p className="disclaimer">
                Algoritmo ufficiale. In caso di omocodia o rettifica, vale il
                codice dell&apos;Agenzia delle Entrate.
                {luoghiCount != null
                  ? ` · ${luoghiCount.toLocaleString('it-IT')} luoghi`
                  : ''}
              </p>
            </div>
          </section>
        </form>
      </main>

      <footer className="footer-statement" aria-hidden="true" />

      {bursts.map((b) => (
        <span
          key={b.id}
          className="star-burst"
          style={{ left: b.x, top: b.y }}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}
