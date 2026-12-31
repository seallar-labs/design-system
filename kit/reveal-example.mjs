/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import { mountBloom, mountTilt } from "./reveal.mjs";

const cardMessages = {
  "ko": {
    "motionCardTilt": "카드 기울여 보기",
    "motionCardEdit": "카드 꾸미기",
    "motionCardWave": "물결 무늬 바꾸기",
    "motionCardLight": "밝은 카드",
    "motionCardStar": "즐겨찾기",
    "motionCardSample": "샘플 카드",
    "motionCardHint": "카드를 쓸어 보세요. +로 무늬와 색을 바꿀 수 있어요.",
    "motionCardStatic": "+를 눌러 샘플 카드를 꾸며 보세요.",
    "motionCardChanges": [
      [
        "기본 무늬로 돌아왔어요.",
        "물결 방향을 바꿨어요."
      ],
      [
        "카드를 어둡게 바꿨어요.",
        "카드를 밝게 바꿨어요."
      ],
      [
        "카드의 별을 지웠어요.",
        "카드에 별을 달았어요."
      ]
    ]
  },
  "en": {
    "motionCardTilt": "Tilt the sample card",
    "motionCardEdit": "Customize card",
    "motionCardWave": "Change wave pattern",
    "motionCardLight": "Light card",
    "motionCardStar": "Favorite",
    "motionCardSample": "Sample card",
    "motionCardHint": "Slide over the card to tilt it. Tap + to customize.",
    "motionCardStatic": "Tap + to customize the sample card.",
    "motionCardChanges": [
      [
        "Original pattern restored.",
        "Wave direction changed."
      ],
      [
        "Dark finish applied.",
        "Light finish applied."
      ],
      [
        "Star removed.",
        "Star added."
      ]
    ]
  },
  "ja": {
    "motionCardTilt": "カードを傾ける",
    "motionCardEdit": "カードをカスタマイズ",
    "motionCardWave": "波模様を変える",
    "motionCardLight": "明るいカード",
    "motionCardStar": "お気に入り",
    "motionCardSample": "サンプルカード",
    "motionCardHint": "カードをなぞると傾きます。＋で模様や色を変更できます。",
    "motionCardStatic": "＋でサンプルカードのデザインを変えられます。",
    "motionCardChanges": [
      [
        "元の模様に戻しました。",
        "波の向きを変えました。"
      ],
      [
        "暗い色にしました。",
        "明るい色にしました。"
      ],
      [
        "星を外しました。",
        "星をつけました。"
      ]
    ]
  },
  "zh-CN": {
    "motionCardTilt": "倾斜示例卡片",
    "motionCardEdit": "自定义卡片",
    "motionCardWave": "更换波纹",
    "motionCardLight": "浅色卡片",
    "motionCardStar": "收藏",
    "motionCardSample": "示例卡片",
    "motionCardHint": "在卡片上滑动可让它倾斜，轻点 + 可更换图案和颜色。",
    "motionCardStatic": "轻点 + 自定义示例卡片。",
    "motionCardChanges": [
      [
        "已恢复原来的图案。",
        "已更改波纹方向。"
      ],
      [
        "已切换到深色卡片。",
        "已切换到浅色卡片。"
      ],
      [
        "已移除星标。",
        "已添加星标。"
      ]
    ]
  },
  "zh-TW": {
    "motionCardTilt": "傾斜範例卡片",
    "motionCardEdit": "自訂卡片",
    "motionCardWave": "變更波紋",
    "motionCardLight": "淺色卡片",
    "motionCardStar": "喜愛項目",
    "motionCardSample": "範例卡片",
    "motionCardHint": "在卡片上滑動就能讓它傾斜，輕點 + 可變更圖案與顏色。",
    "motionCardStatic": "輕點 + 自訂範例卡片。",
    "motionCardChanges": [
      [
        "已還原原本的圖案。",
        "已變更波紋方向。"
      ],
      [
        "已換成深色卡片。",
        "已換成淺色卡片。"
      ],
      [
        "已移除星號。",
        "已加入星號。"
      ]
    ]
  }
};

