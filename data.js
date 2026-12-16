window.HERB_DATA = {
  orderLock: true,
  introLines: [
    "어서 와, 금산약초고등학교에 온 걸 환영해! 나는 학생회장 인삼이야.",
    "우리 학교에는 약초 친구 다섯 명이 있어. 장소마다 찾아가 같이 놀면 스탬프를 찍어 줄 거야.",
    "스탬프 5개를 다 모으면 동아리에 들어가고 학생증을 받을 수 있어. 독서실부터 가 볼까?",
  ],
  dialogueCharacters: {
    danggwi: { name: "당귀", box: "rgba(162,143,203,.3)", tag: "#A28FCB", tagText: "#FFFAF0", text: "#2B1833" },
    hwanggi: { name: "황기", tag: "#F9EBAC", tagText: "#3A2C0C", text: "#35290D" },
    jihwang: { name: "지황", box: "rgba(203,194,199,.78)", tag: "#8A7F88", tagText: "#FFFAF0", text: "#39343A" },
    omija: { name: "오미자", tag: "#E2475B", tagText: "#FFFAF0", text: "#301316" },
    gugija: { name: "구기자", box: "rgba(254,90,16,.7)", tag: "#FE5A10", tagText: "#FFFAF0", text: "#371B10" },
    insam: { name: "학생회장 인삼", tag: "#2F4A3A", tagText: "#FFFAF0", text: "#FFFAF0" },
  },
  chatCharacters: {
    insam: {
      id: "insam", name: "인삼", color: "#2F4A3A", pale: "#EAF0DF", club: "학생회", place: "학생회실",
      appearance: "굵은 뿌리에서 잔뿌리가 갈라져 사람처럼 보이기도 해요",
      flavor: "쌉싸름하면서 은은한 단맛이 있어요",
      enjoy: "인삼차나 요리 재료로 즐길 수 있어요",
      facts: ["뿌리를 활용하는 약초예요", "금산의 대표 특산물 중 하나예요", "차나 음식 재료로 즐길 수 있어요"],
      tmi: "학생회장으로 학교 곳곳을 안내하고 있어요.",
    },
  },
  stampImages: {
    danggwi: { gray: "/public/assets/stamps/danggwi-gray.png", color: "/public/assets/stamps/danggwi-color.png" },
    hwanggi: { gray: "/public/assets/stamps/hwanggi-gray.png", color: "/public/assets/stamps/hwanggi-color.png" },
    jihwang: { gray: "/public/assets/stamps/jihwang-gray.png", color: "/public/assets/stamps/jihwang-color.png" },
    omija: { gray: "/public/assets/stamps/omija-gray.png", color: "/public/assets/stamps/omija-color.png" },
    gugija: { gray: "/public/assets/stamps/gugija-gray.png", color: "/public/assets/stamps/gugija-color.png" },
  },
  realHerbImages: {
    danggwi: "/public/assets/herbs/real/danggwi.png",
    hwanggi: "/public/assets/herbs/real/hwanggi.webp",
    jihwang: "/public/assets/herbs/real/jihwang.png",
    omija: "/public/assets/herbs/real/omija.png",
    gugija: "/public/assets/herbs/real/gugija.png",
  },
  herbs: [
    {
      id: "danggwi", name: "당귀", english: "DANGGWI", color: "#C98A5A", pale: "#F7E9DD", image: "/public/assets/herbs/angelica.png", club: "문예부", place: "독서실", role: "문예부", part: "뿌리", appearance: "길쭉하고 향이 나는 [[뿌리]], 잎은 쌈채소로도 먹어요", flavor: "진하고 개성 있는 향, 쌉싸름한 맛", enjoy: "당귀차, 당귀잎 쌈", tmi: "손이 차서 늘 담요를 두르고 다녀. 대신 마음은 따뜻해!", personality: "취향이 확고하고 개성이 있는, 사람들에게 확실히 기억되는 사람.", facts: ["향이 진하고 개성 강한 뿌리 약초", "잎은 쌈채소로도 먹어요", "금산에서 재배되는 약초예요"], tastes: "당귀잎 쌈, 당귀차", clubLine: "감성적이고 다정한 당귀와 책 읽고 글 쓰는 동아리", sampleProduct: "당귀차"
    },
    {
      id: "hwanggi", name: "황기", english: "HWANGGI", color: "#E0B44C", pale: "#FBF2D6", image: "/public/assets/herbs/astragalus.png", club: "댄스부", place: "강당", role: "댄스부", part: "뿌리", appearance: "속이 [[노랗고 곧은 뿌리]]", flavor: "구수하고 순한 맛", enjoy: "황기차, 삼계탕", tmi: "가방에 키링이 엄청 많아. 춤출 때마다 짤랑짤랑!", personality: "무던하고 한결같아서 곁에 있으면 든든한 사람.", facts: ["속이 노란 뿌리", "구수하고 순한 맛", "삼계탕 재료로도 익숙해요"], tastes: "황기차, 삼계탕", clubLine: "밝고 에너지 넘치는 황기와 춤추는 동아리", sampleProduct: "황기차"
    },
    {
      id: "jihwang", name: "지황", english: "JIHWANG", color: "#3B2F2F", pale: "#EEE8E6", image: "/public/assets/herbs/rehmannia.png", club: "음악감상부", place: "음악실", role: "음악감상부", part: "뿌리", appearance: "생뿌리는 노란빛, 찌고 말리기를 반복하면 [[까만 숙지황]]이 돼요", flavor: "반복할수록 깊어지는 단맛", enjoy: "숙지황차, 쌍화차", tmi: "이어폰은 늘 목에 걸고 다녀. 추천곡 물어보면 조용히 알려줄게.", personality: "반복하고 버티면서 깊어지는, 알수록 대단한 사람.", facts: ["생뿌리는 노란빛이에요", "찌고 말리기를 반복하면 까만 숙지황이 돼요", "그 과정에서 단맛이 깊어져요"], tastes: "숙지황차, 쌍화차", clubLine: "차분한 지황과 음악 듣는 동아리", sampleProduct: "숙지황차"
    },
    {
      id: "omija", name: "오미자", english: "OMIJA", color: "#E2475B", pale: "#FCE8EA", image: "/public/assets/herbs/schisandra.png", club: "육상부", place: "운동장", role: "육상부", part: "열매", appearance: "송이로 달리는 [[작은 빨간 열매]]", flavor: "단맛·신맛·쓴맛·짠맛·매운맛 다섯 가지 맛", enjoy: "오미자청 에이드, 오미자차", tmi: "볼에 붙은 반창고? 달리다 넘어진 거 아니거든!", personality: "볼 때마다 다른 매력을 보여주는 팔색조 같은 사람.", facts: ["송이로 달리는 빨간 열매", "한 알에 다섯 가지 맛이 있어요", "빛깔이 고와요"], tastes: "오미자청 에이드, 오미자차", clubLine: "톡 쏘는 열정파 오미자와 달리는 동아리", sampleProduct: "오미자청"
    },
    {
      id: "gugija", name: "구기자", english: "GUGIJA", color: "#F2784B", pale: "#FCEBE3", image: "/public/assets/herbs/goji.png", club: "과학탐구부", place: "과학실", role: "과학탐구부", part: "열매", appearance: "[[작고 길쭉한 빨간 열매]]", flavor: "은은하게 새콤달콤한 맛", enjoy: "구기자차, 요거트 토핑", tmi: "셔츠 단추는 맨 위까지 잠가야 마음이 편해.", personality: "작지만 어디든 잘 어울리고 주변을 챙기는 다정한 사람.", facts: ["작고 길쭉한 빨간 열매", "말려서 차로 우려 먹어요", "금산에서 재배되는 약초예요"], tastes: "구기자차, 요거트 토핑", clubLine: "꼼꼼한 관찰파 구기자와 실험하는 동아리", sampleProduct: "구기자차"
    },
  ],
  questions: [
    { text: "끌리는 향은?", options: [["한 번 맡으면 잊히지 않는 진하고 독특한 향", "danggwi"], ["갓 지은 밥처럼 구수하고 편안한 향", "hwanggi"], ["깊고 묵직한, 진하게 우린 차 같은 향", "jihwang"], ["새콤해서 침이 고이는 상큼한 향", "omija"], ["은은하게 달콤한 말린 과일 향", "gugija"]] },
    { text: "좋아하는 맛은?", options: [["쌉싸름한데 자꾸 생각나는 어른의 맛", "danggwi"], ["자극 없이 순하고 구수한 맛", "hwanggi"], ["진하고 깊은 단맛", "jihwang"], ["한 입에 여러 맛이 톡톡 터지는 맛", "omija"], ["작은 한 알에 담긴 새콤달콤한 맛", "gugija"]] },
    { text: "좋아하는 색은?", options: [["차분한 갈색", "danggwi"], ["따뜻한 노란색", "hwanggi"], ["깊은 검은색", "jihwang"], ["선명한 붉은색", "omija"], ["귀여운 주홍빛 빨강", "gugija"]] },
    { text: "좋아하는 식감은?", options: [["아삭하고 향긋한 잎채소", "danggwi"], ["오래 끓여 부드럽게 우러난 국물", "hwanggi"], ["쫀득하고 진한 식감", "jihwang"], ["입안에서 톡 터지는 식감", "omija"], ["말랑하고 쫄깃한 말린 과일", "gugija"]] },
    { text: "약초를 즐긴다면?", options: [["향 좋은 따뜻한 차 한 잔", "danggwi"], ["보리차처럼 물 대신 매일", "hwanggi"], ["진하게 오래 달여서", "jihwang"], ["얼음 가득 시원한 에이드로", "omija"], ["요거트나 시리얼 위에 톡톡", "gugija"]] },
    { text: "나랑 닮은 계절 느낌은?", options: [["향긋한 바람이 부는 봄", "danggwi"], ["따뜻하고 포근한 겨울", "hwanggi"], ["깊어지는 늦가을", "jihwang"], ["쨍하고 뜨거운 여름", "omija"], ["알록달록 열매가 익는 가을", "gugija"]] },
    { text: "마음에 드는 생김새는?", options: [["길쭉하고 향이 나는 뿌리", "danggwi"], ["속이 노랗고 곧은 뿌리", "hwanggi"], ["까맣게 윤기 나는 덩어리", "jihwang"], ["송이송이 달린 붉은 열매", "omija"], ["작고 길쭉한 빨간 열매", "gugija"]] },
    { text: "친구들이 말하는 나는?", options: [["취향이 확실해서 한 번 보면 기억나", "danggwi"], ["무던하고 같이 있으면 편해", "hwanggi"], ["알면 알수록 깊어", "jihwang"], ["볼 때마다 매력이 달라", "omija"], ["작은 것도 잘 챙기는 다정한 사람이야", "gugija"]] },
    { text: "내가 일하는 스타일은?", options: [["나만의 방식이 확실하다", "danggwi"], ["꾸준히, 한결같이 한다", "hwanggi"], ["될 때까지 반복해서 완성도를 높인다", "jihwang"], ["여러 가지를 동시에 해낸다", "omija"], ["어디에 붙여도 잘 맞춰서 해낸다", "gugija"]] },
    { text: "친구 선물을 고를 때 나는?", options: [["내 취향이 확실히 담긴 감성템", "danggwi"], ["실용적이고 오래 쓰는 것", "hwanggi"], ["오래 고민해서 고른 의미 있는 것", "jihwang"], ["받자마자 텐션 오르는 재밌는 것", "omija"], ["작아도 센스 있는 것 여러 개", "gugija"]] },
    { text: "주말을 보내는 방법은?", options: [["나만 아는 감성 장소 찾아가기", "danggwi"], ["집에서 푹 쉬며 충전하기", "hwanggi"], ["좋아하는 걸 하나 깊게 파기", "jihwang"], ["이것저것 다 해보는 꽉 찬 하루", "omija"], ["친구 약속에 두루 얼굴 비추기", "gugija"]] },
    { text: "팀플에서 내 역할은?", options: [["아이디어와 콘셉트 담당", "danggwi"], ["분위기 다독이며 끝까지 함께 가는 사람", "hwanggi"], ["마지막까지 붙잡고 완성도를 높이는 사람", "jihwang"], ["여러 역할을 동시에 해내는 사람", "omija"], ["빈 곳을 채워주는 서포터", "gugija"]] },
    { text: "단톡방에서 나는?", options: [["내 취향 짤이나 추천을 공유한다", "danggwi"], ["꼬박꼬박 읽고 답장한다", "hwanggi"], ["조용하다가 중요한 순간에 한마디 한다", "jihwang"], ["대화를 주도하며 텐션을 올린다", "omija"], ["생일이나 일정을 챙긴다", "gugija"]] },
    { text: "스트레스 받을 때 나는?", options: [["좋아하는 향을 맡으며 혼자만의 시간", "danggwi"], ["따뜻한 차 마시고 일찍 잔다", "hwanggi"], ["한 가지에 푹 몰두한다", "jihwang"], ["밖에 나가 몸을 움직인다", "omija"], ["친구 챙기며 수다 떤다", "gugija"]] },
    { text: "듣고 싶은 칭찬은?", options: [["너만의 분위기가 있어", "danggwi"], ["너 있어서 든든해", "hwanggi"], ["알수록 대단하다", "jihwang"], ["너랑 있으면 지루할 틈이 없어", "omija"], ["작은 것까지 챙겨줘서 고마워", "gugija"]] },
  ],
  quiz: [
    { herbId: "danggwi", question: "당귀 자기소개서에서 밑줄 친 부위는 무엇일까요?", choices: ["열매", "뿌리", "꽃"], answer: 1, explain: "당귀는 길쭉하고 향이 나는 뿌리 약초예요." },
    { herbId: "hwanggi", question: "황기의 밑줄 친 뿌리는 어떤 모습일까요?", choices: ["작고 길쭉한 빨간 열매", "송이로 달리는 빨간 열매", "속이 노랗고 곧은 뿌리"], answer: 2, explain: "황기는 속이 노랗고 곧은 뿌리를 가진 약초예요." },
    { herbId: "jihwang", question: "지황의 밑줄 친 이름은 무엇일까요?", choices: ["까만 숙지황", "오미자청", "당귀잎"], answer: 0, explain: "지황을 찌고 말리기를 반복하면 까만 숙지황이 돼요." },
    { herbId: "omija", question: "오미자의 밑줄 친 열매는 어떤 모습일까요?", choices: ["노랗고 곧은 뿌리", "작은 빨간 열매", "까만 덩어리"], answer: 1, explain: "오미자는 송이로 달리는 작은 빨간 열매예요." },
    { herbId: "gugija", question: "구기자의 밑줄 친 열매 모양은 무엇일까요?", choices: ["송이로 달리는 빨간 열매", "속이 노란 뿌리", "작고 길쭉한 빨간 열매"], answer: 2, explain: "구기자는 작고 길쭉한 빨간 열매예요." },
  ],
  products: [
    { category: "danggwi", name: "[예시] 당귀차", description: "당귀 향을 따뜻한 차로 즐기는 예시 상품", imageHerb: "danggwi" },
    { category: "danggwi", name: "[예시] 당귀잎 쌈채소", description: "향긋한 당귀잎을 식탁에서 만나는 예시 상품", imageHerb: "danggwi" },
    { category: "hwanggi", name: "[예시] 황기차", description: "구수한 황기 향을 담은 예시 상품", imageHerb: "hwanggi" },
    { category: "hwanggi", name: "[예시] 삼계탕용 황기", description: "요리에 활용하는 황기 예시 상품", imageHerb: "hwanggi" },
    { category: "jihwang", name: "[예시] 숙지황차", description: "숙지황을 차로 즐기는 예시 상품", imageHerb: "jihwang" },
    { category: "jihwang", name: "[예시] 쌍화차 재료", description: "지황을 넣어 만드는 차 재료 예시", imageHerb: "jihwang" },
    { category: "omija", name: "[예시] 오미자청", description: "새콤달콤한 음료로 즐기는 예시 상품", imageHerb: "omija" },
    { category: "omija", name: "[예시] 오미자차", description: "오미자 빛깔을 담은 차 예시 상품", imageHerb: "omija" },
    { category: "gugija", name: "[예시] 구기자차", description: "말린 구기자를 우려 마시는 예시 상품", imageHerb: "gugija" },
    { category: "gugija", name: "[예시] 구기자 토핑", description: "요거트와 함께 즐기는 예시 상품", imageHerb: "gugija" },
    { category: "etc", name: "[예시] 금산 깻잎", description: "금산에서 만나는 향긋한 잎채소 예시", imageHerb: null },
    { category: "etc", name: "[예시] 금산 약초 꾸러미", description: "지역 약초를 모은 예시 상품", imageHerb: null },
  ],
  categories: [
    { id: "danggwi", label: "당귀" }, { id: "hwanggi", label: "황기" }, { id: "jihwang", label: "지황" }, { id: "omija", label: "오미자" }, { id: "gugija", label: "구기자" }, { id: "etc", label: "기타" },
  ],
  releaseDate: "추후 공개 예정",
};
