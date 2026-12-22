"""Cek setiap klaim matematika di app/readings/factoring.md dan preset alatnya dengan sympy.
Jalankan: python tools/verify_factoring_reading.py  (kode keluar 1 bila ada yang salah)."""
import re
import sys
from math import gcd
import sympy as sp

x = sp.symbols("x")
bad = []


def check(label, ok):
    print("OK  " if ok else "FAIL", label)
    if not ok:
        bad.append(label)


def same(a, b):
    return sp.expand(a - b) == 0


def complete(expr, factored):
    """sama nilainya, dan bentuk faktornya sama dengan factor() sympy"""
    return same(expr, factored) and same(sp.factor(expr), factored)


# halaman 1-7: setiap faktorisasi yang disebut di teks
for lhs, rhs in [
    (x**2 + 5*x + 6, (x+2)*(x+3)), (x**2 + 7*x + 10, (x+2)*(x+5)), ((x+3)**2, x**2 + 6*x + 9),
    (6*x**2 + 9*x, 3*x*(2*x+3)), (8*x**3 - 12*x**2, 4*x**2*(2*x-3)), (x*(x+4) + 2*(x+4), (x+4)*(x+2)), (5*x**2 + 5*x, 5*x*(x+1)),
    (x**2 + 9*x + 20, (x+4)*(x+5)), (x**2 + 7*x + 12, (x+3)*(x+4)),
    (x**2 - 8*x + 15, (x-3)*(x-5)), (x**2 + 2*x - 24, (x+6)*(x-4)), (x**2 - x - 6, (x-3)*(x+2)),
    (3*x**2 - 10*x + 8, (x-2)*(3*x-4)), (2*x**2 + 7*x + 3, (2*x+1)*(x+3)),
    (9*x**2 - 49, (3*x-7)*(3*x+7)), (x**2 - 12*x + 36, (x-6)**2), (2*x**3 - 8*x, 2*x*(x-2)*(x+2)), (2*x**2 - 18, 2*(x-3)*(x+3)),
]:
    check(f"{lhs} = {rhs}", same(lhs, rhs))
check("wrong examples really are wrong", not same((x+3)*(x-2), x**2 - x - 6) and not same((x+1)*(x+6), 2*x**2+7*x+3))
check("x^2+2x+5 and x^2+16 do not factor", sp.factor(x**2+2*x+5) == x**2+2*x+5 and sp.factor(x**2+16) == x**2+16)
check("(2x-6)(x+3) expands to 2x^2-18", same((2*x-6)*(x+3), 2*x**2-18))
check("(x^2-9)/(x-3) = x+3", sp.cancel((x**2-9)/(x-3)) == x+3)

js = open("public/app24.js", encoding="utf-8").read()
# fbox
for b, c in ((5, 6), (-7, 12), (2, -15), (-3, -10)):
    sols = [(p, q) for p in range(-8, 9) for q in range(-8, 9) if p+q == b and p*q == c]
    check(f"box preset {b},{c} is solvable on the sliders", bool(sols))
# fsign
for b, c, p, q in ((7, 10, 2, 5), (-9, 14, -2, -7), (3, -18, 6, -3), (-4, -21, 3, -7), (-11, 24, -3, -8), (5, -14, 7, -2)):
    check(f"sign preset {b},{c}", p+q == b and p*q == c)
# fac: a,b,c, pasangan, faktor, pilihan
for a, b, c, m, n, (g, h), (k, l), opts in [
    (2, 7, 3, 1, 6, (2, 1), (1, 3), [(2, 3), (1, 6), (3, 4)]), (3, -10, 8, -6, -4, (1, -2), (3, -4), [(-3, -8), (-6, -4), (-2, -12)]),
    (6, 7, 2, 3, 4, (2, 1), (3, 2), [(2, 6), (1, 12), (3, 4)]), (4, 4, -3, -2, 6, (2, -1), (2, 3), [(-2, 6), (-3, 4), (1, 3)]),
]:
    right = [o for o in opts if o[0]*o[1] == a*c and o[0]+o[1] == b]
    check(f"ac preset {a},{b},{c}", len(right) == 1 and complete(a*x**2+b*x+c, (g*x+h)*(k*x+l)) and {k*h, l*g} == {m, n}
          and sorted(right[0]) == sorted((m, n)) and same(k*x*(g*x+h) + l*(g*x+h), a*x**2+b*x+c))
# fgcf: setiap contoh punya tepat satu pilihan terbesar
for terms, opts in [([(6, 2), (9, 1)], [(3, 0), (1, 1), (3, 1), (6, 1)]), ([(8, 3), (-12, 2)], [(4, 0), (2, 2), (4, 2), (8, 2)]),
                    ([(5, 2), (5, 1)], [(5, 0), (1, 1), (5, 1), (5, 2)]), ([(10, 3), (15, 2), (-20, 1)], [(5, 1), (10, 1), (5, 2), (1, 1)])]:
    g = gcd(*[t[0] for t in terms]), min(t[1] for t in terms)
    check(f"gcf preset {terms}", opts.count(g) == 1)
# latihan
items = re.findall(r"\{q:'([^']+)',e:'[^']+',a:'([^']+)',hint", js)
check("six practice problems", len(items) == 6)
tr = sp.parsing.sympy_parser
for q, a in items:
    conv = lambda s: tr.parse_expr(s.replace("^", "**"), transformations=tr.standard_transformations + (tr.implicit_multiplication_application,), local_dict={"x": x})
    check(f"practice {q} -> {a}", complete(conv(q), conv(a)))
sys.exit(1 if bad else 0)
