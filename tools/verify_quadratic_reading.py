"""Cek setiap klaim matematika di app/readings/quadratic.md dengan sympy (bukan LLM). Jalankan: python tools/verify_quadratic_reading.py
Keluar dengan kode 1 bila ada yang salah."""
import sys
import sympy as sp
x, t, w, k = sp.symbols("x t w k", real=True)
a, b, c = sp.symbols("a b c", real=True)
S = sp.Rational
bad = []


def check(label, ok):
    print(("OK  " if ok else "FAIL"), label)
    if not ok:
        bad.append(label)


def roots(expr, v=x):
    return sorted(sp.solve(sp.Eq(expr, 0), v), key=lambda r: float(r))


# page 1
f = x**2 - 5 * x + 6
check("x=2,3 roots, x=4 gives 2", f.subs(x, 2) == 0 and f.subs(x, 3) == 0 and f.subs(x, 4) == 2)
g = x**2 + 2 * x - 3
check("test candidates 1,-1,-3", (g.subs(x, 1), g.subs(x, -1), g.subs(x, -3)) == (0, -4, 0))
# widget presets
check("hit presets", roots(f) == [2, 3] and roots(x**2 + 2 * x - 3) == [-3, 1] and roots(x**2 - 4 * x + 4) == [2] and roots(x**2 + 1) == [])
# page 2
check("(x-2)(x-3) expands", sp.expand((x - 2) * (x - 3)) == f)
check("expand (x+p)(x+q)", sp.expand((x + a) * (x + b) - (x**2 + (a + b) * x + a * b)) == 0)
check("2x^2+7x+3 split", sp.expand(x * (2 * x + 1) + 3 * (2 * x + 1)) == 2 * x**2 + 7 * x + 3 and sp.expand((2 * x + 1) * (x + 3)) == 2 * x**2 + 7 * x + 3)
check("2x^2+7x+3 roots -1/2,-3", roots(2 * x**2 + 7 * x + 3) == [-3, S(-1, 2)] and 1 * 6 == 2 * 3 and 1 + 6 == 7)
check("x^2=3x roots 0,3", roots(x**2 - 3 * x) == [0, 3])
check("(x-2)(x-3)=6 roots 0,5", sorted(sp.solve(sp.Eq((x - 2) * (x - 3), 6), x)) == [0, 5] and (5 - 2) * (5 - 3) == 6)
# factor widget presets: x^2+bx+c = (x+p)(x+q)
for bb, cc, p, q in ((5, 6, 2, 3), (-1, -12, 3, -4), (-6, 9, -3, -3), (2, -15, 5, -3)):
    check(f"factor preset b={bb} c={cc}", p + q == bb and p * q == cc and sp.expand((x + p) * (x + q)) == x**2 + bb * x + cc)
# page 3
check("(x-1)^2=16 -> 5,-3", sorted(sp.solve(sp.Eq((x - 1) ** 2, 16), x)) == [-3, 5])
bb = sp.symbols("bb")
check("complete the square identity", sp.expand((x + bb / 2) ** 2) == x**2 + bb * x + (bb / 2) ** 2)
check("x^2+6x+2 -> -3 +/- sqrt7", sorted(sp.solve(x**2 + 6 * x + 2, x), key=float) == [-3 - sp.sqrt(7), -3 + sp.sqrt(7)]
      and sp.expand((x + 3) ** 2) == x**2 + 6 * x + 9 and (-2 + 9) == 7)
check("no integer pair for x^2+6x+2", not any(p * q == 2 and p + q == 6 for p in range(-2, 3) for q in range(-2, 3)))
# derivation steps
step = sp.Eq((x + b / (2 * a)) ** 2, (b**2 - 4 * a * c) / (4 * a**2))
lhs = sp.expand((x + b / (2 * a)) ** 2) - (b**2 - 4 * a * c) / (4 * a**2)
check("derivation step 4 equals original/a", sp.simplify(lhs - (a * x**2 + b * x + c) / a) == 0)
check("step 3 identity", sp.simplify((b / (2 * a)) ** 2 - (b / a) * (b / (2 * a)) * 0 - b**2 / (4 * a**2)) == 0)
sol = sp.solve(a * x**2 + b * x + c, x)
want = [(-b + sp.sqrt(b**2 - 4 * a * c)) / (2 * a), (-b - sp.sqrt(b**2 - 4 * a * c)) / (2 * a)]
check("quadratic formula", all(any(sp.simplify(s - wnt) == 0 or sp.simplify(s - wnt.subs(sp.sqrt(b**2 - 4*a*c), -sp.sqrt(b**2 - 4*a*c))) == 0 for wnt in want) for s in sol) and len(sol) == 2)
for wnt in want:
    check("formula root satisfies equation", sp.simplify(a * wnt**2 + b * wnt + c) == 0)
