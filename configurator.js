// ===== 3D CONFIGURATOR — Three.js =====
// يبني موديل قميص بولو مبسط بأجزاء منفصلة قابلة للتلوين

let scene, camera, renderer, modelGroup;
let partMaterials = {};
let logoTexture = null;
let logoMesh   = null;
let logoZone   = 'chest'; // chest | back | sleeve_l | sleeve_r

const PARTS = {
  body:     { label: 'القماش الرئيسي',  color: '#1B3A6B' },
  collar:   { label: 'الياخة',           color: '#FFFFFF' },
  sleeve_l: { label: 'الأردان',          color: '#1B3A6B' },
  sleeve_r: { label: 'الأردان',          color: '#1B3A6B' },
  cuff_l:   { label: 'السوارة',          color: '#FFFFFF' },
  cuff_r:   { label: 'السوارة',          color: '#FFFFFF' },
  buttons:  { label: 'الدكم',            color: '#D1D5DB' },
  pocket:   { label: 'الجيب',            color: '#1B3A6B' },
};

function initConfigurator(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;

  // Scene
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf1f5f9);

  // Camera
  camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0.5, 3.5);

  // Renderer
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.shadowMap.enabled = true;

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
  dirLight.position.set(3, 5, 5);
  scene.add(dirLight);
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
  fillLight.position.set(-3, 0, -3);
  scene.add(fillLight);

  // Build polo model
  buildPoloModel();

  // Orbit controls (simple touch/mouse)
  addOrbitControls(canvas);

  // Animate
  animate();

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  });
}

function buildPoloModel() {
  modelGroup = new THREE.Group();
  scene.add(modelGroup);

  const makeMat = (hex) => new THREE.MeshStandardMaterial({
    color: new THREE.Color(hex), roughness: 0.8, metalness: 0.0
  });

  // === BODY ===
  const bodyGeo = new THREE.CylinderGeometry(0.58, 0.55, 1.35, 32, 1, true);
  const body    = new THREE.Mesh(bodyGeo, makeMat(PARTS.body.color));
  body.position.y = -0.08;
  modelGroup.add(body);
  partMaterials['body'] = body.material;

  // Body bottom cap
  const bottomGeo = new THREE.CircleGeometry(0.55, 32);
  const bottom    = new THREE.Mesh(bottomGeo, makeMat(PARTS.body.color));
  bottom.rotation.x = Math.PI / 2;
  bottom.position.y = -0.755;
  modelGroup.add(bottom);
  partMaterials['body_bottom'] = bottom.material;

  // === SHOULDER ===
  const shoulderGeo = new THREE.SphereGeometry(0.58, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.2);
  const shoulder    = new THREE.Mesh(shoulderGeo, makeMat(PARTS.body.color));
  shoulder.position.y = 0.62;
  modelGroup.add(shoulder);
  partMaterials['shoulder'] = shoulder.material;

  // === COLLAR ===
  const collarGeo = new THREE.TorusGeometry(0.22, 0.07, 12, 32);
  const collar    = new THREE.Mesh(collarGeo, makeMat(PARTS.collar.color));
  collar.position.y = 0.78;
  collar.rotation.x = Math.PI / 2;
  modelGroup.add(collar);
  partMaterials['collar'] = collar.material;

  // Collar back extension
  const collarBackGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.14, 32, 1, true,
                                                     Math.PI * 0.1, Math.PI * 1.8);
  const collarBack    = new THREE.Mesh(collarBackGeo, makeMat(PARTS.collar.color));
  collarBack.position.y = 0.78;
  modelGroup.add(collarBack);
  partMaterials['collar_back'] = collarBack.material;

  // === LEFT SLEEVE ===
  const sleeveGeo = new THREE.CylinderGeometry(0.19, 0.16, 0.70, 24, 1);
  const sleeve_l  = new THREE.Mesh(sleeveGeo, makeMat(PARTS.sleeve_l.color));
  sleeve_l.position.set(-0.76, 0.42, 0);
  sleeve_l.rotation.z = Math.PI / 4.5;
  modelGroup.add(sleeve_l);
  partMaterials['sleeve_l'] = sleeve_l.material;

  // === RIGHT SLEEVE ===
  const sleeve_r = new THREE.Mesh(sleeveGeo.clone(), makeMat(PARTS.sleeve_r.color));
  sleeve_r.position.set(0.76, 0.42, 0);
  sleeve_r.rotation.z = -Math.PI / 4.5;
  modelGroup.add(sleeve_r);
  partMaterials['sleeve_r'] = sleeve_r.material;

  // === LEFT CUFF ===
  const cuffGeo = new THREE.CylinderGeometry(0.165, 0.155, 0.10, 24);
  const cuff_l  = new THREE.Mesh(cuffGeo, makeMat(PARTS.cuff_l.color));
  cuff_l.position.set(-1.04, 0.15, 0);
  cuff_l.rotation.z = Math.PI / 4.5;
  modelGroup.add(cuff_l);
  partMaterials['cuff_l'] = cuff_l.material;

  // === RIGHT CUFF ===
  const cuff_r = new THREE.Mesh(cuffGeo.clone(), makeMat(PARTS.cuff_r.color));
  cuff_r.position.set(1.04, 0.15, 0);
  cuff_r.rotation.z = -Math.PI / 4.5;
  modelGroup.add(cuff_r);
  partMaterials['cuff_r'] = cuff_r.material;

  // === BUTTONS (3 small spheres) ===
  const btnGeo = new THREE.SphereGeometry(0.030, 12, 12);
  [0.60, 0.40, 0.20].forEach(y => {
    const btn = new THREE.Mesh(btnGeo, makeMat(PARTS.buttons.color));
    btn.position.set(0, y, 0.57);
    modelGroup.add(btn);
    partMaterials['buttons'] = btn.material;
  });

  // === POCKET ===
  const pocketGeo = new THREE.BoxGeometry(0.18, 0.16, 0.02);
  const pocket    = new THREE.Mesh(pocketGeo, makeMat(PARTS.pocket.color));
  pocket.position.set(-0.22, 0.15, 0.56);
  modelGroup.add(pocket);
  partMaterials['pocket'] = pocket.material;

  // === LOGO PLANE (chest) ===
  const logoGeo  = new THREE.PlaneGeometry(0.28, 0.20);
  const logoMat  = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0 });
  logoMesh       = new THREE.Mesh(logoGeo, logoMat);
  logoMesh.position.set(0.22, 0.20, 0.575);
  modelGroup.add(logoMesh);
}

