(() => {
  const app = window.HerbApp;
  const data = app.data;
  const content = document.querySelector("#experienceContent");
  const headerTitle = document.querySelector("#experienceHeader");
  const experienceScreen = document.querySelector("#experienceScreen");
  const herbs = app.herbs;

  const dialogues = {
    danggwi: [
      "어서 와, 나는 당귀고 문예부를 담당하고 있어~ 독서실이니까 천천히 둘러봐.",
      "나는 향이 진한 뿌리 약초야. 잎은 쌈채소로도 먹어.",
      "너랑 닮은 약초 친구가 누군지 궁금하지 않아? 같이 알아보자.",
    ],
    hwanggi: [
      "안녕! 나는 황기고 댄스부를 담당하고 있어~ 강당에 온 걸 환영해!",
      "나는 속이 노란 뿌리야. 이름의 '황(黃)'도 노랗다는 뜻이지! 구수하고 순한 맛이라 삼계탕에 자주 들어가.",
      "여기 터치스크린 보여? 우리 학교 약초 친구들 자기소개서가 들어 있어. 하나씩 눌러서 다 읽어 봐!",
    ],
    jihwang: [
      "어서 와, 나는 지황이고 음악감상부를 담당하고 있어~",
      "나는 생뿌리일 땐 노란빛인데, 찌고 말리기를 여러 번 반복하면 까만 숙지황이 돼. 그러면서 단맛이 깊어져.",
      "음악 틀어 줄게. 같이 틀린 그림 찾아볼래?",
    ],
    omija: [
      "안녕! 나는 오미자, 육상부야. 운동장까지 왔으면 몸풀기는 끝났지?",
      "빨간 열매가 송이로 달려 있고, 이름처럼 다섯 가지 맛이 있어!",
      "5초 안에 화면을 서른 번 눌러서 약초를 뽑아 봐. 준비됐지?",
    ],
    gugija: [
      "안녕, 나는 구기자야. 과학탐구부를 맡고 있어.",
      "작고 길쭉한 빨간 열매가 내 모습이야. 말려서 차로 우려 먹기도 해.",
      "앞에서 만난 친구들을 얼마나 기억하는지 퀴즈로 확인해 볼까?",
    ],
  };
  const idToEnglish = { danggwi: "angelica", hwanggi: "astragalus", jihwang: "rehmannia", omija: "schisandra", gugija: "goji" };
  const clubBackdropImages = {
    danggwi: "/public/assets/club-reading-room.png",
    hwanggi: "/public/assets/club-gymnasium.png",
    jihwang: "/public/assets/club-music-room.png",
    omija: "/public/assets/club-playground.png",
    gugija: "/public/assets/club-science-room.png",
  };
  const TASTE_THEME = { accent: "#A28FCB", pale: "#F2ECF8", page: "#FAF8FC" };
  const GOJI_THEME = { accent: "#FE5A10", pale: "#FBE8E0", page: "#FFF7F3" };
  const HWANGGI_THEME = { accent: "#F9EBAC", pale: "#FFF9E6" };
  const JIHWANG_THEME = { accent: "#8A7F88", pale: "#F2EFF2", page: "#F8F7F8" };
  const OMIJA_GAME_HERB_IDS = { 황기: "hwanggi", 구기자: "gugija", 오미자: "omija", 도라지: "doraji", 당귀: "danggwi" };

  let exp = null;
  let loadingTimer = 0;
  let issuingTimer = 0;
  let photoDrag = null;
  let photoUrl = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  }

  function markedText(value, color = "#B88B48") {
    return escapeHTML(value).replace(/\[\[(.+?)\]\]/g, `<u style="text-decoration-color:${color};text-decoration-thickness:2px;text-underline-offset:4px">$1</u>`);
  }

  function setExperienceTitle(value) {
    headerTitle.textContent = value;
  }

  function dialogueTheme(characterId) {
    return data.dialogueCharacters[characterId] || {
      name: herbs[characterId]?.name || "약초 친구",
      box: "rgba(240, 233, 214, .94)",
      tag: herbs[characterId]?.color || "#2F4A3A",
      tagText: "#FFFAF0",
    };
  }

  function dialogueStyle(characterId) {
    const theme = dialogueTheme(characterId);
    const hex = theme.tag.replace("#", "");
    const rgb = hex.length === 6
      ? [0, 2, 4].map((offset) => parseInt(hex.slice(offset, offset + 2), 16))
      : [47, 74, 58];
    const box = theme.box || `rgba(${rgb[0]},${rgb[1]},${rgb[2]},.7)`;
    return `--dialogue-box:${box};--dialogue-tag:${theme.tag};--dialogue-tag-text:${theme.tagText};--dialogue-ink:${theme.text || "#2b2420"}`;
  }

  function dialogueMarkup(characterId, className = "", action = "") {
    const theme = dialogueTheme(characterId);
    const tag = action ? "button" : "div";
    const attributes = action ? `type="button" data-action="${action}" aria-label="${escapeHTML(theme.name)} 대화 진행"` : "";
    const solidClass = theme.box ? "dialogue-bubble--solid" : "";
    return `<${tag} class="dialogue-bubble ${action ? "dialogue-bubble--button" : ""} ${solidClass} ${className}" ${attributes} style="${dialogueStyle(characterId)}"><span class="dialogue-nameplate">${escapeHTML(theme.name)}</span><span class="dialogue-bubble__text" data-dialogue-text aria-live="polite"></span><span class="dialogue-bubble__next" data-dialogue-next hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 18 12 7 20z"/></svg></span></${tag}>`;
  }

  function startDialogue(root, text, speed = 38) {
    if (!root || !window.HerbDialogue) return;
    window.HerbDialogue.type(
      root.querySelector("[data-dialogue-text]"),
      root.querySelector("[data-dialogue-next]"),
      text,
      speed,
    );
  }

  function setPage(page) {
    if (!exp) return;
    exp.page = page;
    app.currentExperience = exp;
    app.displayScreen("experience");
    render();
  }

  function start(herbId) {
    if (!herbs[herbId]) return;
    window.HerbDialogue?.cancel(content.querySelector("[data-dialogue-text]"));
    resetEmbeddedHerbGame();
    window.clearTimeout(loadingTimer);
    window.clearTimeout(issuingTimer);
    exp = {
      herbId,
      page: "intro",
      introIndex: 0,
      questionIndex: 0,
      answers: [],
      answerOrders: {},
      startedAt: performance.now(),
      reads: new Set(),
      readOrder: [],
      currentBio: null,
      bioOpenedAt: 0,
      quizIndex: 0,
      quizScore: 0,
      quizAnswers: [],
      pullCount: 0,
      pullAttempts: 0,
      pullHerbId: null,
      pullHerbName: null,
      pullState: "idle",
      pullSucceeded: false,
      student: null,
      chosenClub: null,
    };
    app.currentExperience = exp;
    app.displayScreen("experience");
    app.trackEvent("booth_start", { herbId });
    render();
  }

  function renderIntro() {
    const herb = herbs[exp.herbId];
    setExperienceTitle(`${herb.place} · ${herb.name}`);
    const lines = dialogues[herb.id];
    content.innerHTML = `
      <section class="booth-welcome${herb.id === "danggwi" ? " booth-welcome--danggwi" : herb.id === "hwanggi" ? " booth-welcome--gymnasium" : herb.id === "jihwang" ? " booth-welcome--music-room" : herb.id === "omija" ? " booth-welcome--omija" : herb.id === "gugija" ? " booth-welcome--science-room booth-welcome--gugija" : ""}" style="--herb-color:${herb.color};--herb-pale:${herb.pale}">
        <div class="booth-welcome__art">
          <span class="booth-welcome__number">${String(data.herbs.indexOf(herb) + 1).padStart(2, "0")}</span>
          <div class="booth-welcome__stage-copy">
            <p class="experience-kicker">HERBAL HIGH SCHOOL · ${escapeHTML(herb.place)}</p>
            <h1 id="experienceTitle">${escapeHTML(herb.name)}${herb.id === "jihwang" ? "과" : "와"}<br/><em>인사해요</em></h1>
          </div>
            <img src="${herb.image}" alt="${herb.name} 캐릭터"/>
        </div>
        <div class="booth-welcome__copy">
          ${dialogueMarkup(herb.id, "character-speech", "continue-intro")}
        </div>
      </section>`;
    const speech = content.querySelector(".character-speech");
    startDialogue(speech, lines[exp.introIndex]);
  }

  function reserveIntroDialogueHeight(speech, lines) {
    if (!speech) return;
    const art = content.querySelector(".booth-welcome__art");
    const stageCopy = content.querySelector(".booth-welcome__stage-copy");
    const image = art?.querySelector(":scope > img");
    const text = speech.querySelector("[data-dialogue-text]");
    if (!art || !stageCopy || !image || !text) return;

    const reserve = () => {
      if (!speech.isConnected || !text.clientWidth) return;
      const textStyle = getComputedStyle(text);
      const measure = document.createElement("span");
      Object.assign(measure.style, {
        position: "fixed",
        top: "0",
        left: "-10000px",
        display: "block",
        boxSizing: textStyle.boxSizing,
        width: `${text.clientWidth}px`,
        margin: "0",
        padding: textStyle.padding,
        fontFamily: textStyle.fontFamily,
        fontSize: textStyle.fontSize,
        fontWeight: textStyle.fontWeight,
        lineHeight: textStyle.lineHeight,
        letterSpacing: textStyle.letterSpacing,
        whiteSpace: textStyle.whiteSpace,
        wordBreak: textStyle.wordBreak,
        visibility: "hidden",
      });
      document.body.append(measure);

      const longestTextHeight = lines.reduce((longest, line) => {
        measure.textContent = line;
        return Math.max(longest, measure.getBoundingClientRect().height);
      }, 0);

      const bubbleStyle = getComputedStyle(speech);
      const neededHeight = longestTextHeight
        + Number.parseFloat(bubbleStyle.paddingTop)
        + Number.parseFloat(bubbleStyle.paddingBottom)
        + Number.parseFloat(bubbleStyle.borderTopWidth)
        + Number.parseFloat(bubbleStyle.borderBottomWidth);
      speech.style.minHeight = `${Math.max(140, Math.ceil(neededHeight))}px`;

      const imageHeight = image.getBoundingClientRect().height;
      const copyBottom = stageCopy.offsetTop + stageCopy.offsetHeight;
      art.style.height = `${Math.max(520, Math.ceil(copyBottom + 20 + imageHeight))}px`;
      measure.remove();
    };

    requestAnimationFrame(reserve);
    if (document.fonts?.ready) document.fonts.ready.then(reserve);
  }

  function renderTestStart() {
    const herb = herbs.danggwi;
    setExperienceTitle("당귀 · 취향 테스트");
    content.innerHTML = `<section class="test-intro-card taste-test-theme" style="--herb-color:${TASTE_THEME.accent};--herb-pale:${TASTE_THEME.pale};--theme-page:${TASTE_THEME.page}"><div class="test-intro-card__art"><img src="${herb.image}" alt="당귀 캐릭터"/><span class="test-sticker">15 QUESTIONS<br/>5 HERB FRIENDS</span></div><div class="test-intro-card__copy"><p class="experience-kicker">FIRST STOP · 독서실 · 문예부</p><h1 id="experienceTitle">나랑 닮은<br/><em>금산 약초는?</em></h1><p>향과 맛, 취향부터 평소의 나까지. 15개의 질문을 따라가며 나와 닮은 약초 친구를 찾아봐요.</p><div class="test-meta"><span>15개 질문</span><span>약 3분</span><span>결과 카드 저장</span></div><button class="experience-primary" type="button" data-action="start-test">테스트 시작하기<span aria-hidden="true">→</span></button><button class="experience-secondary" type="button" data-action="back-to-map">학교 지도로</button></div></section>`;
  }

  function shuffledOptions(questionIndex) {
    if (!exp.answerOrders[questionIndex]) {
      exp.answerOrders[questionIndex] = data.questions[questionIndex].options.map((option, index) => index).sort(() => Math.random() - 0.5);
    }
    return exp.answerOrders[questionIndex];
  }

  function renderTestQuestion() {
    setExperienceTitle("당귀 · 취향 테스트");
    const index = exp.questionIndex;
    const question = data.questions[index];
    const progress = ((index + 1) / data.questions.length) * 100;
    const options = shuffledOptions(index);
    content.innerHTML = `<section class="question-page taste-test-theme" style="--herb-color:${TASTE_THEME.accent};--herb-pale:${TASTE_THEME.pale};--theme-page:${TASTE_THEME.page}"><div class="question-top"><div><p class="experience-kicker">DANGGWI · HERB TASTE TEST</p><h1 id="experienceTitle">나랑 닮은 약초 찾기</h1></div><span class="question-count">${index + 1}<i> / ${data.questions.length}</i></span></div><div class="question-progress" role="progressbar" aria-label="질문 진행률" aria-valuenow="${index + 1}" aria-valuemin="1" aria-valuemax="15"><span style="width:${progress}%"></span></div><article class="question-card"><span class="question-card__tag">${index < 7 ? "취향 질문" : "나의 일상 질문"}</span><h2>${escapeHTML(question.text)}</h2><div class="answer-list">${options.map((optionIndex, order) => `<button type="button" class="answer-option" data-action="test-answer" data-answer-herb="${question.options[optionIndex][1]}"><span>${String.fromCharCode(65 + order)}</span><b>${escapeHTML(question.options[optionIndex][0])}</b><i aria-hidden="true">→</i></button>`).join("")}</div></article><div class="question-footer"><button class="back-question" type="button" data-action="previous-question" ${index === 0 ? "disabled" : ""}>← 이전 질문</button><span>원하는 보기를 눌러 주세요</span></div></section>`;
  }

  function calculateTestResult() {
    const totals = Object.fromEntries(data.herbs.map((herb) => [herb.id, 0]));
    const senses = Object.fromEntries(data.herbs.map((herb) => [herb.id, 0]));
    exp.answers.forEach((id, index) => {
      if (!id || totals[id] === undefined) return;
      totals[id] += 1;
      if (index < 7) senses[id] += 1;
    });
    const max = Math.max(...Object.values(totals));
    let tied = Object.keys(totals).filter((id) => totals[id] === max);
    if (tied.length > 1) {
      const senseMax = Math.max(...tied.map((id) => senses[id]));
      tied = tied.filter((id) => senses[id] === senseMax);
    }
    if (tied.length > 1) {
      for (let index = exp.answers.length - 1; index >= 0; index -= 1) {
        if (tied.includes(exp.answers[index])) { tied = [exp.answers[index]]; break; }
      }
    }
    return { resultId: tied[0] || "danggwi", totals };
  }

  function renderCalculating() {
    setExperienceTitle("취향 분석 중");
    content.innerHTML = `<section class="test-loading"><div class="loading-orbit"><img src="/public/assets/herbs/ginseng.png" alt=""/></div><p class="experience-kicker">HERB FRIEND MATCHING</p><h1 id="experienceTitle">약초 향을<br/><em>분석하는 중...</em></h1><p>15개의 답을 차근차근 살펴보고 있어요.</p><div class="loading-bar"><span></span></div></section>`;
  }

  function finishTest() {
    const result = calculateTestResult();
    exp.resultId = result.resultId;
    exp.scores = result.totals;
    exp.page = "test-result";
    exp.resultDuration = Math.round((performance.now() - exp.startedAt) / 1000);
    app.completeBooth("danggwi");
    app.trackEvent("test_complete", { herbId: exp.resultId, seconds: exp.resultDuration });
    render();
  }

  function renderTestResult() {
    const herb = herbs[exp.resultId];
    setExperienceTitle(`당귀 · 결과 ${herb.name}`);
    content.innerHTML = `<section class="test-result taste-test-theme" style="--herb-color:${TASTE_THEME.accent};--herb-pale:${TASTE_THEME.pale};--theme-page:${TASTE_THEME.page}"><div class="test-result__main"><div class="result-character"><span>YOUR HERB FRIEND</span><img src="${herb.image}" alt="${herb.name} 캐릭터"/></div><div class="test-result__copy"><p class="experience-kicker">나와 닮은 금산 약초</p><h1 id="experienceTitle">${escapeHTML(herb.name)}<br/><em>같은 사람이에요</em></h1><h2>나와 닮은 성격</h2><p>${escapeHTML(herb.personality)}</p><h2>이 약초는요</h2><ul class="result-facts">${herb.facts.map((fact) => `<li>${escapeHTML(fact)}</li>`).join("")}</ul><h2>이렇게 즐겨요</h2><p>${escapeHTML(herb.tastes)}</p><p class="test-disclaimer">재미로 보는 취향 테스트예요. 건강 상태를 진단하지 않아요.</p></div></div><div class="result-actions"><button class="experience-primary" type="button" data-action="save-test-card">결과 카드 저장<span aria-hidden="true">↓</span></button><button class="experience-secondary" type="button" data-action="shop-result-herb">매점에서 ${escapeHTML(herb.name)} 보기<span aria-hidden="true">↗</span></button><button class="experience-secondary" type="button" data-action="next-booth">다음 부스로<span>→</span></button><button class="experience-text-button" type="button" data-action="restart-test">다시 하기</button></div></section>`;
  }

  function renderBioBoard() {
    const herb = herbs.hwanggi;
    setExperienceTitle("황기 · 약초 자기소개서");
    content.innerHTML = `
      <section class="bio-board bio-board--hwanggi" style="--herb-color:${HWANGGI_THEME.accent};--herb-pale:${HWANGGI_THEME.pale};--action-color:${HWANGGI_THEME.accent}">
        <div class="bio-board__intro">
          <div>
            <p class="experience-kicker">SECOND STOP · 강당 · 댄스부</p>
            <h1 id="experienceTitle">약초 친구들의<br/><em>자기소개서</em></h1>
            <p>궁금한 친구를 눌러 생김새와 맛, 즐기는 방법을 읽어 봐요. 밑줄 친 내용은 다섯 번째 부스 구기자 퀴즈에 나와요.</p>
          </div>
          <div class="bio-progress-badge"><b>${exp.reads.size}</b><span>/ 5 읽음</span></div>
        </div>
        <div class="bio-screen-frame">
          <div class="bio-screen-top"><span></span><span>GEUMSAN HERBAL HIGH SCHOOL · TOUCH SCREEN</span><span></span></div>
          <div class="bio-friend-grid">
            ${data.herbs.map((item) => {
              const isRead = exp.reads.has(item.id);
              const name = escapeHTML(item.name);
              const club = escapeHTML(item.club);
              return `<button class="bio-friend${isRead ? " is-read" : ""}" type="button" data-action="open-bio" data-bio-id="${item.id}" aria-label="${name} · ${club} 자기소개서${isRead ? " · 읽음" : ""}" style="--herb-color:${item.color};--herb-pale:${item.pale}">
                <span class="bio-friend__photo"><img src="${item.image}" alt="${name} 캐릭터"/>${isRead ? '<i aria-label="읽음">✓</i>' : ""}</span>
                <b>${name}</b>
                <small>${club}</small>
                <em>${isRead ? "다시 읽기" : "소개서 열기"} <span>→</span></em>
              </button>`;
            }).join("")}
          </div>
          <div class="bio-screen-bottom"><span>READ EACH PROFILE</span><b>${exp.reads.size} / 5</b></div>
        </div>
        ${exp.reads.size === 5 ? `<div class="bio-finish-banner"><span>✦</span><p>다섯 친구의 자기소개서를 모두 읽었어요!<small>밑줄 친 내용이 마지막 퀴즈에 나와요.</small></p><button type="button" data-action="finish-bio">부스 마무리<span>→</span></button></div>` : `<p class="bio-quiz-spoiler">밑줄 친 내용이 마지막 구기자 퀴즈의 문제예요. 다섯 친구의 소개서를 읽고 기억해 보세요.</p>`}
      </section>`;
  }

  function renderBioCard() {
    const herb = herbs[exp.currentBio];
    if (!herb) return renderBioBoard();
    setExperienceTitle(`${herb.name} · 자기소개서`);
    content.innerHTML = `
      <section class="bio-card-stage bio-card-stage--hwanggi" style="--herb-color:${HWANGGI_THEME.accent};--herb-pale:${HWANGGI_THEME.pale};--action-color:${HWANGGI_THEME.accent}">
        <div class="bio-sheet">
          <header class="bio-sheet__header">
            <button type="button" class="bio-close" data-action="close-bio" aria-label="자기소개서 닫기">←</button>
            <span>금산약초고등학교 · ${herb.place}</span>
            <b>${escapeHTML(herb.name)} 자기소개서</b>
          </header>
          <div class="bio-scroll" id="bioScroll">
            <div class="bio-character-panel">
              ${dialogueMarkup(herb.id, "bio-character-panel__bubble")}
              <div class="bio-character-panel__portrait"><img src="${herb.image}" alt="${escapeHTML(herb.name)} 캐릭터"/></div>
            </div>
            <div class="bio-quiz-hint"><span>QUIZ HINT</span><p>밑줄 친 내용이 다섯 번째 부스 퀴즈로 나와요.</p></div>
            <figure class="bio-real-figure bio-real-figure--${herb.id}">
              <div class="bio-photo bio-photo--real"><img src="${data.realHerbImages[herb.id]}" alt="${escapeHTML(herb.name)} 실물 사진" loading="lazy" decoding="async"/></div>
              <figcaption>${escapeHTML(herb.name)} 실물 사진</figcaption>
            </figure>
            <div class="bio-facts-table">
              <div><b>이름</b><span>${escapeHTML(herb.name)}</span></div>
              <div><b>동아리</b><span>${escapeHTML(herb.club)}</span></div>
              <div><b>약초 부위</b><span>${escapeHTML(herb.part)}</span></div>
              <div><b>생김새</b><span>${markedText(herb.appearance, herb.color)}</span></div>
              <div><b>맛과 향</b><span>${escapeHTML(herb.flavor)}</span></div>
              <div><b>이렇게 즐겨요</b><span>${escapeHTML(herb.enjoy)}</span></div>
            </div>
            <div class="bio-tmi"><span>TMI</span><p>${escapeHTML(herb.tmi)}</p></div>
            <p class="bio-note">약초의 생김새와 먹는 방법을 소개하는 정보예요.</p>
          </div>
          <footer class="bio-sheet__footer">
            <span class="bio-read-hint">아래까지 읽으면 읽음 표시가 생겨요.</span>
            <button type="button" data-action="mark-bio-read">다 읽었어요<span>→</span></button>
          </footer>
        </div>
      </section>`;
    startDialogue(
      content.querySelector(".bio-character-panel__bubble"),
      `안녕, 나는 ${herb.name}! 밑줄 친 내용을 기억해 둬. 마지막 구기자 퀴즈에서 만날 거야.`,
    );
    const scroll = document.querySelector("#bioScroll");
    scroll.addEventListener("scroll", () => {
      if (scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 12) markBioRead(herb.id);
    }, { passive: true });
    if (scroll.scrollHeight <= scroll.clientHeight + 12) markBioRead(herb.id);
  }

  function markBioRead(herbId) {
    if (exp.reads.has(herbId)) return;
    exp.reads.add(herbId);
    exp.readOrder.push(herbId);
    app.trackEvent("profile_read", { herbId, order: exp.readOrder.length });
    const hint = document.querySelector(".bio-read-hint");
    if (hint) hint.textContent = "읽음 표시가 저장됐어요.";
  }

  function closeBioCard() {
    if (!exp || exp.page !== "bio-card") return;
    if (exp.currentBio) {
      app.trackEvent("profile_close", {
        herbId: exp.currentBio,
        seconds: Math.round((performance.now() - exp.bioOpenedAt) / 1000),
        read: exp.reads.has(exp.currentBio),
      });
    }
    exp.currentBio = null;
    exp.page = "bio-board";
    render();
  }

  function renderBioFinish() {
    const herb = herbs.hwanggi;
    setExperienceTitle("황기 · 자기소개서 완료");
    content.innerHTML = `<section class="booth-finish booth-finish--hwanggi" style="--herb-color:${HWANGGI_THEME.accent};--herb-pale:${HWANGGI_THEME.pale};--action-color:${HWANGGI_THEME.accent}"><div class="booth-finish__art"><img src="${herb.image}" alt="황기 캐릭터"/><span>5 / 5 PROFILE READ</span></div><div class="booth-finish__copy"><p class="experience-kicker">강당 · 댄스부</p><h1 id="experienceTitle">다 읽었구나!<br/><em>고마워!</em></h1>${dialogueMarkup("hwanggi", "booth-finish__dialogue")}<div class="finish-actions"><button class="experience-primary" type="button" data-action="next-booth">다음 부스로<span>→</span></button><button class="experience-secondary" type="button" data-action="shop-current-herb">구매하러 가기<span>↗</span></button></div></div></section>`;
    startDialogue(content.querySelector(".booth-finish__dialogue"), "나는 황기차로 마시거나 삼계탕에 넣어서 즐길 수 있어. 다음에는 지황이 기다리는 음악실로 가 봐!");
  }

  function renderJihwangReady() {
    const herb = herbs.jihwang;
    setExperienceTitle("지황 · 틀린 그림 찾기");
    content.innerHTML = `<section class="game-ready-card game-ready-card--jihwang" style="--herb-color:${JIHWANG_THEME.accent};--herb-pale:${JIHWANG_THEME.pale}"><div class="game-ready-card__heading"><p class="experience-kicker">THIRD STOP · 음악실 · 음악감상부</p><h1 id="experienceTitle">조용히 음악을 듣고<br/><em>다른 곳을 찾아봐요</em></h1></div><div class="game-ready-card__art"><img src="${herb.image}" alt="지황 캐릭터"/><span class="music-note music-note--one">♪</span><span class="music-note music-note--two">♫</span></div><div class="game-ready-card__copy">${dialogueMarkup("jihwang", "jihwang-ready__dialogue")}<div class="test-meta"><span>무작위 그림 1장</span><span>다른 곳 7개 찾기</span><span>힌트 무제한</span></div><button class="experience-primary" type="button" data-action="start-spot-game">같이 하기<span aria-hidden="true">→</span></button></div></section>`;
    startDialogue(content.querySelector(".jihwang-ready__dialogue"), "세 장면 중 한 장면이 무작위로 나와요. 다른 곳 7개를 모두 찾으면 끝나요. 틀려도 괜찮아요. 힌트도 있어요.");
  }

  function render() {
    if (!exp || !content) return;
    app.currentExperience = exp;
    app.syncBackgroundMusic?.();
    experienceScreen.classList.toggle("has-reading-room-backdrop", exp.herbId === "danggwi" && exp.page === "intro");
    experienceScreen.classList.toggle("has-gymnasium-backdrop", exp.herbId === "hwanggi" && exp.page === "intro");
    experienceScreen.classList.toggle("has-hwanggi-bio-board-backdrop", exp.herbId === "hwanggi" && exp.page === "bio-board");
    experienceScreen.classList.toggle("has-music-room-backdrop", exp.herbId === "jihwang" && exp.page === "intro");
    experienceScreen.classList.toggle("has-omija-backdrop", exp.herbId === "omija" && exp.page === "intro");
    experienceScreen.classList.toggle("has-science-room-backdrop", exp.herbId === "gugija" && exp.page === "intro");
    const pages = {
      intro: renderIntro,
      "test-start": renderTestStart,
      "test-question": renderTestQuestion,
      "test-loading": renderCalculating,
      "test-result": renderTestResult,
      "bio-board": renderBioBoard,
      "bio-card": renderBioCard,
      "bio-finish": renderBioFinish,
      "jihwang-ready": renderJihwangReady,
    };
    if (pages[exp.page]) pages[exp.page]();
    else if (exp.page.startsWith("omija-")) renderOmijaGame();
    else if (exp.page.startsWith("quiz-")) renderQuiz();
    else if (exp.page.startsWith("club-") || exp.page === "student-name" || exp.page === "student-issuing" || exp.page === "student-card" || exp.page === "club-status" || exp.page === "admin") renderClubAndStudent();
  }

  function renderOmijaGame() {
    const omija = herbs.omija;
    setExperienceTitle("오미자 · 약초 빨리뽑기");
    content.innerHTML = `
      <section class="omija-game" style="--herb-color:${omija.color};--herb-pale:${omija.pale}">
        <div class="omija-game__heading">
          <div><p class="experience-kicker">FOURTH STOP · 운동장 옆 약초밭 · 육상부</p><h1 id="experienceTitle">약초를 뿌리째<br/><em>뽑아 볼까요?</em></h1></div>
          <span class="omija-round-tag"><span>LIMIT</span><b>30 TAPS</b><small>5 SEC</small></span>
        </div>
        <iframe class="herb-game-frame" id="herb" src="/herb-game-embed.html?v=2" title="약초 뽑기 게임" allow="autoplay"></iframe>
        <button class="experience-primary herb-game-next-button" type="button" data-action="next-booth" ${exp.pullSucceeded ? "" : "hidden"}>다음 부스로 이동<span aria-hidden="true">→</span></button>
      </section>`;
  }

  function resetEmbeddedHerbGame() {
    const frame = content.querySelector("#herb");
    if (!frame) return false;

    const sendReset = () => {
      if (!frame.isConnected || !frame.contentWindow) return;
      frame.contentWindow.postMessage({ type: "herb-game", command: "reset" }, "*");
    };

    try {
      const frameUrl = new URL(frame.getAttribute("src"), document.baseURI).href;
      if (frame.contentWindow.location.href === frameUrl && frame.contentDocument?.readyState === "complete") {
        sendReset();
        return true;
      }
    } catch (error) {
      // 프레임이 아직 로드 중이면 아래 load 이벤트에서 초기화합니다.
    }

    frame.addEventListener("load", sendReset, { once: true });
    return true;
  }

  function handleHerbGameMessage(event) {
    const frame = content.querySelector("#herb");
    if (!frame || event.source !== frame.contentWindow) return;

    const message = event.data;
    if (!message || message.type !== "herb-game") return;
    if (!["start", "fail", "success", "clear-request"].includes(message.event)) return;
    if (!exp || exp.herbId !== "omija" || exp.page !== "omija-game") return;
    if (message.event === "clear-request") {
      app.quickCompleteCurrentExperience?.("keyboard");
      return;
    }

    const herbName = typeof message.herb === "string" ? message.herb.trim() : "";
    const herbId = OMIJA_GAME_HERB_IDS[herbName];
    if (!herbId) return;
    const taps = Number.isFinite(message.taps) ? Math.max(0, Math.trunc(message.taps)) : 0;
    exp.pullHerbId = herbId;
    exp.pullHerbName = herbName;
    exp.pullCount = taps;

    if (message.event === "start") {
      exp.pullAttempts += 1;
      exp.pullState = "pulling";
      exp.pullSucceeded = false;
      app.trackEvent("omija_grab", { herbId, herbName, attempt: exp.pullAttempts });
      return;
    }

    if (message.event === "fail") {
      exp.pullState = "fail";
      app.trackEvent("omija_fail", { herbId, herbName, taps, attempt: exp.pullAttempts });
      return;
    }

    if (exp.pullSucceeded) return;
    const secondsValue = Number(message.seconds);
    const seconds = Number.isFinite(secondsValue) ? Math.max(0, secondsValue) : null;
    exp.pullState = "result";
    exp.pullSucceeded = true;
    try { localStorage.setItem("omija_pulled", herbId); } catch (error) { /* 스탬프 저장은 계속 시도합니다. */ }
    app.completeBooth("omija");
    app.trackEvent("omija_success", { herbId, herbName, taps, seconds, attempt: exp.pullAttempts });
    content.querySelector(".herb-game-next-button")?.removeAttribute("hidden");
  }

  window.addEventListener("message", handleHerbGameMessage);

  function renderQuiz() {
    const herb = herbs.gugija;
    setExperienceTitle("구기자 · 약초 퀴즈");
    if (exp.page === "quiz-start") {
      content.innerHTML = `<section class="quiz-intro-card quiz-theme--goji" style="--herb-color:${GOJI_THEME.accent};--herb-pale:${GOJI_THEME.pale};--theme-page:${GOJI_THEME.page};--theme-button:${GOJI_THEME.accent}"><div class="quiz-intro-card__art"><img src="${herb.image}" alt="구기자 캐릭터"/><span class="quiz-glass" aria-hidden="true">◉</span></div><div><p class="experience-kicker">FIFTH STOP · 과학실 · 과학탐구부</p><h1 id="experienceTitle">다섯 친구 이야기를<br/><em>퀴즈로 되짚어요</em></h1><p>자기소개서에서 밑줄 친 내용을 친구별로 한 문제씩 만나요. 틀려도 괜찮아요. 정답과 설명을 함께 볼 수 있어요.</p><div class="test-meta"><span>5문제</span><span>밑줄 내용 확인</span><span>정답 해설 포함</span></div><button class="experience-primary" type="button" data-action="begin-quiz">퀴즈 시작하기<span>→</span></button></div></section>`;
      return;
    }
    if (exp.page === "quiz-result") {
      const score = exp.quizScore;
      content.innerHTML = `<section class="quiz-result-card quiz-theme--goji" style="--herb-color:${GOJI_THEME.accent};--herb-pale:${GOJI_THEME.pale};--theme-page:${GOJI_THEME.page};--theme-button:${GOJI_THEME.accent}"><div class="quiz-result-card__score"><img src="${herb.image}" alt="구기자 캐릭터"/><span>QUIZ SCORE</span><b>${score}<i> / 5</i></b></div><div class="quiz-result-card__copy"><p class="experience-kicker">SCIENCE CLUB · FINAL STOP</p><h1 id="experienceTitle">${score === 5 ? "완벽해!" : score >= 3 ? "제법 잘 기억했네!" : "약초 친구들을 다시 만나봐!"}<br/><em>다섯 문제 완료</em></h1><p>당귀, 황기, 지황, 오미자, 구기자의 이야기를 모두 살펴봤어요. 이제 동아리를 골라 금산약초고등학교 여정을 마무리해요.</p><div class="quiz-answer-summary">${exp.quizAnswers.map((answer, index) => `<span class="${answer.correct ? "is-correct" : "is-wrong"}">${String(index + 1).padStart(2, "0")} · ${answer.correct ? "정답" : "확인"}</span>`).join("")}</div><div class="finish-actions"><button class="experience-primary" type="button" data-action="choose-club-after-quiz">동아리 선택하기<span>→</span></button><button class="experience-secondary" type="button" data-action="shop-current-herb">매점에서 구기자 보기<span>↗</span></button></div></div></section>`;
      return;
    }
    const index = exp.quizIndex;
    const quiz = data.quiz[index];
    const answered = exp.page === "quiz-answer";
    const progress = (index + 1) / data.quiz.length * 100;
    content.innerHTML = `<section class="quiz-page quiz-theme--goji" style="--herb-color:${GOJI_THEME.accent};--herb-pale:${GOJI_THEME.pale};--theme-page:${GOJI_THEME.page};--theme-button:${GOJI_THEME.accent}"><div class="quiz-page__top"><div><p class="experience-kicker">GOJI · QUICK QUIZ</p><h1 id="experienceTitle">${quiz.herbId === "danggwi" ? "당귀" : herbs[quiz.herbId].name}에 관한 질문</h1></div><span>${index + 1}<i> / 5</i></span></div><div class="question-progress"><span style="width:${progress}%"></span></div><article class="quiz-question-card"><span class="quiz-herb-chip" style="--herb-color:${herbs[quiz.herbId].color}">${herbs[quiz.herbId].name} 질문</span><h2>${escapeHTML(quiz.question)}</h2><div class="quiz-choices">${quiz.choices.map((choice, choiceIndex) => {
        const right = answered && choiceIndex === quiz.answer;
        const wrong = answered && choiceIndex === exp.quizSelected && !right;
        return `<button type="button" data-action="answer-quiz" data-quiz-choice="${choiceIndex}" class="quiz-choice ${right ? "is-correct" : ""} ${wrong ? "is-wrong" : ""}" ${answered ? "disabled" : ""}><span>${String.fromCharCode(65 + choiceIndex)}</span><b>${escapeHTML(choice)}</b>${right ? "<i>정답</i>" : wrong ? "<i>다시 확인</i>" : ""}</button>`;
      }).join("")}</div>${answered ? `<div class="quiz-explanation"><b>${exp.quizSelected === quiz.answer ? "맞았어요!" : `정답은 '${escapeHTML(quiz.choices[quiz.answer])}'예요.`}</b><p>${escapeHTML(quiz.explain)}</p><button class="experience-primary" type="button" data-action="next-quiz">${index === data.quiz.length - 1 ? "결과 보기" : "다음 문제"}<span>→</span></button></div>` : `<p class="quiz-helper">자기소개서에서 봤던 밑줄 내용을 떠올려 보세요. 답을 누르면 바로 설명을 볼 수 있어요.</p>`}</article></section>`;
  }

  function goToClubSelect(fromFinalQuiz = false) {
    if (app.stamps.length < 5 && !fromFinalQuiz) {
      app.toast("스탬프 5개를 모두 모으면 동아리를 고를 수 있어요.");
      app.displayScreen("campus");
      return;
    }
    exp = exp || { startedAt: performance.now(), reads: new Set(), answers: [] };
    if (fromFinalQuiz) exp.quizCompleted = true;
    exp.page = "club-select";
    exp.chosenClub = null;
    app.currentExperience = exp;
    app.displayScreen("experience");
    app.trackEvent("club_select_open");
    render();
    window.ClubDatabase?.ready.then(() => {
      if (exp?.page === "club-select") render();
    });
  }

  async function openClubStatus() {
    exp = exp || { startedAt: performance.now(), reads: new Set(), answers: [] };
    exp.page = "club-status";
    exp.clubStatusCounts = app.loadClubCounts();
    exp.clubStatusMode = "loading";
    exp.clubStatusLoading = true;
    exp.clubStatusError = false;
    exp.clubStatusRequestId = (exp.clubStatusRequestId || 0) + 1;
    const requestId = exp.clubStatusRequestId;
    const statusExperience = exp;
    app.currentExperience = exp;
    app.displayScreen("experience");
    render();

    try {
      await window.ClubDatabase?.ready;
      if (exp !== statusExperience || exp.page !== "club-status" || exp.clubStatusRequestId !== requestId) return;

      const mode = window.ClubDatabase?.mode || "local";
      exp.clubStatusMode = mode;
      if (mode === "connected") {
        exp.clubStatusCounts = await window.ClubDatabase.loadCounts();
      } else {
        exp.clubStatusCounts = app.loadClubCounts();
        exp.clubStatusError = mode === "error";
      }
    } catch (error) {
      if (exp !== statusExperience || exp.page !== "club-status" || exp.clubStatusRequestId !== requestId) return;
      exp.clubStatusMode = "error";
      exp.clubStatusError = true;
      exp.clubStatusCounts = app.loadClubCounts();
    } finally {
      if (exp === statusExperience && exp.page === "club-status" && exp.clubStatusRequestId === requestId) {
        exp.clubStatusLoading = false;
        render();
      }
    }
  }

  function openStudentCard() {
    const savedStudent = app.getStudentCard?.();
    if (!savedStudent) {
      app.toast("발급된 학생증을 찾지 못했어요.");
      return;
    }
    const student = exp?.student?.number === savedStudent.number
      ? exp.student
      : { ...savedStudent, photoUrl: null };
    exp = exp || { startedAt: performance.now(), reads: new Set(), answers: [] };
    exp.herbId = student.clubId;
    exp.page = "student-card";
    exp.student = student;
    exp.chosenClub = student.clubId;
    app.currentExperience = exp;
    app.displayScreen("experience");
    app.trackEvent("student_id_reopened", { clubId: student.clubId });
  }

  function goToNextBooth() {
    if (!exp?.herbId) {
      app.displayScreen("campus");
      return;
    }
    const currentIndex = data.herbs.findIndex((item) => item.id === exp.herbId);
    const nextHerb = data.herbs[currentIndex + 1];
    if (nextHerb) {
      app.goToSchoolMap({ guideBoothId: nextHerb.id });
      return;
    }
    goToClubSelect(exp.herbId === "gugija" && exp.quizCompleted);
  }

  function renderClubSelect() {
    setExperienceTitle("동아리 선택");
    const myClub = localStorage.getItem("my_club");
    const databaseMode = window.ClubDatabase?.mode || "loading";
    const welcomeMessage = exp.quizCompleted
      ? `과학실 퀴즈를 ${exp.quizScore} / 5로 마쳤어요! 이제 마음에 드는 약초 친구의 동아리를 골라요.`
      : "지금까지 만난 다섯 친구 중 마음에 드는 동아리를 골라요.";
    const connectionMessage = databaseMode === "connected"
      ? "Supabase 공개 키가 설정돼 있어요. 가입 시 동아리만 익명으로 저장하고 학생증 이름과 사진은 저장하지 않아요."
      : databaseMode === "error"
        ? "공유 현황 연결에 문제가 있어요. 연결 설정을 확인한 뒤 가입을 완료해 주세요."
        : databaseMode === "local"
          ? "Supabase 연결 전 미리보기예요. 가입 기록은 현재 브라우저에만 저장돼요."
          : "공유 현황 연결을 확인하고 있어요.";
    content.innerHTML = `<section class="club-select-page"><div class="club-select-welcome"><img src="/public/assets/herbs/ginseng.png" alt="학생회장 인삼"/><div><p class="experience-kicker">ALL STAMPS COLLECTED · STUDENT COUNCIL</p><h1 id="experienceTitle">부스를 다 돌았구나!<br/><em>어떤 동아리에 들어갈래?</em></h1><p>${escapeHTML(welcomeMessage)}</p><small class="club-sync-note">${escapeHTML(connectionMessage)}</small></div></div><div class="club-card-grid">${data.herbs.map((herb) => `<button class="club-card ${myClub && myClub !== herb.id ? "is-disabled" : ""}" type="button" data-action="choose-club" data-club-id="${herb.id}" style="--herb-color:${herb.color};--herb-pale:${herb.pale}" ${myClub && myClub !== herb.id ? "disabled" : ""}><span class="club-card__photo"><img src="${herb.image}" alt="${herb.name}"/></span><span class="club-card__info"><b>${herb.club}</b><small>${herb.name}와 함께</small><em>${escapeHTML(herb.clubLine)}</em></span><span class="club-card__arrow">${myClub === herb.id ? "내 동아리" : "선택하기 →"}</span></button>`).join("")}</div><div class="club-select-footer"><span>모은 스탬프 <b>${Math.min(app.stamps.length, 5)} / 5</b></span><button type="button" data-action="open-club-status">동아리 현황 보기<span>→</span></button></div></section>`;
    content.querySelectorAll(".club-card").forEach((card) => {
      const image = clubBackdropImages[card.dataset.clubId];
      if (image) card.style.setProperty("--club-photo", `url("${image}")`);
    });
  }

  function renderClubConfirm() {
    const club = herbs[exp.chosenClub];
    if (!club) return renderClubSelect();
    setExperienceTitle(`${club.club} 가입 확인`);
    content.innerHTML = `<section class="club-confirm-page" style="--herb-color:${club.color};--herb-pale:${club.pale}"><div class="club-confirm-card"><div class="club-confirm-card__art"><img src="${club.image}" alt="${club.name} 캐릭터"/></div><div class="club-confirm-card__copy"><p class="experience-kicker">CLUB APPLICATION · ${club.name}</p><h1 id="experienceTitle">${club.club}에<br/><em>들어갈까?</em></h1><p>${escapeHTML(club.clubLine)}</p><div class="club-confirm-actions"><button class="experience-primary" type="button" data-action="confirm-club">들어갈래!<span>→</span></button><button class="experience-secondary" type="button" data-action="choose-another-club">다시 고를래</button></div><small>가입 동아리만 익명으로 집계하고, 학생증 이름과 사진은 저장하지 않아요.</small></div></div></section>`;
  }

  function renderStudentName() {
    const club = herbs[exp.chosenClub];
    setExperienceTitle("학생증 발급");
    content.innerHTML = `<section class="student-name-page" style="--herb-color:${club.color};--herb-pale:${club.pale}"><div class="student-name-card"><div class="student-name-card__art"><img src="${club.image}" alt="${club.name} 캐릭터"/></div><div class="student-name-card__copy"><p class="experience-kicker">WELCOME, NEW MEMBER</p><h1 id="experienceTitle">학생증에 들어갈<br/><em>이름을 적어줘</em></h1><p>${club.club} 신입생이 된 걸 환영해요. 학생증 정보는 이 브라우저에만 저장돼요.</p><form id="studentNameForm"><label for="studentNickname">학생증 이름 <small>최대 8자</small></label><input id="studentNickname" name="nickname" type="text" maxlength="8" autocomplete="nickname" placeholder="새내기"/><button class="experience-primary" type="submit">학생증 발급하기<span>→</span></button></form></div></div></section>`;
  }

  function renderIssuing() {
    const club = herbs[exp.chosenClub];
    setExperienceTitle("학생증 발급 중");
    content.innerHTML = `<section class="student-issuing-page" style="--herb-color:${club.color}"><div class="id-card-ghost"><span>GEUMSAN HERBAL HIGH SCHOOL</span><img src="${club.image}" alt=""/><b>${club.club}</b></div><div class="issuing-copy"><p class="experience-kicker">PLEASE WAIT A MOMENT</p><h1 id="experienceTitle">학생증 발급 중<span>...</span></h1><p>학교 도장을 찍고 있어요.</p><div class="issuing-progress"><i></i></div></div></section>`;
  }

  function renderStudentCard() {
    const student = exp.student;
    if (!student) return renderStudentName();
    const club = herbs[student.clubId];
    setExperienceTitle("금산약초고등학교 학생증");
    const photoSource = student.photoUrl || club.image;
    content.innerHTML = `<section class="student-card-page"><div class="student-card-intro"><p class="experience-kicker">YOUR FIRST DAY · 2026</p><h1 id="experienceTitle">약초고등학교<br/><em>학생증이 나왔어요!</em></h1><p>이 브라우저에서만 사용하는 기념 카드예요. 사진을 넣어 꾸미거나 이미지로 저장해 보세요.</p></div><div class="student-card-layout"><div class="student-id-card" id="studentIdCard" style="--herb-color:${club.color};--herb-pale:${club.pale}"><header class="student-id-card__header"><span class="school-emblem" aria-hidden="true">✦</span><div><small>GEUMSAN HERBAL HIGH SCHOOL</small><b>약초고등학교 학생증</b></div><span class="student-card-year">2026<br/>SPRING</span></header><div class="student-id-card__body"><div class="id-photo" id="idPhoto" aria-label="사진을 드래그하여 위치를 조정할 수 있어요"><img id="idPhotoImage" src="${photoSource}" alt="${student.photoUrl ? "내가 선택한 학생증 사진" : `${club.name} 캐릭터 사진`}" draggable="false" style="object-position:${student.posX}% ${student.posY}%;transform:scale(${student.zoom})"/><span class="id-photo__corner">PHOTO</span></div><div class="id-student-info"><span class="id-info-label">STUDENT NAME</span><b>${escapeHTML(student.nickname)}</b><dl><div><dt>동아리</dt><dd>${club.club}</dd></div><div><dt>학번</dt><dd>${student.number}</dd></div><div><dt>발급일</dt><dd>${escapeHTML(student.date)}</dd></div></dl></div></div><div class="student-id-card__stamps"><span>STAMP COLLECTION</span><div>${data.herbs.map((herb, index) => `<span class="mini-stamp" style="--herb-color:${herb.color}" aria-label="${herb.name} 스탬프 수집 완료"><i>${String(index + 1).padStart(2, "0")}</i></span>`).join("")}</div></div><footer class="student-id-card__footer"><span>MY CLUB · ${club.club}</span><img src="${club.image}" alt="${club.name}"/><b>${club.name}</b></footer></div><aside class="photo-tools"><h2>내 사진으로 꾸미기</h2><p>사진은 이 화면에서만 쓰이고 어디에도 올라가지 않아요.</p><label class="photo-upload-button"><input id="studentPhotoInput" type="file" accept="image/*"/>이미지 추가하기<span>＋</span></label><label class="photo-zoom-label" for="photoZoom">사진 확대 <output id="photoZoomValue">${student.zoom.toFixed(1)}×</output></label><input id="photoZoom" class="photo-zoom" type="range" min="1" max="3" step="0.05" value="${student.zoom}" ${student.photoUrl ? "" : "disabled"}/>${student.photoUrl ? `<button class="experience-text-button" type="button" data-action="reset-student-photo">캐릭터 얼굴로 되돌리기</button>` : ""}<small id="photoError" class="photo-error" aria-live="polite"></small></aside></div><div class="student-card-actions"><button class="experience-primary" type="button" data-action="save-student-card">학생증 저장<span>↓</span></button><button class="experience-secondary" type="button" data-action="open-club-status">동아리 현황 보기<span>→</span></button><button class="experience-secondary" type="button" data-action="shop-club">매점 가기<span>↗</span></button></div><p class="student-privacy-note">닉네임과 사진은 이 브라우저에 저장되지 않습니다. 학생증을 새로고침 뒤 다시 보려면 다시 발급해야 해요.</p></section>`;
    content.innerHTML = content.innerHTML.replaceAll("약초고등학교", "금산약초고등학교");
    const cardNote = content.querySelector(".student-card-intro p:not(.experience-kicker)");
    if (cardNote) cardNote.textContent = "학생증 정보는 이 브라우저에만 저장돼요. 지도에서 스탬프 수첩을 열어 다시 볼 수 있어요.";
    content.querySelectorAll(".mini-stamp").forEach((slot, index) => {
      const herb = data.herbs[index];
      if (!herb) return;
      const image = document.createElement("img");
      image.src = data.stampImages[herb.id].color;
      image.alt = "";
      slot.prepend(image);
      slot.setAttribute("role", "img");
      slot.setAttribute("aria-label", `${herb.name} 스탬프 · ${String(index + 1).padStart(2, "0")}`);
      slot.querySelector("i")?.setAttribute("aria-hidden", "true");
    });
    attachPhotoControls();
  }

  function attachPhotoControls() {
    const photo = document.querySelector("#idPhoto");
    const image = document.querySelector("#idPhotoImage");
    const zoom = document.querySelector("#photoZoom");
    if (!photo || !image || !exp.student) return;
    photo.addEventListener("pointerdown", (event) => {
      if (!exp.student.photoUrl) return;
      photoDrag = { x: event.clientX, y: event.clientY, startX: exp.student.posX, startY: exp.student.posY };
      photo.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    photo.addEventListener("pointermove", (event) => {
      if (!photoDrag || !exp.student) return;
      const rect = photo.getBoundingClientRect();
      exp.student.posX = Math.min(100, Math.max(0, photoDrag.startX - (event.clientX - photoDrag.x) / rect.width * 55));
      exp.student.posY = Math.min(100, Math.max(0, photoDrag.startY - (event.clientY - photoDrag.y) / rect.height * 55));
      image.style.objectPosition = `${exp.student.posX}% ${exp.student.posY}%`;
    });
    const endDrag = () => { photoDrag = null; };
    const finishDrag = () => {
      if (!photoDrag) return;
      endDrag();
      persistStudentCard();
    };
    photo.addEventListener("pointerup", finishDrag);
    photo.addEventListener("pointercancel", endDrag);
    zoom?.addEventListener("input", () => {
      if (!exp.student) return;
      exp.student.zoom = Number(zoom.value);
      image.style.transform = `scale(${exp.student.zoom})`;
      document.querySelector("#photoZoomValue").value = `${exp.student.zoom.toFixed(1)}×`;
      persistStudentCard();
    });
    document.querySelector("#studentPhotoInput")?.addEventListener("change", handlePhotoFile);
  }

  function handlePhotoFile(event) {
    const file = event.target.files?.[0];
    const error = document.querySelector("#photoError");
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) {
      if (error) error.textContent = file.size > 20 * 1024 * 1024 ? "20MB 이하의 사진 파일을 골라 주세요." : "사진 파일만 넣을 수 있어요.";
      event.target.value = "";
      return;
    }
    if (photoUrl) URL.revokeObjectURL(photoUrl);
    photoUrl = URL.createObjectURL(file);
    exp.student.photoUrl = photoUrl;
    exp.student.posX = 50;
    exp.student.posY = 50;
    exp.student.zoom = 1;
    persistStudentCard();
    app.trackEvent("student_photo_added");
    renderStudentCard();
  }

  function renderClubStatus() {
    const counts = exp.clubStatusCounts || app.loadClubCounts();
    const mode = exp.clubStatusMode || window.ClubDatabase?.mode || "loading";
    const isLoading = Boolean(exp.clubStatusLoading);
    const statusMessage = mode === "connected"
      ? "Supabase에 익명으로 저장된 가입 현황이에요. 학생증 이름과 사진은 데이터베이스에 저장하지 않아요."
      : mode === "error"
        ? "공유 현황을 불러오지 못했어요. SQL 설정과 익명 로그인을 확인해 주세요. 아래 숫자는 이 브라우저의 기록입니다."
        : mode === "local"
          ? "Supabase 연결 전 미리보기예요. 가입 수는 이 브라우저에 저장된 테스트 기록이며, 연결하면 방문자 전체 현황을 볼 수 있어요."
          : "Supabase 공유 현황을 불러오고 있어요.";
    const countLabel = mode === "connected" ? "SHARED SUPABASE COUNTS" : mode === "loading" ? "LOADING SHARED COUNTS" : "LOCAL PREVIEW COUNTS";
    const myClub = localStorage.getItem("my_club");
    const sorted = [...data.herbs].sort((a, b) => counts[b.id] - counts[a.id] || data.herbs.indexOf(a) - data.herbs.indexOf(b));
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    const max = Math.max(1, ...Object.values(counts));
    setExperienceTitle("금산약초고등학교 동아리 현황");
    content.innerHTML = `<section class="club-status-page"><div class="club-status-hero"><p class="experience-kicker">CLUB COMMUNITY · ${countLabel}</p><h1 id="experienceTitle">지금 금산약초고등학교<br/><em>동아리 현황</em></h1><p class="club-sync-note ${exp.clubStatusError ? "is-error" : ""}" role="status" aria-live="polite">${escapeHTML(statusMessage)}</p><span class="club-total-count">가입 인원 <b>${total}</b>명</span></div><div class="club-count-list">${sorted.map((herb, index) => `<article class="club-count-row ${myClub === herb.id ? "is-mine" : ""}" style="--herb-color:${herb.color};--bar-width:${total ? counts[herb.id] / max * 100 : 3}%"><span class="club-count-rank">${String(index + 1).padStart(2, "0")}</span><img src="${herb.image}" alt="${herb.name}"/><div class="club-count-copy"><div><b>${herb.club}</b>${myClub === herb.id ? "<i>내 동아리</i>" : ""}</div><div class="club-meter"><span></span></div><small>${escapeHTML(herb.clubLine)}</small></div><strong>${counts[herb.id] || 0}<small>명</small></strong></article>`).join("")}</div><div class="club-status-footer"><p>최종 인기 동아리 발표는 <b>${escapeHTML(data.releaseDate)}</b>!</p><span>다음에 다시 와서 확인해 주세요.</span><div><button class="experience-secondary" type="button" data-action="refresh-club-status" ${isLoading ? "disabled aria-busy=\"true\"" : ""}>${isLoading ? "불러오는 중…" : "현황 새로고침"}<span>↻</span></button><button class="experience-primary" type="button" data-action="shop-club">매점 가기<span>↗</span></button><button class="experience-secondary" type="button" data-action="back-to-map">학교 지도<span>→</span></button></div></div></section>`;
  }

  function renderAdmin() {
    const counts = app.loadClubCounts();
    const joins = app.safeRead("club_joins", []);
    const events = app.safeRead("herbal_events", []);
    const today = new Date().toISOString().slice(0, 10);
    const steps = [
      ["입장", (event) => event.event === "enter"],
      ["당귀 부스 완료", (event) => event.event === "stamp_earned" && event.herbId === "danggwi"],
      ["황기 부스 완료", (event) => event.event === "stamp_earned" && event.herbId === "hwanggi"],
      ["지황 부스 완료", (event) => event.event === "stamp_earned" && event.herbId === "jihwang"],
      ["오미자 부스 완료", (event) => event.event === "stamp_earned" && event.herbId === "omija"],
      ["구기자 부스 완료", (event) => event.event === "stamp_earned" && event.herbId === "gugija"],
      ["동아리 가입", (event) => event.event === "club_join"],
      ["학생증 저장", (event) => event.event === "student_id_saved"],
      ["상품 클릭", (event) => event.event === "product_click"],
    ].map(([label, test]) => ({ label, count: events.filter(test).length }));
    setExperienceTitle("팀용 테스트 현황");
    content.innerHTML = `<section class="admin-page"><div class="admin-page__heading"><div><p class="experience-kicker">TEAM VIEW · DEMO DATA ON THIS BROWSER</p><h1 id="experienceTitle">린 스타트업<br/><em>행동 지표</em></h1></div><span>admin=1</span></div><p class="admin-warning">이 화면의 숫자는 현재 브라우저의 테스트 기록만 보여줍니다. 서버 연결 전에는 다른 방문자 기록과 합쳐지지 않아요.</p><div class="admin-summary"><article><span>총 동아리 가입</span><b>${joins.length}</b></article><article><span>오늘 가입</span><b>${joins.filter((join) => join.at?.startsWith(today)).length}</b></article><article><span>저장된 이벤트</span><b>${events.length}</b></article></div><div class="admin-columns"><section class="admin-table-card"><h2>동아리별 가입</h2><table><thead><tr><th>동아리</th><th>부원 수</th></tr></thead><tbody>${data.herbs.map((herb) => `<tr><td><span class="admin-herb-dot" style="--herb-color:${herb.color}"></span>${herb.club}</td><td>${counts[herb.id]}</td></tr>`).join("")}</tbody></table></section><section class="admin-table-card"><h2>단계별 전환</h2><table><thead><tr><th>단계</th><th>인원</th><th>직전 단계 대비</th></tr></thead><tbody>${steps.map((step, index) => `<tr><td>${step.label}</td><td>${step.count}</td><td>${index === 0 ? "—" : `${steps[index - 1].count ? Math.round(step.count / steps[index - 1].count * 100) : 0}%`}</td></tr>`).join("")}</tbody></table></section></div><div class="admin-actions"><button class="experience-primary" type="button" data-action="export-csv">CSV로 내보내기<span>↓</span></button><button class="experience-secondary" type="button" data-action="clear-test-data">테스트 데이터 지우기</button><button class="experience-secondary" type="button" data-action="exit-admin">사이트로 돌아가기</button></div></section>`;
  }

  function renderClubAndStudent() {
    const pages = {
      "club-select": renderClubSelect,
      "club-confirm": renderClubConfirm,
      "student-name": renderStudentName,
      "student-issuing": renderIssuing,
      "student-card": renderStudentCard,
      "club-status": renderClubStatus,
      admin: renderAdmin,
    };
    pages[exp.page]?.();
  }

  async function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }

  function roundedRect(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawCover(context, image, x, y, width, height, zoom = 1, posX = 50, posY = 50) {
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom;
    const drawWidth = image.naturalWidth * scale;
    const drawHeight = image.naturalHeight * scale;
    const dx = x + (width - drawWidth) * posX / 100;
    const dy = y + (height - drawHeight) * posY / 100;
    context.save();
    context.beginPath();
    context.rect(x, y, width, height);
    context.clip();
    context.drawImage(image, dx, dy, drawWidth, drawHeight);
    context.restore();
  }

  async function downloadCanvas(canvas, filename) {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    const href = blob ? URL.createObjectURL(blob) : canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = href;
    link.download = filename;
    link.click();
    if (blob) window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  async function saveTestCard() {
    const herb = herbs[exp.resultId];
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const context = canvas.getContext("2d");
    context.fillStyle = herb.color;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "rgba(255,250,240,.94)";
    roundedRect(context, 52, 52, 976, 1246, 44);
    context.fill();
    context.fillStyle = herb.color;
    context.font = "700 30px 'Noto Sans KR', sans-serif";
    context.fillText("GEUMSAN HERBAL HIGH SCHOOL", 100, 124);
    context.font = "700 34px 'Noto Sans KR', sans-serif";
    context.fillText("나랑 닮은 금산 약초는?", 100, 203);
    context.font = "800 94px 'Noto Sans KR', sans-serif";
    context.fillText(herb.name, 100, 350);
    context.font = "700 34px 'Noto Sans KR', sans-serif";
    context.fillStyle = "#39463a";
    context.fillText("나와 닮은 성격", 100, 427);
    context.font = "500 29px 'Noto Sans KR', sans-serif";
    wrapCanvasText(context, herb.personality, 100, 478, 850, 48);
    try {
      const image = await loadImage(herb.image);
      drawCover(context, image, 238, 618, 604, 480, 1, 50, 50);
    } catch (error) {
      context.fillStyle = herb.pale;
      roundedRect(context, 238, 618, 604, 480, 35);
      context.fill();
    }
    context.fillStyle = "#526253";
    context.font = "700 28px 'Noto Sans KR', sans-serif";
    context.fillText("이렇게 즐겨요", 100, 1176);
    context.font = "500 27px 'Noto Sans KR', sans-serif";
    context.fillText(herb.tastes, 100, 1224);
    context.fillStyle = herb.color;
    context.font = "700 24px 'Noto Sans KR', sans-serif";
    context.fillText("#금산약초  #약초취향테스트", 100, 1275);
    await downloadCanvas(canvas, `금산약초-취향결과-${herb.name}.png`);
    app.trackEvent("result_card_saved", { herbId: herb.id });
    app.toast("결과 카드를 이미지로 저장했어요.");
  }

  function wrapCanvasText(context, text, x, y, maxWidth, lineHeight) {
    const words = String(text).split(" ");
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) {
        context.fillText(line, x, y);
        line = word;
        y += lineHeight;
      } else line = test;
    }
    if (line) context.fillText(line, x, y);
  }

  async function saveStudentCard() {
    const student = exp.student;
    const club = herbs[student.clubId];
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1512;
    const context = canvas.getContext("2d");
    context.fillStyle = "#F5F1E6";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#FFFDf7";
    roundedRect(context, 38, 38, 1004, 1436, 58);
    context.fill();
    context.strokeStyle = club.color;
    context.lineWidth = 20;
    roundedRect(context, 46, 46, 988, 1420, 52);
    context.stroke();
    context.fillStyle = club.color;
    roundedRect(context, 66, 66, 948, 232, 40);
    context.fill();
    context.fillStyle = "#FFFDF7";
    context.font = "700 25px 'Noto Sans KR', sans-serif";
    context.fillText("GEUMSAN HERBAL HIGH SCHOOL", 112, 132);
    context.font = "800 54px 'Noto Sans KR', sans-serif";
    context.fillText("금산약초고등학교 학생증", 112, 218);
    const photo = document.querySelector("#idPhotoImage");
    const image = photo?.complete && photo.naturalWidth ? photo : await loadImage(club.image);
    context.save();
    roundedRect(context, 100, 352, 410, 510, 28);
    context.clip();
    drawCover(context, image, 100, 352, 410, 510, student.zoom || 1, student.posX ?? 50, student.posY ?? 50);
    context.restore();
    context.fillStyle = club.color;
    context.font = "700 24px 'Noto Sans KR', sans-serif";
    context.fillText("STUDENT NAME", 566, 390);
    context.fillStyle = "#24382B";
    context.font = "800 58px 'Noto Sans KR', sans-serif";
    context.fillText(student.nickname, 566, 476);
    context.font = "500 33px 'Noto Sans KR', sans-serif";
    context.fillStyle = "#68756A";
    context.fillText(`동아리  ${club.club}`, 566, 570);
    context.fillText(`학번  ${student.number}`, 566, 640);
    context.fillText(`발급일  ${student.date}`, 566, 710);
    context.fillStyle = "#6C7B67";
    context.font = "700 25px 'Noto Sans KR', sans-serif";
    context.fillText("STAMP COLLECTION", 100, 978);
    const stampImages = await Promise.all(data.herbs.map((herb) => loadImage(data.stampImages[herb.id].color)));
    data.herbs.forEach((herb, index) => {
      const x = 100 + index * 177;
      context.drawImage(stampImages[index], x, 1022, 148, 148);
      context.save();
      context.beginPath();
      context.arc(x + 140, 1031, 22, 0, Math.PI * 2);
      context.fillStyle = "#fffdf7";
      context.fill();
      context.strokeStyle = herb.color;
      context.lineWidth = 4;
      context.stroke();
      context.fillStyle = herb.color;
      context.font = "800 18px 'Noto Sans KR', sans-serif";
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillText(String(index + 1).padStart(2, "0"), x + 140, 1031);
      context.restore();
    });
    context.fillStyle = club.color;
    context.font = "800 43px 'Noto Sans KR', sans-serif";
    context.fillText(`MY CLUB · ${club.club}`, 100, 1265);
    context.font = "700 26px 'Noto Sans KR', sans-serif";
    context.fillText("금산 약초의 다섯 친구와 함께", 100, 1330);
    context.fillStyle = club.color;
    context.font = "800 32px 'Noto Sans KR', sans-serif";
    context.fillText(club.name, 864, 1410);
    await downloadCanvas(canvas, `금산약초고등학교-학생증-${student.nickname}.png`);
    app.trackEvent("student_id_saved", { clubId: student.clubId });
    app.toast("학생증 이미지를 저장했어요.");
  }

  function exportCSV() {
    const counts = app.loadClubCounts();
    const events = app.safeRead("herbal_events", []);
    const rows = [["항목", "이름", "수치"]];
    data.herbs.forEach((herb) => rows.push(["동아리 가입", herb.club, counts[herb.id]]));
    const funnel = [
      ["입장", (event) => event.event === "enter"],
      ["당귀 완료", (event) => event.event === "stamp_earned" && event.herbId === "danggwi"],
      ["황기 완료", (event) => event.event === "stamp_earned" && event.herbId === "hwanggi"],
      ["지황 완료", (event) => event.event === "stamp_earned" && event.herbId === "jihwang"],
      ["오미자 완료", (event) => event.event === "stamp_earned" && event.herbId === "omija"],
      ["구기자 완료", (event) => event.event === "stamp_earned" && event.herbId === "gugija"],
      ["동아리 가입", (event) => event.event === "club_join"],
      ["학생증 저장", (event) => event.event === "student_id_saved"],
      ["상품 클릭", (event) => event.event === "product_click"],
    ];
    funnel.forEach(([label, test]) => rows.push(["방문 흐름", label, events.filter(test).length]));
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "금산약초고등학교-테스트현황.csv";
    link.click();
    URL.revokeObjectURL(url);
    app.trackEvent("admin_csv_export");
  }

  function clearTestData() {
    const keepClubMembership = window.ClubDatabase?.mode !== "local";
    const prompt = keepClubMembership
      ? "이 브라우저의 진행 기록을 지울까요? Supabase에 저장된 익명 동아리 가입은 유지돼요."
      : "이 브라우저에 저장된 스탬프·가입 정보·학생증·측정 기록을 지울까요?";
    if (!window.confirm(prompt)) return;
    const keysToClear = ["stamps", "intro_seen", "omija_pulled", "student_card", "herbal_events"];
    if (!keepClubMembership) keysToClear.push("club_joins", "my_club");
    keysToClear.forEach((key) => localStorage.removeItem(key));
    app.stamps = [];
    app.trackEvent("admin_test_data_cleared");
    renderAdmin();
    app.toast("테스트 기록을 지웠어요.");
  }

  function persistStudentCard() {
    const student = exp?.student;
    if (!student || !herbs[student.clubId]) return;
    app.safeWrite("student_card", {
      clubId: student.clubId,
      nickname: student.nickname,
      number: student.number,
      date: student.date,
      posX: student.posX,
      posY: student.posY,
      zoom: student.zoom,
    });
  }

  async function confirmClubJoin() {
    const clubId = exp?.chosenClub;
    if (!clubId) return;

    const button = content.querySelector('[data-action="confirm-club"]');
    if (button) {
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
    }

    try {
      const result = await app.saveClubJoin(clubId);
      if (!exp || exp.page !== "club-confirm" || exp.chosenClub !== clubId) return;
      exp.page = "student-name";
      render();
      app.toast(result?.mode === "connected"
        ? "가입 동아리를 공유 현황에 익명으로 기록했어요."
        : "Supabase 연결 전이라 가입 현황은 이 브라우저에만 저장돼요.");
    } catch {
      if (button?.isConnected) {
        button.disabled = false;
        button.removeAttribute("aria-busy");
      }
      app.toast("공유 현황에 저장하지 못했어요. Supabase 연결과 익명 로그인 설정을 확인해 주세요.");
    }
  }

  function beginStudentIssuing() {
    const input = document.querySelector("#studentNickname");
    exp.student = {
      clubId: exp.chosenClub,
      nickname: (input?.value.trim() || "새내기").slice(0, 8),
      number: `2026${String(Math.floor(1000 + Math.random() * 9000))}`,
      date: new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()),
      posX: 50,
      posY: 50,
      zoom: 1,
      photoUrl: null,
    };
    exp.page = "student-issuing";
    render();
    issuingTimer = window.setTimeout(() => {
      if (!exp || exp.page !== "student-issuing") return;
      exp.page = "student-card";
      persistStudentCard();
      app.trackEvent("student_id_issued", { clubId: exp.student.clubId });
      render();
    }, 1500);
  }

  function finishQuiz() {
    exp.quizCompleted = true;
    app.completeBooth("gugija");
    app.trackEvent("quiz_complete", { score: exp.quizScore, questions: data.quiz.length });
    goToClubSelect(true);
  }

  function leave() {
    window.HerbDialogue?.cancel(content.querySelector("[data-dialogue-text]"));
    if (exp?.herbId === "omija" && exp.page === "omija-game") {
      resetEmbeddedHerbGame();
      exp.pullState = "idle";
      exp.pullCount = 0;
    }
    if (exp?.page === "test-loading") {
      window.clearTimeout(loadingTimer);
      exp.page = "test-question";
    }
    if (exp?.page === "student-issuing") {
      window.clearTimeout(issuingTimer);
      exp.page = "student-name";
    }
  }

  function markQuizAnswer(choiceIndex) {
    const quiz = data.quiz[exp.quizIndex];
    exp.quizSelected = choiceIndex;
    const correct = choiceIndex === quiz.answer;
    if (correct) exp.quizScore += 1;
    exp.quizAnswers.push({ correct, herbId: quiz.herbId });
    exp.page = "quiz-answer";
    app.trackEvent("quiz_answer", { herbId: quiz.herbId, correct, question: exp.quizIndex + 1 });
    render();
  }

  function handleAction(action, event, target) {
    const herb = exp ? herbs[exp.herbId] : null;
    switch (action) {
      case "continue-intro":
        if (window.HerbDialogue?.finishIfTyping(content.querySelector(".character-speech"))) return true;
        if (exp.introIndex < dialogues[exp.herbId].length - 1) {
          exp.introIndex += 1;
          render();
        } else {
          const nextPage = { danggwi: "test-start", hwanggi: "bio-board", jihwang: "jihwang-ready", omija: "omija-game", gugija: "quiz-start" }[exp.herbId];
          exp.page = nextPage;
          if (exp.herbId === "omija") { exp.pullState = "idle"; exp.pullSucceeded = false; }
          render();
        }
        return true;
      case "start-test":
        exp.questionIndex = 0; exp.answers = []; exp.answerOrders = {}; exp.startedAt = performance.now(); exp.page = "test-question";
        app.trackEvent("test_start", { herbId: "danggwi" }); render(); return true;
      case "test-answer": {
        const index = exp.questionIndex;
        exp.answers[index] = target.dataset.answerHerb;
        exp.answers.length = index + 1;
        if (index < data.questions.length - 1) {
          exp.questionIndex += 1;
        } else {
          exp.page = "test-loading";
          render();
          loadingTimer = window.setTimeout(() => { if (exp?.page === "test-loading") finishTest(); }, 1500);
          return true;
        }
        render(); return true;
      }
      case "previous-question":
        if (exp.questionIndex > 0) { exp.questionIndex -= 1; exp.answers.length = exp.questionIndex; exp.page = "test-question"; render(); }
        return true;
      case "next-booth": goToNextBooth(); return true;
      case "save-test-card": saveTestCard().catch(() => app.toast("이미지를 만들지 못했어요. 다시 시도해 주세요.")); return true;
      case "restart-test": start("danggwi"); return true;
      case "open-bio": {
        const id = target.dataset.bioId;
        if (!herbs[id]) return true;
        exp.currentBio = id; exp.bioOpenedAt = performance.now(); exp.profileOpenCount = (exp.profileOpenCount || 0) + 1; exp.page = "bio-card";
        app.trackEvent("profile_open", { herbId: id, order: exp.profileOpenCount }); render(); return true;
      }
      case "close-bio": closeBioCard(); return true;
      case "mark-bio-read":
        if (exp.currentBio) {
          markBioRead(exp.currentBio);
          closeBioCard();
        }
        return true;
      case "finish-bio":
        if (exp.reads.size < 5) { app.toast("다섯 친구의 소개서를 모두 읽어 주세요."); return true; }
        app.completeBooth("hwanggi"); exp.page = "bio-finish"; app.trackEvent("profile_set_complete", { seconds: Math.round((performance.now() - exp.startedAt) / 1000) }); render(); return true;
      case "start-spot-game":
        if (window.HerbDialogue?.finishIfTyping(content.querySelector(".jihwang-ready__dialogue"))) return true;
        if (window.spotGame) window.spotGame.soundOn = app.soundOn;
        app.currentScreen = "game";
        if (window.startSpotGame) window.startSpotGame();
        return true;
      case "begin-quiz": exp.quizIndex = 0; exp.quizScore = 0; exp.quizAnswers = []; exp.page = "quiz-question"; app.trackEvent("quiz_start"); render(); return true;
      case "answer-quiz": if (exp.page === "quiz-question") markQuizAnswer(Number(target.dataset.quizChoice)); return true;
      case "next-quiz":
        if (exp.quizIndex >= data.quiz.length - 1) finishQuiz();
        else { exp.quizIndex += 1; exp.page = "quiz-question"; render(); }
        return true;
      case "choose-club-after-quiz": goToClubSelect(); return true;
      case "shop-result-herb": app.openShop(exp.resultId); return true;
      case "shop-current-herb": app.openShop(exp.herbId); return true;
      case "shop-pulled-herb": app.openShop(exp.pullHerbId); return true;
      case "shop-club": app.openShop(localStorage.getItem("my_club") || exp.chosenClub || exp.resultId || "danggwi"); return true;
      case "choose-club": {
        const id = target.dataset.clubId;
        if (!herbs[id]) return true;
        const existing = localStorage.getItem("my_club");
        if (existing && existing !== id) { app.toast("이미 가입한 동아리는 바꿀 수 없어요."); return true; }
        exp.chosenClub = id; exp.page = "club-confirm"; app.trackEvent("club_select", { clubId: id }); render(); return true;
      }
      case "confirm-club":
        if (!exp.chosenClub) return true;
        confirmClubJoin(); return true;
      case "choose-another-club": exp.page = "club-select"; render(); return true;
      case "open-club-status": openClubStatus(); return true;
      case "refresh-club-status": openClubStatus(); return true;
      case "reset-student-photo":
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = null; exp.student.photoUrl = null; exp.student.posX = 50; exp.student.posY = 50; exp.student.zoom = 1;
        persistStudentCard();
        app.trackEvent("student_photo_reset", { clubId: exp.student.clubId }); render(); return true;
      case "save-student-card": saveStudentCard().catch(() => app.toast("학생증 이미지를 만들지 못했어요. 다시 시도해 주세요.")); return true;
      case "export-csv": exportCSV(); return true;
      case "clear-test-data": clearTestData(); return true;
      case "exit-admin": app.displayScreen("entry"); return true;
      default: return false;
    }
  }

  document.addEventListener("submit", (event) => {
    if (event.target.id !== "studentNameForm") return;
    event.preventDefault();
    beginStudentIssuing();
  });

  const experience = {
    start,
    render,
    leave,
    resetOmijaGame: resetEmbeddedHerbGame,
    handleAction,
    goToClubSelect,
    goToNextBooth,
    openClubStatus,
    openStudentCard,
    renderAdmin,
  };
  window.HerbExperience = experience;
  app.startExperience = start;
  app.handleExperienceAction = handleAction;
  app.goToClubSelect = goToClubSelect;
  app.goToNextBooth = goToNextBooth;
  app.openClubStatus = openClubStatus;
  app.renderExperience = render;

  if (new URLSearchParams(window.location.search).get("admin") === "1") {
    exp = { page: "admin", startedAt: performance.now(), reads: new Set(), answers: [] };
    app.currentExperience = exp;
    app.displayScreen("experience");
    app.trackEvent("admin_view_open");
    render();
  }
})();
