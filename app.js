const screens = {
  entry: document.querySelector("#entryScreen"),
  campus: document.querySelector("#campusScreen"),
  store: document.querySelector("#storeScreen"),
  game: document.querySelector("#spotGameScreen"),
};

const dialogs = {
  guide: document.querySelector("#guideDialog"),
  booth: document.querySelector("#boothDialog"),
};

const boothInfo = {
  danggui: {
    number: "01",
    name: "당귀",
    stop: "FIRST STOP",
    title: "나랑 닮은<br><em>금산 약초는?</em>",
    description: "15개의 질문으로 나와 닮은 약초를 찾아보는 취향 테스트를 준비하고 있어요.",
    image: "/public/assets/herbs/angelica.png",
  },
  astragalus: {
    number: "02",
    name: "황기",
    stop: "SECOND STOP",
    title: "다섯 약초의<br><em>매력을 알아봐요</em>",
    description: "황기와 함께 당귀, 지황, 오미자, 구기자까지 다섯 약초의 이야기를 만나는 부스예요.",
    image: "/public/assets/herbs/astragalus.png",
  },
  rehmannia: {
    number: "03",
    name: "지황",
    stop: "THIRD STOP",
    title: "다른 곳을<br><em>찾아볼까요?</em>",
    description: "세 장면 중 한 장이 무작위로 나와요. 다른 곳 7군데를 모두 찾으면 지황 부스 체험이 끝나요.",
    image: "/public/assets/herbs/rehmannia.png",
  },
  schisandra: {
    number: "04",
    name: "오미자",
    stop: "FOURTH STOP",
    title: "준비, 시작!<br><em>약초를 뽑아요</em>",
    description: "오미자와 함께 5초 안에 30번 눌러 황기·오미자·구기자·지황·당귀 중 하나를 뽑아 봐요.",
    image: "/public/assets/herbs/schisandra.png",
  },
  goji: {
    number: "05",
    name: "구기자",
    stop: "FIFTH STOP",
    title: "배운 내용을<br><em>퀴즈로 확인해요</em>",
    description: "앞서 만난 약초들의 이야기를 떠올리며 풀어보는 마지막 퀴즈 부스예요.",
    image: "/public/assets/herbs/goji.png",
  },
};

let activeScreen = "entry";
let previousScreen = "entry";
let lastFocusedElement = null;
let entering = false;

function showScreen(name) {
  if (window.HERBAL_APP_ACTIVE && window.showSchoolScreen) {
    window.showSchoolScreen(name);
    activeScreen = name;
    return;
  }
  Object.entries(screens).forEach(([screenName, element]) => {
    element.hidden = screenName !== name;
  });
  activeScreen = name;
  window.scrollTo(0, 0);
}

function openDialog(dialog) {
  if (!dialog || !dialog.hidden) return;
  lastFocusedElement = document.activeElement;
  dialog.hidden = false;
  document.body.classList.add("dialog-open");
  dialog.querySelector(".dialog-close")?.focus();
}

function closeDialog(dialog) {
  if (!dialog || dialog.hidden) return;
  dialog.hidden = true;
  if (Object.values(dialogs).every((item) => item.hidden)) {
    document.body.classList.remove("dialog-open");
    if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
  }
}

function closeAllDialogs() {
  Object.values(dialogs).forEach((dialog) => {
    dialog.hidden = true;
  });
  document.body.classList.remove("dialog-open");
  if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus();
}

function openBooth(key) {
  const booth = boothInfo[key];
  if (!booth) return;

  document.querySelector("#boothNumberLarge").textContent = booth.number;
  document.querySelector("#boothDialogOverline").textContent = `${booth.stop} · ${booth.name}`;
  document.querySelector("#boothDialogTitle").innerHTML = booth.title;
  document.querySelector("#boothDialogText").textContent = booth.description;
  const image = document.querySelector("#boothDialogImage");
  image.src = booth.image;
  image.alt = `${booth.name} 캐릭터`;
  const isRehmannia = key === "rehmannia";
  document.querySelector("#boothComingSoon").hidden = isRehmannia;
  document.querySelector("#boothDialogGameAction").hidden = !isRehmannia;
  document.querySelector("#boothDialogCloseAction").hidden = isRehmannia;
  openDialog(dialogs.booth);
}

function markBoothComplete() {
  window.refreshHerbMap?.();
}

function enterSchool() {
  if (entering) return;
  entering = true;
  screens.entry.classList.add("is-entering");

  window.setTimeout(() => {
    screens.entry.classList.remove("is-entering");
    showScreen("campus");
    requestAnimationFrame(() => screens.campus.classList.add("is-revealed"));
    window.setTimeout(() => {
      if (activeScreen === "campus") openDialog(dialogs.guide);
    }, 850);
    entering = false;
  }, 1050);
}

