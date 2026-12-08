#!/usr/bin/env python3
"""يحوّل ملفات CSS عامة لملفات مقصورة على wrapper معيّن (مثال: .sec-split)."""
import re
import sys


def strip_directives(css):
    out = []
    for line in css.split('\n'):
        if re.match(r'\s*@import\b', line):
            continue
        if re.match(r'\s*@custom-variant\b', line):
            continue
        out.append(line)
    return '\n'.join(out)


def find_block(s, i):
    depth = 0
    quote = None
    n = len(s)
    while i < n:
        c = s[i]
        if quote:
            if c == '\\':
                i += 2
                continue
            if c == quote:
                quote = None
        else:
            if c in '"\'':
                quote = c
            elif c == '{':
                depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0:
                    return i
        i += 1
    raise ValueError('unbalanced braces')


def split_selectors(prelude):
    parts, depth, cur = [], 0, ''
    for ch in prelude:
        if ch == '(':
            depth += 1
        elif ch == ')':
            depth -= 1
        if ch == ',' and depth == 0:
            parts.append(cur)
            cur = ''
        else:
            cur += ch
    parts.append(cur)
    return [p.strip() for p in parts if p.strip()]


def prefix_selector(sel, scope):
    s = sel.strip()
    if not s:
        return s
    if s in (':root', 'html', 'body'):
        return scope
    if re.match(r'^(html|body)(?=[\s.:#\[]|$)', s):
        return re.sub(r'^(html|body)', scope, s, count=1)
    if s.startswith(scope):
        return s
    return scope + ' ' + s


def transform(css, scope):
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    css = strip_directives(css)
    out, i, n = [], 0, len(css)
    while i < n:
        j = css.find('{', i)
        if j == -1:
            tail = css[i:].strip()
            if tail:
                out.append(tail + '\n')
            break
        prelude = css[i:j].strip()
        end = find_block(css, j)
        body = css[j + 1:end]
        low = prelude.lower()
        if low.startswith(('@media', '@supports', '@layer', '@container', '@scope')):
            out.append(prelude + ' {\n' + transform(body, scope) + '}\n')
        elif low.startswith('@'):
            out.append(prelude + ' {' + body + '}\n')
        else:
            sels = [prefix_selector(s, scope) for s in split_selectors(prelude)]
            out.append(', '.join(sels) + ' {' + body + '}\n')
        i = end + 1
    return ''.join(out)


def main():
    out_path, scope = sys.argv[1], sys.argv[2]
    chunks = []
    for path in sys.argv[3:]:
        with open(path, encoding='utf-8') as fh:
            chunks.append('/* ---- %s ---- */\n' % path.split('/')[-1] + transform(fh.read(), scope))
    with open(out_path, 'w', encoding='utf-8') as fh:
        fh.write('/* ملف مولّد: كل الأنماط مقصورة على %s */\n' % scope + '\n'.join(chunks))
    print('wrote', out_path, len(chunks), 'sources')


if __name__ == '__main__':
    main()
