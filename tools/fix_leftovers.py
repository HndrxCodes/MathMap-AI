"""Perbaikan manual sisa-sisa pemformatan yang tidak bisa ditangani otomatis (dijalankan sekali setelah normalize_vars)."""
import glob, json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import normalize_vars as N

R = [
 (r"\sqrt{x^2 + x\}) behaves like \(x\)", r"\sqrt{x^2 + x}\) behaves like \(x\)"),
 (r"1/(\sqrt{1 + 1/x} + 1\))", r"1/(\sqrt{1 + 1/x} + 1)\)"),
 (r"\(x(y + 2) - 3(y + 2\)).", r"\(x(y + 2) - 3(y + 2)\)."),
 (r"Evaluated each \(\log (2\) and \(3\)) but", r"Evaluated each of \(\log 2\) and \(\log 3\) but"),
 (r"\(x = (3 +- \sqrt{17}\))/4.", r"\(x = (3 \pm \sqrt{17})/4\)."),
 (r"Qd = kA(T_\(1 - T_2\)). Divide by kA: Qd/(kA) = T_1 - T_2. Add T_2: T_1 = Qd/(kA) + T_2.",
  r"\(Qd = kA(T_1 - T_2)\). Divide by \(kA\): \(Qd/(kA) = T_1 - T_2\). Add \(T_2\): \(T_1 = Qd/(kA) + T_2\)."),
 (r"Kalikan dengan sekawan (\(3\) + akar \(3\)). Penyebut: \(9 - 3 = 6\). Pembilang: \(6(3\) + akar \(3\)). Hasil (\(6(3\) + akar \(3))/6 = 3\) + akar 3.",
  r"Kalikan dengan sekawan \(3 + \sqrt{3}\). Penyebut: \(9 - 3 = 6\). Pembilang: \(6(3 + \sqrt{3})\). Hasil \(6(3 + \sqrt{3})/6 = 3 + \sqrt{3}\)."),
 (r"\pi x 5^{2}", r"\pi \times 5^{2}"),
 (r"= 181 m2\)", r"= 181 \,\mathrm{m}^2\)"),
 (r"= 2{,}64 m2\)", r"= 2{,}64 \,\mathrm{m}^2\)"),
 (r"= 1{,}848 m3 = 1.848\) liter", r"= 1{,}848 \,\mathrm{m}^3 = 1.848\) liter"),
 (r"= 30 m2\)", r"= 30 \,\mathrm{m}^2\)"),
 (r"\(= 2 x (1/2 \times 4 \times 1{,}5) = 6 m2\)", r"\(= 2 \times (1/2 \times 4 \times 1{,}5) = 6 \,\mathrm{m}^2\)"),
 (r"Total \(36 m2\)", r"Total \(36 \,\mathrm{m}^2\)"),
 (r"Dua segitiga \(= 2 x (1/2 \times 4 \times 1{,}5) = 6 m2\)", r"Dua segitiga \(= 2 \times (1/2 \times 4 \times 1{,}5) = 6 \,\mathrm{m}^2\)"),
 (r"Computes (\(g\) ∘ \(f\))(-2) instead:", r"Computes \((g \circ f)(-2)\) instead:"),
 (r"as (-3 \times \(2/3\))^\(2 = (-2)^2 = 4\), then", r"as \((-3 \times 2/3)^2 = (-2)^2 = 4\), then"),
 (r"as (\sqrt{\(x\)}-2)(\sqrt{\(x\)}\(+2\)) but", r"as \((\sqrt{x}-2)(\sqrt{x}+2)\) but"),
 (r"as 1/(2\sqrt{\(x\)}) and denominator", r"as \(1/(2\sqrt{x})\) and denominator"),
 (r"getting (\sqrt{\(x\)}\(+2)/(x+4)\) or similar", r"getting \((\sqrt{x}+2)/(x+4)\) or similar"),
 (r"Distributes -2 as \(-2\cdot 3x = -6x\)", r"Distributes \(-2\) as \(-2\cdot 3x = -6x\)"),
 (r"Use the formula \((a+b)^2=a^2+2ab+b^2\). Here \(a=x\) and \(b=3\), so \((x+3)^2=x^2+2\)\cdot \(x\)\cdot\(3+3^2=x^2+6x+9\).",
  r"Use the formula \((a+b)^2=a^2+2ab+b^2\). Here \(a=x\) and \(b=3\), so \((x+3)^2=x^2+2\cdot x\cdot 3+3^2=x^2+6x+9\)."),
 (r"calculated as \(x\)\cdot3 instead of 2\cdot \(x\)\cdot3.", r"calculated as \(x\cdot 3\) instead of \(2\cdot x\cdot 3\)."),
 (r"dropping the middle term 2\cdot \(x\)\cdot3.", r"dropping the middle term \(2\cdot x\cdot 3\)."),
]

def walk(o, f):
    if isinstance(o, dict):
        return {k: walk(v, f) for k, v in o.items()}
    if isinstance(o, list):
        return [walk(v, f) for v in o]
    return f(o) if isinstance(o, str) else o

used = set()
def fx(s):
    for a, b in R:
        if a in s:
            s = s.replace(a, b); used.add(a)
    return s

for p in sorted(glob.glob(os.path.join(os.path.dirname(__file__), "..", "app", "*bank*.json"))):
    raw = open(p, encoding="utf-8").read()
    d = json.loads(raw)
    n = walk(d, fx)
    if n != d:
        open(p, "w", encoding="utf-8").write(N.dump_like(raw, n))
print("unused:", [a[:40] for a, _ in R if a not in used])
