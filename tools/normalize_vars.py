"""Samakan penulisan matematika di bank soal.

Masalah yang diselesaikan: huruf variabel (x, y, a, b, ...) dan ekspresi yang tertulis sebagai teks biasa di satu tempat
tetapi sebagai LaTeX di tempat lain, sehingga tampilannya berbeda dan membingungkan. Aturan sekarang: ekspresi matematika
(variabel, angka dengan operator, akar, pangkat, fungsi) selalu dalam \\( ... \\); kata-kata biasa tetap teks biasa.

Dipakai sebagai tool (python tools/normalize_vars.py) dan oleh tes (tests/test_variables_typeset.py). Hasilnya idempoten."""
import glob
import json
import os
import re

SUP = {"²": "2", "³": "3"}
FUNC = {"sin": r"\sin", "cos": r"\cos", "tan": r"\tan", "log": r"\log", "ln": r"\ln", "lim": r"\lim"}
ROOT = {"sqrt", "akar"}
OPS = set("=+-*/^<>≤≥×÷%")
PROTECT = {"e.g.": "\x01", "i.e.": "\x02", "mis.": "\x03", "dst.": "\x04"}
MATHBLK = re.compile(r"(\\\(.*?\\\)|\$[^$\n]+\$)", re.S)
TOKEN = re.compile(r"""
   (?P<blk>\x00\d+\x00)
 | (?P<num>\d+(?:[.,]\d+)*)
 | (?P<word>[A-Za-z]+(?:['’][A-Za-z]+)*)
 | (?P<sup>[²³])
 | (?P<sym>[=+\-*/^<>≤≥×÷%()])
 | (?P<sp>[ \t]+)
 | (?P<comma>,)
 | (?P<other>.)
""", re.X | re.S)


def _num(n):
    return re.sub(r"(?<=\d),(?=\d)", "{,}", n)


PRODUCT = {"ax", "bx", "cx", "ab", "ac", "bc", "xy", "xz", "yz", "mx", "kx", "nx", "px", "qx"}


def _is_var(w, prev_text, nxt_text):
    if w == "a" and prev_text[-1:].isdigit():
        return True
    if w in PRODUCT:
        return True
    if len(w) != 1:
        return False
    if w.lower() != "a":
        return w.islower()
    # "a" hanya variabel bila konteksnya matematis (bukan kata sandang)
    return bool(re.match(r"(?:\(|\s*(?:[,.;:)=+\-*/^<>?≤≥]|$|(?:and|or|dan|atau|is|are|adalah|then|to|if)\b))", nxt_text))


def _operand(t):
    kind, val = t[0], t[1]
    return kind in ("blk", "num", "sup") or (kind == "word" and val.lower() not in FUNC and val.lower() not in ROOT) or (kind == "sym" and val == ")")


def _two_operands(toks, j, s):
    """Spasi di indeks j memisahkan dua operan tanpa operator (mis. blok lalu angka)? Tanda kali "x" dikecualikan."""
    prev = toks[j - 1] if j else None
    if not prev or not _operand(prev):
        return False
    nxt = toks[j + 1]
    if not _operand(nxt):
        return False
    if nxt[0] == "word" and nxt[1] in ("x", "m", "g", "s") and prev[0] in ("num", "blk"):  # "18 x 12", "181 m2"
        return False
    if prev[0] == "blk" and nxt[0] == "blk":  # blok lama yang berdampingan digabung
        return False
    if prev[0] == "word" and prev[1] == "x" and j >= 2:  # sesudah tanda kali
        return False
    return True


_MID = re.compile(r"\\\)((?:[\s()/\d.,]*[()/][\s()/\d.,]*)|\s)\\\(")


