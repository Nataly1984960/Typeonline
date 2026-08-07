"use strict";

const STORAGE_KEY = "rescueExpeditionProgress";
const CHALLENGE_SECONDS = 90;

const locations = {
  forest: { name: "Лес", title: "Лесная экспедиция", emoji: "🌲", animal: "🦊", animalName: "лисёнка", collectionName: "Лисёнок Рыжик", mission: "В чаще потерялся лисёнок. Проложи к нему тропинку из слов!", className: "forest", unlockAfter: null },
  ocean: { name: "Океан", title: "Океанская экспедиция", emoji: "🌊", animal: "🐢", animalName: "черепашку", collectionName: "Черепашка Тиша", mission: "Черепашка запуталась среди кораллов. Напечатай слова и помоги ей выбраться!", className: "ocean", unlockAfter: null },
  farm: { name: "Ферма", title: "Фермерская экспедиция", emoji: "🌾", animal: "🐥", animalName: "цыплёнка", collectionName: "Цыплёнок Пик", mission: "Цыплёнок отбился от семьи. След из правильных слов приведёт его домой!", className: "farm", unlockAfter: "Спаси друга в лесу или океане" },
  arctic: { name: "Арктика", title: "Арктическая экспедиция", emoji: "❄️", animal: "🐧", animalName: "пингвинёнка", collectionName: "Пингвинёнок Айс", mission: "Пингвинёнок остался на далёкой льдине. Построй словесный мост!", className: "arctic", unlockAfter: "Заверши экспедицию на ферме" },
  space: { name: "Космос", title: "Космическая экспедиция", emoji: "🪐", animal: "👾", animalName: "космопитомца", collectionName: "Космопитомец Бип", mission: "Маленький Бип ждёт помощи на неизвестной планете. Запусти ракету словами!", className: "space", unlockAfter: "Заверши экспедицию в Арктике" }
};

const rawWords = {
  ru: {
    forest: [["лес","forest"],["лиса","fox"],["сова","owl"],["ёж","hedgehog"],["лист","leaf"],["гриб","mushroom"],["ветка","branch"],["шишка","cone"],["ягода","berry"],["дуб","oak"],["мох","moss"],["кора","bark"],["куст","bush"],["ручей","stream"],["дерево","tree"]],
    ocean: [["море","sea"],["кит","whale"],["рыба","fish"],["волна","wave"],["краб","crab"],["риф","reef"],["песок","sand"],["лодка","boat"],["акула","shark"],["чайка","seagull"],["коралл","coral"],["дельфин","dolphin"],["медуза","jellyfish"],["ракушка","shell"],["осьминог","octopus"]],
    farm: [["поле","field"],["конь","horse"],["коза","goat"],["гусь","goose"],["утка","duck"],["овца","sheep"],["трава","grass"],["зерно","grain"],["тыква","pumpkin"],["корова","cow"],["забор","fence"],["сарай","barn"],["ферма","farm"],["цыплёнок","chick"],["трактор","tractor"]],
    arctic: [["снег","snow"],["лёд","ice"],["мороз","frost"],["льдина","ice floe"],["тюлень","seal"],["полюс","pole"],["холод","cold"],["ветер","wind"],["сугроб","snowdrift"],["север","north"],["айсберг","iceberg"],["пингвин","penguin"],["сияние","aurora"],["метель","blizzard"],["медведь","bear"]],
    space: [["луна","moon"],["марс","Mars"],["звезда","star"],["небо","sky"],["ракета","rocket"],["земля","Earth"],["комета","comet"],["орбита","orbit"],["космос","space"],["планета","planet"],["спутник","satellite"],["астронавт","astronaut"],["телескоп","telescope"],["метеор","meteor"],["галактика","galaxy"]]
  },
  en: {
    forest: [["fox","лиса"],["owl","сова"],["tree","дерево"],["leaf","лист"],["forest","лес"],["mushroom","гриб"],["berry","ягода"],["branch","ветка"],["cone","шишка"],["oak","дуб"],["moss","мох"],["bark","кора"],["bush","куст"],["stream","ручей"],["hedgehog","ёж"]],
    ocean: [["sea","море"],["whale","кит"],["fish","рыба"],["wave","волна"],["crab","краб"],["reef","риф"],["sand","песок"],["boat","лодка"],["shark","акула"],["shell","ракушка"],["coral","коралл"],["dolphin","дельфин"],["turtle","черепаха"],["octopus","осьминог"],["jellyfish","медуза"]],
    farm: [["farm","ферма"],["field","поле"],["horse","лошадь"],["goat","коза"],["goose","гусь"],["duck","утка"],["sheep","овца"],["grass","трава"],["grain","зерно"],["pumpkin","тыква"],["cow","корова"],["fence","забор"],["barn","сарай"],["chick","цыплёнок"],["tractor","трактор"]],
    arctic: [["snow","снег"],["ice","лёд"],["frost","мороз"],["seal","тюлень"],["pole","полюс"],["cold","холод"],["wind","ветер"],["north","север"],["iceberg","айсберг"],["penguin","пингвин"],["aurora","сияние"],["blizzard","метель"],["bear","медведь"],["winter","зима"],["glacier","ледник"]],
    space: [["moon","луна"],["mars","марс"],["star","звезда"],["sky","небо"],["rocket","ракета"],["earth","земля"],["comet","комета"],["orbit","орбита"],["space","космос"],["planet","планета"],["satellite","спутник"],["astronaut","астронавт"],["telescope","телескоп"],["meteor","метеор"],["galaxy","галактика"]]
  }
};

