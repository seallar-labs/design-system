/* global mountAccentDemo, mountLiftDemo */
const collectionLabels = {
  ko: ["선택형 모션", "샘플을 눌러서 비교해 보세요. 위에서 선택한 브랜드와 동작 설정을 따릅니다.", "두 줄 등장", "텍스트 쉬머", "테두리 쉬머", "즐겨찾기", "팀 공간에 오신 걸 환영해요", "자주 쓰는 도구를 모아 보세요.", "샘플 보고서", "샘플 조회 중", "불러오기", "결과 보기", "일시 정지", "계속", "송금액에는 쓰지 않아요.", "첫 설정을 마쳤을 때만 사용해요.", "구성원을 한 명씩 선택해 보세요.", "눌러서 카드 세 장을 펼쳐 보세요.", "지우는 즉시 검색어가 비워져요.", "안내 문구에만 사용해요.", "조회 중에만 움직여요.", "빈 영역에만 사용해요.", "다시 누르면 해제돼요.", "버튼을 눌러 설명을 확인하세요."],
  en: ["Optional motion", "Try each example with the brand and motion settings above.", "Two-line reveal", "Text shimmer", "Edge shimmer", "Favorite", "Welcome to your team", "Keep your tools together.", "Sample report", "Loading sample", "Load", "Show result", "Pause", "Resume", "Never use for payment amounts.", "For first-time setup only.", "Select one member at a time.", "Press to fan out three cards.", "The query clears immediately.", "For introductory text only.", "Only while loading.", "For an empty loading area only.", "Press again to remove.", "Press to read the details."],
  ja: ["選べるモーション", "上で選んだブランドと動きの設定で試せます。", "2行の表示", "文字の光", "縁の光", "お気に入り", "チームへようこそ", "ツールをまとめましょう。", "サンプルレポート", "サンプルを読込中", "読み込む", "結果を表示", "一時停止", "再開", "送金額には使いません。", "初期設定の完了時のみ使います。", "メンバーを1人ずつ選べます。", "押して3枚のカードを広げます。", "検索語はすぐに消えます。", "案内文だけに使います。", "読み込み中のみ動きます。", "空の領域だけに使います。", "もう一度押すと解除できます。", "押して詳細を読みます。"],
  "zh-CN": ["可选动效", "使用上方选择的品牌和动效设置试用各个示例。", "双行浮现", "文字流光", "边缘流光", "收藏", "欢迎加入团队", "集中管理常用工具。", "示例报告", "正在加载示例", "加载", "查看结果", "暂停", "继续", "请勿用于转账金额。", "仅用于首次设置完成。", "逐一选择成员。", "按下展开三张卡片。", "立即清空搜索词。", "仅用于引导文案。", "仅在加载时显示动效。", "仅用于空白区域。", "再次按下取消收藏。", "按下查看详情。"],
  "zh-TW": ["可選動態效果", "使用上方選取的品牌和動態設定試用各個範例。", "雙行浮現", "文字流光", "邊緣流光", "收藏", "歡迎加入團隊", "集中管理常用工具。", "範例報告", "正在載入範例", "載入", "查看結果", "暫停", "繼續", "請勿用於轉帳金額。", "僅用於首次設定完成。", "逐一選取成員。", "按下展開三張卡片。", "立即清空搜尋詞。", "僅用於引導文字。", "僅在載入時顯示動效。", "僅用於空白區域。", "再次按下取消收藏。", "按下查看詳細資訊。"],
};

export function mountCollection(host, jump, lang, replay) {
  const words = collectionLabels[lang] || collectionLabels.en;
  const [title, hint, lines, text, edge, star, hello, tip, report, busy, load, finish, pause, resume] = words;
  const patterns = { 2: "popSummary()", 4: "celebrateSetup()", 8: "data-sds-avatars", 9: "data-sds-stack",
    11: "clearSearch()", 13: "data-sds-lines", 14: "data-sds-shimmer=text", 15: "data-sds-shimmer=surface",
    18: "data-sds-pop", 19: "data-sds-learn" };
  const loading = (id, name, variant) => `<section data-pattern="${id}">
    <h3>${name}</h3>
    <div class="mx-stage">
      <div role="status" class="mx-status"><div data-sds-shimmer="${variant}" aria-busy="false"><span>${report}</span></div></div>
      <div class="mx-row"><button class="mx-action" data-load type="button">${load}</button>
      <button class="mx-action" data-pause hidden type="button">${pause}</button></div>
    </div>
  </section>`;
  jump.textContent = title + " · " + Object.keys(patterns).length;
  host.innerHTML = `<h2 tabindex="-1">${title}</h2><p>${hint}</p>
  <div id="mx-grid">
    <section data-pattern="13"><h3>${lines}</h3><div class="mx-stage">
      <div class="mx-lines"><strong>${hello}</strong><span>${tip}</span></div>
      <button class="mx-action" data-replay type="button">${replay}</button>
    </div></section>
    ${loading(14, text, "text")}${loading(15, edge, "surface")}
    <section data-pattern="18"><h3>${star}</h3>
      <div class="mx-stage"><button data-sds-pop data-sds-effect="icon" aria-label="${star}" type="button" aria-pressed="false">
        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true">
          <path d="m12 2.8 3 6.1 6.7 1-4.85 4.7L18 21l-6-3.2L6 21l1.15-6.4-4.85-4.7 6.7-1Z"/>
        </svg>
      </button></div>
    </section>
  </div>`;
  const grid = host.querySelector("#mx-grid");
  const demoRoot = () => host.ownerDocument.createElement("div");
  const accents = demoRoot(), lift = demoRoot();
  const freeAccents = mountAccentDemo(accents, lang);
  const freeLift = mountLiftDemo(lift, lang);
  grid.append(...accents.children, ...lift.children);
  for (const [index, key] of Object.keys(patterns).entries()) {
    const card = grid.querySelector('[data-pattern="' + key + '"]');
    const note = host.ownerDocument.createElement("p"), api = host.ownerDocument.createElement("code");
    api.textContent = patterns[key];
    note.className = "mx-rule";
    note.textContent = words[index + 14];
    card.append(note, api);
    grid.append(card);
  }
  jump.onclick = () => {
    const heading = host.querySelector("h2");
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: "start", behavior: "instant" });
  };
  // Only example controls dispatch state here. The kit reads the host's real busy flag.
  const activate = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.matches("[data-sds-pop]")) {
      button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    }
    if (button.matches("[data-replay]")) {
      const pair = grid.querySelector(".mx-lines");
      pair.removeAttribute("data-sds-lines");
      void pair.offsetWidth;
      pair.setAttribute("data-sds-lines", "");
    }
    if (!button.matches("[data-load],[data-pause]")) return;
    const box = button.closest(".mx-stage");
    const sample = box.querySelector("[data-sds-shimmer]");
    const halt = box.querySelector("[data-pause]");
    const paused = button === halt && sample.dataset.sdsPaused !== "true";
    sample.dataset.sdsPaused = String(paused);
    halt.textContent = paused ? resume : pause;
    if (button === halt) return;
    const start = sample.getAttribute("aria-busy") !== "true";
    sample.setAttribute("aria-busy", String(start));
    sample.firstElementChild.textContent = start ? busy : report;
    button.textContent = start ? finish : load;
    halt.hidden = !start;
  };
  grid.addEventListener("click", activate);
  return () => {
    jump.onclick = null;
    grid.removeEventListener("click", activate);
    freeAccents();
    freeLift();
    host.replaceChildren();
  };
}
