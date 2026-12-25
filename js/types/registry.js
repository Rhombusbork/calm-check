// 문항 유형 등록부 (퀴즈 앱의 renderers/registry 방식). 유형 파일이 스스로 등록한다.
// render(box, test, item, prev, onAnswer) → 정리 함수(키보드 이벤트 해제)를 돌려준다.
const types = new Map();
export const registerType = (name, def) => types.set(name, def);
export const getType = (name) => types.get(name);
