# Calcolatore CF Italiano

Web app per calcolare il codice fiscale delle persone fisiche. React + TypeScript, tutto gira in locale nel browser: niente backend e nessun dato inviato fuori.

Il calcolo segue il D.M. 23 dicembre 1976 (cognome, nome, data, sesso, luogo di nascita e carattere di controllo). Sono inclusi i comuni italiani e gli Stati esteri con relativo codice catastale.

> Attenzione: in caso di omocodia o rettifica anagrafica, l’unico codice vincolante resta quello dell’Agenzia delle Entrate. Qui ottieni il codice “teorico” dall’algoritmo ufficiale.

## Requisiti

- Node.js 18 o superiore
- npm

## Installazione

```bash
git clone <url-del-repo>
cd CalcolatoreCFITaliano
npm install
```

Avvio in sviluppo:

```bash
npm run dev
```

Apri l’indirizzo mostrato nel terminale (di solito `http://localhost:5173`).

Build di produzione:

```bash
npm run build
npm run preview
```

## Come funziona

1. Inserisci cognome e nome.
2. Indica sesso e data di nascita.
3. Cerca e seleziona il comune (o lo Stato, se nato all’estero) dall’elenco.
4. Il codice si aggiorna mentre compili i campi.
5. Puoi copiarlo o visualizzare le varianti per omocodia.

Sotto il cofano:

| Parte | Ruolo |
| --- | --- |
| `src/lib/codiceFiscale.ts` | Algoritmo (consonanti/vocali, data, controllo, omocodie) |
| `src/lib/luoghi.ts` | Caricamento e ricerca fuzzy su comuni/Stati |
| `src/data/luoghi.json` | Dataset dei luoghi con codice catastale |
| `src/components/LuogoAutocomplete.tsx` | Autocomplete del luogo di nascita |
| `src/App.tsx` | Interfaccia e flusso a stadi |

## Script disponibili

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Server di sviluppo (Vite) |
| `npm run build` | Typecheck + build in `dist/` |
| `npm run preview` | Anteprima della build |
| `npm run lint` | Lint con oxlint |

## Licenza

Progetto privato. Usalo e modificalo come preferisci nel tuo contesto.
