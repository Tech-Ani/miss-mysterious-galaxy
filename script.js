/* PAGE NAVIGATION */

let currentPage = 1;

function showPage(number) {

  document.querySelectorAll('.page')
    .forEach(page => page.classList.remove('active'));

  document.getElementById('page' + number)
    .classList.add('active');

  currentPage = number;

  document.getElementById('pageNumber')
    .textContent =
    String(number).padStart(2, '0') + ' / 04';

  if (number === 4) {
    requestAnimationFrame(() => initSolarSystem());
  }
}

function nextPage() {
  showPage(Math.min(currentPage + 1, 4));
}


/* MUSIC */

const music = document.getElementById('music');

function startMusic() {
  music.play().catch(() => {
    console.log("Music needs a user interaction.");
  });
}

document.addEventListener('click', function firstClick() {
  startMusic();
  document.removeEventListener('click', firstClick);
});


/* SHOOTING STARS */

const canvas = document.getElementById('galaxy');
const ctx = canvas.getContext('2d');

let stars = [];
let shootingStars = [];

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  stars = Array.from({length: 220}, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    radius: Math.random() * 1.5,
    alpha: Math.random()
  }));
}

function createShootingStar() {

  shootingStars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height * .5,
    length: 100 + Math.random() * 150,
    speed: 7 + Math.random() * 7,
    life: 1
  });

}

function animateGalaxy() {

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  stars.forEach(star => {

    ctx.beginPath();

    ctx.arc(
      star.x,
      star.y,
      star.radius,
      0,
      Math.PI * 2
    );

    ctx.fillStyle = `rgba(255,255,255,${star.alpha})`;

    ctx.fill();

  });

  shootingStars.forEach((star, index) => {

    ctx.beginPath();

    ctx.moveTo(star.x, star.y);

    ctx.lineTo(
      star.x - star.length,
      star.y - star.length * .35
    );

    ctx.strokeStyle =
      `rgba(220,230,255,${star.life})`;

    ctx.lineWidth = 2;

    ctx.stroke();

    star.x += star.speed;
    star.y += star.speed * .35;
    star.life -= .012;

    if (star.life <= 0) {
      shootingStars.splice(index, 1);
    }

  });

  requestAnimationFrame(animateGalaxy);
}

setInterval(createShootingStar, 2500);

window.addEventListener('resize', resize);

resize();
animateGalaxy();


/* SOLAR SYSTEM */

const planets = [
  {name: "Mercury", size: .38, orbit: 3.0, speed: 1.60, texture: "mercury.jpg", tilt: .03, description: "The smallest planet and the fastest world around the Sun."},
  {name: "Venus", size: .68, orbit: 4.1, speed: 1.18, texture: "venus_surface.jpg", tilt: .03, description: "A bright, cloud-covered planet with a fiercely hot surface."},
  {name: "Earth", size: .72, orbit: 5.3, speed: 1.00, texture: "earth_daymap.jpg", tilt: .41, description: "Our ocean world, the only known planet that supports life."},
  {name: "Mars", size: .52, orbit: 6.5, speed: .82, texture: "mars.jpg", tilt: .44, description: "The red planet, home to canyons, volcanoes and polar ice."},
  {name: "Jupiter", size: 1.35, orbit: 8.4, speed: .45, texture: "jupiter.jpg", tilt: .05, description: "The largest planet, wrapped in immense gas bands and storms."},
  {name: "Saturn", size: 1.18, orbit: 10.7, speed: .34, texture: "saturn.jpg", tilt: .47, rings: true, description: "A golden gas giant encircled by countless icy ring particles."},
  {name: "Uranus", size: .92, orbit: 12.8, speed: .24, texture: "uranus.jpg", tilt: 1.71, description: "A pale ice giant that rotates almost on its side."},
  {name: "Neptune", size: .90, orbit: 14.8, speed: .19, texture: "neptune.jpg", tilt: .49, description: "A distant blue world swept by the fastest winds in the solar system."}
];

let scene, camera, renderer;
let planetMeshes = [];
let solarPaused = false;
let selectedPlanet = null;
let solarInitialized = false;
let cameraAngle = .65;
let cameraTargetAngle = .65;
let dragging = false;
let previousPointerX = 0;

