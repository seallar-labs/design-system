/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Synthetic, document-local example only. Keep markup and strings inside this module.
const feedbackCopy = {
  "ko": {
    "mlTitle": "알림 미리보기",
    "mlTools": "표시 옵션",
    "mlAll": "전체",
    "mlSend": "송금",
    "mlReview": "결재",
    "mlFull": "자세히 보기",
    "mlCompact": "간단히 보기",
    "mlType": "알림 유형",
    "mlBoth": "송금과 결재",
    "mlPayment": "송금 상태 변경",
    "mlRequest": "새 결재 요청",
    "mlLoad": "로딩 보기",
    "mlReady": "결과 보기",
    "mlEmail": "예시 이메일",
    "mlTest": "확인",
    "mlInvalid": "올바른 이메일 주소를 입력해 주세요.",
    "mlValid": "형식이 맞아요. 실제 발송은 하지 않아요.",
    "mlNotify": "알림 표시",
    "mlText": "새 알림이 여기에 표시돼요.",
    "mlNote": "실제 발송 없이 움직임을 확인해 보세요."
  },
  "en": {
    "mlTitle": "Notification preview",
    "mlTools": "Display options",
    "mlAll": "All",
    "mlSend": "Transfers",
    "mlReview": "Reviews",
    "mlFull": "Show details",
    "mlCompact": "Compact view",
    "mlType": "Alert type",
    "mlBoth": "Transfers and reviews",
    "mlPayment": "Transfer status",
    "mlRequest": "New review request",
    "mlLoad": "Show loading",
    "mlReady": "Show result",
    "mlEmail": "Example email",
    "mlTest": "Check",
    "mlInvalid": "Enter a valid email address.",
    "mlValid": "Valid format. No email will be sent.",
    "mlNotify": "Show notification",
    "mlText": "New alerts appear here.",
    "mlNote": "Try these controls without sending any alerts."
  },
  "ja": {
    "mlTitle": "通知プレビュー",
    "mlTools": "表示設定",
    "mlAll": "すべて",
    "mlSend": "送金",
    "mlReview": "承認",
    "mlFull": "詳細表示",
    "mlCompact": "簡易表示",
    "mlType": "通知の種類",
    "mlBoth": "送金と承認",
    "mlPayment": "送金状況の変更",
    "mlRequest": "新しい承認依頼",
    "mlLoad": "読込中を表示",
    "mlReady": "結果を表示",
    "mlEmail": "メールアドレスの例",
    "mlTest": "確認",
    "mlInvalid": "正しいメールアドレスを入力してください。",
    "mlValid": "正しい形式です。送信はされません。",
    "mlNotify": "通知を表示",
    "mlText": "新しい通知がここに表示されます。",
    "mlNote": "通知を送信せずに動きを確認できます。"
  },
  "zh-CN": {
    "mlTitle": "通知预览",
    "mlTools": "显示选项",
    "mlAll": "全部",
    "mlSend": "转账",
    "mlReview": "审批",
    "mlFull": "显示详情",
    "mlCompact": "精简视图",
    "mlType": "通知类型",
    "mlBoth": "转账和审批",
    "mlPayment": "转账状态更新",
    "mlRequest": "新的审批请求",
    "mlLoad": "显示加载中",
    "mlReady": "显示结果",
    "mlEmail": "示例邮箱",
    "mlTest": "检查",
    "mlInvalid": "请输入有效的邮箱地址。",
    "mlValid": "格式正确，不会发送邮件。",
    "mlNotify": "显示通知",
    "mlText": "新通知将在此显示。",
    "mlNote": "可在不发送通知的情况下预览动效。"
  },
  "zh-TW": {
    "mlTitle": "通知預覽",
    "mlTools": "顯示選項",
    "mlAll": "全部",
    "mlSend": "轉帳",
    "mlReview": "簽核",
    "mlFull": "顯示詳細資料",
    "mlCompact": "精簡檢視",
    "mlType": "通知類型",
    "mlBoth": "轉帳與簽核",
    "mlPayment": "轉帳狀態變更",
    "mlRequest": "新的簽核要求",
    "mlLoad": "顯示載入中",
    "mlReady": "顯示結果",
    "mlEmail": "範例信箱",
    "mlTest": "檢查",
    "mlInvalid": "請輸入有效的電子郵件地址。",
    "mlValid": "格式正確，不會寄出郵件。",
    "mlNotify": "顯示通知",
    "mlText": "新通知會顯示在此。",
    "mlNote": "可在不傳送通知的情況下預覽動態效果。"
  }
};

