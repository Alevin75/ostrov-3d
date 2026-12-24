# -*- coding: utf-8 -*-
import io, sys
sys.stdout.reconfigure(encoding='utf-8')
SP = r'C:\Users\Public\_domik_scene.js'
BP = r'C:\Users\Public\build_domik3d.py'

s = io.open(SP, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    assert n == cnt, 'NOT FOUND (%d): %r' % (n, old[:80])
    s = s.replace(old, new)

# боковые отрезки — как было (до общей дороги) + буквой Г у беседки, соединённый с боковым
rep('var FENCE_X = 7.2, Z_FROM = -4.4, Z_TO = 10.4;   // Z_TO — конец беседки',
    'var FENCE_X = 7.2, Z_FROM = -4.4, Z_TO = 16.8;   // боковые отрезки — до общей дороги\n'
    '  var GAZ_Z = 10.4;                                // конец беседки — здесь перекладина Г')

rep('  fenceLine(-FENCE_X, Z_FROM, -FENCE_X, Z_TO);        // вдоль участка, со стороны беседки\n'
    '  fenceLine(-FENCE_X, Z_TO, -1.8, Z_TO);              // вбок под беседку, до её дальнего края',
    '  fenceLine(-FENCE_X, Z_FROM, -FENCE_X, Z_TO);        // левый боковой отрезок\n'
    '  fenceLine(FENCE_X, Z_FROM, FENCE_X, Z_TO);          // правый боковой отрезок\n'
    '  fenceLine(-FENCE_X, GAZ_Z, -1.8, GAZ_Z);            // буквой Г: вбок под беседку, до её края')

# подпись
L = s.split('\n')
hit = [i for i, l in enumerate(L) if l.startswith("  makeLabel('Заборчик")]
assert len(hit) == 1, hit
L[hit[0]] = "  makeLabel('Заборчик: боковые отрезки по обе стороны + буквой Г у беседки, доска 25×100, 1,5 м', -7.2, 2.4, 3.0, 6.0);"
s = '\n'.join(L)

io.open(SP, 'w', encoding='utf-8').write(s)
print('scene ok, chars =', len(s))

# легенда
b = io.open(BP, encoding='utf-8').read()
out = []
for l in b.split('\n'):
    if 'Заборчик' in l and 'span' in l:
        out.append('  <div>Заборчик — <span>боковые отрезки по обе стороны</span> участка + <span>буквой Г</span> у беседки (охватывает беседку), доска 25×100, высота 1,5 м</div>')
        continue
    out.append(l)
io.open(BP, 'w', encoding='utf-8').write('\n'.join(out))
print('builder ok')
