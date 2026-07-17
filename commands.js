(function () {
  "use strict";

  const data = window.MATLAB_STUDY_DATA;
  if (!data) throw new Error("Caricare data.js prima di commands.js.");

  Object.assign(data.topicLabels, {
    "sistemi-lineari": "Sistemi lineari",
    "statistica": "Statistica",
    "interpolazione": "Interpolazione",
    "nonlineare": "Equazioni non lineari",
    "ottimizzazione": "Ottimizzazione"
  });

  const commandAreas = [
    { id: "vettori-matrici", label: "Vettori e matrici" },
    { id: "sistemi-lineari", label: "Sistemi lineari" },
    { id: "random", label: "Numeri casuali" },
    { id: "statistica", label: "Statistica" },
    { id: "grafici", label: "Grafici" },
    { id: "interpolazione", label: "Interpolazione e fitting" },
    { id: "nonlineare", label: "Equazioni non lineari" },
    { id: "ottimizzazione", label: "Minimi e ottimizzazione" }
  ];

  const card = (command, title, areas, what, syntax, example, lines, errors, remember, understandId, writeId, source) => ({
    command, title, areas, what, syntax, example, lines, errors, remember, understandId, writeId, source
  });

  const commandCards = [
    card("sum", "Somma degli elementi", ["vettori-matrici"],
      "sum calcola la somma degli elementi. Su un vettore restituisce uno scalare; su una matrice lavora per colonne, salvo indicare una dimensione diversa.",
      `s = sum(x)\ns = sum(A,1)\ns = sum(A,2)\ns = sum(A,"all")`,
      `A = [1 2; 3 4];\ncolonne = sum(A);\nrighe = sum(A,2);`,
      [["A = [1 2; 3 4];", "Crea una matrice 2×2."], ["sum(A)", "Somma ogni colonna e restituisce [4 6]."], ["sum(A,2)", "Somma lungo la seconda dimensione e restituisce [3; 7]."]],
      ["Pensare che sum(A) restituisca sempre la somma di tutti gli elementi: su una matrice somma per colonne."],
      "Senza dimensione, sum riduce la prima dimensione non singola.", "A41", "B45", "PDF 4 · misure descrittive"),

    card("sort", "Ordinare valori", ["vettori-matrici"],
      "sort ordina gli elementi in modo crescente o decrescente e può restituire anche gli indici dell’ordinamento.",
      `y = sort(x)\ny = sort(x,"descend")\n[y,idx] = sort(x)`,
      `x = [4 1 3 2];\n[y,idx] = sort(x);`,
      [["x = [4 1 3 2];", "Definisce valori non ordinati."], ["[y,idx] = sort(x);", "y vale [1 2 3 4] e idx indica le posizioni originali [2 4 3 1]."]],
      ["Dimenticare che, su una matrice, sort ordina ogni colonna per impostazione predefinita."],
      "sort ordina i valori; il secondo output ricorda da dove provenivano.", "A42", "B46", "PDF 4 · ordinamento dei dati"),

    card("max", "Massimo e posizione", ["vettori-matrici"],
      "max trova il valore massimo e, se richiesto, anche l’indice della sua prima occorrenza.",
      `m = max(x)\n[m,idx] = max(x)\nm = max(A,[],2)`,
      `x = [4 9 2];\n[m,idx] = max(x);`,
      [["x = [4 9 2];", "Crea un vettore con massimo nella seconda posizione."], ["[m,idx] = max(x);", "m vale 9 e idx vale 2."]],
      ["Confondere il secondo output con un secondo massimo: è l’indice del massimo."],
      "max può dire sia quanto vale il massimo sia dove si trova.", "A43", "B47", "PDF 1 · massimo di dati perturbati"),

    card("min", "Minimo e posizione", ["vettori-matrici"],
      "min trova il valore minimo e può restituire l’indice della sua prima occorrenza.",
      `m = min(x)\n[m,idx] = min(x)\nm = min(A,[],2)`,
      `x = [4 -1 2];\n[m,idx] = min(x);`,
      [["x = [4 -1 2];", "Il minimo è il valore centrale."], ["[m,idx] = min(x);", "m vale -1 e idx vale 2."]],
      ["Su una matrice min(A) opera per colonne, non sull’intera matrice."],
      "min trova il valore più piccolo; il secondo output ne trova la posizione.", "A44", "B48", "PDF 4 · estremi dei dati"),

    card("dot", "Prodotto scalare", ["vettori-matrici"],
      "dot moltiplica elementi corrispondenti di due vettori e ne somma i prodotti, restituendo uno scalare.",
      `s = dot(a,b)\ns = dot(A,B,dim)`,
      `a = [1 2 3];\nb = [4 0 -1];\ns = dot(a,b);`,
      [["a e b", "I due vettori devono avere dimensioni compatibili."], ["dot(a,b)", "Calcola 1·4 + 2·0 + 3·(-1), quindi s vale 1."]],
      ["Usare a*b con due vettori riga: il prodotto matriciale non è definito in quella forma."],
      "dot trasforma due vettori compatibili in un solo numero.", "A45", "B49", "PDF 5 · prodotto scalare"),

    card("norm", "Norma di un vettore", ["vettori-matrici"],
      "norm misura la grandezza di un vettore. Senza altri argomenti usa la norma euclidea; su una matrice usa la norma 2.",
      `n = norm(x)\nn = norm(x,1)\nn = norm(x,Inf)`,
      `x = [3 4];\nn = norm(x);`,
      [["x = [3 4];", "Definisce le componenti del vettore."], ["norm(x)", "Calcola sqrt(3^2+4^2) e restituisce 5."]],
      ["Confondere norm(A) con la radice della somma dei quadrati di tutti gli elementi di una matrice; per quello si può usare norm(A,'fro')."],
      "La norma euclidea è la lunghezza del vettore.", "A46", "B50", "PDF 5 · norme e proiezioni"),

    card("det", "Determinante", ["sistemi-lineari"],
      "det calcola il determinante di una matrice quadrata. Un valore zero indica una matrice singolare.",
      `d = det(A)`,
      `A = [1 2; 3 4];\nd = det(A);`,
      [["A = [1 2; 3 4];", "Crea una matrice quadrata 2×2."], ["det(A)", "Calcola 1·4 - 2·3 e restituisce -2."]],
      ["Usare det come test numerico assoluto di singolarità su problemi mal condizionati; rango e condizionamento danno informazioni più robuste."],
      "Determinante zero significa matrice non invertibile.", "A47", "B51", "PDF 6 · sistemi lineari"),

    card("rank", "Rango di una matrice", ["sistemi-lineari"],
      "rank conta quante righe o colonne sono linearmente indipendenti, usando una tolleranza numerica.",
      `r = rank(A)\nr = rank(A,tol)`,
      `A = [1 2; 2 4];\nr = rank(A);`,
      [["A = [1 2; 2 4];", "La seconda riga è il doppio della prima."], ["rank(A)", "Trova una sola direzione indipendente e restituisce 1."]],
      ["Aspettarsi sempre un intero stabile vicino a casi quasi singolari senza considerare la tolleranza."],
      "Il rango misura quanta informazione indipendente contiene una matrice.", "A48", "B52", "PDF 6 · rango e singolarità"),

    card("inv", "Inversa di una matrice", ["sistemi-lineari"],
      "inv costruisce l’inversa di una matrice quadrata non singolare. È utile nella teoria, ma per risolvere Ax=b è preferibile A\\b.",
      `B = inv(A)`,
      `A = [2 0; 0 4];\nB = inv(A);\nverifica = A*B;`,
      [["inv(A)", "Restituisce diag(1/2,1/4)."], ["A*B", "Produce l’identità, a meno degli arrotondamenti numerici."]],
      ["Calcolare inv(A)*b per risolvere un sistema: richiede più lavoro ed è in genere meno accurato di A\\b."],
      "Per Ax=b usa A\\b; inv serve soprattutto quando occorre davvero la matrice inversa.", "A49", "B53", "PDF 6 · sistemi lineari"),

    card("lu", "Fattorizzazione LU", ["sistemi-lineari"],
      "lu fattorizza una matrice in triangolare inferiore L e superiore U; con pivoting restituisce P in modo che P*A = L*U.",
      `[L,U] = lu(A)\n[L,U,P] = lu(A)`,
      `A = [2 1; 4 3];\n[L,U,P] = lu(A);\nerrore = norm(P*A - L*U);`,
      [["lu(A)", "Applica eliminazione di Gauss organizzando i moltiplicatori in L e il risultato in U."], ["P", "Registra gli scambi di riga dovuti al pivoting parziale."], ["norm(P*A-L*U)", "Deve essere vicino a zero."]],
      ["Verificare A=L*U quando è stato richiesto anche P: con pivoting la relazione corretta è P*A=L*U."],
      "LU è Gauss memorizzato; P registra i pivot.", "A50", "B54", "PDF 6 · Gauss, pivoting e LU"),

    card("A\\b", "Risoluzione con backslash", ["sistemi-lineari"],
      "A\\b risolve Ax=b senza costruire esplicitamente l’inversa. MATLAB sceglie un metodo adatto; per matrici dense quadrate generiche usa fattorizzazioni con pivoting, collegate a Gauss e LU.",
      `x = A\\b`,
      `A = [2 1; 1 3];\nb = [4; 7];\nx = A\\b;\nresiduo = norm(A*x-b);`,
      [["x = A\\b;", "Risolve il sistema e restituisce x=[1;2]."], ["norm(A*x-b)", "Controlla il residuo, che deve essere vicino a zero."], ["Metodo", "Il pivoting parziale limita la crescita degli errori rispetto a una eliminazione senza scambi."]],
      ["Scrivere inv(A)*b: è più costoso, memorizza un oggetto non necessario e in genere peggiora l’accuratezza numerica."],
      "Per risolvere Ax=b, il comando giusto è A\\b.", "A51", "B55", "PDF 6 · backslash, Gauss, pivoting e LU"),

    card("rand", "Casuali uniformi", ["random"],
      "rand genera numeri pseudocasuali uniformi nell’intervallo tra 0 e 1.",
      `r = rand\nA = rand(m,n)\nA = a + (b-a)*rand(m,n)`,
      `A = rand(2,3);\nB = -2 + 5*rand(2,3);`,
      [["rand(2,3)", "Crea sei valori uniformi in una matrice 2×3."], ["-2 + 5*rand(2,3)", "Scala e trasla i valori nell’intervallo tra -2 e 3."]],
      ["Leggere gli argomenti di rand come estremi: sono dimensioni."],
      "rand dà uniformi 0–1; scala e trasla per cambiare intervallo.", "A11", "B5", "PDF 1–2 · numeri pseudocasuali"),

    card("randi", "Interi casuali", ["random"],
      "randi genera interi pseudocasuali in un intervallo incluso.",
      `r = randi(imax)\nA = randi([imin imax],m,n)`,
      `A = randi([0 10],2,3);`,
      [["[0 10]", "Definisce minimo e massimo inclusi."], ["2,3", "Definisce una matrice con due righe e tre colonne."]],
      ["Usare randi(10,...) aspettandosi anche lo zero: con un solo limite l’intervallo parte da 1."],
      "randi usa estremi interi inclusi.", "A9", "B6", "PDF 2 · interi pseudocasuali"),

    card("randn", "Casuali normali", ["random"],
      "randn genera numeri pseudocasuali con distribuzione normale standard: media teorica 0 e deviazione standard teorica 1.",
      `r = randn\nA = randn(m,n)\nX = mu + sigma*randn(m,n)`,
      `z = randn(1000,1);\nm = mean(z);\ns = std(z);`,
      [["randn(1000,1)", "Genera un campione colonna di mille valori normali standard."], ["mean e std", "Con molti campioni risultano in genere vicini a 0 e 1, non esattamente uguali."]],
      ["Pensare che randn produca valori limitati tra -1 e 1: una normale non ha estremi finiti."],
      "randn: campana centrata in 0 con deviazione standard 1.", "A52", "B56", "PDF 2 · distribuzione normale"),

    card("mean", "Media aritmetica", ["statistica"],
      "mean calcola la media aritmetica. Su una matrice opera per colonne, salvo specificare una dimensione.",
      `m = mean(x)\nm = mean(A,1)\nm = mean(A,2)`,
      `x = [2 4 6 8];\nm = mean(x);`,
      [["x", "Contiene quattro osservazioni."], ["mean(x)", "Somma i valori e divide per quattro, restituendo 5."]],
      ["La media è sensibile ai valori estremi; non sostituisce automaticamente mediana e altre misure."],
      "La media è somma divisa per numero di osservazioni.", "A53", "B57", "PDF 4 · posizione centrale"),

    card("median", "Mediana", ["statistica"],
      "median restituisce il valore centrale dei dati ordinati; con un numero pari di elementi usa la media dei due centrali.",
      `m = median(x)\nm = median(A,dim)`,
      `x = [9 1 5 3];\nm = median(x);`,
      [["sort(x)", "L’ordine concettuale è [1 3 5 9]."], ["median(x)", "Fa la media di 3 e 5 e restituisce 4."]],
      ["Confondere mediana e media: misurano il centro in modi diversi."],
      "La mediana divide i dati ordinati in due metà.", "A54", "B58", "PDF 4 · mediana e robustezza"),

    card("mode", "Moda", ["statistica"],
      "mode trova il valore che compare più spesso in un insieme di dati.",
      `m = mode(x)\nm = mode(A,dim)`,
      `x = [1 2 2 3 3 3];\nm = mode(x);`,
      [["x", "Il valore 3 compare tre volte."], ["mode(x)", "Restituisce 3, la frequenza maggiore."]],
      ["Con più mode aventi la stessa frequenza, non aspettarsi che mode restituisca automaticamente tutto l’elenco."],
      "La moda è il valore più frequente.", "A55", "B59", "PDF 4 · frequenze"),

    card("var", "Varianza", ["statistica"],
      "var misura la dispersione tramite la media degli scarti quadratici. Per impostazione predefinita usa la normalizzazione campionaria n-1.",
      `v = var(x)\nv = var(x,1)\nv = var(A,flag,dim)`,
      `x = [1 2 3];\nv = var(x);`,
      [["mean(x)", "La media è 2."], ["var(x)", "Gli scarti quadratici sommano 2; dividendo per n-1=2 si ottiene 1."]],
      ["Dimenticare la differenza tra normalizzazione campionaria n-1 e normalizzazione per n."],
      "La varianza usa scarti al quadrato; std torna alle unità originali.", "A56", "B60", "PDF 4 · dispersione"),

    card("prctile", "Percentili e quantili", ["statistica"],
      "prctile calcola i valori sotto i quali cade una percentuale indicata dei dati.",
      `q = prctile(x,p)\nq = prctile(A,p,dim)`,
      `x = [1 2 3 4];\nq = prctile(x,[25 50 75]);`,
      [["[25 50 75]", "Richiede primo quartile, mediana e terzo quartile."], ["prctile(x,...)", "Restituisce i valori soglia corrispondenti, usando interpolazione quando serve."]],
      ["Passare 0.5 per chiedere il cinquantesimo percentile: p è espresso da 0 a 100, quindi si usa 50."],
      "Il percentile p lascia circa p% dei dati sotto la sua soglia.", "A57", "B61", "PDF 4 · quantili e box plot"),

    card("histogram", "Istogramma", ["statistica", "grafici"],
      "histogram raggruppa dati numerici in intervalli e visualizza quante osservazioni cadono in ciascun intervallo.",
      `histogram(x)\nhistogram(x,numeroBin)\nhistogram(x,"Normalization","probability")`,
      `x = randn(1000,1);\nhistogram(x,20);\nxlabel("valore");\nylabel("frequenza");`,
      [["randn(1000,1)", "Crea un campione numerico."], ["histogram(x,20)", "Suddivide l’intervallo dei dati in 20 bin e disegna le frequenze."]],
      ["Confrontare istogrammi con bin diversi senza controllare bordi e normalizzazione."],
      "L’istogramma mostra la forma della distribuzione, non l’ordine dei dati.", "A58", "B62", "PDF 4 · istogrammi"),

    card("categorical", "Dati categoriali", ["statistica"],
      "categorical rappresenta etichette appartenenti a un insieme finito di categorie, evitando di trattarle come numeri continui.",
      `c = categorical(valori)\nc = categorical(codici,insieme,nomi)`,
      `c = categorical({"rosso","blu","rosso"});\ntabella = countcats(c);`,
      [["categorical(...)", "Converte le etichette in un array categoriale."], ["countcats(c)", "Conta quante osservazioni appartengono a ciascuna categoria."]],
      ["Usare confronti numerici su categorie come se avessero una distanza quantitativa."],
      "Una categoria è un’etichetta, non una misura continua.", "A59", "B63", "PDF 4 · variabili categoriali"),

    card("cov", "Matrice di covarianza", ["statistica"],
      "cov misura come due o più variabili cambiano insieme. La diagonale contiene le varianze; gli elementi fuori diagonale le covarianze.",
      `C = cov(X)\nc = cov(x,y)`,
      `X = [1 2; 2 4; 3 6];\nC = cov(X);`,
      [["X", "Ogni colonna è una variabile e ogni riga un’osservazione."], ["cov(X)", "Restituisce [1 2; 2 4]: la seconda variabile varia il doppio della prima."]],
      ["Confrontare direttamente covarianze di variabili con scale molto diverse; la correlazione standardizza la scala."],
      "Covarianza positiva: le variabili tendono a crescere insieme.", "A60", "B64", "PDF 4 · covarianza"),

    card("corrcoef", "Matrice di correlazione", ["statistica"],
      "corrcoef calcola coefficienti di correlazione lineare compresi tra -1 e 1, eliminando l’effetto delle unità di misura.",
      `R = corrcoef(X)\nR = corrcoef(x,y)`,
      `x = [1 2 3 4];\ny = 2*x;\nR = corrcoef(x,y);`,
      [["y = 2*x", "Le due variabili hanno relazione lineare crescente perfetta."], ["corrcoef(x,y)", "Gli elementi fuori diagonale valgono 1."]],
      ["Interpretare correlazione come causalità o come garanzia di una relazione non lineare."],
      "La correlazione misura forza e verso della relazione lineare.", "A61", "B65", "PDF 4 · correlazione"),

    card("zscore", "Standardizzazione z-score", ["statistica"],
      "zscore centra i dati sottraendo la media e li scala dividendo per la deviazione standard.",
      `z = zscore(x)\nZ = zscore(A,flag,dim)`,
      `x = [1 2 3];\nz = zscore(x);`,
      [["mean(x)", "La media è 2."], ["std(x)", "La deviazione standard campionaria è 1."], ["zscore(x)", "Restituisce [-1 0 1]."]],
      ["Applicare zscore a una variabile costante e aspettarsi valori informativi: la deviazione standard è zero."],
      "z-score = distanza dalla media misurata in deviazioni standard.", "A62", "B66", "PDF 4 · standardizzazione"),

    card("std", "Deviazione standard", ["statistica"],
      "std misura la dispersione nelle stesse unità dei dati ed è la radice quadrata della varianza con la stessa normalizzazione.",
      `s = std(x)\ns = std(x,1)\ns = std(A,flag,dim)`,
      `x = [1 2 3];\ns = std(x);`,
      [["var(x)", "Con normalizzazione campionaria vale 1."], ["std(x)", "Calcola sqrt(var(x)) e restituisce 1."]],
      ["Confondere std con var: la varianza è espressa in unità al quadrato."],
      "std riporta la dispersione nelle unità originali.", "A63", "B67", "PDF 4 · deviazione standard"),

    card("plot", "Grafico cartesiano", ["grafici"],
      "plot disegna una o più serie y rispetto a x; stile, colore e marcatori possono essere indicati con una stringa.",
      `plot(x,y)\nplot(x,y,"r--o")\nplot(x1,y1,x2,y2)`,
      `x = linspace(0,2*pi,200);\ny = sin(x);\nplot(x,y,"b-");\nlegend("sin(x)");`,
      [["linspace", "Crea una griglia sufficientemente fitta."], ["plot(x,y,'b-')", "Disegna y contro x con linea blu continua."], ["legend", "Assegna un’etichetta leggibile alla curva."]],
      ["Usare vettori x e y con numero di elementi diverso."],
      "plot collega coppie coordinate; legend spiega quale curva stai guardando.", "A23", "B7", "PDF 1 · grafici di funzioni"),

    card("eig", "Autovalori e autovettori", ["vettori-matrici"],
      "eig calcola gli autovalori di una matrice quadrata e, se richiesto, gli autovettori associati.",
      `d = eig(A)\n[V,D] = eig(A)`,
      `A = [2 0; 0 5];\n[V,D] = eig(A);`,
      [["A", "È già diagonale, quindi le direzioni coordinate sono autovettori."], ["eig(A)", "Gli autovalori sono 2 e 5; compaiono sulla diagonale di D."]],
      ["Pensare che le colonne di V siano nello stesso ordine desiderato senza confrontarle con la diagonale di D."],
      "In [V,D]=eig(A), la colonna V(:,i) appartiene a D(i,i).", "A64", "B68", "PDF 5 · trasformazioni lineari"),

    card("eye", "Matrice identità", ["vettori-matrici"],
      "eye crea una matrice con uno sulla diagonale principale e zero altrove.",
      `I = eye(n)\nI = eye(m,n)`,
      `I = eye(3);\nA = [1 2 3; 4 5 6; 7 8 9];\nB = A*I;`,
      [["eye(3)", "Crea l’identità 3×3."], ["A*I", "Lascia A invariata, come il numero 1 nella moltiplicazione scalare."]],
      ["Usare ones(n) al posto di eye(n): ones riempie tutta la matrice di uno."],
      "eye crea l’elemento neutro della moltiplicazione matriciale.", "A65", "B69", "PDF 5–6 · matrici speciali"),

    card("diag", "Diagonali", ["vettori-matrici"],
      "diag costruisce una matrice diagonale da un vettore oppure estrae la diagonale da una matrice.",
      `D = diag(v)\nv = diag(A)\nv = diag(A,k)`,
      `v = [2 4 6];\nD = diag(v);\nd = diag(D);`,
      [["diag(v)", "Colloca 2, 4 e 6 sulla diagonale di una matrice 3×3."], ["diag(D)", "Esegue l’operazione inversa ed estrae [2;4;6]."]],
      ["Aspettarsi che diag(A) restituisca una matrice: quando l’input è una matrice restituisce un vettore."],
      "Vettore in ingresso: costruisce; matrice in ingresso: estrae.", "A66", "B70", "PDF 5 · matrici diagonali"),

    card("magic", "Matrice magica", ["vettori-matrici"],
      "magic(n) crea una matrice quadrata contenente 1…n² con uguale somma su righe, colonne e diagonali principali.",
      `M = magic(n)`,
      `M = magic(3);\nsRighe = sum(M,2);\nsColonne = sum(M,1);`,
      [["magic(3)", "Crea una matrice 3×3 con i numeri da 1 a 9."], ["sum", "Ogni riga e ogni colonna somma 15."]],
      ["Usare magic come generatore casuale: la matrice è deterministica e ha una struttura precisa."],
      "In una matrice magica, righe, colonne e diagonali hanno la stessa somma.", "A67", "B71", "PDF 5 · matrici di esempio"),

    card("polyfit", "Coefficienti di un fit polinomiale", ["interpolazione"],
      "polyfit trova, ai minimi quadrati, i coefficienti del polinomio di grado scelto che approssima i dati.",
      `p = polyfit(x,y,grado)`,
      `x = [0 1 2 3];\ny = [1 2.9 5.2 7.1];\np = polyfit(x,y,1);`,
      [["grado 1", "Richiede una retta p(1)*x+p(2)."], ["polyfit", "Stima i coefficienti riducendo la somma dei residui quadratici."]],
      ["Pensare che il fit debba passare esattamente per ogni dato rumoroso."],
      "polyfit trova coefficienti; il grado decide la famiglia del modello.", "A28", "B27", "PDF 7–8 · fitting e regressione"),

    card("polyval", "Valutazione di un polinomio", ["interpolazione"],
      "polyval valuta il polinomio descritto dal vettore dei coefficienti, ordinati dalla potenza più alta al termine noto.",
      `y = polyval(p,x)`,
      `p = [2 1];\nx = [0 1 2];\ny = polyval(p,x);`,
      [["p = [2 1]", "Rappresenta il polinomio 2x+1."], ["polyval(p,x)", "Restituisce [1 3 5]."]],
      ["Scrivere i coefficienti dal termine noto alla potenza più alta: MATLAB usa l’ordine opposto."],
      "polyfit costruisce p; polyval usa p.", "A29", "B29", "PDF 7–8 · valutazione dei modelli"),

    card("interp1", "Interpolazione monodimensionale", ["interpolazione"],
      "interp1 stima valori tra dati monodimensionali usando un metodo scelto, lineare per impostazione predefinita.",
      `yq = interp1(x,y,xq)\nyq = interp1(x,y,xq,"linear")`,
      `x = [0 1 2];\ny = [0 1 4];\nyq = interp1(x,y,1.5,"linear");`,
      [["x,y", "Definiscono tre punti noti."], ["xq=1.5", "Cade a metà tra 1 e 2."], ["interp1", "Interpola linearmente tra y=1 e y=4 e restituisce 2.5."]],
      ["Chiedere punti fuori dall’intervallo senza scegliere consapevolmente l’extrapolazione."],
      "interp1 stima tra punti noti lungo una sola coordinata.", "A68", "B72", "PDF 7 · interpolazione 1D"),

    card("spline", "Spline cubica", ["interpolazione"],
      "spline costruisce un’interpolante cubica regolare a tratti, continua anche nelle derivate fino al secondo ordine nei nodi interni.",
      `yq = spline(x,y,xq)\npp = spline(x,y)`,
      `x = [0 1 2 3];\ny = x.^3;\nyq = spline(x,y,1.5);`,
      [["x,y", "Campionano esattamente il cubo x³."], ["spline(...,1.5)", "Ricostruisce il valore 1.5³, cioè 3.375, in questo esempio."]],
      ["Aspettarsi che una spline non oscilli mai: la regolarità non garantisce la conservazione della forma."],
      "spline privilegia una curva molto regolare.", "A69", "B73", "PDF 7 · spline cubiche"),

    card("pchip", "Interpolazione che preserva la forma", ["interpolazione"],
      "pchip usa polinomi cubici a tratti e tende a preservare monotonia e forma dei dati, evitando molte sovraelongazioni della spline.",
      `yq = pchip(x,y,xq)\npp = pchip(x,y)`,
      `x = [0 1 2 3];\ny = [0 1 1.2 4];\nxq = 0:0.1:3;\nyq = pchip(x,y,xq);`,
      [["x,y", "Definiscono dati crescenti ma con pendenze diverse."], ["pchip", "Costruisce una curva cubica a tratti che conserva la tendenza crescente."]],
      ["Confondere pchip con una singola funzione cubica globale: è una costruzione a tratti."],
      "pchip privilegia la forma; spline privilegia la regolarità.", "A70", "B74", "PDF 7 · interpolazione a tratti"),

    card("fzero", "Zero di una funzione scalare", ["nonlineare"],
      "fzero cerca un punto in cui una funzione di una variabile vale zero, partendo da un punto o da un intervallo.",
      `x = fzero(fun,x0)\nx = fzero(fun,[a b])`,
      `f = @(x) x.^2 - 2;\nr = fzero(f,[1 2]);`,
      [["f", "Definisce la funzione x²-2."], ["[1 2]", "Fornisce un intervallo in cui la funzione cambia segno."], ["fzero", "Restituisce circa 1.4142."]],
      ["Usare fzero per un sistema di più equazioni: serve fsolve."],
      "fzero: una funzione, una variabile, un valore con f(x)=0.", "A71", "B75", "PDF 9 · zeri e metodi iterativi"),

    card("fsolve", "Sistemi non lineari", ["nonlineare"],
      "fsolve cerca un vettore che annulla contemporaneamente le componenti di una funzione vettoriale; la soluzione può dipendere dal punto iniziale.",
      `x = fsolve(F,x0)\n[x,fval] = fsolve(F,x0)`,
      `F = @(x) [x(1)+x(2)-2; x(1)-x(2)];\nx0 = [0;0];\nx = fsolve(F,x0);`,
      [["F", "Restituisce due residui per due incognite."], ["x0", "È la stima iniziale del metodo iterativo."], ["fsolve", "Converge qui a [1;1]."]],
      ["Omettere una stima iniziale sensata o aspettarsi che tutte le radici vengano trovate in una sola chiamata."],
      "fsolve annulla un vettore di equazioni a partire da una stima.", "A72", "B76", "PDF 11 · sistemi non lineari"),

    card("fminsearch", "Minimo senza derivate", ["ottimizzazione"],
      "fminsearch cerca un minimo locale non vincolato senza richiedere derivate, usando il metodo del simplesso di Nelder–Mead.",
      `x = fminsearch(fun,x0)\n[x,fval] = fminsearch(fun,x0)`,
      `f = @(x) (x-3).^2 + 1;\n[xmin,fmin] = fminsearch(f,0);`,
      [["f", "Ha minimo esatto in x=3 con valore 1."], ["x0=0", "Fornisce il punto di partenza."], ["fminsearch", "Restituisce valori vicini a 3 e 1."]],
      ["Interpretare il risultato come minimo globale garantito: il metodo cerca un minimo locale."],
      "fminsearch minimizza senza derivate, ma il punto iniziale conta.", "A73", "B77", "PDF 10 · ricerca di minimi"),

    card("fminunc", "Minimo non vincolato", ["ottimizzazione"],
      "fminunc risolve problemi di minimizzazione non vincolata e può usare algoritmi e informazioni di gradiente più avanzati; richiede una disponibilità MATLAB adeguata.",
      `x = fminunc(fun,x0)\n[x,fval] = fminunc(fun,x0,options)`,
      `f = @(x) (x-2).^2 + 5;\n[xmin,fmin] = fminunc(f,0);`,
      [["f", "Definisce una parabola con minimo in x=2."], ["x0", "Imposta la stima iniziale."], ["fminunc", "Restituisce valori vicini a 2 e 5."]],
      ["Usare fminunc per variabili con vincoli espliciti o senza controllare la disponibilità dell’Optimization Toolbox."],
      "fminunc affronta minimi locali non vincolati con strumenti di ottimizzazione avanzati.", "A74", "B78", "PDF 10 · ottimizzazione non vincolata")
  ];

  const add = (...args) => data.exercises.push(data.ex(...args));

  // Nuovi esercizi A: capire il codice. I cinque comandi già completi riusano esercizi esistenti.
  add("A41", "capire", "sum su una matrice", "matrici", "facile", "Che cosa contiene s?", `A = [1 2; 3 4];\ns = sum(A);`, `s = [4 6]`, "sum(A) somma per colonne: 1+3 e 2+4.");
  add("A42", "capire", "Ordinamento e indici", "vettori", "facile", "Calcola y e idx.", `x = [4 1 3 2];\n[y,idx] = sort(x);`, `y = [1 2 3 4]\nidx = [2 4 3 1]`, "idx indica le posizioni occupate dai valori nel vettore originale.");
  add("A43", "capire", "Valore e indice del massimo", "vettori", "facile", "Quanto valgono m e i?", `x = [4 9 2];\n[m,i] = max(x);`, `m = 9\ni = 2`, "Il massimo è 9 e compare per la prima volta in posizione 2.");
  add("A44", "capire", "Valore e indice del minimo", "vettori", "facile", "Quanto valgono m e i?", `x = [4 -1 2];\n[m,i] = min(x);`, `m = -1\ni = 2`, "Il minimo è -1 e si trova nella seconda posizione.");
  add("A45", "capire", "Prodotto scalare con dot", "vettori", "facile", "Calcola s.", `a = [1 2 3];\nb = [4 0 -1];\ns = dot(a,b);`, `s = 1`, "dot calcola 1·4 + 2·0 + 3·(-1).");
  add("A46", "capire", "Norma euclidea", "vettori", "facile", "Calcola n.", `x = [3 4];\nn = norm(x);`, `n = 5`, "La norma euclidea è sqrt(3^2+4^2).");
  add("A47", "capire", "Determinante 2×2", "sistemi-lineari", "facile", "Calcola d.", `A = [1 2; 3 4];\nd = det(A);`, `d = -2`, "Per una 2×2, det(A)=1·4-2·3.");
  add("A48", "capire", "Rango e dipendenza", "sistemi-lineari", "facile", "Quanto vale r e perché?", `A = [1 2; 2 4];\nr = rank(A);`, `r = 1`, "La seconda riga è multipla della prima, quindi esiste una sola riga indipendente.");
  add("A49", "capire", "Inversa diagonale", "sistemi-lineari", "facile", "Calcola B.", `A = [2 0; 0 4];\nB = inv(A);`, `B = [0.5 0; 0 0.25]`, "L’inversa di una matrice diagonale contiene i reciproci degli elementi diagonali.");
  add("A50", "capire", "Verifica della LU", "sistemi-lineari", "medio", "A quale valore deve essere vicino errore?", `A = [2 1; 4 3];\n[L,U,P] = lu(A);\nerrore = norm(P*A-L*U);`, `errore è vicino a 0`, "La relazione della fattorizzazione con pivoting è P*A=L*U.");
  add("A51", "capire", "Sistema risolto con backslash", "sistemi-lineari", "facile", "Calcola x.", `A = [2 1; 1 3];\nb = [4; 7];\nx = A\\b;`, `x = [1; 2]`, "Il vettore [1;2] soddisfa entrambe le equazioni.");
  add("A52", "capire", "Dimensioni e distribuzione di randn", "random", "facile", "Descrivi A senza indovinare i valori.", `A = randn(3,2);`, `A è 3×2 e contiene valori da una normale standard.`, "La distribuzione ha media teorica 0 e deviazione standard teorica 1; non è limitata a un intervallo finito.");
  add("A53", "capire", "Media di quattro valori", "statistica", "facile", "Calcola m.", `x = [2 4 6 8];\nm = mean(x);`, `m = 5`, "La somma 20 viene divisa per quattro.");
  add("A54", "capire", "Mediana con numero pari", "statistica", "facile", "Calcola m.", `x = [9 1 5 3];\nm = median(x);`, `m = 4`, "Ordinando si ottiene [1 3 5 9]; la media dei due centrali è 4.");
  add("A55", "capire", "Valore più frequente", "statistica", "facile", "Calcola m.", `x = [1 2 2 3 3 3];\nm = mode(x);`, `m = 3`, "Il valore 3 compare più volte degli altri.");
  add("A56", "capire", "Varianza campionaria", "statistica", "medio", "Calcola v con la normalizzazione predefinita.", `x = [1 2 3];\nv = var(x);`, `v = 1`, "Gli scarti quadratici sommano 2 e MATLAB divide per n-1=2.");
  add("A57", "capire", "Cinquantesimo percentile", "statistica", "facile", "Calcola q.", `x = [1 2 3 4];\nq = prctile(x,50);`, `q = 2.5`, "Il cinquantesimo percentile coincide con la mediana.");
  add("A58", "capire", "Numero di bin", "statistica", "facile", "Che cosa produce la seconda riga?", `x = [1 1 2 2 3 4];\nhistogram(x,4);`, `Un istogramma con 4 bin.`, "Il secondo argomento controlla il numero di intervalli usati per raggruppare i dati.");
  add("A59", "capire", "Estrarre una categoria", "statistica", "facile", "Che cosa rappresenta valore?", `c = categorical({"A","B","A"});\nvalore = c(2);`, `valore rappresenta la categoria B.`, "L’indicizzazione conserva il tipo categorical.");
  add("A60", "capire", "Covarianza di variabili proporzionali", "statistica", "medio", "Calcola C.", `X = [1 2; 2 4; 3 6];\nC = cov(X);`, `C = [1 2; 2 4]`, "La seconda colonna è il doppio della prima, quindi varianza e covarianza scalano di conseguenza.");
  add("A61", "capire", "Correlazione perfetta", "statistica", "facile", "Quanto valgono gli elementi fuori diagonale di R?", `x = [1 2 3 4];\ny = 2*x;\nR = corrcoef(x,y);`, `R(1,2) = R(2,1) = 1`, "La relazione lineare crescente è perfetta.");
  add("A62", "capire", "Z-score simmetrici", "statistica", "facile", "Calcola z.", `x = [1 2 3];\nz = zscore(x);`, `z = [-1 0 1]`, "La media è 2 e la deviazione standard campionaria è 1.");
  add("A63", "capire", "Deviazione standard campionaria", "statistica", "facile", "Calcola s.", `x = [1 2 3];\ns = std(x);`, `s = 1`, "std è la radice della varianza campionaria, che qui vale 1.");
  add("A64", "capire", "Autovalori di una diagonale", "matrici", "facile", "Quali valori contiene d, a meno dell’ordine?", `A = [2 0; 0 5];\nd = eig(A);`, `d contiene 2 e 5.`, "Gli autovalori di una matrice diagonale sono gli elementi della diagonale.");
  add("A65", "capire", "Identità nella somma", "matrici", "facile", "Calcola B.", `A = [2 3; 4 5];\nB = A + eye(2);`, `B = [3 3; 4 6]`, "eye(2) aggiunge 1 solo agli elementi della diagonale.");
  add("A66", "capire", "Costruire una diagonale", "matrici", "facile", "Calcola D.", `v = [2 4 6];\nD = diag(v);`, `D = [2 0 0; 0 4 0; 0 0 6]`, "diag colloca gli elementi del vettore sulla diagonale principale.");
  add("A67", "capire", "Somme di magic(3)", "matrici", "facile", "Che cosa contiene s?", `M = magic(3);\ns = sum(M,1);`, `s = [15 15 15]`, "Ogni colonna della matrice magica 3×3 ha somma 15.");
  add("A68", "capire", "Interpolazione lineare", "interpolazione", "facile", "Calcola yq.", `x = [0 1 2];\ny = [0 1 4];\nyq = interp1(x,y,1.5,"linear");`, `yq = 2.5`, "1.5 è a metà fra 1 e 2, quindi il valore è a metà fra 1 e 4.");
  add("A69", "capire", "Spline su un cubo", "interpolazione", "medio", "Calcola yq.", `x = [0 1 2 3];\ny = x.^3;\nyq = spline(x,y,1.5);`, `yq = 3.375`, "In questo caso la spline ricostruisce il polinomio cubico campionato.");
  add("A70", "capire", "Dimensione dell’output pchip", "interpolazione", "facile", "Qual è size(yq)?", `x = [0 1 2 3];\ny = [0 1 1.2 4];\nxq = 0:0.5:3;\nyq = pchip(x,y,xq);`, `size(yq) = [1 7]`, "pchip restituisce un valore per ciascuno dei sette punti di xq.");
  add("A71", "capire", "Zero di x²-2", "nonlineare", "facile", "A quale valore converge r?", `f = @(x) x.^2 - 2;\nr = fzero(f,[1 2]);`, `r ≈ 1.4142`, "Nell’intervallo positivo lo zero è sqrt(2).");
  add("A72", "capire", "Due equazioni con fsolve", "nonlineare", "medio", "A quale vettore converge x?", `F = @(x) [x(1)+x(2)-2; x(1)-x(2)];\nx = fsolve(F,[0;0]);`, `x ≈ [1; 1]`, "Somma 2 e differenza 0 implicano due componenti uguali a 1.");
  add("A73", "capire", "Minimo con fminsearch", "ottimizzazione", "facile", "A quali valori sono vicini xmin e fmin?", `f = @(x) (x-3).^2 + 1;\n[xmin,fmin] = fminsearch(f,0);`, `xmin ≈ 3\nfmin ≈ 1`, "Il termine quadratico è minimo quando x=3.");
  add("A74", "capire", "Minimo con fminunc", "ottimizzazione", "medio", "A quali valori sono vicini xmin e fmin?", `f = @(x) (x-2).^2 + 5;\n[xmin,fmin] = fminunc(f,0);`, `xmin ≈ 2\nfmin ≈ 5`, "La parabola ha vertice in (2,5); fminunc richiede gli strumenti di ottimizzazione appropriati.");

  // Nuovi esercizi B: scrivere il codice.
  add("B45", "scrivere", "Somme per riga", "matrici", "facile", "Data A, calcola in s la somma di ogni riga.", "", `s = sum(A,2);`, "La dimensione 2 scorre lungo le colonne e lascia un risultato per riga.");
  add("B46", "scrivere", "Ordinamento decrescente", "vettori", "facile", "Ordina il vettore x dal valore più grande al più piccolo.", "", `y = sort(x,"descend");`, "L’opzione descend inverte l’ordinamento crescente predefinito.");
  add("B47", "scrivere", "Massimo e indice", "vettori", "facile", "Trova il massimo di x e l’indice della sua prima occorrenza.", "", `[m,idx] = max(x);`, "I due output separano valore massimo e posizione.");
  add("B48", "scrivere", "Minimo e indice", "vettori", "facile", "Trova il minimo di x e l’indice della sua prima occorrenza.", "", `[m,idx] = min(x);`, "I due output separano valore minimo e posizione.");
  add("B49", "scrivere", "Prodotto scalare", "vettori", "facile", "Calcola il prodotto scalare dei vettori a e b.", "", `s = dot(a,b);`, "dot moltiplica componenti corrispondenti e somma i prodotti.");
  add("B50", "scrivere", "Lunghezza di un vettore", "vettori", "facile", "Calcola la norma euclidea del vettore x.", "", `n = norm(x);`, "Senza secondo argomento, per un vettore norm usa la norma 2.");
  add("B51", "scrivere", "Determinante di A", "sistemi-lineari", "facile", "Calcola il determinante della matrice quadrata A.", "", `d = det(A);`, "det richiede una matrice quadrata.");
  add("B52", "scrivere", "Rango di A", "sistemi-lineari", "facile", "Calcola il rango numerico della matrice A.", "", `r = rank(A);`, "rank usa una tolleranza numerica per contare le direzioni indipendenti.");
  add("B53", "scrivere", "Calcolare e verificare un’inversa", "sistemi-lineari", "medio", "Calcola B=inv(A) e verifica quanto A*B si discosta dall’identità.", "", `B = inv(A);\nerrore = norm(A*B-eye(size(A)));`, "Per una matrice invertibile, errore deve essere vicino a zero.");
  add("B54", "scrivere", "Fattorizzazione LU con pivoting", "sistemi-lineari", "medio", "Fattorizza A in L, U e P e verifica la relazione corretta.", "", `[L,U,P] = lu(A);\nerrore = norm(P*A-L*U);`, "Con pivoting la relazione da verificare è P*A=L*U.");
  add("B55", "scrivere", "Risolvere Ax=b", "sistemi-lineari", "facile", "Risolvi Ax=b con il metodo MATLAB preferibile e calcola il residuo.", "", `x = A\\b;\nresiduo = norm(A*x-b);`, "Il backslash evita l’inversa esplicita e usa fattorizzazioni numericamente adatte.");
  add("B56", "scrivere", "Campione normale standard", "random", "facile", "Genera 1000 valori normali standard e calcolane media e deviazione standard campionarie.", "", `x = randn(1000,1);\nm = mean(x);\ns = std(x);`, "Con molti campioni m tende a 0 e s tende a 1.");
  add("B57", "scrivere", "Medie per colonna", "statistica", "facile", "Calcola la media di ogni colonna della matrice A.", "", `m = mean(A,1);`, "La dimensione 1 riduce le righe e lascia un valore per colonna.");
  add("B58", "scrivere", "Mediana dei dati", "statistica", "facile", "Calcola la mediana del vettore x.", "", `m = median(x);`, "median ordina concettualmente i dati e trova il centro.");
  add("B59", "scrivere", "Moda dei dati", "statistica", "facile", "Calcola il valore più frequente del vettore x.", "", `m = mode(x);`, "mode restituisce il valore con frequenza massima.");
  add("B60", "scrivere", "Varianza campionaria", "statistica", "facile", "Calcola la varianza campionaria del vettore x.", "", `v = var(x);`, "La normalizzazione predefinita usa n-1.");
  add("B61", "scrivere", "Quartili con prctile", "statistica", "facile", "Calcola 25°, 50° e 75° percentile del vettore x.", "", `q = prctile(x,[25 50 75]);`, "Il vettore delle percentuali produce i tre quartili richiesti.");
  add("B62", "scrivere", "Istogramma di dati normali", "statistica", "facile", "Genera 1000 valori normali standard e visualizzali con un istogramma di 20 bin e legenda.", "", `x = randn(1000,1);\nhistogram(x,20);\nlegend("campione normale");`, "histogram raggruppa il campione in venti intervalli; legend descrive la serie.");
  add("B63", "scrivere", "Creare categorie", "statistica", "facile", "Trasforma le etichette rosso, blu, rosso in dati categoriali e conta le categorie.", "", `c = categorical({"rosso","blu","rosso"});\nconteggi = countcats(c);`, "categorical conserva le etichette come livelli discreti.");
  add("B64", "scrivere", "Matrice di covarianza", "statistica", "facile", "Calcola la matrice di covarianza delle colonne della matrice X.", "", `C = cov(X);`, "Ogni colonna è trattata come una variabile.");
  add("B65", "scrivere", "Matrice di correlazione", "statistica", "facile", "Calcola la matrice di correlazione delle colonne della matrice X.", "", `R = corrcoef(X);`, "corrcoef standardizza le relazioni lineari nell’intervallo da -1 a 1.");
  add("B66", "scrivere", "Standardizzare una matrice", "statistica", "facile", "Standardizza separatamente le colonne di X con lo z-score.", "", `Z = zscore(X,0,1);`, "La dimensione 1 centra e scala ogni colonna.");
  add("B67", "scrivere", "Deviazioni standard per colonna", "statistica", "facile", "Calcola la deviazione standard campionaria di ogni colonna di X.", "", `s = std(X,0,1);`, "Il flag 0 usa la normalizzazione campionaria e la dimensione 1 opera per colonne.");
  add("B68", "scrivere", "Autovalori e autovettori", "matrici", "medio", "Calcola autovettori V e matrice diagonale degli autovalori D di A, poi verifica A*V=V*D.", "", `[V,D] = eig(A);\nerrore = norm(A*V-V*D);`, "Ogni colonna di V è associata all’elemento corrispondente sulla diagonale di D.");
  add("B69", "scrivere", "Identità 5×5", "matrici", "facile", "Crea una matrice identità 5×5.", "", `I = eye(5);`, "eye(n) crea una matrice quadrata n×n.");
  add("B70", "scrivere", "Estrarre la diagonale", "matrici", "facile", "Estrai la diagonale principale della matrice A in un vettore colonna.", "", `d = diag(A);`, "Con una matrice in ingresso, diag estrae la diagonale.");
  add("B71", "scrivere", "Verificare una matrice magica", "matrici", "facile", "Crea magic(4) e calcola le somme di tutte le righe e colonne.", "", `M = magic(4);\nsRighe = sum(M,2);\nsColonne = sum(M,1);`, "Tutti i valori di sRighe e sColonne devono coincidere.");
  add("B72", "scrivere", "Interpolazione lineare fitta", "interpolazione", "medio", "Dati x e y, crea 200 punti tra gli estremi e interpolali linearmente; poi disegna dati e curva con legenda.", "", `xq = linspace(min(x),max(x),200);\nyq = interp1(x,y,xq,"linear");\nplot(x,y,"o",xq,yq,"-");\nlegend("dati","interp1 lineare");`, "La griglia fitta rende visibile il tratto lineare fra ciascuna coppia di dati.");
  add("B73", "scrivere", "Interpolazione spline", "interpolazione", "medio", "Dati x e y, valuta una spline cubica nei punti xq e visualizzala insieme ai dati.", "", `yq = spline(x,y,xq);\nplot(x,y,"o",xq,yq,"-");\nlegend("dati","spline");`, "spline produce un valore interpolato per ogni elemento di xq.");
  add("B74", "scrivere", "Confrontare spline e pchip", "interpolazione", "medio", "Dati x, y e xq, calcola pchip e spline e confrontali nello stesso grafico con legenda.", "", `yp = pchip(x,y,xq);\nys = spline(x,y,xq);\nplot(x,y,"o",xq,yp,"-",xq,ys,"--");\nlegend("dati","pchip","spline");`, "Il confronto mostra la conservazione della forma di pchip e la maggiore regolarità della spline.");
  add("B75", "scrivere", "Trovare uno zero", "nonlineare", "facile", "Trova lo zero positivo di cos(x)-x nell’intervallo [0,1] e controlla il residuo.", "", `f = @(x) cos(x)-x;\nr = fzero(f,[0 1]);\nresiduo = abs(f(r));`, "f cambia segno nell’intervallo e il residuo deve risultare vicino a zero.");
  add("B76", "scrivere", "Risolvere un sistema non lineare", "nonlineare", "difficile", "Risolvi x1²+x2²=1 e x1=x2 partendo da [0.7;0.7], poi controlla i residui.", "", `F = @(x) [x(1)^2+x(2)^2-1; x(1)-x(2)];\n[x,fval] = fsolve(F,[0.7;0.7]);\nresiduo = norm(fval);`, "La soluzione positiva è circa [0.7071;0.7071]; fsolve richiede gli strumenti di ottimizzazione appropriati.");
  add("B77", "scrivere", "Minimo senza derivate", "ottimizzazione", "medio", "Trova con fminsearch il minimo di (x-4)^2+2 partendo da x0=0 e restituisci anche il valore minimo.", "", `f = @(x) (x-4).^2+2;\n[xmin,fmin] = fminsearch(f,0);`, "Il risultato deve essere vicino a xmin=4 e fmin=2.");
  add("B78", "scrivere", "Minimo con fminunc", "ottimizzazione", "medio", "Trova con fminunc il minimo di (x+1)^2+3 partendo da x0=0 e restituisci anche il valore minimo.", "", `f = @(x) (x+1).^2+3;\n[xmin,fmin] = fminunc(f,0);`, "Il risultato deve essere vicino a xmin=-1 e fmin=3; il comando richiede gli strumenti di ottimizzazione appropriati.");

  data.commandAreas = commandAreas;
  data.commandCards = commandCards;
}());
