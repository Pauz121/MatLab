# REPORT DEMO INTERATTIVE MATLAB

Data controllo: 17 luglio 2026

## Copertura finale

Sono presenti **39 demo interattive su 39 comandi fondamentali**.

L’autodiagnosi integrata ha verificato **78 scenari predefiniti** — due per comando — senza errori.

Ogni scheda dispone ora di nove elementi didattici:

1. spiegazione teorica;
2. sintassi MATLAB;
3. esempio base;
4. spiegazione riga per riga;
5. errore comune;
6. frase da ricordare;
7. esercizio “Capire il codice”;
8. esercizio “Scrivere il codice”;
9. demo visiva interattiva.

## Comandi con demo interattiva

- Vettori: `sum`, `sort`, `max`, `min`, `dot`, `norm`, `mean`, `median`, `mode`, `var`, `std`, `zscore`.
- Matrici e sistemi: `det`, `rank`, `inv`, `lu`, `A\b`, `cov`, `corrcoef`, `eig`, `eye`, `diag`, `magic`.
- Generazione dati: `rand`, `randi`, `randn`.
- Statistica e grafici: `prctile`, `histogram`, `categorical`, `plot`.
- Fitting e interpolazione: `polyfit`, `polyval`, `interp1`, `spline`, `pchip`.
- Equazioni e minimi: `fzero`, `fsolve`, `fminsearch`, `fminunc`.

## Nuove sezioni create in ogni scheda

- “Demo interattiva”.
- Selettore “Scegli esempio”, con due casi predefiniti.
- Campi modificabili per vettori, matrici, parametri, intervalli o stime iniziali.
- Box “Dati iniziali”.
- Box “Comando applicato”, con parametri evidenziati.
- Box “Risultato”.
- Pulsante “Carica esempio”.
- Pulsante “Esegui comando”.
- Pulsante “Passo passo”.
- Pulsante “Mostra spiegazione”.
- Pulsante “Reset”.
- Sequenza visuale in quattro passi e testo interpretativo finale.

## Visualizzazioni implementate

- Griglie HTML per vettori e matrici, con celle e pivot evidenziati.
- Colori persistenti per seguire gli elementi durante `sort`.
- Evidenziazione di massimo, minimo, mediana, diagonali e pivot.
- Matrici affiancate per inversa, LU e sistemi lineari.
- Grafici SVG leggeri per dati, istogrammi, correlazioni, fitting, interpolazioni, zeri e minimi.
- Nuovi campioni casuali a ogni esecuzione di `rand`, `randi` e `randn`.
- Animazione breve input → comando → output e modalità passo-passo.

Non sono state aggiunte librerie o dipendenze esterne: tutto funziona offline con HTML, CSS, SVG e JavaScript.

## File creati

- `demos.js`: configurazioni, esempi, campi e descrizioni delle 39 demo.
- `demo-engine.js`: calcoli numerici, rendering HTML/SVG, controlli e autodiagnosi.
- `REPORT_DEMO_INTERATTIVE_MATLAB.md`: report del controllo visuale.

## File modificati

- `index.html`: caricamento dei nuovi moduli e indicatori 9/9.
- `script.js`: contenitore demo in ogni scheda e montaggio automatico dopo ricerca o filtro.
- `style.css`: interfaccia desktop/mobile, matrici, vettori, grafici, animazioni e controlli.
- `REPORT_CONTROLLO_COMANDI_MATLAB.md`: collegamento al nono requisito visuale.

## Demo semplificate o con dominio didattico limitato

- `lu`: fattorizzazione LU didattica senza pivoting; gli esempi hanno pivot non nullo.
- `eig`: matrici 2×2 con autovalori reali.
- `magic`: ordini 3, 4 e 5.
- `polyfit`: gradi da 1 a 3, sufficienti per mantenere la demo leggibile.
- `spline`: spline cubica naturale; MATLAB può usare condizioni al bordo differenti.
- `fsolve`: due piccoli sistemi bidimensionali, risolti con Newton numerico.
- `fminsearch`: visualizzazione monodimensionale di una ricerca locale senza derivate.
- `fminunc`: visualizzazione monodimensionale con gradiente numerico.

Queste semplificazioni riguardano soltanto il simulatore visuale; le spiegazioni e la sintassi MATLAB delle schede restano generali.

## Verifiche eseguite

- 39 configurazioni demo presenti e senza duplicati.
- 39 contenitori montati correttamente.
- 78 esempi calcolati dall’autodiagnosi, 0 errori.
- Input modificabili e ricalcolo verificati.
- Cambio esempio e reset verificati.
- Passo-passo e pannello spiegazione verificati.
- Rigenerazione casuale verificata su clic successivi.
- Grafici e matrici verificati nel browser.
- Layout desktop e mobile senza overflow orizzontale.
- Nessun errore o avviso JavaScript in console.

## Limiti tecnici rimasti

- La piattaforma simula i risultati nel browser e non incorpora il motore MATLAB.
- I risultati numerici sono destinati alla comprensione didattica e possono differire negli ultimi decimali da MATLAB.
- Toolbox, opzioni avanzate, matrici grandi, casi complessi e algoritmi completi di produzione restano da eseguire in MATLAB.
- Le demo privilegiano esempi piccoli per mantenere leggibili celle, formule e grafici anche su smartphone.
