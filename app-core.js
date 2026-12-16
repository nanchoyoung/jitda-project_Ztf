(() => {
  const DATA = window.HERB_DATA;
  const herbById = Object.fromEntries(DATA.herbs.map((herb) => [herb.id, herb]));
  const chatHerbById = { ...herbById, ...(DATA.chatCharacters || {}) };
  const screenElements = {
    entry: document.querySelector("#entryScreen"),
    campus: document.querySelector("#campusScreen"),
    store: document.querySelector("#storeScreen"),
    experience: document.querySelector("#experienceScreen"),
    game: document.querySelector("#spotGameScreen"),
  };
  const guideDialog = document.querySelector("#guideDialog");
  const guideWelcomeImage = document.querySelector("#guideWelcomeImage");
  const stampBookDialog = document.querySelector("#stampBookDialog");
  const characterDialog = document.querySelector("#characterDialog");
  const herbChatMessages = document.querySelector("#herbChatMessages");
  const herbChatForm = document.querySelector("#herbChatForm");
  const herbChatInput = document.querySelector("#herbChatInput");
  const herbChatSend = document.querySelector("#herbChatSend");
  const herbChatCount = document.querySelector("#herbChatCount");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CHAT_INPUT_LIMIT = 1000;
  const STUDENT_CARD_STORAGE_KEY = "student_card";
  let activeChatHerbId = null;
  let herbChatHistory = [];
  let herbChatController = null;
  let herbChatRequestId = 0;
  const GUIDE_REFERENCE_IMAGE = "/public/assets/insam-guide-01.png";
  const backgroundTracks = {
    main: "/public/assets/music/main-theme.mp3?v=2",
    content: "/public/assets/music/content-theme.mp3",
    games: "/public/assets/music/game-theme.mp3",
  };

  const safeRead = (key, fallback) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  };
  const safeWrite = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      toast("브라우저 저장 공간이 부족해 진행 상태를 저장하지 못했어요.");
    }
  };

  const storedSound = localStorage.getItem("sound_on");
  const app = {
    data: DATA,
    herbs: herbById,
    currentScreen: "entry",
    currentExperience: null,
    shopReturnScreen: "entry",
    shopCategory: "danggwi",
    soundOn: storedSound === null ? true : storedSound === "true",
    stamps: [...new Set(safeRead("stamps", []))].filter((id) => herbById[id]),
    sessionId: `visit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
    guideIndex: 0,
    toastTimer: null,
    audio: null,
    lastFocus: null,
    studentPhotoUrl: null,
    guidedBoothId: null,
    pendingStampAnimation: null,
    stampAnimationTimer: null,
  };

  function getStudentCard() {
    const inMemoryCard = app.currentExperience?.page === "student-card"
      ? app.currentExperience.student
      : null;
    const card = inMemoryCard || safeRead(STUDENT_CARD_STORAGE_KEY, null);
    if (!card || !herbById[card.clubId] || typeof card.nickname !== "string" || typeof card.number !== "string" || typeof card.date !== "string") {
      return null;
    }
    return card;
  }
  const backgroundMusic = new Audio();
  backgroundMusic.preload = "none";
  backgroundMusic.loop = true;
  backgroundMusic.volume = 0.26;
  let activeBackgroundTrack = null;

  function getBackgroundTrackKey(screenName = app.currentScreen) {
    if (screenName === "game") return "games";
    if (screenName !== "experience") return "main";

    const { herbId, page } = app.currentExperience || {};
    if (page === "jihwang-ready" || page === "omija-game") return "games";
    if ((herbId === "danggwi" && page?.startsWith("test-"))
      || (herbId === "hwanggi" && page?.startsWith("bio-"))
      || (herbId === "gugija" && page?.startsWith("quiz-"))) {
      return "content";
    }
    return "main";
  }

  function syncBackgroundMusic(screenName = app.currentScreen) {
    const trackKey = getBackgroundTrackKey(screenName);
    const track = backgroundTracks[trackKey] || backgroundTracks.main;

    if (activeBackgroundTrack !== trackKey) {
      backgroundMusic.pause();
      backgroundMusic.src = track;
      activeBackgroundTrack = trackKey;
    }

    if (!app.soundOn) {
      backgroundMusic.pause();
      return;
    }

    if (backgroundMusic.paused) {
      const playback = backgroundMusic.play();
      if (playback?.catch) playback.catch(() => {});
    }
  }
  app.syncBackgroundMusic = syncBackgroundMusic;


  function toast(message) {
    const node = document.querySelector("#sharedToast");
    if (!node) return;
    node.textContent = message;
    node.hidden = false;
    node.classList.remove("is-visible");
    requestAnimationFrame(() => node.classList.add("is-visible"));
    window.clearTimeout(app.toastTimer);
    app.toastTimer = window.setTimeout(() => {
      node.classList.remove("is-visible");
      window.setTimeout(() => { node.hidden = true; }, 220);
    }, 2800);
  }

  function trackEvent(eventName, data = {}) {
    const entry = { event: eventName, at: new Date().toISOString(), session: app.sessionId, ...data };
    console.log("[herb-pop-up]", eventName, data);
    const events = safeRead("herbal_events", []);
    events.push(entry);
    safeWrite("herbal_events", events.slice(-2500));
  }

  function getStamps() {
    return [...new Set(safeRead("stamps", []))].filter((id) => herbById[id]);
  }

  function nextBoothId() {
    return DATA.herbs.find((herb) => !app.stamps.includes(herb.id))?.id || null;
  }

  function displayScreen(name) {
    if (!screenElements[name]) return;
    Object.entries(screenElements).forEach(([screenName, element]) => {
      element.hidden = screenName !== name;
    });
    app.currentScreen = name;
    syncBackgroundMusic(name);
    window.scrollTo(0, 0);
    if (name === "campus") refreshMap();
    if (name === "store") renderShop(app.shopCategory);
    if (name === "experience" && window.HerbExperience) window.HerbExperience.render();
    updateSoundButtons();
  }

  function updateSoundButtons() {
    document.querySelectorAll(".sound-toggle").forEach((button) => {
      const label = button.querySelector(".sound-toggle__label");
      const icon = button.querySelector(".sound-toggle__icon");
      if (label) label.textContent = app.soundOn ? "소리 켬" : "소리 끔";
      if (icon) icon.textContent = app.soundOn ? "♪" : "♫̸";
      button.setAttribute("aria-label", app.soundOn ? "소리 끄기" : "소리 켜기");
      button.setAttribute("aria-pressed", String(app.soundOn));
      button.classList.toggle("is-muted", !app.soundOn);
    });
    const spotButton = document.querySelector("#spotGameSound");
    if (spotButton && window.spotGame) {
      window.spotGame.soundOn = app.soundOn;
      spotButton.textContent = app.soundOn ? "소리 켬" : "소리 끔";
      spotButton.setAttribute("aria-pressed", String(app.soundOn));
    }
  }

  function playTone(notes = [660, 880]) {
    if (!app.soundOn) return;
    try {
      app.audio = app.audio || new (window.AudioContext || window.webkitAudioContext)();
      app.audio.resume();
      notes.forEach((note, index) => {
        const oscillator = app.audio.createOscillator();
        const gain = app.audio.createGain();
        const start = app.audio.currentTime + index * 0.075;
        oscillator.type = "sine";
        oscillator.frequency.value = note;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
        oscillator.connect(gain).connect(app.audio.destination);
        oscillator.start(start);
        oscillator.stop(start + 0.2);
      });
    } catch (error) {
      // 소리를 재생할 수 없어도 체험은 계속됩니다.
    }
  }

  function setSound(value) {
    app.soundOn = Boolean(value);
    try { localStorage.setItem("sound_on", String(app.soundOn)); } catch (error) { /* 저장 없이 진행 */ }
    updateSoundButtons();
    syncBackgroundMusic();
    if (app.soundOn) playTone([660]);
  }

  function resumeBackgroundMusicAfterGesture() {
    if (app.soundOn && backgroundMusic.paused) syncBackgroundMusic();
  }

  function toggleSound() {
    setSound(!app.soundOn);
  }

  function openDialog(dialog) {
    if (!dialog || !dialog.hidden) return;
    app.lastFocus = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add("dialog-open");
    dialog.querySelector("button")?.focus();
  }

  function closeDialog(dialog) {
    if (!dialog || dialog.hidden) return;
    if (dialog === guideDialog) window.HerbDialogue?.cancel(document.querySelector("#guideDialogText"));
    if (dialog === characterDialog) stopHerbChatRequest();
    dialog.hidden = true;
    if ([guideDialog, stampBookDialog, characterDialog].every((item) => item.hidden)) {
      document.body.classList.remove("dialog-open");
      if (app.lastFocus instanceof HTMLElement) app.lastFocus.focus();
    }
  }

  function paintGuide() {
    const lines = DATA.introLines;
    const line = lines[app.guideIndex];
    const theme = DATA.dialogueCharacters.insam;
    const guideCard = guideDialog.querySelector(".dialog-card--guide");
    const imageSource = GUIDE_REFERENCE_IMAGE;
    const isImageGuide = Boolean(imageSource);
    guideCard?.classList.toggle("is-image-guide", isImageGuide);
    if (guideWelcomeImage && imageSource) {
      guideWelcomeImage.src = imageSource;
      guideWelcomeImage.alt = `학생회장 인삼 안내 ${String(app.guideIndex + 1).padStart(2, "0")}/${String(lines.length).padStart(2, "0")}: ${line}`;
    }
    if (guideCard) {
      if (isImageGuide) guideCard.dataset.action = "next-guide";
      else guideCard.removeAttribute("data-action");
    }
    const dialogueButton = document.querySelector("#guideDialogueButton");
    const colorHex = theme.tag.replace("#", "");
    const rgb = [0, 2, 4].map((offset) => parseInt(colorHex.slice(offset, offset + 2), 16));
    dialogueButton.style.setProperty("--dialogue-box", `rgba(${rgb[0]},${rgb[1]},${rgb[2]},.7)`);
    dialogueButton.style.setProperty("--dialogue-ink", theme.text);
    dialogueButton.style.setProperty("--dialogue-tag", theme.tag);
    dialogueButton.style.setProperty("--dialogue-tag-text", theme.tagText);
    dialogueButton.querySelector(".dialogue-nameplate").textContent = theme.name;
    document.querySelector("#guideDialogTitle").innerHTML = app.guideIndex === lines.length - 1 ? "다섯 친구를<br /><em>만나러 가요!</em>" : "금산약초고등학교에<br /><em>잘 왔어요!</em>";
    window.HerbDialogue?.type(
      document.querySelector("#guideDialogText"),
      document.querySelector("#guideDialogNext"),
      line,
      isImageGuide ? 0 : 38,
    );
    document.querySelector("#guideDialogOverline").textContent = `A NOTE FROM THE PRESIDENT · 0${app.guideIndex + 1} / 0${lines.length}`;
  }

  function openGuide() {
    app.guideIndex = 0;
    paintGuide();
    openDialog(guideDialog);
  }

  function finishGuide(skipped = false) {
    window.HerbDialogue?.cancel(document.querySelector("#guideDialogText"));
    try { localStorage.setItem("intro_seen", "true"); } catch (error) { /* 다음 방문에도 안내만 반복 */ }
    trackEvent(skipped ? "intro_skipped" : "intro_complete", { linesSeen: app.guideIndex + (skipped ? 0 : 1) });
    closeDialog(guideDialog);
    refreshMap();
  }

  function goToSchoolMap({ guideBoothId = null, stayOnMap = false } = {}) {
    app.guidedBoothId = herbById[guideBoothId] ? guideBoothId : null;
    displayScreen("campus");
    document.querySelector("#campusScreen").classList.add("is-revealed");
    app.stamps = getStamps();
    trackEvent("map_open", { stampCount: app.stamps.length });
    if (stayOnMap) return;
    const introSeen = localStorage.getItem("intro_seen") === "true";
    if (!introSeen) {
      window.setTimeout(() => { if (app.currentScreen === "campus") openGuide(); }, reducedMotion ? 0 : 550);
    } else if (app.stamps.length === DATA.herbs.length && !localStorage.getItem("my_club")) {
      window.setTimeout(() => { if (app.currentScreen === "campus") window.goToClubSelect(); }, reducedMotion ? 0 : 1400);
    }
  }

  function startSchool() {
    if (app.currentScreen !== "entry" || app.entering) return;
    app.entering = true;
    trackEvent("click_enroll", { from: "gate" });
    const entry = screenElements.entry;
    if (reducedMotion) {
      app.entering = false;
      goToSchoolMap();
      return;
    }
    entry.classList.add("is-entering");
    window.setTimeout(() => {
      entry.classList.remove("is-entering");
      app.entering = false;
      goToSchoolMap();
    }, 1450);
  }

  function resetToFirstVisit() {
    const keepClubMembership = window.ClubDatabase?.mode !== "local";
    window.HerbExperience?.leave?.();
    window.HerbDialogue?.cancel(document.querySelector("#guideDialogText"));
    resetHerbChat();
    window.clearTimeout(app.stampAnimationTimer);
    window.clearTimeout(app.toastTimer);

    app.stampAnimationTimer = null;
    app.pendingStampAnimation = null;
    app.stamps = [];
    app.guideIndex = 0;
    app.currentExperience = null;
    app.shopReturnScreen = "entry";
    app.shopCategory = DATA.categories[0]?.id || "danggwi";
    app.entering = false;
    app.guidedBoothId = null;
    app.soundOn = true;
    app.sessionId = `visit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

    let storageUnavailable = false;
    const keysToReset = ["stamps", "intro_seen", "omija_pulled", STUDENT_CARD_STORAGE_KEY, "herbal_events", "sound_on"];
    if (!keepClubMembership) keysToReset.push("club_joins", "my_club");
    keysToReset.forEach((key) => {
      try { localStorage.removeItem(key); } catch (error) { storageUnavailable = true; }
    });

    [guideDialog, stampBookDialog, characterDialog].forEach((dialog) => { dialog.hidden = true; });
    document.body.classList.remove("dialog-open");
    app.lastFocus = null;
    screenElements.entry.classList.remove("is-entering");
    screenElements.campus.classList.remove("is-revealed");
    document.querySelectorAll(".map-hotspot.is-stamping").forEach((button) => button.classList.remove("is-stamping"));
    const toastNode = document.querySelector("#sharedToast");
    if (toastNode) { toastNode.classList.remove("is-visible"); toastNode.hidden = true; }

    if (app.currentScreen === "game" && window.leaveSpotGame) window.leaveSpotGame();
    displayScreen("entry");
    screenElements.entry.querySelector('[data-action="enter-school"]')?.focus({ preventScroll: true });
    if (storageUnavailable) toast("진행 화면은 초기화했지만 브라우저 저장 기록 일부를 지우지 못했어요.");
    else if (keepClubMembership) toast("진행 상황을 초기화했어요. 동아리 가입 기록은 현황에 남아 있어요.");
  }

  function refreshMap() {
    app.stamps = getStamps();
    const nextId = nextBoothId();
    let stampAnimationCandidate = null;
    document.querySelectorAll("[data-booth]").forEach((button) => {
      const id = button.dataset.booth;
      const index = DATA.herbs.findIndex((herb) => herb.id === id);
      const herb = herbById[id];
      const done = app.stamps.includes(id);
      const isNext = id === nextId;
      const isGuided = id === app.guidedBoothId;
      const locked = DATA.orderLock && !done && !isNext;
      button.classList.toggle("is-complete", done);
      button.classList.toggle("is-next", isNext);
      button.classList.toggle("is-locked", locked);
      button.classList.toggle("is-guiding", isGuided);
      if (button.classList.contains("map-hotspot")) {
        button.style.setProperty("--herb-color", herb.color);
        button.style.setProperty("--stamp-image", `url("${DATA.stampImages[id].color}")`);
        button.setAttribute("aria-label", `${index + 1}번째 ${herb.name} · ${herb.place}${done ? " · 완료" : isNext ? " · 체험할 차례" : " · 잠김"}`);
        if (app.currentScreen === "campus" && done && app.pendingStampAnimation === id && !reducedMotion && !button.classList.contains("is-stamping")) {
          button.classList.add("is-stamping");
          stampAnimationCandidate = id;
        }
      }
      const status = button.querySelector(".route-status");
      if (status) {
        status.textContent = done ? "완료" : isNext ? "지금 체험" : "잠김";
        status.classList.toggle("route-status--complete", done);
        status.classList.toggle("route-status--ready", isNext);
      }
    });
    if (app.currentScreen === "campus" && app.pendingStampAnimation) {
      if (reducedMotion) {
        app.pendingStampAnimation = null;
      } else if (stampAnimationCandidate) {
        const stampedHerbId = stampAnimationCandidate;
        app.pendingStampAnimation = null;
        window.clearTimeout(app.stampAnimationTimer);
        app.stampAnimationTimer = window.setTimeout(() => {
          document.querySelectorAll(".map-hotspot.is-stamping").forEach((button) => {
            if (button.dataset.booth === stampedHerbId) button.classList.remove("is-stamping");
          });
          app.stampAnimationTimer = null;
        }, 1050);
      }
    }
    const count = app.stamps.length;
    const headerCount = document.querySelector("#stampHeaderCount");
    const routeCount = document.querySelector("#completedRouteCount");
    if (headerCount) headerCount.textContent = `${count} / 5`;
    if (routeCount) routeCount.textContent = String(count);
    const stampBookButton = document.querySelector("#stampBookButton");
    if (stampBookButton) stampBookButton.setAttribute("aria-label", `스탬프 수첩 열기 · ${count} / 5개 완료`);
    const note = document.querySelector("#routeNote");
    if (note) {
      if (count === 5) {
        note.innerHTML = getStudentCard()
          ? '<span aria-hidden="true">✦</span> 학생증이 발급됐어요! 스탬프 수첩에서 다시 확인할 수 있어요.'
          : '<span aria-hidden="true">✦</span> 다 모았어요! 동아리에 가입하고 학생증을 받아 보세요.';
      } else if (nextId) {
        const next = herbById[nextId];
        note.innerHTML = app.guidedBoothId === nextId
          ? `<span aria-hidden="true">✦</span> 도장이 찍혔어요! ${next.place}의 ${next.name} 버튼을 눌러 다음으로 가요.`
          : `<span aria-hidden="true">✦</span> 다음은 ${next.place}의 ${next.name} 부스예요.`;
      }
    }
    renderStampBook();
  }

  function renderStampBook() {
    const route = document.querySelector("#stampBookRoute");
    if (!route) return;
    const nextId = nextBoothId();
    route.innerHTML = DATA.herbs.map((herb, index) => {
      const done = app.stamps.includes(herb.id);
      const stamp = DATA.stampImages[herb.id];
      return `<div class="stampbook-stop ${done ? "is-complete" : ""} ${herb.id === nextId ? "is-next" : ""}"><div class="stampbook-stop__number">${String(index + 1).padStart(2, "0")}</div><span class="stampbook-stamp" aria-hidden="true"><img class="stampbook-stamp__gray" src="${stamp.gray}" alt=""/><img class="stampbook-stamp__color" src="${stamp.color}" alt=""/></span><div><b>${herb.place}</b><span>${herb.name} · ${herb.role}</span></div><small>${done ? "완료" : herb.id === nextId ? "다음" : "잠김"}</small></div>`;
    }).join("");
    const summary = document.querySelector("#stampBookSummary");
    const action = document.querySelector("#stampBookAction");
    const studentCard = getStudentCard();
    if (studentCard) {
      summary.textContent = "학생증을 발급했어요. 이 브라우저에서 다시 확인할 수 있어요.";
      action.textContent = "내 학생증 다시 보기 →";
      action.dataset.action = "view-student-card";
      return;
    }
    summary.textContent = app.stamps.length === 5 ? "다섯 개를 모두 모았어요. 이제 동아리를 골라 볼까요?" : `${app.stamps.length} / 5개를 모았어요. 부스를 완료할 때마다 스탬프가 채워져요.`;
    action.textContent = app.stamps.length === 5 ? "동아리 고르러 가기 →" : "다음 부스로 가기 →";
    action.dataset.action = app.stamps.length === 5 ? "open-clubs" : "continue-tour";
  }

  function openStampBook() {
    refreshMap();
    openDialog(stampBookDialog);
  }

  function openBooth(herbId) {
    const herb = herbById[herbId];
    if (!herb) return;
    app.stamps = getStamps();
    const nextId = nextBoothId();
    if (DATA.orderLock && !app.stamps.includes(herbId) && nextId !== herbId) {
      toast(`먼저 ${herbById[nextId]?.name || "다음"} 부스에 가 봐!`);
      return;
    }
    if (app.guidedBoothId === herbId) app.guidedBoothId = null;
    trackEvent("booth_select", { herbId, place: herb.place, repeat: app.stamps.includes(herbId) });
    if (window.HerbExperience) window.HerbExperience.start(herbId);
  }

  function completeBooth(herbId) {
    if (!herbById[herbId]) return false;
    app.stamps = getStamps();
    if (app.stamps.includes(herbId)) return false;
    app.stamps.push(herbId);
    app.pendingStampAnimation = herbId;
    safeWrite("stamps", app.stamps);
    trackEvent("stamp_earned", { herbId, stampCount: app.stamps.length });
    if (app.stamps.length === DATA.herbs.length) trackEvent("all_stamps_collected", { stampCount: app.stamps.length });
    refreshMap();
    playTone([540, 720, 960]);
    return true;
  }

  function quickCompleteCurrentExperience(source = "keyboard") {
    const experience = app.currentExperience;
    const nonBoothPages = new Set(["club-select", "club-confirm", "student-name", "student-issuing", "student-card", "club-status", "admin"]);
    if (!experience || !herbById[experience.herbId] || !["experience", "game"].includes(app.currentScreen) || nonBoothPages.has(experience.page)) {
      return false;
    }

    const { herbId, page } = experience;
    window.HerbExperience?.leave?.();
    if (app.currentScreen === "game") window.leaveSpotGame?.();

    const stamped = completeBooth(herbId);
    trackEvent("booth_quick_complete", { herbId, page, source, stamped });
    goToSchoolMap({ guideBoothId: nextBoothId(), stayOnMap: true });
    toast(stamped ? `${herbById[herbId].name} 부스 스탬프를 찍었어요!` : `${herbById[herbId].name} 부스는 이미 완료했어요.`);
    return true;
  }

  function syncShopFrameCategory(categoryId) {
    if (!categoryId) return;
    const frame = document.querySelector("#shopExperienceFrame");
    if (!frame) return;
    const targetHash = `#shop-${String(categoryId).replace(/[^A-Za-z0-9-]/g, "-")}`;
    const update = () => {
      try {
        const shopWindow = frame.contentWindow;
        if (!shopWindow || !shopWindow.location.pathname.endsWith("/public/yakchogo-shop.html")) return;
        if (shopWindow.location.hash !== targetHash) shopWindow.location.hash = targetHash;
      } catch (error) {
        // 부모 화면과 다른 출처로 열려 있으면 매점 기본 분류를 유지합니다.
      }
    };

    try {
      if (frame.contentWindow?.location.pathname.endsWith("/public/yakchogo-shop.html")) {
        update();
        return;
      }
    } catch (error) {
      // 프레임 문서가 열리면 다시 시도합니다.
    }
    frame.addEventListener("load", update, { once: true });
  }

  function openShop(categoryId = null, source = null) {
    app.shopReturnScreen = app.currentScreen;
    if (app.currentScreen === "game") app.shopReturnScreen = "campus";
    const from = source || (app.currentScreen === "entry" ? "gate" : app.currentScreen === "campus" ? "map" : "experience");
    if (app.currentScreen === "entry" || app.currentScreen === "campus") trackEvent("click_shop", { from, categoryId: categoryId || null });
    if (categoryId && DATA.categories.some((item) => item.id === categoryId)) app.shopCategory = categoryId;
    displayScreen("store");
    syncShopFrameCategory(categoryId);
    document.querySelector("#storeScreen").scrollIntoView({ block: "start" });
  }

  function goBackFromShop() {
    const returnScreen = app.shopReturnScreen || "entry";
    displayScreen(returnScreen);
    if (returnScreen === "experience" && window.HerbExperience) window.HerbExperience.render();
    if (returnScreen === "campus") refreshMap();
  }

  function renderShop(categoryId = app.shopCategory) {
    const category = DATA.categories.find((item) => item.id === categoryId) || DATA.categories[0];
    app.shopCategory = category.id;
    const tabs = document.querySelector("#shopTabs");
    const feature = document.querySelector("#shopCharacterFeature");
    const products = document.querySelector("#shopProductGrid");
    if (!tabs || !feature || !products) return;
    tabs.innerHTML = DATA.categories.map((item) => `<button class="shop-tab ${item.id === category.id ? "is-active" : ""}" type="button" data-shop-category="${item.id}" aria-pressed="${item.id === category.id}">${item.label}</button>`).join("");
    const herb = herbById[category.id];
    feature.innerHTML = herb ? `<button class="shop-character" type="button" data-character="${herb.id}" style="--herb-color:${herb.color};--herb-pale:${herb.pale}"><img src="${herb.image}" alt="${herb.name} 캐릭터"/><span class="shop-character__copy"><small>MEET THE HERB FRIEND</small><b>${herb.name}와 인사하기</b><span>${herb.place}에서 만나는 ${herb.club} 친구</span><em>캐릭터 보러 가기 <i aria-hidden="true">→</i></em></span></button>` : "";
    const list = DATA.products.filter((item) => item.category === category.id);
    products.innerHTML = list.map((product) => {
      const productHerb = product.imageHerb ? herbById[product.imageHerb] : null;
      const image = productHerb ? `<img src="${productHerb.image}" alt="${productHerb.name} 캐릭터" loading="lazy"/>` : `<span class="product-placeholder__leaf" aria-hidden="true">⌁</span>`;
      return `<button class="product-card" type="button" data-product="${product.name}" data-product-category="${product.category}" aria-label="${product.name}, 판매처 준비 중"><span class="product-art" style="--herb-color:${productHerb?.color || "#64845b"};--herb-pale:${productHerb?.pale || "#e7efdf"}">${image}<small>상품 이미지 준비 중</small></span><span class="product-copy"><span class="product-copy__eyebrow">${category.label} · 예시 상품</span><b>${product.name}</b><span>${product.description}</span><strong>가격 정보 준비 중</strong></span><span class="product-buy">판매처 준비 중 <i aria-hidden="true">↗</i></span></button>`;
    }).join("");
    const listingHeading = document.querySelector("#herbListTitle");
    const listingTop = document.querySelector(".store-listing__heading .panel-overline");
    if (listingHeading) listingHeading.textContent = `${category.label} 상품 둘러보기`;
    if (listingTop) listingTop.textContent = "SCHOOL STORE · EXAMPLE ITEMS";
  }

  function selectShopCategory(categoryId) {
    if (!DATA.categories.some((item) => item.id === categoryId)) return;
    app.shopCategory = categoryId;
    trackEvent("shop_category_select", { categoryId });
    renderShop(categoryId);
  }

  function openProduct(categoryId, productName) {
    trackEvent("product_click", { categoryId, product: productName });
    const product = DATA.products.find((item) => item.category === categoryId && item.name === productName);
    if (product?.link && product.link !== "#") {
      window.open(product.link, "_blank", "noopener,noreferrer");
    } else {
      toast("판매처 주소가 준비되면 구매 링크를 연결할게요.");
    }
  }

  function openCharacterPage(herbId) {
    const herb = chatHerbById[herbId];
    if (!herb) return false;
    resetHerbChat();
    activeChatHerbId = herbId;
    document.querySelector("#characterDialog").style.setProperty("--herb-color", herb.color);
    document.querySelector("#characterDialog").style.setProperty("--herb-pale", herb.pale);
    document.querySelector("#characterDialogClub").textContent = `${herb.place} · ${herb.club}`;
    document.querySelector("#characterDialogTitle").textContent = `${herb.name}에게 물어봐요`;
    herbChatMessages.setAttribute("aria-label", `${herb.name}와의 대화`);
    herbChatInput.placeholder = `예: ${herb.name}는 어떤 맛이 나?`;
    const introduction = `${herb.appearance.replaceAll("[[", "").replaceAll("]]", "")}. ${herb.flavor}. 즐기는 방법으로는 ${herb.enjoy} 같은 것이 있어요.`;
    herbChatHistory.push({ role: "assistant", content: introduction });
    appendHerbChatMessage("assistant", introduction);
    herbChatCount.textContent = `0 / ${CHAT_INPUT_LIMIT}`;
    trackEvent("character_click", { herbId });
    openDialog(characterDialog);
    herbChatInput.focus({ preventScroll: true });
    return true;
  }

  function stopHerbChatRequest() {
    herbChatRequestId += 1;
    herbChatController?.abort();
    herbChatController = null;
    setHerbChatBusy(false);
  }

  function resetHerbChat() {
    stopHerbChatRequest();
    activeChatHerbId = null;
    herbChatHistory = [];
    herbChatMessages.replaceChildren();
    herbChatForm.reset();
    herbChatInput.disabled = false;
    herbChatSend.disabled = false;
    herbChatCount.textContent = `0 / ${CHAT_INPUT_LIMIT}`;
  }

  function setHerbChatBusy(busy) {
    herbChatForm.setAttribute("aria-busy", String(busy));
    herbChatInput.disabled = busy;
    herbChatSend.disabled = busy;
    herbChatSend.setAttribute("aria-label", busy ? "답변을 기다리는 중" : "메시지 보내기");
  }

  function appendHerbChatMessage(role, content, { temporary = false, temporaryLabel = "임시 안내", pending = false } = {}) {
    const row = document.createElement("article");
    row.className = `herb-chat-message herb-chat-message--${role}`;
    if (pending) row.classList.add("is-pending");

    const bubble = document.createElement("div");
    bubble.className = "herb-chat-message__bubble";
    if (temporary) {
      const badge = document.createElement("span");
      badge.className = "herb-chat-message__badge";
      badge.textContent = `임시 안내 · ${temporaryLabel}`;
      bubble.append(badge);
    }

    const sender = document.createElement("span");
    sender.className = "herb-chat-message__sender";
    sender.textContent = role === "user" ? "나" : activeChatHerbId ? chatHerbById[activeChatHerbId].name : "약초 친구";
    const text = document.createElement("p");
    text.className = "herb-chat-message__text";
    text.textContent = pending ? "답변을 생각하고 있어요…" : content;
    bubble.append(sender, text);
    row.append(bubble);
    herbChatMessages.append(row);
    herbChatMessages.scrollTop = herbChatMessages.scrollHeight;
    return row;
  }

  async function sendHerbChat(event) {
    event.preventDefault();
    if (!activeChatHerbId || herbChatController) return;
    const content = herbChatInput.value.trim();
    if (!content) return;

    const herbId = activeChatHerbId;
    const requestId = ++herbChatRequestId;
    const controller = new AbortController();
    herbChatController = controller;
    herbChatHistory.push({ role: "user", content });
    appendHerbChatMessage("user", content);
    herbChatInput.value = "";
    herbChatCount.textContent = `0 / ${CHAT_INPUT_LIMIT}`;
    setHerbChatBusy(true);
    const pendingMessage = appendHerbChatMessage("assistant", "", { pending: true });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ herbId, messages: herbChatHistory.slice(-20) }),
        signal: controller.signal,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "답변을 가져오지 못했어요. 잠시 뒤 다시 보내 주세요.");
      if (requestId !== herbChatRequestId || activeChatHerbId !== herbId) return;
      const reply = typeof result.reply === "string" ? result.reply.trim() : "";
      if (!reply) throw new Error("답변이 비어 있어요. 다시 한 번 보내 주세요.");
      pendingMessage.remove();
      herbChatHistory.push({ role: "assistant", content: reply });
      appendHerbChatMessage("assistant", reply, {
        temporary: result.temporary === true,
        temporaryLabel: result.temporaryLabel || "AI 연결 확인 필요",
      });
    } catch (error) {
      if (error?.name === "AbortError" || requestId !== herbChatRequestId) return;
      pendingMessage.remove();
      appendHerbChatMessage("assistant", error?.message || "연결이 잠시 끊겼어요. 다시 보내 주세요.");
    } finally {
      if (requestId === herbChatRequestId) {
        herbChatController = null;
        setHerbChatBusy(false);
        if (!characterDialog.hidden) herbChatInput.focus({ preventScroll: true });
      }
    }
  }

  herbChatInput.addEventListener("input", () => {
    herbChatCount.textContent = `${Array.from(herbChatInput.value).length} / ${CHAT_INPUT_LIMIT}`;
  });
  herbChatInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      herbChatForm.requestSubmit();
    }
  });
  herbChatForm.addEventListener("submit", sendHerbChat);

  function loadClubCounts() {
    const joins = safeRead("club_joins", []);
    return Object.fromEntries(DATA.herbs.map((herb) => [herb.id, joins.filter((join) => join.clubId === herb.id).length]));
  }

  async function saveClubJoin(clubId) {
    if (!herbById[clubId]) throw new Error("선택한 동아리를 확인해 주세요.");
    const database = window.ClubDatabase;
    if (database?.ready) await database.ready;

    const mode = database?.mode || "local";
    if (mode === "error") throw new Error("Supabase 공유 현황 연결을 확인해 주세요.");

    const existingClub = localStorage.getItem("my_club");
    if (existingClub && existingClub !== clubId) throw new Error("이미 다른 동아리에 가입되어 있어요.");
    if (mode === "connected") await database.saveMembership(clubId);
    if (existingClub) return { mode, alreadyJoined: true };

    const joins = safeRead("club_joins", []);
    joins.push({ clubId, at: new Date().toISOString() });
    safeWrite("club_joins", joins);
    try { localStorage.setItem("my_club", clubId); } catch (error) { /* 수업 흐름을 계속 */ }
    trackEvent("club_join", { clubId });
    return { mode, alreadyJoined: false };
  }

  function showCharacterDialogFromButton(event) {
    const button = event.target.closest("[data-character]");
    if (button) openCharacterPage(button.dataset.character);
  }

  function handleCoreAction(action, event, target) {
    switch (action) {
      case "enter-school": startSchool(); return true;
      case "open-store": openShop(null); return true;
      case "back-from-store": goBackFromShop(); return true;
      case "toggle-sound": toggleSound(); return true;
      case "home":
        closeDialog(guideDialog); closeDialog(stampBookDialog); closeDialog(characterDialog);
        screenElements.entry.classList.remove("is-entering");
        screenElements.campus.classList.remove("is-revealed");
        app.entering = false;
        displayScreen("entry");
        return true;
      case "reset-progress": resetToFirstVisit(); return true;
      case "back-to-map":
        window.HerbExperience?.leave?.();
        if (app.currentScreen === "game" && window.leaveSpotGame) window.leaveSpotGame();
        goToSchoolMap();
        return true;
      case "leave-spot-game":
        window.HerbExperience?.leave?.();
        if (window.leaveSpotGame) window.leaveSpotGame();
        app.currentScreen = "campus";
        refreshMap();
        return true;
      case "open-guide": openGuide(); return true;
      case "next-guide":
        if (window.HerbDialogue?.finishIfTyping(target)) return true;
        if (app.guideIndex < DATA.introLines.length - 1) { app.guideIndex += 1; paintGuide(); playTone([620, 740]); }
        else finishGuide(false);
        return true;
      case "start-tour": finishGuide(false); return true;
      case "open-stampbook": openStampBook(); return true;
      case "close-stampbook": closeDialog(stampBookDialog); return true;
      case "continue-tour":
        closeDialog(stampBookDialog);
        if (nextBoothId()) openBooth(nextBoothId());
        return true;
      case "open-clubs": closeDialog(stampBookDialog); window.goToClubSelect(); return true;
      case "view-student-card":
        closeDialog(stampBookDialog);
        window.HerbExperience?.openStudentCard?.();
        return true;
      case "close-character": closeDialog(characterDialog); return true;
      default: return false;
    }
  }

  document.addEventListener("click", (event) => {
    const close = event.target.closest("[data-close-dialog]");
    if (close) {
      const dialog = close.closest(".dialog-backdrop");
      if (dialog === guideDialog) finishGuide(true);
      else closeDialog(dialog);
      return;
    }
    const boothButton = event.target.closest("[data-booth]");
    if (boothButton) {
      openBooth(boothButton.dataset.booth);
      return;
    }
    const categoryButton = event.target.closest("[data-shop-category]");
    if (categoryButton) {
      selectShopCategory(categoryButton.dataset.shopCategory);
      return;
    }
    const productButton = event.target.closest("[data-product]");
    if (productButton) {
      openProduct(productButton.dataset.productCategory, productButton.dataset.product);
      return;
    }
    const characterButton = event.target.closest("[data-character]");
    if (characterButton) {
      openCharacterPage(characterButton.dataset.character);
      return;
    }
    const actionTarget = event.target.closest("[data-action]");
    const entryScreen = event.target.closest("#entryScreen");
    if (entryScreen && app.currentScreen === "entry") {
      const excludedEntryControl = event.target.closest('[data-action="open-store"], [data-action="toggle-sound"], [data-action="reset-progress"]');
      if (!excludedEntryControl && actionTarget?.dataset.action !== "enter-school") {
        startSchool();
        return;
      }
    }
    if (!actionTarget) return;
    if (handleCoreAction(actionTarget.dataset.action, event, actionTarget)) return;
    if (window.HerbExperience?.handleAction(actionTarget.dataset.action, event, actionTarget)) return;
  });

  [guideDialog, stampBookDialog, characterDialog].forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  document.addEventListener("keydown", (event) => {
    const zeroKey = event.key === "0" || event.code === "Digit0" || event.code === "Numpad0";
    const target = event.target instanceof HTMLElement ? event.target : null;
    const typing = target?.isContentEditable || target?.closest("input, textarea, select, [contenteditable='true']");
    if (zeroKey && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && !typing) {
      if (quickCompleteCurrentExperience("keyboard")) event.preventDefault();
      return;
    }

    const open = [guideDialog, stampBookDialog, characterDialog].find((dialog) => !dialog.hidden);
    if (event.key === "Escape" && open) closeDialog(open);
  });

  const params = new URLSearchParams(window.location.search);
  const source = params.get("utm_source") || "direct";
  trackEvent("enter", { utm_source: source, referrer: document.referrer || "" });
  window.HERBAL_APP_ACTIVE = true;
  window.HerbApp = app;
  window.trackEvent = trackEvent;
  window.goToSchoolMap = goToSchoolMap;
  window.openBooth = openBooth;
  window.completeBooth = completeBooth;
  window.openShop = openShop;
  window.openCharacterPage = openCharacterPage;
  window.goToClubSelect = () => window.HerbExperience?.goToClubSelect();
  window.openClubStatus = () => window.HerbExperience?.openClubStatus();
  window.saveClubJoin = saveClubJoin;
  window.loadClubCounts = loadClubCounts;
  window.showSchoolScreen = displayScreen;
  window.refreshHerbMap = refreshMap;
  window.setHerbSound = setSound;
  window.toastHerbMessage = toast;
  window.herbUiTone = playTone;
  window.safeHerbRead = safeRead;
  window.safeHerbWrite = safeWrite;
  window.HerbApp.openShop = openShop;
  window.HerbApp.goBackFromShop = goBackFromShop;
  window.HerbApp.goToSchoolMap = goToSchoolMap;
  window.HerbApp.openBooth = openBooth;
  window.HerbApp.completeBooth = completeBooth;
  window.HerbApp.loadClubCounts = loadClubCounts;
  window.HerbApp.saveClubJoin = saveClubJoin;
  window.HerbApp.refreshMap = refreshMap;
  window.HerbApp.trackEvent = trackEvent;
  window.HerbApp.displayScreen = displayScreen;
  window.HerbApp.quickCompleteCurrentExperience = quickCompleteCurrentExperience;
  window.HerbApp.toast = toast;
  window.HerbApp.setSound = setSound;
  window.HerbApp.playTone = playTone;
  window.HerbApp.safeRead = safeRead;
  window.HerbApp.safeWrite = safeWrite;
  window.HerbApp.getStudentCard = getStudentCard;
  window.HerbApp.openDialog = openDialog;
  window.HerbApp.closeDialog = closeDialog;
  window.HerbApp.openCharacterPage = openCharacterPage;
  window.HerbApp.renderShop = renderShop;
  window.HerbApp.openStampBook = openStampBook;
  window.HerbApp.nextBoothId = nextBoothId;
  window.HerbApp.stampBookDialog = stampBookDialog;
  window.HerbApp.characterDialog = characterDialog;
  updateSoundButtons();
  refreshMap();
  syncBackgroundMusic();
  window.addEventListener("pointerdown", resumeBackgroundMusicAfterGesture, { once: true, passive: true });
  window.addEventListener("keydown", resumeBackgroundMusicAfterGesture, { once: true });

  window.addEventListener("beforeunload", () => {
    if (app.studentPhotoUrl) URL.revokeObjectURL(app.studentPhotoUrl);
  });
})();
