import io, sys, shutil
sys.stdout.reconfigure(encoding='utf-8')
P = r'C:\Users\Public\_domik_scene.js'
s = io.open(P, encoding='utf-8').read()
shutil.copy2(P, r'C:\Users\Public\_domik_scene_do-panoramy.js')

def rep(old, new):
    global s
    n = s.count(old)
    assert n == 1, 'anchor hits=%d: %r' % (n, old[:70])
    s = s.replace(old, new)

# 1) задняя стена больше не сплошная
rep(
"""  // задняя и боковые стены — сплошные
  box(W, wallH, 0.12, matWall, 0, y0 + wallH / 2, -D / 2 + 0.06, domik);       // задняя (к воде)
  box(0.12, wallH, D, matWall, -W / 2 + 0.06, y0 + wallH / 2, 0, domik);       // левая
  box(0.12, wallH, D, matWall, W / 2 - 0.06, y0 + wallH / 2, 0, domik);        // правая""",
"""  // боковые стены — сплошные; задняя (к воде) — панорамные раздвижные двери
  box(0.12, wallH, D, matWall, -W / 2 + 0.06, y0 + wallH / 2, 0, domik);       // левая
  box(0.12, wallH, D, matWall, W / 2 - 0.06, y0 + wallH / 2, 0, domik);        // правая""")

# 2) задняя стена: остекление во всю стену
rep(
"""  // ручка двери (правое полотно — вход)
  box(0.05, 0.28, 0.06, matMetal, openW / 2 - 0.22, y0 + 1.05, zGlass + 0.06, front);""",
"""  // ручка двери (правое полотно — вход)
  box(0.05, 0.28, 0.06, matMetal, openW / 2 - 0.22, y0 + 1.05, zGlass + 0.06, front);

  // задняя стена (к озеру): панорамные раздвижные двери во всю стену 4,5 м
  var backH = 2.32;
  var back = new THREE.Group();
  back.position.set(0, 0, -D / 2 + 0.02);
  domik.add(back);
  box(W, wallH - backH, 0.12, matWall, 0, y0 + backH + (wallH - backH) / 2, -D / 2 + 0.06, domik); // перемычка сверху
  box(W + 0.12, 0.1, 0.14, matFrame, 0, y0 + backH + 0.05, 0, back);            // верхняя обвязка
  box(W + 0.12, 0.1, 0.14, matFrame, 0, y0 + 0.05, 0, back);                    // нижняя обвязка
  box(0.1, backH + 0.1, 0.14, matFrame, -W / 2 - 0.05, y0 + backH / 2, 0, back); // стойка слева
  box(0.1, backH + 0.1, 0.14, matFrame, W / 2 + 0.05, y0 + backH / 2, 0, back);  // стойка справа
  for (var jb = 1; jb < 4; jb++) {                                              // 4 полотна
    box(0.07, backH, 0.13, matFrame, -W / 2 + jb * (W / 4), y0 + backH / 2, 0, back);
  }
  box(W, backH, 0.03, matGlass, 0, y0 + backH / 2, 0, back);                    // стекло
  box(W, 0.06, 0.08, matFrame, 0, y0 + 0.03, 0, back);                          // нижний рельс раздвижки
  box(0.05, 0.28, 0.06, matMetal, -W / 2 + 0.22, y0 + 1.05, -0.06, back);       // ручка раздвижной двери""")

# 3) окно на задней стене убираем, боковое оставляем
rep(
"""  // окно на левой стене и на задней стене""",
"""  // окно на левой стене""")
rep(
"""  sideWindow(-W / 2 + 0.02, 1.1, Math.PI / 2, 1.1, 1.25);
  sideWindow(0.9, -D / 2 + 0.02, 0, 1.2, 1.2);""",
"""  sideWindow(-W / 2 + 0.02, 1.1, Math.PI / 2, 1.1, 1.25);""")

io.open(P, 'w', encoding='utf-8').write(s)
print('patched, bytes =', len(s.encode('utf-8')))