def _sqrtfix(m):
    b = m.group(0)
    out, i = "", 0
    while True:
        k = b.find("\\sqrt(", i)
        if k < 0:
            return out + b[i:]
        d, j = 1, k + 6
        while j < len(b) and d:
            d += (b[j] == "(") - (b[j] == ")")
            j += 1
        if d:
            return out + b[i:]
        out += b[i:k] + "\\sqrt{" + b[k + 6:j - 1] + "}"
        i = j


def _mend(s):
    """Gabungkan pecahan blok lama seperti \\(x\\)(\\(x - 4) atau \\sqrt\\)(36 \\(+ 64\\)) menjadi satu blok."""
    for _ in range(6):
        t = _MID.sub(lambda m: m.group(1), s)
        if t == s:
            break
        s = t
    return re.sub(r"\\\(.*?\\\)", _sqrtfix, s)


def typeset(text):
    """Ubah teks (campuran kalimat dan matematika) menjadi kalimat dengan semua matematika di dalam \\( ... \\)."""
    if not text or not isinstance(text, str):
        return text
    s = _mend(text)
    for k, v in PROTECT.items():
        s = s.replace(k, v)
    blocks = []

    def keep(m):
        blocks.append(m.group(0))
        return f"\x00{len(blocks) - 1}\x00"

    def keep_if_math(m):
        b = m.group(0)
        if b.startswith("$"):  # "$" juga tanda dolar; anggap rumus hanya bila isinya tidak berupa kata biasa
            if re.search(r"[A-Za-z]{3,}", re.sub(r"\\[A-Za-z]+", "", b[1:-1])):
                return b
        return keep(m)

    s = MATHBLK.sub(keep_if_math, s)
    toks = []
    for m in TOKEN.finditer(s):
        toks.append((m.lastgroup, m.group(0), m.end()))
    out, i, n = [], 0, len(toks)

    def mathy(k, depth):
        kind, val, end = toks[k]
        if kind in ("blk", "num", "sup"):
            return True
        if kind == "sym":
            return True
        if kind == "comma":
            return depth > 0
        if kind == "word":
            if val.lower() in ROOT:
                return s[end:end + 1] == "("
            if val.lower() in FUNC or val == "pi":
                return True
            return _is_var(val, s[:end - len(val)], s[end:])
        return False

    while i < n:
        kind, val, end = toks[i]
        if not mathy(i, 0) or kind == "sym" and val not in "(-=" and not (val in "+-" and i + 1 < n and toks[i + 1][0] in ("num", "word", "blk")):
            out.append(val)
            i += 1
            continue
        # kumpulkan run
        j, depth, last = i, 0, i
        while j < n:
            k2, v2, e2 = toks[j]
            if k2 == "sp":
                # spasi hanya boleh bila token berikut juga matematis dan bukan dua operan berurutan ("f(x) 2 units")
                if j + 1 < n and mathy(j + 1, depth) and not _two_operands(toks, j, s) and not (toks[j + 1][0] == "word" and toks[j + 1][1] in ("a",) and not _is_var("a", "", s[toks[j + 1][2]:])):
                    j += 1
                    continue
                break
            if not mathy(j, depth):
                break
            if k2 == "sym" and v2 == "(":
                depth += 1
            elif k2 == "sym" and v2 == ")":
                if depth == 0:
                    break
                depth -= 1
            j += 1
            last = j
        run = toks[i:last]
        # buang operator/kurung pembuka yang menggantung di ujung
        depth_chk, unmatched = 0, []
        for q_, t_ in enumerate(run):
            if t_[0] == "sym" and t_[1] == "(":
                unmatched.append(q_)
            elif t_[0] == "sym" and t_[1] == ")" and unmatched:
                unmatched.pop()
        if unmatched:
            u = unmatched[0]
            if u == 0:
                out.append(run[0][1])
                i += 1
                continue
            run = run[:u]
        tail, popped = "", 0
        while run and (run[-1][0] == "sym" and run[-1][1] in "+-*/^<>=×÷(" or run[-1][0] in ("comma", "sp")):
            tail = run.pop()[1] + tail
            popped += 1
        if not run:
            out.append(val)
            i += 1
            continue
        i += len(run) + popped
        txt = "".join(t[1] for t in run)
        has_var = any(t[0] == "word" for t in run)
        has_blk = any(t[0] == "blk" for t in run)
        has_op = any(t[0] == "sym" and t[1] in "=^/<>≤≥×*+÷" for t in run) or bool(re.search(r"\d\s?-\s?\d", txt))
        if not (has_var or has_blk or has_op):
            out.append(txt + tail)
            continue
        if len(run) == 1 and run[0][0] == "blk":
            out.append(txt + tail)
            continue
        out.append(_latex(run, blocks) + tail)
    res = "".join(out)

    def back(m):
        return blocks[int(m.group(1))]

    res = re.sub(r"\x00(\d+)\x00", back, res)
    for k, v in PROTECT.items():
        res = res.replace(v, k)
    return res