const wordSets = Object.fromEntries(Object.entries(rawWords).map(([language, groups]) => [language, Object.fromEntries(Object.entries(groups).map(([location, words]) => [location, words.map(([word, translation]) => ({ word, translation }))]))]));
const praiseMessages = ["Отлично!", "Так держать!", "Верно!", "Здорово!", "Ещё немного!", "Супер!", "Животное уже близко!"];
const difficultyConfig = { easy: { count: 8, label: "Легко" }, normal: { count: 10, label: "Обычно" }, challenge: { count: 12, label: "Испытание" } };
const defaultProgress = { version: 1, unlockedLocations: ["forest", "ocean"], rescuedAnimals: {}, bestScores: {}, settings: { soundEnabled: true, musicEnabled: false, reducedMotion: false, difficulty: "easy", lastLanguage: "ru" } };
const state = { screen: "home", previousScreen: "home", language: "ru", location: "forest", difficulty: "easy", currentWords: [], currentWordIndex: 0, currentInput: "", errors: 0, correctCharacters: 0, hintsUsed: 0, errorSignatures: new Set(), isPaused: false, isTransitioning: false, startedAt: null, pausedAt: null, pausedDuration: 0, timerId: null, challengeExpired: false, settingsReturnScreen: "home" };
let progress = loadProgress();
let audioContext = null;
let musicTimer = null;
let confirmAction = null;
let toastTimer = null;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function cloneDefaults() { return JSON.parse(JSON.stringify(defaultProgress)); }
function loadProgress() {
  const defaults = cloneDefaults();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved || typeof saved !== "object") return defaults;
    return {
      ...defaults, ...saved,
      unlockedLocations: Array.isArray(saved.unlockedLocations) ? [...new Set(["forest", "ocean", ...saved.unlockedLocations.filter(id => locations[id])])] : defaults.unlockedLocations,
      rescuedAnimals: saved.rescuedAnimals && typeof saved.rescuedAnimals === "object" ? saved.rescuedAnimals : {},
      bestScores: saved.bestScores && typeof saved.bestScores === "object" ? saved.bestScores : {},
      settings: { ...defaults.settings, ...(saved.settings || {}) }
    };
  } catch { return defaults; }
}
function saveProgress() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch { showToast("Не удалось сохранить прогресс"); } }
function showScreen(name) {
  if (state.screen === "game" && name !== "game") stopTimer();
  state.previousScreen = state.screen; state.screen = name;
  $$(".screen").forEach(screen => screen.classList.toggle("active", screen.dataset.screen === name));
  $("#homeButton").classList.toggle("hidden", name === "home" || name === "game");
  window.scrollTo({ top: 0, behavior: progress.settings.reducedMotion ? "auto" : "smooth" });
  if (name === "map") renderLocations();
  if (name === "collection") renderCollection();
  if (name === "settings") syncSettings();
  location.hash = name === "home" ? "home" : name;
}
function selectLanguage(language) { state.language = language; progress.settings.lastLanguage = language; saveProgress(); $("#selectedLanguageLabel").textContent = language === "ru" ? "Русский" : "English"; playSound("click"); showScreen("map"); }
function renderLocations() {
  const grid = $("#locationGrid"); grid.textContent = "";
  Object.entries(locations).forEach(([id, location]) => {
    const unlocked = progress.unlockedLocations.includes(id);
    const marks = ["ru", "en"].filter(lang => progress.rescuedAnimals[`${id}_${lang}`]).length;
    const button = document.createElement("button");
    button.type = "button"; button.className = `location-card ${location.className}`; button.disabled = !unlocked;
    button.innerHTML = `${unlocked ? "" : `<span class="lock">🔒 ${location.unlockAfter}</span>`}<span class="location-emoji" aria-hidden="true">${location.emoji} ${location.animal}</span><strong>${location.name}</strong><small>${location.mission}</small>${marks ? `<span class="completion-pips">${"★".repeat(marks)} ${marks}/2 языка</span>` : ""}`;
    button.setAttribute("aria-label", unlocked ? `Открыть локацию ${location.name}` : `${location.name} закрыта. ${location.unlockAfter}`);
    if (unlocked) button.addEventListener("click", () => selectLocation(id));
    grid.append(button);
  });
}
function selectLocation(id) {
  if (!progress.unlockedLocations.includes(id)) return;
  state.location = id; const location = locations[id];
  $("#briefingTitle").textContent = location.title; $("#briefingMission").textContent = location.mission;
  $("#briefingArt").textContent = `${location.emoji} ${location.animal}`; $("#briefingArt").className = `briefing-art ${location.className}`;
  state.difficulty = progress.settings.difficulty; const radio = $(`input[name="difficulty"][value="${state.difficulty}"]`); if (radio) radio.checked = true;
  playSound("click"); showScreen("briefing");
}
function shuffleArray(items) { const result = [...items]; for (let i = result.length - 1; i > 0; i--) { const randomIndex = Math.floor(Math.random() * (i + 1)); [result[i], result[randomIndex]] = [result[randomIndex], result[i]]; } return result; }
function prepareWordList() {
  const available = wordSets[state.language]?.[state.location] || [];
  const requested = difficultyConfig[state.difficulty].count;
  let sorted = shuffleArray(available);
  if (state.difficulty === "easy") sorted.sort((a, b) => a.word.length - b.word.length);
  if (state.difficulty === "challenge") sorted.sort((a, b) => b.word.length - a.word.length);
  return sorted.slice(0, Math.min(requested, sorted.length));
}
function startGame() {
  state.difficulty = $("input[name='difficulty']:checked")?.value || progress.settings.difficulty;
  progress.settings.difficulty = state.difficulty; saveProgress();
  state.currentWords = prepareWordList();
  if (!state.currentWords.length) { showToast("Для этой локации пока нет слов"); return; }
  Object.assign(state, { currentWordIndex: 0, currentInput: "", errors: 0, correctCharacters: 0, hintsUsed: 0, errorSignatures: new Set(), isPaused: false, isTransitioning: false, startedAt: Date.now(), pausedAt: null, pausedDuration: 0, challengeExpired: false });
  const location = locations[state.location];
  $("#gameLocation").textContent = `${location.name} · ${difficultyConfig[state.difficulty].label}`;
  $("#gameMission").textContent = `Спасаем ${location.animalName}`; $("#animalMarker").textContent = location.animal; $("#languageBadge").textContent = state.language === "ru" ? "РУ" : "EN";
  $("#typingInput").disabled = false; $("#typingInput").value = ""; $("#errorDisplay").textContent = "Ошибки: 0"; $("#feedback").textContent = "Начинай печатать — у тебя всё получится!";
  updateProgress(); renderCurrentWord(); showScreen("game"); startTimer(); startMusic(); setTimeout(() => $("#typingInput").focus(), 100);
}
function currentWord() { return state.currentWords[state.currentWordIndex]; }
function renderCurrentWord() {
  const item = currentWord(); if (!item) return;
  const typed = state.currentInput.toLocaleLowerCase(); const target = item.word.toLocaleLowerCase(); const display = $("#wordDisplay"); display.textContent = ""; display.setAttribute("aria-label", `Текущее слово: ${item.word}`);
  [...item.word].forEach((letter, index) => { const span = document.createElement("span"); span.className = "letter"; span.textContent = letter; if (index < typed.length) span.classList.add(typed[index] === target[index] ? "correct" : "wrong"); else if (index === typed.length) span.classList.add("current"); display.append(span); });
  $("#wordCounter").textContent = `Слово ${state.currentWordIndex + 1} из ${state.currentWords.length}`;
}
function handleTyping(event) {
  if (state.isPaused || state.isTransitioning) return;
  const input = event.target; const target = currentWord().word.toLocaleLowerCase();
  let value = input.value.toLocaleLowerCase().replace(state.language === "ru" ? /[^а-яё]/gu : /[^a-z]/g, "");
  if (value.length > target.length) value = value.slice(0, target.length); input.value = value; state.currentInput = value;
  let mismatch = -1; for (let i = 0; i < value.length; i++) if (value[i] !== target[i]) { mismatch = i; break; }
  if (mismatch >= 0) {
    const signature = `${state.currentWordIndex}:${mismatch}:${value[mismatch]}`;
    if (!state.errorSignatures.has(signature)) { state.errorSignatures.add(signature); state.errors++; playSound("error"); }
    input.classList.remove("invalid"); void input.offsetWidth; input.classList.add("invalid");
    $("#feedback").textContent = "Почти получилось! Исправь выделенную букву."; $("#feedback").className = "feedback error"; $("#errorDisplay").textContent = `Ошибки: ${state.errors}`;
  } else { input.classList.remove("invalid"); $("#feedback").className = "feedback"; if (value) $("#feedback").textContent = "Верно, продолжай!"; }
  renderCurrentWord(); if (value === target) completeCurrentWord();
}
function completeCurrentWord() {
  if (state.isTransitioning) return; state.isTransitioning = true;
  const item = currentWord(); state.correctCharacters += item.word.length; playSound("correct");
  const praise = praiseMessages[Math.floor(Math.random() * praiseMessages.length)];
  $("#feedback").textContent = state.language === "en" ? `${praise} ${item.word} — ${item.translation}` : praise;
  state.currentWordIndex++; state.currentInput = ""; $("#typingInput").value = ""; updateProgress();
  setTimeout(() => { if (state.currentWordIndex >= state.currentWords.length) finishLevel(); else { state.errorSignatures.clear(); state.isTransitioning = false; renderCurrentWord(); $("#typingInput").focus(); } }, state.language === "en" ? 1100 : 650);
}
function updateProgress() {
  const percent = state.currentWords.length ? Math.round(state.currentWordIndex / state.currentWords.length * 100) : 0;
  $("#progressFill").style.width = `${percent}%`; $("#trackFill").style.width = `${percent}%`; $("#guideMarker").style.left = `calc(3% + ${percent * .82}%)`; $("#progressText").textContent = `${percent}%`; $(".progress-bar").setAttribute("aria-valuenow", String(percent));
}
function showHint() {
  if (state.screen !== "game" || state.isPaused || state.isTransitioning) return;
  const item = currentWord(); state.hintsUsed++; $("#feedback").className = "feedback";
  $("#feedback").textContent = state.difficulty === "easy" ? `Первая буква: «${item.word[0]}»` : `Подсказка: ${item.translation}`; playSound("click"); $("#typingInput").focus();
}
function elapsedMilliseconds() { const end = state.isPaused && state.pausedAt ? state.pausedAt : Date.now(); return Math.max(0, end - state.startedAt - state.pausedDuration); }
function formatTime(milliseconds) { const seconds = Math.floor(milliseconds / 1000); return `${String(Math.floor(seconds / 60)).padStart(2,"0")}:${String(seconds % 60).padStart(2,"0")}`; }
function updateTimer() {
  const elapsed = elapsedMilliseconds();
  if (state.difficulty === "challenge") { const remaining = Math.max(0, CHALLENGE_SECONDS - Math.floor(elapsed / 1000)); $("#timerDisplay").textContent = remaining ? `Осталось ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2,"0")}` : "Время вышло · продолжай!"; if (!remaining && !state.challengeExpired) { state.challengeExpired = true; showToast("Время вышло, но спасение продолжается!"); } }
  else $("#timerDisplay").textContent = state.difficulty === "easy" ? "Без таймера" : `Время ${formatTime(elapsed)}`;
}
function startTimer() { stopTimer(); updateTimer(); state.timerId = setInterval(updateTimer, 500); }
function stopTimer() { if (state.timerId) clearInterval(state.timerId); state.timerId = null; }
function calculateAccuracy() { const total = state.correctCharacters + state.errors; return total ? Math.round(state.correctCharacters / total * 100) : 100; }
function calculateStars(accuracy) { return accuracy >= 95 ? 3 : accuracy >= 80 ? 2 : 1; }
function finishLevel() {
  state.isTransitioning = false; stopTimer(); stopMusic(); const elapsed = elapsedMilliseconds(); const accuracy = calculateAccuracy(); const stars = calculateStars(accuracy); const id = `${state.location}_${state.language}`; const previous = progress.rescuedAnimals[id];
  progress.rescuedAnimals[id] = { location: state.location, language: state.language, firstRescued: previous?.firstRescued || new Date().toISOString(), stars: Math.max(stars, previous?.stars || 0), bestAccuracy: Math.max(accuracy, previous?.bestAccuracy || 0), bestTime: previous?.bestTime ? Math.min(elapsed, previous.bestTime) : elapsed };
  progress.bestScores[`${id}_${state.difficulty}`] = { accuracy, stars, time: elapsed };
  unlockLocations(); saveProgress();
  const location = locations[state.location]; $("#resultAnimal").textContent = location.animal; $("#resultMessage").textContent = `Ты спас ${location.animalName} и добавил нового друга в коллекцию!`; $("#resultStars").textContent = "★".repeat(stars) + "☆".repeat(3-stars); $("#resultStars").setAttribute("aria-label", `${stars} из 3 звёзд`);
  $("#statWords").textContent = state.currentWords.length; $("#statAccuracy").textContent = `${accuracy}%`; $("#statTime").textContent = formatTime(elapsed); $("#statErrors").textContent = state.errors;
  makeConfetti(); playSound("finish"); showScreen("result");
}
function unlockLocations() {
  const rescuedIds = Object.keys(progress.rescuedAnimals); const add = id => { if (!progress.unlockedLocations.includes(id)) { progress.unlockedLocations.push(id); showToast(`Открыта новая локация: ${locations[id].name}!`); } };
  if (rescuedIds.some(id => id.startsWith("forest_") || id.startsWith("ocean_"))) add("farm");
  if (rescuedIds.some(id => id.startsWith("farm_"))) add("arctic");
  if (rescuedIds.some(id => id.startsWith("arctic_"))) add("space");
}
function makeConfetti() { const box = $("#confetti"); box.textContent = ""; for (let i=0;i<28;i++) { const piece=document.createElement("i"); piece.style.left=`${Math.random()*100}%`; piece.style.animationDelay=`${Math.random()*.8}s`; box.append(piece); } }
function renderCollection() {
  const grid = $("#collectionGrid"); grid.textContent = ""; let rescuedCount = 0;
  Object.entries(locations).forEach(([id, location]) => {
    const ru = progress.rescuedAnimals[`${id}_ru`]; const en = progress.rescuedAnimals[`${id}_en`]; const best = [ru,en].filter(Boolean).sort((a,b)=>b.stars-a.stars)[0]; const rescued = Boolean(best); if (rescued) rescuedCount++;
    const card = document.createElement("article"); card.className = `animal-card${rescued ? "" : " locked"}`;
    card.innerHTML = `<div class="animal-picture" aria-hidden="true">${rescued ? location.animal : "❔"}</div><h3>${rescued ? location.collectionName : "Таинственный друг"}</h3><p>${location.name}</p>${rescued ? `<div class="card-stars">${"★".repeat(best.stars)}${"☆".repeat(3-best.stars)}</div><p>Лучшая точность: ${best.bestAccuracy}%</p><p>Первое спасение: ${new Date(best.firstRescued).toLocaleDateString("ru-RU")}</p>` : `<p>${location.unlockAfter || "Отправляйся в экспедицию, чтобы познакомиться!"}</p>`}<div class="language-marks"><span class="language-mark ${ru ? "" : "missing"}">РУ ${ru ? "✓" : "·"}</span><span class="language-mark ${en ? "" : "missing"}">EN ${en ? "✓" : "·"}</span></div>`;
    grid.append(card);
  });
  $("#collectionSummary").textContent = `Спасено друзей: ${rescuedCount} из ${Object.keys(locations).length}`;
}
function pauseGame() { if (state.screen !== "game" || state.isPaused || state.isTransitioning) return; state.isPaused = true; state.pausedAt = Date.now(); $("#typingInput").disabled = true; stopTimer(); stopMusic(); openModal("pauseModal"); }
function resumeGame() { if (!state.isPaused) return; state.pausedDuration += Date.now() - state.pausedAt; state.pausedAt = null; state.isPaused = false; $("#typingInput").disabled = false; closeModals(); startTimer(); startMusic(); setTimeout(()=>$("#typingInput").focus(),50); }
function restartGame() { closeModals(); state.isPaused = false; startGame(); }
function leaveGame() { closeModals(); state.isPaused = false; stopTimer(); stopMusic(); showScreen("map"); }
function openModal(id) { $("#modalBackdrop").classList.remove("hidden"); $$(".modal").forEach(modal => modal.classList.toggle("hidden", modal.id !== id)); setTimeout(() => $(`#${id} button`)?.focus(), 30); }
function closeModals() { $("#modalBackdrop").classList.add("hidden"); $$(".modal").forEach(modal=>modal.classList.add("hidden")); }
function askConfirmation(title, text, action, actionLabel="Сбросить") { $("#confirmTitle").textContent=title; $("#confirmText").textContent=text; $("#acceptConfirmButton").textContent=actionLabel; confirmAction=action; openModal("confirmModal"); }
function resetProgress() { progress=cloneDefaults(); saveProgress(); applySettings(); syncSettings(); renderCollection(); showToast("Прогресс сброшен. Начинаем новое приключение!"); }
function syncSettings() { $("#soundSetting").checked=progress.settings.soundEnabled; $("#musicSetting").checked=progress.settings.musicEnabled; $("#motionSetting").checked=progress.settings.reducedMotion; $("#difficultySetting").value=progress.settings.difficulty; }
function applySettings() { document.body.classList.toggle("reduce-motion", progress.settings.reducedMotion); $("#soundButton").textContent=progress.settings.soundEnabled?"🔊":"🔇"; $("#soundButton").setAttribute("aria-label",progress.settings.soundEnabled?"Выключить звуки":"Включить звуки"); if (!progress.settings.musicEnabled) stopMusic(); }
function updateSetting(key, value) { progress.settings[key]=value; saveProgress(); applySettings(); if ((key==="musicEnabled"||key==="soundEnabled")&&value) playSound("click"); }
function initAudio() { if (!audioContext && (window.AudioContext||window.webkitAudioContext)) { const Context=window.AudioContext||window.webkitAudioContext; audioContext=new Context(); } if (audioContext?.state==="suspended") audioContext.resume(); }
function tone(frequency,duration=.1,volume=.035,delay=0) { if (!audioContext) return; const oscillator=audioContext.createOscillator(); const gain=audioContext.createGain(); oscillator.type="sine"; oscillator.frequency.value=frequency; gain.gain.setValueAtTime(volume,audioContext.currentTime+delay); gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+delay+duration); oscillator.connect(gain).connect(audioContext.destination); oscillator.start(audioContext.currentTime+delay); oscillator.stop(audioContext.currentTime+delay+duration); }
function playSound(name) { if (!progress.settings.soundEnabled) return; initAudio(); if (!audioContext) return; const sounds={click:[[360,.05]],correct:[[520,.09],[710,.12,.06]],error:[[210,.1]],finish:[[440,.12],[560,.13,.12],[720,.18,.26]]}; (sounds[name]||[]).forEach(([f,d,delay=0])=>tone(f,d,.035,delay)); }
function startMusic() { if (!progress.settings.musicEnabled || musicTimer) return; initAudio(); if (!audioContext) return; let step=0; const notes=[261,329,392,329,293,349,440,349]; musicTimer=setInterval(()=>{ tone(notes[step++%notes.length],.4,.008); },700); }
function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer=null; }
function showToast(message) { const toast=$("#toast"); toast.textContent=message; toast.classList.add("show"); clearTimeout(toastTimer); toastTimer=setTimeout(()=>toast.classList.remove("show"),2800); }