document.addEventListener("click", (event) => {
  if (window.HERBAL_APP_ACTIVE) return;
  const actionTarget = event.target.closest("[data-action]");
  const boothTarget = event.target.closest("[data-booth]");
  const closeTarget = event.target.closest("[data-close-dialog]");

  if (closeTarget) {
    closeDialog(closeTarget.closest(".dialog-backdrop"));
    return;
  }

  if (boothTarget) {
    openBooth(boothTarget.dataset.booth);
    return;
  }

  if (!actionTarget) return;
  switch (actionTarget.dataset.action) {
    case "enter-school":
      enterSchool();
      break;
    case "home":
      closeAllDialogs();
      screens.campus.classList.remove("is-revealed");
      screens.entry.classList.remove("is-entering");
      entering = false;
      showScreen("entry");
      break;
    case "open-store":
      previousScreen = activeScreen;
      closeAllDialogs();
      showScreen("store");
      break;
    case "back-from-store":
      showScreen(previousScreen === "campus" ? "campus" : "entry");
      break;
    case "open-guide":
      openDialog(dialogs.guide);
      break;
    case "start-tour":
      closeDialog(dialogs.guide);
      screens.campus.classList.add("is-revealed");
      document.querySelector("#mapTitle").focus();
      break;
    case "close-booth":
      closeDialog(dialogs.booth);
      break;
    case "start-spot-game":
      closeDialog(dialogs.booth);
      startSpotGame();
      break;
    case "leave-spot-game":
      leaveSpotGame();
      break;
    default:
      break;
  }
});

Object.values(dialogs).forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
});

