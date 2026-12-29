// The controller only affects the local sample. No operation advances on a timer.
export function mountKit(root) {
  const prefix = root.querySelector(".sds-card") ? ".sds-" : ".ods-";
  const dialog = root.querySelector(prefix + "dialog");
  const status = root.querySelector(prefix + "card " + prefix + "status");
  if (!dialog || !status) {
    throw new TypeError("mountKit expects an SDS card and its detail dialog");
  }
  const result = dialog.querySelector(prefix + "copy-result");
  const copy = dialog.querySelector("[data-copy-address]");
  let session = 0;
  function pick(group, button) {
    root
      .querySelectorAll(group)
      .forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
  }
  function setSize(button) {
    root.style.setProperty("--mark-size", button.dataset.size + "px");
    pick("[data-size]", button);
  }
  function setRole(button) {
    pick("[data-pick]", button);
    const mark = button.querySelector("svg");
    mark.replaceWith(mark.cloneNode(true));
    status.dataset.tone = button.dataset.pick;
    status.replaceChildren(mark.cloneNode(true), button.getAttribute("aria-label"));
  }
  function setLoading(button, on) {
    const example = root.querySelector("[data-busy]");
    button.setAttribute("aria-checked", String(on));
    example.disabled = on;
    example.setAttribute("aria-busy", String(on));
    example.textContent = on ? example.dataset.wait : example.dataset.ready;
  }
  async function copyAddress() {
    const id = ++session;
    const address = dialog.querySelector(prefix + "address code").textContent;
    try {
      await navigator.clipboard.writeText(address);
      if (id === session && dialog.open) {
        result.textContent = result.dataset.done;
        copy.dataset.copied = "true";
      }
    } catch {
      if (id === session && dialog.open) {
        result.textContent = result.dataset.failed;
        delete copy.dataset.copied;
      }
    }
  }
  function handle(event) {
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    if (button.hasAttribute("data-preview")) {
      ++session;
      delete copy.dataset.copied;
      result.textContent = "";
      dialog.querySelector(prefix + "status").replaceWith(status.cloneNode(true));
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    if (button.hasAttribute("data-dismiss")) dialog.close();
    if (button === copy) void copyAddress();
    if (button.dataset.size) setSize(button);
    if (button.dataset.pick) setRole(button);
    if (button.hasAttribute("data-loading"))
      setLoading(button, button.getAttribute("aria-checked") !== "true");
    if (button.hasAttribute("data-reset")) {
      setSize(root.querySelector('[data-size="20"]'));
      setRole(root.querySelector('[data-pick="pending"]'));
      setLoading(root.querySelector("[data-loading]"), false);
    }
  }
  root.addEventListener("click", handle);
  return () => {
    ++session;
    root.removeEventListener("click", handle);
    if (dialog.open) dialog.close();
  };
}