export function mountFeedbackExample(workbench, lang) {
  const document = workbench.ownerDocument;
  if (document.getElementById("ml-tools")) throw Error("Only one feedback example per document");
  const t = Object.hasOwn(feedbackCopy, lang) ? feedbackCopy[lang] : feedbackCopy.en;
  const $ = (selector, scope = workbench) => scope.querySelector(selector);
  const tab = (action, label, pressed) =>
    '<button type="button" ' + action + ' aria-pressed="' + pressed + '">' + label + '</button>';
  function connect(selector, handler) {
    const choices = workbench.querySelectorAll(selector);
    for (const option of choices) option.onclick = () => {
      for (const other of choices) other.setAttribute("aria-pressed", String(other === option));
      handler(option);
    };
  }
  workbench.setAttribute("aria-labelledby", "ml-alerts");
  workbench.innerHTML = `
  <div class="ml-heading">
    <h2 id="ml-alerts">${t.mlTitle}</h2>
    <div class="ml-anchor">
      <button type="button" id="ml-tools" aria-label="${t.mlTools}" data-sds-effect="none" aria-expanded="false" aria-controls="ml-panel">
        <span data-sds-swap aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          <svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg>
        </span>
      </button>
      <div id="ml-panel" data-sds-menu inert role="group" aria-label="${t.mlTools}">
        ${tab('data-compact="false"',t.mlFull,true)}
        ${tab('data-compact="true"',t.mlCompact,false)}
      </div>
    </div>
  </div>
  <div class="ml-track">
    <div class="ml-tabs" data-sds-rail="3" role="group" aria-label="${t.mlType}">
      ${[t.mlAll,t.mlSend,t.mlReview].map((name,i) => tab('data-sds-effect="none" data-channel="'+i+'"',name,i===0)).join("")}
      <i data-sds-pill aria-hidden="true"></i>
    </div>
  </div>
  <div class="ml-row">
    <div data-sds-skeleton aria-busy="false" role="status" aria-atomic="true">
      <div data-sds-content><b aria-hidden="true">S</b><div><strong>${t.mlBoth}</strong><small>Seallar Labs</small></div></div>
      <div data-sds-placeholder aria-hidden="true"><i></i><span></span></div>
    </div>
    <button type="button" id="ml-load">${t.mlLoad}</button>
  </div>
  <label for="ml-email">${t.mlEmail}</label>
  <div class="ml-field">
    <input id="ml-email" type="email" value="sample" autocomplete="off" autocapitalize="off" spellcheck="false" required data-sds-transition="invalid" aria-describedby="ml-error">
    <button type="button" id="ml-test">${t.mlTest}</button>
  </div>
  <div class="ml-feedback">
    <p id="ml-error" aria-live="polite"></p>
    <p class="ml-note">${t.mlNote}</p>
    <span aria-hidden="true">${t.mlInvalid}</span>
    <span aria-hidden="true">${t.mlValid}</span>
  </div>
  <div class="ml-notice">
    <div data-sds-toast data-open="false" aria-hidden="true">${t.mlText}</div>
    <span class="ml-live" role="status"></span>
    <label class="ml-checkbox">
      <input type="checkbox" id="ml-check">
      <svg data-sds-check aria-hidden="true" viewBox="0 0 24 24">
        <path pathLength="1" d="m5.5 12.3 4.4 4.3L18.7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
      </svg>
      <span>${t.mlNotify}</span>
    </label>
  </div>`;
  const anchor = $(".ml-anchor", workbench);
  const tools = $("#ml-tools");
  const panel = $("#ml-panel");
  const skeleton = $("[data-sds-skeleton]", workbench);
  const email = $("#ml-email");
  const error = $("#ml-error");
  const check = $("#ml-check");
  const dismiss = (e) => { if (!anchor.contains(e.target)) disclose(false); };
  const listeners = new document.defaultView.AbortController();
  const options = { capture: true, signal: listeners.signal };
  function disclose(open, restore = false) {
    tools.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    if (restore) tools.focus({ preventScroll: true });
  }
  tools.onclick = () => disclose(panel.inert);
  document.addEventListener("focusin", dismiss, options);
  document.addEventListener("pointerdown", dismiss, options);
  document.addEventListener("keydown", (e) => {
    if (!panel.inert && e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      disclose(false, true);
    }
  }, { signal: listeners.signal });
  connect("[data-compact]", (option) => {
    $("small", skeleton).hidden = option.dataset.compact === "true";
    disclose(false, true);
  });
  connect("[data-channel]", (option) => {
    $("strong", skeleton).textContent = [t.mlBoth, t.mlPayment, t.mlRequest][Number(option.dataset.channel)];
  });
  $("#ml-load").onclick = (event) => {
    const loading = skeleton.getAttribute("aria-busy") !== "true";
    skeleton.setAttribute("aria-busy", String(loading));
    event.currentTarget.textContent = loading ? t.mlReady : t.mlLoad;
  };
  $("#ml-test").onclick = () => {
    const valid = email.validity.valid;
    email.setAttribute("aria-invalid", String(!valid));
    error.textContent = valid ? t.mlValid : t.mlInvalid;
  };
  email.oninput = () => {
    email.removeAttribute("aria-invalid");
    error.textContent = "";
  };
  check.onchange = () => {
    $("[data-sds-toast]", workbench).dataset.open = String(check.checked);
    $(".ml-live", workbench).textContent = check.checked ? t.mlText : "";
  };
  return () => {
    listeners.abort();
    workbench.replaceChildren();
    workbench.removeAttribute("aria-labelledby");
  };
}
