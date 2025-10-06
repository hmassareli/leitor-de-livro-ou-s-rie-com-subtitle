// ===========================
// Utilitários Gerais
// ===========================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

const formatTime = (secs) => {
  if (isNaN(secs)) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
};

// Configurações
const DEV_CONTACT_EMAIL = "henrique.massareli@gmail.com"; // usado para aumentar cota MyMemory
const TRANSLATION_DELAY_MS = 300; // atraso debounce após mouseup

const notify = (msg, type = "info", timeout = 2600) => {
  const wrap = $("#notifications");
  const div = document.createElement("div");
  div.className = `note ${type}`;
  div.textContent = msg;
  wrap.appendChild(div);
  setTimeout(() => {
    div.style.opacity = "0";
    div.style.transform = "translateY(4px)";
    setTimeout(() => div.remove(), 350);
  }, timeout);
};

// ===========================
// Parser SRT
// ===========================
function parseSRT(text) {
  const entries = [];
  // Normaliza quebra de linha
  const blocks = text.replace(/\r/g, "").split(/\n\n+/);
  for (const block of blocks) {
    const lines = block.trim().split(/\n/);
    if (lines.length >= 2) {
      // Primeira linha pode ser índice
      let timeLineIndex = 0;
      if (/^\d+$/.test(lines[0].trim())) timeLineIndex = 1;
      const timeLine = lines[timeLineIndex];
      const match =
        timeLine &&
        timeLine.match(
          /(\d{2}):(\d{2}):(\d{2}),(\d{3})\s+-->\s+(\d{2}):(\d{2}):(\d{2}),(\d{3})/
        );
      if (!match) continue;
      const toSeconds = (h, m, s, ms) => +h * 3600 + +m * 60 + +s + +ms / 1000;
      const start = toSeconds(match[1], match[2], match[3], match[4]);
      const end = toSeconds(match[5], match[6], match[7], match[8]);
      const textLines = lines
        .slice(timeLineIndex + 1)
        .join("\n")
        .trim();
      entries.push({ start, end, text: textLines });
    }
  }
  return entries.sort((a, b) => a.start - b.start);
}

// ===========================
// Estado da Aplicação
// ===========================
const state = {
  subtitles: [],
  currentIndex: -1,
  vocab: [],
  selectedOriginal: "",
  selectedTranslated: "",
  translationAbort: null,
  pendingSelection: "",
};

// Cache simples para evitar chamadas repetidas (case-insensitive)
const translationCache = new Map();

// ===========================
// Persistência Vocabulário
// ===========================
const VOCAB_KEY = "audioReader.vocab.v1";
function loadVocab() {
  try {
    state.vocab = JSON.parse(localStorage.getItem(VOCAB_KEY) || "[]");
  } catch {
    state.vocab = [];
  }
  renderVocab();
}
function saveVocab() {
  localStorage.setItem(VOCAB_KEY, JSON.stringify(state.vocab));
}

// ===========================
// Tradução (API MyMemory simples c/ fallback)
// ===========================
async function translateText(text, target = "pt-BR") {
  const cleaned = text.trim();
  if (!cleaned) return "";
  const key = cleaned.toLowerCase() + "=>" + target.toLowerCase();
  if (translationCache.has(key)) return translationCache.get(key);
  // Abortar requisição anterior
  if (state.translationAbort) state.translationAbort.abort();
  const controller = new AbortController();
  state.translationAbort = controller;
  try {
    const q = encodeURIComponent(cleaned);
    const langpair = encodeURIComponent(`en|pt`); // heurística: assume EN->PT
    const url = `https://api.mymemory.translated.net/get?q=${q}&langpair=${langpair}&de=${encodeURIComponent(
      DEV_CONTACT_EMAIL
    )}`;
    const res = await fetch(url, { signal: controller.signal });
    const data = await res.json();
    if (data && data.responseData) {
      const t = data.responseData.translatedText;
      translationCache.set(key, t);
      return t;
    }
    translationCache.set(key, cleaned);
    return cleaned; // fallback
  } catch (e) {
    console.warn("Falha tradução", e);
    translationCache.set(key, cleaned);
    return cleaned;
  }
}