// ===== PART COLOR CHANGE =====
function setPartColor(partKey, hex) {
  // sync linked parts
  const sync = {
    sleeve_l: ['sleeve_l','sleeve_r'],
    sleeve_r: ['sleeve_l','sleeve_r'],
    cuff_l:   ['cuff_l','cuff_r'],
    cuff_r:   ['cuff_l','cuff_r'],
    body:     ['body','shoulder','body_bottom','pocket'],
    pocket:   ['pocket'],
    collar:   ['collar','collar_back'],
    buttons:  ['buttons'],
  };
  const targets = sync[partKey] || [partKey];
  targets.forEach(k => {
    if (partMaterials[k]) partMaterials[k].color.set(hex);
  });
  if (partKey === 'body') partMaterials['pocket']?.color.set(hex);
  PARTS[partKey] = { ...PARTS[partKey], color: hex };
}

// ===== LOGO UPLOAD =====
function setLogoImage(file, zone) {
  logoZone = zone || 'chest';
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      logoMesh.material.map     = tex;
      logoMesh.material.opacity = 1;
      logoMesh.material.needsUpdate = true;
      positionLogo(logoZone);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function positionLogo(zone) {
  const positions = {
    chest:    { pos: [0.22,  0.20, 0.575], rot: [0, 0, 0] },
    chest_c:  { pos: [0,     0.20, 0.575], rot: [0, 0, 0] },
    back:     { pos: [0,     0.15,-0.575], rot: [0, Math.PI, 0] },
    sleeve_l: { pos: [-0.76, 0.45, 0],    rot: [0, 0, Math.PI/4.5] },
  };
  const p = positions[zone] || positions.chest;
  logoMesh.position.set(...p.pos);
  logoMesh.rotation.set(...p.rot);
}

// ===== ORBIT CONTROLS (lightweight) =====
function addOrbitControls(canvas) {
  let isDragging = false, prevX = 0, prevY = 0;
  let rotX = 0, rotY = 0;

  const onStart = (x, y) => { isDragging = true; prevX = x; prevY = y; };
  const onMove  = (x, y) => {
    if (!isDragging || !modelGroup) return;
    rotY += (x - prevX) * 0.01;
    rotX += (y - prevY) * 0.005;
    rotX  = Math.max(-0.4, Math.min(0.4, rotX));
    modelGroup.rotation.y = rotY;
    modelGroup.rotation.x = rotX;
    prevX = x; prevY = y;
  };
  const onEnd = () => { isDragging = false; };

  canvas.addEventListener('mousedown',  e => onStart(e.clientX, e.clientY));
  canvas.addEventListener('mousemove',  e => onMove(e.clientX, e.clientY));
  canvas.addEventListener('mouseup',    onEnd);
  canvas.addEventListener('touchstart', e => { e.preventDefault(); onStart(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
  canvas.addEventListener('touchmove',  e => { e.preventDefault(); onMove(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });
  canvas.addEventListener('touchend',   onEnd);
}

// ===== ANIMATE =====
function animate() {
  requestAnimationFrame(animate);
  if (modelGroup && !isDragging) modelGroup.rotation.y += 0.004;
  renderer.render(scene, camera);
}

// ===== GET CONFIG =====
function getConfigData() {
  return {
    body:    PARTS.body?.color,
    collar:  PARTS.collar?.color,
    sleeves: PARTS.sleeve_l?.color,
    cuffs:   PARTS.cuff_l?.color,
    buttons: PARTS.buttons?.color,
    pocket:  PARTS.pocket?.color,
    logo_zone: logoZone,
  };
}