// The card contains no account or transfer values. All choices live in this mount only.
export function mountMotionCard(container, lang, instanceId, { name = "OnSeallar", renderStamp } = {}) {
  if (!/^[a-zA-Z][\w-]*$/.test(instanceId)) throw new Error("Expected a unique card ID");
  const t = cardMessages[lang] ?? cardMessages.en;
  const uid = instanceId + "-tools";
  const symbol = (path) =>
    `<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
  const star = "M12 2.8l2.82 5.94 6.57.78-4.81 4.57 1.25 6.57L12 17.4l-5.83 3.26 1.25-6.57-4.81-4.57 6.57-.78Z";
  const tools = [
    ["wave", t.motionCardWave, "M2 7q5-5 10 0t10 0M2 12q5-5 10 0t10 0M2 17q5-5 10 0t10 0"],
    ["light", t.motionCardLight, "M12 1.8v2.4M12 19.8v2.4M1.8 12h2.4M19.8 12h2.4M4.8 4.8l1.7 1.7M17.5 17.5l1.7 1.7M4.8 19.2l1.7-1.7M17.5 6.5l1.7-1.7M12 6.7a5.3 5.3 0 1 0 0 10.6 5.3 5.3 0 1 0 0-10.6"],
    ["star", t.motionCardStar, star],
  ];
  // Engraved contours form two folds. No bitmap, brand-specific artwork or per-frame drawing.
  const curves = Array.from({ length: 40 }, (_, n) => {
    const t = n / 39;
    return `<path d="M${34 + n} 262 C ${145 + n * 3} ${152 - n * 3} ${244 - n * 3} ${280 - n * 3} ${284 - n} ${80 + n} S ${387 - n} ${-34 + 108 * t} 460 ${88 + n * 2}"/>`;
  }).join("");
  container.innerHTML = `<div class="ml-kinetic">
    <button type="button" data-sds-tilt data-sds-effect="none">
      <svg aria-hidden="true" class="ml-engraving" viewBox="0 0 400 248" preserveAspectRatio="xMidYMid slice" fill="none">
        <defs><linearGradient id="${uid}-foil" x1="0" y1="1" x2=".92" y2="0">
          <stop stop-color="currentColor" stop-opacity=".08"/>
          <stop offset=".35" stop-color="currentColor" stop-opacity=".92"/>
          <stop offset=".56" stop-color="currentColor" stop-opacity=".25"/>
          <stop offset=".84" stop-color="currentColor" stop-opacity=".96"/>
          <stop offset="1" stop-color="currentColor" stop-opacity=".15"/>
        </linearGradient></defs>
        <g stroke="url(#${uid}-foil)" stroke-width=".94">${curves}</g>
      </svg>
      <span class="ml-holder" data-sds-depth aria-hidden="true"><span class="ml-seal"></span><bdi></bdi></span>
      <span class="ml-star" data-sds-depth aria-hidden="true">${symbol(star)}</span>
      <span class="ml-chip" data-sds-depth aria-hidden="true">
        <svg width="44" height="34" viewBox="0 0 44 34" fill="none">
          <path d="M10 0v9l5 5v6l-5 5v9M34 0v9l-5 5v6l5 5v9M0 9h10m24 0h10M0 25h10m24 0h10M0 17h15m14 0h15M15 14h14M15 20h14" stroke="currentColor" stroke-width=".75"/>
        </svg>
      </span>
      <span class="ml-caption" data-sds-depth aria-hidden="true"></span>
    </button>
    <div data-sds-bloom>
      <button type="button" data-sds-plus data-sds-effect="none" aria-expanded="false" aria-controls="${uid}">${symbol("M12 4v16M4 12h16")}</button>
      <div data-sds-actions id="${uid}" role="group">
        ${tools.map(([key, , path]) => `<button type="button" data-tool="${key}" data-sds-effect="none" aria-pressed="false">${symbol(path)}</button>`).join("")}
      </div>
    </div>
  </div>
  <p class="ml-card-hint" role="status" aria-atomic="true"></p>`;
  const el = (selector) => container.querySelector(selector);
  const card = el("[data-sds-tilt]");
  const menu = el("[data-sds-bloom]");
  const hint = el(".ml-card-hint");
  const stamp = el(".ml-seal");
  if (renderStamp) renderStamp(stamp);
  else stamp.hidden = true;
  el(".ml-holder bdi").textContent = name;
  el(".ml-caption").textContent = t.motionCardSample;
  card.setAttribute("aria-label", name + " · " + t.motionCardTilt);
  el("[data-sds-plus]").setAttribute("aria-label", t.motionCardEdit);
  el("[data-sds-actions]").setAttribute("aria-label", t.motionCardEdit);
  const motion = container.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce)");
  function updateHint() {
    hint.textContent = motion.matches || container.closest('[data-sds-motion="off"]') ? t.motionCardStatic : t.motionCardHint;
  }
  updateHint();
  motion.addEventListener("change", updateHint);
  const preference = new container.ownerDocument.defaultView.MutationObserver(updateHint);
  preference.observe(container, { attributes: true, attributeFilter: ["data-sds-motion"] });
  tools.forEach(([key, label], index) => {
    const action = el("[data-tool=" + key + "]");
    action.setAttribute("aria-label", label);
    action.title = label;
    action.onclick = () => {
      const enabled = card.toggleAttribute("data-" + key);
      action.setAttribute("aria-pressed", String(enabled));
      hint.textContent = t.motionCardChanges[index][Number(enabled)];
    };
  });
  const releaseTilt = mountTilt(card);
  const releaseBloom = mountBloom(menu);
  return () => {
    preference.disconnect();
    motion.removeEventListener("change", updateHint);
    releaseBloom();
    releaseTilt();
    container.replaceChildren();
  };
}