// ===========================
// Elementos DOM
// ===========================
// Substituímos o antigo elemento de áudio por um elemento de vídeo genérico (#media)
// que também pode reproduzir apenas áudio (mostrando apenas controles) ou vídeo (exibindo imagem).
// Para manter compatibilidade de nomes em futuras refactors podemos referenciar como mediaEl.
const mediaEl =
  document.querySelector("#media") ||
  document.querySelector("#audio") ||
  document.querySelector("#mediaAudioFallback");
const playPauseBtn = $("#playPauseBtn");
const backBtn = $("#backBtn");
const forwardBtn = $("#forwardBtn");
const speedSelect = $("#speedSelect");
const seekBar = $("#seekBar");
const currentTimeEl = $("#currentTime");
const durationEl = $("#duration");
const currentSubtitleEl = $("#currentSubtitle");
const audioInput = $("#audioInput");
const srtInput = $("#srtInput");
const vocabList = $("#vocabList");
const vocabSearch = $("#vocabSearch");
const emptyVocabMsg = $("#emptyVocabMsg");
const exportVocabBtn = $("#exportVocabBtn");
const tooltip = $("#selectionTooltip");
const tooltipOriginal = $("#tooltipOriginal");
const tooltipTranslated = $("#tooltipTranslated");
const addToVocabBtn = $("#addToVocabBtn");
const speakBtn = $("#speakBtn");
const closeTooltipBtn = $("#closeTooltipBtn");

// ===========================
// Player de Áudio
// ===========================
playPauseBtn.addEventListener("click", () => {
  if (mediaEl.paused) {
    mediaEl.play();
  } else {
    mediaEl.pause();
  }
});
mediaEl.addEventListener("play", () => {
  playPauseBtn.textContent = "⏸️";
});
mediaEl.addEventListener("pause", () => {
  playPauseBtn.textContent = "▶️";
});
mediaEl.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(mediaEl.duration);
  seekBar.max = mediaEl.duration || 0;
  // Ajusta aspect-ratio real do vídeo (se for vídeo) para evitar corte.
  try {
    if (mediaEl.videoWidth && mediaEl.videoHeight) {
      const ratio = mediaEl.videoWidth / mediaEl.videoHeight;
      const container = document.getElementById("videoContainer");
      if (container) {
        container.style.aspectRatio = `${mediaEl.videoWidth} / ${mediaEl.videoHeight}`;
        // Em casos de vídeos verticais exagerados, limitamos largura e deixamos espaço lateral.
        if (ratio < 0.8) {
          container.style.maxWidth = "min(420px, 100%)";
          container.style.marginInline = "auto";
        } else {
          container.style.maxWidth = "";
        }
      }
    }
  } catch (err) {
    console.warn("Não foi possível ajustar aspect-ratio dinamicamente", err);
  }
});
mediaEl.addEventListener("timeupdate", () => {
  seekBar.value = mediaEl.currentTime;
  currentTimeEl.textContent = formatTime(mediaEl.currentTime);
  updateCurrentSubtitle(mediaEl.currentTime);
});
seekBar.addEventListener("input", () => {
  mediaEl.currentTime = +seekBar.value;
  updateCurrentSubtitle(mediaEl.currentTime, true);
});
speedSelect.addEventListener("change", () => {
  mediaEl.playbackRate = +speedSelect.value;
  notify(`Velocidade: ${speedSelect.value}x`, "info", 1500);
});
backBtn.addEventListener("click", () => {
  mediaEl.currentTime = Math.max(0, mediaEl.currentTime - 10);
});
forwardBtn.addEventListener("click", () => {
  mediaEl.currentTime = Math.min(mediaEl.duration, mediaEl.currentTime + 10);
});

