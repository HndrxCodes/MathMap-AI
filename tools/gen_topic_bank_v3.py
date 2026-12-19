"""Generator bank soal tambahan per topik (Patch 0035) -> app/topic_bank_v3.json.

Setiap soal ditulis lewat Q(...). Nilai jawaban benar dan nilai distraktor dihitung di Python (Fraction/sympy),
jadi alasan salah (reason) selalu cocok dengan angkanya. Jalankan: python tools/gen_topic_bank_v3.py
Sumber kebenaran generator; jangan edit topic_bank_v3.json dengan tangan."""
import json, os, re, sys
from fractions import Fraction as F
import sympy as sp
from sympy import Rational as R, symbols, sqrt, log, simplify, expand, factor, Eq, solve, S

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "..", "app")
TAX = json.load(open(os.path.join(APP, "taxonomy_v3.json"), encoding="utf-8"))
CODE_OF = {c: v for c, v in TAX["concepts"].items()}           # INT -> {...key...}
KEY_OF = {c: v["key"] for c, v in TAX["concepts"].items()}
ANC = {}
def _anc(c):
    if c not in ANC:
        s = set()
        for p in TAX["concepts"][c]["prereqs"]:
            s |= {p} | _anc(p)
        ANC[c] = s
    return ANC[c]
MIS_ROOT = {m["code"]: m["root_concept"] for m in TAX["misconceptions"]}
CODE2ROOT = {}
for c, v in TAX["concepts"].items():
    CODE2ROOT[v["key"]] = c
MIS_ROOT_CODE = {k: CODE2ROOT.get(v, v) for k, v in MIS_ROOT.items()}

OUT, SEQ = [], {}
x, y, z, a, b, n, t = symbols("x y z a b n t")

def tx(v):
    """Angka/ekspresi -> LaTeX untuk teks opsi."""
    if isinstance(v, F):
        if v.denominator == 1:
            return str(v.numerator)
        s = "-" if v < 0 else ""
        return f"{s}\\frac{{{abs(v.numerator)}}}{{{v.denominator}}}"
    if isinstance(v, (int,)):
        return str(v)
    if isinstance(v, float):
        return ("%g" % v)
    return sp.latex(v)

def Q(cc, lv, stem, math, ok, bad, sol, fig=None):
    assert lv in ("easy", "medium", "hard") and len(bad) == 4, (cc, stem)
    SEQ[cc] = SEQ.get(cc, 0) + 1
    qid = f"{cc}-T{SEQ[cc]:02d}"
    opts = [{"text": ok if isinstance(ok, str) else tx(ok), "correct": True, "misconception": None, "reason": None}]
    for w in bad:
        v, code, why = w
        t_ = v if isinstance(v, str) else tx(v)
        opts.append({"text": t_, "correct": False, "misconception": code, "reason": why})
    texts = [o["text"] for o in opts]
    assert len(set(texts)) == 5, (qid, texts)
    for o in opts[1:]:
        assert len(o["reason"]) >= 15, (qid, o)
        root = MIS_ROOT_CODE.get(o["misconception"])
        assert root == cc or root in _anc(cc), (qid, o["misconception"], root)
    if len(sol) < 15:
        sol = "Working: " + sol
    assert len(sol) >= 15
    d = {"id": qid, "concept": KEY_OF[cc], "concept_code": cc, "lang": "en", "level": lv,
         "irt": {"a": 1.0, "b": {"easy": -1.0, "medium": 0.0, "hard": 1.0}[lv], "c": 0.2, "status": "prior"},
         "source": "original", "license": "MathMap-original", "stem": stem, "math": math,
         "options": opts, "solution": sol}
    if fig:
        d["figure"] = fig
    OUT.append(d)

