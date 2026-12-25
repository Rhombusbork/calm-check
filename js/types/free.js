// 반응 테스트: 글로 바로 대답. 문항이 보인 순간부터 첫 입력까지, 보낼 때까지 걸린 시간(초)을 잰다.
// Enter = 보내기, Shift+Enter = 줄바꿈. 한글 조합 중 Enter는 무시(조합 확정용이라서).
import { registerType } from "./registry.js";

function render(box, test, item, prev, onAnswer) {
  const shownAt = performance.now();
  let firstAt = null;
  box.innerHTML = "";

  const prompt = document.createElement("p");
  prompt.className = "prompt";
  prompt.textContent = test.prompt;

  const ta = document.createElement("textarea");
  ta.rows = 3;
  ta.setAttribute("aria-label", "대답");

  const send = document.createElement("button");
  send.type = "button";
  send.className = "btn primary";
  send.textContent = "보내기";
  send.disabled = true;

  const mark = () => { if (firstAt === null) firstAt = performance.now(); };
  ta.addEventListener("compositionstart", mark);
  ta.addEventListener("input", () => { mark(); send.disabled = !ta.value.trim(); });

  const submit = () => {
    const text = ta.value.trim();
    if (!text) return;
    const now = performance.now();
    const sec = (t) => Math.round((t - shownAt) / 100) / 10;
    onAnswer({ text, first: sec(firstAt ?? now), total: sec(now) });
  };
  ta.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); submit(); }
  });
  send.onclick = submit;

  const row = document.createElement("div");
  row.className = "row";
  row.style.marginTop = ".6rem";
  row.append(send);
  box.append(prompt, ta, row);
  ta.focus();
  return () => {};
}

registerType("free", { render, canGoBack: false });