// ===========================
// Atualização de legenda em tempo real
// ===========================
function updateCurrentSubtitle(currentTime, force = false) {
  if (!state.subtitles.length) return;
  let idx = state.currentIndex;
  // Se tempo atual ainda dentro do intervalo atual, nada a fazer
  if (!force && idx >= 0) {
    const cur = state.subtitles[idx];
    if (currentTime >= cur.start && currentTime <= cur.end) return; // permanece
  }
  // Avanço / retrocesso linear rápido (listas pequenas) corrigido:
  // Antes comparava com 'next.end', causando atraso até o final da próxima legenda.
  if (idx >= 0) {
    const subs = state.subtitles;
    // Avançar: enquanto o tempo já passou do fim da atual, tentar caminhar para frente
    if (currentTime > subs[idx].end) {
      while (idx + 1 < subs.length && currentTime >= subs[idx + 1].start) {
        idx++;
        if (currentTime <= subs[idx].end) break; // encontramos a legenda correta
      }
    }
    // Retroceder: se voltamos antes do início da atual
    else if (currentTime < subs[idx].start) {
      while (idx > 0 && currentTime < subs[idx].start) {
        idx--;
        if (currentTime >= subs[idx].start && currentTime <= subs[idx].end)
          break;
      }
    }
    // Verificação final: se ainda não estamos dentro de uma legenda válida, faz busca completa
    if (
      idx < 0 ||
      currentTime < subs[idx].start ||
      currentTime > subs[idx].end
    ) {
      idx = state.subtitles.findIndex(
        (s) => currentTime >= s.start && currentTime <= s.end
      );
    }
  } else {
    // Sem índice atual conhecido, faz busca
    idx = state.subtitles.findIndex(
      (s) => currentTime >= s.start && currentTime <= s.end
    );
  }
  if (idx === -1) {
    // Talvez entre legendas
    const before = state.subtitles.findLastIndex((s) => s.start <= currentTime);
    if (
      before !== -1 &&
      currentTime > state.subtitles[before].end &&
      before + 1 < state.subtitles.length &&
      currentTime < state.subtitles[before + 1].start
    ) {
      currentSubtitleEl.textContent = "";
      currentSubtitleEl.classList.remove("highlight");
    }
    state.currentIndex = -1;
    return;
  }
  if (idx !== state.currentIndex) {
    state.currentIndex = idx;
    currentSubtitleEl.textContent = state.subtitles[idx].text.replace(
      /<[^>]+>/g,
      ""
    );
    currentSubtitleEl.classList.add("highlight");
    setTimeout(() => currentSubtitleEl.classList.remove("highlight"), 550);
  }
}

// ===========================
// Carregamento de Arquivos
// ===========================
audioInput.addEventListener("change", (e) => handleMediaFiles(e.target.files));
srtInput.addEventListener("change", (e) => handleSrtFiles(e.target.files));

function handleMediaFiles(fileList) {
  if (!fileList || !fileList.length) return;
  const file = fileList[0];
  const url = URL.createObjectURL(file);
  const isVideo =
    /^video\//i.test(file.type) ||
    /(\.mp4|\.webm|\.m4v|\.mov)$/i.test(file.name);
  mediaEl.src = url;
  mediaEl.removeAttribute("hidden");
  const container = document.getElementById("videoContainer");
  if (container) {
    container.hidden = !isVideo; // só mostra container estilizado se for vídeo
  }
  if (isVideo) {
    mediaEl.setAttribute("controls", "");
    mediaEl.style.display = "block";
  } else {
    mediaEl.setAttribute("controls", "");
    mediaEl.style.display = "block";
  }
  mediaEl.pause();
  playPauseBtn.textContent = "▶️";
  currentTimeEl.textContent = "0:00";
  seekBar.value = 0;
  notify(
    `${isVideo ? "Vídeo" : "Áudio"} carregado: ${file.name}. Pressione Play.`,
    "success"
  );
  if (!state.subtitles.length) {
    currentSubtitleEl.textContent = `${
      isVideo ? "Mídia" : "Áudio"
    } pronto. Carregue a legenda ou pressione Play.`;
  }
}

function handleSrtFiles(fileList) {
  if (!fileList || !fileList.length) return;
  const file = fileList[0];
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state.subtitles = parseSRT(reader.result);
      state.currentIndex = -1;
      notify(`Legenda carregada (${state.subtitles.length} linhas)`, "success");
      if (state.subtitles.length) {
        currentSubtitleEl.textContent = "Pronto. Pressione Play.";
      }
    } catch (err) {
      console.error(err);
      notify("Erro ao parsear SRT", "error");
    }
  };
  reader.readAsText(file, "utf-8");
}