document.addEventListener("keydown", (event) => {
  if (window.HERBAL_APP_ACTIVE) return;
  const openDialogElement = Object.values(dialogs).find((dialog) => !dialog.hidden);
  if (!openDialogElement) return;

  if (event.key === "Escape") {
    closeDialog(openDialogElement);
    return;
  }

  if (event.key === "Tab") {
    const focusable = [...openDialogElement.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])")];
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

const END_LINE = "나는 숙지황차나 쌍화차로 즐길 수 있어. 따뜻하게 마셔 봐.";
const HINT_LINE = "여기쯤이 조금 다른 것 같아.";
const SPOT_GAME_IMAGES = {
  face: "/public/assets/herbs/rehmannia.png",
  group: "/public/assets/spot-difference/group.png",
  stages: [
    ["/public/assets/spot-difference/stage1_a.webp", "/public/assets/spot-difference/stage1_b.webp"],
    ["/public/assets/spot-difference/stage2_a.webp", "/public/assets/spot-difference/stage2_b.webp"],
    ["/public/assets/spot-difference/stage3_a.webp", "/public/assets/spot-difference/stage3_b.webp"],
  ],
};
const SPOT_GAME_STAGES = [
  {
    title: "우리는 약초 친구들",
    alt: "학교 앞에 모인 약초 친구들, 원본 그림",
    start: "어서와, 나는 지황이야. 회장 인삼이랑 다 같이 찍은 사진인데, 다른 곳 7군데를 찾아볼래?",
    spots: [
      { id: "balloon", x: 189 / 1600, y: 294 / 1200, r: 0.046, text: "풍선 색이 달라! 구기자가 축제라고 챙겨 온 풍선이야." },
      { id: "jihwang_flower", x: 704 / 1600, y: 408 / 1200, r: 0.052, text: "내 머리 꽃 색이 달라! 지황 꽃은 자홍빛 나팔 모양이야." },
      { id: "omija_headband", x: 1095 / 1600, y: 485 / 1200, r: 0.074, text: "오미자 머리띠 색이 달라! 오미자는 다섯 가지 맛이 난다고 붙은 이름이야." },
      { id: "danggwi_leaf", x: 447 / 1600, y: 702 / 1200, r: 0.05, text: "당귀 잎이 사라졌어! 당귀 잎은 향이 진해서 쌈채소로도 먹어." },
      { id: "hwanggi_flower", x: 1049 / 1600, y: 805 / 1200, r: 0.042, text: "황기 꽃 한 송이가 없어! 황기는 여름에 연노란 꽃을 피워." },
      { id: "gugija_note", x: 244 / 1600, y: 761 / 1200, r: 0.036, text: "구기자 그림이 달라! 구기자는 작고 길쭉한 빨간 열매야." },
      { id: "insam_armband", x: 972 / 1600, y: 965 / 1200, r: 0.04, text: "회장 완장 색이 달라! 인삼은 우리 학교 학생회장이야." },
    ],
  },
  {
    title: "벤치 데이트",
    alt: "벤치에 나란히 앉은 황기와 지황, 원본 그림",
    start: "이건 황기랑 벤치에서 쉬던 날이야. 조금 쑥스럽네. 다른 곳 7군데를 찾아볼래?",
    spots: [
      { id: "heart", x: 702 / 1600, y: 177 / 1200, r: 0.03, text: "하트 하나가 사라졌어! ...못 본 걸로 해 줘." },
      { id: "bird", x: 244 / 1600, y: 533 / 1200, r: 0.066, text: "파랑새가 날아갔어! 우리 얘기를 듣고 있었나 봐." },
      { id: "basket", x: 255 / 1600, y: 735 / 1200, r: 0.07, text: "바구니 속이 달라! 황기 꽃을 담아 왔는데 사과로 바뀌었어." },
      { id: "hwanggi_drink", x: 624 / 1600, y: 775 / 1200, r: 0.046, text: "황기 음료 색이 달라! 황기를 우리면 연한 노란빛이 나." },
      { id: "jihwang_tea", x: 850 / 1600, y: 751 / 1200, r: 0.044, text: "내 차 색이 달라! 숙지황을 우리면 짙은 갈색이 돼." },
      { id: "jihwang_badge", x: 1123 / 1600, y: 764 / 1200, r: 0.026, text: "내 교복 배지 색이 달라! 꼼꼼하게 봤네." },
      { id: "gift", x: 1389 / 1600, y: 789 / 1200, r: 0.062, text: "선물 리본 색이 달라! 황기한테 주려고 고른 거야." },
    ],
  },
  {
    title: "이과 대 문과 토론",
    alt: "교실에서 토론하는 구기자와 당귀, 원본 그림",
    start: "쉿, 구기자랑 당귀가 토론 중이야. 조용히 다른 곳 7군데를 찾아볼래?",
    spots: [
      { id: "clock", x: 1434 / 1600, y: 158 / 1200, r: 0.044, text: "시계 바늘이 달라! 토론이 꽤 길어졌네." },
      { id: "molecule", x: 544 / 1600, y: 309 / 1200, r: 0.036, text: "칠판의 육각형 하나가 사라졌어! 구기자가 그린 분자 그림이야." },
      { id: "danggwi_pin", x: 1273 / 1600, y: 597 / 1200, r: 0.034, text: "당귀 머리핀 색이 달라! 당귀가 아끼는 하트 핀이야." },
      { id: "quill", x: 1521 / 1600, y: 779 / 1200, r: 0.058, text: "깃펜 색이 달라! 당귀는 문예부라 글을 자주 써." },
      { id: "danggwi_book", x: 1124 / 1600, y: 793 / 1200, r: 0.06, text: "당귀 책 색이 달라! 표지의 꽃처럼 당귀꽃은 작은 꽃이 우산 모양으로 모여 피어." },
      { id: "gugija_tie", x: 411 / 1600, y: 801 / 1200, r: 0.03, text: "구기자 넥타이 색이 달라! 토론 날이라 단정하게 맸대." },
      { id: "flask", x: 155 / 1600, y: 896 / 1200, r: 0.046, text: "플라스크 속 색이 달라! 구기자는 과학탐구부야." },
    ],
  },
];

function trackEvent(eventName, data) {
  if (window.HerbApp?.trackEvent) return window.HerbApp.trackEvent(eventName, data || {});
  console.log("[track]", eventName, data || {});
}

function completeBooth(boothId) {
  if (window.HerbApp?.completeBooth) return window.HerbApp.completeBooth(boothId);
  return false;
}

const spotGame = {
  stage: 0,
  stageOrder: [],
  spots: [],
  found: new Set(),
  startAt: 0,
  hints: 0,
  misses: 0,
  idleTimer: null,
  hintTimer: null,
  endTimer: null,
  done: false,
  soundOn: true,
  audio: null,
};
window.spotGame = spotGame;
const spotBoards = [...document.querySelectorAll(".spot-game-board")];
const spotGameEnd = document.querySelector("#spotGameEnd");

function setSpotDialogue(message) {
  const text = document.querySelector("#spotGameSay");
  const next = document.querySelector("#spotGameDialogueNext");
  if (window.HerbDialogue) window.HerbDialogue.type(text, next, message, 30);
  else if (text) text.textContent = message;
}

document.querySelectorAll("#spotGameScreen img, #spotGameEnd img").forEach((image) => {
  image.addEventListener("error", () => {
    setSpotDialogue(`그림을 찾을 수 없어요: ${image.getAttribute("src")}`);
  });
});
document.querySelector("#spotGameFace").src = SPOT_GAME_IMAGES.face;
document.querySelector("#spotGameGroup").src = SPOT_GAME_IMAGES.group;

function spotTone(frequencies, type = "sine", length = 0.16) {
  if (!spotGame.soundOn) return;
  try {
    spotGame.audio = spotGame.audio || new (window.AudioContext || window.webkitAudioContext)();
    spotGame.audio.resume();
    frequencies.forEach((frequency, index) => {
      const oscillator = spotGame.audio.createOscillator();
      const gain = spotGame.audio.createGain();
      const time = spotGame.audio.currentTime + index * 0.1;
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.linearRampToValueAtTime(0.16, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
      oscillator.connect(gain).connect(spotGame.audio.destination);
      oscillator.start(time);
      oscillator.stop(time + length + 0.02);
    });
  } catch (error) {
    /* 소리가 안 나도 게임은 계속 */
  }
}

function spotRing(spot, className) {
  spotBoards.forEach((board) => {
    const ring = document.createElement("span");
    ring.className = `spot-ring ${className}`;
    ring.style.cssText = `left:${spot.x * 100}%;top:${spot.y * 100}%;width:max(${spot.r * 200}%,42px)`;
    board.append(ring);
  });
}

function clearSpotHint() {
  window.clearTimeout(spotGame.hintTimer);
  document.querySelectorAll(".spot-ring.hint").forEach((ring) => ring.remove());
}

function watchSpotIdle() {
  window.clearTimeout(spotGame.idleTimer);
  document.querySelector("#spotGameHint").classList.remove("nudge");
  if (!spotGame.done) {
    spotGame.idleTimer = window.setTimeout(() => {
      document.querySelector("#spotGameHint").classList.add("nudge");
    }, 30000);
  }
}

function showSpotCount() {
  document.querySelector("#spotGameCount").textContent = `그림 ${spotGame.stage + 1}/${spotGame.stageOrder.length} · 찾은 곳 ${spotGame.found.size}/${spotGame.spots.length}`;
}

function spotSeconds() {
  return Math.round((performance.now() - spotGame.startAt) / 1000);
}

function isLastSpotStage() {
  return spotGame.stage === spotGame.stageOrder.length - 1;
}

function resetSpotStage() {
  const stageIndex = spotGame.stageOrder[spotGame.stage];
  const currentStage = SPOT_GAME_STAGES[stageIndex];
  spotGame.spots = currentStage.spots;
  document.querySelector("#spotGameImgA").src = SPOT_GAME_IMAGES.stages[stageIndex][0];
  document.querySelector("#spotGameImgB").src = SPOT_GAME_IMAGES.stages[stageIndex][1];
  document.querySelector("#spotGameImgA").alt = currentStage.alt;
  document.querySelector("#spotGameImgB").alt = currentStage.alt.replace("원본 그림", "일곱 곳이 달라진 그림");
  document.querySelector("#spotGameTitle").textContent = currentStage.title;
  clearSpotHint();
  window.clearTimeout(spotGame.endTimer);
  document.querySelectorAll(".spot-ring, .spot-miss").forEach((item) => item.remove());
  spotGame.found = new Set();
  spotGame.hints = 0;
  spotGame.misses = 0;
  spotGame.done = false;
  spotGame.startAt = performance.now();
  setSpotDialogue(currentStage.start);
  document.querySelector("#spotGameHint").disabled = false;
  document.querySelector("#spotGameHint").hidden = false;
  document.querySelector("#spotGameReplay").hidden = true;
  document.querySelector("#spotGameMap").hidden = true;
  document.querySelector("#spotGameSound").textContent = spotGame.soundOn ? "소리 켬" : "소리 끔";
  document.querySelector("#spotGameSound").setAttribute("aria-pressed", String(spotGame.soundOn));
  showSpotCount();
  watchSpotIdle();
  trackEvent("game_start", { stage: spotGame.stage + 1 });
}

function startSpotGame() {
  spotGame.stage = 0;
  spotGame.stageOrder = [Math.floor(Math.random() * SPOT_GAME_STAGES.length)];
  resetSpotStage();
  showScreen("game");
}

function leaveSpotGame({ guideNextBooth = false } = {}) {
  window.clearTimeout(spotGame.idleTimer);
  window.clearTimeout(spotGame.hintTimer);
  window.clearTimeout(spotGame.endTimer);
  clearSpotHint();
  if (spotGameEnd.open) spotGameEnd.close();
  document.querySelector(".spot-game-screen").classList.remove("is-complete");
  if (guideNextBooth) {
    window.goToSchoolMap?.({ guideBoothId: window.HerbApp?.nextBoothId?.() || null });
    return;
  }
  showScreen("campus");
  if (window.HerbApp) window.HerbApp.currentScreen = "campus";
  window.refreshHerbMap?.();
}

function hitSpot(spot) {
  clearSpotHint();
  spotGame.found.add(spot.id);
  spotRing(spot, "ok");
  showSpotCount();
  setSpotDialogue(spot.text);
  spotTone([660, 880]);
  trackEvent("spot_found", { stage: spotGame.stage + 1, id: spot.id, seconds: spotSeconds() });
  if (spotGame.found.size === spotGame.spots.length) finishSpotStage();
  watchSpotIdle();
}

function finishSpotStage() {
  spotGame.done = true;
  document.querySelector("#spotGameHint").disabled = true;
  const seconds = spotSeconds();
  trackEvent("game_complete", { stage: spotGame.stage + 1, seconds, hints: spotGame.hints, misses: spotGame.misses });
  if (isLastSpotStage()) {
    completeBooth("jihwang");
    markBoothComplete();
  }
  const time = seconds < 60 ? `${seconds}초` : `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;
  document.querySelector("#spotGameResult").textContent = `${time} 만에 ${spotGame.spots.length}곳을 모두 찾았어요.` + (spotGame.hints ? ` 힌트는 ${spotGame.hints}번 썼어요.` : " 힌트 없이 해냈어요!");
  spotGame.endTimer = window.setTimeout(() => {
    document.querySelector("#spotGameEndTitle").textContent = "전부 다 찾았다!";
    document.querySelector("#spotGameMap").hidden = !isLastSpotStage();
    const groupImage = document.querySelector("#spotGameGroup");
    groupImage.src = SPOT_GAME_IMAGES.group;
    groupImage.alt = "교문 앞에 모인 약초 친구들";
    setSpotDialogue(END_LINE);
    spotTone([523, 659, 784, 1047], "triangle", 0.3);
    spotGameEnd.showModal();
  }, 2200);
}

spotBoards.forEach((board) => {
  board.addEventListener("click", (event) => {
    if (spotGame.done || activeScreen !== "game") return;
    const imageRect = board.querySelector("img").getBoundingClientRect();
    const x = event.clientX - imageRect.left;
    const y = event.clientY - imageRect.top;
    const near = spotGame.spots
      .map((spot) => ({
        spot,
        distance: Math.hypot(x - spot.x * imageRect.width, y - spot.y * imageRect.height),
        limit: Math.max(spot.r * imageRect.width * 1.15, 24),
      }))
      .filter((item) => item.distance <= item.limit)
      .sort((first, second) => first.distance - second.distance);
    const hit = near.find((item) => !spotGame.found.has(item.spot.id));
    if (hit) return hitSpot(hit.spot);
    if (near.length) return;
    spotGame.misses += 1;
    spotTone([200], "triangle", 0.14);
    const miss = document.createElement("span");
    miss.className = "spot-miss";
    miss.style.left = `${x}px`;
    miss.style.top = `${y}px`;
    board.append(miss);
    window.setTimeout(() => miss.remove(), 500);
  });
});

document.querySelector("#spotGameHint").addEventListener("click", () => {
  if (spotGame.done) return;
  const spot = spotGame.spots.find((item) => !spotGame.found.has(item.id));
  if (!spot) return;
  clearSpotHint();
  spotGame.hints += 1;
  spotRing(spot, "hint");
  setSpotDialogue(HINT_LINE);
  spotGame.hintTimer = window.setTimeout(clearSpotHint, 2000);
  watchSpotIdle();
  trackEvent("hint_used", { id: spot.id });
});

document.querySelector("#spotGameSound").addEventListener("click", (event) => {
  spotGame.soundOn = !spotGame.soundOn;
  window.setHerbSound?.(spotGame.soundOn);
  event.currentTarget.textContent = spotGame.soundOn ? "소리 켬" : "소리 끔";
  event.currentTarget.setAttribute("aria-pressed", String(spotGame.soundOn));
  spotTone([660]);
});

function replaySpotStage() {
  spotGame.stage = 0;
  resetSpotStage();
}

document.querySelector("#spotGameReplay").addEventListener("click", (event) => {
  event.currentTarget.hidden = true;
  document.querySelector("#spotGameHint").hidden = false;
  replaySpotStage();
});

document.querySelector("#spotGameMap").addEventListener("click", () => {
  leaveSpotGame({ guideNextBooth: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeScreen === "game" && !spotGameEnd.open) {
    leaveSpotGame();
  }
});