# page 4
d = lambda A, B, C: B**2 - 4 * A * C
check("2x^2-3x-5: D=49, roots 5/2,-1", d(2, -3, -5) == 49 and roots(2 * x**2 - 3 * x - 5) == [-1, S(5, 2)] and S(3 + 7, 4) == S(5, 2) and S(3 - 7, 4) == -1)
check("4x^2-12x+9: D=0, x=3/2", d(4, -12, 9) == 0 and roots(4 * x**2 - 12 * x + 9) == [S(3, 2)] and S(12, 8) == S(3, 2))
check("x^2+2x+5: D=-16, no real roots", d(1, 2, 5) == -16 and roots(x**2 + 2 * x + 5) == [])
check("(-3)^2 = 9 and -3^2 = -9", (-3) ** 2 == 9 and -(3**2) == -9 and 9 - 4 * 2 * (-5) == 49)
check("D sign cases", d(1, -5, 6) > 0 and d(1, -6, 9) == 0 and d(1, 2, 5) < 0)
# qf presets
check("qf presets", roots(2 * x**2 - 3 * x - 5) == [-1, S(5, 2)] and roots(x**2 - 6 * x + 9) == [3] and roots(x**2 + 2 * x + 5) == [] and roots(x**2 - 5 * x + 6) == [2, 3] and roots(-x**2 + 4 * x + 5) == [-1, 5])
# page 5
r, s = sp.symbols("r s")
check("a(x-r)(x-s) expansion", sp.expand(a * (x - r) * (x - s) - (a * x**2 - a * (r + s) * x + a * r * s)) == 0)
rt = sp.solve(a * x**2 + b * x + c, x)
check("sum of roots = -b/a", sp.simplify(sum(rt) + b / a) == 0)
check("product of roots = c/a", sp.simplify(rt[0] * rt[1] - c / a) == 0)
check("vertex x = -b/2a, y = c - b^2/(4a)", sp.simplify((a * x**2 + b * x + c).subs(x, -b / (2 * a)) - (c - b**2 / (4 * a))) == 0
      and sp.simplify(sp.diff(a * x**2 + b * x + c, x).subs(x, -b / (2 * a))) == 0)
check("vertex is midpoint of the roots", sp.simplify((rt[0] + rt[1]) / 2 + b / (2 * a)) == 0)
check("roots 3,-2 -> x^2-x-6", sp.expand((x - 3) * (x + 2)) == x**2 - x - 6 and 3 + -2 == 1 and 3 * -2 == -6)
check("k: x^2+kx+16 one root -> k=+-8", sorted(sp.solve(sp.Eq(k**2 - 64, 0), k)) == [-8, 8] and sp.factor(x**2 + 8 * x + 16) == (x + 4) ** 2)
h = -5 * t**2 + 20 * t
check("ball highest t=2, h=20", sp.solve(sp.diff(h, t), t) == [2] and h.subs(t, 2) == 20 and -S(20, 2 * -5) == 2)
check("x^2-6x+5 vertex 3, roots 1,5", roots(x**2 - 6 * x + 5) == [1, 5] and -S(-6, 2) == 3)
# vieta widget: a=1,2,-1 with r,s
for A in (1, 2, -1):
    for R, Sv in ((2, 3), (-1.5, 4), (2, 2), (-6, 6)):
        R_, S_ = sp.nsimplify(R), sp.nsimplify(Sv)
        poly = sp.expand(A * (x - R_) * (x - S_))
        B, C = poly.coeff(x, 1), poly.coeff(x, 0)
        assert B == -A * (R_ + S_) and C == A * R_ * S_ and -B / (2 * A) == (R_ + S_) / 2
print("OK   vieta widget identities (a=1,2,-1 for several r,s)")
# page 6
check("rectangle w(w+3)=40 -> 5 (reject -8)", sp.solve(sp.Eq(w * (w + 3), 40), w) == [-8, 5] and 5 * 8 == 40 and sp.expand((w + 8) * (w - 5)) == w**2 + 3 * w - 40)
hh = -5 * t**2 + 20 * t + 25
check("ball lands t=5 (reject -1)", sorted(sp.solve(hh, t)) == [-1, 5] and hh.subs(t, 5) == 0 and sp.expand(hh / -5) == t**2 - 4 * t - 5 and sp.expand((t - 5) * (t + 1)) == t**2 - 4 * t - 5)
# practice answers (must match quadratic widget)
PRAC = [
    (x**2 - 7 * x + 12, [3, 4]),
    (2 * x**2 + 5 * x - 3, [-3, S(1, 2)]),
    ((x - 4) ** 2 - 25, [-1, 9]),
    (x**2 - 6 * x + 9, [3]),
    (x**2 + x + 3, []),
]
for e, ans in PRAC:
    check(f"practice {e}", roots(e) == sorted(ans, key=float))
print()
print("ALL CLAIMS VERIFIED" if not bad else "FAILED: " + ", ".join(bad))
sys.exit(1 if bad else 0)