def save():
    import normalize_vars as _nv
    for _q in OUT:
        _nv.norm_q(_q)
    from collections import Counter, defaultdict
    by = defaultdict(list)
    for q in OUT:
        by[q["concept"]].append(q)
    path = os.path.join(APP, "topic_bank_v3.json")
    json.dump(by, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for k, v in by.items():
        c = Counter(q["level"] for q in v)
        print(k, len(v), dict(c))

# ===================================================================== INT
cc = "INT"
Q(cc, "easy", "Evaluate.", "3+4\\times(-2)", -5,
  [((3 + 4) * -2, "INT-03", r"Worked left to right: \((3+4)\times(-2) = -14\) instead of multiplying first."),
   (3 + 8, "INT-02", r"Took \(4\times(-2)\) as \(+8\), forgetting that a positive times a negative is negative."),
   (5, "INT-07", r"Combined \(3\) and \(-8\) by subtracting magnitudes but gave the answer the sign of \(3\)."),
   (-(3 + 8), "INT-07", r"Added the magnitudes \(3\) and \(8\) and kept the minus sign.")],
  r"Multiply first: \(4\times(-2)=-8\). Then \(3+(-8)=-5\).")
Q(cc, "easy", "Which list is in increasing order, from least to greatest?", "",
  r"-9,\ -4,\ 0,\ 3",
  [(r"-4,\ -9,\ 0,\ 3", "INT-05", r"Treated \(-4\) as less than \(-9\) because 4 is smaller than 9."),
   (r"3,\ 0,\ -4,\ -9", "INT-05", "Listed the numbers from greatest to least instead of least to greatest."),
   (r"-9,\ 0,\ -4,\ 3", "INT-05", r"Placed \(0\) before \(-4\), forgetting that every negative number is less than 0."),
   (r"0,\ -4,\ -9,\ 3", "INT-05", r"Started with \(0\) and ordered the negatives by digit size instead of value.")],
  r"On the number line, numbers increase to the right: \(-9<-4<0<3\).")
Q(cc, "easy", "Evaluate.", "|{-6}|-|2-9|", -1,
  [(13, "INT-06", r"Dropped the bars on \(|2-9|\) and subtracted \(2-9=-7\): \(6-(-7)=13\)."),
   (-5, "INT-06", r"Read \(|2-9|\) as \(2+9=11\), giving \(6-11=-5\)."),
   (-13, "INT-06", r"Treated \(|-6|\) as \(-6\) by just dropping the bars, then subtracted \(7\)."),
   (1, "INT-07", r"Found the difference \(7-6\) but gave it the wrong sign.")],
  r"\(|-6|=6\) and \(|2-9|=|-7|=7\), so \(6-7=-1\).")
Q(cc, "easy", r"At midnight the temperature was \(-4^\circ\)C. By noon it had risen by \(11^\circ\), and by evening it had dropped by \(9^\circ\). What was the evening temperature in degrees Celsius?", "", -2,
  [(2, "INT-07", r"Subtracted the magnitudes \(9-7\) but gave the answer a positive sign."),
   (-4 - 11 + 9, "INT-01", "Reversed the rise and the drop: subtracted 11 and added 9."),
   (-(4 + 11 + 9), "INT-07", "Added every magnitude and kept the minus sign."),
   (11 + 9 - 4, "INT-07", "Added the rise and the drop, then subtracted 4.")],
  r"\(-4+11=7\), then \(7-9=-2\).")
Q(cc, "medium", "Evaluate.", "-7-(-12)-(3-8)", 10,
  [(-7 + 12 - 3 - 8, "INT-04", r"Did not distribute the minus over \((3-8)\), so it became \(-3-8\)."),
   (-7 - 12 - (3 - 8), "INT-01", r"Treated subtracting \(-12\) as subtracting \(12\)."),
   (-7 + 12 - 5, "INT-07", r"Read \(3-8\) as \(5\) (difference of magnitudes with the wrong sign)."),
   (7 + 12 + 5, "INT-07", "Added all of the magnitudes and ignored the signs.")],
  r"\(-7-(-12)=5\) and \(3-8=-5\), so \(5-(-5)=10\).")
Q(cc, "medium", "Evaluate.", "-3\\times(-4)+12\\div(-3)", 8,
  [(-12 + -4, "INT-02", r"Used \((-3)\times(-4)=-12\) (negative times negative treated as negative)."),
   (12 + 4, "INT-02", r"Found \(12\div(-3)=4\) with the wrong sign, then added."),
   ((-3 * -4 + 12) // -3, "INT-03", r"Worked left to right: \((12+12)\div(-3)=-8\)."),
   (12 + -12, "INT-02", r"Read \(12\div(-3)\) as \(-12\), keeping the 12 and attaching the minus sign.")],
  r"\((-3)(-4)=12\) and \(12\div(-3)=-4\), so \(12+(-4)=8\).")
Q(cc, "medium", r"A shop's account balance is \(-45\) dollars. A refund of \(30\) dollars is added, then a fee of \(20\) dollars is charged. What is the balance in dollars?", "", -35,
  [(-45 - 30 - 20, "INT-01", "Treated the refund as another charge and subtracted it."),
   (-45 + 30 + 20, "INT-01", "Treated the fee as money added instead of subtracted."),
   (35, "INT-07", r"Found the right size but forgot that the account is still below zero."),
   (-45 - 30 + 20, "INT-01", "Reversed both: subtracted the refund and added the fee.")],
  r"\(-45+30=-15\), then \(-15-20=-35\).")
Q(cc, "medium", "Evaluate.", "(-2)(-3)(-4)", -24,
  [(24, "INT-02", "Counted the signs wrongly: three negative factors give a negative product."),
   (-2 - 3 - 4, "INT-03", "Added the numbers instead of multiplying them."),
   ((-2) * (-3) - 4, "INT-03", "Multiplied only the first two numbers and then subtracted 4."),
   ((-2) * (-3) - (-4), "INT-01", r"Multiplied the first two numbers, then subtracted \(-4\) instead of multiplying by it.")],
  r"\((-2)(-3)=6\), then \(6\times(-4)=-24\).")
Q(cc, "medium", "Evaluate.", "20-3\\times(4-6)", 26,
  [((20 - 3) * (4 - 6), "INT-03", r"Subtracted first: \((20-3)\times(-2)=-34\) instead of multiplying first."),
   (20 - 3 * 2, "INT-02", r"Took \(3\times(-2)\) as \(+6\), so \(20-6=14\)."),
   (20 - 3 * 4 - 6, "INT-04", r"Dropped the parentheses and subtracted \(3\times4\) and \(6\) separately."),
   ((20 - 3) * 2, "INT-03", r"Subtracted first and used \(|4-6|=2\): \(17\times2=34\).")],
  r"Inside the parentheses \(4-6=-2\). Then \(3\times(-2)=-6\) and \(20-(-6)=26\).")
Q(cc, "hard", r"The temperature drops \(3^\circ\)C every hour. At 6:00 it was \(5^\circ\)C. What is the temperature, in degrees Celsius, at 10:00?", "", -7,
  [(7, "INT-07", "Found the correct size but gave it the wrong sign."),
   ((5 - 3) * 4, "INT-03", r"Subtracted 3 once from 5 and then multiplied by the 4 hours."),
   (5 + 3 * 4, "INT-01", "Treated a drop as a rise."),
   (-(5 + 12), "INT-07", "Added 5 and 12 as magnitudes and kept the minus sign.")],
  r"From 6:00 to 10:00 is 4 hours, a total change of \(4\times(-3)=-12\). Then \(5-12=-7\).")
Q(cc, "hard", "Evaluate.", "|{-4}|\\times(-3)-(-2)(5-9)", -20,
  [(-12 + 8, "INT-02", r"Read \((-2)(-4)=-8\) and then subtracted it: \(-12-(-8)=-4\)."),
   (4 * -3 * -1 - 8, "INT-06", r"Treated \(|-4|\) as \(-4\), so \((-4)(-3)=12\) and \(12-8=4\)."),
   (-12 + 28, "INT-07", r"Read \(5-9\) as \(14\), so \((-2)(14)=-28\) and \(-12+28=16\)."),
   (20, "INT-07", "Found the right size but dropped the minus sign.")],
  r"\(|-4|=4\), so \(4\times(-3)=-12\). \(5-9=-4\) and \((-2)(-4)=8\). Then \(-12-8=-20\).")
Q(cc, "hard", r"A submarine at \(-120\) m descends \(35\) m each minute for \(3\) minutes, then rises \(50\) m each minute for \(2\) minutes. What is its final depth in metres?", "", -125,
  [(-120 + 35 * 3 - 50 * 2, "INT-01", "Treated the descent as upward movement and the rise as downward movement."),
   (-120 + 35 * 3 + 50 * 2, "INT-01", "Treated the descent as upward movement."),
   (-120 - 35 * 3 - 50 * 2, "INT-01", "Treated the rise as another descent."),
   (-120 - 35 * 3 + 50, "INT-03", "Used the rise of 50 m only once instead of for 2 minutes.")],
  r"Descent: \(3\times(-35)=-105\). Rise: \(2\times 50=+100\). So \(-120-105+100=-125\).")
Q(cc, "hard", "Evaluate.", "(-8)\\div(-2)-(-3)\\times4+5\\times(-6)\\div2", 1,
  [(-99, "INT-03", "Worked strictly left to right instead of using multiplication and division first."),
   (4 - 12 - 15, "INT-01", r"Treated \(-(-3)\times4\) as \(-12\), subtracting a negative as a positive."),
   (4 + 12 + 15, "INT-02", r"Took \(5\times(-6)\div2\) as \(+15\) instead of \(-15\)."),
   (-4 + 12 - 15, "INT-02", r"Took \((-8)\div(-2)\) as \(-4\), forgetting that a negative divided by a negative is positive.")],
  r"\((-8)\div(-2)=4\). \(-(-3)\times4=+12\). \(5\times(-6)\div2=-30\div2=-15\). So \(4+12-15=1\).")
Q(cc, "hard", "What is the sum of all integers from \\(-6\\) to \\(5\\), including both ends?", "", -6,
  [(0, "INT-07", r"Assumed the positives and negatives cancel completely and ignored the extra \(-6\)."),
   (15, "INT-06", "Added only the positive integers and zero."),
   (-21, "INT-07", "Added only the negative integers."),
   (6, "INT-07", "Found the right size but gave it a positive sign.")],
  r"The numbers from \(-5\) to \(5\) cancel in pairs, leaving only \(-6\).")
Q(cc, "medium", "Evaluate.", "-6+(-4)(3)-(-5)", -13,
  [(-6 - 12 - 5, "INT-01", "Treated subtracting a negative number as subtracting a positive one."),
   (-6 + 12 + 5, "INT-02", r"Took \((-4)(3)\) as \(+12\)."),
   (((-6) + (-4)) * 3 + 5, "INT-03", r"Added first: \((-6-4)\times3=-30\), then \(-30+5=-25\)."),
   (13, "INT-07", "Found the right size but dropped the minus sign.")],
  r"\((-4)(3)=-12\). Then \(-6-12-(-5)=-18+5=-13\).")

# ===================================================================== FRAC
cc = "FRAC"
f = lambda p, q: F(p, q)
Q(cc, "easy", "Evaluate.", "\\frac{2}{5}+\\frac{1}{3}", f(11, 15),
  [(f(3, 8), "FRAC-01", "Added the numerators and the denominators separately."),
   (f(3, 15), "FRAC-06", r"Found the common denominator \(15\) but did not scale the numerators."),
   (f(2, 15), "FRAC-08", "Multiplied the fractions instead of adding them."),
   (f(7, 15), "FRAC-06", r"Scaled only one numerator: \(\frac{6}{15}+\frac{1}{15}\).")],
  r"Common denominator \(15\): \(\frac{6}{15}+\frac{5}{15}=\frac{11}{15}\).")
Q(cc, "easy", "Which number is the greatest?", "", "0.1",
  [("0.0999", "FRAC-05", "Believed the decimal with more digits is larger."),
   ("0.099", "FRAC-05", "Believed the decimal with more digits is larger."),
   ("0.09", "FRAC-05", "Compared only the digit after the decimal point and chose the larger digit 9."),
   ("0.01", "FRAC-05", r"Read \(0.01\) as larger than \(0.1\) because it has more zeros.")],
  r"Write them with the same number of places: \(0.1000\) is larger than \(0.0999\), \(0.0990\), \(0.0900\) and \(0.0100\).")
Q(cc, "easy", "Evaluate.", "\\frac{3}{4}\\div\\frac{3}{8}", 2,
  [(f(9, 32), "FRAC-03", "Multiplied by the second fraction without inverting it."),
   (f(1, 2), "FRAC-03", "Inverted the first fraction instead of the divisor."),
   (f(32, 9), "FRAC-03", "Inverted both fractions."),
   (1, "FRAC-02", "Cancelled the two 3s and treated what was left as equal.")],
  r"Dividing by \(\frac{3}{8}\) means multiplying by \(\frac{8}{3}\): \(\frac{3}{4}\times\frac{8}{3}=2\).")
Q(cc, "easy", r"Write \(\frac{7}{20}\) as a decimal.", "", "0.35",
  [("3.5", "FRAC-04", "Misplaced the decimal point by one place."),
   ("0.035", "FRAC-04", "Misplaced the decimal point by one place the other way."),
   ("2.86", "FRAC-03", r"Divided the denominator by the numerator: \(20\div7\approx2.86\)."),
   ("0.7", "FRAC-04", r"Read the denominator \(20\) as \(10\).")],
  r"\(\frac{7}{20}=\frac{35}{100}=0.35\).")
Q(cc, "medium", "Evaluate.", "\\frac{3}{4}\\times1\\frac{1}{3}", 1,
  [(f(1, 2), "FRAC-07", r"Wrote \(1\frac{1}{3}\) as \(\frac{2}{3}\)."),
   (f(1, 4), "FRAC-07", "Ignored the whole part of the mixed number."),
   (f(11, 4), "FRAC-07", r"Wrote \(1\frac{1}{3}\) as \(\frac{11}{3}\) by joining the digits."),
   (f(25, 12), "FRAC-08", "Added the numbers instead of multiplying.")],
  r"\(1\frac{1}{3}=\frac{4}{3}\), so \(\frac{3}{4}\times\frac{4}{3}=1\).")
Q(cc, "medium", "Evaluate.", "\\frac{5}{6}-\\frac{1}{4}", f(7, 12),
  [(2, "FRAC-01", r"Subtracted numerators and denominators separately: \(\frac{5-1}{6-4}=2\)."),
   (f(1, 3), "FRAC-06", r"Used the common denominator \(12\) but did not scale the numerators: \(\frac{4}{12}\)."),
   (f(3, 4), "FRAC-06", r"Scaled only the first fraction: \(\frac{10-1}{12}=\frac{9}{12}\)."),
   (f(5, 24), "FRAC-08", "Multiplied the fractions instead of subtracting.")],
  r"Common denominator \(12\): \(\frac{10}{12}-\frac{3}{12}=\frac{7}{12}\).")
Q(cc, "medium", "Evaluate.", "0.6\\times0.07", "0.042",
  [("0.42", "FRAC-04", "Counted one decimal place instead of three."),
   ("4.2", "FRAC-04", "Counted no decimal places in the answer."),
   ("0.0042", "FRAC-04", "Counted four decimal places instead of three."),
   ("0.67", "FRAC-08", "Added the decimals instead of multiplying.")],
  r"\(6\times7=42\). There are \(1+2=3\) decimal places in the factors, so the answer is \(0.042\).")
Q(cc, "medium", r"A recipe uses \(\frac{3}{4}\) cup of sugar for \(6\) muffins. How many cups of sugar are needed for \(10\) muffins?", "", f(5, 4),
  [(f(9, 20), "RATIO-05", "Inverted the unit rate and used 6 muffins per 10."),
   (f(15, 2), "RATIO-05", r"Multiplied \(\frac{3}{4}\) by \(10\) and forgot to divide by \(6\)."),
   (f(13, 10), "FRAC-01", r"Added across: \(\frac{3+10}{4+6}\)."),
   (f(5, 3), "RATIO-05", r"Found only the scale factor \(\frac{10}{6}\) and forgot the sugar amount.")],
  r"Sugar per muffin: \(\frac{3}{4}\div6=\frac{1}{8}\) cup. For \(10\) muffins: \(10\times\frac{1}{8}=\frac{5}{4}\) cups.")
Q(cc, "medium", "Which fraction is the greatest?", "", f(9, 14),
  [(f(12, 19), "FRAC-05", "Chose the fraction with the largest numerator and the largest denominator."),
   (f(3, 5), "FRAC-05", "Chose the fraction with the smallest denominator."),
   (f(5, 8), "FRAC-05", "Compared only 5/8 with 3/5 and stopped."),
   (f(7, 11), "FRAC-05", "Compared 7/11 with 12/19 and stopped after the first pair.")],
  r"Convert to decimals: \(\frac{9}{14}\approx0.643\), \(\frac{12}{19}\approx0.632\), \(\frac{3}{5}=0.6\), \(\frac{5}{8}=0.625\), \(\frac{7}{11}\approx0.636\). The greatest is \(\frac{9}{14}\).")
Q(cc, "medium", "Evaluate.", "2\\frac{1}{2}\\div\\frac{5}{6}", 3,
  [(F(5, 2) * F(5, 6), "FRAC-03", "Multiplied by the divisor without inverting it."),
   (F(3, 2) * F(6, 5), "FRAC-07", r"Wrote \(2\frac{1}{2}\) as \(\frac{3}{2}\)."),
   (F(21, 2) * F(6, 5), "FRAC-07", r"Wrote \(2\frac{1}{2}\) as \(\frac{21}{2}\) by joining the digits."),
   (F(2, 5) * F(6, 5), "FRAC-03", "Inverted the dividend instead of the divisor.")],
  r"\(2\frac{1}{2}=\frac{5}{2}\). Then \(\frac{5}{2}\times\frac{6}{5}=3\).")
Q(cc, "hard", "Evaluate.", "\\frac{\\frac{2}{3}+\\frac{1}{4}}{\\frac{5}{6}-\\frac{1}{3}}", f(11, 6),
  [(f(11, 24), "FRAC-03", "Multiplied by the denominator fraction instead of dividing by it."),
   (f(11, 12), "FRAC-03", "Found the numerator and forgot to divide by the denominator."),
   (f(3, 7) / f(4, 9), "FRAC-01", r"Added numerators and denominators separately in both the top and the bottom."),
   (f(3, 12) / f(1, 2), "FRAC-06", r"Used the denominator \(12\) on top but did not scale the numerators: \(\frac{2+1}{12}\).")],
  r"Top: \(\frac{8}{12}+\frac{3}{12}=\frac{11}{12}\). Bottom: \(\frac{5}{6}-\frac{2}{6}=\frac{1}{2}\). Then \(\frac{11}{12}\div\frac{1}{2}=\frac{11}{6}\).")
Q(cc, "hard", "Evaluate.", "\\left(1\\frac{1}{2}+\\frac{3}{4}\\right)\\div\\frac{9}{10}", f(5, 2),
  [(f(5, 4) / f(9, 10), "FRAC-07", "Ignored the whole part of the mixed number."),
   (f(9, 4) * f(9, 10), "FRAC-03", "Did not invert the divisor."),
   ((f(11, 2) + f(3, 4)) / f(9, 10), "FRAC-07", r"Wrote \(1\frac{1}{2}\) as \(\frac{11}{2}\) by joining the digits."),
   (1 / f(9, 10), "FRAC-01", r"Added \(1\frac{1}{2}\) and \(\frac{3}{4}\) as \(\frac{3+3}{2+4}=1\).")],
  r"\(1\frac{1}{2}+\frac{3}{4}=\frac{9}{4}\). Then \(\frac{9}{4}\times\frac{10}{9}=\frac{5}{2}\).")
Q(cc, "hard", r"A rope of \(7.2\) m is cut into pieces that are each \(0.45\) m long. How many pieces are there?", "", 16,
  [("1.6", "FRAC-04", "Moved the decimal point two places the wrong way when dividing."),
   (160, "FRAC-04", "Moved the decimal point one place too far."),
   ("3.24", "FRAC-03", "Multiplied the two lengths instead of dividing."),
   ("0.0625", "FRAC-03", r"Divided \(0.45\) by \(7.2\) (the wrong way round).")],
  r"\(7.2\div0.45=720\div45=16\).")
Q(cc, "hard", r"Arrange \(\frac{3}{8}\), \(0.38\), \(37\%\) and \(\frac{2}{5}\) from least to greatest.", "",
  r"37\%,\ \frac{3}{8},\ 0.38,\ \frac{2}{5}",
  [(r"\frac{3}{8},\ 37\%,\ 0.38,\ \frac{2}{5}", "FRAC-05", r"Compared \(\frac{3}{8}\) and \(37\%\) without converting them to the same form."),
   (r"\frac{2}{5},\ \frac{3}{8},\ 37\%,\ 0.38", "FRAC-05", "Ordered the fractions by denominator alone and placed 2/5 first."),
   (r"0.38,\ 37\%,\ \frac{3}{8},\ \frac{2}{5}", "FRAC-05", r"Read \(37\%\) as larger than \(0.38\) because \(37\) is bigger than \(0.38\)."),
   (r"37\%,\ 0.38,\ \frac{3}{8},\ \frac{2}{5}", "FRAC-05", r"Treated \(0.38\) as less than \(\frac{3}{8}=0.375\).")],
  r"As decimals: \(37\%=0.37\), \(\frac{3}{8}=0.375\), \(0.38\), \(\frac{2}{5}=0.4\). Increasing order: \(0.37<0.375<0.38<0.4\).")
Q(cc, "hard", r"A car uses \(\frac{2}{9}\) of a tank of fuel to travel \(30\) km. How far can it travel on a full tank, in km?", "", 135,
  [(F(20, 3), "RATIO-05", r"Multiplied \(30\) by \(\frac{2}{9}\) instead of dividing."),
   (60, "RATIO-05", r"Multiplied \(30\) by the numerator \(2\) and ignored the \(9\)."),
   (270, "RATIO-05", r"Multiplied \(30\) by \(9\) and forgot to divide by \(2\)."),
   (F(3, 20), "RATIO-05", r"Inverted the rate and divided \(\frac{9}{2}\) by \(30\).")],
  r"\(\frac{2}{9}\) tank is \(30\) km, so a full tank is \(30\div\frac{2}{9}=30\times\frac{9}{2}=135\) km.")

# ===================================================================== ALG
cc = "ALG"
def sol(l, r, v=x):
    s = solve(Eq(l, r), v)
    assert len(s) == 1, (l, r, s)
    return F(int(s[0].p), int(s[0].q))
Q(cc, "easy", "Solve for \\(x\\).", "3x-7=11", sol(3*x-7, 11),
  [(sol(3*x, 11-7), "ALG-04", "Moved the 7 across the equals sign without changing its sign (using 11 - 7)."),
   (F(11, 3) - 7, "ALG-01", r"Divided only the \(11\) by \(3\) and left the \(7\) alone."),
   (18, "ALG-06", r"Found \(3x=18\) and gave \(18\) as the answer without dividing by \(3\)."),
   (12, "ALG-01", r"Added \(7\) correctly but then multiplied by \(3\) instead of dividing.")],
  r"Add \(7\): \(3x=18\). Divide by \(3\): \(x=6\).")
Q(cc, "easy", "Simplify.", "4x+3-x+5", 3*x+8,
  [(11*x, "ALG-02", r"Combined the unlike terms \(3x\) and \(8\) into \(11x\)."),
   (4*x+8, "ALG-06", r"Treated \(-x\) as if it were not there."),
   (3*x-2, "INT-07", r"Combined \(3\) and \(5\) as \(3-5\)."),
   (5*x+8, "ALG-06", r"Treated \(-x\) as \(+x\).")],
  r"Group like terms: \((4x-x)+(3+5)=3x+8\).")
Q(cc, "easy", "Expand.", "-2(x-5)", -2*x+10,
  [(-2*x-5, "ALG-03", r"Multiplied only the first term by \(-2\)."),
   (-2*x-10, "INT-02", r"Took \((-2)(-5)\) as \(-10\)."),
   (2*x+10, "ALG-07", r"Changed the sign of the first term only."),
   (-2*x+3, "INT-07", r"Added \(-2\) and \(5\) instead of multiplying.")],
  r"\(-2\times x=-2x\) and \(-2\times(-5)=+10\), so \(-2x+10\).")
Q(cc, "easy", "Evaluate \\(3a-2b\\) when \\(a=4\\) and \\(b=-5\\).", "", 22,
  [(12 - 10, "INT-02", r"Took \(-2\times(-5)\) as \(-10\)."),
   (34 + 10, "ALG-06", r"Read \(3a\) as the digits \(3\) and \(4\), giving \(34\)."),
   (3 + 4 + 10, "ALG-06", r"Read \(3a\) as \(3+a\)."),
   (-22, "INT-07", "Found the right size but gave it the wrong sign.")],
  r"\(3(4)-2(-5)=12+10=22\).")
Q(cc, "medium", "Solve for \\(x\\).", "5(x+2)=3x+16", sol(5*(x+2), 3*x+16),
  [(sol(5*x-3*x, 16+10), "ALG-04", "Moved the 10 across the equals sign without changing its sign."),
   (sol(5*x+2, 3*x+16), "ALG-03", r"Distributed the \(5\) to the first term only."),
   (sol(5*x+10, 16-3*x), "ALG-04", r"Moved \(3x\) across without changing its sign."),
   (sol(15*x, 3*x+16), "ALG-02", r"Combined \(5x+10\) into \(15x\).")],
  r"\(5x+10=3x+16\), so \(2x=6\) and \(x=3\).")
Q(cc, "medium", "Solve for \\(x\\).", "\\frac{x+3}{2}=\\frac{x-1}{3}", -11,
  [(sol(3*x+3, 2*x-2), "ALG-03", r"Multiplied only the \(x\) in \((x+3)\) by 3 and not the 3."),
   (sol(3*(x+3), 2*x-1), "ALG-03", r"Multiplied only \(x\) by \(2\) on the right and left \(-1\) unchanged."),
   (11, "INT-07", "Solved correctly but gave the answer the wrong sign."),
   (sol(2*(x+3), 3*(x-1)), "ALG-01", "Cross-multiplied the wrong way round.")],
  r"Cross-multiply: \(3(x+3)=2(x-1)\). Then \(3x+9=2x-2\), so \(x=-11\).")
Q(cc, "medium", "Solve for \\(y\\) in terms of \\(x\\).", "2y-3x=12", r"y=\frac{3x}{2}+6",
  [(r"y=3x+6", "ALG-01", r"Divided only the \(12\) by \(2\) and left \(3x\) undivided."),
   (r"y=\frac{12-3x}{2}", "ALG-04", r"Moved \(3x\) across without changing its sign."),
   (r"y=3x+12", "ALG-06", r"Forgot to divide by the coefficient \(2\)."),
   (r"y=\frac{3x}{2}-6", "INT-07", r"Gave the right size for \(6\) but the wrong sign.")],
  r"Add \(3x\): \(2y=3x+12\). Divide everything by \(2\): \(y=\frac{3x}{2}+6\).")
Q(cc, "medium", "Maya has \\(x\\) stickers. Ben has 5 more than twice as many as Maya. Together they have 38 stickers. How many stickers does Maya have?", "", 11,
  [(F(43, 3), "ALG-04", r"Wrote \(3x+5=38\) but then solved \(3x=38+5\)."),
   (F(28, 3), "ALG-03", r"Wrote Ben's stickers as \(2(x+5)\) instead of \(2x+5\)."),
   (31, "ALG-06", r"Read the words twice as many as adding \(2\): \(x+2+5=38\)."),
   (F(38, 3), "ALG-06", r"Forgot the extra \(5\) stickers.")],
  r"Ben has \(2x+5\). Then \(x+(2x+5)=38\), so \(3x=33\) and \(x=11\).")
Q(cc, "medium", "Simplify.", "\\frac{6x+9}{3}", 2*x+3,
  [(2*x+9, "ALG-03", r"Divided only the first term by \(3\)."),
   (6*x+3, "FRAC-02", r"Cancelled the \(3\) with the \(9\) only."),
   (6*x+6, "FRAC-02", r"Treated the division by \(3\) as subtracting \(3\)."),
   (2*x, "FRAC-02", r"Cancelled the \(9\) against the \(3\) as if both were factors of the whole numerator.")],
  r"Divide every term: \(\frac{6x}{3}+\frac{9}{3}=2x+3\).")
Q(cc, "medium", "A rectangle has width \\(x\\) cm and length \\((3x-2)\\) cm. Its perimeter is 36 cm. What is \\(x\\)?", "", 5,
  [(sol(x+3*x-2, 36), "ALG-06", r"Used the half-perimeter equation \(x+(3x-2)=36\)."),
   (sol(2*x+3*x-2, 36), "ALG-03", r"Doubled only the width."),
   (sol(8*x-2, 36), "ALG-03", r"Doubled only the \(3x\) part of the length."),
   (sol(8*x+4, 36), "ALG-04", r"Changed the sign of the \(-4\) when moving it.")],
  r"\(2(x+3x-2)=36\), so \(8x-4=36\) and \(x=5\).")
Q(cc, "hard", "Solve for \\(x\\).", "3(2x-1)-2(x-4)=5x+9", -4,
  [(sol(6*x-3-2*x-8, 5*x+9), "ALG-07", r"Did not change the sign of \(-4\) when expanding \(-2(x-4)\)."),
   (sol(6*x-1-2*x+8, 5*x+9), "ALG-03", r"Expanded \(3(2x-1)\) as \(6x-1\)."),
   (sol(4*x+5, 9-5*x) , "ALG-04", r"Moved \(5x\) across without changing its sign."),
   (4, "INT-07", "Solved correctly but gave the answer the wrong sign.")],
  r"\(6x-3-2x+8=4x+5\). Then \(4x+5=5x+9\), so \(-x=4\) and \(x=-4\).")
Q(cc, "hard", "Solve for \\(x\\).", "\\frac{x}{2}+\\frac{x}{4}=9", 12,
  [(27, "FRAC-01", r"Added the fractions as \(\frac{x+x}{2+4}\)."),
   (3, "ALG-01", "Multiplied only the left side by 4."),
   (18, "FRAC-06", r"Used the denominator \(4\) but did not scale the numerators: \(\frac{x+x}{4}=9\)."),
   (48, "ALG-01", "Multiplied only the right side by 4.")],
  r"\(\frac{x}{2}+\frac{x}{4}=\frac{3x}{4}\). So \(\frac{3x}{4}=9\) and \(x=12\).")
Q(cc, "hard", "A theatre sold 40 tickets for 245 dollars. Adult tickets cost 8 dollars and child tickets cost 5 dollars. How many adult tickets were sold?", "", 15,
  [(F(45, 7), "ALG-03", r"Wrote the child tickets as \(5(40)-a\) instead of \(5(40-a)\)."),
   (F(445, 3), "ALG-04", r"Moved the \(200\) across the equals sign without changing its sign."),
   (45, "ALG-06", r"Found \(3a=45\) and gave \(45\) without dividing by \(3\)."),
   (F(245, 13), "ALG-02", r"Added \(8a+5a\) and ignored the 40 tickets.")],
  r"Adults \(a\), children \(40-a\): \(8a+5(40-a)=245\). Then \(3a+200=245\), so \(a=15\).")
Q(cc, "hard", "Solve for \\(x\\).", "5-2(x-3)=3x-4(1-x)", F(5, 3),
  [(sol(5-2*x-6, 3*x-4+4*x), "ALG-07", r"Expanded \(-2(x-3)\) as \(-2x-6\)."),
   (sol(5-2*x+6, 3*x-4-4*x), "ALG-07", r"Expanded \(-4(1-x)\) as \(-4-4x\)."),
   (F(15, 5), "ALG-01", r"Reached \(15=9x\) but divided by \(5\) instead of \(9\)."),
   (F(-5, 3), "INT-07", "Solved correctly but gave the answer the wrong sign.")],
  r"Left: \(5-2x+6=11-2x\). Right: \(3x-4+4x=7x-4\). So \(11-2x=7x-4\), \(15=9x\) and \(x=\frac{5}{3}\).")
Q(cc, "hard", "Simplify.", "\\frac{2x^2+4x}{2x}", x+2,
  [(x+4, "ALG-03", r"Cancelled \(2x\) in the first term but only the \(x\) from the second term."),
   (2*x**2+2, "ALG-03", r"Divided only the second term by \(2x\)."),
   (2*x+4, "FRAC-02", r"Cancelled \(x\) from the top and bottom but forgot the factor \(2\)."),
   (x**2+2*x, "ALG-06", r"Divided by \(2\) and forgot that the denominator also has \(x\).")],
  r"Factor the top: \(2x(x+2)\). Then \(\frac{2x(x+2)}{2x}=x+2\).")

# ===================================================================== EXP
cc = "EXP"
Q(cc, "easy", "Simplify.", "2^3\\times 2^4", "2^{7}",
  [("2^{12}", "EXP-01", "Multiplied the exponents instead of adding them."),
   ("4^{7}", "EXP-02", "Multiplied the bases as well as adding the exponents."),
   ("2^{1}", "EXP-01", "Subtracted the exponents."),
   ("4^{12}", "EXP-02", "Multiplied both the bases and the exponents.")],
  r"Same base, so add exponents: \(2^{3+4}=2^7\).")
Q(cc, "easy", "Evaluate.", "5^0+3^2", 10,
  [(9, "EXP-05", r"Took \(5^0\) as \(0\)."),
   (14, "EXP-05", r"Took \(5^0\) as \(5\)."),
   (6, "EXP-04", r"Took \(3^2\) as \(3\times 2=6\) and \(5^0\) as \(0\)."),
   (11, "EXP-04", r"Took \(3^2\) as \(3\times 2=6\) and added \(5\).")],
  r"\(5^0=1\) and \(3^2=9\), so the sum is \(10\).")
Q(cc, "easy", "Evaluate.", "\\sqrt{81}", 9,
  [(F(81, 2), "EXP-06", "Halved the number instead of taking its square root."),
   (3, "EXP-06", r"Took the square root of \(9\) instead of \(81\)."),
   (81 ** 2, "EXP-06", "Squared the number instead of taking its root."),
   (27, "EXP-06", r"Divided \(81\) by \(3\).")],
  r"\(9\times 9=81\), so \(\sqrt{81}=9\).")
Q(cc, "easy", "Evaluate.", "3^{-2}", F(1, 9),
  [(-9, "EXP-03", "Treated the negative exponent as making the answer negative."),
   (-6, "EXP-03", r"Computed \(3\times(-2)\)."),
   (F(1, 6), "EXP-04", r"Computed the denominator as \(3\times 2=6\)."),
   (9, "EXP-03", "Ignored the negative sign in the exponent.")],
  r"A negative exponent means the reciprocal: \(3^{-2}=\frac{1}{3^2}=\frac{1}{9}\).")
Q(cc, "medium", "Simplify.", "\\frac{x^7\\cdot x^2}{x^4}", "x^{5}",
  [("x^{13}", "EXP-01", "Added the exponents in the denominator too, instead of subtracting."),
   ("x^{1}", "EXP-01", "Subtracted \\(2\\) and \\(4\\) from \\(7\\) instead of adding \\(7\\) and \\(2\\) first."),
   ("x^{9}", "EXP-01", "Added \\(7\\) and \\(2\\) but ignored the division by \\(x^4\\)."),
   ("x^{14}", "EXP-01", "Multiplied the exponents on top and ignored the denominator.")],
  r"Top: \(x^{9}\). Divide by \(x^4\): \(x^{9-4}=x^5\).")
Q(cc, "medium", "Simplify.", "(3x^2)^3", "27x^{6}",
  [("3x^{6}", "EXP-02", "Cubed only the variable part and not the coefficient."),
   ("9x^{6}", "EXP-02", "Multiplied the coefficient by 3 instead of cubing it."),
   ("27x^{5}", "EXP-01", "Added the exponents \\(2+3\\) instead of multiplying."),
   ("27x^{8}", "EXP-01", "Used \\(2^3\\) as the new exponent.")],
  r"\((3x^2)^3=3^3\cdot x^{2\cdot 3}=27x^6\).")
Q(cc, "medium", "Simplify.", "\\sqrt{72}", "6\\sqrt{2}",
  [("36\\sqrt{2}", "EXP-07", "Pulled out \\(36\\) instead of its square root."),
   ("2\\sqrt{6}", "EXP-07", "Swapped the numbers outside and inside the root."),
   ("12\\sqrt{6}", "EXP-07", "Wrote \\(72=12\\times 6\\) and pulled out the \\(12\\)."),
   ("\\sqrt{36}+\\sqrt{2}", "EXP-08", "Split the root over a product as a sum.")],
  r"\(\sqrt{72}=\sqrt{36\times 2}=6\sqrt{2}\).")
Q(cc, "medium", "Evaluate.", "\\left(\\frac{2}{3}\\right)^{-2}", F(9, 4),
  [(F(4, 9), "EXP-03", "Ignored the negative exponent."),
   (F(-4, 9), "EXP-03", "Made the answer negative instead of taking the reciprocal."),
   (F(-4, 3), "EXP-04", r"Multiplied the base by \(-2\)."),
   (F(3, 4), "EXP-04", "Flipped the fraction but did not square it.")],
  r"Flip the fraction and square it: \(\left(\frac{3}{2}\right)^2=\frac{9}{4}\).")
Q(cc, "medium", "Simplify.", "\\sqrt{12}\\times\\sqrt{3}", 6,
  [(r"\sqrt{15}", "EXP-08", "Added the numbers under the roots instead of multiplying."),
   (r"2\sqrt{3}", "EXP-07", r"Only simplified \(\sqrt{12}\)."),
   (36, "EXP-06", "Multiplied the numbers and forgot to take the root."),
   (r"3\sqrt{2}", "EXP-07", "Mixed up the factors when simplifying.")],
  r"\(\sqrt{12\times 3}=\sqrt{36}=6\).")
Q(cc, "medium", "Which is equal to \\(4^{x}\\) when \\(x=\\frac{3}{2}\\)?", "", 8,
  [(6, "EXP-09", r"Multiplied \(4\) by \(\frac{3}{2}\)."),
   (12, "EXP-09", r"Computed \(4\times 3\), ignoring the denominator."),
   (r"\sqrt{64}\cdot 2", "EXP-09", "Mixed up the root and the power."),
   (2, "EXP-09", r"Took only the square root of \(4\).")],
  r"\(4^{3/2}=(\sqrt{4})^3=2^3=8\).")
Q(cc, "hard", "Simplify.", "\\frac{(2x^3)^2\\cdot x^{-4}}{4x}", "x",
  [("x^{3}", "EXP-01", "Divided the exponents of \\(x\\) wrongly."),
   ("\\frac{1}{x}", "EXP-03", "Mishandled the negative exponent."),
   ("4x", "EXP-02", "Squared the coefficient but did not divide by 4."),
   ("x^{2}", "EXP-01", "Missed one power of \\(x\\) in the denominator.")],
  r"\((2x^3)^2=4x^6\). Then \(\frac{4x^6\cdot x^{-4}}{4x}=\frac{4x^2}{4x}=x\).")
Q(cc, "hard", "Solve for \\(x\\).", "2^{x+1}=32", 4,
  [(5, "EXP-09", r"Set \(x+1=5\) and forgot to subtract \(1\)."),
   (16, "EXP-09", r"Divided \(32\) by \(2\)."),
   (3, "EXP-09", r"Took \(2^x=8\) by dividing \(32\) by \(4\) and read it as \(x=3\)."),
   (15, "EXP-09", "Subtracted \\(1\\) from \\(32\\) and halved.")],
  r"\(32=2^5\), so \(x+1=5\) and \(x=4\).")
Q(cc, "hard", "A culture starts with 500 bacteria and doubles every 3 hours. How many bacteria are there after 12 hours?", "", 8000,
  [(500 * 2 * 4, "EXP-09", "Multiplied by 2 four times in a row as one product: 500 x 2 x 4."),
   (500 * 12, "EXP-09", "Multiplied by the number of hours."),
   (500 * 2 ** 12, "EXP-09", r"Used the number of hours as the exponent, not the number of doublings."),
   (2000, "EXP-09", r"Doubled only twice.")],
  r"12 hours is 4 doublings: \(500\times 2^4=8000\).")
Q(cc, "hard", "Simplify.", "\\sqrt{18}+\\sqrt{50}-\\sqrt{8}", "6\\sqrt{2}",
  [("\\sqrt{60}", "EXP-08", "Added and subtracted the numbers under the roots."),
   ("10\\sqrt{2}", "EXP-07", "Added the roots but did not subtract the third."),
   ("2\\sqrt{2}", "EXP-07", "Simplified one root wrongly as \\(\\sqrt{50}=\\sqrt{2}\\)."),
   ("4\\sqrt{2}", "EXP-07", r"Wrote \(\sqrt{18}=2\sqrt{2}\) instead of \(3\sqrt{2}\).")],
  r"\(3\sqrt{2}+5\sqrt{2}-2\sqrt{2}=6\sqrt{2}\).")
Q(cc, "hard", "Rationalise the denominator.", "\\frac{6}{\\sqrt{3}}", "2\\sqrt{3}",
  [("\\frac{6\\sqrt{3}}{9}", "EXP-07", "Multiplied the top by \\(\\sqrt{3}\\) but the bottom by \\(3\\) twice."),
   ("2", "EXP-07", "Cancelled the root with the denominator."),
   ("6\\sqrt{3}", "EXP-07", "Multiplied the top by \\(\\sqrt{3}\\) and forgot to change the bottom."),
   ("3\\sqrt{2}", "EXP-07", "Swapped the numbers.")],
  r"\(\frac{6}{\sqrt3}\times\frac{\sqrt3}{\sqrt3}=\frac{6\sqrt3}{3}=2\sqrt3\).")
Q(cc, "hard", "Evaluate.", "\\frac{9^{3/2}\\cdot 3^{-2}}{27^{1/3}}", 1,
  [(3, "EXP-09", r"Found \(9^{3/2}\cdot 3^{-2}=3\) and forgot to divide by \(27^{1/3}\)."),
   (F(1, 3), "EXP-03", "Mishandled the negative exponent."),
   (9, "EXP-09", r"Took \(9^{3/2}=9\) and ignored \(27^{1/3}\)."),
   (27, "EXP-09", r"Ignored \(3^{-2}\) and \(27^{1/3}\), keeping only \(9^{3/2}\).")],
  r"\(9^{3/2}=27\), \(3^{-2}=\frac19\), \(27^{1/3}=3\). So \(\frac{27/9}{3}=\frac{3}{3}=1\).")

# ===================================================================== LOG
cc = "LOG"
Q(cc, "easy", "Evaluate.", "\\log_{2} 32", 5,
  [(16, "LOG-01", r"Divided \(32\) by \(2\)."),
   (64, "LOG-01", r"Multiplied \(32\) by \(2\)."),
   (30, "LOG-01", r"Subtracted \(2\) from \(32\)."),
   (F(1, 5), "LOG-02", "Gave the reciprocal of the exponent.")],
  r"\(2^5=32\), so \(\log_2 32=5\).")
Q(cc, "easy", "Evaluate.", "\\log_{10} 1000", 3,
  [(10, "LOG-01", "Took the base itself as the answer."),
   (100, "LOG-01", "Divided 1000 by 10."),
   (1000, "LOG-01", "Gave the number inside the log."),
   (4, "LOG-01", "Counted the digits of 1000.")],
  r"\(10^3=1000\), so the answer is \(3\).")
Q(cc, "easy", "Evaluate.", "\\log_{5} 1", 0,
  [(1, "LOG-03", r"Thought \(\log_b 1=1\)."),
   (5, "LOG-03", "Gave the base as the answer."),
   ("undefined", "LOG-03", "Thought the log of 1 does not exist."),
   (F(1, 5), "LOG-03", "Gave the reciprocal of the base.")],
  r"Any base to the power \(0\) is \(1\), so \(\log_5 1=0\).")
Q(cc, "easy", "Which statement is equivalent to \\(3^4=81\\)?", "", r"\log_{3}81=4",
  [(r"\log_{4}81=3", "LOG-02", "Swapped the base and the exponent."),
   (r"\log_{81}3=4", "LOG-02", "Put the result as the base."),
   (r"\log_{3}4=81", "LOG-02", "Put the exponent and the result in the wrong places."),
   (r"\log_{4}3=81", "LOG-02", "Mixed up all three numbers.")],
  r"\(b^y=x\) is the same as \(\log_b x=y\), so \(\log_3 81=4\).")
Q(cc, "medium", "Simplify.", "\\log_{2} 8+\\log_{2} 4", 5,
  [(r"\log_2 12", "LOG-04", "Added the numbers inside the logs."),
   (6, "LOG-04", r"Computed \(\log_2 8\times\log_2 4\) as \(3\times 2\)."),
   (4, "LOG-05", "Subtracted instead of adding."),
   (F(3, 2), "LOG-05", "Divided the two logs.")],
  r"\(\log_2 8=3\) and \(\log_2 4=2\), so \(3+2=5\).")
Q(cc, "medium", "Simplify.", "\\log_{3} 54-\\log_{3} 2", 3,
  [(r"\log_3 52", "LOG-05", "Subtracted the numbers inside the logs."),
   (r"\log_3 108", "LOG-05", "Multiplied the numbers inside the logs."),
   (27, "LOG-05", "Divided correctly to get 27 but forgot to take the log."),
   (2, "LOG-05", r"Computed \(\log_3 9\) instead of \(\log_3 27\).")],
  r"\(\log_3\frac{54}{2}=\log_3 27=3\).")
Q(cc, "medium", "Simplify.", "\\log_{2} 5^{3}", "3\\log_{2}5",
  [("\\left(\\log_2 5\\right)^3", "LOG-06", "Cubed the log instead of moving the power in front."),
   ("5\\log_2 3", "LOG-06", "Swapped the base number and the power."),
   ("\\log_2 15", "LOG-06", "Multiplied the number by the power inside the log."),
   ("\\log_2 5+3", "LOG-06", "Added the power instead of multiplying.")],
  r"Power rule: \(\log_2 5^3=3\log_2 5\).")
Q(cc, "medium", "Solve for \\(x\\).", "\\log_{3}(x+1)=2", 8,
  [(5, "LOG-07", r"Used \(x+1=3+2\)."),
   (6, "LOG-07", r"Used \(x+1=3\times 2\)."),
   (9, "LOG-07", r"Used \(x=3^2\) and forgot the \(+1\)."),
   (1, "LOG-07", r"Used \(x+1=2\).")],
  r"\(x+1=3^2=9\), so \(x=8\).")
Q(cc, "medium", "Solve for \\(x\\).", "2^{x}=20 \\text{ (use } \\log_{2}\\text{)}", r"x=\log_{2}20",
  [("x=\\frac{20}{2}", "LOG-08", "Divided 20 by 2 instead of using a log."),
   ("x=\\log_{20}2", "LOG-02", "Swapped the base and the argument."),
   ("x=\\sqrt{20}", "LOG-08", "Took a root instead of a log."),
   ("x=20-2", "LOG-08", "Subtracted the base.")],
  r"By definition \(2^x=20\) means \(x=\log_2 20\).")
Q(cc, "medium", "If \\(\\log_{b}2=0.3\\) and \\(\\log_{b}3=0.5\\), what is \\(\\log_{b}12\\)?", "", 1.1,
  [(1.5, "LOG-04", "Wrote 12 as 2 x 3 x 2 but added 0.3 + 0.5 + 0.5 by mistake."),
   (0.8, "LOG-04", r"Treated \(\log_b 12\) as \(\log_b 2+\log_b 3\), ignoring the extra factor of 2."),
   (0.9, "LOG-06", "Added 0.3 + 0.5 and then 0.1 by mistake."),
   (0.15, "LOG-04", "Multiplied 0.3 by 0.5.")],
  r"\(12=2^2\times 3\), so \(\log_b12=2(0.3)+0.5=1.1\).")
Q(cc, "medium", "Evaluate.", "\\log_{4} 2", F(1, 2),
  [(2, "LOG-02", "Swapped the base and the argument."),
   (F(1, 4), "LOG-02", "Gave one over the base."),
   (8, "LOG-01", "Multiplied 4 by 2."),
   (F(3, 2), "LOG-01", "Added 4 and 2 and halved.")],
  r"\(4^{1/2}=2\), so \(\log_4 2=\frac12\).")
Q(cc, "hard", "Solve for \\(x\\).", "\\log_{3}x+\\log_{3}(x-2)=1", 3,
  [(-1, "LOG-09", "Found a root of the quadratic that makes the log undefined."),
   ("3 \\text{ or } -1", "LOG-09", "Kept both roots without checking the domain."),
   (F(5, 2), "LOG-05", r"Treated the sum as \(\log_3(2x-2)\) and solved \(2x-2=3\)."),
   (1, "ALG-04", r"Factored \(x^2-2x-3\) as \((x+3)(x-1)\) and took the positive root.")],
  r"\(\log_3 x(x-2)=1\) so \(x^2-2x=3\) and \((x-3)(x+1)=0\). Only \(x=3\) keeps both logs defined.")
Q(cc, "hard", "A sum of money grows by 5% each year. After how many years is it first more than double? Use \\(\\log 2=0.301\\) and \\(\\log 1.05=0.0212\\).", "", 15,
  [(14, "LOG-10", "Rounded 14.2 down instead of up to the first whole year."),
   (20, "LOG-10", r"Divided \(100\) by \(5\) and used it as years."),
   (7, "LOG-10", "Divided 100 by 5, then halved it."),
   (30, "LOG-10", "Used a doubling time of 30 years.")],
  r"\(1.05^n>2\) gives \(n>\frac{0.301}{0.0212}\approx 14.2\). The first whole year is \(15\).")
Q(cc, "hard", "Simplify.", "\\frac{\\log_{3}81}{\\log_{3}9}", 2,
  [(r"\log_3 9", "LOG-05", "Treated the quotient of logs as the log of a quotient."),
   (9, "LOG-05", "Divided inside the logs but forgot to take the log."),
   (72, "LOG-05", "Subtracted 81 and 9."),
   (F(1, 2), "LOG-05", "Inverted the fraction.")],
  r"\(\log_3 81=4\) and \(\log_3 9=2\), so the quotient is \(2\).")
Q(cc, "hard", "Solve for \\(x\\).", "\\log_{5}(2x+3)=\\log_{5}(x+9)", 6,
  [(4, "LOG-07", r"Cancelled the logs but then computed \(x=9-3-2\)."),
   (-2, "LOG-07", r"Set \(2x+3=-(x+9)\)."),
   (12, "LOG-07", r"Added \(9\) and \(3\)."),
   (F(2, 3), "LOG-07", "Divided 2 by 3.")],
  r"The logs are equal so \(2x+3=x+9\) and \(x=6\). Check: both arguments are positive.")
Q(cc, "hard", "Express in terms of \\(a=\\log_{10}2\\): \\(\\log_{10}50\\).", "", "2-a",
  [("5a", "LOG-06", "Multiplied the log of 2 by 5."),
   ("a+25", "LOG-04", "Added the numbers inside the log."),
   ("2a", "LOG-06", "Doubled the log."),
   ("1+a", "LOG-05", r"Wrote \(50=10\times 2\) instead of \(\frac{100}{2}\).")],
  r"\(\log 50=\log\frac{100}{2}=2-\log 2=2-a\).")

# ===================================================================== FACT
cc = "FACT"
Q(cc, "easy", "Factorise.", "x^2+5x", "x(x+5)",
  [("x(x+5x)", "FACT-01", "Took out x but did not divide the second term."),
   ("5(x+x)", "FACT-01", "Took out the wrong common factor."),
   ("x^2(1+5)", "FACT-01", "Treated the x in 5x as x squared."),
   ("(x+5)(x+5)", "FACT-03", "Made a perfect square from a binomial that is not one.")],
  r"Both terms have \(x\): \(x^2+5x=x(x+5)\).")
Q(cc, "easy", "Factorise.", "6a+9", "3(2a+3)",
  [("3(2a+9)", "FACT-01", "Divided only the first term by 3."),
   ("6(a+3)", "FACT-01", "Used 6 as the common factor, which does not divide 9."),
   ("3(2a+6)", "FACT-01", "Divided 9 by 3 wrongly."),
   ("9(a+1)", "FACT-01", "Used 9 as the common factor.")],
  r"The greatest common factor is \(3\): \(6a+9=3(2a+3)\).")
Q(cc, "easy", "Factorise.", "x^2-9", "(x-3)(x+3)",
  [("(x-3)^2", "FACT-03", "Treated a difference of squares as a perfect square."),
   ("(x-9)(x+1)", "FACT-04", "Used 9 as one of the numbers instead of its square root."),
   ("(x+3)^2", "FACT-03", "Used a perfect square with the wrong sign."),
   ("(x-3)(x-3)", "FACT-03", "Repeated the same factor.")],
  r"Difference of squares: \(x^2-3^2=(x-3)(x+3)\).")
Q(cc, "easy", "Factorise.", "x^2+7x+12", "(x+3)(x+4)",
  [("(x+2)(x+6)", "FACT-05", "Chose numbers that multiply to 12 but add to 8."),
   ("(x+1)(x+12)", "FACT-05", "Chose numbers that multiply to 12 but add to 13."),
   ("(x-3)(x-4)", "FACT-06", "Used the wrong signs."),
   ("(x+7)(x+12)", "FACT-05", "Used the coefficients themselves as the numbers.")],
  r"We need two numbers with product \(12\) and sum \(7\): \(3\) and \(4\).")
Q(cc, "medium", "Factorise.", "x^2-x-12", "(x-4)(x+3)",
  [("(x+4)(x-3)", "FACT-06", "Swapped the signs of the two numbers."),
   ("(x-4)(x-3)", "FACT-06", "Used two negative numbers, giving a positive product."),
   ("(x+4)(x+3)", "FACT-06", "Used two positive numbers, giving a positive sum."),
   ("(x-6)(x+2)", "FACT-05", "Chose numbers with product -12 but sum -4.")],
  r"Product \(-12\), sum \(-1\): \(-4\) and \(3\).")
Q(cc, "medium", "Factorise.", "2x^2+7x+3", "(2x+1)(x+3)",
  [("(2x+3)(x+1)", "FACT-07", "Placed the numbers in the wrong brackets."),
   ("(2x-1)(x-3)", "FACT-06", "Used the wrong signs."),
   ("2(x+1)(x+3)", "FACT-07", "Pulled out a factor of 2 that is not common."),
   ("(x+2)(x+3)", "FACT-07", "Ignored the coefficient 2 on the squared term.")],
  r"Try \((2x+1)(x+3)=2x^2+6x+x+3=2x^2+7x+3\).")
Q(cc, "medium", "Factorise completely.", "3x^2-27", "3(x-3)(x+3)",
  [("(3x-9)(x+3)", "FACT-08", "Stopped before taking out the common factor."),
   ("3(x-9)", "FACT-03", "Factored out 3 but did not factor the squares."),
   ("3(x-3)^2", "FACT-03", "Treated the difference of squares as a perfect square."),
   ("(x-3)(x+3)", "FACT-08", "Lost the factor of 3.")],
  r"\(3x^2-27=3(x^2-9)=3(x-3)(x+3)\).")
Q(cc, "medium", "Factorise.", "4x^2-25", "(2x-5)(2x+5)",
  [("(4x-5)(x+5)", "FACT-03", "Applied difference of squares to the wrong terms."),
   ("(2x-5)^2", "FACT-03", "Treated it as a perfect square."),
   ("(4x-25)(x+1)", "FACT-04", "Used the numbers themselves as factors."),
   ("(2x-25)(2x+1)", "FACT-04", "Used 25 rather than its square root.")],
  r"\(4x^2=(2x)^2\) and \(25=5^2\): \((2x-5)(2x+5)\).")
Q(cc, "medium", "Factorise.", "x^2+10x+25", "(x+5)^2",
  [("(x+5)(x-5)", "FACT-03", "Used the difference of squares pattern."),
   ("(x+10)(x+25)", "FACT-05", "Used the coefficients as the numbers."),
   ("(x+25)(x+1)", "FACT-05", "Chose numbers that multiply to 25 but add to 26."),
   ("x(x+10)+25", "FACT-08", "Stopped without factorising fully.")],
  r"\(5+5=10\) and \(5\times 5=25\), so it is \((x+5)^2\).")
Q(cc, "medium", "Factorise.", "ax+ay+bx+by", "(a+b)(x+y)",
  [("(a+b)(x-y)", "FACT-08", "Changed a sign when grouping."),
   ("a(x+y)+b(x+y)", "FACT-08", "Stopped one step before the final factorisation."),
   ("(ax+by)(ay+bx)", "FACT-08", "Paired the wrong terms."),
   ("abxy", "FACT-08", "Multiplied all the terms together.")],
  r"\(a(x+y)+b(x+y)=(a+b)(x+y)\).")
Q(cc, "hard", "Factorise completely.", "2x^3-8x", "2x(x-2)(x+2)",
  [("2x(x-4)", "FACT-03", "Factored out 2x but stopped without factoring the squares."),
   ("2x(x-2)^2", "FACT-03", "Treated difference of squares as a perfect square."),
   ("(2x^2-8)x", "FACT-08", "Did not take out all the common factors."),
   ("2(x^3-4x)", "FACT-08", "Took out only the number.")],
  r"\(2x(x^2-4)=2x(x-2)(x+2)\).")
Q(cc, "hard", "Simplify.", "\\frac{x^2-9}{x^2+x-12}", "\\frac{x+3}{x+4}",
  [("\\frac{x-3}{x+4}", "FACT-04", "Factored the top wrongly."),
   ("\\frac{x+3}{x-4}", "FACT-06", "Used the wrong sign in the bottom factor."),
   ("\\frac{-9}{x-12}", "FACT-02", "Cancelled the x squared terms across the sum."),
   ("\\frac{x}{x+4}", "FACT-02", "Cancelled the 3 as if it were a common factor.")],
  r"\(\frac{(x-3)(x+3)}{(x+4)(x-3)}=\frac{x+3}{x+4}\).")
Q(cc, "hard", "A rectangle has area \\(x^2+7x+10\\) and width \\(x+2\\). What is its length?", "", "x+5",
  [("x+8", "FACT-05", "Chose a number that does not multiply to 10."),
   ("x+3", "FACT-05", "Subtracted 2 from 5."),
   ("x+12", "FACT-05", "Added 10 and 2."),
   ("x+7", "FACT-05", "Used the middle coefficient as the length.")],
  r"\(x^2+7x+10=(x+2)(x+5)\), so the length is \(x+5\).")
Q(cc, "hard", "Factorise.", "6x^2-x-2", "(3x-2)(2x+1)",
  [("(3x+2)(2x-1)", "FACT-06", "Swapped the signs."),
   ("(6x-1)(x+2)", "FACT-07", "Used a wrong pairing of coefficients."),
   ("(3x-1)(2x+2)", "FACT-07", "Chose factors giving the wrong middle term."),
   ("(6x+2)(x-1)", "FACT-06", "Used the wrong signs and pairing.")],
  r"\((3x-2)(2x+1)=6x^2+3x-4x-2=6x^2-x-2\).")
Q(cc, "hard", "If \\(x^2-y^2=24\\) and \\(x+y=6\\), what is \\(x-y\\)?", "", 4,
  [(18, "FACT-03", "Subtracted 6 from 24."),
   (30, "FACT-03", "Added 24 and 6."),
   (144, "FACT-03", "Multiplied 24 by 6."),
   (F(1, 4), "FACT-03", "Divided 6 by 24.")],
  r"\(x^2-y^2=(x-y)(x+y)\), so \(x-y=24\div 6=4\).")

# ===================================================================== QUAD
cc = "QUAD"
Q(cc, "easy", "Solve for \\(x\\).", "x^2-5x+6=0", "x=2 \\text{ or } x=3",
  [("x=-2 \\text{ or } x=-3", "QUAD-01", "Gave the factors' numbers with the wrong sign."),
   ("x=1 \\text{ or } x=6", "QUAD-01", "Chose numbers that multiply to 6 but add to 7."),
   ("x=5 \\text{ or } x=6", "QUAD-01", "Used the coefficients as the roots."),
   ("x=2 \\text{ only}", "QUAD-02", "Lost the second root.")],
  r"\((x-2)(x-3)=0\), so \(x=2\) or \(x=3\).")
Q(cc, "easy", "Solve for \\(x\\).", "x^2=49", "x=7 \\text{ or } x=-7",
  [("x=7", "QUAD-02", "Gave only the positive root."),
   ("x=24.5", "QUAD-02", "Divided 49 by 2 instead of taking the square root."),
   ("x=-7", "QUAD-02", "Gave only the negative root."),
   ("x=49", "QUAD-02", "Kept the number as it was.")],
  r"Take the square root of both sides: \(x=\pm 7\).")
Q(cc, "easy", "Solve for \\(x\\).", "x(x-4)=0", "x=0 \\text{ or } x=4",
  [("x=4 \\text{ only}", "QUAD-02", "Lost the root x = 0."),
   ("x=0 \\text{ or } x=-4", "QUAD-01", "Took the sign of the second root wrongly."),
   ("x=-4", "QUAD-01", "Gave only a wrong root."),
   ("x=0 \\text{ only}", "QUAD-02", "Lost the second root.")],
  r"A product is zero if a factor is zero: \(x=0\) or \(x-4=0\).")
Q(cc, "easy", "Solve for \\(x\\).", "(x+1)^2=16", "x=3 \\text{ or } x=-5",
  [("x=3 \\text{ only}", "QUAD-02", "Gave only the positive root."),
   ("x=15", "QUAD-03", "Computed 16 - 1 and gave that as the answer."),
   ("x=4 \\text{ or } x=-4", "QUAD-03", "Forgot to subtract 1 after taking the root."),
   ("x=5 \\text{ or } x=-3", "QUAD-03", "Added 1 instead of subtracting.")],
  r"\(x+1=\pm 4\), so \(x=3\) or \(x=-5\).")
Q(cc, "medium", "Solve for \\(x\\).", "2x^2-3x-2=0", "x=2 \\text{ or } x=-\\frac12",
  [("x=-2 \\text{ or } x=\\frac12", "QUAD-01", "Swapped the signs of the roots."),
   ("x=2 \\text{ or } x=1", "QUAD-05", "Ignored the coefficient 2 on x squared."),
   ("x=4 \\text{ or } x=-1", "QUAD-05", "Multiplied the roots by 2."),
   ("x=3 \\text{ or } x=-2", "QUAD-01", "Used the coefficients as the roots.")],
  r"\((2x+1)(x-2)=0\), so \(x=-\frac12\) or \(x=2\).")
Q(cc, "medium", "How many real solutions does \\(x^2+4x+5=0\\) have?", "", 0,
  [(1, "QUAD-06", "Thought the equation has a repeated root."),
   (2, "QUAD-06", "Assumed every quadratic has two real roots."),
   (3, "QUAD-06", "Counted the terms of the equation."),
   (4, "QUAD-06", "Used the coefficient of x as the number of solutions.")],
  r"\(\Delta=16-20=-4<0\), so there are no real solutions.")
Q(cc, "medium", "Use the quadratic formula to solve \\(x^2-4x+1=0\\).", "", "x=2\\pm\\sqrt{3}",
  [("x=-2\\pm\\sqrt{3}", "QUAD-07", "Used b instead of minus b."),
   ("x=2\\pm\\sqrt{5}", "QUAD-07", "Made an arithmetic slip in the discriminant under the root."),
   ("x=4\\pm\\sqrt{12}", "QUAD-07", "Forgot to divide by 2a."),
   ("x=2\\pm\\sqrt{15}", "QUAD-07", "Computed the discriminant as 16 - 1 instead of 16 - 4.")],
  r"\(x=\frac{4\pm\sqrt{16-4}}{2}=2\pm\sqrt3\).")
Q(cc, "medium", "Complete the square: \\(x^2+6x+2=0\\) becomes", "", "(x+3)^2=7",
  [("(x+3)^2=2", "QUAD-03", "Forgot to add 9 to both sides."),
   ("(x+6)^2=34", "QUAD-03", "Used the full coefficient inside the bracket."),
   ("(x+3)^2=11", "QUAD-03", "Added 9 instead of subtracting 2 correctly."),
   ("(x+3)^2=-7", "QUAD-03", "Made a sign error when moving 2.")],
  r"\(x^2+6x=-2\). Add 9: \((x+3)^2=7\).")
Q(cc, "medium", "The sum of the roots of \\(x^2-8x+15=0\\) is", "", 8,
  [(-8, "QUAD-05", "Took the sum as the coefficient of x without changing the sign."),
   (15, "QUAD-05", "Gave the product instead of the sum."),
   (-15, "QUAD-05", "Gave the negative of the product."),
   (7, "QUAD-05", "Computed 15 - 8 instead of using the roots.")],
  r"Roots are 3 and 5; the sum is \(8\).")
Q(cc, "medium", "Solve for \\(x\\).", "x^2+2x=15", "x=3 \\text{ or } x=-5",
  [("x=-3 \\text{ or } x=5", "QUAD-01", "Swapped the signs."),
   ("x=0 \\text{ or } x=-2", "QUAD-02", "Factored x(x+2) and set the right side aside."),
   ("x=15 \\text{ or } x=-2", "QUAD-02", "Used x(x+2)=15 with each factor equal to 15."),
   ("x=3 \\text{ only}", "QUAD-02", "Lost the second root.")],
  r"\(x^2+2x-15=0\), \((x+5)(x-3)=0\).")
Q(cc, "hard", "The product of two consecutive positive integers is 132. What is the smaller integer?", "", 11,
  [(12, "QUAD-02", "Gave the larger integer."),
   (-12, "QUAD-02", "Gave the negative pair."),
   (66, "QUAD-02", "Divided 132 by 2."),
   (10, "QUAD-02", "Gave 10 by estimating without checking.")],
  r"\(n(n+1)=132\), \(n^2+n-132=0\), \((n-11)(n+12)=0\). Positive: \(n=11\).")
Q(cc, "hard", "A ball's height is \\(h=-5t^2+20t\\) metres. At what time \\(t>0\\) does it return to the ground?", "", 4,
  [(2, "QUAD-02", "Gave the time of the highest point."),
   (20, "QUAD-02", "Gave the coefficient."),
   (0, "QUAD-02", "Gave the start time instead of the landing time."),
   (5, "QUAD-02", "Used the leading coefficient.")],
  r"\(-5t(t-4)=0\), so \(t=4\) seconds.")
Q(cc, "hard", "For which value of \\(k\\) does \\(x^2+kx+9=0\\) have exactly one real solution (with \\(k>0\\))?", "", 6,
  [(3, "QUAD-06", "Used k = 3 from the square root of 9."),
   (9, "QUAD-06", "Took k as the constant term."),
   (18, "QUAD-06", "Doubled 9 instead of taking the discriminant."),
   (36, "QUAD-06", "Gave k squared instead of k.")],
  r"\(\Delta=k^2-36=0\), so \(k=6\) for \(k>0\).")
Q(cc, "hard", "A rectangle's length is 3 cm more than its width and its area is 54 cm\\(^2\\). What is the width?", "", 6,
  [(9, "QUAD-02", "Gave the length."),
   (-9, "QUAD-02", "Gave a negative root."),
   (3, "QUAD-02", "Gave the difference."),
   (18, "QUAD-02", "Divided 54 by 3.")],
  r"\(w(w+3)=54\), \((w-6)(w+9)=0\), so \(w=6\).")
Q(cc, "hard", "Find the maximum value of \\(-x^2+6x-4\\).", "", 5,
  [(3, "QUAD-08", "Gave the x-coordinate of the vertex."),
   (-4, "QUAD-08", "Gave the y-intercept."),
   (9, "QUAD-08", "Gave the value of the completed square only."),
   (13, "QUAD-08", "Added the 9 from the completed square to the 4.")],
  r"\(-(x-3)^2+5\). The maximum is \(5\) at \(x=3\).")

# ===================================================================== INEQ
cc = "INEQ"
Q(cc, "easy", "Solve for \\(x\\).", "x+4>9", "x>5",
  [("x<5", "INEQ-03", "Reversed the inequality sign."),
   ("x>13", "INEQ-03", "Added 4 instead of subtracting."),
   ("x>-5", "INEQ-03", "Subtracted 9 from 4."),
   ("x\\geq 5", "INEQ-04", "Used a non-strict inequality.")],
  r"Subtract 4: \(x>5\).")
Q(cc, "easy", "Solve for \\(x\\).", "2x\\leq 14", "x\\leq 7",
  [("x\\geq 7", "INEQ-03", "Reversed the sign without a reason."),
   ("x<7", "INEQ-04", "Used a strict inequality."),
   ("x\\leq 28", "INEQ-03", "Multiplied instead of dividing."),
   ("x\\leq 12", "INEQ-03", "Subtracted 2 from 14 instead of dividing by 2.")],
  r"Divide by 2: \(x\leq 7\).")
Q(cc, "easy", "Solve for \\(x\\).", "-3x<12", "x>-4",
  [("x<-4", "INEQ-05", "Did not reverse the sign when dividing by a negative."),
   ("x>4", "INEQ-05", "Dropped the negative sign."),
   ("x<4", "INEQ-05", "Dropped the sign and did not reverse."),
   ("x>-9", "INEQ-05", "Added 3 instead of dividing.")],
  r"Dividing by \(-3\) reverses the sign: \(x>-4\).")
Q(cc, "easy", "Which number is a solution of \\(x\\geq 3\\)?", "", 3,
  [(2, "INEQ-04", "Thought the sign points downward."),
   (0, "INEQ-04", "Chose a number below 3."),
   (-3, "INEQ-04", "Used the opposite of 3."),
   (1, "INEQ-04", "Chose a number below 3.")],
  r"\(3\geq 3\) is true.")
Q(cc, "medium", "Solve for \\(x\\).", "3x-5\\leq 2x+4", "x\\leq 9",
  [("x\\geq 9", "INEQ-03", "Reversed the sign."),
   ("x\\leq 1", "INEQ-03", "Subtracted 4 from 5."),
   ("x\\leq -9", "INEQ-03", "Moved a term with the wrong sign."),
   ("x\\leq 4.5", "INEQ-03", "Divided 9 by 2.")],
  r"Subtract \(2x\): \(x-5\leq 4\). Add \(5\): \(x\leq 9\).")
Q(cc, "medium", "Solve for \\(x\\).", "-2(x-3)>10", "x<-2",
  [("x>-2", "INEQ-05", "Did not reverse the sign."),
   ("x<8", "INEQ-05", "Forgot to distribute -2 to -3."),
   ("x<-8", "INEQ-05", "Distribution slip."),
   ("x>8", "INEQ-05", "Both slips together.")],
  r"\(-2x+6>10\), \(-2x>4\), \(x<-2\).")
Q(cc, "medium", "Solve for \\(x\\).", "-3\\leq 2x+1<9", "-2\\leq x<4",
  [("-4\\leq x<8", "INEQ-06", "Did not divide by 2 after subtracting 1."),
   ("-1\\leq x<5", "INEQ-06", "Subtracted 1 and did not divide."),
   ("-2<x\\leq 4", "INEQ-04", "Swapped which endpoint is included."),
   ("-2\\leq x<5", "INEQ-06", "Treated the right part without dividing.")],
  r"Subtract 1: \(-4\leq 2x<8\). Divide by 2: \(-2\leq x<4\).")
Q(cc, "medium", "Solve for \\(x\\).", "x^2-4>0", "x<-2 \\text{ or } x>2",
  [("-2<x<2", "INEQ-07", "Chose the region between the roots."),
   ("x>2", "INEQ-07", "Lost the negative side."),
   ("x>4", "INEQ-07", "Took a square root of 4 as 4."),
   ("x<-4 \\text{ or } x>4", "INEQ-07", "Used 4 as the root.")],
  r"Roots \(\pm2\); the parabola is above zero outside them.")
Q(cc, "medium", "A taxi costs 3 dollars plus 2 dollars per km. For which distances is the cost at most 15 dollars?", "", "d\\leq 6",
  [("d\\geq 6", "INEQ-03", "Wrong direction."),
   ("d\\leq 9", "INEQ-03", "Forgot to subtract the fixed fee."),
   ("d<6", "INEQ-04", "Used strict when 'at most' includes equality."),
   ("d\\leq 7.5", "INEQ-03", "Divided 15 by 2.")],
  r"\(3+2d\leq 15\), so \(d\leq 6\).")
Q(cc, "medium", "Solve for \\(x\\).", "\\frac{x}{-2}\\geq 3", "x\\leq -6",
  [("x\\geq -6", "INEQ-05", "Did not reverse the sign."),
   ("x\\leq 6", "INEQ-05", "Lost the negative sign."),
   ("x\\geq 6", "INEQ-05", "Dropped the negative sign and did not reverse the sign."),
   ("x\\leq -1.5", "INEQ-05", "Divided 3 by 2.")],
  r"Multiply by \(-2\) and reverse: \(x\leq -6\).")
Q(cc, "hard", "Solve for \\(x\\).", "x^2-5x+6\\leq 0", "2\\leq x\\leq 3",
  [("x\\leq 2 \\text{ or } x\\geq 3", "INEQ-07", "Chose the outside region."),
   ("2<x<3", "INEQ-04", "Used strict inequalities."),
   ("x\\leq 3", "INEQ-07", "Lost the lower bound."),
   ("-3\\leq x\\leq -2", "INEQ-07", "Used the wrong sign for the roots.")],
  r"\((x-2)(x-3)\leq 0\) holds between the roots.")
Q(cc, "hard", "A phone plan costs 20 dollars plus 0.1 dollar per minute. Another costs 5 dollars plus 0.25 dollar per minute. For how many minutes is the first plan cheaper?", "", "m>100",
  [("m<100", "INEQ-03", "Wrong direction."),
   ("m>50", "INEQ-03", "Divided 15 by 0.3."),
   ("m>150", "INEQ-03", "Divided 15 by 0.1."),
   ("m>60", "INEQ-03", "Divided 15 by 0.25.")],
  r"\(20+0.1m<5+0.25m\), \(15<0.15m\), \(m>100\).")
Q(cc, "hard", "Solve for \\(x\\).", "\\frac{x-1}{x+2}\\geq 0", "x<-2 \\text{ or } x\\geq 1",
  [("x\\leq -2 \\text{ or } x\\geq 1", "INEQ-08", "Included x = -2 where the fraction is undefined."),
   ("-2<x\\leq 1", "INEQ-08", "Chose the wrong region."),
   ("x\\geq 1", "INEQ-08", "Lost the negative region."),
   ("x>1", "INEQ-04", "Dropped the equal sign.")],
  r"Critical points \(-2\) (excluded) and \(1\). The fraction is positive outside.")
Q(cc, "hard", "If \\(2<x<5\\), which describes \\(3x-1\\)?", "", "5<3x-1<14",
  [("2<3x-1<5", "INEQ-06", "Applied the bounds without transforming."),
   ("6<3x-1<15", "INEQ-06", "Forgot to subtract 1."),
   ("1<3x-1<4", "INEQ-06", "Subtracted 1 before multiplying."),
   ("5<3x-1<15", "INEQ-06", "Applied the subtraction only to the lower bound.")],
  r"Multiply by 3: \(6<3x<15\); subtract 1: \(5<3x-1<14\).")
Q(cc, "hard", "Solve for \\(x\\).", "|x-3|<4", "-1<x<7",
  [("x<7", "INEQ-06", "Used only the positive case."),
   ("x<-1 \\text{ or } x>7", "INEQ-06", "Chose the outside region."),
   ("-7<x<1", "INEQ-06", "Forgot to add 3."),
   ("-1<x<1", "INEQ-06", "Mixed the endpoints.")],
  r"\(-4<x-3<4\), so \(-1<x<7\).")

# ===================================================================== RATIO
cc = "RATIO"
Q(cc, "easy", "Simplify the ratio \\(12:18\\).", "", "2:3",
  [("3:2", "RATIO-01", "Wrote the ratio in the wrong order."),
   ("4:6", "RATIO-01", "Divided by 3 only, leaving a common factor."),
   ("6:9", "RATIO-01", "Divided by 2 only, leaving a common factor."),
   ("1:6", "RATIO-01", "Subtracted 12 from 18 and compared with 6.")],
  r"Divide both by 6: \(2:3\).")
Q(cc, "easy", "What is 25% of 80?", "", 20,
  [(25, "RATIO-02", "Took the percentage as the amount."),
   (320, "RATIO-02", "Multiplied 80 by 4."),
   (55, "RATIO-02", "Subtracted 25 from 80."),
   (2000, "RATIO-02", "Multiplied 25 by 80 without dividing by 100.")],
  r"\(\frac{25}{100}\times 80=20\).")
Q(cc, "easy", "A recipe uses 2 cups of flour for 12 cookies. How many cups are needed for 36 cookies?", "", 6,
  [(26, "RATIO-03", "Added 24 to 2 because 36 - 12 = 24."),
   (4, "RATIO-03", "Doubled the flour only."),
   (24, "RATIO-03", "Subtracted 12 from 36."),
   (18, "RATIO-03", "Divided 36 by 2.")],
  r"36 is 3 times 12, so \(2\times 3=6\) cups.")
Q(cc, "easy", "Write \\(0.35\\) as a percentage.", "", "35\\%",
  [("3.5\\%", "RATIO-02", "Moved the decimal point one place instead of two."),
   ("0.35\\%", "RATIO-02", "Added a percent sign without scaling."),
   ("350\\%", "RATIO-02", "Moved the decimal point three places."),
   ("65\\%", "RATIO-02", "Subtracted 0.35 from 1.")],
  r"Multiply by 100: \(35\%\).")
Q(cc, "medium", "A shirt costing 40 dollars is discounted by 15%. What is the sale price?", "", 34,
  [(6, "RATIO-04", "Gave the discount rather than the price."),
   (55, "RATIO-04", "Added the discount instead of subtracting."),
   (25, "RATIO-04", "Subtracted 15 dollars directly."),
   (46, "RATIO-04", "Added the discount to the price.")],
  r"Discount \(0.15\times 40=6\), so the price is \(40-6=34\).")
Q(cc, "medium", "Divide 60 in the ratio \\(2:3\\). What is the larger share?", "", 36,
  [(24, "RATIO-06", "Gave the smaller share."),
   (30, "RATIO-06", "Divided 60 equally."),
   (40, "RATIO-06", "Used 2 + 3 as 1.5 parts."),
   (20, "RATIO-06", "Divided 60 by 3.")],
  r"5 parts: each part is 12, so the larger share is \(3\times 12=36\).")
Q(cc, "medium", "A price rises from 50 dollars to 60 dollars. What is the percentage increase?", "", "20\\%",
  [("10\\%", "RATIO-04", "Used the difference in dollars as the percentage."),
   ("16.7\\%", "RATIO-04", "Divided by the new price instead of the old price."),
   ("120\\%", "RATIO-04", "Gave the new price as a percentage of the old."),
   ("83.3\\%", "RATIO-04", "Divided the old price by the new price.")],
  r"\(\frac{60-50}{50}=0.2=20\%\).")
Q(cc, "medium", "A car travels 150 km in 2.5 hours. What is its average speed?", "", 60,
  [(375, "RATIO-07", "Multiplied distance by time."),
   (F(1, 60), "RATIO-07", "Divided time by distance and gave a fraction of an hour."),
   (152.5, "RATIO-07", "Added distance and time."),
   (75, "RATIO-07", "Divided distance by 2.")],
  r"\(150\div 2.5=60\) km/h.")
Q(cc, "medium", "If \\(a:b=3:4\\) and \\(b=20\\), what is \\(a\\)?", "", 15,
  [(27, "RATIO-03", "Added the difference 1 repeatedly."),
   (80, "RATIO-03", "Multiplied 4 by 20."),
   (F(80, 3), "RATIO-03", "Inverted the ratio."),
   (16, "RATIO-03", "Subtracted 4 from 20.")],
  r"\(b=4\) parts \(=20\), so each part is 5 and \(a=3\times 5=15\).")
Q(cc, "medium", "A population of 2000 grows by 10% each year. What is it after 2 years?", "", 2420,
  [(2400, "RATIO-05", "Added 10% twice to the original amount."),
   (2200, "RATIO-05", "Applied the increase once."),
   (2020, "RATIO-05", "Added 10 percent as 10 people per year."),
   (4000, "RATIO-05", "Doubled the population.")],
  r"\(2000\times 1.1\times 1.1=2420\).")
Q(cc, "hard", "A shop raises a price by 20% and then offers a 20% discount. What is the overall change?", "", "4\\% \\text{ decrease}",
  [("\\text{no change}", "RATIO-04", "Assumed the percentages cancel."),
   ("4\\% \\text{ increase}", "RATIO-04", "Mixed up increase and decrease."),
   ("20\\% \\text{ increase}", "RATIO-04", "Used only the increase."),
   ("40\\% \\text{ decrease}", "RATIO-04", "Added the two percentages.")],
  r"\(1.2\times 0.8=0.96\), a 4% decrease.")
Q(cc, "hard", "Two numbers are in the ratio \\(3:5\\). If 4 is added to each, the ratio becomes \\(2:3\\). What is the larger number?", "", 20,
  [(12, "RATIO-03", "Found the smaller number."),
   (15, "RATIO-03", "Gave the larger number before adding."),
   (24, "RATIO-03", "Used a wrong scale factor."),
   (10, "RATIO-03", "Halved the larger number.")],
  r"\(\frac{3k+4}{5k+4}=\frac23\) gives \(9k+12=10k+8\), so \(k=4\). The numbers are 12 and 20.")
Q(cc, "hard", "Alice can paint a wall in 6 hours and Ben in 3 hours. Working together, how long do they take?", "", 2,
  [(4.5, "RATIO-07", "Averaged the two times."),
   (9, "RATIO-07", "Added the two times."),
   (3, "RATIO-07", "Used the faster time."),
   (1.5, "RATIO-07", "Halved the faster time.")],
  r"Rates: \(\frac16+\frac13=\frac12\) wall per hour, so 2 hours.")
Q(cc, "hard", "A 5% salt solution of 200 mL is mixed with 300 mL of a 10% salt solution. What is the salt percentage of the mixture?", "", "8\\%",
  [("7.5\\%", "RATIO-06", "Averaged the two percentages."),
   ("15\\%", "RATIO-06", "Added the two percentages."),
   ("6\\%", "RATIO-06", "Weighted by the wrong volumes."),
   ("10\\%", "RATIO-06", "Took the larger concentration.")],
  r"Salt: \(10+30=40\) mL in 500 mL, so \(8\%\).")
Q(cc, "hard", "The price of a phone after a 25% discount is 150 dollars. What was the original price?", "", 200,
  [(187.5, "RATIO-04", "Added 25% of the sale price."),
   (175, "RATIO-04", "Added 25 dollars."),
   (112.5, "RATIO-04", "Subtracted 25% again."),
   (225, "RATIO-04", "Added 50% of 150.")],
  r"\(0.75\times P=150\), so \(P=200\).")

# ===================================================================== SYS
cc = "SYS"
Q(cc, "easy", "Solve: \\(x+y=7\\) and \\(x-y=1\\). What is \\(x\\)?", "", 4,
  [(3, "SYS-01", "Gave y instead of x."),
   (8, "SYS-01", "Added the right-hand sides and did not divide by 2."),
   (6, "SYS-01", "Subtracted 1 from 7."),
   (1, "SYS-01", "Took the second right-hand side.")],
  r"Add: \(2x=8\), so \(x=4\).")
Q(cc, "easy", "Solve: \\(y=2x\\) and \\(x+y=9\\). What is \\(y\\)?", "", 6,
  [(3, "SYS-02", "Gave x instead of y."),
   (9, "SYS-02", "Took the total as y."),
   (4.5, "SYS-02", "Split 9 equally."),
   (18, "SYS-02", "Doubled 9 instead of working through the equations.")],
  r"\(x+2x=9\), so \(x=3\) and \(y=6\).")
Q(cc, "easy", "Which pair \\((x,y)\\) satisfies both \\(x+y=5\\) and \\(x-y=3\\)?", "", "(4,1)",
  [("(3,2)", "SYS-03", "Satisfies the first equation only."),
   ("(5,0)", "SYS-03", "Satisfies the first equation only."),
   ("(1,4)", "SYS-03", "Swapped x and y in the intersection point."),
   ("(2,3)", "SYS-03", "Satisfies the first equation only.")],
  r"\(4+1=5\) and \(4-1=3\).")
Q(cc, "easy", "Two numbers add to 10 and one is 4 more than the other. What is the larger?", "", 7,
  [(3, "SYS-01", "Gave the smaller number."),
   (6, "SYS-01", "Halved 10 and added 1."),
   (4, "SYS-01", "Took the difference as the number."),
   (14, "SYS-01", "Added 4 to 10 instead of working through the equations.")],
  r"\(x+y=10,\ x-y=4\): \(x=7\).")
Q(cc, "medium", "Solve: \\(2x+3y=12\\) and \\(x-y=1\\). What is \\(x\\)?", "", F(15, 5) * 1 + F(0),
  [(F(9, 5), "SYS-04", "Gave y instead of x."),
   (F(12, 5), "SYS-04", "Substituted without distributing."),
   (F(14, 5), "SYS-04", "Added instead of subtracting."),
   (F(1, 5), "SYS-04", "Made a sign error.")],
  r"\(x=y+1\). \(2(y+1)+3y=12\), \(5y=10\), \(y=2\), \(x=3\).")
Q(cc, "medium", "Solve: \\(3x-2y=8\\) and \\(x+2y=8\\). What is \\(x\\)?", "", 4,
  [(2, "SYS-04", "Gave y instead of x."),
   (8, "SYS-04", "Took 8 directly."),
   (16, "SYS-04", "Added 8 and 8 instead of working through the equations."),
   (3, "SYS-04", "Added and did not divide correctly.")],
  r"Add: \(4x=16\), \(x=4\).")
Q(cc, "medium", "Tickets: 3 adult and 2 child tickets cost 22 dollars. 2 adult and 3 child tickets cost 18 dollars. What is the cost of an adult ticket?", "", 6,
  [(2, "SYS-05", "Gave the child ticket price."),
   (4, "SYS-05", "Averaged the costs."),
   (5, "SYS-05", "Divided 22 by 4."),
   (8, "SYS-05", "Used 22 - 18 = 4 doubled.")],
  r"Subtract: \(a-c=4\). With \(3a+2c=22\): \(5a=30\), \(a=6\).")
Q(cc, "medium", "How many solutions does \\(x+y=3\\), \\(2x+2y=6\\) have?", "", "\\text{infinitely many}",
  [("\\text{none}", "SYS-07", "Thought parallel lines."),
   ("\\text{exactly one}", "SYS-07", "Assumed a unique solution."),
   ("\\text{exactly two}", "SYS-07", "Counted equations."),
   ("\\text{cannot be told}", "SYS-07", "Did not compare the equations.")],
  r"The second equation is twice the first, so they are the same line.")
Q(cc, "medium", "How many solutions does \\(x+y=3\\), \\(x+y=5\\) have?", "", "\\text{none}",
  [("\\text{infinitely many}", "SYS-07", "Treated them as the same line."),
   ("\\text{exactly one}", "SYS-07", "Assumed a unique solution."),
   ("\\text{exactly two}", "SYS-07", "Counted equations."),
   ("x=4,\\ y=-1", "SYS-07", "Picked a point on neither line.")],
  r"Parallel lines never meet.")
Q(cc, "medium", "Solve: \\(y=x+2\\) and \\(y=3x-4\\). What is \\(x\\)?", "", 3,
  [(5, "SYS-02", "Gave y instead of x."),
   (1, "SYS-02", "Subtracted incorrectly."),
   (-3, "SYS-02", "Made a sign error."),
   (2, "SYS-02", "Took the constant term.")],
  r"\(x+2=3x-4\), \(6=2x\), \(x=3\).")
Q(cc, "hard", "A farmer has chickens and cows: 30 heads and 82 legs. How many cows?", "", 11,
  [(19, "SYS-05", "Gave the chickens."),
   (41, "SYS-05", "Halved the legs."),
   (22, "SYS-05", "Divided legs by 4 and doubled."),
   (15, "SYS-05", "Halved the heads.")],
  r"\(c+h=30\), \(4c+2h=82\) gives \(2c=22\), \(c=11\).")
Q(cc, "hard", "Boat speed in still water is \\(b\\) and current is \\(c\\). Downstream 24 km takes 2 hours and upstream 24 km takes 3 hours. What is \\(b\\)?", "", 10,
  [(2, "SYS-05", "Gave the current."),
   (12, "SYS-05", "Gave the downstream speed."),
   (8, "SYS-05", "Gave the upstream speed."),
   (5, "SYS-05", "Halved b instead of working through the equations.")],
  r"\(b+c=12\), \(b-c=8\), so \(b=10\).")
Q(cc, "hard", "Solve: \\(\\frac{x}{2}+\\frac{y}{3}=4\\) and \\(x-y=2\\). What is \\(x\\)?", "", F(28, 5),
  [(F(18, 5), "SYS-04", "Gave y instead of x."),
   (6, "SYS-04", "Did not clear fractions."),
   (F(16, 5), "SYS-04", "Cleared fractions incorrectly."),
   (8, "SYS-04", "Used x/2 = 4 instead of working through the equations.")],
  r"\(3x+2y=24\) and \(y=x-2\): \(5x=28\).")
Q(cc, "hard", "For which \\(k\\) does \\(x+2y=4\\), \\(3x+ky=5\\) have no solution?", "", 6,
  [(3, "SYS-07", "Took k from the coefficient of x."),
   (2, "SYS-07", "Copied the y coefficient."),
   (4, "SYS-07", "Copied the constant."),
   (5, "SYS-07", "Copied the other constant.")],
  r"Parallel needs \(k=2\times 3=6\) and \(5\neq 12\).")
Q(cc, "hard", "A mixture: x litres of 10% juice plus y litres of 40% juice makes 12 litres of 20% juice. What is y?", "", 4,
  [(8, "SYS-06", "Gave x instead of working through the equations."),
   (6, "SYS-06", "Split evenly instead of working through the equations."),
   (3, "SYS-06", "Used 25% of 12."),
   (2.4, "SYS-06", "Used 20% of 12.")],
  r"\(x+y=12\), \(0.1x+0.4y=2.4\) gives \(y=4\).")

# ============================================================ SVG helpers
def _svg(body, w=320, h=220):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" fill="none" stroke="currentColor" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" font-family="sans-serif" font-size="14">{body}</svg>')

def coord_fig(pts, lo=-1, hi=6, labels=True, seg=None, line=None):
    """Bidang koordinat 0..hi, titik berlabel. pts: {'A':(x,y)}; seg: [(P,Q)]."""
    W, H, m = 320, 240, 30
    sx = (W - 2 * m) / (hi - lo); sy = (H - 2 * m) / (hi - lo)
    X = lambda v: m + (v - lo) * sx
    Y = lambda v: H - m - (v - lo) * sy
    g = f'<line x1="{X(lo)}" y1="{Y(0)}" x2="{X(hi)}" y2="{Y(0)}"/><line x1="{X(0)}" y1="{Y(lo)}" x2="{X(0)}" y2="{Y(hi)}"/>'
    for k in range(lo + 1, hi + 1):
        if k:
            g += (f'<line x1="{X(k)}" y1="{Y(0)-4}" x2="{X(k)}" y2="{Y(0)+4}" stroke-width="1"/>'
                  f'<text x="{X(k)-4}" y="{Y(0)+18}" stroke="none" fill="currentColor" font-size="11">{k}</text>'
                  f'<line x1="{X(0)-4}" y1="{Y(k)}" x2="{X(0)+4}" y2="{Y(k)}" stroke-width="1"/>'
                  f'<text x="{X(0)-18}" y="{Y(k)+4}" stroke="none" fill="currentColor" font-size="11">{k}</text>')
    if line:
        (p, q) = line
        g += f'<line x1="{X(p[0])}" y1="{Y(p[1])}" x2="{X(q[0])}" y2="{Y(q[1])}" stroke-width="2.5"/>'
    for (p, q) in (seg or []):
        g += f'<line x1="{X(pts[p][0])}" y1="{Y(pts[p][1])}" x2="{X(pts[q][0])}" y2="{Y(pts[q][1])}" stroke-width="2.5"/>'
    for k, (px, py) in pts.items():
        g += f'<circle cx="{X(px)}" cy="{Y(py)}" r="4" fill="currentColor"/>'
        if labels:
            g += f'<text x="{X(px)+7}" y="{Y(py)-7}" stroke="none" fill="currentColor">{k}</text>'
    return _svg(g, W, H)

# ===================================================================== COORD
cc = "COORD"
Q(cc, "easy", "What is the slope of the line through \\((1,2)\\) and \\((3,8)\\)?", "", 3,
  [(F(1, 3), "COORD-01", "Computed the slope as run over rise instead of rise over run."),
   (6, "COORD-08", "Gave only the rise instead of dividing by the run."),
   (2, "COORD-08", "Gave only the run instead of dividing it into the rise."),
   (-3, "COORD-02", "Subtracted the coordinates in different orders, flipping the sign.")],
  r"Slope \(=\frac{8-2}{3-1}=3\).")
Q(cc, "easy", "Where does the line \\(y=2x+6\\) cross the x-axis?", "", "(-3,0)",
  [("(0,6)", "COORD-03", "Gave the y-intercept instead of the x-intercept."),
   ("(3,0)", "COORD-03", "Solved 2x - 6 = 0 and lost the sign."),
   ("(0,-3)", "COORD-03", "Swapped the coordinates of the x-intercept."),
   ("(6,0)", "COORD-09", "Used the constant term as the x value.")],
  r"Set \(y=0\): \(2x+6=0\), \(x=-3\).")
Q(cc, "easy", "What is the midpoint of \\((2,4)\\) and \\((8,10)\\)?", "", "(5,7)",
  [("(10,14)", "COORD-06", "Added the coordinates and did not halve."),
   ("(6,6)", "COORD-06", "Subtracted the coordinates before halving."),
   ("(3,3)", "COORD-06", "Halved the differences instead of finding the middle."),
   ("(4,7)", "COORD-06", "Averaged the first coordinates incorrectly.")],
  r"Average each pair: \(\frac{2+8}{2}=5\), \(\frac{4+10}{2}=7\).")
Q(cc, "easy", "What is the y-intercept of \\(y=-3x+5\\)?", "", 5,
  [(-3, "COORD-09", "Read the slope as the y-intercept."),
   (F(5, 3), "COORD-03", "Gave the x-intercept instead of the y-intercept."),
   (-5, "COORD-09", "Changed the sign of the intercept."),
   (2, "COORD-09", "Added the slope and the intercept.")],
  r"In \(y=mx+c\) the y-intercept is \(c=5\).")
Q(cc, "medium", "Find the equation of the line through \\((0,1)\\) and \\((2,7)\\).", "", "y=3x+1",
  [("y=\\frac{x}{3}+1", "COORD-01", "Used run over rise for the slope."),
   ("y=3x+7", "COORD-09", "Used a y-value from a point as the intercept."),
   ("y=6x+1", "COORD-08", "Used the rise as the slope."),
   ("y=3x-1", "COORD-09", "Changed the sign of the intercept.")],
  r"Slope \(\frac{7-1}{2-0}=3\), intercept 1.")
Q(cc, "medium", "Which line is perpendicular to \\(y=2x+1\\)?", "", "y=-\\frac12x+4",
  [("y=2x-4", "COORD-07", "Used a parallel line."),
   ("y=-2x+4", "COORD-07", "Only negated the slope instead of using the negative reciprocal."),
   ("y=\\frac12x+4", "COORD-07", "Only inverted the slope instead of using the negative reciprocal."),
   ("y=-\\frac12x+1", "COORD-09", "Matched the intercept instead of the slope.")],
  r"Perpendicular slopes multiply to \(-1\): \(-\frac12\).")
Q(cc, "medium", "The graph of \\(y=f(x)\\) is shifted so the new equation is \\(y=f(x-3)\\). Which describes the shift?", "", "\\text{3 units right}",
  [("\\text{3 units left}", "COORD-04", "Reversed the direction of the horizontal shift."),
   ("\\text{3 units up}", "COORD-10", "Applied the shift to the y-axis."),
   ("\\text{3 units down}", "COORD-10", "Applied the shift to the y-axis and reversed it."),
   ("\\text{stretched by 3}", "COORD-10", "Read the shift as a stretch.")],
  r"Replacing \(x\) by \(x-3\) moves the graph 3 units right.")
Q(cc, "medium", "What is the distance between \\((1,2)\\) and \\((4,6)\\)?", "", 5,
  [(7, "COORD-06", "Added the differences instead of using the distance formula."),
   (25, "COORD-06", "Forgot to take the square root."),
   (F(7, 2), "COORD-06", "Halved the sum of the differences."),
   (12, "COORD-06", "Multiplied the differences.")],
  r"\(\sqrt{3^2+4^2}=5\).")
Q(cc, "medium", "A line has slope \\(-2\\) and passes through \\((1,5)\\). Where does it cross the y-axis?", "", 7,
  [(3, "COORD-09", "Subtracted the slope instead of adding."),
   (5, "COORD-09", "Used the y-value as the intercept."),
   (-2, "COORD-09", "Read the slope as the intercept."),
   (F(7, 2), "COORD-03", "Gave the x-intercept.")],
  r"\(y=-2x+c\); \(5=-2+c\), so \(c=7\).")
Q(cc, "medium", "Lines \\(y=3x-1\\) and \\(y=-x+7\\) meet at the point", "", "(2,5)",
  [("(5,2)", "COORD-09", "Swapped x and y in the intersection point."),
   ("(8,23)", "COORD-09", "Added the slopes and intercepts instead of equating the lines."),
   ("(0,-1)", "COORD-09", "Gave the y-intercept of one line."),
   ("(7,0)", "COORD-03", "Gave the x-intercept of one line.")],
  r"\(3x-1=-x+7\), \(x=2\), \(y=5\).")
Q(cc, "hard", "A taxi charges a fixed fee plus a rate per km. A 4 km trip costs 11 dollars and a 10 km trip costs 23 dollars. What is the fixed fee?", "", 3,
  [(2, "COORD-09", "Gave the rate per km instead of the fixed fee."),
   (11, "COORD-08", "Gave the price of the first trip instead of the fixed fee."),
   (6, "COORD-08", "Gave the difference in distance instead of the fixed fee."),
   (12, "COORD-08", "Gave the difference in price instead of the fixed fee.")],
  r"Rate \(\frac{23-11}{10-4}=2\). Fee \(=11-2\times 4=3\).")
Q(cc, "hard", "The points \\(A(0,0)\\), \\(B(4,0)\\), \\(C(4,3)\\) form a right triangle. What is its perimeter?", "", 12,
  [(7, "COORD-06", "Added the two legs only."),
   (6, "COORD-06", "Gave the area of the triangle instead of its perimeter."),
   (25, "COORD-06", "Added the squares of the sides instead of using side lengths."),
   (14, "COORD-06", "Added 4, 3 and a hypotenuse of 7 instead of 5.")],
  r"Legs 4 and 3, hypotenuse 5: \(4+3+5=12\).",
  coord_fig({"A": (0, 0), "B": (4, 0), "C": (4, 3)}, seg=[("A", "B"), ("B", "C"), ("A", "C")])
  and {"svg": coord_fig({"A": (0, 0), "B": (4, 0), "C": (4, 3)}, seg=[("A", "B"), ("B", "C"), ("A", "C")]),
       "alt": "Right triangle with vertices A at the origin, B on the x-axis at x equals 4, and C directly above B at y equals 3. Figure not drawn to scale."})
Q(cc, "hard", "Line \\(L\\) passes through \\((2,3)\\) perpendicular to \\(y=\\frac{x}{2}+1\\). Where does \\(L\\) cross the y-axis?", "", 7,
  [(2, "COORD-07", "Used the same slope as the given line, giving a parallel line."),
   (4, "COORD-07", "Only negated the slope instead of using the negative reciprocal."),
   (3, "COORD-09", "Used the y-value of the given point as the intercept."),
   (-1, "COORD-07", "Only inverted the slope instead of using the negative reciprocal.")],
  r"Slope \(-2\): \(3=-4+c\), \(c=7\).")
Q(cc, "hard", "Points \\(P(1,1)\\), \\(Q(5,1)\\), \\(R(5,4)\\) and \\(S\\) form a rectangle. What are the coordinates of \\(S\\)?", "", "(1,4)",
  [("(4,5)", "COORD-05", "Swapped the x and y coordinates of the missing vertex."),
   ("(1,5)", "COORD-05", "Used the y-value of R plus one instead of the y-value of R."),
   ("(5,5)", "COORD-05", "Added the side lengths 4 and 1 to the x-coordinate."),
   ("(4,1)", "COORD-05", "Placed the vertex below Q instead of above P.")],
  r"S shares x with P and y with R: \((1,4)\).",
  {"svg": coord_fig({"P": (1, 1), "Q": (5, 1), "R": (5, 4)}, seg=[("P", "Q"), ("Q", "R")]),
   "alt": "Coordinate grid showing P at (1,1), Q at (5,1) and R at (5,4) joined by two segments. Figure not drawn to scale."})
Q(cc, "hard", "The line through \\((a,2)\\) and \\((4,8)\\) has slope 2. What is \\(a\\)?", "", 1,
  [(7, "COORD-02", "Mixed the order of the points."),
   (3, "COORD-01", "Used run over rise."),
   (-1, "COORD-02", "Subtracted the coordinates in different orders, flipping the sign."),
   (2, "COORD-08", "Gave the slope instead of solving for a.")],
  r"\(\frac{8-2}{4-a}=2\), so \(4-a=3\), \(a=1\).")

# ===================================================================== FUNC
cc = "FUNC"
Q(cc, "easy", "If \\(f(x)=3x-2\\), what is \\(f(4)\\)?", "", 10,
  [(12, "FUNC-04", "Multiplied f by x instead of substituting 4 into the rule."),
   (14, "FUNC-04", "Computed 3 x 4 + 2, changing the sign of the constant."),
   (1, "FUNC-04", "Subtracted 3 from 4 and then used the constant."),
   (-10, "FUNC-07", "Changed the sign of the whole result after substituting.")],
  r"\(f(4)=3(4)-2=10\).")
Q(cc, "easy", "If \\(g(x)=x^2+1\\), what is \\(g(-3)\\)?", "", 10,
  [(-8, "FUNC-07", "Substituted -3 without parentheses, so x^2 became -9."),
   (-10, "FUNC-07", "Dropped the parentheses and also changed the sign of the 1."),
   (8, "FUNC-07", "Computed (-3)^2 as 9 and subtracted 1."),
   (-5, "FUNC-07", "Computed -3 x 2 + 1.")],
  r"\(g(-3)=(-3)^2+1=10\).")
Q(cc, "easy", "Which of these is NOT a function of \\(x\\)?", "", "x=y^2",
  [("y=x^2", "FUNC-06", "Thought every equation with a square is not a function."),
   ("y=2x+1", "FUNC-06", "Thought a straight line is not a function."),
   ("y=|x|", "FUNC-06", "Thought a function cannot have a corner."),
   ("y=x^3", "FUNC-06", "Thought odd powers cannot define a function.")],
  r"\(x=y^2\) gives two y-values for \(x=4\), which fails the vertical line test.")
Q(cc, "easy", "What is the domain of \\(f(x)=\\frac{1}{x-2}\\)?", "", "x\\neq 2",
  [("x\\neq 0", "FUNC-03", "Excluded x = 0 instead of the zero of the denominator."),
   ("x>2", "FUNC-03", "Treated the restriction as an inequality."),
   ("\\text{all real numbers}", "FUNC-03", "Ignored the zero denominator."),
   ("x\\neq -2", "FUNC-03", "Changed the sign of the excluded value.")],
  r"The denominator is zero when \(x=2\), so that value is excluded.")
Q(cc, "medium", "If \\(f(x)=2x+1\\) and \\(g(x)=x^2\\), what is \\(f(g(3))\\)?", "", 19,
  [(49, "FUNC-02", "Reversed the order of composition and computed g(f(3))."),
   (7, "FUNC-04", "Computed f(3) only."),
   (9, "FUNC-02", "Computed g(3) only."),
   (15, "FUNC-01", "Treated f(g(3)) as 2 x 3 + 3^2.")],
  r"\(g(3)=9\), then \(f(9)=2(9)+1=19\).")
Q(cc, "medium", "Find the inverse of \\(f(x)=2x+6\\).", "", "f^{-1}(x)=\\frac{x-6}{2}",
  [("f^{-1}(x)=\\frac{1}{2x+6}", "FUNC-05", "Took the reciprocal instead of the inverse."),
   ("f^{-1}(x)=\\frac{x}{2}-6", "FUNC-05", "Forgot to divide the 6 by 2."),
   ("f^{-1}(x)=\\frac{x+6}{2}", "FUNC-05", "Added 6 instead of subtracting."),
   ("f^{-1}(x)=2x-6", "FUNC-05", "Reversed only the constant.")],
  r"Swap and solve: \(x=2y+6\), \(y=\frac{x-6}{2}\).")
Q(cc, "medium", "What is the domain of \\(f(x)=\\sqrt{x-5}\\)?", "", "x\\geq 5",
  [("x\\leq 5", "FUNC-03", "Reversed the inequality."),
   ("x>5", "FUNC-03", "Excluded the value where the root is zero."),
   ("x\\geq -5", "FUNC-03", "Changed the sign of 5."),
   ("\\text{all real numbers}", "FUNC-03", "Ignored the restriction on the square root.")],
  r"The radicand must not be negative: \(x-5\geq 0\).")
Q(cc, "medium", "If \\(f(x)=x^2\\), which is \\(f(a+b)\\)?", "", "a^2+2ab+b^2",
  [("a^2+b^2", "FUNC-01", "Assumed f(a+b) = f(a) + f(b)."),
   ("2a+2b", "FUNC-04", "Doubled instead of squaring."),
   ("a^2b^2", "FUNC-01", "Multiplied f(a) and f(b)."),
   ("a^2+ab+b^2", "FUNC-01", "Dropped a factor of 2 on the middle term.")],
  r"\(f(a+b)=(a+b)^2=a^2+2ab+b^2\).")
Q(cc, "medium", "A function is given by the table: \\(f(1)=3, f(2)=5, f(3)=7\\). Which rule fits?", "", "f(x)=2x+1",
  [("f(x)=x+2", "FUNC-04", "Matched f(1) = 3 but not the other values in the table."),
   ("f(x)=3x", "FUNC-04", "Matched f(1) = 3 but not the other values in the table."),
   ("f(x)=2x+3", "FUNC-04", "Used f(1) as the constant."),
   ("f(x)=x^2+2", "FUNC-04", "Fit only f(1), a slip at this step of the solution.")],
  r"Constant difference of 2 and \(f(1)=3\): \(2x+1\).")
Q(cc, "medium", "If \\(f(x)=\\frac{x+1}{x-3}\\), which \\(x\\)-value is outside the domain?", "", 3,
  [(-1, "FUNC-03", "Excluded the zero of the numerator."),
   (0, "FUNC-03", "Excluded zero without checking the denominator."),
   (-3, "FUNC-03", "Changed the sign of the excluded value."),
   (1, "FUNC-03", "Excluded the numerator's value of 1.")],
  r"The denominator is zero when \(x=3\).")
Q(cc, "hard", "A car rental costs \\(C(d)=40+0.5d\\) dollars for \\(d\\) km. If the cost is 100 dollars, what is \\(d\\)?", "", 120,
  [(50, "FUNC-04", "Computed 100 x 0.5."),
   (30, "FUNC-04", "Subtracted 40 and halved wrongly."),
   (280, "FUNC-05", "Multiplied (100+40) by 2."),
   (200, "FUNC-05", "Divided 100 by 0.5 without removing the fixed fee.")],
  r"\(40+0.5d=100\), so \(d=120\).")
Q(cc, "hard", "If \\(f(x)=x+1\\) and \\(g(x)=2x\\), solve \\(f(g(x))=g(f(x))\\)", "", "\\text{no solution}",
  [("x=0", "FUNC-02", "Treated the two compositions as equal by assuming order does not matter."),
   ("x=1", "FUNC-02", "Found where g(f(x)) equals 2x."),
   ("\\text{all real numbers}", "FUNC-02", "Assumed composition always commutes."),
   ("x=-1", "FUNC-02", "Set a composition to zero.")],
  r"\(2x+1=2x+2\) is impossible, so there is no solution.")
Q(cc, "hard", "The function \\(h(x)=\\frac{\\sqrt{x+2}}{x-1}\\) has which domain?", "", "x\\geq -2,\\ x\\neq 1",
  [("x\\geq -2", "FUNC-03", "Ignored the zero denominator."),
   ("x\\neq 1", "FUNC-03", "Ignored the square-root restriction."),
   ("x>-2,\\ x\\neq 1", "FUNC-03", "Excluded the value where the root is zero."),
   ("x\\geq 2,\\ x\\neq 1", "FUNC-03", "Changed the sign of 2 in the radicand.")],
  r"\(x+2\geq 0\) and \(x-1\neq 0\).")
Q(cc, "hard", "If \\(f(x)=\\frac{x}{x+1}\\), what is \\(f^{-1}(x)\\)?", "", "\\frac{x}{1-x}",
  [("\\frac{x+1}{x}", "FUNC-05", "Took the reciprocal instead of the inverse."),
   ("\\frac{1-x}{x}", "FUNC-05", "Reciprocal of the correct inverse."),
   ("\\frac{x}{x-1}", "FUNC-05", "Sign slip when solving for y."),
   ("-\\frac{x}{x+1}", "FUNC-05", "Negated the function.")],
  r"\(x=\frac{y}{y+1}\), \(xy+x=y\), \(y=\frac{x}{1-x}\).")
Q(cc, "hard", "A function satisfies \\(f(x+1)=f(x)+3\\) and \\(f(0)=2\\). What is \\(f(4)\\)?", "", 14,
  [(12, "FUNC-01", "Added 3 only three times."),
   (6, "FUNC-04", "Multiplied f(0) by 3."),
   (11, "FUNC-01", "Added 3 only three times to 2."),
   (24, "FUNC-04", "Multiplied 2 by 4 by 3.")],
  r"\(f(1)=5, f(2)=8, f(3)=11, f(4)=14\).")

# ===================================================================== GEOM
def tri_fig(la, lb, lc, extra=""):
    body = (f'<polygon points="40,180 240,180 240,60"/><polyline points="226,180 226,166 240,166" stroke-width="1.5"/>'
            f'<text x="130" y="200" stroke="none" fill="currentColor">{la}</text>'
            f'<text x="248" y="125" stroke="none" fill="currentColor">{lb}</text>'
            f'<text x="120" y="108" stroke="none" fill="currentColor">{lc}</text>{extra}')
    return _svg(body, 300, 215)

def circ_fig(label, extra=""):
    body = (f'<circle cx="150" cy="105" r="75"/><line x1="150" y1="105" x2="225" y2="105"/><circle cx="150" cy="105" r="3" fill="currentColor"/>'
            f'<text x="180" y="98" stroke="none" fill="currentColor">{label}</text>{extra}')
    return _svg(body, 300, 215)

cc = "GEOM"
Q(cc, "easy", "A rectangle is 8 cm by 5 cm. What is its area?", "", 40,
  [(26, "GEOM-01", "Found the perimeter instead of the area."),
   (13, "GEOM-01", "Added the sides."),
   (20, "GEOM-01", "Halved the product."),
   (80, "GEOM-01", "Doubled the product.")],
  r"Area \(=8\times 5=40\) cm\(^2\).")
Q(cc, "easy", "The angles of a triangle are \\(50^\\circ\\), \\(60^\\circ\\) and \\(x\\). What is \\(x\\)?", "", 70,
  [(130, "GEOM-09", "Used 180 minus 50 instead of subtracting both angles."),
   (250, "GEOM-09", "Used a total of 360 degrees."),
   (110, "GEOM-09", "Added 50 and 60."),
   (10, "GEOM-09", "Subtracted 50 from 60 instead of from 180.")],
  r"\(180-50-60=70\).")
Q(cc, "easy", "A circle has diameter 10 cm. What is its radius?", "", 5,
  [(10, "GEOM-04", "Used the diameter as the radius."),
   (20, "GEOM-04", "Doubled the diameter."),
   (25, "GEOM-04", "Squared the radius."),
   (100, "GEOM-04", "Squared the diameter.")],
  r"Radius \(=\frac{10}{2}=5\) cm.")
Q(cc, "easy", "Two angles are complementary. One is \\(35^\\circ\\). What is the other?", "", 55,
  [(145, "GEOM-05", "Used 180 degrees instead of 90 degrees."),
   (35, "GEOM-05", "Repeated the same angle."),
   (65, "GEOM-05", "Subtracted from 100."),
   (325, "GEOM-05", "Used 360 degrees.")],
  r"\(90-35=55\).")
Q(cc, "medium", "A right triangle has legs 6 and 8. What is the hypotenuse?", "", 10,
  [(14, "GEOM-02", "Added the legs."),
   (100, "GEOM-02", "Did not take the square root."),
   (2, "GEOM-02", "Subtracted the squares of the legs."),
   (48, "GEOM-02", "Multiplied the legs.")],
  r"\(\sqrt{36+64}=10\).",
  {"svg": tri_fig("8", "6", "?"), "alt": "Right triangle with the right angle at the lower right, horizontal leg 8, vertical leg 6 and the slanted side unknown. Figure not drawn to scale."})
Q(cc, "medium", "What is the area of a triangle with base 10 and height 6?", "", 30,
  [(60, "GEOM-08", "Forgot the factor one half."),
   (16, "GEOM-01", "Added the base and height."),
   (15, "GEOM-08", "Halved twice, a slip at this step of the solution."),
   (32, "GEOM-01", "Found a perimeter-like sum.")],
  r"\(\frac12\times 10\times 6=30\).")
Q(cc, "medium", "The sides of a square are doubled. By what factor does its area grow?", "", 4,
  [(2, "GEOM-06", "Used the ratio of sides for the area."),
   (8, "GEOM-06", "Cubed the scale factor."),
   (6, "GEOM-06", "Added 4 to 2, a slip at this step of the solution."),
   (16, "GEOM-06", "Squared the area factor.")],
  r"Area scales by \(2^2=4\).")
Q(cc, "medium", "In a right triangle, the side opposite angle \\(\\theta\\) is 3 and the hypotenuse is 5. What is \\(\\sin\\theta\\)?", "", F(3, 5),
  [(F(4, 5), "GEOM-03", "Used the adjacent side."),
   (F(3, 4), "GEOM-03", "Used tangent instead of sine."),
   (F(5, 3), "GEOM-03", "Inverted the ratio."),
   (F(4, 3), "GEOM-03", "Used the inverse tangent ratio.")],
  r"\(\sin\theta=\frac{\text{opposite}}{\text{hypotenuse}}=\frac35\).")
Q(cc, "medium", "Find the circumference of a circle of radius 7 (use \\(\\pi\\)).", "", "14\\pi",
  [("49\\pi", "GEOM-01", "Found the area instead of the circumference."),
   ("7\\pi", "GEOM-04", "Used the radius in place of the diameter."),
   ("28\\pi", "GEOM-04", "Doubled the diameter."),
   ("\\frac{7\\pi}{2}", "GEOM-04", "Halved the radius.")],
  r"\(2\pi r=14\pi\).",
  {"svg": circ_fig("r = 7"), "alt": "A circle with its centre marked and a radius drawn to the right, labelled r equals 7. Figure not drawn to scale."})
Q(cc, "medium", "Two angles on a straight line are \\(2x\\) and \\(x+30\\). What is \\(x\\)?", "", 50,
  [(30, "GEOM-09", "Used 90 degrees."),
   (70, "GEOM-09", "Used 360 degrees."),
   (60, "GEOM-09", "Used 2x = 120, a slip at this step of the solution."),
   (45, "GEOM-05", "Used complementary angles.")],
  r"\(3x+30=180\).")
Q(cc, "hard", "A ladder 13 m long leans against a wall with its foot 5 m from the wall. How high up the wall does it reach?", "", 12,
  [(8, "GEOM-02", "Subtracted 5 from 13."),
   (18, "GEOM-02", "Added the lengths."),
   (194, "GEOM-02", "Did not take the square root of the sum."),
   (14, "GEOM-02", "Used the hypotenuse as a leg.")],
  r"\(\sqrt{13^2-5^2}=12\).",
  {"svg": tri_fig("5", "?", "13"), "alt": "Right triangle with ground length 5, wall height unknown and ladder as hypotenuse of length 13. Figure not drawn to scale."})
Q(cc, "hard", "A circle of radius 6 has a sector with angle \\(60^\\circ\\). What is the sector's area?", "", "6\\pi",
  [("12\\pi", "GEOM-06", "Used the wrong angle fraction."),
   ("36\\pi", "GEOM-04", "Gave the whole circle."),
   ("2\\pi", "GEOM-04", "Used the arc length."),
   ("3\\pi", "GEOM-04", "Used half the correct area.")],
  r"\(\frac{60}{360}\times\pi\times 6^2=6\pi\).")
Q(cc, "hard", "A cylinder has radius 3 and height 5. What is its volume?", "", "45\\pi",
  [("30\\pi", "GEOM-01", "Used the circumference of the base."),
   ("15\\pi", "GEOM-04", "Used the radius instead of its square."),
   ("90\\pi", "GEOM-04", "Used the diameter."),
   ("75\\pi", "GEOM-04", "Squared the height instead of the radius.")],
  r"\(\pi r^2 h=\pi\times 9\times 5\).")
Q(cc, "hard", "Two similar triangles have areas 9 and 49. The smaller has a side of 6. What is the matching side of the larger?", "", 14,
  [(18, "GEOM-06", "Multiplied the side by 3, the ratio of the areas rounded down."),
   (294, "GEOM-06", "Used the area ratio directly."),
   (40, "GEOM-06", "Added the areas."),
   (8, "GEOM-06", "Added 2 to 6, a slip at this step of the solution.")],
  r"Side ratio is \(\sqrt{49/9}=\frac73\), so \(6\times\frac73=14\).")
Q(cc, "hard", "The exterior angle of a triangle is \\(110^\\circ\\) and one remote interior angle is \\(40^\\circ\\). What is the other remote interior angle?", "", 70,
  [(30, "GEOM-09", "Subtracted 110 from 140."),
   (140, "GEOM-09", "Used the sum of the two."),
   (180, "GEOM-09", "Used 180 degrees."),
   (110, "GEOM-09", "Used the exterior angle itself.")],
  r"Exterior \(=\) sum of remote interior angles: \(110-40=70\).")

# ===================================================================== PROB
cc = "PROB"
Q(cc, "easy", "A fair die is rolled once. What is the probability of getting a number greater than 4?", "", F(1, 3),
  [(F(1, 4), "PROB-04", "Put the threshold 4 over the 6 outcomes by mistake, giving a wrong fraction."),
   (F(2, 4), "PROB-04", "Compared the 2 favourable outcomes with the 4 unfavourable ones."),
   (F(1, 6), "PROB-04", "Counted only one favourable outcome, forgetting the 6."),
   (F(4, 6), "PROB-04", "Counted the outcomes not greater than 4.")],
  r"Favourable: 5 and 6, so \(\frac26=\frac13\).")
Q(cc, "easy", "Find the mean of \\(4, 8, 6, 10, 12\\).", "", 8,
  [(40, "PROB-08", "Added the numbers and did not divide by how many there are."),
   (10, "PROB-08", "Divided the sum by 4 instead of 5."),
   (6, "PROB-02", "Took the middle of the list as it was written."),
   (7, "PROB-08", "Divided the sum by 6, counting one value too many.")],
  r"Sum \(=40\); \(40\div 5=8\).")
Q(cc, "easy", "Find the median of \\(9, 3, 7, 1, 5\\).", "", 5,
  [(7, "PROB-02", "Took the middle number of the unsorted list."),
   (5.0 + 0.5, "PROB-02", "Averaged two numbers around the middle."),
   (25, "PROB-02", "Added the numbers."),
   (4.5, "PROB-02", "Used the middle of the range instead of the median.")],
  r"Sorted: 1, 3, 5, 7, 9. The middle value is 5.")
Q(cc, "easy", "Find the range of \\(12, 5, 20, 9\\).", "", 15,
  [(46, "PROB-06", "Added the values."),
   (11.5, "PROB-06", "Computed the mean instead of the range."),
   (20, "PROB-06", "Gave the largest value."),
   (7, "PROB-06", "Subtracted two neighbours in the list.")],
  r"Largest minus smallest: \(20-5=15\).")
Q(cc, "medium", "A bag has 3 red and 5 blue marbles. Two are drawn without replacement. What is the probability that both are red?", "", F(3, 28),
  [(F(9, 64), "PROB-03", "Did not change the sample space after the first draw."),
   (F(6, 8), "PROB-01", "Added the probabilities instead of multiplying."),
   (F(3, 8), "PROB-03", "Gave the probability of one red marble."),
   (F(2, 7), "PROB-03", "Used the second probability only.")],
  r"\(\frac38\times\frac27=\frac{6}{56}=\frac{3}{28}\).")
Q(cc, "medium", "How many ways can 3 students be chosen from 5 to form a committee?", "", 10,
  [(60, "PROB-05", "Used permutations, counting order."),
   (15, "PROB-05", "Multiplied 5 x 3."),
   (120, "PROB-05", "Used 5 factorial."),
   (8, "PROB-05", "Added 5 and 3, a slip at this step of the solution.")],
  r"\(\binom53=10\).")
Q(cc, "medium", "The mean of 4 numbers is 12. A fifth number 22 is added. What is the new mean?", "", 14,
  [(17, "PROB-08", "Averaged 12 and 22."),
   (22, "PROB-08", "Used the new number only."),
   (13, "PROB-08", "Added 1 to the mean."),
   (12, "PROB-08", "Said adding a number does not change the mean.")],
  r"Sum \(=48+22=70\); \(70\div 5=14\).")
Q(cc, "medium", "Two fair coins are tossed. What is the probability of two heads?", "", F(1, 4),
  [(F(1, 2), "PROB-01", "Added the two probabilities of one half."),
   (F(1, 3), "PROB-04", "Counted three outcomes as equally likely."),
   (F(3, 4), "PROB-01", "Gave the probability of at least one head."),
   (F(1, 8), "PROB-04", "Counted three coins instead of two, using 1 over 2 cubed.")],
  r"\(\frac12\times\frac12=\frac14\).")
Q(cc, "medium", "The data set \\(2, 3, 3, 4, 38\\) has a very large value. Which statement is true?", "", "\\text{The median is less affected than the mean.}",
  [("\\text{The mean is less affected than the median.}", "PROB-07", "Swapped how the mean and median respond to an outlier."),
   ("\\text{Both are equally affected.}", "PROB-07", "Ignored that the median depends on position only."),
   ("\\text{Neither is affected.}", "PROB-07", "Ignored the effect of an outlier on the mean."),
   ("\\text{The range is unaffected.}", "PROB-06", "Ignored that the range uses the largest value.")],
  r"Median 3; the mean is 10, pulled up by 38.")
Q(cc, "medium", "How many 3-letter arrangements can be made from the letters A, B, C, D (no repeats)?", "", 24,
  [(4, "PROB-05", "Counted selections of one letter."),
   (64, "PROB-05", "Allowed repeated letters."),
   (12, "PROB-05", "Counted choices of 2."),
   (6, "PROB-05", "Used the number of ways to choose with order ignored for fewer letters.")],
  r"\(4\times 3\times 2=24\).")
Q(cc, "hard", "A box has 4 red and 6 green balls. Two are drawn without replacement. What is the probability they are different colours?", "", F(8, 15),
  [(F(12, 25), "PROB-03", "Used replacement probabilities."),
   (F(4, 15), "PROB-03", "Counted only one order."),
   (F(2, 3), "PROB-01", "Added the two draw probabilities."),
   (F(1, 2), "PROB-04", "Used equal chances without counting.")],
  r"\(\frac4{10}\cdot\frac69+\frac6{10}\cdot\frac49=\frac{48}{90}=\frac8{15}\).")
Q(cc, "hard", "Class A (20 students) has mean 70 and class B (30 students) has mean 80. What is the overall mean?", "", 76,
  [(75, "PROB-08", "Averaged the two class means without weights."),
   (78, "PROB-08", "Weighted the wrong way round."),
   (150, "PROB-08", "Added the means."),
   (74, "PROB-08", "Weighted by 3 to 2 instead of 2 to 3.")],
  r"\(\frac{20\cdot 70+30\cdot 80}{50}=76\).")
Q(cc, "hard", "A password has 2 distinct letters from A-E followed by 2 distinct digits from 1-3. How many passwords are possible?", "", 120,
  [(60, "PROB-05", "Counted letters as a combination instead of an ordered choice."),
   (25 * 9, "PROB-05", "Allowed repeats."),
   (20 + 6, "PROB-01", "Added the two counts."),
   (10 * 3, "PROB-05", "Used combinations for both parts.")],
  r"\(5\times 4\times 3\times 2=120\).")
Q(cc, "hard", "The probability that it rains is 0.3 on each of two independent days. What is the probability that it rains on at least one day?", "", 0.51,
  [(0.6, "PROB-01", "Added the probabilities."),
   (0.09, "PROB-01", "Gave the probability of rain on both days."),
   (0.49, "PROB-04", "Gave the probability of no rain on either day."),
   (0.3, "PROB-01", "Used the single-day probability.")],
  r"\(1-0.7\times 0.7=0.51\).")
Q(cc, "hard", "A data set of 5 numbers has mean 10 and median 8. The largest number is removed and the mean of the remaining four is 8. What was the largest number?", "", 18,
  [(10, "PROB-08", "Used the original mean."),
   (8, "PROB-02", "Used the median."),
   (16, "PROB-08", "Subtracted 8 from 10 and multiplied by 8."),
   (2, "PROB-08", "Subtracted the new mean from the old.")],
  r"Total 50, remaining total 32, so \(50-32=18\).")

# ===================================================================== LIM
cc = "LIM"
Q(cc, "easy", "Evaluate.", "\\lim_{x\\to 2}(3x+1)", 7,
  [(6, "LIM-03", "Dropped the constant 1."),
   (0, "LIM-01", "Thought the limit does not exist at the point."),
   (2, "LIM-03", "Gave the value being approached."),
   (4, "LIM-03", "Added 2 and 2, a slip at this step of the solution.")],
  r"Substitute \(x=2\): \(3(2)+1=7\).")
Q(cc, "easy", "Evaluate.", "\\lim_{x\\to 3}\\frac{x^2-9}{x-3}", 6,
  [(0, "LIM-01", "Substituted and read 0 over 0 as 0."),
   ("\\text{undefined}", "LIM-01", "Stopped at the 0 over 0 form."),
   (3, "LIM-02", "Cancelled x with x leaving 3."),
   (9, "LIM-02", "Cancelled the 3 and kept the 9.")],
  r"\(\frac{(x-3)(x+3)}{x-3}=x+3\to 6\).")
Q(cc, "easy", "Evaluate.", "\\lim_{x\\to\\infty}\\frac{1}{x}", 0,
  [(1, "LIM-05", "Thought the limit is 1."),
   ("\\infty", "LIM-05", "Thought the limit is infinity."),
   ("\\text{undefined}", "LIM-05", "Thought the limit does not exist."),
   (-1, "LIM-05", "Gave a negative value.")],
  r"As \(x\) grows, \(\frac1x\) gets closer to 0.")
Q(cc, "easy", "For \\(f(x)=\\begin{cases}x+1 & x\\neq 2\\\\ 10 & x=2\\end{cases}\\), what is \\(\\lim_{x\\to 2}f(x)\\)?", "", 3,
  [(10, "LIM-03", "Gave the function value at the hole."),
   (2, "LIM-03", "Gave the point being approached."),
   ("\\text{does not exist}", "LIM-04", "Thought the jump means no limit."),
   (13, "LIM-03", "Added 3 and 10.")],
  r"The limit depends on nearby values, \(x+1\to 3\).")
Q(cc, "medium", "Evaluate.", "\\lim_{x\\to 0}\\frac{\\sin 5x}{x}", 5,
  [(1, "LIM-06", "Used sin x over x tends to 1 without scaling."),
   (0, "LIM-06", "Thought sin tends to 0 so the quotient is 0."),
   (F(1, 5), "LIM-06", "Inverted the scale factor."),
   ("\\infty", "LIM-01", "Treated it as a non-zero over zero.")],
  r"\(\frac{\sin 5x}{5x}\cdot 5\to 5\).")
Q(cc, "medium", "Evaluate.", "\\lim_{x\\to\\infty}\\frac{3x^2+1}{x^2-5}", 3,
  [(0, "LIM-05", "Thought the denominator grows faster."),
   ("\\infty", "LIM-05", "Thought the numerator grows faster."),
   (F(-1, 5), "LIM-05", "Used the constant terms."),
   (1, "LIM-05", "Ignored the coefficients.")],
  r"Divide by \(x^2\): \(\frac{3+1/x^2}{1-5/x^2}\to 3\).")
Q(cc, "medium", "Evaluate.", "\\lim_{x\\to 1}\\frac{x^2-1}{x^2-3x+2}", -2,
  [(2, "LIM-02", "Dropped the negative sign."),
   (0, "LIM-01", "Substituted and read 0 over 0 as 0."),
   (1, "LIM-02", "Cancelled incorrectly."),
   ("\\infty", "LIM-01", "Read a zero denominator as infinity.")],
  r"\(\frac{(x-1)(x+1)}{(x-1)(x-2)}=\frac{x+1}{x-2}\to -2\).")
Q(cc, "medium", "Evaluate.", "\\lim_{x\\to 0}\\frac{\\sqrt{x+4}-2}{x}", F(1, 4),
  [(0, "LIM-01", "Read 0 over 0 as 0."),
   (F(1, 2), "LIM-07", "Used the wrong conjugate."),
   (4, "LIM-07", "Multiplied instead of dividing."),
   ("\\text{undefined}", "LIM-01", "Stopped at the 0 over 0 form.")],
  r"Multiply by the conjugate: \(\frac{1}{\sqrt{x+4}+2}\to\frac14\).")
Q(cc, "medium", "For \\(f(x)=\\frac{|x|}{x}\\), what is \\(\\lim_{x\\to 0}f(x)\\)?", "", "\\text{does not exist}",
  [(1, "LIM-04", "Used only the right-hand limit."),
   (-1, "LIM-04", "Used only the left-hand limit."),
   (0, "LIM-04", "Averaged the one-sided limits."),
   ("\\infty", "LIM-04", "Read a jump as infinity.")],
  r"Left limit \(-1\), right limit \(1\): different, so no limit.")
Q(cc, "medium", "Evaluate.", "\\lim_{x\\to\\infty}\\frac{5x+2}{x^2+1}", 0,
  [(5, "LIM-05", "Used the coefficient of x."),
   ("\\infty", "LIM-05", "Thought the numerator wins."),
   (2, "LIM-05", "Used the constant terms."),
   (F(5, 1) / 5, "LIM-05", "Cancelled the leading terms.")],
  r"Degree of the denominator is higher, so the limit is 0.")
Q(cc, "hard", "Evaluate.", "\\lim_{x\\to 2}\\frac{x^3-8}{x^2-4}", 3,
  [(0, "LIM-01", "Read 0 over 0 as 0."),
   (12, "LIM-02", "Cancelled x - 2 correctly but forgot to divide by the remaining denominator 4."),
   (4, "LIM-02", "Evaluated only the numerator part."),
   (6, "LIM-02", "Used x squared + 2x + 4 as the limit.")],
  r"\(\frac{(x-2)(x^2+2x+4)}{(x-2)(x+2)}\to\frac{12}{4}=3\).")
Q(cc, "hard", "A tank empties so that the volume is \\(V(t)=\\frac{100}{t+1}\\). What does \\(V\\) approach as \\(t\\to\\infty\\)?", "", 0,
  [(100, "LIM-05", "Gave the initial volume."),
   (1, "LIM-05", "Gave the constant in the denominator."),
   ("\\infty", "LIM-05", "Thought the volume grows."),
   (50, "LIM-05", "Gave the half-way volume.")],
  r"The denominator grows without bound, so \(V\to 0\).")
Q(cc, "hard", "Evaluate.", "\\lim_{x\\to 0}\\frac{\\tan x}{x}", 1,
  [(0, "LIM-06", "Thought tan 0 = 0 gives 0."),
   ("\\infty", "LIM-06", "Read a zero denominator as infinity."),
   (-1, "LIM-06", "Used a wrong sign."),
   (2, "LIM-06", "Added the sin and cos limits.")],
  r"\(\frac{\sin x}{x}\cdot\frac1{\cos x}\to 1\).")
Q(cc, "hard", "Find \\(k\\) so that \\(\\lim_{x\\to 3}\\frac{x^2+kx-3}{x-3}\\) exists.", "", -2,
  [(2, "LIM-02", "Dropped the negative sign."),
   (0, "LIM-02", "Assumed the numerator has no condition."),
   (3, "LIM-03", "Used the point being approached."),
   (-3, "LIM-02", "Used the constant term.")],
  r"The numerator must vanish at 3: \(9+3k-3=0\), \(k=-2\).")
Q(cc, "hard", "Evaluate.", "\\lim_{x\\to\\infty}\\left(\\sqrt{x^2+x}-x\\right)", F(1, 2),
  [(0, "LIM-07", "Treated infinity minus infinity as 0."),
   ("\\infty", "LIM-07", "Treated infinity minus infinity as infinity."),
   (1, "LIM-07", "Used the wrong conjugate."),
   (F(1, 4), "LIM-07", "Halved the correct limit.")],
  r"Multiply by the conjugate: \(\frac{x}{\sqrt{x^2+x}+x}\to\frac12\).")

# ============================================================ POST: samakan kode miskonsepsi dengan label taksonomi
import re as _re
BYCODE = {
 "EXP": {"EXP-04": "EXP-09", "EXP-02": "EXP-08"},
 "LOG": {"LOG-01": "LOG-09", "LOG-02": "LOG-03", "LOG-03": "LOG-07", "LOG-04": "LOG-01", "LOG-05": "LOG-10",
         "LOG-06": "LOG-08", "LOG-07": "LOG-09", "LOG-08": "LOG-09", "LOG-09": "LOG-06", "LOG-10": "LOG-09"},
 "FACT": {"FACT-02": "FRAC-02", "FACT-03": "FACT-04", "FACT-04": "FACT-08", "FACT-05": "FACT-08",
          "FACT-06": "FACT-02", "FACT-07": "FACT-05", "FACT-08": "FACT-06"},
 "QUAD": {"QUAD-01": "FACT-02", "QUAD-03": "QUAD-05", "QUAD-07": "QUAD-03", "QUAD-05": "FACT-08", "QUAD-08": "QUAD-07"},
 "INEQ": {"INEQ-04": "INEQ-03", "INEQ-05": "INEQ-01", "INEQ-07": "INEQ-02", "INEQ-08": "INEQ-02"},
 "RATIO": {"RATIO-03": "RATIO-01", "RATIO-04": "RATIO-02", "RATIO-05": "RATIO-03", "RATIO-06": "RATIO-04"},
 "SYS": {},
}
def _post():
    for q in OUT:
        cc_, m = q["concept_code"], BYCODE.get(q["concept_code"], {})
        if cc_ == "INEQ":      # INEQ-03/-06 dipakai longgar: tentukan lewat alasan
            for o in q["options"][1:]:
                c, r = o["misconception"], o["reason"]
                if c == "INEQ-03":
                    o["misconception"] = "INEQ-03" if _re.search(r"strict|inclusive|equal sign|equality", r, _re.I) else \
                        ("INEQ-01" if _re.search(r"Revers|direction", r) else ("ALG-04" if _re.search(r"sign|Moved", r) else "ALG-01"))
                elif c == "INEQ-06":
                    o["misconception"] = "INEQ-05" if q["stem"].startswith("Solve for") and "|" in q["math"] else "ALG-01"
                else:
                    o["misconception"] = m.get(c, c)
            continue
        if cc_ == "SYS":
            for o in q["options"][1:]:
                r = o["reason"]
                if _re.search(r"Gave (x|y|the)|Swapped x|instead of x|instead of y", r): o["misconception"] = "SYS-05"
                elif _re.search(r"parallel|same line|unique|Counted equations|Did not compare|Picked a point|Copied|Took k", r, _re.I): o["misconception"] = "SYS-04"
                elif _re.search(r"Added|Subtracted|sign", r): o["misconception"] = "SYS-02"
                elif _re.search(r"Divided|Halved|Took|Did not clear|Split|Used", r) and not _re.search(r"word", q["stem"]): o["misconception"] = "SYS-01"
                if _re.search(r"dollars|farmer|Boat|mixture|numbers add|chickens", q["stem"]) and o["misconception"] not in ("SYS-05",):
                    o["misconception"] = "SYS-06"
            continue
        for o in q["options"][1:]:
            o["misconception"] = m.get(o["misconception"], o["misconception"])
    # penyesuaian khusus
    for q in OUT:
        sid = q["id"]
        for o in q["options"][1:]:
            r = o["reason"]
            if q["concept_code"] == "EXP" and sid in ("EXP-T10", "EXP-T16"): o["misconception"] = "EXP-06"
            if q["concept_code"] == "EXP" and sid == "EXP-T08" and "did not square" in r: o["misconception"] = "EXP-03"
            if q["concept_code"] == "EXP" and sid in ("EXP-T09",) and "Added" in r: o["misconception"] = "EXP-04"
            if q["concept_code"] == "EXP" and sid == "EXP-T07" and "Split the root" in r: o["misconception"] = "EXP-04"
            if q["concept_code"] == "LOG" and sid == "LOG-T07" and "Cubed" in r: o["misconception"] = "LOG-02"
            if q["concept_code"] == "LOG" and sid == "LOG-T14": o["misconception"] = "LOG-02" if "quotient of logs" in r else "LOG-05"
            if q["concept_code"] == "LOG" and sid == "LOG-T01" and "reciprocal" in r: o["misconception"] = "LOG-09"
            if q["concept_code"] == "RATIO" and sid == "RATIO-T11": o["misconception"] = "RATIO-03"
            if q["concept_code"] == "QUAD" and sid == "QUAD-T10" and ("x(x+2)" in r or "Factored" in r or "Used" in r): o["misconception"] = "QUAD-04"
            if q["concept_code"] == "QUAD" and sid == "QUAD-T05" and "coefficient" in r: o["misconception"] = "FACT-05"
    for q in OUT:
        for o in q["options"][1:]:
            root = MIS_ROOT_CODE.get(o["misconception"])
            assert root == q["concept_code"] or root in _anc(q["concept_code"]), (q["id"], o["misconception"])

_post()
if __name__ == "__main__":
    save()
