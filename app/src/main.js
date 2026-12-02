(() => {
  'use strict';

  const NEW_DECKS = ['shapes', 'body', 'days', 'feelings', 'verbs'];
  const WORDLIKE_DECKS = ['words', 'colors', 'numbers', 'sentences', 'vocabulary', ...NEW_DECKS];
  const LONGTEXT_DECKS = ['opposites', 'sentences', 'vocabulary'];
  const decks = {
    words: { cards: window.ARABIC_CARDS, count: 140, label: 'Alphabet', singular: 'word', title: 'Alphabet', arabic: 'الْأَبْجَدِيَّةُ الْعَرَبِيَّة', storage: 'arabic-alphabet-last-card' },
    colors: { cards: window.ARABIC_COLORS, count: 12, label: 'Colors', singular: 'color', title: 'Colors', arabic: 'الأَلْوَانُ العَرَبِيَّة', storage: 'arabic-colors-last-card' },
    numbers: { cards: window.ARABIC_NUMBERS, count: 28, label: 'Numbers', singular: 'number', title: 'Numbers', arabic: 'الأَرْقَامُ العَرَبِيَّة', storage: 'arabic-numbers-last-card' },
    opposites: { cards: window.ARABIC_OPPOSITES, count: 20, label: 'Opposites', singular: 'pair', title: 'Opposites', arabic: 'الأَضْدَادُ العَرَبِيَّة', storage: 'arabic-opposites-last-card' },
    sentences: { cards: window.ARABIC_SENTENCES, count: 200, label: 'Sentences', singular: 'sentence', title: 'Sentences', arabic: 'الْجُمَلُ الْعَرَبِيَّةُ', storage: 'arabic-sentences-last-card' },
    vocabulary: { cards: window.ARABIC_VOCABULARY, count: 200, label: 'Vocabulary', singular: 'word', title: 'Vocabulary', arabic: 'الْمُفْرَدَاتُ الْعَرَبِيَّة', storage: 'arabic-vocabulary-last-card' },
    shapes: { cards: window.ARABIC_SHAPES, count: 12, label: 'Shapes', singular: 'shape', title: 'Shapes', arabic: 'الْأَشْكَالُ الْعَرَبِيَّة', storage: 'arabic-shapes-last-card' },
    body: { cards: window.ARABIC_BODY, count: 14, label: 'Body', plural: 'BODY PARTS', singular: 'body part', title: 'Body Parts', arabic: 'أَجْزَاءُ الْجِسْمِ', storage: 'arabic-body-last-card' },
    days: { cards: window.ARABIC_DAYS, count: 7, label: 'Days', singular: 'day', title: 'Days of the Week', arabic: 'أَيَّامُ الْأُسْبُوعِ', storage: 'arabic-days-last-card' },
    feelings: { cards: window.ARABIC_FEELINGS, count: 20, label: 'Feelings', singular: 'feeling', title: 'Feelings', arabic: 'الْمَشَاعِرُ الْعَرَبِيَّة', storage: 'arabic-feelings-last-card' },
    verbs: { cards: window.ARABIC_VERBS, count: 60, label: 'Verbs', singular: 'verb', title: 'Verbs', arabic: 'الْأَفْعَالُ الْعَرَبِيَّة', storage: 'arabic-verbs-last-card' },
  };
  if (Object.values(decks).some((deck) => !Array.isArray(deck.cards) || deck.cards.length !== deck.count)) {
    document.body.textContent = 'The flashcard data could not be loaded.';
    return;
  }

  const $ = (id) => document.getElementById(id);
  const stage = $('stage');
  const viewport = $('viewport');
  const card = $('card');
  const picture = $('picture');
  const pictureWebp = $('picture-webp');
  const letterName = $('letter-name');
  const letter = $('letter');
  const arabicWord = $('arabic-word');
  const meaning = $('meaning');
  const wordProgress = $('word-progress');
  const counter = $('counter');
  const prevWord = $('prev-word');
  const nextWord = $('next-word');
  const prevLetter = $('prev-letter');
  const nextLetter = $('next-letter');
  const soundStatus = $('sound-status');
  const modeToggle = $('mode-toggle');
  const modeLabel = $('mode-label');
  const deckMenu = $('deck-menu');
  const overviewToggle = $('overview-toggle');
  const overviewLabel = $('overview-label');
  const letterOverview = $('letter-overview');
  const overviewClose = $('overview-close');
  const overviewTitle = $('overview-title');
  const overviewDescription = document.querySelector('.overview-header p');
  const letterGrid = $('letter-grid');
  const wordDots = $('word-dots');
  const oppSplit = $('opposites-split');
  const oppTopImg = $('opp-top-img');
  const oppTopWord = $('opp-top-word');
  const oppTopMeaning = $('opp-top-meaning');
  const oppBottomImg = $('opp-bottom-img');
  const oppBottomWord = $('opp-bottom-word');
  const oppBottomMeaning = $('opp-bottom-meaning');
  const fullscreenButton = $('fullscreen-button');
  const shuffleToggle = $('shuffle-toggle');
  const firstToggle = $('first-toggle');
  const viewToggle = $('view-toggle');
  const viewToggleLabel = $('view-toggle-label');
  const deckProgress = $('deck-progress');
  const deckProgressFill = $('deck-progress-fill');
  const deckProgressLabel = $('deck-progress-label');
  const deckProgressLeft = $('deck-progress-left');
  const resumePrompt = $('resume-prompt');
  const resumeLabel = $('resume-label');
  const resumeStart = $('resume-start');
  const resumeContinue = $('resume-continue');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileConnection = window.matchMedia('(max-width: 700px)');
  const portraitLayout = window.matchMedia('(max-width: 700px) and (orientation: portrait)');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const preloadedImages = new Set();
  const supportsWebP = (() => {
    try {
      return document.createElement('canvas').toDataURL('image/webp').startsWith('data:image/webp');
    } catch (_) { return false; }
  })();

  function isCardHash() {
    return /^(?:#\d+|#(?:words|colors?|numbers|opposites|sentences|vocabulary|shapes|body|days|feelings|verbs)-\d+)$/i.test(window.location.hash);
  }

  function modeFromHash() {
    const match = window.location.hash.match(/^#(colors?|numbers|opposites|sentences|vocabulary|shapes|body|days|feelings|verbs)-\d+$/i);
    if (!match) return 'words';
    return match[1].toLowerCase() === 'color' ? 'colors' : match[1].toLowerCase();
  }

  const initialHasHash = isCardHash();
  let mode = modeFromHash();
  if (!initialHasHash) {
    try {
      const lastMode = window.localStorage.getItem('arabic-last-mode');
      if (lastMode && decks[lastMode]) mode = lastMode;
    } catch (_) { /* Storage may be unavailable. */ }
  }
  let cards = decks[mode].cards;
  let index = 0;
  let preloadToken = 0;
  let renderToken = 0;
  let idleWork = null;
  let focusBeforeOverview = null;
  let shuffleActive = false;
  let shuffleOrder = [];
  let shufflePosition = 0;
  let savedIndex = readSavedIndex();

  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function storageKey() { return decks[mode].storage; }
  function hashFor(target) { return mode === 'words' ? `#${target + 1}` : `#${mode}-${target + 1}`; }

  function indexFromHash() {
    const match = window.location.hash.match(/(\d+)$/);
    const value = match ? Number.parseInt(match[1], 10) : 1;
    return Number.isFinite(value) ? clamp(value - 1, 0, cards.length - 1) : 0;
  }

  function readSavedIndex() {
    try {
      const value = Number.parseInt(window.localStorage.getItem(storageKey()), 10);
      return Number.isFinite(value) ? clamp(value - 1, 0, cards.length - 1) : 0;
    } catch (_) { return 0; }
  }

  function savePosition() {
    try {
      window.localStorage.setItem(storageKey(), String(index + 1));
      window.localStorage.setItem('arabic-last-mode', mode);
    } catch (_) { /* Storage may be unavailable. */ }
  }

  function updateNavigationState() {
    const data = cards[index];
    prevWord.disabled = shuffleActive ? shufflePosition === 0 : index === 0;
    nextWord.disabled = shuffleActive ? shufflePosition === shuffleOrder.length - 1 : index === cards.length - 1;
    prevLetter.disabled = mode !== 'words' || data.letterIndex === 0;
    nextLetter.disabled = mode !== 'words' || data.letterIndex === 27;
    const cardName = decks[mode].singular;
    prevWord.setAttribute('aria-label', `Previous ${cardName}`);
    nextWord.setAttribute('aria-label', `Next ${cardName}`);
    prevWord.title = `Previous ${cardName}`;
    nextWord.title = `Next ${cardName}`;
  }

  function updateShuffleButton() {
    shuffleToggle.setAttribute('aria-pressed', String(shuffleActive));
    shuffleToggle.setAttribute('aria-label', `Turn shuffle mode ${shuffleActive ? 'off' : 'on'}`);
    shuffleToggle.title = shuffleActive ? 'Turn shuffle off' : 'Shuffle cards';
  }

  function disableShuffle() {
    shuffleActive = false;
    shuffleOrder = [];
    shufflePosition = 0;
    updateShuffleButton();
    updateNavigationState();
  }

  const viewedKey = () => `arabic-viewed-${mode}`;
  let viewed = new Set();
  function paintProgress() {
    const total = cards.length;
    const seen = viewed.size;
    const left = total - seen;
    const pct = Math.min(100, (seen / total) * 100);
    deckProgressFill.style.width = `${pct}%`;
    deckProgressLabel.textContent = `${seen} of ${total} cards seen`;
    deckProgressLeft.textContent = `${left} left`;
    deckProgress.setAttribute('aria-valuemax', String(total));
    deckProgress.setAttribute('aria-valuenow', String(seen));
    deckProgress.setAttribute('aria-valuetext', `${seen} of ${total} cards seen. ${left} left.`);
    deckProgress.title = `${seen} of ${total} cards seen; ${left} left`;
  }
  function loadViewed() {
    try {
      const stored = JSON.parse(localStorage.getItem(viewedKey()) || '[]');
      viewed = new Set(Array.isArray(stored)
        ? stored.filter((cardIndex) => Number.isInteger(cardIndex) && cardIndex >= 0 && cardIndex < cards.length)
        : []);
    } catch (_) { viewed = new Set(); }
    paintProgress();
  }
  function resetViewed() {
    viewed = new Set();
    try { localStorage.removeItem(viewedKey()); } catch (_) {}
    paintProgress();
  }
  function markViewed(cardIndex) {
    // Count every card that is opened, even during very fast navigation.
    // Waiting for a timer here used to drop intermediate cards from the run.
    if (viewed.has(cardIndex)) return;
    viewed.add(cardIndex);
    try { localStorage.setItem(viewedKey(), JSON.stringify([...viewed])); } catch (_) {}
    paintProgress();
  }
  // A deliberate jump (overview menu, START, Home) restarts the run from that
  // card: progress then matches the position instead of an older, fuller count.
  function syncViewedTo(cardIndex) {
    viewed = new Set(Array.from({ length: cardIndex + 1 }, (_, seenIndex) => seenIndex));
    try { localStorage.setItem(viewedKey(), JSON.stringify([...viewed])); } catch (_) {}
    paintProgress();
  }

  function enableShuffle() {
    const remaining = cards.map((_, cardIndex) => cardIndex).filter((cardIndex) => cardIndex !== index);
    for (let position = remaining.length - 1; position > 0; position -= 1) {
      const randomPosition = Math.floor(Math.random() * (position + 1));
      [remaining[position], remaining[randomPosition]] = [remaining[randomPosition], remaining[position]];
    }
    shuffleOrder = [index, ...remaining];
    shufflePosition = 0;
    shuffleActive = true;
    resetViewed();
    markViewed(index);
    updateShuffleButton();
    updateNavigationState();
  }

  function toggleShuffle() {
    resumePrompt.hidden = true;
    if (shuffleActive) disableShuffle(); else enableShuffle();
    preloadAround(index);
    savePosition();
    soundStatus.textContent = shuffleActive
      ? `Shuffle mode on. Use previous and next to move through the shuffled ${mode} deck.`
      : 'Shuffle mode off. Navigation is back in the original order.';
  }

  function fitStage() {
    const width = portraitLayout.matches ? 390 : 960;
    const height = portraitLayout.matches ? 720 : 540;
    const visual = window.visualViewport;
    // Fit browser chrome changes, but do not undo a user's deliberate pinch zoom.
    const useVisualSize = visual && visual.scale === 1;
    const vw = useVisualSize ? visual.width : window.innerWidth;
    const vh = useVisualSize ? visual.height : window.innerHeight;
    const scale = Math.min(vw / width, vh / height);
    stage.style.transform = `scale(${scale})`;
    viewport.style.width = `${width * scale}px`;
    viewport.style.height = `${height * scale}px`;
    fitArabicWord();
    fitMeaning();
  }

  function fitArabicWord() {
    const portrait = portraitLayout.matches;
    const longerText = LONGTEXT_DECKS.includes(mode);
    let size = longerText ? (portrait ? 48 : 56) : (portrait ? 58 : 72);
    // The longest sentence only fits at 30px (desktop) / 26px (portrait).
    const minimum = longerText ? (portrait ? 26 : 30) : (portrait ? 40 : 52);
    arabicWord.style.fontSize = `${size}px`;
    while (arabicWord.scrollWidth > arabicWord.clientWidth && size > minimum) {
      size -= 2;
      arabicWord.style.fontSize = `${size}px`;
    }
  }

  function fitMeaning() {
    let size = 19;
    meaning.style.fontSize = `${size}px`;
    while (meaning.scrollWidth > meaning.clientWidth && size > 14) {
      size -= 1;
      meaning.style.fontSize = `${size}px`;
    }
  }

  function luminance(hex) {
    const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
    const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }

  function readableAccent(hex) {
    const rgb = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candidate = `#${rgb.map((value) => Math.round(value).toString(16).padStart(2, '0')).join('')}`;
      if ((1.05) / (luminance(candidate) + 0.05) >= 4.6) return candidate;
      for (let channel = 0; channel < 3; channel += 1) rgb[channel] *= 0.84;
    }
    return '#5A4540';
  }

  function slowConnection() {
    return Boolean(connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType || '')));
  }

  function webpImageSource(data) { return data.src.replace(/\.(png|jpe?g)$/i, '.webp'); }

  function preferredImageSource(data) {
    const hasWebpVersion = WORDLIKE_DECKS.includes(mode);
    return supportsWebP && hasWebpVersion ? webpImageSource(data) : data.src;
  }

  function decodeImage(source) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (typeof img.decode === 'function') img.decode().then(resolve).catch(resolve);
        else resolve();
      };
      img.onerror = reject;
      img.src = source;
    });
  }

  // The combined image is split in two: the left half illustrates the first
  // English meaning (shown on top), the right half the second (bottom).
  // Arabic words are stored in display order, so the top word is the second one.
  function oppositeParts(data) {
    const words = data.word.split(' — ');
    const meanings = data.meaning.split(' — ');
    const half = (side) => data.src.replace(/\.jpe?g$/i, `-${side}.jpg`);
    return {
      top: { word: words[1] || words[0], meaning: meanings[0], src: half('left') },
      bottom: { word: words[0], meaning: meanings[1] || meanings[0], src: half('right') },
    };
  }

  function oppositeSource(src) { return supportsWebP ? src.replace(/\.jpe?g$/i, '.webp') : src; }

  async function decodeWithFallback(src) {
    const preferred = oppositeSource(src);
    try { await decodeImage(preferred); return preferred; } catch (_) { /* fall through */ }
    if (preferred === src) return null;
    try { await decodeImage(src); return src; } catch (_) { return null; }
  }

  async function prepareOppositePictures(data, token) {
    const parts = oppositeParts(data);
    const [topSrc, bottomSrc] = await Promise.all([
      decodeWithFallback(parts.top.src),
      decodeWithFallback(parts.bottom.src),
    ]);
    if (token !== renderToken) return false;
    if (!topSrc || !bottomSrc) return false;
    oppTopImg.src = topSrc;
    oppTopImg.alt = `${parts.top.meaning} illustration`;
    oppBottomImg.src = bottomSrc;
    oppBottomImg.alt = `${parts.bottom.meaning} illustration`;
    try { await Promise.all([oppTopImg.decode(), oppBottomImg.decode()]); } catch (_) { /* already decoded */ }
    return token === renderToken;
  }

  async function prepareCardPicture(data, token, cardMode) {
    const hasWebpVersion = WORDLIKE_DECKS.includes(cardMode);
    const preferred = supportsWebP && hasWebpVersion ? webpImageSource(data) : data.src;
    try {
      await decodeImage(preferred);
    } catch (_) {
      if (preferred === data.src) return false;
      try { await decodeImage(data.src); } catch (_) { return false; }
    }
    if (token !== renderToken) return false;
    pictureWebp.srcset = hasWebpVersion ? webpImageSource(data) : '';
    picture.dataset.cardSrc = data.src;
    picture.src = data.src;
    if (typeof picture.decode === 'function') {
      try { await picture.decode(); } catch (_) { /* The already-decoded fallback remains usable. */ }
    }
    return token === renderToken;
  }

  function speculativeLoad(src) {
    if (preloadedImages.has(src)) return;
    preloadedImages.add(src);
    const img = new Image();
    img.src = src;
    if (typeof img.decode === 'function') {
      img.decode().catch(() => preloadedImages.delete(src));
    } else {
      img.addEventListener('error', () => preloadedImages.delete(src), { once: true });
    }
  }

  function preloadImage(target) {
    if (!Number.isInteger(target) || target < 0 || target >= cards.length) return;
    if (mode === 'opposites') {
      const parts = oppositeParts(cards[target]);
      speculativeLoad(oppositeSource(parts.top.src));
      speculativeLoad(oppositeSource(parts.bottom.src));
      return;
    }
    speculativeLoad(preferredImageSource(cards[target]));
  }

  function cancelIdlePreload() {
    if (!idleWork) return;
    if (idleWork.type === 'idle' && 'cancelIdleCallback' in window) window.cancelIdleCallback(idleWork.id);
    else window.clearTimeout(idleWork.id);
    idleWork = null;
  }

  function preloadAround(current) {
    preloadToken += 1;
    const token = preloadToken;
    cancelIdlePreload();
    if (slowConnection()) return;
    const nextTarget = shuffleActive ? shuffleOrder[shufflePosition + 1] : current + 1;
    preloadImage(nextTarget);
    if (mobileConnection.matches && !shuffleActive) return;
    let targets;
    if (shuffleActive) {
      targets = mobileConnection.matches ? [shuffleOrder[shufflePosition + 2]] : [
        shuffleOrder[shufflePosition - 1], shuffleOrder[shufflePosition + 2], shuffleOrder[shufflePosition + 3],
      ];
    } else if (mode !== 'words') {
      targets = [current - 1, current + 2];
    } else {
      const letterIndex = cards[current].letterIndex;
      targets = [current - 1, current + 2, (letterIndex - 1) * 5, (letterIndex + 1) * 5];
    }
    const loadNeighbors = () => {
      idleWork = null;
      if (token === preloadToken) for (const target of targets) preloadImage(target);
    };
    if ('requestIdleCallback' in window) idleWork = { type: 'idle', id: window.requestIdleCallback(loadNeighbors, { timeout: 1600 }) };
    else idleWork = { type: 'timeout', id: window.setTimeout(loadNeighbors, 400) };
  }

  function updateWordDots() {
    if (mode !== 'words') return;
    const data = cards[index];
    [...wordDots.children].forEach((dot, wordIndex) => {
      const wordCard = cards[data.letterIndex * 5 + wordIndex];
      dot.setAttribute('aria-label', `Word ${wordIndex + 1}: ${wordCard.meaning}`);
      dot.title = wordCard.meaning;
      dot.setAttribute('aria-current', String(wordIndex === data.wordIndex));
    });
  }

  function render(nextIndex, animate = true, persist = true) {
    if (persist) resumePrompt.hidden = true;
    const clampedIndex = clamp(nextIndex, 0, cards.length - 1);
    const changed = clampedIndex !== index;
    index = clampedIndex;
    const token = ++renderToken;
    const cardMode = mode;
    if (persist) savePosition();
    const data = cards[index];
    markViewed(index);
    stage.style.setProperty('--bg', data.bg);
    stage.style.setProperty('--accent', data.accent);
    stage.style.setProperty('--accent-text', readableAccent(data.accent));
    stage.style.setProperty('--halo', data.halo);
    stage.style.setProperty('--border', data.border);
    stage.style.setProperty('--deco', data.deco);
    document.title = `${data.word} · ${data.meaning} — Arabic ${decks[cardMode].title}`;
    const isOpposites = cardMode === 'opposites';
    card.classList.toggle('opposites-layout', isOpposites);
    card.classList.toggle('sentences-layout', cardMode === 'sentences' || cardMode === 'vocabulary' || NEW_DECKS.includes(cardMode));
    oppSplit.hidden = !isOpposites;
    updateNavigationState();
    updateWordDots();
    [...letterGrid.children].forEach((button, choiceIndex) => button.setAttribute('aria-current', String(choiceIndex === data.letterIndex)));
    window.history.replaceState(null, '', hashFor(index));
    preloadAround(index);
    card.setAttribute('aria-busy', 'true');

    void (async () => {
      const ready = isOpposites
        ? await prepareOppositePictures(data, token)
        : await prepareCardPicture(data, token, cardMode);
      if (token !== renderToken) return;
      if (!ready && !isOpposites) {
        pictureWebp.srcset = WORDLIKE_DECKS.includes(cardMode) ? webpImageSource(data) : '';
        picture.dataset.cardSrc = data.src;
        picture.src = data.src;
      }
      if (isOpposites) {
        const parts = oppositeParts(data);
        oppTopWord.textContent = parts.top.word;
        oppTopMeaning.textContent = parts.top.meaning;
        oppBottomWord.textContent = parts.bottom.word;
        oppBottomMeaning.textContent = parts.bottom.meaning;
      } else {
        picture.alt = `${data.meaning} illustration`;
        letterName.textContent = data.letterName;
        letter.textContent = data.letter;
        letter.classList.toggle('color-swatch', cardMode === 'colors');
        letter.style.setProperty('--swatch', data.swatch || 'transparent');
        arabicWord.textContent = data.word;
        meaning.textContent = data.meaning;
      }
      wordProgress.textContent = data.progress;
      counter.textContent = `Card ${data.counter}`;
      soundStatus.textContent = '';
      fitArabicWord();
      fitMeaning();
      card.setAttribute('aria-busy', 'false');
      if (animate && changed && !reducedMotion.matches && typeof card.animate === 'function') {
        card.animate([{ opacity: 0.55, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 180, easing: 'ease-out' });
      }
    })();
  }

  function changeWord(delta) {
    if (shuffleActive) {
      const target = shufflePosition + delta;
      if (target < 0 || target >= shuffleOrder.length) return;
      shufflePosition = target;
      render(shuffleOrder[shufflePosition]);
      return;
    }
    render(index + delta);
  }

  function changeLetter(delta) {
    if (mode !== 'words') return;
    const targetLetter = cards[index].letterIndex + delta;
    if (targetLetter < 0 || targetLetter > 27) return;
    disableShuffle();
    render(targetLetter * 5);
  }

  function goToStart() {
    // START and Home always return to normal navigation from card one;
    // keeping the old shuffle position here can leave Next wrongly disabled.
    disableShuffle();
    syncViewedTo(0);
    render(0);
  }

  function setCardControlsInert(value) {
    card.inert = value;
    for (const control of [prevWord, nextWord, prevLetter, nextLetter, fullscreenButton]) control.inert = value;
  }

  function closeOverview(restoreFocus = true) {
    if (letterOverview.hidden) return;
    letterOverview.hidden = true;
    overviewToggle.setAttribute('aria-expanded', 'false');
    setCardControlsInert(false);
    if (restoreFocus && focusBeforeOverview) focusBeforeOverview.focus();
  }

  function openOverview() {
    closeDeckMenu();
    focusBeforeOverview = document.activeElement;
    letterOverview.hidden = false;
    overviewToggle.setAttribute('aria-expanded', 'true');
    setCardControlsInert(true);
    letterGrid.children[cards[index].letterIndex].focus();
  }

  function trapOverviewFocus(event) {
    if (event.key !== 'Tab') return;
    const controls = [overviewClose, ...letterGrid.children];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (_) { soundStatus.textContent = 'Fullscreen is not available in this browser window.'; }
  }

  function updateFullscreenButton() {
    const active = Boolean(document.fullscreenElement);
    fullscreenButton.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
    fullscreenButton.title = active ? 'Exit fullscreen' : 'Fullscreen';
    fitStage();
  }

  function buildOverview() {
    letterGrid.replaceChildren();
    letterGrid.classList.toggle('color-grid', mode !== 'words');
    letterGrid.classList.toggle('number-grid', mode === 'numbers');
    letterGrid.classList.toggle('opposite-grid', mode === 'opposites' || mode === 'sentences' || mode === 'vocabulary' || NEW_DECKS.includes(mode));
    const choices = mode === 'words' ? cards.filter((data) => data.wordIndex === 0) : cards;
    for (const data of choices) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `letter-choice${mode === 'colors' ? ' color-choice' : ''}`;
      button.setAttribute('aria-label', mode === 'words' ? `Letter ${data.letter}, ${data.letterName}` : `${data.meaning}, ${data.word}`);
      button.setAttribute('aria-current', 'false');
      const number = document.createElement('span');
      number.className = 'choice-number';
      number.textContent = String(data.letterIndex + 1).padStart(2, '0');
      const glyph = document.createElement('span');
      glyph.className = mode === 'colors' ? 'choice-color' : (['opposites', 'sentences', 'vocabulary', ...NEW_DECKS].includes(mode) ? 'choice-opposite' : 'choice-letter');
      glyph.lang = 'ar';
      glyph.textContent = mode === 'words' ? data.letter : (mode === 'numbers' ? data.numeral : data.word);
      if (mode === 'colors') glyph.style.setProperty('--choice-color', data.swatch);
      button.append(number, glyph);
      button.addEventListener('click', () => {
        closeOverview();
        disableShuffle();
        const target = mode === 'words' ? data.letterIndex * 5 : data.letterIndex;
        syncViewedTo(target);
        render(target);
      });
      letterGrid.append(button);
    }
  }

  function buildWordDots() {
    wordDots.replaceChildren();
    for (let wordIndex = 0; wordIndex < 5; wordIndex += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'word-dot';
      dot.setAttribute('aria-current', 'false');
      dot.addEventListener('click', () => {
        disableShuffle();
        render(cards[index].letterIndex * 5 + wordIndex);
      });
      wordDots.append(dot);
    }
  }

  function updateModeUI() {
    const deck = decks[mode];
    const wordMode = mode === 'words';
    stage.classList.toggle('color-mode', mode === 'colors');
    stage.classList.toggle('opposite-mode', mode === 'opposites');
    modeLabel.textContent = deck.label.toUpperCase();
    modeToggle.setAttribute('aria-label', `Choose a learning deck. Current deck: ${deck.label}`);
    modeToggle.title = 'Choose a learning deck';
    overviewLabel.textContent = wordMode ? '28 LETTERS' : `${deck.count} ${deck.plural || (mode === 'opposites' ? 'PAIRS' : mode === 'vocabulary' ? 'WORDS' : deck.label.toUpperCase())}`;
    overviewToggle.setAttribute('aria-label', wordMode ? 'Choose an Arabic letter' : `Choose an Arabic ${deck.singular}`);
    overviewToggle.title = wordMode ? 'Choose a letter' : `Choose a ${deck.singular}`;
    overviewTitle.textContent = wordMode ? 'Choose a letter' : `Choose a ${deck.singular}`;
    overviewDescription.textContent = wordMode ? 'Jump to the first of its five words.' : `Jump directly to any ${deck.singular} card.`;
    document.querySelector('.english-kicker').textContent = `ARABIC ${deck.label.toUpperCase()}`;
    document.querySelector('.arabic-kicker').textContent = deck.arabic;
    wordDots.hidden = !wordMode;
    prevLetter.hidden = !wordMode;
    nextLetter.hidden = !wordMode;
    $('instructions').textContent = wordMode
      ? 'Use the left and right arrow keys to change words and the up and down arrow keys to change letters. Use the deck menu to choose another deck.'
      : `Use the left and right arrow keys to change ${deck.label.toLowerCase()}. Use the selector to jump to a card and the deck menu to change categories.`;
    [...deckMenu.querySelectorAll('[data-deck]')].forEach((button) => button.setAttribute('aria-current', String(button.dataset.deck === mode)));
  }

  function closeDeckMenu(restoreFocus = false) {
    if (deckMenu.hidden) return;
    deckMenu.hidden = true;
    modeToggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) modeToggle.focus();
  }

  function openDeckMenu() {
    closeOverview(false);
    deckMenu.hidden = false;
    modeToggle.setAttribute('aria-expanded', 'true');
    deckMenu.querySelector(`[data-deck="${mode}"]`).focus();
  }

  function switchMode(nextMode) {
    closeDeckMenu(true);
    if (!decks[nextMode] || nextMode === mode) return;
    closeOverview(false);
    disableShuffle();
    resumePrompt.hidden = true;
    mode = nextMode;
    cards = decks[mode].cards;
    loadViewed();
    savedIndex = readSavedIndex();
    index = savedIndex;
    updateModeUI();
    buildOverview();
    render(savedIndex, false);
    soundStatus.textContent = `Arabic ${decks[mode].label.toLowerCase()} cards.`;
  }

  prevWord.addEventListener('click', () => changeWord(-1));
  nextWord.addEventListener('click', () => changeWord(1));
  prevLetter.addEventListener('click', () => changeLetter(-1));
  nextLetter.addEventListener('click', () => changeLetter(1));
  modeToggle.addEventListener('click', () => {
    if (deckMenu.hidden) openDeckMenu(); else closeDeckMenu(true);
  });
  deckMenu.querySelectorAll('[data-deck]').forEach((button) => button.addEventListener('click', () => switchMode(button.dataset.deck)));

  const cacheAllBtn = $('cache-all');
  const cacheAllLabel = cacheAllBtn ? cacheAllBtn.querySelector('span') : null;
  const cacheAllArabic = cacheAllBtn ? cacheAllBtn.querySelector('span[lang="ar"]') : null;
  if (!cacheAllBtn || !('serviceWorker' in navigator)) {
    if (cacheAllBtn) cacheAllBtn.hidden = true;
  } else {
    let caching = false;
    const showDone = () => {
      cacheAllBtn.classList.add('done');
      cacheAllBtn.disabled = false;
      cacheAllLabel.textContent = 'All cards saved';
      cacheAllArabic.textContent = 'تَمَّ التَّحْمِيل';
    };
    try {
      if (localStorage.getItem('arabic-all-cached') === 'yes') showDone();
    } catch (_) { /* Storage may be unavailable. */ }
    cacheAllBtn.addEventListener('click', async () => {
      if (caching) return;
      caching = true;
      cacheAllBtn.disabled = true;
      cacheAllBtn.classList.remove('done');
      cacheAllLabel.textContent = 'Downloading…';
      try { localStorage.removeItem('arabic-all-cached'); } catch (_) {}
      try {
        const reg = await navigator.serviceWorker.ready;
        const worker = reg.active;
        if (!worker) throw new Error('no active service worker');
        await new Promise((resolve, reject) => {
          const channel = new MessageChannel();
          const timeout = setTimeout(() => reject(new Error('cache-all timed out')), 10 * 60 * 1000);
          channel.port1.onmessage = (event) => {
            const { done, total, complete, failed = 0 } = event.data;
            cacheAllLabel.textContent = `Downloading ${done} / ${total}…`;
            if (complete) {
              clearTimeout(timeout);
              channel.port1.close();
              if (failed > 0) {
                reject(new Error(`${failed} assets could not be cached`));
                return;
              }
              try { localStorage.setItem('arabic-all-cached', 'yes'); } catch (_) {}
              resolve();
            }
          };
          worker.postMessage('cache-all', [channel.port2]);
        });
        showDone();
        soundStatus.textContent = 'All cards are saved for offline use.';
      } catch (_) {
        cacheAllLabel.textContent = 'Try again';
        cacheAllBtn.disabled = false;
        try { localStorage.removeItem('arabic-all-cached'); } catch (_) {}
        soundStatus.textContent = 'Some cards could not be downloaded. Check your connection and try again.';
      }
      caching = false;
    });
  }

  document.addEventListener('click', (event) => {
    if (!deckMenu.hidden && !deckMenu.contains(event.target) && !modeToggle.contains(event.target)) closeDeckMenu();
  });
  overviewToggle.addEventListener('click', openOverview);
  overviewClose.addEventListener('click', () => closeOverview());
  letterOverview.addEventListener('click', (event) => { if (event.target === letterOverview) closeOverview(); });
  fullscreenButton.addEventListener('click', toggleFullscreen);
  shuffleToggle.addEventListener('click', toggleShuffle);
  firstToggle.addEventListener('click', goToStart);

  // Card view modes: normal (picture + words), word only, picture only.
  const VIEW_MODES = ['normal', 'words', 'pictures'];
  const VIEW_LABELS = { normal: 'NORMAL', words: 'WORDS', pictures: 'PICTURE' };
  const VIEW_HINTS = { normal: 'normal', words: 'word only', pictures: 'picture only' };
  let viewMode = 'normal';
  try {
    const stored = localStorage.getItem('arabic-view-mode');
    if (VIEW_MODES.includes(stored)) viewMode = stored;
  } catch (_) {}
  function applyViewMode() {
    card.classList.toggle('view-words', viewMode === 'words');
    card.classList.toggle('view-pictures', viewMode === 'pictures');
    viewToggleLabel.textContent = VIEW_LABELS[viewMode];
    const next = VIEW_MODES[(VIEW_MODES.indexOf(viewMode) + 1) % VIEW_MODES.length];
    viewToggle.setAttribute('aria-label', `Card view: ${VIEW_HINTS[viewMode]}. Click to switch to ${VIEW_HINTS[next]}`);
    viewToggle.setAttribute('aria-pressed', String(viewMode !== 'normal'));
    viewToggle.title = `Card view: ${VIEW_HINTS[viewMode]} (click to change)`;
  }
  viewToggle.addEventListener('click', () => {
    viewMode = VIEW_MODES[(VIEW_MODES.indexOf(viewMode) + 1) % VIEW_MODES.length];
    try { localStorage.setItem('arabic-view-mode', viewMode); } catch (_) {}
    applyViewMode();
    soundStatus.textContent = `Card view: ${VIEW_HINTS[viewMode]}.`;
  });
  applyViewMode();
  resumeStart.addEventListener('click', () => { disableShuffle(); resetViewed(); render(0); });
  resumeContinue.addEventListener('click', () => { disableShuffle(); render(savedIndex); });
  picture.addEventListener('load', () => preloadedImages.add(picture.dataset.cardSrc));
  picture.addEventListener('error', () => preloadedImages.delete(picture.dataset.cardSrc));
  window.addEventListener('keydown', (event) => {
    if (!deckMenu.hidden) {
      if (event.key === 'Escape') { event.preventDefault(); closeDeckMenu(true); }
      return;
    }
    if (!letterOverview.hidden) {
      if (event.key === 'Escape') { event.preventDefault(); closeOverview(); }
      else trapOverviewFocus(event);
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const actions = { ArrowLeft: () => changeWord(-1), ArrowRight: () => changeWord(1), ArrowUp: () => changeLetter(-1), ArrowDown: () => changeLetter(1), Home: goToStart };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  });
  window.addEventListener('hashchange', () => {
    // Ignore hashes that don't point at a card (e.g. cleared or hand-edited);
    // rendering card 0 here would also wipe the saved resume position.
    if (!isCardHash()) return;
    const hashMode = modeFromHash();
    const modeChanged = hashMode !== mode;
    if (modeChanged) {
      closeDeckMenu();
      mode = hashMode;
      cards = decks[mode].cards;
      index = 0;
      disableShuffle();
      loadViewed();
      updateModeUI();
      buildOverview();
    }
    const target = indexFromHash();
    if (target !== index || modeChanged) { disableShuffle(); render(target); }
    else if (shuffleActive) disableShuffle();
  });
  window.addEventListener('resize', fitStage);
  window.addEventListener('orientationchange', fitStage);
  // Safari shows and hides its URL bar without always firing window resize;
  // the visual viewport does fire, so keep the stage centered and scaled.
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fitStage);
  document.addEventListener('fullscreenchange', updateFullscreenButton);
  document.fonts.ready.then(() => { fitArabicWord(); fitMeaning(); });
  fullscreenButton.hidden = !(document.fullscreenEnabled && document.documentElement.requestFullscreen);
  updateShuffleButton();
  updateModeUI();
  loadViewed();
  buildOverview();
  buildWordDots();
  fitStage();
  render(initialHasHash ? indexFromHash() : 0, false, initialHasHash);
  if (!initialHasHash && savedIndex > 0) {
    resumeLabel.textContent = `${cards[savedIndex].word} · Card ${savedIndex + 1} of ${cards.length}`;
    resumePrompt.hidden = false;
  }
  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then((registration) => registration.update()).catch(() => {}));
  }
})();
