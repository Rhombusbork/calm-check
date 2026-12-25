// 검사 하나의 진행을 맡는다. 문항 순서는 고정(검사 파일 순서 그대로) — 채점 스크립트가 같은 순서를 쓰기 때문.
import { loadRecord, saveRecord } from "./storage.js";

export function createSession(test) {
  const rec = loadRecord(test.id) ?? { answers: [], startedAt: null, finishedAt: null };
  const persist = () => saveRecord(test.id, rec);

  return {
    test,
    get pos() { return rec.answers.length; },
    get total() { return test.items.length; },
    get record() { return rec; },
    current() { return test.items[rec.answers.length]; },
    previous() { return rec.answers[rec.answers.length - 1]; },
    isFinished() { return rec.answers.length >= test.items.length; },
    start() {
      if (!rec.startedAt) { rec.startedAt = new Date().toISOString(); persist(); }
    },
    submit(answer) {
      rec.answers.push(answer);
      if (rec.answers.length >= test.items.length) rec.finishedAt = new Date().toISOString();
      persist();
    },
    // 바로 앞 문항으로 돌아가 다시 답한다 (점수 매기기에서만 씀). 돌려준 값으로 이전 선택을 표시한다.
    back() {
      const last = rec.answers.pop();
      rec.finishedAt = null;
      persist();
      return last;
    },
  };
}
