// 결과를 채팅에 붙여 넣을 글로 만든다. 형식은 채점 스크립트(테스트.py, 반응.py)가 읽는 모양 그대로.
//   점수 매기기: "1회차: 3ㅉ142 4ㄷ113 …" (문항 순서대로, 다섯 개마다 띄움)
//   반응 테스트: "반응 3:" 다음 줄부터 "A1 | 첫 입력 초 | 전체 초 | 대답"
export function resultText(test, answers) {
  if (test.type === "rating") {
    const cells = answers.map((a) => `${a.v}${a.tag ?? ""}`);
    const groups = [];
    for (let i = 0; i < cells.length; i += 5) groups.push(cells.slice(i, i + 5).join(""));
    return `${test.copyLabel}: ${groups.join(" ")}`;
  }
  const lines = answers.map((a, i) =>
    `${test.items[i].code} | ${a.first} | ${a.total} | ${a.text.replace(/\s*\n\s*/g, " ")}`);
  return [`${test.copyLabel}:`, ...lines].join("\n");
}

export async function copyText(text, textarea) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 클립보드 권한이 없는 환경: 글 상자를 선택해 두고 직접 복사하게 한다
    textarea.focus();
    textarea.select();
    return document.execCommand?.("copy") ?? false;
  }
}