function bindEvents() {
  $("#startButton").addEventListener("click",()=>showScreen("language")); $("#collectionButton").addEventListener("click",()=>showScreen("collection")); $("#resultCollectionButton").addEventListener("click",()=>showScreen("collection"));
  $$("[data-language]").forEach(button=>button.addEventListener("click",()=>selectLanguage(button.dataset.language))); $$("[data-back]").forEach(button=>button.addEventListener("click",()=>showScreen(button.dataset.back))); $$('[data-nav="home"]').forEach(link=>link.addEventListener("click",event=>{event.preventDefault();showScreen("home");}));
  $("#homeButton").addEventListener("click",()=>showScreen("home")); $("#beginMissionButton").addEventListener("click",startGame); $("#typingInput").addEventListener("input",handleTyping); $("#typingInput").addEventListener("paste",event=>{event.preventDefault();showToast("В этой игре слова нужно печатать самостоятельно");}); $("#hintButton").addEventListener("click",showHint);
  $("#pauseButton").addEventListener("click",pauseGame); $("#resumeButton").addEventListener("click",resumeGame); $("#restartButton").addEventListener("click",restartGame); $("#leaveButton").addEventListener("click",()=>askConfirmation("Вернуться к карте?","Текущий раунд не сохранится.",leaveGame,"Вернуться"));
  $("#retryButton").addEventListener("click",startGame); $("#mapButton").addEventListener("click",()=>showScreen("map"));
  $("#settingsButton").addEventListener("click",()=>{state.settingsReturnScreen=state.screen;showScreen("settings");}); $("#settingsBackButton").addEventListener("click",()=>showScreen(state.settingsReturnScreen==="game"?"home":state.settingsReturnScreen));
  $("#soundButton").addEventListener("click",()=>updateSetting("soundEnabled",!progress.settings.soundEnabled)); $("#soundSetting").addEventListener("change",event=>updateSetting("soundEnabled",event.target.checked)); $("#musicSetting").addEventListener("change",event=>updateSetting("musicEnabled",event.target.checked)); $("#motionSetting").addEventListener("change",event=>updateSetting("reducedMotion",event.target.checked)); $("#difficultySetting").addEventListener("change",event=>updateSetting("difficulty",event.target.value));
  $("#resetButton").addEventListener("click",()=>askConfirmation("Сбросить весь прогресс?","Все спасённые животные и лучшие результаты будут удалены.",resetProgress)); $("#cancelConfirmButton").addEventListener("click",()=>{confirmAction=null;closeModals();if(state.isPaused)openModal("pauseModal");}); $("#acceptConfirmButton").addEventListener("click",()=>{const action=confirmAction;confirmAction=null;closeModals();action?.();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&state.screen==="game"&&!state.isPaused)pauseGame();}); document.addEventListener("pointerdown",initAudio,{once:true});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&state.screen==="game"){state.isPaused?resumeGame():pauseGame();}});
}
function init() { state.language=progress.settings.lastLanguage; state.difficulty=progress.settings.difficulty; $("#selectedLanguageLabel").textContent=state.language==="ru"?"Русский":"English"; applySettings(); bindEvents(); showScreen("home"); }
init();
