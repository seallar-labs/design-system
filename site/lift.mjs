// Illustrations use fictional people and places. No remote images or member data.
export function mountLiftDemo(root, lang) {
  const copy = {
    ko: ["구성원", "카드 묶음", "자세히 보기", "카드 펼치기", "더 알아보기", "팀에서 공유할 수 있는 표지 세 장이에요."],
    en: ["Members", "Card stack", "Details", "Spread the cards", "Learn more", "These three cover designs can be shared with your team."],
    ja: ["メンバー", "カードの束", "詳細", "カードを広げる", "もっと見る", "チームで共有できる3つのカバーデザインです。"],
    "zh-CN": ["成员", "卡片堆叠", "详情", "展开卡片", "了解更多", "这三款封面设计可与团队共享。"],
    "zh-TW": ["成員", "卡片堆疊", "詳細資訊", "展開卡片", "瞭解更多", "這三款封面設計可與團隊分享。"],
  };
  const [team, stack, detail, spread, more, hint] = copy[lang] ?? copy.en;
  const portrait = (name, sky, skin, shirt, hair, extras = "") =>
    `<button type="button" data-sds-effect="none" aria-label="${name}" aria-pressed="false"><span aria-hidden="true">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path fill="${sky}" d="M0 0h48v48H0z"/>
        <path fill="${shirt}" d="M4 50q1-14 20-14t20 14"/>
        <path fill="${skin}" d="M20 32h8v8q-4 4-8 0z"/>
        <ellipse fill="${skin}" cx="24" cy="23" rx="12" ry="14"/>
        <path fill="#232337" d="${hair}"/>
        <circle cx="20" cy="23" r="1.2" fill="#221c31"/><circle cx="29" cy="23" r="1.2" fill="#221c31"/>
        <path d="M22 29q3 3 6-1" fill="none" stroke="#512c36" stroke-linecap="round" stroke-width="1.5"/>
        ${extras}
      </svg>
    </span></button>`;
  const people = [
    portrait("Mina","#b2e1f5","#ffc699","#2648b3","M8 38Q4 5 24 5q18 0 16 34l-8-3q4-14-6-22-3 5-13 7l4 16Z"),
    portrait("Leo","#f9ce9f","#b47752","#203d42","M12 25Q4 16 11 11q0-7 8-6 5-6 11 0 9-2 9 6 6 4-3 13l-4-9q-7 4-16 1Z",
      '<path d="M16 23a4 4 0 1 0 8 0 4 4 0 1 0-8 0m8 0h1a4 4 0 1 0 8 0 4 4 0 1 0-8 0" fill="none" stroke="#25263c"/>'),
    portrait("Aya","#d4c9f6","#ffbf8e","#904632","M11 32Q2 10 19 7q2-8 11-6 6 1 5 8 10 8 1 22l-2-12-20-2Z"),
    portrait("Jin","#a8dccb","#e9a474","#58397b","M12 23q-9-1-3-12L7 8q13 0 17-5 18 1 12 20l-3-9q-11 6-19 3Z"),
  ];
  const cover = (color, drawing) => `<span aria-hidden="true"><svg viewBox="0 0 96 96"><path fill="${color}" d="M0 0h96v96H0z"/>${drawing}</svg></span>`;
  const covers = [
    cover("#fbceaa", '<circle fill="#f66f45" cx="31" cy="39" r="18"/><path fill="#d96956" d="M0 70Q25 47 64 58T96 60V96H0Z"/><path fill="#782e54" d="M0 68Q63 86 96 41V96H0Z"/>'),
    cover("#1c3150", '<path d="M50 0Q27 46 96 53M65 0Q50 31 96 31M32 0Q7 64 96 73M17 0Q-25 82 96 92" fill="none" stroke-width="8" stroke="#5fc1b2"/><circle cx="72" cy="23" r="11" fill="#ffcf90"/>'),
    cover("#3e67e9", '<circle cx="62" cy="28" r="18" fill="#fff2c2"/><path fill="#88afff" d="M0 46Q19 25 52 46T96 31V96H0Z"/><path fill="#15295b" d="M0 25Q15 65 96 58V96H0Z"/><path fill="#cfdeff" d="M0 60Q55 85 96 48V96H0Z"/>'),
  ];
  root.innerHTML = `
    <section data-pattern="8"><h3>${team}</h3><div class="mx-stage">
      <div data-sds-avatars role="group" aria-label="${team}">${people.join("")}</div>
    </div></section>
    <section data-pattern="9"><h3>${stack}</h3><div class="mx-stage">
      <button type="button" data-sds-stack data-sds-effect="none" aria-pressed="false" aria-label="${spread}">${covers.join("")}</button>
    </div></section>
    <section data-pattern="19"><h3>${detail}</h3><div class="mx-stage">
      <button type="button" data-sds-learn data-sds-effect="none" aria-controls="mx-learn-note" aria-expanded="false">
        ${more}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div><p id="mx-learn-note" hidden>${hint}</p></section>`;
  const members = root.querySelectorAll("[data-sds-avatars] > button");
  const cards = root.querySelector("button[data-sds-stack]");
  const disclosure = root.querySelector("button[data-sds-learn]");
  const note = root.querySelector("#mx-learn-note");
  for (const member of members) member.onclick = () => {
    const select = member.getAttribute("aria-pressed") !== "true";
    for (const sibling of members) sibling.setAttribute("aria-pressed", String(sibling === member && select));
  };
  cards.onclick = () => cards.setAttribute("aria-pressed", String(cards.getAttribute("aria-pressed") !== "true"));
  disclosure.onclick = () => {
    note.hidden = !note.hidden;
    disclosure.setAttribute("aria-expanded", String(!note.hidden));
  };
  return () => {
    for (const button of [...members, cards, disclosure]) button.onclick = null;
  };
}
