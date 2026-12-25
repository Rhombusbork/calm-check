// 앱 시작점: 검사 목록을 읽고 홈 ↔ 풀이 ↔ 결과 화면을 바꾼다. 주소의 #검사id로 화면을 기억한다(새로고침·뒤로가기).
import "./types/rating.js";
import "./types/free.js";
import { createSession } from "./session.js";
import { clearRecord } from "./storage.js";
import { renderHome } from "./ui/home.js";
import { renderRun } from "./ui/run.js";
import { renderResult } from "./ui/result.js";

const app = document.getElementById("app");
let tests = [];

async function boot() {
  try {
    const res = await fetch("data/tests.json", { cache: "no-cache" });
    tests = (await res.json()).tests;
  } catch (e) {
    app.innerHTML = `<p class="notice">검사 목록을 읽지 못했어요. 로컬에서는 python3 -m http.server 로 열어 주세요.</p>`;
    return;
  }
  window.addEventListener("hashchange", route);
  route();
}

function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  const test = tests.find((t) => t.id === id);
  if (!test) return renderHome(app, tests, (t) => { location.hash = t.id; });
  show(test);
}

function show(test) {
  const session = createSession(test);
  const home = () => { location.hash = ""; };
  if (session.isFinished()) {
    // 다음 검사: 목록에서 이 검사 뒤에 있는 것 중 아직 안 끝낸 첫 번째
    const next = tests.slice(tests.indexOf(test) + 1).find((t) => !createSession(t).isFinished());
    renderResult(app, session, { onHome: home, onRestart: () => { clearRecord(test.id); show(test); }, next });
  } else {
    renderRun(app, session, { onHome: home, onDone: () => show(test) });
  }
  window.scrollTo(0, 0);
}

boot();
