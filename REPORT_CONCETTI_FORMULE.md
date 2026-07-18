# Report — Sezione “Concetti e Formule”

## Esito

È stata aggiunta alla piattaforma la nuova sezione principale **Concetti e Formule**, costruita a partire dalla dispensa locale `Dispensa_Calcolo_Numerico (1).pdf` e collegata ai materiali, alle schede dei comandi MATLAB e alle sezioni già esistenti.

La sezione contiene:

- 36 schede didattiche complete;
- 8 categorie di filtro;
- ricerca testuale su formule, simboli, spiegazioni, errori e funzioni MATLAB;
- indice rapido dei concetti;
- collegamenti puntuali alle pagine della dispensa;
- esempi MATLAB espandibili;
- errori comuni espandibili;
- collegamenti alle schede del catalogo dei 39 comandi;
- frase mnemonica per ogni scheda;
- layout responsive e compatibilità con il tema scuro esistente.

## Ricognizione dei PDF

Sono presenti e censiti **12 PDF per 293 pagine complessive**.

| N. | PDF | Pagine | Ruolo nel progetto |
|---:|---|---:|---|
| 1 | `1. Esercitazione_BasiMATLAB.pdf` | 19 | Fondamenti MATLAB, array, grafici, rumore e precisione |
| 2 | `2. Esercitazione_interiMATLAB.pdf` | 20 | Interi, simbolico e numeri pseudocasuali |
| 3 | `3. Esercitazione_primi_modulareMATLAB.pdf` | 11 | Numeri primi e aritmetica modulare |
| 4 | `4. Esercitazione_stat_descrMATLAB.pdf` | 48 | Statistica descrittiva e multivariata |
| 5 | `5. Esercitazione_VettoriMatriciMATLAB.pdf` | 28 | Vettori, matrici, norme e trasformazioni |
| 6 | `6. Esercitazione_sis_linMATLAB.pdf` | 27 | Sistemi lineari, Gauss, pivoting e LU |
| 7 | `7. Esercitazione_fitting_interpMATLAB.pdf` | 36 | Interpolazione, Runge e spline |
| 8 | `8. Esercitazione_fitting_ApprRegressMATLAB.pdf` | 14 | Regressione e minimi quadrati |
| 9 | `9. Esercitazione_eq_iterativeMATLAB.pdf` | 31 | Bisezione, Newton e punto fisso |
| 10 | `10. Esercitazione_eq_min_MATLAB.pdf` | 15 | Minimi, Newton smorzato e ottimizzazione |
| 11 | `11. Esercitazione_Non_linearSystems.pdf` | 9 | Newton e punto fisso per sistemi non lineari |
| 12 | `Dispensa_Calcolo_Numerico (1).pdf` | 35 | Fonte principale del formulario spiegato |

Gli undici PDF di esercitazione erano già organizzati nella piattaforma tramite guida, esercizi e catalogo dei materiali. La nuova dispensa non contiene una raccolta separata di esercizi finali: contiene teoria, esempi, pseudocodice, un formulario e una tabella di comandi. Per questo è stata integrata come livello concettuale, evitando di duplicare gli esercizi già presenti.

## Fonte principale analizzata

`Dispensa_Calcolo_Numerico (1).pdf` è stata letta integralmente, pagina per pagina, e verificata anche tramite rendering visivo.

Struttura individuata:

- pp. 5–9: calcolo numerico, floating point, epsilon ed errori;
- pp. 10–17: strutture dati, teoria dei numeri, vettori, matrici e funzioni MATLAB;
- pp. 18–21: statistica descrittiva, z-score, covarianza e correlazione;
- pp. 22–27: sistemi lineari, Gauss, pivoting, LU, determinante e inversa;
- p. 28: sistemi sovradeterminati, residuo, norme, minimi quadrati ed equazioni normali;
- pp. 29–31: fitting, interpolazione, Vandermonde, Lagrange, interpolazione a tratti e spline;
- pp. 32–33: bisezione, Newton, Newton smorzato, punto fisso, minimi e sistemi non lineari;
- p. 34: formulario delle formule e tabella delle complessità;
- pp. 34–35: tabella dei comandi MATLAB essenziali.

## Formule del riepilogo finale coperte

Tutte le 20 voci della tabella “Formule principali” di p. 34 sono state integrate:

1. errore assoluto;
2. errore relativo;
3. epsilon macchina per la somma;
4. proprietà del MCD;
5. inverso modulare;
6. prodotto scalare;
7. norma 2;
8. sistema lineare e condizioni di unicità;
9. moltiplicatore di Gauss;
10. fattorizzazione LU e forma con pivoting;
11. determinante via LU;
12. problema ai minimi quadrati;
13. equazioni normali;
14. standardizzazione z-score;
15. interpolazione di Lagrange;
16. bisezione;
17. Newton scalare;
18. Newton per sistemi;
19. punto fisso;
20. condizione del primo ordine per un minimo.

È stata inoltre integrata la tabella delle complessità e la mappa dei comandi MATLAB delle pp. 34–35.

## Schede didattiche create

Le 36 schede sono:

