// 점수 매기기: 1~5 버튼 하나를 누르면 바로 다음 문항. 감정 글자(선택)는 먼저 골라 둔다.
// 키보드: 숫자 1~5 = 점수, W(ㅉ)·E(ㄷ)·G(ㅎ) = 감정 글자 (한글 자판에서 그 글자가 있는 자리).
import { registerType } from "./registry.js";

const TAG_KEYS = { KeyW: "ㅉ", KeyE: "ㄷ", KeyG: "ㅎ" };

function render(box, test, item, prev, onAnswer) {
  let tag = prev?.tag ?? "";
  box.innerHTML = "";

  const prompt = el("p", "prompt", test.prompt);
  box.append(prompt);

  let tagRow = null;
  if (test.tags) {
    tagRow = el("div", "row tags");
    tagRow.append(el("span", "muted", "감정 (고르지 않아도 돼요)"));
    for (const [t, label] of test.tags) {
      const b = el("button", "", `${t} ${label}`);
      b.type = "button";
      b.dataset.tag = t;
      b.onclick = () => setTag(tag === t ? "" : t);
      tagRow.append(b);
    }
    box.append(tagRow);
  }

  const scale = el("div", "scale");
  for (const [v, label] of test.scale) {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<b>${v}</b><span></span>`;
    b.querySelector("span").textContent = label;
    if (prev?.v === v) b.classList.add("on");
    b.onclick = () => onAnswer({ v, tag });
    scale.append(b);
  }
  box.append(scale);

  function setTag(t) {
    tag = t;
    tagRow?.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.tag === t));
  }
  setTag(tag);

  const onKey = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const n = Number(e.key);
    if (n >= 1 && n <= test.scale.length) { e.preventDefault(); onAnswer({ v: n, tag }); }
    else if (test.tags && TAG_KEYS[e.code]) { e.preventDefault(); setTag(tag === TAG_KEYS[e.code] ? "" : TAG_KEYS[e.code]); }
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

registerType("rating", { render, canGoBack: true });
