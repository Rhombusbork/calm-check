#!/usr/bin/env python3
"""문항.json + 변형.json → data/tests.json (웹 앱이 읽는 검사 목록).
  python3 build.py
상상 점수 두 회차는 테스트.py와 같은 섞인 순서(order)를 쓴다 → 앱에서 복사한 답을 테스트.py가 그대로 채점한다.
반응 테스트는 변형 문장을 다른 순서로 섞어 묶음 7개로 나눈다.
"""
import json, pathlib, random
from 테스트 import Q, order

D = pathlib.Path(__file__).resolve().parent
V = json.loads((D / "변형.json").read_text(encoding="utf-8"))

def code(cat, i):
    return f"{cat[0]}{i + 1}"

STIR = [[1, "평소 그대로"], [2, "살짝"], [3, "확 올라옴"], [4, "한동안 안 가라앉음"], [5, "머리가 하얘짐"]]
WORD = [[1, "바로 한 문장으로"], [2, "조금 머뭇"], [3, "꼬이거나 부풀림 (\"엥?!\")"], [4, "얼버무리거나 피함"], [5, "아무 말도 못 함"]]
imag = [{"code": code(c, i), "text": Q[c][i]} for c, i in order()]
tests = [
    {"id": "imag-1", "group": "상상 점수", "title": "1회차 · 흔들림", "type": "rating", "copyLabel": "1회차",
     "prompt": "이 말을 들으면 얼마나 흔들리나요?", "note": "짜증이든 신남이든, 평정에서 벗어난 정도로 매겨요.",
     "scale": STIR, "tags": [["ㅉ", "짜증·답답"], ["ㄷ", "당황·창피"], ["ㅎ", "흥분·웃김"]], "items": imag},
    {"id": "imag-2", "group": "상상 점수", "title": "2회차 · 첫 마디", "type": "rating", "copyLabel": "2회차",
     "prompt": "첫 마디가 어떻게 나올 것 같나요?", "note": "1회차 점수는 떠올리지 말고 새로 매겨요.",
     "scale": WORD, "items": imag},
]
flat = [(c, i) for c in V for i in range(len(V[c]))]
random.Random(7).shuffle(flat)
sizes = [12] * 6 + [len(flat) - 72]
pos = 0
for n, s in enumerate(sizes, 1):
    part = flat[pos:pos + s]; pos += s
    tests.append({"id": f"react-{n}", "group": "반응 테스트", "title": f"{n}번 묶음", "type": "free", "copyLabel": f"반응 {n}",
                  "prompt": "보자마자 바로 할 말을 쓰세요.", "note": "고치지 말고 생각난 그대로. Enter로 보내요.",
                  "items": [{"code": code(c, i), "text": V[c][i]} for c, i in part]})
(D / "data").mkdir(exist_ok=True)
(D / "data" / "tests.json").write_text(json.dumps({"version": 1, "tests": tests}, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"tests.json: 검사 {len(tests)}개, 반응 문항 {pos}개")
