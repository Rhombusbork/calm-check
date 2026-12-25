#!/usr/bin/env python3
"""당황 테스트 (20무리 × 4문항 + 기준 2문항). 근거: 이 폴더 README.md
  python3 테스트.py show          문항.md 만들기
  python3 테스트.py score '<답>'   답 형식은 문항.md 맨 위 → 결과_<날짜>.md
"""
import json, pathlib, random, re, sys, datetime
from collections import Counter
D = pathlib.Path(__file__).resolve().parent
Q = json.loads((D / "문항.json").read_text(encoding="utf-8"))
AREA = {  # 영역: 참고 검사
    "① 어긋남·짜증 (Novaco 도발 목록)": "ABCEPS",
    "② 내 체면 (Miller: 내 행동·주목받기)": "DFJMQ",
    "③ 자기주장 (Gambrill-Richey)": "GORT",
    "④ 관계·어색함 (Miller: 상호작용)": "HIKL",
    "⑤ 남의 곤란 (당황 민감성: 대리 당황)": "N",
}
HEAD = """# 당황 테스트

**두 번에 나눠 매긴다** (한 점수가 다른 점수에 끌려가지 않게. Gambrill-Richey 방식).
지난 한 달에 겪은 일은 그때 기준, 없으면 상상해서. 문항마다 3초.

**1회차 — 흔들림 1~5** (+ 감정 글자, 선택)
1 평소 그대로 · 2 살짝 · 3 확 올라옴 · 4 한동안 안 가라앉음 · 5 머리가 하얘짐
짜증이든 신남이든 평정에서 벗어난 정도. 감정: ㅉ 짜증·답답 · ㄷ 당황·창피 · ㅎ 흥분·웃김

**2회차 — 첫 마디 1~5** (1회차 답을 가리고, 처음부터 다시)
1 바로 한 문장으로 · 2 조금 머뭇 · 3 꼬이거나 부풀림("엥?!") · 4 얼버무리거나 피함 · 5 아무 말도 못 함

답: 번호 순서대로 숫자만 이어 쓴다 (띄어쓰기·줄바꿈 자유, 82개).
```
1회차: 3ㅉ142 4ㄷ113 ...
2회차: 22131 31211 ...
```
"""

def order():
    """섞인 순서 (무리 이름을 숨기고 섞어야 한 무리에 같은 점수를 몰아주지 않는다). 다시 재도 같은 순서."""
    flat = [(cat, i) for cat, items in Q.items() for i in range(len(items))]
    random.Random(2026).shuffle(flat)
    return flat

def show():
    out = [HEAD]
    for n, (cat, i) in enumerate(order(), 1):
        out.append(f"{n}. {Q[cat][i]}")
        if n % 10 == 0:
            out.append("")
    (D / "문항.md").write_text("\n".join(out), encoding="utf-8")
    print("문항.md 만듦")

def parse(part, emo):
    seq = re.findall(r"([1-5])([ㅉㄷㅎ]?)" if emo else r"([1-5])()", part)
    o = order()
    if len(seq) != len(o):
        sys.exit(f"숫자가 {len(seq)}개. {len(o)}개여야 한다")
    d = {}
    for (cat, i), x in zip(o, seq):
        d.setdefault(cat[0], [None] * len(Q[cat]))[i] = x
    return d

def score(ans):
    # 앱에서 복사한 두 줄("1회차: …", "2회차: …")을 같이 붙여 넣는다. 라벨 뒤만 읽는다.
    m1 = re.search(r"1회차\s*:(.*?)(?=2회차\s*:|$)", ans, re.S)
    m2 = re.search(r"2회차\s*:(.*)", ans, re.S)
    if not m1:
        sys.exit("'1회차:' 줄이 있어야 한다")
    s_all = parse(m1.group(1), True)
    # 2회차 전이면 첫 마디는 0으로 두고 흔들림만 본다
    w_all = parse(m2.group(1), False) if m2 else {k: [("0", "")] * len(v) for k, v in s_all.items()}
    res, hot, emo = {}, [], Counter()
    for cat, items in Q.items():
        k = cat[0]; s = s_all.get(k, []); w = w_all.get(k, [])
        if len(s) != len(items) or len(w) != len(items):
            continue
        sv = [int(x[0]) for x in s]; wv = [int(x[0]) for x in w]
        e = Counter(x[1] for x in s if x[1]); emo.update(e)
        res[k] = (cat, sum(sv) / len(sv), sum(wv) / len(wv), "".join(sorted(e.elements())))
        if k != "Z":
            hot += [(sv[i] + wv[i], sv[i], wv[i], k, t) for i, t in enumerate(items) if sv[i] >= 4 or wv[i] >= 4]
    def axis(s, w):
        return "둘 다" if s >= 3.5 and w >= 3 else "몸" if s >= 3.5 else "언어" if w >= 3 else "-"
    out = [f"# 당황 테스트 결과 {datetime.date.today()}", ""]
    if "Z" in res and (res["Z"][1] >= 2.5 or res["Z"][2] >= 2.5):
        out += ["⚠️ 기준 문항 점수가 높다. 점수를 전반적으로 높게 주는 편 → 절대 점수 말고 **순위만** 본다.", ""]
    out += ["## 영역", "| 영역 | 흔들림 | 첫 마디 | 축 |", "|---|---|---|---|"]
    for a, ks in AREA.items():
        r = [res[k] for k in ks if k in res]
        if r:
            s = sum(x[1] for x in r) / len(r); w = sum(x[2] for x in r) / len(r)
            out.append(f"| {a} | {s:.1f} | {w:.1f} | {axis(s, w)} |")
    out += ["", "## 무리 (흔들림+첫 마디 순)", "| 무리 | 흔들림 | 첫 마디 | 축 | 감정 |", "|---|---|---|---|---|"]
    for cat, s, w, e in sorted((v for k, v in res.items() if k != "Z"), key=lambda v: -(v[1] + v[2])):
        out.append(f"| {cat} | {s:.1f} | {w:.1f} | {axis(s, w)} | {e} |")
    out += ["", f"감정 합계: {dict(emo)}", "", "## 흔들림 4+ 또는 첫 마디 4+ (드릴 첫 문제 후보)"]
    out += [f"- [{s}/{w}] {k}: {t}" for _, s, w, k, t in sorted(hot, reverse=True)]
    miss = [c for c in Q if c[0] not in res]
    if miss:
        out += ["", "답 없음: " + ", ".join(miss)]
    p = D / f"결과_{datetime.date.today()}.md"
    p.write_text("\n".join(out), encoding="utf-8")
    print("\n".join(out))

if __name__ == "__main__":
    a = sys.argv[1:]
    show() if not a or a[0] == "show" else score(" ".join(a[1:])) if a[0] == "score" else print(__doc__)