// Drag & Drop
function setupDropzone(el, type) {
  el.addEventListener("click", () => {
    if (type === "audio" || type === "media") audioInput.click();
    else srtInput.click();
  });
  ["dragenter", "dragover"].forEach((evt) =>
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.add("dragover");
    })
  );
  ["dragleave", "drop"].forEach((evt) =>
    el.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      el.classList.remove("dragover");
    })
  );
  el.addEventListener("drop", (e) => {
    const files = e.dataTransfer.files;
    if (type === "audio" || type === "media") handleMediaFiles(files);
    else handleSrtFiles(files);
  });
}
setupDropzone($("#audioDrop"), "media");
setupDropzone($("#srtDrop"), "srt");

// ===========================
// Seleção + Tooltip
// ===========================
let tooltipVisible = false;
// Novo fluxo: só traduz depois de mouseup/pointerup + debounce
let translationDebounceTimer = null;
let lastRequestedSelection = "";

document.addEventListener("selectionchange", () => {
  const sel = window.getSelection();
  if (!sel) return;
  const text = sel.toString().trim();
  if (!text) {
    state.pendingSelection = "";
    if (tooltipVisible) hideTooltip();
    return;
  }
  if (text.length > 160) {
    // limite de segurança
    state.pendingSelection = "";
    if (tooltipVisible) hideTooltip();
    return;
  }
  // Pausa o áudio apenas quando algo selecionado (mantido do requisito anterior)
  if (!mediaEl.paused) mediaEl.pause();
  state.pendingSelection = text; // aguardará mouseup
});

function finalizeSelectionForTranslation() {
  const text = state.pendingSelection;
  if (!text) {
    return;
  }
  state.selectedOriginal = text;
  tooltipOriginal.textContent = text;
  tooltipTranslated.textContent = "Traduzindo...";
  positionTooltip();
  showTooltip();
  // Debounce para evitar explosão de chamadas se usuário fizer múltiplos pequenos ajustes
  clearTimeout(translationDebounceTimer);
  translationDebounceTimer = setTimeout(() => {
    // Evita traduzir de novo igual
    if (lastRequestedSelection === text) {
      // Já deve estar em cache, tenta usar
      const keyBase = text.toLowerCase() + "=>pt-br";
      if (translationCache.has(keyBase)) {
        const t = translationCache.get(keyBase);
        state.selectedTranslated = t;
        tooltipTranslated.textContent = t;
      }
      return;
    }
    lastRequestedSelection = text;
    translateText(text).then((tr) => {
      if (state.selectedOriginal === text) {
        state.selectedTranslated = tr;
        tooltipTranslated.textContent = tr;
      }
    });
  }, TRANSLATION_DELAY_MS); // atraso configurável após soltar o mouse
}

["mouseup", "pointerup", "touchend", "keyup"].forEach((evt) => {
  document.addEventListener(evt, (e) => {
    // Para keyup (seleção por teclado) dispara também se houve mudança
    if (evt === "keyup") {
      if (!state.pendingSelection) return;
    }
    // Para mouse/pointer/touch garante que há algo a traduzir
    if (!state.pendingSelection) return;
    finalizeSelectionForTranslation();
  });
});

function positionTooltip() {
  const sel = window.getSelection();
  if (!sel.rangeCount) return;
  const range = sel.getRangeAt(0).cloneRange();
  const rect = range.getBoundingClientRect();
  // Dimensões atuais do tooltip (mesmo invisível ainda tem tamanho)
  const th = tooltip.offsetHeight || 140;
  const tw = tooltip.offsetWidth || 260;
  const gap = 12; // espaço entre seleção e tooltip
  let centerX = rect.left + rect.width / 2;
  let centerY = rect.top - gap - th / 2; // tentativa: acima

  // Se não cabe acima, coloca abaixo
  if (centerY - th / 2 < 4) {
    centerY = rect.bottom + gap + th / 2;
  }

  // Limites horizontais
  const vw = window.innerWidth;
  const halfW = tw / 2;
  if (centerX - halfW < 8) centerX = halfW + 8;
  if (centerX + halfW > vw - 8) centerX = vw - halfW - 8;

  tooltip.style.left = centerX + "px";
  tooltip.style.top = centerY + "px";
}
function showTooltip() {
  tooltip.setAttribute("aria-hidden", "false");
  tooltip.classList.add("visible");
  tooltipVisible = true;
}
function hideTooltip() {
  tooltip.setAttribute("aria-hidden", "true");
  tooltip.classList.remove("visible");
  tooltipVisible = false;
}
closeTooltipBtn.addEventListener("click", hideTooltip);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideTooltip();
});

