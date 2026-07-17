# REPORT CONTROLLO COMANDI MATLAB

Data controllo: 17 luglio 2026

## Comandi controllati

`sum`, `sort`, `max`, `min`, `dot`, `norm`, `det`, `rank`, `inv`, `lu`, `A\b`, `rand`, `randi`, `randn`, `mean`, `median`, `mode`, `var`, `prctile`, `histogram`, `categorical`, `cov`, `corrcoef`, `zscore`, `std`, `plot`, `eig`, `eye`, `diag`, `magic`, `polyfit`, `polyval`, `interp1`, `spline`, `pchip`, `fzero`, `fsolve`, `fminsearch`, `fminunc`.

Totale: **39 comandi o forme sintattiche controllati**.

Per ogni elemento sono stati verificati:

1. spiegazione teorica;
2. sintassi MATLAB;
3. esempio base;
4. spiegazione riga per riga;
5. errore comune;
6. frase da ricordare;
7. esercizio “Capire il codice”;
8. esercizio “Scrivere il codice”.

Dal successivo aggiornamento visuale, ogni comando include anche un nono elemento obbligatorio: una demo interattiva con input, comando, output, controlli e spiegazione passo-passo. Il collaudo completo è documentato in `REPORT_DEMO_INTERATTIVE_MATLAB.md`.

## Comandi già presenti con copertura completa riutilizzabile

`rand`, `randi`, `plot`, `polyfit`, `polyval`.

Le rispettive spiegazioni ed esercitazioni preesistenti sono state collegate alle nuove schede senza duplicare gli esercizi.

## Comandi aggiunti o completati

`sum`, `sort`, `max`, `min`, `dot`, `norm`, `det`, `rank`, `inv`, `lu`, `A\b`, `randn`, `mean`, `median`, `mode`, `var`, `prctile`, `histogram`, `categorical`, `cov`, `corrcoef`, `zscore`, `std`, `eig`, `eye`, `diag`, `magic`, `interp1`, `spline`, `pchip`, `fzero`, `fsolve`, `fminsearch`, `fminunc`.

Totale: **34 comandi completati**.

## Comandi ancora mancanti

Nessuno.

## Distribuzione nelle aree teoriche

- Vettori e matrici: `sum`, `sort`, `max`, `min`, `dot`, `norm`, `eig`, `eye`, `diag`, `magic`.
- Sistemi lineari: `det`, `rank`, `inv`, `lu`, `A\b`.
- Numeri casuali: `rand`, `randi`, `randn`.
- Statistica: `mean`, `median`, `mode`, `var`, `std`, `zscore`, `prctile`, `histogram`, `categorical`, `cov`, `corrcoef`.
- Grafici: `plot`, `histogram`, con uso di `legend` negli esempi e negli esercizi.
- Interpolazione e fitting: `polyfit`, `polyval`, `interp1`, `spline`, `pchip`.
- Equazioni non lineari: `fzero`, `fsolve`.
- Minimi e ottimizzazione: `fminsearch`, `fminunc`.

La scheda `A\b` include il confronto con `inv(A)*b`, la motivazione numerica della preferenza per il backslash e il collegamento con eliminazione di Gauss, pivoting parziale e fattorizzazione LU.

## Sezioni e file modificati

- `commands.js`: catalogo strutturato delle 39 schede e nuovi esercizi.
- `index.html`: nuova macro-sezione navigabile “Comandi”.
- `script.js`: ricerca, filtro per area, rendering delle schede e collegamento diretto agli esercizi.
- `style.css`: interfaccia responsive del catalogo, schede espandibili e stato di copertura.
- `REPORT_CONTROLLO_COMANDI_MATLAB.md`: report persistente dell’audit.

## Esercizi aggiunti

- **34** esercizi “Capire il codice”, da `A41` ad `A74`.
- **34** esercizi “Scrivere il codice”, da `B45` a `B78`.
- Totale nuovi esercizi: **68**.
- Totale piattaforma dopo l’aggiornamento: **152 esercizi** — 74 “Capire” e 78 “Scrivere”.

## Note

- Gli esercizi già validi per `rand`, `randi`, `plot`, `polyfit` e `polyval` sono stati riutilizzati.
- `fsolve` e `fminunc` possono richiedere la disponibilità degli strumenti MATLAB di ottimizzazione previsti dall’installazione usata.
- La piattaforma è didattica e funziona offline nel browser; mostra soluzioni e spiegazioni ma non esegue direttamente il motore MATLAB.
- Le verifiche automatiche del progetto controllano completezza dei dati, identificativi, collegamenti e rendering del front-end; l’esecuzione numerica effettiva dei comandi dipende da MATLAB.
