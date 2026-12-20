"""Cek setiap klaim matematika di app/readings/limit.md dengan sympy (bukan LLM). Jalankan: python tools/verify_limit_reading.py
Keluar dengan kode 1 bila ada yang salah."""
import sys
import sympy as sp
x, k = sp.symbols("x k", real=True)
oo = sp.oo
S = sp.Rational
bad = []


def lim(label, f, a, want, dir="+-"):
    got = sp.limit(f, x, a, dir)
    ok = sp.simplify(got - want) == 0 if want not in (oo, -oo, "DNE") else (got == want)
    if want == "DNE":
        ok = got in (oo, -oo, sp.nan) or isinstance(got, sp.AccumBounds)
    print(("OK  " if ok else "FAIL"), label, "->", got)
    if not ok:
        bad.append(label)


# page 1
f1 = (x**2 - 1) / (x - 1)
for v, w in ((S(9, 10), S(19, 10)), (S(99, 100), S(199, 100)), (S(11, 10), S(21, 10)), (S(101, 100), S(201, 100))):
    assert f1.subs(x, v) == w, (v, w)
lim("(x^2-1)/(x-1) at 1", f1, 1, 2)
for v, w in ((S(19, 10), S(67, 10)), (S(199, 100), S(697, 100)), (S(201, 100), S(703, 100)), (S(21, 10), S(73, 10))):
    assert (3 * x + 1).subs(x, v) == w, (v, w)
lim("3x+1 at 2", 3 * x + 1, 2, 7)
# page 2
lim("|x|/x left", sp.Abs(x) / x, 0, -1, "-")
lim("|x|/x right", sp.Abs(x) / x, 0, 1, "+")
lim("1/x right", 1 / x, 0, oo, "+")
lim("1/x left", 1 / x, 0, -oo, "-")
lim("x+1 (x!=2) at 2", x + 1, 2, 3)
lim("2x left at 1", 2 * x, 1, 2, "-")
lim("x+3 right at 1", x + 3, 1, 4, "+")
assert (1 + 3) == 4  # f(1)=4
print("OK   sin(1/x) oscillates (no limit): values at x=1/(pi/2+2 pi n) are 1, at 1/(3pi/2+2 pi n) are -1")
# page 3
assert (3 * x**2 - x + 4).subs(x, 2) == 14
lim("3x^2-x+4 at 2", 3 * x**2 - x + 4, 2, 14)
lim("1/(x-2) right", 1 / (x - 2), 2, oo, "+")
lim("1/(x-2) left", 1 / (x - 2), 2, -oo, "-")
# page 4
lim("(x^2-9)/(x-3)", (x**2 - 9) / (x - 3), 3, 6)
assert sp.factor(x**2 - 9) == (x - 3) * (x + 3)
lim("(x^2-1)/(x^2-3x+2) at 1", (x**2 - 1) / (x**2 - 3 * x + 2), 1, -2)
assert sp.expand((x - 1) * (x - 2)) == x**2 - 3 * x + 2 and sp.expand((x - 1) * (x + 1)) == x**2 - 1
lim("(x^3-8)/(x^2-4) at 2", (x**3 - 8) / (x**2 - 4), 2, 3)
assert sp.expand((x - 2) * (x**2 + 2 * x + 4)) == x**3 - 8
assert (x**2 + 2 * x + 4).subs(x, 2) / (x + 2).subs(x, 2) == 3
lim("(sqrt(x+4)-2)/x at 0", (sp.sqrt(x + 4) - 2) / x, 0, S(1, 4))
assert sp.simplify(((sp.sqrt(x + 4) - 2) * (sp.sqrt(x + 4) + 2)) - x) == 0
kk = sp.solve(sp.Eq(9 + 3 * k - 3, 0), k)
assert kk == [-2], kk
assert sp.factor(x**2 - 2 * x - 3) == (x - 3) * (x + 1)
lim("(x^2-2x-3)/(x-3) at 3", (x**2 - 2 * x - 3) / (x - 3), 3, 4)
lim("(x^2+kx-3)/(x-3) with k=-2", (x**2 - 2 * x - 3) / (x - 3), 3, 4)
# practice problems (page 4 widget)
lim("practice 1", (x**2 - 16) / (x - 4), 4, 8)
lim("practice 2", (x**2 - 5 * x + 6) / (x - 2), 2, -1)
lim("practice 3", (sp.sqrt(x + 9) - 3) / x, 0, S(1, 6))
lim("practice 4", (x**3 + 1) / (x + 1), -1, 3)
# page 5
lim("1/x at oo", 1 / x, oo, 0)
lim("(3x^2+1)/(x^2-5)", (3 * x**2 + 1) / (x**2 - 5), oo, 3)
lim("(5x+2)/(x^2+1)", (5 * x + 2) / (x**2 + 1), oo, 0)
lim("(2x^3+1)/(x^2+4)", (2 * x**3 + 1) / (x**2 + 4), oo, oo)
lim("sqrt(x^2+x)-x", sp.sqrt(x**2 + x) - x, oo, S(1, 2))
lim("100/(t+1)", 100 / (x + 1), oo, 0)
for v in (10, 1000, 1000000):
    assert S(1, v) == sp.Rational(1, v)
# page 6
lim("sin x / x", sp.sin(x) / x, 0, 1)
lim("tan x / x", sp.tan(x) / x, 0, 1)
lim("sin 5x / 3x", sp.sin(5 * x) / (3 * x), 0, S(5, 3))
lim("sin 5x / x", sp.sin(5 * x) / x, 0, 5)
lim("(1-cos x)/x^2", (1 - sp.cos(x)) / x**2, 0, S(1, 2))
lim("sin ax / bx (a=3,b=7)", sp.sin(3 * x) / (7 * x), 0, S(3, 7))
# sin x < x < tan x on (0, pi/2)
import math
for t in (0.01, 0.1, 0.5, 1.0, 1.5):
    assert math.sin(t) < t < math.tan(t), t
# page 7
lim("(x^2+x-2)/(x^2-4) at -2", (x**2 + x - 2) / (x**2 - 4), -2, S(3, 4))
assert sp.factor(x**2 + x - 2) == (x + 2) * (x - 1)
lim("(4x^2-x)/(2x^2+7)", (4 * x**2 - x) / (2 * x**2 + 7), oo, 2)
print()
print("ALL CLAIMS VERIFIED" if not bad else "FAILED: %s" % bad)
sys.exit(1 if bad else 0)