// Reposiciona ao scroll/resize
["scroll", "resize"].forEach((evt) =>
  window.addEventListener(
    evt,
    () => {
      if (tooltipVisible) positionTooltip();
    },
    true
  )
);

// ===========================
// Vocabulário
// ===========================
addToVocabBtn.addEventListener("click", () => {
  if (!state.selectedOriginal) return;
  const exists = state.vocab.some(
    (v) =>
      v.orig === state.selectedOriginal && v.trans === state.selectedTranslated
  );
  if (exists) {
    notify("Já salvo", "info", 1500);
    return;
  }
  state.vocab.unshift({
    orig: state.selectedOriginal,
    trans: state.selectedTranslated || state.selectedOriginal,
    date: Date.now(),
  });
  saveVocab();
  renderVocab();
  notify("Adicionado ao vocabulário", "success");
});

function renderVocab(filter = "") {
  vocabList.innerHTML = "";
  const items = state.vocab.filter(
    (v) =>
      !filter ||
      v.orig.toLowerCase().includes(filter) ||
      v.trans.toLowerCase().includes(filter)
  );
  emptyVocabMsg.style.display = items.length ? "none" : "block";
  const tpl = $("#vocabItemTemplate");
  for (const v of items) {
    const node = tpl.content.firstElementChild.cloneNode(true);
    node.querySelector(".orig").textContent = v.orig;
    node.querySelector(".trans").textContent = v.trans;
    node.querySelector(".date").textContent = new Date(
      v.date
    ).toLocaleDateString();
    node.querySelector(".remove-btn").addEventListener("click", () => {
      state.vocab = state.vocab.filter(
        (x) => !(x.orig === v.orig && x.trans === v.trans && x.date === v.date)
      );
      saveVocab();
      renderVocab(vocabSearch.value.trim().toLowerCase());
      notify("Removido", "info", 1400);
    });
    vocabList.appendChild(node);
  }
}
vocabSearch.addEventListener("input", (e) => {
  renderVocab(e.target.value.trim().toLowerCase());
});

// Exportação CSV
exportVocabBtn.addEventListener("click", () => {
  if (!state.vocab.length) {
    notify("Vocabulário vazio", "error");
    return;
  }
  const header = "original,traducao,data";
  const rows = state.vocab.map((v) => {
    const date = new Date(v.date).toISOString();
    return [v.orig, v.trans, date]
      .map((val) => '"' + val.replace(/"/g, '""') + '"')
      .join(",");
  });
  const csv = [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "vocabulario.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  notify("Exportado CSV", "success");
});

// ===========================
// Pronúncia (Speech Synthesis)
// ===========================
speakBtn.addEventListener("click", () => {
  if (!state.selectedOriginal) return;
  const utter = new SpeechSynthesisUtterance(state.selectedOriginal);
  utter.lang = "en-US"; // heurística
  speechSynthesis.cancel();
  speechSynthesis.speak(utter);
});

// ===========================
// Inicialização
// ===========================
loadVocab();
notify("Pronto. Carregue áudio e legenda.", "info", 3000);

// Acessibilidade: clique fora fecha tooltip
document.addEventListener("mousedown", (e) => {
  if (tooltipVisible && !tooltip.contains(e.target)) {
    const sels = window.getSelection();
    if (sels && !sels.toString()) hideTooltip();
  }
});

// Pequeno fallback: se existir arquivo exemplo.srt e não carregar nada manualmente, permitir fetch
fetch("exemplo.srt")
  .then((r) => (r.ok ? r.text() : Promise.reject()))
  .then((txt) => {
    if (!state.subtitles.length) {
      state.subtitles = parseSRT(txt);
      currentSubtitleEl.textContent = "Exemplo carregado. Pressione Play.";
    }
  })
  .catch(() => {});