def _latex(run, blocks):
    """run = daftar token (kind, text, end); hasilnya string '\\( ... \\)'."""
    parts = []
    k, n = 0, len(run)
    # pass 1: token -> potongan LaTeX
    seq = []
    for kind, val, _ in run:
        if kind == "blk":
            b = blocks[int(val.strip("\x00"))]
            seq.append(("b", b[2:-2] if b.startswith("\\(") else b[1:-1]))
        elif kind == "num":
            seq.append(("n", _num(val)))
        elif kind == "word":
            lv = val.lower()
            if lv in FUNC:
                seq.append(("f", FUNC[lv] + " "))
            elif lv in ROOT:
                seq.append(("r", "sqrt"))
            elif val == "pi":
                seq.append(("n", r"\pi "))
            else:
                seq.append(("v", val))
        elif kind == "sup":
            seq.append(("^", "^" + SUP[val]))
        elif kind == "sym":
            seq.append(("o", {"×": r"\times ", "≤": r"\le ", "≥": r"\ge ", "÷": r"\div ", "%": r"\%", "*": r"\cdot "}.get(val, val)))
        elif kind == "comma":
            seq.append(("o", ", "))
        else:
            seq.append(("o", val))
    # blok lama yang diawali "x " (maksudnya tanda kali) -> \times
    for k, (t, v) in enumerate(seq):
        if t == "b" and re.match(r"x\s+[\d\\(]", v):
            seq[k] = ("b", r"\times " + v[1:].lstrip())
    # pass 2: "x" sebagai tanda kali di antara angka; satuan "m" setelah angka
    idx = [k for k, (t, v) in enumerate(seq) if not (t == "o" and v.isspace())]
    for a, k in enumerate(idx):
        prv = seq[idx[a - 1]] if a else None
        nxt = seq[idx[a + 1]] if a + 1 < len(idx) else None
        if seq[k] == ("v", "x") and prv and nxt and prv[0] in ("n", "b") and nxt[0] in ("n", "b"):
            seq[k] = ("o", r"\times ")
        elif seq[k][0] in ("v", "b") and seq[k][1] in ("m", "g", "s") and prv and prv[0] in ("n", "b") and not (nxt and nxt[0] == "v") and k and seq[k - 1][0] == "o" and seq[k - 1][1].isspace():
            u = r"\,\mathrm{" + seq[k][1] + "}"
            if k + 1 < len(seq) and seq[k + 1] == ("n", "2"):
                u += "^2"
                seq[k + 1] = ("o", "")
            seq[k] = ("o", u)
    # pass 3: sqrt( ... ) -> \sqrt{ ... }
    res, k = [], 0
    while k < len(seq):
        t, v = seq[k]
        if t == "r" and k + 1 < len(seq) and seq[k + 1] == ("o", "("):
            depth, m = 1, k + 2
            inner = []
            while m < len(seq) and depth:
                if seq[m] == ("o", "("):
                    depth += 1
                elif seq[m] == ("o", ")"):
                    depth -= 1
                    if depth == 0:
                        break
                inner.append(seq[m])
                m += 1
            if depth == 0:
                res.append(r"\sqrt{" + "".join(x[1] for x in inner) + "}")
                k = m + 1
                continue
        if t == "r":
            res.append(r"\sqrt ")
        elif t == "o" and v == "^" and k + 1 < len(seq) and seq[k + 1] == ("o", "("):
            depth, m, inner = 1, k + 2, []
            while m < len(seq) and depth:
                if seq[m] == ("o", "("):
                    depth += 1
                elif seq[m] == ("o", ")"):
                    depth -= 1
                    if depth == 0:
                        break
                inner.append(seq[m])
                m += 1
            if depth == 0:
                res.append("^{" + "".join(x[1] for x in inner) + "}")
                k = m + 1
                continue
            res.append(v)
        else:
            res.append(v)
        k += 1
    body = "".join(res)
    body = re.sub(r"\s+", " ", body).strip()
    body = body.replace("^ ", "^")
    return "\\(" + body + "\\)"


