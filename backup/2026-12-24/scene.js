/* ГЛЭМПИНГ ОСТРОВ · один домик: домик шефа (панорамные двери) + терраса + беседка-гриль с мангалом + парковка
   + заборчики до воды + общая дорога по полуострову */
(function () {
  'use strict';

  var canvas = document.getElementById('c');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (renderer.outputEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  var scene = new THREE.Scene();
  var SKY_HORIZON = 0xc6dcea;
  scene.background = new THREE.Color(SKY_HORIZON);
  scene.fog = new THREE.Fog(SKY_HORIZON, 95, 280);

  // небо: купол с вертикальным градиентом
  (function () {
    var c = document.createElement('canvas');
    c.width = 8; c.height = 256;
    var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0.00, '#3d7cb4');
    grd.addColorStop(0.42, '#7cb0d8');
    grd.addColorStop(0.72, '#b7d4e7');
    grd.addColorStop(1.00, '#dfe9ee');
    g.fillStyle = grd;
    g.fillRect(0, 0, 8, 256);
    var tex = new THREE.CanvasTexture(c);
    if (tex.encoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    var sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 20),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false }));
    sky.position.y = -30;
    scene.add(sky);
  })();

  var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 600);

  /* ---------------- свет ---------------- */
  scene.add(new THREE.HemisphereLight(0xd6ebff, 0x4d6f38, 0.60));
  var fill = new THREE.DirectionalLight(0xbdd7ea, 0.28);
  fill.position.set(-22, 15, -18);
  scene.add(fill);
  var sun = new THREE.DirectionalLight(0xfff2da, 1.45);
  sun.position.set(20, 20, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 90;
  sun.shadow.camera.left = -26;
  sun.shadow.camera.right = 26;
  sun.shadow.camera.top = 26;
  sun.shadow.camera.bottom = -26;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  scene.add(sun.target);

  /* ---------------- текстуры ---------------- */
  function noiseTexture(base, dots, count, size) {
    var c = document.createElement('canvas');
    c.width = c.height = size || 128;
    var g = c.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, c.width, c.height);
    for (var i = 0; i < (count || 900); i++) {
      g.fillStyle = dots[(Math.random() * dots.length) | 0];
      g.globalAlpha = 0.25 + Math.random() * 0.5;
      g.beginPath();
      g.arc(Math.random() * c.width, Math.random() * c.height, 1 + Math.random() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  function plankTexture(base, line, n) {
    var c = document.createElement('canvas');
    c.width = 64; c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = line;
    g.lineWidth = 1;
    for (var i = 0; i <= n; i++) {
      var y = Math.round(i * c.height / n) + 0.5;
      g.beginPath(); g.moveTo(0, y); g.lineTo(c.width, y); g.stroke();
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }

  /* ---------------- материалы ---------------- */
  var texGrass = noiseTexture('#5b8340', ['#6a9450', '#4e7434', '#7ba55c', '#557a38', '#42632c'], 1800, 128);
  texGrass.repeat.set(26, 26);
  var matGrass = new THREE.MeshStandardMaterial({ map: texGrass, roughness: 1 });

  var texGravel = noiseTexture('#8f8a80', ['#7d786f', '#a9a49b', '#6f6a62'], 1200, 128);
  texGravel.repeat.set(4, 6);
  var matGravel = new THREE.MeshStandardMaterial({ map: texGravel, roughness: 1 });

  var texPath = noiseTexture('#8b8069', ['#7a7059', '#9c917a'], 700, 128);
  var matPath = new THREE.MeshStandardMaterial({ map: texPath, roughness: 1 });

  var texRoad = noiseTexture('#8a8071', ['#79705f', '#9b917f', '#6b6355'], 1600, 128);
  texRoad.repeat.set(16, 2);
  var matRoad = new THREE.MeshStandardMaterial({ map: texRoad, roughness: 1 });
  var matRut = new THREE.MeshStandardMaterial({ color: 0x6f6759, roughness: 1 });

  var texWall = plankTexture('#c9ab7e', '#a98f63', 18);          // имитация бруса, светлая
  var matWall = new THREE.MeshStandardMaterial({ map: texWall, roughness: 0.85 });
  var texDeck = plankTexture('#b3813f', '#8f6530', 14);
  texDeck.repeat.set(3, 1);
  var matDeck = new THREE.MeshStandardMaterial({ map: texDeck, roughness: 0.9 });

  var matRoof = new THREE.MeshStandardMaterial({ color: 0x4a2b1c, roughness: 0.6, metalness: 0.35 });
  var matConcrete = new THREE.MeshStandardMaterial({ color: 0xb3b0a8, roughness: 1 });
  var matDarkWood = new THREE.MeshStandardMaterial({ color: 0x3f2a1a, roughness: 0.85 });
  var matFence = new THREE.MeshStandardMaterial({ color: 0x4b3320, roughness: 0.95 });
  var matGlass = new THREE.MeshStandardMaterial({ color: 0x9fc6d8, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.45 });
  var matFrame = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.6 });
  var matTent = new THREE.MeshStandardMaterial({ color: 0x6d6a52, roughness: 0.95, side: THREE.DoubleSide });
  var matCanvas = new THREE.MeshStandardMaterial({ color: 0xe6dcc4, roughness: 0.92, side: THREE.DoubleSide });
  var matMetal = new THREE.MeshStandardMaterial({ color: 0x2e2e30, roughness: 0.5, metalness: 0.6 });
  var matBrick = new THREE.MeshStandardMaterial({ color: 0x8b4a35, roughness: 1 });
  var matTrunk = new THREE.MeshStandardMaterial({ color: 0xd9d3c6, roughness: 1 });
  var matLeaf = new THREE.MeshStandardMaterial({ color: 0x5c8531, roughness: 0.95 });
  var matLeaf2 = new THREE.MeshStandardMaterial({ color: 0x6c9a3c, roughness: 0.95 });
  var matSpruce = new THREE.MeshStandardMaterial({ color: 0x2f5a34, roughness: 0.95 });
  var matSand = new THREE.MeshStandardMaterial({ color: 0xd6c7a1, roughness: 1 });
  var texWater = noiseTexture('#274038', ['#1f342d', '#33534a', '#1b2d27', '#3c6156'], 1800, 128);
  texWater.repeat.set(12, 5);
  var matWater = new THREE.MeshStandardMaterial({ map: texWater, color: 0xc2d6d0, roughness: 0.34, metalness: 0.10 });
  var matCarBody = new THREE.MeshStandardMaterial({ color: 0x3c4248, roughness: 0.35, metalness: 0.45 });
  var matCarGlass = new THREE.MeshStandardMaterial({ color: 0x2b3a44, roughness: 0.2, metalness: 0.4 });
  var matTire = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 1 });
  var matChair = new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 0.9 });

  function box(w, h, d, mat, x, y, z, parent) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    (parent || scene).add(m);
    return m;
  }
  function cyl(rt, rb, h, seg, mat, x, y, z, parent) {
    var m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 16), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    (parent || scene).add(m);
    return m;
  }

  /* ---------------- вода, песок, газон, общая дорога ---------------- */
  var WATER_EDGE = -5.0;                       // берег ближе к домику

  var ground = new THREE.Mesh(new THREE.PlaneGeometry(140, 40), matGrass);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, 0, 15.0);             // газон: z = -6.5 … +33.5
  ground.receiveShadow = true;
  scene.add(ground);

  var sand = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.8), matSand);
  sand.rotation.x = -Math.PI / 2;
  sand.position.set(0, 0.01, WATER_EDGE - 0.4);
  sand.receiveShadow = true;
  scene.add(sand);

  var water = new THREE.Mesh(new THREE.PlaneGeometry(140, 46), matWater);
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, WATER_EDGE - 0.8 - 23);
  scene.add(water);

  // общая дорога по полуострову — слева от участка, вдоль берега
  var ROAD_Z = 20.0;
  var road = new THREE.Mesh(new THREE.PlaneGeometry(70, 4.6), matRoad);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.02, ROAD_Z);
  road.receiveShadow = true;
  scene.add(road);
  [-0.85, 0.85].forEach(function (dz) {
    var rut = new THREE.Mesh(new THREE.PlaneGeometry(70, 0.85), matRut);
    rut.rotation.x = -Math.PI / 2;
    rut.position.set(0, 0.03, ROAD_Z + dz);
    rut.receiveShadow = true;
    scene.add(rut);
  });

  /* ---------------- деревянный настил вдоль воды (как на реальном берегу) ---------------- */
  var boardwalk = new THREE.Group();
  scene.add(boardwalk);
  var BW_W = 1.8;                              // ширина настила
  var BW_Z = WATER_EDGE - 0.5;                 // у самой кромки воды
  var BW_X1 = -34, BW_X2 = 34;                 // тянется в обе стороны за участок
  var BW_Y = 0.34;                             // настил почти на уровне воды
  var matBoard = new THREE.MeshStandardMaterial({ color: 0x9a8b73, roughness: 0.95 });

  var bwDeck = new THREE.Mesh(new THREE.BoxGeometry(BW_X2 - BW_X1, 0.09, BW_W), matDeck);
  bwDeck.position.set((BW_X1 + BW_X2) / 2, BW_Y, BW_Z);
  bwDeck.castShadow = true; bwDeck.receiveShadow = true;
  boardwalk.add(bwDeck);

  for (var bx = BW_X1 + 0.1; bx < BW_X2; bx += 0.22) {
    box(0.14, 0.04, BW_W, matBoard, bx, BW_Y + 0.065, BW_Z, boardwalk);       // доска поперёк
  }
  for (var px = BW_X1 + 0.8; px < BW_X2; px += 2.4) {
    box(0.14, 1.7, 0.14, matDarkWood, px, -0.4, BW_Z - 0.6, boardwalk);       // столбы в воду
    box(0.14, 1.7, 0.14, matDarkWood, px, -0.4, BW_Z + 0.6, boardwalk);
  }
  box(BW_X2 - BW_X1, 0.07, 0.09, matDarkWood, (BW_X1 + BW_X2) / 2, BW_Y - 0.07, BW_Z - BW_W / 2, boardwalk);
  box(BW_X2 - BW_X1, 0.07, 0.09, matDarkWood, (BW_X1 + BW_X2) / 2, BW_Y - 0.07, BW_Z + BW_W / 2, boardwalk);

  /* ---------------- дальний берег: полоса леса и полей (озеро в кольце леса) ---------------- */
  var farBank = new THREE.Mesh(new THREE.PlaneGeometry(220, 26), matGrass);
  farBank.rotation.x = -Math.PI / 2;
  farBank.position.set(0, 0.4, WATER_EDGE - 0.8 - 46 - 13);
  farBank.receiveShadow = true;
  scene.add(farBank);

  var matFarWood = new THREE.MeshStandardMaterial({ color: 0x2d5031, roughness: 1 });
  var matFarWood2 = new THREE.MeshStandardMaterial({ color: 0x254429, roughness: 1 });
  var matFarField = new THREE.MeshStandardMaterial({ color: 0x7a9455, roughness: 1 });
  for (var fx = -110; fx < 110; fx += 3.1) {
    var fh = 4.2 + Math.random() * 4.4;
    var fz = WATER_EDGE - 0.8 - 46 - 15 - Math.random() * 10;
    var fmat = Math.random() < 0.5 ? matFarWood : matFarWood2;
    var ft;
    if (Math.random() < 0.45) {
      ft = new THREE.Mesh(new THREE.SphereGeometry(fh * 0.42, 10, 8), fmat);
      ft.position.set(fx + (Math.random() - 0.5) * 2.2, fh * 0.52, fz);
      ft.scale.set(1.0, 0.85, 1.0);
    } else {
      ft = new THREE.Mesh(new THREE.ConeGeometry(fh * 0.36, fh, 9), fmat);
      ft.position.set(fx + (Math.random() - 0.5) * 2.2, fh / 2, fz);
    }
    scene.add(ft);
  }
  var fieldStrip = new THREE.Mesh(new THREE.PlaneGeometry(220, 12), matFarField);
  fieldStrip.rotation.x = -Math.PI / 2;
  fieldStrip.position.set(0, 0.35, WATER_EDGE - 0.8 - 46 - 8);
  scene.add(fieldStrip);

  /* ---------------- тростник и осока у кромки воды ---------------- */
  var matReed = new THREE.MeshStandardMaterial({ color: 0x6f8342, roughness: 1 });
  var matReed2 = new THREE.MeshStandardMaterial({ color: 0x8aa355, roughness: 1 });
  for (var rx = -34; rx < 34; rx += 0.45) {
    if (rx > -8.5 && rx < 9.5) continue;                 // у участка настил не загораживаем
    var rh = 0.9 + Math.random() * 0.95;
    var rd = new THREE.Mesh(new THREE.ConeGeometry(0.05, rh, 5), Math.random() < 0.5 ? matReed : matReed2);
    rd.position.set(rx + (Math.random() - 0.5) * 0.34, rh / 2 - 0.1,
                    BW_Z - BW_W / 2 - 0.15 - Math.random() * 0.8);
    rd.rotation.z = (Math.random() - 0.5) * 0.24;
    rd.castShadow = true;
    scene.add(rd);
  }

  /* ---------------- ряска на воде ---------------- */
  var matDuck = new THREE.MeshStandardMaterial({ color: 0x4c6f2d, roughness: 1 });
  for (var dx2 = -30; dx2 < 30; dx2 += 1.1) {
    var dr = 0.22 + Math.random() * 0.7;
    var dk = new THREE.Mesh(new THREE.CircleGeometry(dr, 10), matDuck);
    dk.rotation.x = -Math.PI / 2;
    dk.position.set(dx2 + (Math.random() - 0.5) * 1.0, 0.03,
                    WATER_EDGE - 1.3 - Math.random() * 6.5);
    scene.add(dk);
  }

  /* ---------------- парковка и дорожки ---------------- */
  var parking = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 4.6), matGravel);
  parking.rotation.x = -Math.PI / 2;
  parking.position.set(4.6, 0.02, 8.6);
  parking.receiveShadow = true;
  scene.add(parking);

  function pathPiece(w, d, x, z) {
    var p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), matPath);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.03, z);
    p.receiveShadow = true;
    scene.add(p);
  }

  // выезд: одна дорожка — подъезд для машины от парковки до общей дороги
  function driveway(x) {
    var p = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 10.6), matGravel);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.025, 15.0);
    p.receiveShadow = true;
    scene.add(p);
    return p;
  }
  driveway(4.6);

  /* ---------------- ДОМИК ШЕФА 4,5 x 4,4 м ---------------- */
  var domik = new THREE.Group();
  scene.add(domik);

  var W = 4.5, D = 4.4;
  var baseH = 0.28;                       // фундамент (плита / блоки)
  var wallH = 2.6;
  var y0 = baseH, y1 = baseH + wallH;     // 0,28 … 2,88
  var rise = 1.2;                         // подъём двускатной крыши
  var overSide = 0.38, overZ = 0.32;

  // фундамент
  box(W + 0.24, baseH, D + 0.24, matWall, 0, baseH / 2, 0, domik);

  // боковые стены — сплошные; задняя (к воде) — панорамные раздвижные двери
  box(0.12, wallH, D, matWall, -W / 2 + 0.06, y0 + wallH / 2, 0, domik);       // левая
  box(0.12, wallH, D, matWall, W / 2 - 0.06, y0 + wallH / 2, 0, domik);        // правая

  // фронтальная стена с панорамным остеклением: простенки 0,3 + перемычка сверху
  var openW = 3.9, openH = 2.32;
  box(0.3, wallH, 0.12, matWall, -(openW / 2 + 0.15), y0 + wallH / 2, D / 2 - 0.06, domik);
  box(0.3, wallH, 0.12, matWall, (openW / 2 + 0.15), y0 + wallH / 2, D / 2 - 0.06, domik);
  box(openW, wallH - openH, 0.12, matWall, 0, y0 + openH + (wallH - openH) / 2, D / 2 - 0.06, domik);

  // панорамные двери: белые стойки + стекло (3 полотна + дверь)
  var front = new THREE.Group();
  front.position.set(0, 0, D / 2 - 0.02);
  domik.add(front);
  var zGlass = 0;
  // рамка по периметру
  box(openW + 0.12, 0.1, 0.14, matFrame, 0, y0 + openH + 0.05, zGlass, front);        // верхняя обвязка
  box(openW + 0.12, 0.1, 0.14, matFrame, 0, y0 + 0.05, zGlass, front);                 // нижняя
  box(0.1, openH + 0.1, 0.14, matFrame, -openW / 2 - 0.05, y0 + openH / 2, zGlass, front);
  box(0.1, openH + 0.1, 0.14, matFrame, openW / 2 + 0.05, y0 + openH / 2, zGlass, front);
  // вертикальные импосты: 4 полотна
  var panels = 4, pw = openW / panels;
  for (var i = 1; i < panels; i++) {
    box(0.07, openH, 0.13, matFrame, -openW / 2 + i * pw, y0 + openH / 2, zGlass, front);
  }
  // стекло
  box(openW, openH, 0.03, matGlass, 0, y0 + openH / 2, zGlass, front);
  // ручка двери (правое полотно — вход)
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
  box(0.05, 0.28, 0.06, matMetal, -W / 2 + 0.22, y0 + 1.05, -0.06, back);       // ручка раздвижной двери

  // фронтон — остеклённый треугольник с белой обвязкой
  function triGeo(sx, sy, sz) {
    var sh = new THREE.Shape();
    sh.moveTo(-W / 2, 0);
    sh.lineTo(W / 2, 0);
    sh.lineTo(0, rise);
    sh.lineTo(-W / 2, 0);
    var g = new THREE.ExtrudeGeometry(sh, { depth: sz, bevelEnabled: false });
    g.scale(sx, sy, 1);
    return g;
  }
  var gableFrame = new THREE.Mesh(triGeo(1.0, 1.0, 0.1), matFrame);
  gableFrame.position.set(0, y1, D / 2 - 0.1);
  gableFrame.castShadow = true;
  domik.add(gableFrame);
  var gableGlass = new THREE.Mesh(triGeo(0.86, 0.86, 0.12), matGlass);
  gableGlass.position.set(0, y1 + 0.1, D / 2 - 0.08);
  domik.add(gableGlass);
  box(0.07, rise * 0.8, 0.1, matFrame, 0, y1 + rise * 0.42, D / 2 - 0.03, domik);   // центральный импост фронтона

  // задний фронтон — глухой, имитация бруса
  var gableBack = new THREE.Mesh(triGeo(1.0, 1.0, 0.1), matWall);
  gableBack.position.set(0, y1, -D / 2);
  gableBack.castShadow = true;
  domik.add(gableBack);

  // крыша: конёк идёт от фронта к воде (по Z), скаты — на бока
  var halfX = W / 2 + overSide;
  var slopeLen = Math.sqrt(halfX * halfX + rise * rise);
  var ang = Math.atan2(rise, halfX);
  var roofGeo = new THREE.BoxGeometry(slopeLen, 0.09, D + overZ * 2);
  var roofL = new THREE.Mesh(roofGeo, matRoof);
  roofL.position.set(-halfX / 2, y1 + rise / 2, 0);
  roofL.rotation.z = ang;
  roofL.castShadow = true; roofL.receiveShadow = true;
  domik.add(roofL);
  var roofR = new THREE.Mesh(roofGeo, matRoof);
  roofR.position.set(halfX / 2, y1 + rise / 2, 0);
  roofR.rotation.z = -ang;
  roofR.castShadow = true; roofR.receiveShadow = true;
  domik.add(roofR);
  box(0.2, 0.12, D + overZ * 2 + 0.04, matRoof, 0, y1 + rise + 0.02, 0, domik);     // конёк

  // водосток: жёлоб по левому скату + труба у фронта
  box(0.12, 0.1, D + overZ * 2, matRoof, -halfX - 0.02, y1 - 0.02, 0, domik);
  cyl(0.06, 0.06, y1, 10, matRoof, -halfX - 0.02, y1 / 2, D / 2 - 0.1, domik);

  // окно на левой стене
  function sideWindow(x, z, rotY, w, h) {
    var g = new THREE.Group();
    g.position.set(x, y0 + 1.55, z);
    g.rotation.y = rotY;
    domik.add(g);
    box(w + 0.12, h + 0.12, 0.1, matFrame, 0, 0, 0, g);
    box(w, h, 0.12, matGlass, 0, 0, 0, g);
  }
  sideWindow(-W / 2 + 0.02, 1.1, Math.PI / 2, 1.1, 1.25);

  // терраса 4,5 x 1,5 м — лиственница
  var terrace = new THREE.Group();
  terrace.position.set(0, 0, D / 2 + 0.75);
  domik.add(terrace);
  box(W, 0.14, 1.5, matDeck, 0, baseH - 0.07, 0, terrace);
  for (var t = 0; t < 4; t++) {
    var px = (t < 2 ? -1 : 1) * (W / 2 - 0.14);
    var pz = (t % 2 === 0 ? -1 : 1) * (1.5 / 2 - 0.14);
    box(0.14, baseH + 0.02, 0.14, matDeck, px, (baseH + 0.02) / 2, pz, terrace);
  }
  // ступенька по всей ширине
  box(W, 0.14, 0.42, matDeck, 0, 0.07, 1.5 / 2 + 0.21, terrace);
  // бортики по бокам террасы
  box(0.08, 0.85, 1.5, matDeck, -W / 2 + 0.04, baseH + 0.42, 0, terrace);
  box(0.08, 0.85, 1.5, matDeck, W / 2 - 0.04, baseH + 0.42, 0, terrace);

  /* ---------------- беседка-гриль из тента ---------------- */
  var gazebo = new THREE.Group();
  gazebo.position.set(-3.6, 0, 8.6);
  scene.add(gazebo);
  var GW = 3.6, GH = 2.45;

  var pad = new THREE.Mesh(new THREE.PlaneGeometry(GW + 0.8, GW + 0.8), matGravel);
  pad.rotation.x = -Math.PI / 2;
  pad.position.set(0, 0.04, 0);
  pad.receiveShadow = true;
  gazebo.add(pad);

  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
    box(0.11, GH, 0.11, matDarkWood, s[0] * GW / 2, GH / 2, s[1] * GW / 2, gazebo);
  });
  box(GW + 0.11, 0.1, 0.11, matDarkWood, 0, GH - 0.05, GW / 2, gazebo);
  box(GW + 0.11, 0.1, 0.11, matDarkWood, 0, GH - 0.05, -GW / 2, gazebo);
  box(0.11, 0.1, GW + 0.11, matDarkWood, GW / 2, GH - 0.05, 0, gazebo);
  box(0.11, 0.1, GW + 0.11, matDarkWood, -GW / 2, GH - 0.05, 0, gazebo);

  // кровля сафари-тента: два тканевых ската с коньком, торцы закрыты, боковины открыты
  var halfG = GW / 2 + 0.3, tRise = 1.15;
  var tLen = Math.sqrt(halfG * halfG + tRise * tRise);
  var tAng = Math.atan2(tRise, halfG);
  [[1, -tAng], [-1, tAng]].forEach(function (s) {
    var p = new THREE.Mesh(new THREE.PlaneGeometry(tLen, GW + 0.6), matCanvas);
    p.rotation.order = 'ZYX';
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = s[1];
    p.position.set(s[0] * halfG / 2, GH + tRise / 2, 0);
    p.castShadow = true;
    p.receiveShadow = true;
    gazebo.add(p);
  });
  box(0.07, 0.07, GW + 0.6, matDarkWood, 0, GH + tRise, 0, gazebo);            // конёк
  var tShape = new THREE.Shape();
  tShape.moveTo(-halfG, 0); tShape.lineTo(halfG, 0); tShape.lineTo(0, tRise); tShape.lineTo(-halfG, 0);
  var tGeo = new THREE.ShapeGeometry(tShape);
  [1, -1].forEach(function (s) {
    var t = new THREE.Mesh(tGeo, matCanvas);
    t.position.set(0, GH, s * (GW / 2 + 0.3));                                // торцы шатра
    t.castShadow = true;
    gazebo.add(t);
  });

  // сафари-тент без стенок: только тканевый фартук по краю кровли
  [1, -1].forEach(function (s) {
    box(GW + 0.6, 0.26, 0.04, matCanvas, 0, GH - 0.12, s * (GW / 2 + 0.28), gazebo);
    box(0.04, 0.26, GW + 0.6, matCanvas, s * (GW / 2 + 0.28), GH - 0.12, 0, gazebo);
  });

  // обычный металлический мангал на негорючем основании, внутри беседки у переднего угла
  var mangal = new THREE.Group();
  mangal.position.set(1.15, 0, 1.15);
  gazebo.add(mangal);
  box(0.62, 0.06, 0.48, matConcrete, 0, 0.03, 0, mangal);                    // негорючее основание
  box(0.86, 0.05, 0.36, matMetal, 0, 0.52, 0, mangal);                       // дно короба
  box(0.86, 0.2, 0.03, matMetal, 0, 0.62, 0.165, mangal);                    // стенка передняя
  box(0.86, 0.2, 0.03, matMetal, 0, 0.62, -0.165, mangal);                   // стенка задняя
  box(0.03, 0.2, 0.36, matMetal, 0.415, 0.62, 0, mangal);                    // стенка боковая
  box(0.03, 0.2, 0.36, matMetal, -0.415, 0.62, 0, mangal);                   // стенка боковая
  var coals = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.06, 0.26),
    new THREE.MeshStandardMaterial({ color: 0x7a2a12, emissive: 0xff6a1e, emissiveIntensity: 1.1, roughness: 1 }));
  coals.position.set(0, 0.57, 0);                                            // угли
  mangal.add(coals);
  box(0.8, 0.03, 0.3, matMetal, 0, 0.68, 0, mangal);                         // решётка
  [[-0.34, -0.13], [0.34, -0.13], [-0.34, 0.13], [0.34, 0.13]].forEach(function (s) {
    box(0.05, 0.5, 0.05, matMetal, s[0], 0.25, s[1], mangal);                // ножки
  });
  box(0.7, 0.04, 0.22, matDarkWood, 0, 0.3, 0.3, mangal);                    // полка для дров

  // стол и лавочки — внутри тента
  var table = new THREE.Group();
  table.position.set(-0.35, 0, -0.3);
  gazebo.add(table);
  box(1.5, 0.08, 0.9, matChair, 0, 0.72, 0, table);
  [[-0.65, -0.35], [0.65, -0.35], [-0.65, 0.35], [0.65, 0.35]].forEach(function (s) {
    box(0.09, 0.72, 0.09, matChair, s[0], 0.36, s[1], table);
  });
  box(1.5, 0.06, 0.32, matChair, 0, 0.45, 0.95, table);
  box(1.5, 0.06, 0.32, matChair, 0, 0.45, -0.95, table);

  var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xfff2c4, emissive: 0xffe9a8, emissiveIntensity: 0.9 }));
  lamp.position.set(0, GH - 0.25, 0);
  gazebo.add(lamp);

  /* ---------------- заборчики: два боковых отрезка от воды до въезда ---------------- */
  var fence = new THREE.Group();
  scene.add(fence);
  var FENCE_H = 1.5, BOARD_W = 0.1, BOARD_T = 0.026, STEP = 0.18;
  var FENCE_X = 7.2, Z_FROM = -4.4, Z_TO = 16.8;   // боковые отрезки — до общей дороги

  // отрезок заборчика между двумя точками (столбы через 2 м, 2 лаги, доска 25x100)
  function fenceLine(x1, z1, x2, z2) {
    var g = new THREE.Group();
    fence.add(g);
    var dx = x2 - x1, dz = z2 - z1;
    var len = Math.sqrt(dx * dx + dz * dz);
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = Math.atan2(dx, dz);
    for (var t = 0; t <= len + 0.001; t += 2) {
      box(0.1, FENCE_H + 0.15, 0.1, matDarkWood, 0, (FENCE_H + 0.15) / 2, -len / 2 + t, g);
    }
    box(0.05, 0.09, len, matDarkWood, 0.06, 0.45, 0, g);
    box(0.05, 0.09, len, matDarkWood, 0.06, 1.25, 0, g);
    var n = Math.floor(len / STEP);
    for (var i = 0; i <= n; i++) {
      var zz = -len / 2 + i * STEP;
      if (zz > len / 2) break;
      box(BOARD_T, FENCE_H, BOARD_W, matFence, 0, FENCE_H / 2, zz, g);
    }
    return g;
  }
  var CORNER_X = -2.0;                       // докуда доходит угол забора
  fenceLine(-FENCE_X, Z_FROM, -FENCE_X, Z_TO);   // левый отрезок (со стороны общей дороги)
  fenceLine(-FENCE_X, Z_FROM, -FENCE_X, Z_TO);        // левый боковой отрезок
  fenceLine(FENCE_X, Z_FROM, FENCE_X, Z_TO);          // правый боковой отрезок
  fenceLine(-FENCE_X, Z_TO, 0, Z_TO);                 // по красной линии: от левого бокового до середины участка

  /* ---------------- машина на парковке ---------------- */
  var car = new THREE.Group();
  car.position.set(4.6, 0, 8.6);
  scene.add(car);
  box(1.85, 0.62, 4.4, matCarBody, 0, 0.72, 0, car);
  box(1.66, 0.55, 2.2, matCarGlass, 0, 1.28, -0.15, car);
  box(1.6, 0.16, 2.0, matCarBody, 0, 1.56, -0.15, car);
  [[-0.85, 1.45], [0.85, 1.45], [-0.85, -1.45], [0.85, -1.45]].forEach(function (s) {
    var w = cyl(0.33, 0.33, 0.22, 16, matTire, s[0], 0.33, s[1], car);
    w.rotation.z = Math.PI / 2;
  });

  /* ---------------- вдоль берега: западная и восточная дуги, шаг 29,7 м ----------------
     Вход и терраса — всегда с суши, к воде дом обращён боком.
     Дома до пати-тента развёрнуты к воде одним боком, после — другим,
     поэтому у соседнего участка беседка, парковка, машина и заборчик зеркальны. */
  var ROW_STEP = 29.7;
  [-ROW_STEP, ROW_STEP].forEach(function (dx, i) {
    var mir = (i === 1) ? -1 : 1;                       // правая дуга — зеркальный участок
    var d2 = domik.clone(true);
    d2.position.x = dx;
    scene.add(d2);
    var g2 = gazebo.clone(true);
    g2.position.x = -3.6 * mir + dx;
    scene.add(g2);
    var p2 = parking.clone();
    p2.position.x = 4.6 * mir + dx;
    scene.add(p2);
    driveway(4.6 * mir + dx);
    var c2 = car.clone(true);
    c2.position.x = 4.6 * mir + dx;
    c2.rotation.y = Math.PI;
    scene.add(c2);
    var f2 = fence.clone(true);
    if (mir === -1) {                                   // зеркалим только вместе с самим домиком
      f2.children.forEach(function (ch) {
        ch.position.x = -ch.position.x;
        ch.rotation.y = -ch.rotation.y;
      });
    }
    f2.position.x = dx;
    scene.add(f2);
  });

  /* ---------------- растительность: ивы вокруг и у воды, небольшие туи у домиков ---------------- */
  function willow(x, z, h) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    cyl(0.14, 0.26, h * 0.46, 12, matDarkWood, 0, h * 0.23, 0, g);
    [[0, 0.62, 0, 0.36, matLeaf2], [0.24, 0.55, 0.1, 0.27, matLeaf],
     [-0.26, 0.56, -0.08, 0.25, matLeaf], [0.08, 0.75, -0.14, 0.24, matLeaf2],
     [-0.1, 0.73, 0.16, 0.22, matLeaf]].forEach(function (p) {
      var b = new THREE.Mesh(new THREE.SphereGeometry(h * p[3], 16, 12), p[4]);
      b.position.set(h * p[0], h * p[1], h * p[2]);
      b.scale.set(1.12, 0.78, 1.12);
      b.castShadow = true;
      g.add(b);
    });
    // свисающие ветви — плакучая ива (тонкие, почти вплотную к кроне)
    for (var i = 0; i < 22; i++) {
      var a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
      var rr = h * (0.2 + Math.random() * 0.12);
      var sl = h * (0.4 + Math.random() * 0.22);
      var st = new THREE.Mesh(new THREE.ConeGeometry(h * 0.018, sl, 5), matLeaf2);
      st.position.set(Math.cos(a) * rr, h * 0.58 - sl / 2, Math.sin(a) * rr);
      st.rotation.x = Math.PI;
      st.rotation.z = (Math.random() - 0.5) * 0.18;
      st.castShadow = true;
      g.add(st);
    }
  }
  function thuja(x, z, h) {
    var g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    cyl(0.05, 0.07, h * 0.22, 10, matDarkWood, 0, h * 0.11, 0, g);
    [[0.52, 0.26], [0.64, 0.4], [0.52, 0.54], [0.3, 0.68]].forEach(function (p) {
      var c = new THREE.Mesh(new THREE.ConeGeometry(h * p[0] * 0.5, h * 0.34, 18), matSpruce);
      c.position.set(0, h * (0.14 + p[1]), 0);
      c.castShadow = true;
      g.add(c);
    });
  }
  // ивы — вокруг и вдоль берега
  willow(-12.0, -2.6, 8.6);
  willow(13.0, -2.2, 9.2);
  willow(-20.0, 7.0, 8.0);
  willow(20.5, 5.5, 8.4);
  willow(-9.0, 26.0, 7.6);
  willow(8.5, 27.0, 7.8);
  // туи — небольшие, возле домиков
  thuja(-2.7, 3.4, 1.35);
  thuja(2.7, 3.4, 1.35);
  thuja(-5.7, 6.1, 1.15);
  thuja(6.2, 5.5, 1.05);
  thuja(-4.9, 11.8, 1.2);
  thuja(6.9, 12.4, 1.1);

  /* ---------------- подписи ---------------- */
  var labels = new THREE.Group();
  scene.add(labels);

  function makeLabel(text, x, y, z, w) {
    var pad = 14, fs = 46;
    var c = document.createElement('canvas');
    var g = c.getContext('2d');
    g.font = '600 ' + fs + 'px Segoe UI, Arial';
    var tw = g.measureText(text).width;
    c.width = Math.ceil(tw + pad * 2);
    c.height = fs + pad * 2;
    g = c.getContext('2d');
    g.fillStyle = 'rgba(20,22,18,0.82)';
    var r = 10;
    g.beginPath();
    g.moveTo(r, 0); g.lineTo(c.width - r, 0); g.quadraticCurveTo(c.width, 0, c.width, r);
    g.lineTo(c.width, c.height - r); g.quadraticCurveTo(c.width, c.height, c.width - r, c.height);
    g.lineTo(r, c.height); g.quadraticCurveTo(0, c.height, 0, c.height - r);
    g.lineTo(0, r); g.quadraticCurveTo(0, 0, r, 0);
    g.fill();
    g.font = '600 ' + fs + 'px Segoe UI, Arial';
    g.fillStyle = '#fff';
    g.textBaseline = 'middle';
    g.fillText(text, pad, c.height / 2);
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
    var k = (w || 2.6) / c.width * 1.55;
    sp.scale.set(c.width * k, c.height * k, 1);
    sp.position.set(x, y, z);
    sp.userData.bx = c.width * k;
    sp.userData.by = c.height * k;
    labels.add(sp);
    return sp;
  }
  makeLabel('Домик 4,5 × 4,4 м · панорамные двери 3,9 м', 0, 5.4, 0.6, 4.8);
  makeLabel('Терраса 4,5 × 1,5 м', 0, 1.3, 4.6, 2.8);
  makeLabel('Сафари-тент без стенок 3,6 × 3,6 м', -3.6, 4.4, 8.6, 3.8);
  makeLabel('Мангал', -2.2, 1.7, 10.3, 1.5);
  makeLabel('Парковка 2,8 × 4,6 м', 4.6, 2.1, 8.6, 2.6);
  makeLabel('Деревянный настил вдоль воды: доска поперёк, ширина 1,8 м, на столбах', -13.0, 1.5, BW_Z, 5.6);
  makeLabel('Домики вдоль берега: западная и восточная дуги, шаг 29,7 м', 29.7, 5.9, 6.0, 4.8);
  makeLabel('Вход и терраса — с суши, к воде дом обращён боком', 0, 4.6, -3.0, 4.2);
  makeLabel('Заборчик: боковые отрезки по обе стороны + буквой Г у беседки, доска 25×100, 1,5 м', -7.2, 2.4, 3.0, 6.0);
  makeLabel('Общая дорога по полуострову — вдоль берега', -17.0, 1.6, ROAD_Z, 4.6);
  makeLabel('Озеро Копыто', 0, 1.2, -14, 3.0);
  makeLabel('Подъезд к общей дороге', 4.6, 1.1, 18.9, 3.0);

  /* ---------------- камера ---------------- */
  var view = { target: new THREE.Vector3(0, 1.2, 3.0), r: 25, theta: 0.85, phi: 1.05 };
  var want = { target: view.target.clone(), r: view.r, theta: view.theta, phi: view.phi };
  var drag = false, lx = 0, ly = 0;

  function apply() {
    var sp = Math.sin(view.phi), r = view.r;
    camera.position.set(
      view.target.x + r * sp * Math.sin(view.theta),
      view.target.y + r * Math.cos(view.phi),
      view.target.z + r * sp * Math.cos(view.theta)
    );
    camera.lookAt(view.target);
    sun.target.position.copy(view.target);
  }

  var views = {
    all: { target: [0, 1.2, 6.0], r: 33, theta: 0.42, phi: 0.98 },
    top: { target: [0, 0, 8.0], r: 36, theta: 0.001, phi: 0.06 },
    domik: { target: [0, 1.7, 2.0], r: 11, theta: 0.6, phi: 1.2 },
    gazebo: { target: [-3.6, 1.2, 8.6], r: 9.5, theta: 2.45, phi: 1.15 },
    parking: { target: [4.6, 0.9, 8.6], r: 9, theta: -1.05, phi: 1.2 },
    exit: { target: [4.4, 0.9, 12.8], r: 17, theta: 0.42, phi: 1.02 },
    water: { target: [0, 1.4, 1.0], r: 22, theta: 3.05, phi: 1.12 },
    road: { target: [0, 1.0, 18.0], r: 24, theta: 0.02, phi: 1.0 },
    nastil: { target: [0, 0.8, -3.6], r: 19, theta: 3.05, phi: 1.32 }
  };
  function goto(name) {
    var v = views[name];
    if (!v) return;
    want.target.set(v.target[0], v.target[1], v.target[2]);
    want.r = v.r; want.theta = v.theta; want.phi = v.phi;
  }

  // один палец (мышь) — поворот, два пальца — приближение
  var pointers = {}, lastDist = 0;
  function pCount() { var k = 0; for (var id in pointers) k++; return k; }
  function pDist() {
    var ids = [];
    for (var id in pointers) ids.push(pointers[id]);
    if (ids.length < 2) return 0;
    var dx = ids[0].x - ids[1].x, dy = ids[0].y - ids[1].y;
    return Math.sqrt(dx * dx + dy * dy);
  }
  canvas.addEventListener('pointerdown', function (e) {
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pCount() === 1) { drag = true; lx = e.clientX; ly = e.clientY; }
    lastDist = pDist();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { }
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!pointers[e.pointerId]) return;
    pointers[e.pointerId].x = e.clientX; pointers[e.pointerId].y = e.clientY;
    if (pCount() >= 2) {
      var d = pDist();
      if (lastDist && d > 0) want.r = Math.max(4, Math.min(70, want.r * lastDist / d));
      lastDist = d;
      return;
    }
    if (!drag) return;
    var dx = e.clientX - lx, dy = e.clientY - ly;
    lx = e.clientX; ly = e.clientY;
    want.theta -= dx * 0.006;
    want.phi = Math.max(0.05, Math.min(1.52, want.phi - dy * 0.005));
  });
  function upPointer(e) {
    delete pointers[e.pointerId];
    lastDist = pDist();
    drag = pCount() > 0;
    try { canvas.releasePointerCapture(e.pointerId); } catch (err) { }
  }
  canvas.addEventListener('pointerup', upPointer);
  canvas.addEventListener('pointercancel', upPointer);
  canvas.addEventListener('wheel', function (e) {
    e.preventDefault();
    want.r = Math.max(4, Math.min(70, want.r * (1 + Math.sign(e.deltaY) * 0.09)));
  }, { passive: false });

  document.querySelectorAll('[data-v]').forEach(function (b) {
    b.addEventListener('click', function () { goto(b.getAttribute('data-v')); });
  });
  var btnLabels = document.getElementById('btnLabels');
  if (btnLabels) btnLabels.addEventListener('click', function () {
    labels.visible = !labels.visible;
    btnLabels.classList.toggle('off', !labels.visible);
  });
  var btnFence = document.getElementById('btnFence');
  if (btnFence) btnFence.addEventListener('click', function () {
    fence.visible = !fence.visible;
    btnFence.classList.toggle('off', !fence.visible);
  });
  var btnRoad = document.getElementById('btnRoad');
  if (btnRoad) btnRoad.addEventListener('click', function () {
    road.visible = !road.visible;
    btnRoad.classList.toggle('off', !road.visible);
  });

  window.addEventListener('resize', function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  apply();

  var h = (location.hash || '').replace('#', '');
  if (h && views[h]) {
    goto(h);
    view.target.copy(want.target);
    view.r = want.r; view.theta = want.theta; view.phi = want.phi;
    apply();
  }

  function tick() {
    // подписи держат размер на экране: чем дальше камера, тем крупнее спрайт
    for (var li = 0; li < labels.children.length; li++) {
      var sp = labels.children[li];
      var dd = camera.position.distanceTo(sp.position);
      var kk = Math.max(0.5, Math.min(3.2, dd / 24));
      sp.scale.set(sp.userData.bx * kk, sp.userData.by * kk, 1);
    }
    view.target.lerp(want.target, 0.12);
    view.r += (want.r - view.r) * 0.12;
    view.theta += (want.theta - view.theta) * 0.12;
    view.phi += (want.phi - view.phi) * 0.12;
    apply();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
})();
