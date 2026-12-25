#!/usr/bin/env python3
"""반응 테스트 채점 (자기 평가가 아니라 실제로 나온 말에 남은 흔적을 센다).
  python3 반응.py '<앱에서 복사한 글>'      줄 모양: 'A1 | 첫 입력 초 | 전체 초 | 대답'
  (앱 없이 채팅으로 했다면 대답만 한 줄에 하나씩 넣어도 된다)
센다: 놀람 첫마디(엥/뭐야/아니/예?/헐), 반문(?로 끝난 문장, 부탁·제안 질문 제외), 첫 문장 길이, 군말, 첫 입력까지 시간.
"""
import json, pathlib, re, sys
from collections import defaultdict

D = pathlib.Path(__file__).resolve().parent
CATS = {k[0]: k for k in json.loads((D / "변형.json").read_text(encoding="utf-8"))}
OPEN = r"^\s*(엥|뭐야|아니|아냐|예\?|네\?|헐|어\?|오잉)"
FILL = r"(?<![가-힣])(약간|뭐랄까|그니까|막|음+|아+|좀|일단|그냥)(?![가-힣])"
REQ = r"(수 있어|수 있어요|줄래|줄 수|할래|어때|볼래)\?$"


def measure(text):
    sents = [s for s in re.split(r"(?<=[.?!…])\s+", text) if s]
    return {
        "놀람": int(bool(re.search(OPEN, text))),
        "반문": sum(s.rstrip().endswith("?") and not re.search(REQ, s.rstrip()) for s in sents),
        "군말": len(re.findall(FILL, text)),
        "첫문장": len(sents[0]) if sents else 0,
        "문장수": len(sents),
        "글자수": len(text.replace(" ", "")),
    }


rows = []
for line in " ".join(sys.argv[1:]).splitlines():
    line = line.strip()
    if not line or line.endswith(":"):
        continue
    parts = [x.strip() for x in line.split("|")]
    if len(parts) >= 4:
        code, first, total, text = parts[0], float(parts[1]), float(parts[2]), "|".join(parts[3:])
    else:
        code, first, total, text = "", None, None, re.sub(r"^\d+[.)]\s*", "", line)
    rows.append((code, first, total, text, measure(text)))

for code, first, total, text, m in rows:
    t = f" | 첫 입력 {first}초" if first is not None else ""
    print(f"{code or '-'}{t} | {m['문장수']}문장 {m['글자수']}자 | 첫 문장 {m['첫문장']}자 | 놀람 {'○' if m['놀람'] else '-'} | 반문 {m['반문']} | 군말 {m['군말']} | {text[:40]}")

by = defaultdict(list)
for r in rows:
    by[r[0][:1]].append(r)
print(f"\n## 무리별 ({len(rows)}개 대답)\n| 무리 | 수 | 첫 입력 평균(초) | 놀람 | 반문 | 군말 |\n|---|---|---|---|---|---|")
for k in sorted(by):
    rs = by[k]
    fs = [r[1] for r in rs if r[1] is not None]
    avg = f"{sum(fs) / len(fs):.1f}" if fs else "-"
    print(f"| {CATS.get(k, '-')} | {len(rs)} | {avg} | {sum(r[4]['놀람'] for r in rs)} | {sum(r[4]['반문'] for r in rs)} | {sum(r[4]['군말'] for r in rs)} |")