| ID | Concetto | Fonte teorica principale |
|---|---|---|
| F01 | Errore assoluto | pp. 8–9 |
| F02 | Errore relativo | pp. 8–9 |
| F03 | Epsilon macchina | p. 8 e p. 17 |
| F04 | Prodotto scalare | pp. 14–15 |
| F05 | Norme 1, 2 e infinito | p. 14 e p. 28 |
| F06 | Sistema lineare e soluzione unica | p. 22 |
| F07 | Forward/backward substitution | p. 22 |
| F08 | Moltiplicatore di Gauss | p. 24 |
| F09 | Pivoting parziale e permutazione | p. 24 e p. 27 |
| F10 | Fattorizzazione LU | pp. 26–27 |
| F11 | Risoluzione via LU | pp. 26–27 |
| F12 | Determinante via LU | p. 26 |
| F13 | Inversa come sistemi multipli | p. 27 |
| F14 | Autovalori con `eig` | p. 17 e p. 35 |
| F15 | Residuo | p. 25 e p. 28 |
| F16 | Sistema sovradeterminato | p. 28 |
| F17 | Minimi quadrati | p. 28 |
| F18 | Equazioni normali | p. 28 e p. 31 |
| F19 | Interpolazione, fitting e regressione | p. 29 e p. 31 |
| F20 | Matrice di Vandermonde | pp. 29–30 |
| F21 | Lagrange | pp. 29–30 |
| F22 | Interpolazione lineare a tratti | p. 31 |
| F23 | Spline cubica | p. 31 |
| F24 | Fitting polinomiale | p. 31 |
| F25 | Bisezione | p. 32 |
| F26 | Newton scalare | p. 32 |
| F27 | Newton smorzato | pp. 32–33 |
| F28 | Punto fisso | p. 33 |
| F29 | Metodi iterativi e criteri di arresto | p. 25 e p. 32 |
| F30 | Newton per sistemi non lineari | p. 33 |
| F31 | Minimi e test della derivata seconda | p. 33 |
| F32 | Standardizzazione z-score | p. 20 |
| F33 | MCD ed Euclide | pp. 11–12 |
| F34 | Inverso modulare | p. 13 |
| F35 | Complessità computazionali | p. 34 |
| F36 | Mappa dei comandi MATLAB | pp. 34–35 |

Ogni scheda contiene tutti gli otto elementi richiesti: spiegazione, formula, simboli, quando si usa, riferimento PDF, esempio pratico/MATLAB, errore comune e frase da ricordare.

## Categorie e funzionalità

Filtri disponibili:

- Interpolazione;
- Sistemi lineari;
- Minimi quadrati;
- Equazioni non lineari;
- Ottimizzazione;
- LU e pivoting;
- Fitting e regressione;
- MATLAB e fondamenti.

Funzionalità implementate:

- nuova voce nel menu principale;
- ricerca istantanea;
- filtri combinabili con la ricerca;
- indice rapido F01–F36;
- apertura mirata della scheda dall’indice;
- pulsanti indipendenti “Mostra esempio”, “Mostra errore comune” e “Mostra comandi MATLAB”;
- apertura del PDF direttamente alla pagina teorica;
- apertura della corrispondente scheda nella sezione Comandi;
- reset dei filtri;
- hash `#formulas` per il collegamento diretto alla sezione;
- adattamento desktop, tablet e smartphone.

## Miglioramenti rispetto a una copia letterale

Sono state risolte tre ambiguità didattiche senza alterare la fonte:

1. **Determinante con pivoting:** la formula semplificata `det(A)=∏uᵢᵢ` vale direttamente per `A=LU`; quando `PA=LU` la scheda include anche il segno `det(P)`.
2. **Costo della sostituzione triangolare:** la tabella finale riporta `O(n)` ma richiama anche `O(n²)` nel testo. La piattaforma distingue il caso diagonale `O(n)` dalla forward/backward substitution densa completa `O(n²)`.
3. **Equazioni normali:** sono spiegate perché presenti nel PDF, ma l’esempio confronta la forma teorica con `A\b`, evitando di formare inutilmente `AᵀA`.

La scheda sugli autovalori è marcata con trasparenza: la dispensa cita `eig/eigs` nelle tabelle dei comandi ma non sviluppa la teoria. La relazione `Av=λv` è stata aggiunta soltanto come raccordo minimo per rendere comprensibile il comando.

## File creati o modificati

- `formulas.js` — nuovo archivio strutturato delle 36 schede;
- `index.html` — nuova voce di menu e nuova sezione;
- `script.js` — ricerca, filtri, indice, pannelli e collegamenti;
- `style.css` — layout completo, tema scuro e responsive;
- `data.js` — aggiunta della dodicesima fonte PDF;
- `REPORT_CONCETTI_FORMULE.md` — questo report;
- `Dispensa_Calcolo_Numerico (1).pdf` — nuova fonte inclusa nel progetto.

## Verifiche eseguite

- lettura testuale di tutte le 35 pagine della nuova dispensa;
- rendering visivo delle 35 pagine in quattro tavole di controllo;
- rendering ad alta risoluzione delle pp. 34–35;
- controllo JavaScript con `node --check` su tutti i file `.js`;
- audit dei dati: 12 PDF, 293 pagine, 36 formule, 8 categorie, 39 comandi;
- nessuna scheda con campi didattici mancanti;
- 23 collegamenti distinti verso schede comando, tutti validi;
- 31 selettori ID usati da JavaScript, nessun elemento HTML mancante;
- parentesi CSS bilanciate: 454 aperture e 454 chiusure;
- `git diff --check` senza errori.

## Limiti residui

- Il browser integrato non consente di aprire URL locali `file://`; il test visuale automatico della pagina locale è stato quindi bloccato dalla policy del browser. La struttura responsive è stata verificata staticamente nelle media query, ma resta consigliato un controllo manuale finale aprendo `index.html` su desktop e smartphone.
- La dispensa introduce genericamente i metodi iterativi per sistemi lineari, ma non sviluppa algoritmi specifici come Jacobi o Gauss-Seidel: non sono state inventate schede non supportate dalla fonte.
- Alcune funzioni MATLAB avanzate citate dalla dispensa possono richiedere toolbox specifici, in particolare `fsolve`, `fminunc` e alcune funzioni statistiche.
