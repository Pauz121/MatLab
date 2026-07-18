(function () {
  "use strict";

  const data = window.MATLAB_STUDY_DATA;
  if (!data) {
    throw new Error("Dati didattici non caricati.");
  }

  const {
    topicLabels,
    pdfSources,
    guideTopics,
    exercises,
    commandAreas,
    commandCards,
    formulaCategories = [],
    formulaCards = []
  } = data;

  const dom = {
    html: document.documentElement,
    navButtons: [...document.querySelectorAll(".nav-button")],
    sections: [...document.querySelectorAll("[data-app-section]")],
    topicMenu: document.querySelector("#topic-menu"),
    guideOverview: document.querySelector("#guide-overview"),
    guideDetail: document.querySelector("#guide-detail"),
    guideSearch: document.querySelector("#guide-search"),
    guideTopicCount: document.querySelector("#guide-topic-count"),
    formulaSearch: document.querySelector("#formula-search"),
    formulaCategoryTabs: document.querySelector("#formula-category-tabs"),
    formulaIndex: document.querySelector("#formula-index"),
    formulaIndexCount: document.querySelector("#formula-index-count"),
    formulaGrid: document.querySelector("#formula-grid"),
    formulaResultCount: document.querySelector("#formula-result-count"),
    formulaCoverageCount: document.querySelector("#formula-coverage-count"),
    emptyFormulas: document.querySelector("#empty-formulas"),
    resetFormulaFilters: document.querySelector("#reset-formula-filters"),
    commandSearch: document.querySelector("#command-search"),
    commandAreaTabs: document.querySelector("#command-area-tabs"),
    commandGrid: document.querySelector("#command-grid"),
    commandResultCount: document.querySelector("#command-result-count"),
    commandCoverageCount: document.querySelector("#command-coverage-count"),
    emptyCommands: document.querySelector("#empty-commands"),
    materialsGrid: document.querySelector("#materials-grid"),
    exerciseList: document.querySelector("#exercise-list"),
    exerciseSearch: document.querySelector("#exercise-search"),
    topicFilter: document.querySelector("#topic-filter"),
    difficultyFilter: document.querySelector("#difficulty-filter"),
    exerciseResultCount: document.querySelector("#exercise-result-count"),
    emptyExercises: document.querySelector("#empty-exercises"),
    exerciseTotal: document.querySelector("#exercise-total"),
    completedCount: document.querySelector("#completed-count"),
    progressBar: document.querySelector("#progress-bar"),
    resetFilters: document.querySelector("#reset-filters"),
    themeToggle: document.querySelector(".theme-toggle")
  };

  const safeStorage = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch (_error) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (_error) {
        // L'app resta pienamente utilizzabile anche quando file:// blocca lo storage.
      }
    }
  };

  const state = {
    section: "guide",
    activeTopic: null,
    guideQuery: "",
    formulaQuery: "",
    formulaCategory: "all",
    commandQuery: "",
    commandArea: "all",
    category: "all",
    exerciseQuery: "",
    topic: "all",
    difficulty: "all",
    openSolutions: new Set(),
    completed: new Set(safeStorage.get("matlab-start-completed", [])),
    answers: new Map(Object.entries(safeStorage.get("matlab-start-answers", {})))
  };

  const escapeHTML = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  const normalize = (value = "") => String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

  function setSection(section, updateHash = true) {
    if (!dom.sections.some((item) => item.dataset.appSection === section)) return;
    state.section = section;

    dom.sections.forEach((item) => {
      const active = item.dataset.appSection === section;
      item.hidden = !active;
      item.classList.toggle("is-active", active);
    });

    dom.navButtons.forEach((button) => {
      const active = button.dataset.section === section;
      button.classList.toggle("is-active", active);
      if (active) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });

    if (updateHash) updateLocation();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function updateLocation() {
    const hash = state.section === "guide" && state.activeTopic
      ? `#guide/${state.activeTopic}`
      : `#${state.section}`;
    try {
      history.replaceState(null, "", hash);
    } catch (_error) {
      // Alcuni browser limitano history su file://; l'interfaccia non ne dipende.
    }
  }

  function codeBlock(code, label = "MATLAB") {
    return `<div class="code-block"><div class="code-label"><span>${escapeHTML(label)}</span><span>codice</span></div><pre><code>${escapeHTML(code)}</code></pre></div>`;
  }

  function pdfHref(file, page = null) {
    const anchor = page ? `#page=${page}` : "";
    return `${encodeURI(file)}${anchor}`;
  }

  function renderTopicMenu() {
    const query = normalize(state.guideQuery);
    const filtered = guideTopics.filter((topic) => {
      const haystack = normalize(`${topic.title} ${topic.short} ${topic.what} ${topic.syntax}`);
      return !query || haystack.includes(query);
    });

    dom.guideTopicCount.textContent = filtered.length;
    dom.topicMenu.innerHTML = filtered.length
      ? filtered.map((topic) => `
          <button class="topic-link ${state.activeTopic === topic.id ? "is-active" : ""}" type="button" data-open-topic="${escapeHTML(topic.id)}">
            <span>${escapeHTML(topic.icon)}</span><span>${escapeHTML(topic.title)}</span>
          </button>`).join("")
      : `<p class="topic-empty">Nessun argomento corrisponde alla ricerca.</p>`;
  }

  function renderGuideOverview() {
    const query = normalize(state.guideQuery);
    const topics = guideTopics.filter((topic) => {
      const text = normalize(`${topic.title} ${topic.short} ${topic.what} ${topic.syntax} ${topic.errors.join(" ")} ${topic.sources.join(" ")}`);
      return !query || text.includes(query);
    });
    const countA = exercises.filter((item) => item.category === "capire").length;
    const countB = exercises.filter((item) => item.category === "scrivere").length;

    dom.guideOverview.innerHTML = `
      <div class="overview-heading">
        <div>
          <span class="eyebrow">${query ? "Risultati della ricerca" : "Mappa del corso"}</span>
          <h2>${query ? `${topics.length} argomenti trovati` : "Dalla prima variabile alla regressione, con una progressione leggibile."}</h2>
          <p>${query ? `Risultati per “${escapeHTML(state.guideQuery)}”.` : `La guida consolida i concetti ripetuti nei PDF e li collega a ${countA} esercizi di lettura e ${countB} esercizi di scrittura.`}</p>
        </div>
        <div class="overview-source"><strong>${pdfSources.length}</strong><span>PDF usati come fonte</span></div>
      </div>
      <div class="topic-grid">
        ${topics.map((topic) => `
          <article class="topic-card">
            <button type="button" data-open-topic="${escapeHTML(topic.id)}" aria-label="Apri: ${escapeHTML(topic.title)}">
              <span class="topic-card-number">LEZIONE ${escapeHTML(topic.icon)}</span>
              <h3>${escapeHTML(topic.title)}</h3>
              <p>${escapeHTML(topic.short)}</p>
            </button>
          </article>`).join("")}
      </div>`;
  }

  function openTopic(topicId, shouldScroll = true) {
    const topic = guideTopics.find((item) => item.id === topicId);
    if (!topic) return;
    state.activeTopic = topic.id;
    dom.guideOverview.hidden = true;
    dom.guideDetail.hidden = false;
    renderTopicMenu();

    const index = guideTopics.findIndex((item) => item.id === topic.id);
    const previous = guideTopics[index - 1];
    const next = guideTopics[index + 1];

    dom.guideDetail.innerHTML = `
      <header class="lesson-header">
        <button class="text-button" type="button" data-show-overview>← Torna all’indice</button>
        <div class="lesson-kicker">
          <span class="category-badge">Lezione ${escapeHTML(topic.icon)}</span>
          ${topic.sources.map((source) => `<span class="source-chip">${escapeHTML(source)}</span>`).join("")}
        </div>
        <h1>${escapeHTML(topic.title)}</h1>
        <p>${escapeHTML(topic.short)}</p>
      </header>
      <div class="lesson-body">
        <section class="lesson-block">
          <h2>Cosa fa</h2>
          <p>${escapeHTML(topic.what)}</p>
        </section>
        <section class="lesson-block">
          <h2>Sintassi</h2>
          ${codeBlock(topic.syntax, "Sintassi")}
        </section>
        <section class="lesson-block">
          <h2>Esempio MATLAB</h2>
          ${codeBlock(topic.example)}
        </section>
        <section class="lesson-block">
          <h2>Spiegazione riga per riga</h2>
          <ol class="line-explanations">
            ${topic.lines.map(([code, text]) => `<li><code>${escapeHTML(code)}</code><span>${escapeHTML(text)}</span></li>`).join("")}
          </ol>
        </section>
        <section class="lesson-block">
          <h2>Errori comuni</h2>
          <ul class="common-errors">${topic.errors.map((error) => `<li>${escapeHTML(error)}</li>`).join("")}</ul>
        </section>
        <aside class="remember-box">
          <strong>Da ricordare</strong>
          <span>${escapeHTML(topic.remember)}</span>
        </aside>
      </div>
      <nav class="lesson-nav" aria-label="Navigazione tra lezioni">
        ${previous ? `<button type="button" data-open-topic="${escapeHTML(previous.id)}">← ${escapeHTML(previous.title)}</button>` : "<span></span>"}
        ${next ? `<button type="button" data-open-topic="${escapeHTML(next.id)}">${escapeHTML(next.title)} →</button>` : `<button type="button" data-section-jump="exercises">Passa agli esercizi →</button>`}
      </nav>`;

    updateLocation();
    if (shouldScroll) {
      document.querySelector(".study-layout").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function showGuideOverview() {
    state.activeTopic = null;
    dom.guideDetail.hidden = true;
    dom.guideOverview.hidden = false;
    renderTopicMenu();
    renderGuideOverview();
    updateLocation();
  }

  const formulaCategoryLabels = Object.fromEntries(formulaCategories.map((category) => [category.id, category.label]));

  function renderFormulaCategoryFilters() {
    dom.formulaCategoryTabs.innerHTML = [
      `<button type="button" class="filter-chip is-active" data-formula-category="all">Tutte</button>`,
      ...formulaCategories.map((category) => `
        <button type="button" class="filter-chip" data-formula-category="${escapeHTML(category.id)}">${escapeHTML(category.label)}</button>`)
    ].join("");
  }

  function filteredFormulas() {
    const query = normalize(state.formulaQuery);
    return formulaCards.filter((item) => {
      const categoryMatch = state.formulaCategory === "all" || item.categories.includes(state.formulaCategory);
      const haystack = normalize(`${JSON.stringify(item)} ${item.categories.map((category) => formulaCategoryLabels[category] || category).join(" ")}`);
      return categoryMatch && (!query || haystack.includes(query));
    });
  }

  function renderFormulaIndex() {
    dom.formulaIndexCount.textContent = formulaCards.length;
    dom.formulaIndex.innerHTML = formulaCards.map((item) => `
      <button type="button" data-open-formula="${escapeHTML(item.id)}">
        <span>${escapeHTML(item.number)}</span>
        ${escapeHTML(item.title)}
      </button>`).join("");
  }

  function formulaPanelButton(item, panel, label) {
    return `<button class="formula-action" type="button" data-toggle-formula-panel="${panel}" data-formula-id="${escapeHTML(item.id)}" data-panel-label="${escapeHTML(label)}" aria-expanded="false" aria-controls="formula-${panel}-${escapeHTML(item.id)}">Mostra ${escapeHTML(label.toLowerCase())}</button>`;
  }

  function formulaCard(item) {
    const sourceLink = pdfHref(item.source.file, item.source.page);
    const commandLinks = item.commands.length
      ? item.commands.map((command) => `<button type="button" class="formula-command-link" data-open-command="${escapeHTML(command)}"><code>${escapeHTML(command)}</code><span>Apri scheda</span></button>`).join("")
      : `<button type="button" class="formula-command-link" data-open-command-all><span>Apri il catalogo completo</span></button>`;

    return `
      <details class="formula-card" data-formula-card="${escapeHTML(item.id)}">
        <summary>
          <div class="formula-summary-copy">
            <span class="formula-number">${escapeHTML(item.number)}</span>
            <div>
              <h2>${escapeHTML(item.title)}</h2>
              <p>${escapeHTML(item.concept)}</p>
            </div>
          </div>
          <div class="formula-summary-side">
            <div class="formula-categories">${item.categories.map((category) => `<span>${escapeHTML(formulaCategoryLabels[category] || category)}</span>`).join("")}</div>
            <code class="formula-preview">${escapeHTML(item.formula)}</code>
          </div>
        </summary>
        <div class="formula-card-body">
          <section class="formula-explanation">
            <span class="formula-section-label">1 · Concetto</span>
            <h3>Cosa significa</h3>
            <p>${escapeHTML(item.concept)}</p>
          </section>
          <section class="formula-display-block">
            <span class="formula-section-label">2 · Formula</span>
            <div class="formula-display" role="math" aria-label="${escapeHTML(item.formula)}">${escapeHTML(item.formula)}</div>
          </section>
          <section class="formula-symbols">
            <span class="formula-section-label">3 · Simboli</span>
            <h3>Come si legge</h3>
            <dl>${item.symbols.map(([symbol, meaning]) => `<div><dt>${escapeHTML(symbol)}</dt><dd>${escapeHTML(meaning)}</dd></div>`).join("")}</dl>
          </section>
          <section class="formula-when">
            <span class="formula-section-label">4 · Quando si usa</span>
            <p>${escapeHTML(item.when)}</p>
          </section>
          <section class="formula-source-card">
            <span class="formula-section-label">5 · Collegamento al PDF</span>
            <h3>${escapeHTML(item.source.pages)}</h3>
            <p>${escapeHTML(item.source.note)}</p>
            <p class="formula-summary-reference">${escapeHTML(item.source.summary)}.</p>
            <a href="${escapeHTML(sourceLink)}" target="_blank" rel="noopener">Apri la fonte alla pagina ${item.source.page} →</a>
          </section>
          <div class="formula-actions" aria-label="Approfondimenti della scheda">
            ${formulaPanelButton(item, "example", "Esempio")}
            ${formulaPanelButton(item, "error", "Errore comune")}
            ${formulaPanelButton(item, "commands", "Comandi MATLAB")}
          </div>
          <section class="formula-reveal formula-example" id="formula-example-${escapeHTML(item.id)}" hidden>
            <span class="formula-section-label">6 · Esempio pratico</span>
            ${codeBlock(item.example.code)}
            <p>${escapeHTML(item.example.note)}</p>
          </section>
          <section class="formula-reveal formula-error" id="formula-error-${escapeHTML(item.id)}" hidden>
            <span class="formula-section-label">7 · Errore comune</span>
            <p>${escapeHTML(item.error)}</p>
          </section>
          <section class="formula-reveal formula-command-panel" id="formula-commands-${escapeHTML(item.id)}" hidden>
            <span class="formula-section-label">Collegamento operativo</span>
            <p>Funzioni richiamate dalla scheda:</p>
            <div class="formula-function-list">${item.matlabFunctions.map((command) => `<code>${escapeHTML(command)}</code>`).join("")}</div>
            <div class="formula-command-links">${commandLinks}</div>
          </section>
          <aside class="formula-memory">
            <span>8 · Frase da ricordare</span>
            <strong>${escapeHTML(item.remember)}</strong>
          </aside>
        </div>
      </details>`;
  }

  function renderFormulas() {
    const items = filteredFormulas();
    dom.formulaGrid.innerHTML = items.map(formulaCard).join("");
    dom.formulaResultCount.textContent = `${items.length} ${items.length === 1 ? "scheda visualizzata" : "schede visualizzate"} su ${formulaCards.length}`;
    dom.formulaCoverageCount.textContent = `${formulaCards.length}`;
    dom.emptyFormulas.hidden = items.length !== 0;
  }

  function resetFormulaFilters() {
    state.formulaQuery = "";
    state.formulaCategory = "all";
    dom.formulaSearch.value = "";
    document.querySelectorAll("[data-formula-category]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.formulaCategory === "all");
    });
    renderFormulas();
  }

  function openFormula(formulaId) {
    resetFormulaFilters();
    const card = [...document.querySelectorAll("[data-formula-card]")]
      .find((item) => item.dataset.formulaCard === formulaId);
    if (!card) return;
    card.open = true;
    requestAnimationFrame(() => card.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function openCommand(command = "") {
    state.commandArea = "all";
    state.commandQuery = command;
    dom.commandSearch.value = command;
    document.querySelectorAll("[data-command-area]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.commandArea === "all");
    });
    setSection("commands");
    renderCommands();
    if (!command) return;
    requestAnimationFrame(() => {
      const card = [...document.querySelectorAll("[data-command-card]")]
        .find((item) => item.dataset.commandCard === command);
      if (!card) return;
      card.open = true;
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  const commandAreaLabels = Object.fromEntries(commandAreas.map((area) => [area.id, area.label]));

  function renderCommandAreaFilters() {
    dom.commandAreaTabs.innerHTML = [
      `<button type="button" class="filter-chip is-active" data-command-area="all">Tutte le aree</button>`,
      ...commandAreas.map((area) => `<button type="button" class="filter-chip" data-command-area="${escapeHTML(area.id)}">${escapeHTML(area.label)}</button>`)
    ].join("");
  }

  function filteredCommands() {
    const query = normalize(state.commandQuery);
    const hasExactCommand = query && commandCards.some((item) => normalize(item.command) === query);
    return commandCards.filter((item) => {
      const areaMatch = state.commandArea === "all" || item.areas.includes(state.commandArea);
      const understand = exercises.find((exercise) => exercise.id === item.understandId);
      const write = exercises.find((exercise) => exercise.id === item.writeId);
      const haystack = normalize(`${JSON.stringify(item)} ${JSON.stringify(understand)} ${JSON.stringify(write)}`);
      const queryMatch = !query || (hasExactCommand ? normalize(item.command) === query : haystack.includes(query));
      return areaMatch && queryMatch;
    });
  }

  function commandExercisePreview(exercise, number, label) {
    if (!exercise) {
      return `<article class="command-exercise missing"><h3>${number}. Esercizio “${label}”</h3><p>Collegamento non disponibile.</p></article>`;
    }
    return `
      <article class="command-exercise">
        <div class="command-exercise-heading">
          <h3>${number}. Esercizio “${label}”</h3>
          <span class="exercise-id">${escapeHTML(exercise.id)}</span>
        </div>
        <p>${escapeHTML(exercise.prompt)}</p>
        ${exercise.code ? `<div class="exercise-code compact-code"><pre><code>${escapeHTML(exercise.code)}</code></pre></div>` : ""}
        <button class="text-button command-exercise-link" type="button" data-open-exercise="${escapeHTML(exercise.id)}">Apri esercizio e soluzione →</button>
      </article>`;
  }

  function commandCard(item) {
    const understand = exercises.find((exercise) => exercise.id === item.understandId);
    const write = exercises.find((exercise) => exercise.id === item.writeId);
    return `
      <details class="command-card" data-command-card="${escapeHTML(item.command)}">
        <summary>
          <div class="command-summary-main">
            <code class="command-name">${escapeHTML(item.command)}</code>
            <div>
              <h2>${escapeHTML(item.title)}</h2>
              <p>${escapeHTML(item.what)}</p>
            </div>
          </div>
          <div class="command-summary-meta">
            <div class="command-areas">${item.areas.map((area) => `<span>${escapeHTML(commandAreaLabels[area] || area)}</span>`).join("")}</div>
            <span class="command-complete"><span aria-hidden="true">✓</span> Completo 9/9</span>
          </div>
        </summary>
        <div class="command-card-body">
          <section class="command-section">
            <h3>1. Cosa fa</h3>
            <p>${escapeHTML(item.what)}</p>
          </section>
          <section class="command-section">
            <h3>2. Sintassi</h3>
            ${codeBlock(item.syntax, "Sintassi")}
          </section>
          <section class="command-section">
            <h3>3. Esempio base</h3>
            ${codeBlock(item.example)}
          </section>
          <section class="command-section command-lines">
            <h3>4. Spiegazione riga per riga</h3>
            <ol class="line-explanations">
              ${item.lines.map(([code, text]) => `<li><code>${escapeHTML(code)}</code><span>${escapeHTML(text)}</span></li>`).join("")}
            </ol>
          </section>
          <section class="command-section">
            <h3>5. Errore comune</h3>
            <ul class="common-errors">${item.errors.map((error) => `<li>${escapeHTML(error)}</li>`).join("")}</ul>
          </section>
          <aside class="remember-box command-remember">
            <strong>6. Frase da ricordare</strong>
            <span>${escapeHTML(item.remember)}</span>
          </aside>
          <section class="command-demo-host" data-command-demo="${escapeHTML(item.command)}" aria-label="Demo interattiva di ${escapeHTML(item.command)}"></section>
          <div class="command-exercise-grid">
            ${commandExercisePreview(understand, 7, "Capire il codice")}
            ${commandExercisePreview(write, 8, "Scrivere il codice")}
          </div>
          <p class="command-source">Fonte didattica: ${escapeHTML(item.source)}</p>
        </div>
      </details>`;
  }

  function renderCommands() {
    const items = filteredCommands();
    dom.commandGrid.innerHTML = items.map(commandCard).join("");
    dom.commandResultCount.textContent = `${items.length} ${items.length === 1 ? "comando visualizzato" : "comandi visualizzati"} su ${commandCards.length}`;
    dom.commandCoverageCount.textContent = `${commandCards.length}/${commandCards.length}`;
    dom.emptyCommands.hidden = items.length !== 0;
    window.MATLAB_DEMO_ENGINE?.mountAll();
  }

  function renderMaterials() {
    dom.materialsGrid.innerHTML = pdfSources.map((pdf) => `
      <article class="material-card">
        <div class="material-card-top">
          <span class="material-number">${pdf.number}</span>
          <span class="material-pages">${pdf.pages} pagine</span>
        </div>
        <h2>${escapeHTML(pdf.title)}</h2>
        <p>${escapeHTML(pdf.summary)}</p>
        <div class="material-focus">${pdf.focus.map((item) => `<span>${escapeHTML(item)}</span>`).join("")}</div>
        <div class="material-integration">✓ ${escapeHTML(pdf.integration)}</div>
        <a class="material-link" href="${escapeHTML(pdfHref(pdf.file))}" target="_blank" rel="noopener">Apri il PDF →</a>
      </article>`).join("");
  }

  function renderTopicFilter() {
    dom.topicFilter.insertAdjacentHTML("beforeend", Object.entries(topicLabels)
      .map(([value, label]) => `<option value="${escapeHTML(value)}">${escapeHTML(label)}</option>`)
      .join(""));
  }

  function filteredExercises() {
    const query = normalize(state.exerciseQuery);
    return exercises.filter((item) => {
      const categoryMatch = state.category === "all" || item.category === state.category;
      const topicMatch = state.topic === "all" || item.topic === state.topic;
      const difficultyMatch = state.difficulty === "all" || item.level === state.difficulty;
      const haystack = normalize(`${item.id} ${item.title} ${item.prompt} ${item.code} ${item.solution} ${item.explanation} ${topicLabels[item.topic] || item.topic}`);
      const searchMatch = !query || haystack.includes(query);
      return categoryMatch && topicMatch && difficultyMatch && searchMatch;
    });
  }

  function exerciseCard(item) {
    const solutionOpen = state.openSolutions.has(item.id);
    const complete = state.completed.has(item.id);
    const answer = state.answers.get(item.id) || "";
    const categoryLabel = item.category === "capire" ? "A · Capire" : "B · Scrivere";
    const promptCode = item.code
      ? `<div class="exercise-code"><pre><code>${escapeHTML(item.code)}</code></pre></div>`
      : "";

    return `
      <article class="exercise-card ${complete ? "is-complete" : ""}" data-exercise-card="${escapeHTML(item.id)}">
        <header class="exercise-card-header">
          <div class="exercise-meta">
            <span class="exercise-id">${escapeHTML(item.id)}</span>
            <span class="category-badge">${categoryLabel}</span>
            <span class="topic-badge">${escapeHTML(topicLabels[item.topic] || item.topic)}</span>
            <span class="level-badge ${escapeHTML(item.level)}">${escapeHTML(item.level)}</span>
          </div>
          <h2>${escapeHTML(item.title)}</h2>
        </header>
        <div class="exercise-card-body">
          <p class="exercise-prompt">${escapeHTML(item.prompt)}</p>
          ${promptCode}
          <label class="answer-field">
            <span>La tua risposta</span>
            <textarea data-answer-for="${escapeHTML(item.id)}" spellcheck="false" placeholder="Scrivi qui il risultato, il ragionamento o il codice MATLAB…">${escapeHTML(answer)}</textarea>
          </label>
          <div class="exercise-actions">
            <button class="solution-toggle" type="button" data-toggle-solution="${escapeHTML(item.id)}" aria-expanded="${solutionOpen}" aria-controls="solution-${escapeHTML(item.id)}">
              ${solutionOpen ? "Nascondi soluzione" : "Mostra soluzione"}
            </button>
            <button class="complete-toggle" type="button" data-toggle-complete="${escapeHTML(item.id)}" aria-pressed="${complete}">
              ${complete ? "✓ Completato" : "Segna come completato"}
            </button>
          </div>
        </div>
        <section class="exercise-solution" id="solution-${escapeHTML(item.id)}" ${solutionOpen ? "" : "hidden"}>
          <h3>Soluzione</h3>
          <div class="solution-code"><pre><code>${escapeHTML(item.solution)}</code></pre></div>
          <p><strong>Perché:</strong> ${escapeHTML(item.explanation)}</p>
          ${item.source ? `<span class="source-note">Fonte: ${escapeHTML(item.source)}</span>` : ""}
        </section>
      </article>`;
  }

  function renderExercises() {
    const items = filteredExercises();
    dom.exerciseList.innerHTML = items.map(exerciseCard).join("");
    dom.emptyExercises.hidden = items.length !== 0;
    dom.exerciseResultCount.textContent = `${items.length} ${items.length === 1 ? "esercizio visualizzato" : "esercizi visualizzati"} su ${exercises.length}`;
    updateProgress();
  }

  function updateProgress() {
    const completed = exercises.filter((item) => state.completed.has(item.id)).length;
    dom.completedCount.textContent = completed;
    dom.exerciseTotal.textContent = exercises.length;
    dom.progressBar.style.width = `${exercises.length ? (completed / exercises.length) * 100 : 0}%`;
  }

  function saveAnswers() {
    safeStorage.set("matlab-start-answers", Object.fromEntries(state.answers));
  }

  function resetExerciseFilters() {
    state.category = "all";
    state.exerciseQuery = "";
    state.topic = "all";
    state.difficulty = "all";
    dom.exerciseSearch.value = "";
    dom.topicFilter.value = "all";
    dom.difficultyFilter.value = "all";
    document.querySelectorAll("[data-category]").forEach((button) => {
      button.classList.toggle("is-active", button.dataset.category === "all");
    });
    renderExercises();
  }

  function applyTheme(theme) {
    dom.html.dataset.theme = theme;
    const dark = theme === "dark";
    dom.themeToggle.setAttribute("aria-label", dark ? "Attiva tema chiaro" : "Attiva tema scuro");
    dom.themeToggle.title = dark ? "Tema chiaro" : "Tema scuro";
    safeStorage.set("matlab-start-theme", theme);
  }

  function initTheme() {
    const saved = safeStorage.get("matlab-start-theme", null);
    const preferred = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(saved || preferred);
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const sectionButton = event.target.closest("[data-section]");
      if (sectionButton) {
        setSection(sectionButton.dataset.section);
        return;
      }

      const sectionJump = event.target.closest("[data-section-jump]");
      if (sectionJump) {
        setSection(sectionJump.dataset.sectionJump);
        return;
      }

      const topicButton = event.target.closest("[data-open-topic]");
      if (topicButton) {
        if (state.section !== "guide") setSection("guide", false);
        openTopic(topicButton.dataset.openTopic);
        return;
      }

      if (event.target.closest("[data-show-overview]")) {
        showGuideOverview();
        return;
      }

      const formulaCategoryButton = event.target.closest("[data-formula-category]");
      if (formulaCategoryButton) {
        state.formulaCategory = formulaCategoryButton.dataset.formulaCategory;
        document.querySelectorAll("[data-formula-category]").forEach((button) => {
          button.classList.toggle("is-active", button === formulaCategoryButton);
        });
        renderFormulas();
        return;
      }

      const formulaIndexButton = event.target.closest("[data-open-formula]");
      if (formulaIndexButton) {
        openFormula(formulaIndexButton.dataset.openFormula);
        return;
      }

      const formulaPanelButton = event.target.closest("[data-toggle-formula-panel]");
      if (formulaPanelButton) {
        const { formulaId, toggleFormulaPanel: panelName, panelLabel } = formulaPanelButton.dataset;
        const panel = document.querySelector(`#formula-${CSS.escape(panelName)}-${CSS.escape(formulaId)}`);
        if (!panel) return;
        const willOpen = panel.hidden;
        panel.hidden = !willOpen;
        formulaPanelButton.setAttribute("aria-expanded", String(willOpen));
        formulaPanelButton.textContent = `${willOpen ? "Nascondi" : "Mostra"} ${panelLabel.toLowerCase()}`;
        return;
      }

      const linkedCommand = event.target.closest("[data-open-command]");
      if (linkedCommand) {
        openCommand(linkedCommand.dataset.openCommand);
        return;
      }

      if (event.target.closest("[data-open-command-all]")) {
        openCommand();
        return;
      }

      const commandAreaButton = event.target.closest("[data-command-area]");
      if (commandAreaButton) {
        state.commandArea = commandAreaButton.dataset.commandArea;
        document.querySelectorAll("[data-command-area]").forEach((button) => {
          button.classList.toggle("is-active", button === commandAreaButton);
        });
        renderCommands();
        return;
      }

      const linkedExercise = event.target.closest("[data-open-exercise]");
      if (linkedExercise) {
        const id = linkedExercise.dataset.openExercise;
        state.category = "all";
        state.exerciseQuery = id;
        state.topic = "all";
        state.difficulty = "all";
        dom.exerciseSearch.value = id;
        dom.topicFilter.value = "all";
        dom.difficultyFilter.value = "all";
        document.querySelectorAll("[data-category]").forEach((button) => {
          button.classList.toggle("is-active", button.dataset.category === "all");
        });
        setSection("exercises");
        renderExercises();
        requestAnimationFrame(() => {
          document.querySelector(`[data-exercise-card="${CSS.escape(id)}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        return;
      }

      const categoryButton = event.target.closest("[data-category]");
      if (categoryButton) {
        state.category = categoryButton.dataset.category;
        document.querySelectorAll("[data-category]").forEach((button) => {
          button.classList.toggle("is-active", button === categoryButton);
        });
        renderExercises();
        return;
      }

      const solutionButton = event.target.closest("[data-toggle-solution]");
      if (solutionButton) {
        const id = solutionButton.dataset.toggleSolution;
        if (state.openSolutions.has(id)) state.openSolutions.delete(id);
        else state.openSolutions.add(id);
        renderExercises();
        requestAnimationFrame(() => {
          document.querySelector(`[data-exercise-card="${CSS.escape(id)}"]`)?.scrollIntoView({ block: "nearest" });
        });
        return;
      }

      const completeButton = event.target.closest("[data-toggle-complete]");
      if (completeButton) {
        const id = completeButton.dataset.toggleComplete;
        if (state.completed.has(id)) state.completed.delete(id);
        else state.completed.add(id);
        safeStorage.set("matlab-start-completed", [...state.completed]);
        renderExercises();
      }
    });

    dom.guideSearch.addEventListener("input", (event) => {
      state.guideQuery = event.target.value;
      state.activeTopic = null;
      dom.guideDetail.hidden = true;
      dom.guideOverview.hidden = false;
      renderTopicMenu();
      renderGuideOverview();
    });

    dom.commandSearch.addEventListener("input", (event) => {
      state.commandQuery = event.target.value;
      renderCommands();
    });

    dom.formulaSearch.addEventListener("input", (event) => {
      state.formulaQuery = event.target.value;
      renderFormulas();
    });

    dom.exerciseSearch.addEventListener("input", (event) => {
      state.exerciseQuery = event.target.value;
      renderExercises();
    });

    dom.topicFilter.addEventListener("change", (event) => {
      state.topic = event.target.value;
      renderExercises();
    });

    dom.difficultyFilter.addEventListener("change", (event) => {
      state.difficulty = event.target.value;
      renderExercises();
    });

    dom.exerciseList.addEventListener("input", (event) => {
      const field = event.target.closest("[data-answer-for]");
      if (!field) return;
      state.answers.set(field.dataset.answerFor, field.value);
      saveAnswers();
    });

    dom.resetFilters.addEventListener("click", resetExerciseFilters);
    dom.resetFormulaFilters.addEventListener("click", resetFormulaFilters);

    dom.themeToggle.addEventListener("click", () => {
      applyTheme(dom.html.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  function restoreFromHash() {
    const hash = decodeURIComponent(location.hash.replace(/^#/, ""));
    if (hash.startsWith("guide/")) {
      setSection("guide", false);
      openTopic(hash.split("/")[1], false);
    } else if (["guide", "formulas", "commands", "exercises", "materials"].includes(hash)) {
      setSection(hash, false);
    }
  }

  function init() {
    initTheme();
    renderTopicFilter();
    renderTopicMenu();
    renderGuideOverview();
    renderFormulaCategoryFilters();
    renderFormulaIndex();
    renderFormulas();
    renderCommandAreaFilters();
    renderCommands();
    renderMaterials();
    renderExercises();
    bindEvents();
    restoreFromHash();
  }

  init();
}());
