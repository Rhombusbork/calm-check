// 풀이 화면: 시작 안내 → 문항 하나씩 → 끝나면 onDone. 진행은 매 문항 저장되어 나갔다 와도 이어진다.
import { getType } from "../types/registry.js";

export function renderRun(app, session, { onHome, onDone }) {
  const test = session.test;
  const type = getType(test.type);
  let cleanup = () => {};

  if (session.pos === 0) intro();
  else step();

  function header() {
    app.innerHTML = "";
    const top = document.createElement("div");
    top.className = "row spread";
    const title = document.createElement("strong");
    title.textContent = `${test.group} · ${test.title}`;
    const exit = button("나가기", () => { cleanup(); onHome(); });
    top.append(title, exit);
    app.append(top);
  }

  function intro() {
    header();
    const p1 = document.createElement("p");
    p1.textContent = `${test.items.length}문항이에요. ${test.note}`;
    const p2 = document.createElement("p");
    p2.className = "muted";
    p2.textContent = test.type === "free"
      ? "문항이 나오는 순간부터 시간을 재요. 준비되면 시작을 눌러요."
      : "겪어 본 적 없는 상황은 상상해서, 문항마다 3초 안에 골라요. 숫자 키 1~5로도 돼요.";
    const go = button("시작", () => { session.start(); step(); }, "btn primary");
    const row = document.createElement("div");
    row.className = "row";
    row.style.marginTop = "1rem";
    row.append(go);
    app.append(p1, p2, row);
    go.focus();
  }

  function step(prev = null) {
    cleanup();
    if (session.isFinished()) return onDone();
    header();
    const bar = document.createElement("div");
    bar.className = "progress";
    bar.innerHTML = `<div style="width:${(session.pos / session.total) * 100}%"></div>`;
    const count = document.createElement("p");
    count.className = "muted";
    count.textContent = `${session.pos + 1} / ${session.total}`;
    const item = document.createElement("p");
    item.className = "item";
    item.textContent = session.current().text;
    const box = document.createElement("div");
    app.append(count, bar, item, box);
    cleanup = type.render(box, test, session.current(), prev, (answer) => { session.submit(answer); step(); });

    if (type.canGoBack && session.pos > 0) {
      const row = document.createElement("div");
      row.className = "row";
      row.style.marginTop = "1rem";
      row.append(button("← 이전 문항 다시", () => step(session.back())));
      app.append(row);
    }
  }
}

function button(text, onClick, cls = "btn") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.textContent = text;
  b.onclick = onClick;
  return b;
}
