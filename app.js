/* ===== Lucid — app logic ===== */

const STORAGE_KEY = "lucid.dreams.v1";

const $ = (sel) => document.querySelector(sel);

/* ---------- starfield ---------- */
(function buildStars() {
  const container = $("#stars");
  const count = 90;
  for (let i = 0; i < count; i++) {
    const star = document.createElement("div");
    star.className = "star";
    const size = Math.random() * 2.2 + 0.6;
    star.style.width = size + "px";
    star.style.height = size + "px";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    star.style.animationDelay = (Math.random() * 4).toFixed(2) + "s";
    star.style.animationDuration = (3 + Math.random() * 4).toFixed(2) + "s";
    container.appendChild(star);
  }
})();

/* ---------- interpretation engine ---------- */

function findSymbols(text) {
  const lower = " " + text.toLowerCase() + " ";
  const found = [];
  for (const sym of DREAM_SYMBOLS) {
    const hits = sym.keywords.filter((kw) => {
      // word-boundary match; keywords may contain spaces
      const escaped = kw.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp("(^|\\W)" + escaped + "(\\W|$)", "i").test(lower);
    });
    if (hits.length) found.push({ symbol: sym, matched: hits });
  }
  // strongest matches first
  found.sort((a, b) => b.matched.length - a.matched.length);
  return found;
}

function analyzeTone(text, wakeMood) {
  const lower = text.toLowerCase();
  const words = lower.match(/[a-z']+/g) || [];
  const scores = {};
  for (const [key, tone] of Object.entries(TONE_LEXICON)) {
    scores[key] = words.filter((w) => tone.words.includes(w)).length;
  }
  // the reported waking mood weighs in
  const moodBoost = {
    peaceful: "joy", happy: "joy", curious: "wonder", confused: "wonder",
    anxious: "fear", scared: "fear", sad: "sadness", angry: "anger"
  };
  if (wakeMood && moodBoost[wakeMood]) scores[moodBoost[wakeMood]] += 2;

  const total = Object.values(scores).reduce((a, b) => a + b, 0);
  return { scores, total };
}

function dominantTones(tone) {
  return Object.entries(tone.scores)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
}

function buildNarrative(found, tone, lens, wakeMood) {
  const paragraphs = [];
  const doms = dominantTones(tone);

  // opening: emotional reading
  if (doms.length) {
    const labels = doms.slice(0, 2).map((k) => TONE_LEXICON[k].label.toLowerCase());
    const opener = {
      fear: "This dream carries a strong current of fear — and fear in dreams is usually a messenger rather than a threat. It points at something asking to be acknowledged.",
      joy: "There is real lightness in this dream. Joyful dreams often arrive when something in your inner life is settling into place — or to remind you of what alignment feels like.",
      sadness: "A vein of sadness runs through this dream. Dreams often give grief and longing a place to move when waking life keeps them busy.",
      anger: "There is heat in this dream. Anger in dreams frequently carries energy that hasn't found a safe outlet by day — it can be fuel, once it's understood.",
      wonder: "This dream leans into the strange and the wondrous — the mind at its most creative, loosening the rules of the day to show you something it can't say plainly."
    }[doms[0]];
    paragraphs.push(opener + (labels.length > 1 ? ` Beneath it, there's also a note of ${labels[1]}.` : ""));
  } else {
    paragraphs.push("This dream reads as emotionally quiet on the surface — which can mean the feeling is carried by the imagery itself. Pay attention to which scene stays with you longest.");
  }

  // middle: weave the top symbols under the chosen lens
  if (found.length) {
    const top = found.slice(0, 3);
    // for "balanced", rotate lenses across symbols so each gets a different voice
    const meanings = top.map(({ symbol }, i) =>
      lens === "balanced" ? symbol[["jungian", "practical", "freudian"][i % 3]] : symbol[lens]
    );
    const names = top.map(({ symbol }) => symbol.name.toLowerCase());
    const nameList = names.length === 1 ? names[0] : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    paragraphs.push(`The imagery centers on ${nameList}. ` + meanings[0]);
    for (let i = 1; i < meanings.length; i++) paragraphs.push(meanings[i]);
  } else {
    paragraphs.push("No classic dream symbols stood out, which often means the dream speaks in personal imagery — places and people whose meaning only you carry. Focus on your own associations: what does each element remind you of from your real life?");
  }

  // closing: synthesis with waking mood
  if (wakeMood) {
    const moodClose = {
      peaceful: "You woke peaceful — a sign the dream may have completed something, processing rather than warning.",
      happy: "Waking happy suggests the dream resolved in your favor; whatever it was working through, it found a good ending.",
      curious: "You woke curious, which is the ideal state for dreamwork — follow that curiosity into the questions below.",
      confused: "Waking confused is common with dreams that compress several concerns into one story. Untangling the threads one symbol at a time helps.",
      anxious: "Waking anxious suggests the dream touched something unresolved. That's not a bad sign — it's the psyche flagging where attention is needed.",
      scared: "Waking scared means the dream got close to something important. Nightmares are often the mind's loudest way of asking you to look at what you've been avoiding.",
      sad: "Waking sad can mean the dream let you feel something there hasn't been room for by day. Consider giving that feeling some unhurried time.",
      angry: "Waking angry suggests real frustration is looking for an exit. The dream may be showing you where it actually lives."
    }[wakeMood];
    if (moodClose) paragraphs.push(moodClose);
  }

  return paragraphs;
}

function buildQuestions(found) {
  const qs = found.slice(0, 3)
    .map(({ symbol }) => REFLECTION_QUESTIONS[symbol.id])
    .filter(Boolean);
  for (const g of GENERIC_QUESTIONS) {
    if (qs.length >= 4) break;
    qs.push(g);
  }
  return qs;
}

function interpret(text, wakeMood, lens) {
  const found = findSymbols(text);
  const tone = analyzeTone(text, wakeMood);
  return {
    found,
    tone,
    narrative: buildNarrative(found, tone, lens, wakeMood),
    questions: buildQuestions(found)
  };
}

/* ---------- rendering ---------- */

let currentResult = null; // holds the latest interpretation for saving

function renderToneBars(tone) {
  const container = $("#tone-bars");
  container.innerHTML = "";
  const total = Math.max(tone.total, 1);
  const entries = Object.entries(tone.scores).sort((a, b) => b[1] - a[1]);
  for (const [key, score] of entries) {
    const t = TONE_LEXICON[key];
    const pct = Math.round((score / total) * 100);
    const row = document.createElement("div");
    row.className = "tone-bar-row";
    row.innerHTML = `
      <span>${t.label}</span>
      <div class="tone-bar-track"><div class="tone-bar-fill" style="width:0;background:${t.color}"></div></div>
      <span>${pct}%</span>`;
    container.appendChild(row);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => { row.querySelector(".tone-bar-fill").style.width = pct + "%"; })
    );
  }
  const doms = dominantTones(tone);
  $("#tone-summary").textContent = doms.length
    ? `Dominant tone: ${TONE_LEXICON[doms[0]].label.toLowerCase()}${doms[1] ? ", shaded with " + TONE_LEXICON[doms[1]].label.toLowerCase() : ""}.`
    : "No strong emotional words detected — the feeling of this dream lives in its images.";
}