function createPlanetTexture(data) {
  if (data.texture) {
    const colors = {
      Mercury: ['#a49a8b', '#514a42'], Venus: ['#e4b66b', '#9b5731'],
      Earth: ['#3688d0', '#12344f'], Mars: ['#d66b43', '#702c27'],
      Jupiter: ['#e6c49a', '#8e5840'], Saturn: ['#e9d39b', '#927544'],
      Uranus: ['#a8e4e8', '#4c9eae'], Neptune: ['#548de8', '#183d91']
    }[data.name] || ['#b8c4d8', '#45516a'];
    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 512;
    fallbackCanvas.height = 256;
    const fallbackContext = fallbackCanvas.getContext('2d');
    const fallbackGradient = fallbackContext.createLinearGradient(0, 0, 0, 256);
    fallbackGradient.addColorStop(0, colors[0]);
    fallbackGradient.addColorStop(1, colors[1]);
    fallbackContext.fillStyle = fallbackGradient;
    fallbackContext.fillRect(0, 0, 512, 256);
    const fallbackTexture = new THREE.CanvasTexture(fallbackCanvas);
    fallbackTexture.encoding = THREE.sRGBEncoding;

    const texture = new THREE.TextureLoader().load(
      `assets/textures/${data.texture}`,
      undefined,
      undefined,
      () => {
        texture.image = fallbackCanvas;
        texture.needsUpdate = true;
      }
    );
    texture.anisotropy = 16;
    texture.encoding = THREE.sRGBEncoding;
    return texture;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, data.colorB);
  gradient.addColorStop(.5, data.colorA);
  gradient.addColorStop(1, data.colorB);
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);

  if (data.name === "Earth") {
    context.fillStyle = "#173f26";
    for (let i = 0; i < 15; i++) {
      context.beginPath();
      context.ellipse(
        Math.random() * canvas.width,
        120 + Math.random() * 280,
        35 + Math.random() * 90,
        18 + Math.random() * 55,
        Math.random() * Math.PI,
        0,
        Math.PI * 2
      );
      context.fill();
    }
  } else if (data.name === "Jupiter" || data.name === "Saturn") {
    for (let y = 0; y < canvas.height; y += 18) {
      context.fillStyle = y % 36 === 0 ? "rgba(255,235,200,.32)" : "rgba(75,45,35,.22)";
      context.fillRect(0, y, canvas.width, 10);
    }
  } else {
    for (let i = 0; i < 90; i++) {
      context.fillStyle = `rgba(255,255,255,${Math.random() * .11})`;
      context.beginPath();
      context.arc(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 5 + 1, 0, Math.PI * 2);
      context.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  return texture;
}

function createStarfield() {
  const positions = [];
  const colors = [];
  for (let i = 0; i < 5000; i++) {
    const radius = 45 + Math.random() * 90;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions.push(
      radius * Math.sin(phi) * Math.cos(theta),
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi)
    );
    const brightness = .65 + Math.random() * .35;
    colors.push(brightness, brightness * .95, brightness);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  scene.add(new THREE.Points(
    geometry,
    new THREE.PointsMaterial({size: .12, vertexColors: true, transparent: true, opacity: .95})
  ));
}

function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(128, 128, 8, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255,248,190,1)");
  gradient.addColorStop(.18, "rgba(255,191,70,.85)");
  gradient.addColorStop(.45, "rgba(255,124,28,.28)");
  gradient.addColorStop(1, "rgba(255,90,20,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

function initSolarSystem() {
  const container = document.getElementById('solar-system');
  if (!container || !container.clientWidth || !container.clientHeight) return;

  if (solarInitialized) {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    return;
  }

  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x02030a, .009);
  camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, .1, 500);
  camera.position.set(0, 15, 31);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, powerPreference: "high-performance"});
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  container.appendChild(renderer.domElement);

  createStarfield();
  scene.add(new THREE.AmbientLight(0x5570a0, .28));
  scene.add(new THREE.PointLight(0xffe7b0, 3.8, 100, 1.45));

  const sunMaterial = new THREE.MeshBasicMaterial({color: 0xffa52b});
  new THREE.TextureLoader().load(
    "assets/textures/sun.jpg",
    texture => {
      texture.encoding = THREE.sRGBEncoding;
      sunMaterial.map = texture;
      sunMaterial.color.set(0xffffff);
      sunMaterial.needsUpdate = true;
    }
  );
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 64, 64),
    sunMaterial
  );
  scene.add(sun);

  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: createGlowTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  }));
  glow.scale.set(7, 7, 1);
  scene.add(glow);

  planets.forEach((data, index) => {
    const planetGroup = new THREE.Group();
    planetGroup.name = data.name;
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(data.size, 64, 64),
      new THREE.MeshStandardMaterial({map: createPlanetTexture(data), roughness: .82, metalness: .05})
    );
    planet.rotation.z = data.tilt;
    planet.userData = data;
    planetMeshes.push(planet);
    planetGroup.add(planet);

    if (data.rings) {
      const ringGeometry = new THREE.RingGeometry(data.size * 1.35, data.size * 2.15, 128);
      const ring = new THREE.Mesh(ringGeometry, new THREE.MeshBasicMaterial({
        color: 0xd8c28c,
        map: new THREE.TextureLoader().load("assets/textures/saturn-ring.png"),
        transparent: true,
        opacity: .72,
        side: THREE.DoubleSide,
        depthWrite: false
      }));
      ring.rotation.x = Math.PI / 2;
      planetGroup.add(ring);
    }

    const orbitCurve = new THREE.EllipseCurve(0, 0, data.orbit, data.orbit, 0, Math.PI * 2);
    const orbitGeometry = new THREE.BufferGeometry().setFromPoints(orbitCurve.getPoints(192));
    const orbitLine = new THREE.LineLoop(
      orbitGeometry,
      new THREE.LineBasicMaterial({color: 0x8992ad, transparent: true, opacity: .16})
    );
    orbitLine.rotation.x = Math.PI / 2;
    scene.add(orbitLine);
    scene.add(planetGroup);
  });

  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  renderer.domElement.addEventListener('pointerdown', event => {
    dragging = true;
    previousPointerX = event.clientX;
  });
  window.addEventListener('pointerup', () => dragging = false);
  renderer.domElement.addEventListener('pointermove', event => {
    if (!dragging) return;
    cameraTargetAngle += (event.clientX - previousPointerX) * .006;
    previousPointerX = event.clientX;
  });
  renderer.domElement.addEventListener('click', event => {
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const hits = raycaster.intersectObjects(planetMeshes);
    if (hits.length) {
      solarPaused = true;
      selectedPlanet = hits[0].object;
      document.getElementById('planet-info').style.display = 'block';
      document.getElementById('planet-name').textContent = selectedPlanet.userData.name;
      document.getElementById('planet-description').textContent = selectedPlanet.userData.description;
    }
  });

  solarInitialized = true;
  animateSolarSystem();
}