def norm_option(t):
    """Opsi = LaTeX murni; huruf variabel di dalam \\text{...} jadi $...$ (mode teks KaTeX)."""
    def fix(m):
        inner = m.group(1)
        if re.fullmatch(r"\s*/?\s*[A-Za-z]{1,3}(/[A-Za-z]{1,3})?\s*", inner) or re.fullmatch(r"\s*(km|m|cm|mm|kg|g|s|h)(/[a-z]+)?\s*", inner):
            return m.group(0)  # satuan
        inner = re.sub(r"(?<![A-Za-z0-9\\'’_{$])(\d*)([b-z])(?![A-Za-z0-9'’_}$])", lambda k: "$" + k.group(1) + k.group(2) + "$", inner)
        inner = re.sub(r"(?<![A-Za-z0-9\\'’_{$])(\d*)(a)(?![A-Za-z0-9'’_}$])(?=\s*(?:[,.;:)=+\-*/^<>?≤≥]|\s(?:and|or|dan|atau|is|are|adalah)\b))",
                       lambda k: "$" + k.group(1) + "a$", inner)
        return "\\text{" + inner + "}"
    return re.sub(r"\\text\{([^{}]*)\}", fix, t)


def norm_q(q):
    for k in ("stem", "solution"):
        if q.get(k):
            q[k] = typeset(q[k])
    for o in q.get("options", []):
        if isinstance(o.get("text"), str):
            o["text"] = norm_option(o["text"])
        if o.get("reason"):
            o["reason"] = typeset(o["reason"])
    return q


def questions(d):
    if isinstance(d, dict):
        if "stem" in d and "options" in d:
            yield d
        else:
            for v in d.values():
                yield from questions(v)
    elif isinstance(d, list):
        for v in d:
            yield from questions(v)


def dump_like(raw, d):
    orig = json.loads(raw)
    for kw in ({"ensure_ascii": False, "separators": (",", ":")}, {"ensure_ascii": False, "indent": 2}, {"ensure_ascii": False, "indent": 1}):
        if json.dumps(orig, **kw) == raw.strip():
            return json.dumps(d, **kw)
    return json.dumps(d, ensure_ascii=False, indent=2)


def main():
    app = os.path.join(os.path.dirname(__file__), "..", "app")
    for f in sorted(glob.glob(os.path.join(app, "*bank*.json"))):
        raw = open(f, encoding="utf-8").read()
        d = json.loads(raw)
        n = 0
        for q in questions(d):
            before = json.dumps(q, ensure_ascii=False, sort_keys=True)
            norm_q(q)
            n += before != json.dumps(q, ensure_ascii=False, sort_keys=True)
        open(f, "w", encoding="utf-8").write(dump_like(raw, d) + ("\n" if raw.endswith("\n") else ""))
        print(os.path.basename(f), "changed", n)


if __name__ == "__main__":
    main()
