import './style.css';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createDefender } from './defender';
import gsap from 'gsap';

let selectedHelper: THREE.BoxHelper | null = null;

// DOM Setup
const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div id="canvas-container"></div>
  <div id="ui-panel">
    <h1>Defender 90 Offroad</h1>
    <div class="control-group">
      <label>Environment:</label>
      <select id="env-select">
        <option value="studio">Studio</option>
        <option value="sunset">Sunset Wilderness</option>
        <option value="cyber">Cyber Night</option>
      </select>
    </div>
    <div class="control-group">
      <label>Explode View (<span id="explode-val">0</span>%):</label>
      <input type="range" id="explode-slider" min="0" max="100" value="0">
    </div>
    <div class="control-group">
      <label>Camera Views:</label>
      <button class="cam-btn" data-pos="0,2,6">Match Photo</button>
      <button class="cam-btn" data-pos="0,1,6">Front</button>
      <button class="cam-btn" data-pos="-6,1,0">Side</button>
      <button class="cam-btn" data-pos="0,6,0.1">Top</button>
      <button class="cam-btn" data-pos="4,4,4">45° Close</button>
    </div>
    <div id="info-card" style="display:none;">
      <h3 id="info-title">Part</h3>
      <p id="info-desc">Description</p>
      <button id="info-close">Close</button>
    </div>
  </div>
`;

// Scene Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x222222);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(4, 3, 6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.getElementById('canvas-container')!.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.target.set(0, 1, 0);

// Lighting & Environment
const dirLight = new THREE.DirectionalLight(0xffffff, 2);
dirLight.position.set(5, 5, 5);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 2048;
dirLight.shadow.mapSize.height = 2048;
scene.add(dirLight);

const fillLight = new THREE.DirectionalLight(0xaaccff, 1);
fillLight.position.set(-5, 3, 5);
scene.add(fillLight);

const backLight = new THREE.DirectionalLight(0xffddaa, 1.5);
backLight.position.set(0, 4, -5);
scene.add(backLight);

const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

// Floor
const floorGeo = new THREE.PlaneGeometry(50, 50);
const floorMat = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.1, metalness: 0.5 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

// Model
const { carGroup, explodableParts } = createDefender();
scene.add(carGroup);

// Environment Switching
const envSelect = document.getElementById('env-select') as HTMLSelectElement;
envSelect.addEventListener('change', (e) => {
  const val = (e.target as HTMLSelectElement).value;
  if (val === 'studio') {
    scene.background = new THREE.Color(0x222222);
    dirLight.color.setHex(0xffffff);
    fillLight.color.setHex(0xaaccff);
    backLight.color.setHex(0xffddaa);
    ambientLight.intensity = 0.5;
  } else if (val === 'sunset') {
    scene.background = new THREE.Color(0xff8844);
    dirLight.color.setHex(0xffaa55);
    dirLight.position.set(10, 2, 5);
    fillLight.color.setHex(0x553355);
    backLight.color.setHex(0xff6600);
    ambientLight.intensity = 0.8;
  } else if (val === 'cyber') {
    scene.background = new THREE.Color(0x050510);
    dirLight.color.setHex(0x00ffff);
    dirLight.position.set(5, 5, 5);
    fillLight.color.setHex(0xff00ff);
    backLight.color.setHex(0x0000ff);
    ambientLight.intensity = 0.2;
  }
});

// Explode Logic
const slider = document.getElementById('explode-slider') as HTMLInputElement;
const sliderVal = document.getElementById('explode-val')!;
slider.addEventListener('input', () => {
  const t = parseInt(slider.value) / 100;
  sliderVal.innerText = slider.value;
  
  explodableParts.forEach(part => {
    const orig = part.userData.originalPos as THREE.Vector3;
    const dir = part.userData.explodeDir as THREE.Vector3;
    part.position.copy(orig).addScaledVector(dir, t);
  });
});

// Camera Preset Logic
document.querySelectorAll('.cam-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const pos = (e.target as HTMLElement).dataset.pos!.split(',').map(Number);
    gsap.to(camera.position, { x: pos[0], y: pos[1], z: pos[2], duration: 1.5, ease: "power2.inOut" });
    gsap.to(controls.target, { x: 0, y: 1, z: 0, duration: 1.5, ease: "power2.inOut" });
  });
});

// Raycaster & Interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const infoCard = document.getElementById('info-card')!;
const infoTitle = document.getElementById('info-title')!;
const infoDesc = document.getElementById('info-desc')!;
const infoClose = document.getElementById('info-close')!;

infoClose.addEventListener('click', () => {
  infoCard.style.display = 'none';
});

window.addEventListener('click', (e) => {
  if((e.target as HTMLElement).closest('#ui-panel')) return; // Ignore UI clicks

  mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(carGroup.children, true);

  if (intersects.length > 0) {
    let obj: THREE.Object3D | null = intersects[0].object;
    while (obj && !explodableParts.includes(obj as THREE.Group)) {
      obj = obj.parent;
    }

    if (obj) {
      const data = obj.userData;
      infoTitle.innerText = obj.name;
      infoDesc.innerText = data.info || "No description available.";
      infoCard.style.display = 'block';

      if (selectedHelper) {
        scene.remove(selectedHelper);
        selectedHelper.dispose();
      }
      selectedHelper = new THREE.BoxHelper(obj, 0xffff00);
      scene.add(selectedHelper);
    }
  } else {
    infoCard.style.display = 'none';
    if (selectedHelper) {
      scene.remove(selectedHelper);
      selectedHelper.dispose();
      selectedHelper = null;
    }
  }
});

// Resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animation Loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  if (selectedHelper) selectedHelper.update();
  renderer.render(scene, camera);
}
animate();
