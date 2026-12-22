"""Cek matematika materi Basic Algebra (app/readings/basic-algebra.md + widget di public/app24.js) dengan sympy."""
from sympy import symbols, Eq, solve, expand, Rational as R, simplify

x, y, a, b = symbols("x y a b")
n = 0


def ok(cond, what):
    global n
    n += 1
    assert cond, what


def same(p, q, what):
    ok(expand(p - q) == 0, what)


def sol(l, r, v, what, var=x):
    ok(solve(Eq(l, r), var) == [v], what)


# halaman 1-3
ok((3 * a - 2 * b).subs({a: 4, b: -5}) == 22, "substitusi")
ok((-3) ** 2 == 9 and 3 * 2 + 8 == 14 and 11 * 2 == 22, "contoh angka")
same(4 * x + 3 - x + 5, 3 * x + 8, "suku sejenis")
same(5 * a + 2 * b - 3 * a + 4 * b, 2 * a + 6 * b, "dua huruf")
same(x**2 + 3 * x + 2 * x**2 - x, 3 * x**2 + 2 * x, "pangkat")
same(-(x - 4), -x + 4, "minus")
same(-2 * (x - 5), -2 * x + 10, "distributif negatif")
same(4 * (2 * x - 1) - 3 * (x - 2), 5 * x + 2, "dua kurung")
same((6 * x + 9) / 3, 2 * x + 3, "bagi tiap suku")
same(3 * (x + 4), 3 * x + 12, "distributif")
# halaman 4-5
sol(3 * x - 7, 11, 6, "3x-7")
sol(-2 * x + 3, 11, -4, "-2x+3")
sol(x + 7, 12, 5, "x+7")
sol(3 * (2 * x - 1) - 2 * (x - 4), 5 * x + 9, -4, "kurung dua sisi")
sol(x / 2 + x / 4, 9, 12, "pecahan")
# widget asteps
sol(5 * (x + 2), 3 * x + 16, 3, "as1")
sol((x + 3) / 2, (x - 1) / 3, -11, "as2")
sol(5 - 2 * (x - 3), 3 * x - 4 * (1 - x), R(5, 3), "as3")
ok(solve(Eq(2 * (x + 1), 2 * x + 5), x) == [], "tanpa solusi")
# widget timbangan
for p, q, r, v in [(3, 2, 14, 4), (2, -5, 9, 7), (4, 6, -2, -2), (5, -3, 17, 4)]:
    sol(p * x + q, r, v, "timbangan")
# halaman 6
sol(x + (2 * x + 5), 38, 11, "Maya")
ok(2 * 11 + 5 == 27, "Ben")
sol(8 * x + 5 * (40 - x), 245, 15, "tiket")
sol(4 + 2 * x, 18, 7, "taksi")
ok(solve(Eq(2 * y - 3 * x, 12), y) == [R(3, 2) * x + 6], "rearrange")
sol(2 * (x + 3 * x - 2), 36, 5, "persegi panjang")
ok(3 * 5 - 2 == 13, "panjang")
# halaman 7 + latihan
same(2 * (x + 3) - x, x + 6, "ekspresi")
sol(2 * (x + 3) - x, 10, 4, "persamaan")
ok(simplify((2 * x**2 + 4 * x) / (2 * x) - (x + 2)) == 0, "batalkan")
same(7 * x - 2 + 3 * x + 9, 10 * x + 7, "p1")
same(3 * (2 * x - 5) - 2 * (x - 4), 4 * x - 7, "p2")
sol(4 * x + 9, 1, -2, "p3")
sol(6 * (x - 1), 2 * x + 10, 4, "p4")
sol(x / 3 - 2, x / 5, 15, "p5")
sol(3 * x - 4, 20, 8, "p6")

print(f"{n} checks OK")
