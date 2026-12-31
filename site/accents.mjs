/* global popSummary, celebrateSetup, clearSearch */
export function mountAccentDemo(root, lang) {
  const copy = {
    ko: ["숫자 팝인", "문서 조회수", "조회수 변경", "축하 꽃가루", "첫 설정 마치기", "검색어 지우기", "검색", "예시 복원"],
    en: ["Number pop", "Page views", "Update views", "Confetti burst", "Finish setup", "Clear search", "Search", "Restore example"],
    ja: ["数字のポップ", "閲覧数", "閲覧数を更新", "紙吹雪", "初期設定を完了", "検索語を消去", "検索", "例を復元"],
    "zh-CN": ["数字弹入", "浏览量", "更新浏览量", "彩纸绽放", "完成初始设置", "清空搜索", "搜索", "恢复示例"],
    "zh-TW": ["數字彈入", "瀏覽次數", "更新瀏覽次數", "彩紙綻放", "完成初始設定", "清空搜尋", "搜尋", "還原範例"],
  };
  const [digits, views, update, confetti, setup, clear, search, restore] = copy[lang] || copy.en;
  // Only static localized copy enters this template. No editable input is interpolated.
  root.innerHTML = `
    <section data-pattern="2">
      <h3>${digits}</h3>
      <div class="mx-stage">
        <div class="mx-views">
          <div role="status" aria-atomic="true">${views} <strong data-sds-number>248</strong></div>
          <button class="mx-action" type="button">${update}</button>
        </div>
      </div>
    </section>
    <section data-pattern="4">
      <h3>${confetti}</h3>
      <div class="mx-stage" data-sds-burst>
        <button class="mx-action" type="button">${setup}</button>
      </div>
    </section>
    <section data-pattern="11">
      <h3>${clear}</h3>
      <div class="mx-stage">
        <div class="mx-search" data-sds-focus-proxy data-sds-dissolve>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="7" /><path d="M16 16l5 5"/>
          </svg>
          <input type="search" aria-label="${search}" placeholder="${search}" autocomplete="off" spellcheck="false" />
          <button type="button" data-sds-effect="icon" aria-label="${clear}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg>
          </button>
        </div>
      </div>
    </section>`;
  const count = root.querySelector("[data-sds-number]");
  const canvas = root.querySelector("[data-sds-burst]");
  const input = root.querySelector("input");
  const [change, burst, erase] = root.querySelectorAll("button");
  const sync = () => {
    erase.setAttribute("aria-label", input.value ? clear : restore);
    erase.querySelector("path").setAttribute("d", input.value
      ? "M6 6l12 12M6 18 18 6"
      : "M4 4v6h6M4 10a8.25 8.25 0 1 1 1 6");
  };
  const reset = () => { input.value = "Studio"; sync(); };
  reset();
  change.onclick = () => popSummary(count, count.textContent === "248" ? 249 : 248);
  burst.onclick = () => celebrateSetup(canvas);
  input.oninput = sync;
  erase.onclick = () => input.value ? clearSearch(input) : reset();
  return () => {
    change.onclick = burst.onclick = erase.onclick = input.oninput = null;
    root.replaceChildren();
  };
}