function renderSymbols(found, lens) {
  const list = $("#symbol-list");
  list.innerHTML = "";
  if (!found.length) {
    list.innerHTML = `<p class="empty-note">No archetypal symbols matched — this dream speaks in your own private language.</p>`;
    return;
  }
  const lensLabel = { jungian: "Jungian", freudian: "Freudian", practical: "Practical" };
  for (const { symbol } of found.slice(0, 5)) {
    const card = document.createElement("div");
    card.className = "symbol-card";
    let body = "";
    if (lens === "balanced") {
      body = `
        <p><span class="lens-tag">Jungian</span>${symbol.jungian}</p>
        <p><span class="lens-tag">Freudian</span>${symbol.freudian}</p>
        <p><span class="lens-tag">Practical</span>${symbol.practical}</p>`;
    } else {
      body = `<p><span class="lens-tag">${lensLabel[lens]}</span>${symbol[lens]}</p>`;
    }
    card.innerHTML = `<div class="symbol-name"><span class="symbol-emoji">${symbol.emoji}</span>${symbol.name}</div>${body}`;
    list.appendChild(card);
  }
}

function renderResult(title, result, lens) {
  $("#result-title").textContent = title ? `“${title}”` : "Your interpretation";
  renderToneBars(result.tone);
  renderSymbols(result.found, lens);

  const narrative = $("#narrative");
  narrative.innerHTML = "";
  for (const p of result.narrative) {
    const el = document.createElement("p");
    el.textContent = p;
    narrative.appendChild(el);
  }

  const qList = $("#reflection-questions");
  qList.innerHTML = "";
  for (const q of result.questions) {
    const li = document.createElement("li");
    li.textContent = q;
    qList.appendChild(li);
  }

  const saveBtn = $("#save-btn");
  saveBtn.classList.remove("saved");
  saveBtn.textContent = "💾 Save to journal";
  saveBtn.disabled = false;

  $("#result-card").classList.remove("hidden");
  $("#result-card").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- journal (localStorage) ---------- */

function loadDreams() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveDreams(dreams) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dreams));
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
  });
}

