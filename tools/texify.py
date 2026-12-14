"""Bungkus bagian matematika dalam teks biasa (stem, solution, why) dengan \\( ... \\) agar dirender KaTeX.
Pakai \\( \\) (bukan $) supaya tanda dolar untuk uang tetap aman. Heuristik konservatif."""
import re
MATHCH = re.compile(r'^[0-9A-Za-zℓ.,^{}()\[\]|+\-−×*/=<>≤≥÷±√π\\_!]+$')
OPTOK = {'=', '+', '×', '*', '≤', '≥', '<', '>', '÷', '/', '<=', '>=', '!='}
DASH = {'-', '−'}
OPMAP = {'<=': r'\le', '>=': r'\ge', '!=': r'\ne', 'ℓ': r'\ell', '−': '-', '×': r'\times', '*': r'\cdot', '≤': r'\le', '≥': r'\ge', '÷': r'\div', '±': r'\pm', 'π': r'\pi', '√': r'\sqrt'}
FNAMES = re.compile(r'^(sin|cos|tan|log|ln|lim|max|min)[\(_^]')
PAIRS = {'xy', 'rs', 'ab', 'pq', 'mn', 'cd', 'bc', 'ac', 'st', 'yz', 'xz', 'kt', 'uv'}
STOP = {'SAT', 'UTBK', 'SNBT', 'PK', 'PM', 'IQ', 'USD', 'LCD', 'GPS', 'DNA', 'CD', 'TV', 'PIN', 'ID', 'ATM', 'RAM', 'OK', 'AM', 'SMA', 'SD', 'SMP', 'GCF', 'LCM', 'FPB', 'KPK', 'PDF', 'US', 'UK'}
NEXT_A = {'alone', 'and', 'is', 'to', 'at', 'on', 'are', 'has', 'was', 'if', 'or', 'can', 'does', 'moves', 'travels', 'runs', 'takes', 'passes', 'lies', 'dan', 'adalah'}
PREV_A = {'point', 'points', 'vertex', 'vertices', 'triangle', 'angle', 'from', 'to', 'between', 'and', 'at', 'titik', 'segitiga', 'sudut', 'dari', 'ke', 'dan', 'jika'}


def _strip(tok):
    if re.fullmatch(r'\(?\d+!\)?[.,;:?]*', tok):
        m = re.match(r'^(.*?!\)?)([.,;:?]*)$', tok); return m.group(1), m.group(2)
    m = re.match(r'^(.*?)([.,;:?!]*)$', tok, re.S)
    return m.group(1), m.group(2)


def _kind(core, lang):
    """M = jelas matematika, V = satu huruf, N = angka, W = kata"""
    if not core or not MATHCH.match(core) and not any(c in core for c in '±√π'):
        return 'W'
    c = core
    if c.lower() == 'pi':
        return 'M'
    if re.fullmatch(r'[-−+]?\d+(?:[.,]\d+)?', c):
        return 'N'
    if re.fullmatch(r'\(?\d+!\)?', c):
        return 'M'
    inner = c.strip('()[]|').lstrip('+-−')
    if re.fullmatch(r'[A-Za-zℓ]', inner) and c.count('(') <= 1 and c.count(')') <= 1:
        return 'V'
    if c.lower() in PAIRS or (re.fullmatch(r'[A-Z]{2,3}', c.strip('()')) and c.strip('()') not in STOP):
        return 'V'
    if c in OPTOK or c in DASH:
        return 'O'
    if re.search(r'[A-Za-z]{2,}', re.sub(r'\\[A-Za-z]+|[fgh]\(|\^\{[^}]*\}', '', c)) and not FNAMES.match(c):
        # kata biasa (mis. "cm", "kota", "km/jam")
        return 'W'
    if re.search(r'[\^=<>≤≥×/±√π]|\d[A-Za-z]|[A-Za-z]\d|^[fgh]\(|^\(|\)$|^\||\|$|\\|\)\(|\)[A-Za-z0-9]|[0-9]\(', c) or FNAMES.match(c):
        return 'M'
    return 'W'


