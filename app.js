/* ---------- Scroll reveal ---------- */
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('in');
  });
}, { threshold: 0.15 });
revealEls.forEach((el) => io.observe(el));

/* ---------- Quote word-by-word reveal ---------- */
const quoteEl = document.getElementById('quote-text');
if (quoteEl) {
  const words = quoteEl.textContent.trim().split(/\s+/);
  quoteEl.innerHTML = words.map((w) => `<span class='word'>${w}</span>`).join(' ');
  const wordEls = quoteEl.querySelectorAll('.word');

  const quoteObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        wordEls.forEach((w, i) => {
          setTimeout(() => w.classList.add('lit'), i * 90);
        });
        quoteObserver.disconnect();
      }
    });
  }, { threshold: 0.5 });
  quoteObserver.observe(quoteEl);
}

/* ---------- Hero 3D scene ---------- */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('hero-canvas');

if (canvas && window.THREE) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 1 ? 9 / camera.aspect : 9;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Central glowing core (the 'grab' bubble)
  const coreGeo = new THREE.IcosahedronGeometry(1.15, 1);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x6366f1,
    wireframe: true,
    transparent: true,
    opacity: 0.85
  });
  const core = new THREE.Mesh(coreGeo, coreMat);
  scene.add(core);

  const coreGlowGeo = new THREE.IcosahedronGeometry(1.05, 1);
  const coreGlowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.06
  });
  scene.add(new THREE.Mesh(coreGlowGeo, coreGlowMat));

  // Orbiting format cards: JSON / CSV / TXT / PDF
  const labels = ['JSON', 'CSV', 'TXT', 'PDF'];
  const cardColors = [0x6366f1, 0x10b981, 0xf59e0b, 0xf43f5e];
  const orbitGroup = new THREE.Group();
  scene.add(orbitGroup);
  const cardMeshes = [];

  labels.forEach((label, i) => {
    const canvasTex = document.createElement('canvas');
    canvasTex.width = 256;
    canvasTex.height = 256;
    const ctx = canvasTex.getContext('2d');

    ctx.fillStyle = 'rgba(15,23,42,0.9)';
    ctx.strokeStyle = '#' + cardColors[i].toString(16).padStart(6, '0');
    ctx.lineWidth = 6;

    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(8, 8, 240, 240, 28);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(8, 8, 240, 240);
      ctx.strokeRect(8, 8, 240, 240);
    }

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 40px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 128, 128);

    const tex = new THREE.CanvasTexture(canvasTex);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true });
    const geo = new THREE.PlaneGeometry(1.5, 1.5);
    const mesh = new THREE.Mesh(geo, mat);

    const angle = (i / labels.length) * Math.PI * 2;
    const radius = 3.4;
    mesh.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle * 1.3) * 0.6,
      Math.sin(angle) * radius
    );
    mesh.lookAt(camera.position);
    orbitGroup.add(mesh);
    cardMeshes.push(mesh);
  });

  const ambient = new THREE.AmbientLight(0xffffff, 1);
  scene.add(ambient);

  let mouseX = 0;
  let mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX / window.innerWidth - 0.5;
    mouseY = e.clientY / window.innerHeight - 0.5;
  });

  let visible = true;
  const heroObserver = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  });
  heroObserver.observe(canvas);

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;

    if (!reducedMotion) {
      core.rotation.y += 0.0035;
      core.rotation.x += 0.0018;
      orbitGroup.rotation.y += 0.0022;

      cardMeshes.forEach((m) => {
        m.lookAt(camera.position);
      });

      camera.position.x += (mouseX * 1.5 - camera.position.x) * 0.03;
      camera.position.y += (-mouseY * 1.2 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
    }

    renderer.render(scene, camera);
  }
  animate();
}
