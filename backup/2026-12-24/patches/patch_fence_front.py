# -*- coding: utf-8 -*-
import io, sys
sys.stdout.reconfigure(encoding='utf-8')
SP = r'C:\Users\Public\_domik_scene.js'
s = io.open(SP, encoding='utf-8').read()

def rep(old, new, cnt=1):
    global s
    n = s.count(old)
    assert n == cnt, 'NOT FOUND (%d): %r' % (n, old[:80])
    s = s.replace(old, new)

# 1) забор точно по красной линии: от левого бокового отрезка до середины участка, на уровне конца боковых
rep('  fenceLine(-FENCE_X, Z_FROM, -FENCE_X, Z_TO);        // левый боковой отрезок\n'
    '  fenceLine(FENCE_X, Z_FROM, FENCE_X, Z_TO);          // правый боковой отрезок',
    '  fenceLine(-FENCE_X, Z_FROM, -FENCE_X, Z_TO);        // левый боковой отрезок\n'
    '  fenceLine(FENCE_X, Z_FROM, FENCE_X, Z_TO);          // правый боковой отрезок\n'
    '  fenceLine(-FENCE_X, Z_TO, 0, Z_TO);                 // по красной линии: от левого бокового до середины участка')

# 2) зеркалить заборчик только у того домика, который сам зеркальный
rep('    var f2 = fence.clone(true);\n'
    '    f2.children.forEach(function (ch) {                 // зеркалим заборчик по оси берега\n'
    '      ch.position.x = -ch.position.x;\n'
    '      ch.rotation.y = -ch.rotation.y;\n'
    '    });\n'
    '    f2.position.x = dx;',
    '    var f2 = fence.clone(true);\n'
    '    if (mir === -1) {                                   // зеркалим только вместе с самим домиком\n'
    '      f2.children.forEach(function (ch) {\n'
    '        ch.position.x = -ch.position.x;\n'
    '        ch.rotation.y = -ch.rotation.y;\n'
    '      });\n'
    '    }\n'
    '    f2.position.x = dx;')

io.open(SP, 'w', encoding='utf-8').write(s)
print('scene ok, chars =', len(s))
