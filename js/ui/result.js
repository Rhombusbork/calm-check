// 결과 화면: 채점은 Claude 쪽 스크립트가 한다. 여기서는 붙여 넣을 글과 간단한 요약만 보인다.
import { resultText, copyText } from "../copy.js";

export function renderResult(app, session, { onHome, onRestart, next }) {
  const test = session.test;
  const answers = session.record.answers;
  app.innerHTML = "";

  const h = document.createElement("h1");
  h.textContent = `${test.title} 끝`;
  const sum = document.createElement("p");
  sum.className = "muted";
  sum.textContent = summary(test, answers);

  const guide = document.createElement("p");
  guide.textContent = "아래 글을 복사해서 Claude 채팅에 붙여 넣으세요.";
  const ta = document.createElement("textarea");
  ta.className = "copybox";
  ta.readOnly = true;
  ta.value = resultText(test, answers);
  ta.rows = Math.min(16, ta.value.split("\n").length + 2);

  const msg = document.createElement("span");
  msg.className = "muted";
  const copy = btn("복사", async () => {
    const ok = await copyText(ta.value, ta);
    msg.textContent = ok ? "복사했어요." : "글이 선택돼 있어요. 직접 복사해 주세요.";
  }, "btn primary");
  const row1 = document.createElement("div");
  row1.className = "row";
  row1.style.margin = ".6rem 0 1.4rem";
  row1.append(copy, msg);

  const row2 = document.createElement("div");
  row2.className = "row";
  if (next) row2.append(btn(`다음: ${next.title}`, () => { location.hash = next.id; }, "btn primary"));
  row2.append(
    btn("← 목록", onHome),
    btn("처음부터 다시", () => { if (confirm("이 검사의 답을 지우고 처음부터 할까요?")) onRestart(); }),
  );
  app.append(h, sum, guide, ta, row1, row2);
}

function summary(test, answers) {
  if (test.type === "rating") {
    const c = [0, 0, 0, 0, 0];
    answers.forEach((a) => c[a.v - 1]++);
    return "고른 점수: " + c.map((n, i) => `${i + 1}점 ${n}개`).join(" · ");
  }
  const avg = answers.reduce((s, a) => s + a.first, 0) / (answers.length || 1);
  return `첫 입력까지 평균 ${avg.toFixed(1)}초`;
}

function btn(text, onClick, cls = "btn") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = cls;
  b.textContent = text;
  b.onclick = onClick;
  return b;
}
