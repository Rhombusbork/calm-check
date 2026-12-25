// 홈: 검사 목록. 묶음(상상 점수 / 반응 테스트) 순서대로, 검사마다 진행 상태를 보인다.
import { loadRecord } from "../storage.js";

const GROUP_NOTE = {
  "상상 점수": "상황을 읽고 점수를 매겨요. 1회차를 다 하고 2회차로 가요.",
  "반응 테스트": "상대의 말을 보자마자 바로 대답을 써요. 하루 한두 묶음.",
};

export function renderHome(app, tests, open) {
  app.innerHTML = "";
  const h = document.createElement("h1");
  h.textContent = "당황 테스트";
  const lead = document.createElement("p");
  lead.className = "muted";
  lead.textContent = "끝나면 결과를 복사해서 Claude 채팅에 붙여 넣어요.";
  app.append(h, lead);

  const groups = [...new Set(tests.map((t) => t.group))];
  for (const g of groups) {
    const h2 = document.createElement("h2");
    h2.textContent = g;
    const note = document.createElement("p");
    note.className = "muted";
    note.textContent = GROUP_NOTE[g] ?? "";
    const ul = document.createElement("ul");
    ul.className = "list";
    for (const t of tests.filter((x) => x.group === g)) {
      const rec = loadRecord(t.id);
      const n = rec?.answers?.length ?? 0;
      const done = n >= t.items.length;
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "card";
      b.innerHTML = `<span><span class="title"></span><br><span class="muted"></span></span><span class="status"></span>`;
      b.querySelector(".title").textContent = t.title;
      b.querySelector(".muted").textContent = `${t.items.length}문항`;
      const st = b.querySelector(".status");
      st.textContent = done ? `완료 · 결과 보기` : n > 0 ? `${n}/${t.items.length} · 이어서` : "시작 전";
      if (done) st.classList.add("done");
      b.onclick = () => open(t);
      li.append(b);
      ul.append(li);
    }
    app.append(h2, note, ul);
  }
}