function animateSolarSystem() {
  requestAnimationFrame(animateSolarSystem);
  if (!renderer) return;
  if (!document.getElementById('page4').classList.contains('active')) return;

  cameraAngle += (cameraTargetAngle - cameraAngle) * .06;
  const distance = window.innerWidth < 700 ? 38 : 31;
  camera.position.set(
    Math.sin(cameraAngle) * distance,
    window.innerWidth < 700 ? 18 : 15,
    Math.cos(cameraAngle) * distance
  );
  camera.lookAt(0, 0, 0);

  if (!solarPaused) {
    planets.forEach((data, index) => {
      const planetGroup = scene.children.find(child => child.name === data.name);
      if (!planetGroup) return;
      const angle = Date.now() * .00012 * data.speed + index * 1.15;
      planetGroup.position.x = Math.cos(angle) * data.orbit;
      planetGroup.position.z = Math.sin(angle) * data.orbit;
      planetGroup.children[0].rotation.y += .002 * (1 + 1 / (index + 1));
    });
  }

  renderer.render(scene, camera);
}

function resumeSolarSystem() {
  solarPaused = false;
  document.getElementById('planet-info').style.display = 'none';
}

window.addEventListener('resize', () => {
  if (solarInitialized) initSolarSystem();
});

window.addEventListener('load', () => {
  if (typeof THREE === 'undefined') {
    document.getElementById('solar-system').textContent =
      'The 3D solar system could not load. Please check your internet connection.';
    return;
  }
  if (document.getElementById('page4').classList.contains('active')) {
    initSolarSystem();
  }
});
 
