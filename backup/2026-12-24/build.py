# -*- coding: utf-8 -*-
import io

LIB = io.open(r'C:\Users\Public\_three_r128.js', encoding='utf-8').read()
SCENE = io.open(r'C:\Users\Public\_domik_scene.js', encoding='utf-8').read()

HTML = u'''<!doctype html><html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<title>Один домик на местности — 3D (домик + беседка-гриль + парковка)</title>
<style>
  html,body{margin:0;height:100%;overflow:hidden;background:#0e1210;
            font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif}
  #c{display:block;width:100vw;height:100vh;touch-action:none}
  #hud{position:fixed;top:10px;left:10px;right:10px;display:flex;gap:7px;flex-wrap:wrap;align-items:center;pointer-events:none}
  #hud .t{color:#fff;font-weight:700;font-size:15px;text-shadow:0 1px 3px #000;margin-right:auto}
  button{pointer-events:auto;border:0;border-radius:9px;padding:8px 13px;font-weight:600;font-size:13.5px;
         cursor:pointer;background:#a34a32;color:#fff;box-shadow:0 2px 8px rgba(0,0,0,.4)}
  button.sec{background:rgba(20,22,18,.72);color:#fff}
  button.off{opacity:.45}
  #help{position:fixed;left:10px;bottom:10px;color:#fff;font-size:12.5px;background:rgba(20,22,18,.66);
        padding:9px 12px;border-radius:9px;line-height:1.55;max-width:340px}
  #help b{color:#ffd9a0}
  #legend{position:fixed;right:10px;bottom:10px;color:#fff;font-size:12.5px;background:rgba(20,22,18,.66);
          padding:10px 13px;border-radius:9px;line-height:1.6;max-width:330px}
  #legend .h{font-weight:700;color:#ffd9a0;margin-bottom:4px}
  #legend span{color:#cfe0c4}
  @media (max-width:820px){
    #hud{gap:6px}
    #hud .t{font-size:12.5px;flex-basis:100%;margin-bottom:2px}
    button{padding:7px 10px;font-size:12.5px}
    #help{display:none}
    #legend{font-size:11px;max-width:56vw;padding:8px 10px;line-height:1.5}
  }
  @media (max-width:520px){
    #legend{max-width:74vw}
  }
</style></head><body>
<canvas id="c"></canvas>
<div id="hud">
  <span class="t">ГЛЭМПИНГ ОСТРОВ · один домик: домик + беседка-гриль + парковка</span>
  <button data-v="all">Общий вид</button>
  <button data-v="top" class="sec">План сверху</button>
  <button data-v="domik" class="sec">К домику</button>
  <button data-v="gazebo" class="sec">Беседка</button>
  <button data-v="parking" class="sec">Парковка</button>
  <button data-v="exit" class="sec">Выезд машины</button>
  <button data-v="water" class="sec">Со стороны воды</button>
  <button data-v="nastil" class="sec">Настил у воды</button>
  <button id="btnLabels" class="sec">Подписи</button>
  <button id="btnFence" class="sec">Заборчик</button>
</div>
<div id="help"><b>Мышь</b> — тащить, чтобы обернуться вокруг домика; <b>колесо</b> — приблизить.<br>
Кнопки сверху — готовые точки обзора. «Заборчик» — показать/скрыть ограждение.</div>
<div id="legend">
  <div class="h">Что на участке одного домика</div>
  <div>Домик <span>4,5 × 4,4 м</span> (тёплый контур 3,9 × 3,9), терраса <span>4,5 × 1,5 м</span> — лиственница</div>
  <div>Фундамент — <span>бетонные блоки</span>, забирка из имитации бруса</div>
  <div>Сафари-тент <span>без стенок</span> <span>3,6 × 3,6 м</span>: мангал, стол, две лавочки, свет, настил — щебёнка</div>
  <div>Деревянный настил вдоль воды — <span>доска поперёк, ширина 1,8 м</span>, на столбах, почти на уровне воды</div>
  <div>Парковка <span>2,8 × 4,6 м</span> — гравий, у входа с суши</div>
  <div>Дорожка одна — <span>подъезд для машины</span>: от общей дороги к парковке, по прямой</div>
  <div>Домики идут вдоль берега <span>западной и восточной дугами</span>, шаг 29,7 м: до пати-тента к воде одним боком, после — другим</div>
  <div>Заборчик — <span>боковые отрезки по обе стороны</span> участка + <span>буквой Г</span> у беседки (охватывает беседку), доска 25×100, высота 1,5 м</div>
  <div>Домик стоит <span>к воде боком</span>, вход и терраса — с суши</div>
</div>
<script>__LIB__</script>
<script>__SCENE__</script>
</body></html>
'''

out = HTML.replace('__LIB__', LIB).replace('__SCENE__', SCENE)
dst = r'C:\Users\Алекс\Desktop\ОСТРОВ-ПРОЕКТ\ДОМИК-3D.html'
io.open(dst, 'w', encoding='utf-8').write(out)
io.open(r'C:\Users\Public\_domik3d.html', 'w', encoding='utf-8').write(out)
print('written:', dst, len(out), 'bytes')