function renderJournal(filter = "") {
  const dreams = loadDreams();
  const list = $("#journal-list");
  const stats = $("#journal-stats");
  list.innerHTML = "";

  // stats: total + most frequent symbols
  if (dreams.length) {
    const symbolCounts = {};
    for (const d of dreams) {
      for (const id of d.symbolIds || []) symbolCounts[id] = (symbolCounts[id] || 0) + 1;
    }
    const topSymbols = Object.entries(symbolCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([id, n]) => {
        const sym = DREAM_SYMBOLS.find((s) => s.id === id);
        return sym ? `${sym.emoji} ${sym.name} ×${n}` : null;
      })
      .filter(Boolean);
    stats.innerHTML =
      `<span class="stat-pill"><strong>${dreams.length}</strong> dream${dreams.length === 1 ? "" : "s"} recorded</span>` +
      topSymbols.map((s) => `<span class="stat-pill">${s}</span>`).join("");
  } else {
    stats.innerHTML = "";
  }

  const q = filter.trim().toLowerCase();
  const shown = q
    ? dreams.filter((d) => (d.title + " " + d.text).toLowerCase().includes(q))
    : dreams;

  if (!shown.length) {
    list.innerHTML = `<p class="empty-note">${dreams.length ? "No dreams match your search." : "No dreams saved yet. Interpret a dream and save it to start your journal."}</p>`;
    return;
  }

  for (const dream of shown) {
    const entry = document.createElement("div");
    entry.className = "journal-entry";
    const symbols = (dream.symbolIds || [])
      .map((id) => DREAM_SYMBOLS.find((s) => s.id === id))
      .filter(Boolean)
      .slice(0, 5)
      .map((s) => s.emoji)
      .join(" ");
    entry.innerHTML = `
      <div class="journal-entry-top">
        <span class="journal-entry-title">${symbols ? symbols + " " : ""}${escapeHtml(dream.title || "Untitled dream")}</span>
        <span class="journal-entry-date">${formatDate(dream.date)}</span>
      </div>
      <p class="journal-entry-preview">${escapeHtml(dream.text)}</p>
      <div class="journal-entry-detail hidden">
        <p class="full-text">${escapeHtml(dream.text)}</p>
        <div class="journal-entry-actions">
          <button class="btn-ghost reinterpret-btn">🔮 Re-interpret</button>
          <button class="btn-ghost danger delete-btn">🗑 Delete</button>
        </div>
      </div>`;

    entry.querySelector(".journal-entry-top").addEventListener("click", () => {
      entry.querySelector(".journal-entry-detail").classList.toggle("hidden");
    });
    entry.querySelector(".reinterpret-btn").addEventListener("click", () => {
      $("#dream-title").value = dream.title || "";
      $("#dream-text").value = dream.text;
      $("#dream-mood").value = dream.mood || "";
      runInterpretation();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    entry.querySelector(".delete-btn").addEventListener("click", () => {
      saveDreams(loadDreams().filter((d) => d.id !== dream.id));
      renderJournal($("#journal-search").value);
    });

    list.appendChild(entry);
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- wiring ---------- */

function runInterpretation() {
  const text = $("#dream-text").value.trim();
  if (!text) return;
  const title = $("#dream-title").value.trim();
  const mood = $("#dream-mood").value;
  const lens = $("#dream-lens").value;

  const result = interpret(text, mood, lens);
  currentResult = { title, text, mood, lens, result };
  renderResult(title, result, lens);
}

$("#dream-form").addEventListener("submit", (e) => {
  e.preventDefault();
  runInterpretation();
});

$("#save-btn").addEventListener("click", () => {
  if (!currentResult) return;
  const dreams = loadDreams();
  dreams.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    date: new Date().toISOString(),
    title: currentResult.title,
    text: currentResult.text,
    mood: currentResult.mood,
    lens: currentResult.lens,
    symbolIds: currentResult.result.found.map((f) => f.symbol.id)
  });
  saveDreams(dreams);
  const btn = $("#save-btn");
  btn.textContent = "✓ Saved";
  btn.classList.add("saved");
  btn.disabled = true;
  renderJournal($("#journal-search").value);
});

$("#journal-search").addEventListener("input", (e) => renderJournal(e.target.value));

renderJournal();