def texify(text, lang='en'):
    if not text or '\\(' in text:
        return text
    t = re.sub(r'(?<=\d) x (?=\d)', ' × ', text)
    t = re.sub(r'(?<=\d [a-z]{2}) x (?=\d)', ' × ', t)  # 30 cm x 20 cm
    t = re.sub(r'(?<=\d [a-z]) x (?=\d)', ' × ', t)
    parts = re.split(r'(\s+)', t)
    idx = [i for i, p in enumerate(parts) if p.strip()]
    info = {}
    for i in idx:
        core, tail = _strip(parts[i])
        info[i] = (core, tail, _kind(core, lang))
    for n_, i in enumerate(idx):  # huruf satuan tunggal setelah angka (6 m, 5 s) = kata biasa
        if info[i][2] == 'V' and info[i][0] in list('smglh') and n_ > 0 and info[idx[n_ - 1]][2] == 'N':
            info[i] = (info[i][0], info[i][1], 'W')
    for n_, i in enumerate(idx):  # tanda kali antara satuan/kata dan angka ("30 cm × 20 cm") tetap teks biasa
        if info[i][0] == '×' and n_ > 0 and info[idx[n_ - 1]][2] == 'W':
            info[i] = (info[i][0], info[i][1], 'W')
    out, pos = list(parts), 0
    done = set()
    k = 0
    while k < len(idx):
        i = idx[k]
        core, tail, kind = info[i]
        if kind in ('W',):
            k += 1; continue
        # bangun run dari k
        run = [i]
        e = k
        while True:
            # akhiri run bila token punya tanda baca akhir (kecuali token terakhir)
            runtxt = ''.join(parts[run[0]:idx[e] + 1])
            if info[idx[e]][1] and not (info[idx[e]][1] == ',' and runtxt.count('(') > runtxt.count(')')):
                break
            if e + 1 >= len(idx): break
            nxt = idx[e + 1]
            if info[nxt][2] == 'W': break
            if info[nxt][2] == 'O' and info[nxt][0] in DASH:
                # tanda hubung hanya bila diikuti token matematika
                if e + 2 < len(idx) and info[idx[e + 2]][2] in ('M', 'V', 'N'):
                    pass
                else:
                    break
            e += 1; run.append(idx[e])
        kinds = [info[x][2] for x in run]
        cores = [info[x][0] for x in run]
        trig = any(kk == 'M' for kk in kinds) or any(c in OPTOK for c in cores)
        single_v = len(run) == 1 and kinds[0] == 'V'
        if single_v:
            v = cores[0].strip('()[]|')
            prev = info[idx[k - 1]][0].lower() if k > 0 else ''
            nxtc = info[idx[k + 1]][0] if k + 1 < len(idx) else ''
            if lang == 'en' and v in ('a', 'I'):
                trig = False
            elif lang == 'en' and v == 'A':
                trig = prev in PREV_A or nxtc.lower() in NEXT_A or re.fullmatch(r'[A-Z]', nxtc or '-') is not None
            elif lang != 'en' and v in ('a',):
                trig = False
            elif v == 'I' and lang == 'en':
                trig = False
            else:
                trig = True
            # "s" / "m" yang menempel satuan ditangani sebagai variabel hanya jika tidak didahului angka
            if trig and re.fullmatch(r'\d+(?:[.,]\d+)?', prev or 'x') and v in 'smhd' and v.islower():
                trig = False
        if trig and not single_v:
            # buang token O di ujung
            while run and info[run[-1]][2] == 'O' and info[run[-1]][0] not in ():
                run.pop()
            while run and info[run[0]][2] == 'O' and info[run[0]][0] in DASH | {'/'}:
                run.pop(0)
        if trig and run:
            first, last = run[0], run[-1]
            body = ''.join(parts[first:last + 1])
            m = re.match(r'^(.*?)([.,;:?!]*)$', body, re.S); body, tail = m.group(1), m.group(2)
            while body.count(')') > body.count('(') and body.endswith(')'):
                body = body[:-1]; tail = ')' + tail
            while body.count('(') > body.count(')') and body.startswith('('):
                body = body[1:]; out[first - 1] = out[first - 1] + '(' if first > 0 else out[first - 1]
            body = re.sub(r'(?<![A-Za-z])pi(?![A-Za-z])', r'\\pi', body)
            body = re.sub(r'(?<=[a-z]) o (?=[a-z])', r' \\circ ', body)
            body = re.sub(r'(?<![\\A-Za-z])(sin|cos|tan|log|ln|lim)(?=[_^(])', r'\\\1', body)
            for a, b in OPMAP.items(): body = body.replace(a, b)
            body = re.sub(r'\^(-?\d+)', r'^{\1}', body)
            body = re.sub(r'(?<=\d),(?=\d)', '{,}', body) if lang != 'en' else body
            for x in range(first, last + 1): done.add(x)
            out[first] = '\\(' + body + '\\)' + tail
            for x in range(first + 1, last + 1): out[x] = ''
        k = idx.index(run[-1]) + 1 if run else k + 1
    return ''.join(out)
