// 기록 저장은 이 파일만 localStorage를 만진다 (퀴즈 앱과 같은 원칙).
// 검사마다 { answers: [...], startedAt, finishedAt } 하나를 저장한다. answers 길이 = 진행한 문항 수.
const key = (id) => `calm-check:v1:${id}`;

export function loadRecord(id) {
  try {
    return JSON.parse(localStorage.getItem(key(id))) ?? null;
  } catch {
    return null;
  }
}

export function saveRecord(id, rec) {
  localStorage.setItem(key(id), JSON.stringify(rec));
}

export function clearRecord(id) {
  localStorage.removeItem(key(id));
}
