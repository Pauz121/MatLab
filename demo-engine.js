(function () {
  "use strict";

  const data = window.MATLAB_STUDY_DATA;
  const demos = data?.commandDemos || [];
  const demoByCommand = new Map(demos.map((item) => [item.command, item]));
  const states = new WeakMap();

  const escapeHTML = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const fmt = (value, digits = 4) => {
    if (!Number.isFinite(value)) return String(value);
    if (Math.abs(value) < 1e-10) return "0";
    const rounded = Number(value.toFixed(digits));
    return String(rounded);
  };

  function parseVector(value, label = "vettore") {
    const values = String(value).trim().split(/[\s,]+/).filter(Boolean).map(Number);
    if (!values.length || values.some((item) => !Number.isFinite(item))) {
      throw new Error(`Inserisci ${label} con numeri separati da virgole.`);
    }
    return values;
  }

  function parseLabels(value) {
    const labels = String(value).split(",").map((item) => item.trim()).filter(Boolean);
    if (!labels.length) throw new Error("Inserisci almeno una categoria.");
    return labels;
  }

  function parseMatrix(value, label = "matrice") {
    const rows = String(value).trim().split(/[;\n]+/).filter(Boolean)
      .map((row) => row.trim().split(/[\s,]+/).filter(Boolean).map(Number));
    if (!rows.length || rows.some((row) => !row.length || row.some((item) => !Number.isFinite(item)))) {
      throw new Error(`Inserisci la ${label} separando le righe con ;`);
    }
    if (rows.some((row) => row.length !== rows[0].length)) {
      throw new Error("Tutte le righe della matrice devono avere la stessa lunghezza.");
    }
    return rows;
  }

  const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
  const sampleVar = (values) => {
    if (values.length < 2) throw new Error("Servono almeno due dati per varianza e deviazione standard campionarie.");
    const m = mean(values);
    return values.reduce((sum, value) => sum + (value - m) ** 2, 0) / (values.length - 1);
  };
  const sampleStd = (values) => Math.sqrt(sampleVar(values));

  function quantile(values, p) {
    const sorted = [...values].sort((a, b) => a - b);
    const position = clamp(p, 0, 100) / 100 * (sorted.length - 1);
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    const fraction = position - lower;
    return sorted[lower] * (1 - fraction) + sorted[upper] * fraction;
  }

  function identity(n) {
    return Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => row === col ? 1 : 0));
  }

  function transpose(A) {
    return A[0].map((_, col) => A.map((row) => row[col]));
  }

  function multiply(A, B) {
    if (A[0].length !== B.length) throw new Error("Dimensioni incompatibili per il prodotto matriciale.");
    return A.map((row) => B[0].map((_, col) => row.reduce((sum, value, k) => sum + value * B[k][col], 0)));
  }

  function determinant(A) {
    if (A.length !== A[0].length) throw new Error("det richiede una matrice quadrata.");
    if (A.length === 1) return A[0][0];
    if (A.length === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    return A[0].reduce((sum, value, col) => {
      const minor = A.slice(1).map((row) => row.filter((_, index) => index !== col));
      return sum + (col % 2 ? -1 : 1) * value * determinant(minor);
    }, 0);
  }

  function rankWithPivots(A) {
    const M = A.map((row) => [...row]);
    const pivots = [];
    let pivotRow = 0;
    for (let col = 0; col < M[0].length && pivotRow < M.length; col += 1) {
      let best = pivotRow;
      for (let row = pivotRow + 1; row < M.length; row += 1) {
        if (Math.abs(M[row][col]) > Math.abs(M[best][col])) best = row;
      }
      if (Math.abs(M[best][col]) < 1e-10) continue;
      [M[pivotRow], M[best]] = [M[best], M[pivotRow]];
      const pivot = M[pivotRow][col];
      for (let j = col; j < M[0].length; j += 1) M[pivotRow][j] /= pivot;
      for (let row = 0; row < M.length; row += 1) {
        if (row === pivotRow) continue;
        const factor = M[row][col];
        for (let j = col; j < M[0].length; j += 1) M[row][j] -= factor * M[pivotRow][j];
      }
      pivots.push([pivotRow, col]);
      pivotRow += 1;
    }
    return { rank: pivots.length, pivots, reduced: M };
  }

  function inverse(A) {
    if (A.length !== A[0].length) throw new Error("inv richiede una matrice quadrata.");
    const n = A.length;
    const M = A.map((row, index) => [...row, ...identity(n)[index]]);
    for (let col = 0; col < n; col += 1) {
      let pivot = col;
      for (let row = col + 1; row < n; row += 1) if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
      if (Math.abs(M[pivot][col]) < 1e-12) throw new Error("La matrice è singolare e non ha inversa.");
      [M[col], M[pivot]] = [M[pivot], M[col]];
      const divisor = M[col][col];
      M[col] = M[col].map((value) => value / divisor);
      for (let row = 0; row < n; row += 1) {
        if (row === col) continue;
        const factor = M[row][col];
        M[row] = M[row].map((value, index) => value - factor * M[col][index]);
      }
    }
    return M.map((row) => row.slice(n));
  }

  function solveLinear(A, b) {
    if (A.length !== A[0].length || b.length !== A.length) throw new Error("A deve essere quadrata e compatibile con b.");
    const n = A.length;
    const M = A.map((row, index) => [...row, b[index]]);
    for (let col = 0; col < n; col += 1) {
      let pivot = col;
      for (let row = col + 1; row < n; row += 1) if (Math.abs(M[row][col]) > Math.abs(M[pivot][col])) pivot = row;
      if (Math.abs(M[pivot][col]) < 1e-12) throw new Error("Sistema singolare o senza soluzione unica.");
      [M[col], M[pivot]] = [M[pivot], M[col]];
      for (let row = col + 1; row < n; row += 1) {
        const factor = M[row][col] / M[col][col];
        for (let j = col; j <= n; j += 1) M[row][j] -= factor * M[col][j];
      }
    }
    const x = Array(n).fill(0);
    for (let row = n - 1; row >= 0; row -= 1) {
      const known = M[row].slice(row + 1, n).reduce((sum, value, offset) => sum + value * x[row + 1 + offset], 0);
      x[row] = (M[row][n] - known) / M[row][row];
    }
    return x;
  }

  function luDecompose(A) {
    if (A.length !== A[0].length) throw new Error("lu richiede una matrice quadrata.");
    const n = A.length;
    const L = identity(n);
    const U = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i += 1) {
      for (let k = i; k < n; k += 1) {
        U[i][k] = A[i][k] - Array.from({ length: i }, (_, j) => L[i][j] * U[j][k]).reduce((a, b) => a + b, 0);
      }
      if (Math.abs(U[i][i]) < 1e-12) throw new Error("Pivot nullo: carica un esempio senza pivoting o cambia la matrice.");
      for (let k = i + 1; k < n; k += 1) {
        const known = Array.from({ length: i }, (_, j) => L[k][j] * U[j][i]).reduce((a, b) => a + b, 0);
        L[k][i] = (A[k][i] - known) / U[i][i];
      }
    }
    return { L, U };
  }

  function eigen2(A) {
    if (A.length !== 2 || A[0].length !== 2) throw new Error("La demo eig accetta una matrice 2×2.");
    const [a, b] = A[0];
    const [c, d] = A[1];
    const trace = a + d;
    const disc = trace ** 2 - 4 * determinant(A);
    if (disc < -1e-10) throw new Error("Questa demo visualizza solo autovalori reali.");
    const root = Math.sqrt(Math.max(0, disc));
    const values = [(trace + root) / 2, (trace - root) / 2];
    const vectors = values.map((lambda) => {
      let vector = Math.abs(b) > Math.abs(c) ? [b, lambda - a] : [lambda - d, c];
      if (Math.hypot(...vector) < 1e-10) vector = Math.abs(a - lambda) < Math.abs(d - lambda) ? [1, 0] : [0, 1];
      const length = Math.hypot(...vector);
      return vector.map((item) => item / length);
    });
    return { values, vectors };
  }

  function magicSquare(n) {
    n = Math.round(n);
    if (![3, 4, 5].includes(n)) throw new Error("La demo magic supporta n uguale a 3, 4 o 5.");
    if (n % 2 === 1) {
      const M = Array.from({ length: n }, () => Array(n).fill(0));
      let row = 0;
      let col = Math.floor(n / 2);
      for (let value = 1; value <= n * n; value += 1) {
        M[row][col] = value;
        const nextRow = (row - 1 + n) % n;
        const nextCol = (col + 1) % n;
        if (M[nextRow][nextCol]) row = (row + 1) % n;
        else { row = nextRow; col = nextCol; }
      }
      return M;
    }
    const M = Array.from({ length: n }, (_, row) => Array.from({ length: n }, (_, col) => row * n + col + 1));
    const max = n * n + 1;
    for (let row = 0; row < n; row += 1) for (let col = 0; col < n; col += 1) {
      if (row % 4 === col % 4 || (row % 4) + (col % 4) === 3) M[row][col] = max - M[row][col];
    }
    return M;
  }

  function vectorGrid(values, options = {}) {
    const selected = new Set(options.selected || []);
    const colors = options.colors || [];
    return `<div class="demo-vector" role="img" aria-label="${escapeHTML(options.label || "Vettore")}">${values.map((value, index) => `
      <span class="demo-cell ${selected.has(index) ? "is-selected" : ""}" style="--cell-hue:${colors[index] ?? (205 + index * 27) % 360}">
        <small>${index + 1}</small><strong>${escapeHTML(fmt(value))}</strong>
      </span>`).join("")}</div>`;
  }

  function matrixGrid(matrix, options = {}) {
    const highlighted = new Set((options.highlighted || []).map(([row, col]) => `${row}-${col}`));
    const rows = matrix.length;
    const cols = matrix[0].length;
    return `<div class="demo-matrix-wrap"><span class="matrix-bracket" aria-hidden="true">[</span><div class="demo-matrix" style="--matrix-cols:${cols}" role="img" aria-label="${escapeHTML(options.label || `${rows} per ${cols}`)}">${matrix.map((row, r) => row.map((value, c) => `
      <span class="demo-cell ${highlighted.has(`${r}-${c}`) ? "is-selected" : ""} ${options.lower && c <= r ? "is-lower" : ""} ${options.upper && c >= r ? "is-upper" : ""}">${escapeHTML(fmt(value))}</span>`).join("")).join("")}</div><span class="matrix-bracket" aria-hidden="true">]</span></div>`;
  }

  function barChart(values, options = {}) {
    const width = 520;
    const height = 190;
    const pad = 28;
    const min = Math.min(0, ...values);
    const max = Math.max(0, ...values);
    const span = max - min || 1;
    const base = pad + (max / span) * (height - pad * 2);
    const gap = (width - pad * 2) / values.length;
    const selected = new Set(options.selected || []);
    return `<svg class="demo-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHTML(options.label || "Grafico dei valori")}">
      <line x1="${pad}" x2="${width - pad}" y1="${base}" y2="${base}" class="chart-axis" />
      ${values.map((value, index) => {
        const y = pad + ((max - value) / span) * (height - pad * 2);
        const barY = Math.min(y, base);
        const barH = Math.max(2, Math.abs(base - y));
        return `<rect x="${pad + index * gap + gap * 0.16}" y="${barY}" width="${gap * 0.68}" height="${barH}" rx="4" class="chart-bar ${selected.has(index) ? "is-selected" : ""}" />
          <text x="${pad + index * gap + gap / 2}" y="${height - 7}" text-anchor="middle">${index + 1}</text>`;
      }).join("")}
    </svg>`;
  }

  function lineChart(series, options = {}) {
    const width = 560;
    const height = 240;
    const pad = 36;
    const all = series.flatMap((item) => item.points);
    const xs = all.map((point) => point[0]);
    const ys = all.map((point) => point[1]);
    let minX = Math.min(...xs);
    let maxX = Math.max(...xs);
    let minY = Math.min(...ys, options.includeZero ? 0 : Infinity);
    let maxY = Math.max(...ys, options.includeZero ? 0 : -Infinity);
    if (minX === maxX) { minX -= 1; maxX += 1; }
    if (minY === maxY) { minY -= 1; maxY += 1; }
    const sx = (x) => pad + (x - minX) / (maxX - minX) * (width - pad * 2);
    const sy = (y) => height - pad - (y - minY) / (maxY - minY) * (height - pad * 2);
    const xAxisY = clamp(sy(0), pad, height - pad);
    const yAxisX = clamp(sx(0), pad, width - pad);
    return `<svg class="demo-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHTML(options.label || "Grafico")}">
      <line x1="${pad}" x2="${width - pad}" y1="${xAxisY}" y2="${xAxisY}" class="chart-axis" />
      <line x1="${yAxisX}" x2="${yAxisX}" y1="${pad}" y2="${height - pad}" class="chart-axis" />
      ${series.map((item, index) => {
        const points = item.points.map(([x, y]) => `${sx(x)},${sy(y)}`).join(" ");
        const line = item.line === false ? "" : `<polyline points="${points}" class="chart-line series-${index} ${item.dashed ? "is-dashed" : ""}" />`;
        const dots = item.points.filter((_, pointIndex) => item.showAll || pointIndex % Math.max(1, Math.floor(item.points.length / 18)) === 0)
          .map(([x, y]) => `<circle cx="${sx(x)}" cy="${sy(y)}" r="${item.radius || 4}" class="chart-point series-${index}" />`).join("");
        return line + dots;
      }).join("")}
      ${(options.markers || []).map((marker) => `<circle cx="${sx(marker.x)}" cy="${sy(marker.y)}" r="7" class="chart-marker" /><text x="${sx(marker.x) + 9}" y="${sy(marker.y) - 9}" class="chart-label">${escapeHTML(marker.label || "")}</text>`).join("")}
    </svg>`;
  }

  function histogramChart(values, bins) {
    const min = Math.min(...values);
    const max = Math.max(...values);
    const width = max - min || 1;
    const counts = Array(bins).fill(0);
    values.forEach((value) => counts[Math.min(bins - 1, Math.floor((value - min) / width * bins))] += 1);
    return { counts, html: barChart(counts, { label: `Istogramma con ${bins} intervalli` }), min, max };
  }

  const parameter = (value) => `<mark>${escapeHTML(value)}</mark>`;
  const commandLine = (name, args) => `<span>${escapeHTML(name)}</span>(${args.map(parameter).join(", ")})`;
  const resultValue = (label, value) => `<div class="demo-result-value"><small>${escapeHTML(label)}</small><strong>${escapeHTML(value)}</strong></div>`;

  function covariance(x, y) {
    if (x.length !== y.length || x.length < 2) throw new Error("Le due variabili devono avere la stessa lunghezza e almeno due dati.");
    const mx = mean(x);
    const my = mean(y);
    return x.reduce((sum, value, index) => sum + (value - mx) * (y[index] - my), 0) / (x.length - 1);
  }

  function polynomialFit(x, y, degree) {
    if (x.length !== y.length || x.length <= degree) throw new Error("Servono più punti del grado scelto e x,y della stessa lunghezza.");
    const X = x.map((value) => Array.from({ length: degree + 1 }, (_, index) => value ** (degree - index)));
    const Xt = transpose(X);
    return solveLinear(multiply(Xt, X), multiply(Xt, y.map((value) => [value])).map((row) => row[0]));
  }

  function polyval(coefficients, x) {
    return coefficients.reduce((acc, coefficient) => acc * x + coefficient, 0);
  }

  function naturalSpline(x, y, samples = 100) {
    if (x.length !== y.length || x.length < 3) throw new Error("Servono almeno tre nodi x,y della stessa lunghezza.");
    for (let i = 1; i < x.length; i += 1) if (x[i] <= x[i - 1]) throw new Error("I nodi x devono essere strettamente crescenti.");
    const n = x.length - 1;
    const a = [...y];
    const h = Array.from({ length: n }, (_, i) => x[i + 1] - x[i]);
    const alpha = Array(n + 1).fill(0);
    for (let i = 1; i < n; i += 1) alpha[i] = 3 / h[i] * (a[i + 1] - a[i]) - 3 / h[i - 1] * (a[i] - a[i - 1]);
    const l = Array(n + 1).fill(0); const mu = Array(n + 1).fill(0); const z = Array(n + 1).fill(0);
    const c = Array(n + 1).fill(0); const b = Array(n).fill(0); const d = Array(n).fill(0);
    l[0] = 1;
    for (let i = 1; i < n; i += 1) {
      l[i] = 2 * (x[i + 1] - x[i - 1]) - h[i - 1] * mu[i - 1];
      mu[i] = h[i] / l[i];
      z[i] = (alpha[i] - h[i - 1] * z[i - 1]) / l[i];
    }
    l[n] = 1;
    for (let j = n - 1; j >= 0; j -= 1) {
      c[j] = z[j] - mu[j] * c[j + 1];
      b[j] = (a[j + 1] - a[j]) / h[j] - h[j] * (c[j + 1] + 2 * c[j]) / 3;
      d[j] = (c[j + 1] - c[j]) / (3 * h[j]);
    }
    return Array.from({ length: samples + 1 }, (_, index) => {
      const q = x[0] + (x[n] - x[0]) * index / samples;
      let segment = n - 1;
      for (let i = 0; i < n; i += 1) if (q <= x[i + 1]) { segment = i; break; }
      const dx = q - x[segment];
      return [q, a[segment] + b[segment] * dx + c[segment] * dx ** 2 + d[segment] * dx ** 3];
    });
  }

  function pchipCurve(x, y, samples = 100) {
    if (x.length !== y.length || x.length < 3) throw new Error("Servono almeno tre nodi x,y della stessa lunghezza.");
    const n = x.length;
    const h = Array.from({ length: n - 1 }, (_, i) => x[i + 1] - x[i]);
    if (h.some((value) => value <= 0)) throw new Error("I nodi x devono essere strettamente crescenti.");
    const delta = h.map((value, i) => (y[i + 1] - y[i]) / value);
    const slopes = Array(n).fill(0);
    slopes[0] = delta[0]; slopes[n - 1] = delta[n - 2];
    for (let i = 1; i < n - 1; i += 1) {
      if (delta[i - 1] * delta[i] <= 0) slopes[i] = 0;
      else {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        slopes[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i]);
      }
    }
    return Array.from({ length: samples + 1 }, (_, index) => {
      const q = x[0] + (x[n - 1] - x[0]) * index / samples;
      let i = n - 2;
      for (let j = 0; j < n - 1; j += 1) if (q <= x[j + 1]) { i = j; break; }
      const t = (q - x[i]) / h[i];
      const h00 = 2 * t ** 3 - 3 * t ** 2 + 1;
      const h10 = t ** 3 - 2 * t ** 2 + t;
      const h01 = -2 * t ** 3 + 3 * t ** 2;
      const h11 = t ** 3 - t ** 2;
      return [q, h00 * y[i] + h10 * h[i] * slopes[i] + h01 * y[i + 1] + h11 * h[i] * slopes[i + 1]];
    });
  }

  function compute(command, values) {
    const vector = () => parseVector(values.a);
    const matrix = () => parseMatrix(values.a);

    if (["sum", "sort", "max", "min", "mean", "median", "mode", "var", "std", "zscore"].includes(command)) {
      const x = vector();
      const colors = x.map((_, index) => (205 + index * 37) % 360);
      if (command === "sum") {
        const total = x.reduce((a, b) => a + b, 0);
        return { input: vectorGrid(x, { selected: x.map((_, i) => i), colors }), command: commandLine("sum", ["x"]), output: resultValue("somma", fmt(total)), interpretation: `${x.map(fmt).join(" + ")} = ${fmt(total)}. Ogni elemento contribuisce al risultato.` };
      }
      if (command === "sort") {
        const indexed = x.map((value, index) => ({ value, color: colors[index] })).sort((a, b) => a.value - b.value);
        return { input: vectorGrid(x, { colors }), command: commandLine("sort", ["x"]), output: vectorGrid(indexed.map((item) => item.value), { colors: indexed.map((item) => item.color), label: "Vettore ordinato" }), interpretation: "I valori cambiano posizione, non valore: il colore permette di seguirli durante il riordinamento." };
      }
      if (command === "max" || command === "min") {
        const target = command === "max" ? Math.max(...x) : Math.min(...x);
        const index = x.indexOf(target);
        return { input: vectorGrid(x, { selected: [index], colors }), command: `[m, idx] = ${commandLine(command, ["x"])}`, output: `${resultValue(command, fmt(target))}${resultValue("indice", String(index + 1))}`, interpretation: `La prima occorrenza di ${fmt(target)} è nella posizione MATLAB ${index + 1}.` };
      }
      if (command === "mean") {
        const result = mean(x);
        return { input: `${vectorGrid(x)}${barChart(x)}`, command: commandLine("mean", ["x"]), output: resultValue("media", fmt(result)), interpretation: `La somma ${fmt(x.reduce((a, b) => a + b, 0))} viene divisa per ${x.length}.` };
      }
      if (command === "median") {
        const sorted = [...x].sort((a, b) => a - b);
        const result = quantile(x, 50);
        const middle = sorted.length % 2 ? [Math.floor(sorted.length / 2)] : [sorted.length / 2 - 1, sorted.length / 2];
        return { input: vectorGrid(x), command: commandLine("median", ["x"]), output: `${vectorGrid(sorted, { selected: middle, label: "Dati ordinati" })}${resultValue("mediana", fmt(result))}`, interpretation: "La mediana guarda la posizione centrale dopo l’ordinamento, quindi resiste meglio ai valori estremi." };
      }
      if (command === "mode") {
        const counts = new Map(); x.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
        const entries = [...counts.entries()].sort((a, b) => a[0] - b[0]);
        const maxCount = Math.max(...entries.map((entry) => entry[1]));
        const result = entries.find((entry) => entry[1] === maxCount)[0];
        return { input: vectorGrid(x), command: commandLine("mode", ["x"]), output: `${barChart(entries.map((entry) => entry[1]), { selected: [entries.findIndex((entry) => entry[0] === result)], label: "Frequenze" })}${resultValue("moda", fmt(result))}`, interpretation: `${fmt(result)} compare ${maxCount} volte, più di ogni altro valore.` };
      }
      const m = mean(x);
      const variance = sampleVar(x);
      if (command === "var") return { input: `${vectorGrid(x)}${barChart(x.map((value) => (value - m) ** 2), { label: "Scarti quadratici" })}`, command: commandLine("var", ["x"]), output: resultValue("varianza campionaria", fmt(variance)), interpretation: `Media ${fmt(m)}; la somma degli scarti quadratici viene divisa per n−1=${x.length - 1}.` };
      if (command === "std") return { input: `${vectorGrid(x)}${barChart(x, { label: "Dati originali" })}`, command: commandLine("std", ["x"]), output: `${resultValue("deviazione standard", fmt(Math.sqrt(variance)))}${resultValue("√var", `√${fmt(variance)}`)}`, interpretation: "La radice della varianza riporta la dispersione nelle unità originali." };
      const s = Math.sqrt(variance);
      if (s < 1e-12) throw new Error("zscore non è informativo per dati tutti uguali: std è zero.");
      const z = x.map((value) => (value - m) / s);
      return { input: `${vectorGrid(x)}${resultValue("media", fmt(m))}${resultValue("std", fmt(s))}`, command: commandLine("zscore", ["x"]), output: `${vectorGrid(z, { label: "Dati standardizzati" })}${barChart(z, { label: "Z-score" })}`, interpretation: `Ogni valore diventa (x−${fmt(m)})/${fmt(s)}. La nuova media è ${fmt(mean(z))}.` };
    }

    if (command === "dot") {
      const a = parseVector(values.a, "a"); const b = parseVector(values.b, "b");
      if (a.length !== b.length) throw new Error("a e b devono avere la stessa lunghezza.");
      const products = a.map((value, index) => value * b[index]);
      const total = products.reduce((sum, value) => sum + value, 0);
      return { input: `<div class="demo-pair">${vectorGrid(a, { label: "Vettore a" })}${vectorGrid(b, { label: "Vettore b" })}</div>`, command: commandLine("dot", ["a", "b"]), output: `${vectorGrid(products, { selected: products.map((_, i) => i), label: "Prodotti componente per componente" })}${resultValue("somma dei prodotti", fmt(total))}`, interpretation: `${products.map(fmt).join(" + ")} = ${fmt(total)}.` };
    }

    if (command === "norm") {
      const x = vector(); const squares = x.map((value) => value ** 2); const result = Math.sqrt(squares.reduce((a, b) => a + b, 0));
      const arrow = x.length === 2 ? lineChart([{ points: [[0, 0], [x[0], x[1]]], showAll: true }], { includeZero: true, markers: [{ x: x[0], y: x[1], label: `‖x‖=${fmt(result)}` }], label: "Vettore come freccia" }) : barChart(x, { label: "Componenti del vettore" });
      return { input: `${vectorGrid(x)}${arrow}`, command: commandLine("norm", ["x"]), output: `${vectorGrid(squares, { label: "Quadrati" })}${resultValue("norma 2", fmt(result))}`, interpretation: `√(${squares.map(fmt).join(" + ")}) = ${fmt(result)}.` };
    }

    if (["det", "rank", "inv", "lu", "eig"].includes(command)) {
      const A = matrix();
      if (command === "det") {
        const result = determinant(A);
        const formula = A.length === 2 ? `${fmt(A[0][0])}·${fmt(A[1][1])} − ${fmt(A[0][1])}·${fmt(A[1][0])}` : "sviluppo per minori";
        return { input: matrixGrid(A, { label: "Matrice A" }), command: commandLine("det", ["A"]), output: resultValue("det(A)", fmt(result)), interpretation: `${formula} = ${fmt(result)}. ${Math.abs(result) < 1e-10 ? "La matrice è singolare." : "La matrice è invertibile."}` };
      }
      if (command === "rank") {
        const result = rankWithPivots(A);
        return { input: matrixGrid(A, { highlighted: result.pivots, label: "Matrice A con pivot" }), command: commandLine("rank", ["A"]), output: `${matrixGrid(result.reduced, { highlighted: result.pivots, label: "Forma ridotta" })}${resultValue("rango", String(result.rank))}`, interpretation: `Sono state trovate ${result.rank} posizioni pivot, quindi ${result.rank} direzioni indipendenti.` };
      }
      if (command === "inv") {
        const B = inverse(A); const I = multiply(A, B);
        return { input: matrixGrid(A, { label: "A" }), command: commandLine("inv", ["A"]), output: `<div class="demo-matrix-equation">${matrixGrid(B, { label: "A inversa" })}<span>→ A·A⁻¹ =</span>${matrixGrid(I, { highlighted: I.map((_, i) => [i, i]), label: "Identità" })}</div>`, interpretation: "Il prodotto ricostruisce l’identità: gli arrotondamenti molto piccoli sono mostrati come zero." };
      }
      if (command === "lu") {
        const result = luDecompose(A);
        return { input: matrixGrid(A, { label: "A" }), command: `[L,U] = ${commandLine("lu", ["A"])}`, output: `<div class="demo-matrix-equation">${matrixGrid(result.L, { lower: true, label: "L triangolare inferiore" })}<span>×</span>${matrixGrid(result.U, { upper: true, label: "U triangolare superiore" })}</div>`, interpretation: "L contiene i moltiplicatori sotto la diagonale; U è il risultato dell’eliminazione verso l’alto." };
      }
      const eig = eigen2(A);
      const vectorSeries = eig.vectors.map((v, index) => ({ points: [[0, 0], [v[0] * eig.values[index], v[1] * eig.values[index]]], showAll: true }));
      return { input: matrixGrid(A, { label: "Trasformazione A" }), command: `[V,D] = ${commandLine("eig", ["A"])}`, output: `${matrixGrid([[eig.values[0], 0], [0, eig.values[1]]], { highlighted: [[0, 0], [1, 1]], label: "D" })}${lineChart(vectorSeries, { includeZero: true, label: "Direzioni degli autovettori scalate da λ" })}`, interpretation: `Autovalori λ₁=${fmt(eig.values[0])}, λ₂=${fmt(eig.values[1])}. Le frecce restano sulle direzioni proprie.` };
    }

    if (command === "A\\b") {
      const A = matrix(); const b = parseVector(values.b, "b"); const x = solveLinear(A, b); const reconstructed = multiply(A, x.map((value) => [value])).map((row) => row[0]);
      const residual = Math.hypot(...reconstructed.map((value, index) => value - b[index]));
      return { input: `<div class="demo-matrix-equation">${matrixGrid(A, { label: "A" })}<span>· x =</span>${vectorGrid(b, { label: "b" })}</div>`, command: `x = A \\ b`, output: `<div class="demo-matrix-equation">${resultValue("x", `[${x.map(fmt).join("; ")}]`)}<span>A·x →</span>${vectorGrid(reconstructed, { label: "b ricostruito" })}</div>`, interpretation: `Residuo ‖A·x−b‖ = ${fmt(residual, 6)}. Il pivoting parziale evita di costruire inv(A).` };
    }

    if (command === "eye") {
      const n = clamp(Math.round(Number(values.n)), 1, 7); const I = identity(n);
      return { input: resultValue("dimensione", `${n}×${n}`), command: commandLine("eye", [String(n)]), output: matrixGrid(I, { highlighted: I.map((_, i) => [i, i]), label: "Matrice identità" }), interpretation: "Gli 1 evidenziati formano la diagonale; tutti gli altri elementi sono 0." };
    }

    if (command === "diag") {
      const isMatrix = /[;\n]/.test(values.a);
      if (isMatrix) {
        const A = matrix(); const diagonal = A.slice(0, Math.min(A.length, A[0].length)).map((row, index) => row[index]);
        return { input: matrixGrid(A, { highlighted: diagonal.map((_, i) => [i, i]), label: "Matrice A" }), command: commandLine("diag", ["A"]), output: vectorGrid(diagonal, { selected: diagonal.map((_, i) => i), label: "Diagonale estratta" }), interpretation: "Con una matrice in ingresso, diag estrae gli elementi A(i,i)." };
      }
      const x = vector(); const D = x.map((value, row) => x.map((_, col) => row === col ? value : 0));
      return { input: vectorGrid(x), command: commandLine("diag", ["x"]), output: matrixGrid(D, { highlighted: x.map((_, i) => [i, i]), label: "Matrice diagonale" }), interpretation: "Con un vettore in ingresso, diag colloca ogni elemento nella posizione (i,i)." };
    }

    if (command === "magic") {
      const n = Number(values.n); const M = magicSquare(n); const sums = M.map((row) => row.reduce((a, b) => a + b, 0)); const constant = sums[0];
      return { input: resultValue("ordine", `${n}×${n}`), command: commandLine("magic", [String(n)]), output: `${matrixGrid(M, { label: "Matrice magica" })}${resultValue("somma comune", fmt(constant))}`, interpretation: `Ogni riga, colonna e diagonale principale somma ${fmt(constant)}.` };
    }

    if (command === "cov" || command === "corrcoef") {
      const x = parseVector(values.a, "x"); const y = parseVector(values.b, "y");
      const covxy = covariance(x, y); const vx = sampleVar(x); const vy = sampleVar(y); const corr = covxy / Math.sqrt(vx * vy);
      const output = command === "cov" ? [[vx, covxy], [covxy, vy]] : [[1, corr], [corr, 1]];
      return { input: `${lineChart([{ points: x.map((value, i) => [value, y[i]]), line: false, showAll: true }], { label: "Relazione tra x e y" })}<div class="demo-pair">${vectorGrid(x, { label: "x" })}${vectorGrid(y, { label: "y" })}</div>`, command: commandLine(command, ["x", "y"]), output: matrixGrid(output, { highlighted: [[0, 1], [1, 0]], label: command === "cov" ? "Matrice di covarianza" : "Matrice di correlazione" }), interpretation: command === "cov" ? `Covarianza ${fmt(covxy)}: ${covxy >= 0 ? "le variabili tendono a crescere insieme" : "una cresce mentre l’altra diminuisce"}.` : `Correlazione ${fmt(corr)}: il segno dà il verso, il valore assoluto la forza lineare.` };
    }

    if (["rand", "randi", "randn"].includes(command)) {
      const [rows, cols] = parseVector(values.shape, "dimensioni").map((value) => clamp(Math.round(value), 1, 8));
      if (!rows || !cols) throw new Error("Scrivi dimensioni come 3,4.");
      const generated = Array.from({ length: rows }, () => Array.from({ length: cols }, () => {
        if (command === "rand") return Number(values.min) + (Number(values.max) - Number(values.min)) * Math.random();
        if (command === "randi") return Math.floor(Number(values.min) + Math.random() * (Number(values.max) - Number(values.min) + 1));
        const u1 = Math.max(Math.random(), 1e-12); const u2 = Math.random();
        return Number(values.mean) + Number(values.std) * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      }));
      const flat = generated.flat(); const args = command === "randn" ? [`${rows}`, `${cols}`] : [`${rows}`, `${cols}`];
      const interval = command === "randn" ? `μ=${values.mean}, σ=${values.std}` : `[${values.min}, ${values.max}]`;
      return { input: `${resultValue("dimensioni", `${rows}×${cols}`)}${resultValue(command === "randn" ? "parametri" : "intervallo", interval)}`, command: command === "rand" ? `${parameter(values.min)} + (${parameter(values.max)}−${parameter(values.min)})·${commandLine("rand", args)}` : command === "randi" ? commandLine("randi", [`[${values.min} ${values.max}]`, `${rows}`, `${cols}`]) : `${parameter(values.mean)} + ${parameter(values.std)}·${commandLine("randn", args)}`, output: `${matrixGrid(generated, { label: `${command} generato` })}${histogramChart(flat, Math.min(7, Math.max(3, Math.round(Math.sqrt(flat.length))))).html}`, interpretation: `Nuovo campione generato. Media osservata ${fmt(mean(flat))}${flat.length > 1 ? `, std osservata ${fmt(sampleStd(flat))}` : ""}.` };
    }

    if (command === "prctile") {
      const x = vector(); const p = clamp(Number(values.p), 0, 100); const q = quantile(x, p); const sorted = [...x].sort((a, b) => a - b); const selected = sorted.map((value, index) => value <= q ? index : -1).filter((index) => index >= 0);
      return { input: vectorGrid(sorted, { selected, label: "Dati ordinati" }), command: commandLine("prctile", ["x", String(p)]), output: `${resultValue(`percentile ${fmt(p)}%`, fmt(q))}${barChart(sorted, { selected })}`, interpretation: `La soglia ${fmt(q)} separa la parte bassa corrispondente al percentile richiesto.` };
    }

    if (command === "histogram") {
      const x = vector(); const bins = clamp(Math.round(Number(values.bins)), 2, 12); const histogram = histogramChart(x, bins);
      return { input: vectorGrid(x), command: commandLine("histogram", ["x", String(bins)]), output: `${histogram.html}${vectorGrid(histogram.counts, { label: "Conteggi per bin" })}`, interpretation: `Intervallo [${fmt(histogram.min)}, ${fmt(histogram.max)}] diviso in ${bins} parti; le altezze sono frequenze.` };
    }

    if (command === "categorical") {
      const labels = parseLabels(values.labels); const counts = new Map(); labels.forEach((label) => counts.set(label, (counts.get(label) || 0) + 1)); const entries = [...counts.entries()];
      return { input: `<div class="demo-categories">${labels.map((label) => `<span>${escapeHTML(label)}</span>`).join("")}</div>`, command: commandLine("categorical", ["etichette"]), output: `${barChart(entries.map((entry) => entry[1]), { label: "Conteggi delle categorie" })}<div class="demo-category-legend">${entries.map(([label, count]) => `<span><strong>${escapeHTML(label)}</strong> ${count}</span>`).join("")}</div>`, interpretation: `Sono state riconosciute ${entries.length} categorie distinte; le barre mostrano quante volte compaiono.` };
    }

    if (command === "plot") {
      const x = parseVector(values.a, "x"); const y = parseVector(values.b, "y"); if (x.length !== y.length) throw new Error("x e y devono avere la stessa lunghezza.");
      return { input: `<div class="demo-pair">${vectorGrid(x, { label: "x" })}${vectorGrid(y, { label: "y" })}</div>`, command: commandLine("plot", ["x", "y", "'o-'"]), output: lineChart([{ points: x.map((value, index) => [value, y[index]]), showAll: true }], { includeZero: true, label: "Grafico y rispetto a x" }), interpretation: `${x.length} coppie (x,y) diventano punti collegati nello stesso sistema di assi.` };
    }

    if (command === "polyfit") {
      const x = parseVector(values.a, "x"); const y = parseVector(values.b, "y"); const degree = clamp(Math.round(Number(values.degree)), 1, 3); const coefficients = polynomialFit(x, y, degree); const min = Math.min(...x); const max = Math.max(...x); const curve = Array.from({ length: 101 }, (_, i) => { const q = min + (max - min) * i / 100; return [q, polyval(coefficients, q)]; });
      return { input: lineChart([{ points: x.map((value, i) => [value, y[i]]), line: false, showAll: true }], { label: "Dati osservati" }), command: commandLine("polyfit", ["x", "y", String(degree)]), output: `${lineChart([{ points: curve }, { points: x.map((value, i) => [value, y[i]]), line: false, showAll: true }], { label: "Fit polinomiale" })}${resultValue("coefficienti p", `[${coefficients.map(fmt).join(" ")}]`)}`, interpretation: `Il grado ${degree} produce ${degree + 1} coefficienti e una curva che minimizza gli scarti quadratici.` };
    }

    if (command === "polyval") {
      const coefficients = parseVector(values.coeff, "coefficienti"); const x = vector(); const points = x.map((value) => [value, polyval(coefficients, value)]);
      return { input: `${vectorGrid(coefficients, { label: "Coefficienti dalla potenza più alta" })}${vectorGrid(x, { label: "Punti x" })}`, command: commandLine("polyval", ["p", "x"]), output: `${vectorGrid(points.map((point) => point[1]), { label: "Valori y" })}${lineChart([{ points, showAll: true }], { includeZero: true, label: "Polinomio valutato" })}`, interpretation: `Horner applica in sequenza i ${coefficients.length} coefficienti a ciascun valore x.` };
    }

    if (["interp1", "spline", "pchip"].includes(command)) {
      const x = parseVector(values.a, "x"); const y = parseVector(values.b, "y"); if (x.length !== y.length) throw new Error("x e y devono avere la stessa lunghezza.");
      let curve;
      if (command === "interp1") {
        curve = [];
        for (let i = 0; i < x.length - 1; i += 1) for (let k = 0; k < 25; k += 1) { const t = k / 25; curve.push([x[i] + t * (x[i + 1] - x[i]), y[i] + t * (y[i + 1] - y[i])]); }
        curve.push([x[x.length - 1], y[y.length - 1]]);
      } else if (command === "spline") curve = naturalSpline(x, y);
      else curve = pchipCurve(x, y);
      const method = command === "interp1" ? "'linear'" : command;
      return { input: lineChart([{ points: x.map((value, i) => [value, y[i]]), line: false, showAll: true }], { label: "Nodi dati" }), command: command === "interp1" ? commandLine("interp1", ["x", "y", "xq", method]) : commandLine(command, ["x", "y", "xq"]), output: lineChart([{ points: curve }, { points: x.map((value, i) => [value, y[i]]), line: false, showAll: true }], { label: `Interpolazione ${command}` }), interpretation: command === "interp1" ? "Ogni intervallo usa un segmento rettilineo." : command === "spline" ? "I tratti cubici si raccordano con elevata regolarità." : "Le pendenze vengono limitate per preservare meglio la forma locale." };
    }

    if (command === "fzero") {
      const fn = values.mode === "cosx" ? (x) => Math.cos(x) - x : (x) => x * x - 2; const [a0, b0] = parseVector(values.interval, "intervallo"); let a = a0; let b = b0; let fa = fn(a); let fb = fn(b); if (fa * fb > 0) throw new Error("La funzione deve cambiare segno nell’intervallo scelto.");
      for (let i = 0; i < 60; i += 1) { const middle = (a + b) / 2; const fm = fn(middle); if (fa * fm <= 0) { b = middle; fb = fm; } else { a = middle; fa = fm; } }
      const root = (a + b) / 2; const min = Math.min(a0, b0); const max = Math.max(a0, b0); const points = Array.from({ length: 121 }, (_, i) => { const x = min + (max - min) * i / 120; return [x, fn(x)]; });
      return { input: `${resultValue("intervallo", `[${fmt(a0)}, ${fmt(b0)}]`)}${lineChart([{ points }], { includeZero: true, label: "Funzione e asse x" })}`, command: commandLine("fzero", ["fun", `[${fmt(a0)} ${fmt(b0)}]`]), output: `${lineChart([{ points }], { includeZero: true, markers: [{ x: root, y: fn(root), label: `x=${fmt(root)}` }], label: "Zero trovato" })}${resultValue("radice", fmt(root))}`, interpretation: `Nel punto trovato f(x)=${fmt(fn(root), 8)}, quindi la curva interseca l’asse x.` };
    }

    if (command === "fsolve") {
      const start = parseVector(values.start, "stima iniziale"); if (start.length !== 2) throw new Error("Inserisci due componenti per la stima iniziale.");
      const F = values.mode === "sumdiff" ? (v) => [v[0] + v[1] - 2, v[0] - v[1]] : (v) => [v[0] ** 2 + v[1] ** 2 - 1, v[0] - v[1]];
      let x = [...start];
      for (let iter = 0; iter < 30; iter += 1) {
        const f = F(x); if (Math.hypot(...f) < 1e-10) break; const h = 1e-5;
        const J = [[(F([x[0] + h, x[1]])[0] - f[0]) / h, (F([x[0], x[1] + h])[0] - f[0]) / h], [(F([x[0] + h, x[1]])[1] - f[1]) / h, (F([x[0], x[1] + h])[1] - f[1]) / h]];
        const delta = solveLinear(J, f.map((value) => -value)); x = x.map((value, i) => value + delta[i]);
      }
      const residual = Math.hypot(...F(x));
      const t = Array.from({ length: 101 }, (_, i) => -1.4 + 2.8 * i / 100);
      const curves = values.mode === "sumdiff" ? [{ points: t.map((v) => [v, 2 - v]) }, { points: t.map((v) => [v, v]), dashed: true }] : [{ points: t.map((v) => [v, Math.sqrt(Math.max(0, 1 - v * v))]) }, { points: t.map((v) => [v, v]), dashed: true }];
      return { input: `${resultValue("stima iniziale", `[${start.map(fmt).join(", ")}]`)}${lineChart(curves, { includeZero: true, label: "Curve delle due equazioni" })}`, command: commandLine("fsolve", ["F", "x0"]), output: `${lineChart(curves, { includeZero: true, markers: [{ x: x[0], y: x[1], label: "soluzione" }], label: "Intersezione trovata" })}${resultValue("x", `[${x.map(fmt).join("; ")}]`)}`, interpretation: `Entrambi i residui hanno norma ${fmt(residual, 8)}: il punto soddisfa simultaneamente le due equazioni.` };
    }

    if (command === "fminsearch" || command === "fminunc") {
      const mode = values.mode; const fn = mode === "quad3" ? (x) => (x - 3) ** 2 + 1 : mode === "quad2" ? (x) => (x - 2) ** 2 + 5 : (x) => 0.15 * x * x + Math.sin(x) + 2;
      let x = Number(values.start); const path = [[x, fn(x)]];
      if (command === "fminsearch") {
        let step = 1;
        for (let i = 0; i < 45; i += 1) {
          const candidates = [x - step, x, x + step].map((value) => [value, fn(value)]).sort((a, b) => a[1] - b[1]);
          if (candidates[0][0] === x) step *= 0.55; else x = candidates[0][0]; path.push([x, fn(x)]); if (step < 1e-5) break;
        }
      } else {
        for (let i = 0; i < 55; i += 1) { const h = 1e-4; const gradient = (fn(x + h) - fn(x - h)) / (2 * h); x -= 0.18 * gradient; path.push([x, fn(x)]); if (Math.abs(gradient) < 1e-6) break; }
      }
      const minX = Math.min(-6, ...path.map((point) => point[0])) - 0.5; const maxX = Math.max(6, ...path.map((point) => point[0])) + 0.5; const curve = Array.from({ length: 151 }, (_, i) => { const q = minX + (maxX - minX) * i / 150; return [q, fn(q)]; });
      return { input: `${resultValue("punto iniziale", fmt(Number(values.start)))}${lineChart([{ points: curve }], { label: "Funzione obiettivo" })}`, command: commandLine(command, ["fun", "x0"]), output: `${lineChart([{ points: curve }, { points: path, dashed: true, showAll: true, radius: 2.5 }], { markers: [{ x, y: fn(x), label: "minimo" }], label: "Percorso verso il minimo" })}${resultValue("xmin", fmt(x))}${resultValue("fmin", fmt(fn(x)))}`, interpretation: command === "fminsearch" ? "La ricerca confronta punti vicini senza usare derivate e si restringe attorno a un minimo locale." : "La pendenza numerica guida ogni passo verso un punto in cui il gradiente è quasi zero." };
    }

    throw new Error(`Demo non configurata per ${command}.`);
  }

  function fieldHTML(field) {
    const common = `data-demo-field="${escapeHTML(field.key)}"`;
    if (field.control === "select") return `<label><span>${escapeHTML(field.label)}</span><select ${common}>${field.options.map((option) => `<option value="${escapeHTML(option.value)}">${escapeHTML(option.label)}</option>`).join("")}</select></label>`;
    if (field.control === "number") return `<label><span>${escapeHTML(field.label)}</span><input type="number" ${common} min="${field.min}" max="${field.max}" step="${field.step}" /></label>`;
    return `<label><span>${escapeHTML(field.label)}</span><input type="text" ${common} placeholder="${escapeHTML(field.placeholder || "")}" spellcheck="false" /></label>`;
  }

  function shellHTML(config) {
    return `
      <div class="demo-shell" data-demo-shell data-step="0">
        <header class="demo-header">
          <div><span class="eyebrow">Laboratorio ${escapeHTML(config.type)}</span><h3>Demo interattiva</h3></div>
          <span class="demo-status"><span aria-hidden="true">●</span> pronta</span>
        </header>
        <div class="demo-config">
          <label class="demo-example"><span>Scegli esempio</span><select data-demo-example>${config.examples.map((item, index) => `<option value="${index}">${escapeHTML(item.label)}</option>`).join("")}</select></label>
          <button type="button" class="text-button" data-demo-action="load">Carica esempio</button>
          <div class="demo-fields">${config.fields.map(fieldHTML).join("")}</div>
        </div>
        <div class="demo-flow">
          <article class="demo-pane demo-input-pane"><span class="demo-pane-label">A · Dati iniziali</span><div data-demo-input></div></article>
          <article class="demo-pane demo-command-pane"><span class="demo-pane-label">B · Comando applicato</span><code data-demo-command>Premi “Esegui comando”</code></article>
          <article class="demo-pane demo-output-pane"><span class="demo-pane-label">C · Risultato</span><div data-demo-output></div></article>
        </div>
        <div class="demo-actions">
          <button type="button" class="button button-primary" data-demo-action="run">Esegui comando</button>
          <button type="button" class="button button-secondary" data-demo-action="step">Passo passo</button>
          <button type="button" class="button button-secondary" data-demo-action="explain" aria-expanded="false">Mostra spiegazione</button>
          <button type="button" class="text-button" data-demo-action="reset">Reset</button>
        </div>
        <div class="demo-error" data-demo-error hidden></div>
        <div class="demo-explanation" data-demo-explanation hidden>
          <strong>Come interpretarla</strong><p>${escapeHTML(config.explanation)}</p>
          ${config.note ? `<p class="demo-note"><strong>Nota:</strong> ${escapeHTML(config.note)}</p>` : ""}
        </div>
        <ol class="demo-steps" data-demo-steps>${config.steps.map((step, index) => `<li data-demo-step="${index}"><span>${index + 1}</span><p>${escapeHTML(step)}</p></li>`).join("")}</ol>
        <p class="demo-interpretation" data-demo-interpretation>Modifica i dati oppure carica un esempio, poi esegui il comando.</p>
      </div>`;
  }

  function valuesFrom(host, config) {
    return Object.fromEntries(config.fields.map((field) => [field.key, host.querySelector(`[data-demo-field="${CSS.escape(field.key)}"]`).value]));
  }

  function loadExample(host, config, index) {
    const chosen = config.examples[index] || config.examples[0];
    config.fields.forEach((field) => {
      const control = host.querySelector(`[data-demo-field="${CSS.escape(field.key)}"]`);
      control.value = chosen.inputs[field.key] ?? "";
    });
    calculate(host, config, 0);
  }

  function setStep(host, step) {
    const state = states.get(host);
    state.step = clamp(step, 0, 3);
    const shell = host.querySelector("[data-demo-shell]");
    shell.dataset.step = String(state.step);
    shell.querySelectorAll("[data-demo-step]").forEach((item) => {
      const index = Number(item.dataset.demoStep);
      item.classList.toggle("is-active", index === state.step);
      item.classList.toggle("is-done", index < state.step);
    });
  }

  function calculate(host, config, step = 3) {
    const error = host.querySelector("[data-demo-error]");
    try {
      const model = compute(config.command, valuesFrom(host, config));
      host.querySelector("[data-demo-input]").innerHTML = model.input;
      host.querySelector("[data-demo-command]").innerHTML = model.command;
      host.querySelector("[data-demo-output]").innerHTML = model.output;
      host.querySelector("[data-demo-interpretation]").textContent = model.interpretation;
      error.hidden = true;
      error.textContent = "";
      setStep(host, step);
      return true;
    } catch (problem) {
      error.textContent = problem.message || "Dati non validi.";
      error.hidden = false;
      host.querySelector("[data-demo-output]").innerHTML = `<p class="demo-placeholder">Correggi i dati indicati e riprova.</p>`;
      return false;
    }
  }

  function mount(host) {
    const config = demoByCommand.get(host.dataset.commandDemo);
    if (!config || host.dataset.demoMounted) return;
    host.dataset.demoMounted = "true";
    host.innerHTML = shellHTML(config);
    states.set(host, { step: 0 });
    loadExample(host, config, 0);

    host.addEventListener("input", (event) => {
      if (!event.target.matches("[data-demo-field]")) return;
      calculate(host, config, 0);
    });
    host.addEventListener("change", (event) => {
      if (!event.target.matches("[data-demo-field]")) return;
      calculate(host, config, 0);
    });
    host.addEventListener("click", (event) => {
      const button = event.target.closest("[data-demo-action]");
      if (!button) return;
      const action = button.dataset.demoAction;
      if (action === "load") {
        loadExample(host, config, Number(host.querySelector("[data-demo-example]").value));
      } else if (action === "run") {
        if (calculate(host, config, 3)) {
          const shell = host.querySelector("[data-demo-shell]");
          shell.classList.remove("is-running");
          requestAnimationFrame(() => shell.classList.add("is-running"));
          window.setTimeout(() => shell.classList.remove("is-running"), 520);
        }
      } else if (action === "step") {
        const state = states.get(host);
        if (calculate(host, config, state.step)) setStep(host, state.step >= 3 ? 0 : state.step + 1);
      } else if (action === "explain") {
        const panel = host.querySelector("[data-demo-explanation]");
        panel.hidden = !panel.hidden;
        button.setAttribute("aria-expanded", String(!panel.hidden));
        button.textContent = panel.hidden ? "Mostra spiegazione" : "Nascondi spiegazione";
      } else if (action === "reset") {
        host.querySelector("[data-demo-example]").value = "0";
        loadExample(host, config, 0);
        host.querySelector("[data-demo-explanation]").hidden = true;
        const explain = host.querySelector('[data-demo-action="explain"]');
        explain.textContent = "Mostra spiegazione";
        explain.setAttribute("aria-expanded", "false");
      }
    });
  }

  function mountAll() {
    document.querySelectorAll("[data-command-demo]").forEach(mount);
  }

  function selfTest() {
    const failures = [];
    let scenarios = 0;
    demos.forEach((config) => config.examples.forEach((item) => {
      scenarios += 1;
      try {
        const model = compute(config.command, item.inputs);
        if (!model.input || !model.command || !model.output || !model.interpretation) {
          failures.push({ command: config.command, example: item.label, error: "Modello visuale incompleto" });
        }
      } catch (problem) {
        failures.push({ command: config.command, example: item.label, error: problem.message });
      }
    }));
    return { commands: demos.length, scenarios, failures };
  }

  const audit = selfTest();
  document.documentElement.dataset.demoAudit = `${audit.commands}/${audit.scenarios}/${audit.failures.length}`;
  document.documentElement.dataset.demoFailures = JSON.stringify(audit.failures);
  window.MATLAB_DEMO_ENGINE = { mountAll, count: demos.length, selfTest };
  mountAll();
}());
