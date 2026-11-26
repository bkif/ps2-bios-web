import * as THREE from "three";
import { AmbientPad } from "./audio/ambientPad";
import { createTowerField } from "./scene/towers";

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div style="position:relative;width:100vw;height:100vh;">
      <canvas id="bios-canvas" style="display:block;width:100%;height:100%;"></canvas>
      <div style="position:absolute;top:20px;left:20px;background:rgba(2,6,23,0.75);border:1px solid rgba(56,189,248,0.35);padding:14px 18px;border-radius:12px;backdrop-filter:blur(8px);max-width:300px;">
        <div style="font-size:14px;font-weight:700;letter-spacing:0.06em;color:#7dd3fc;">PS2 BIOS // MEMORY INSPECTOR</div>
        <div id="cube-info" style="margin-top:6px;font-size:12px;color:#cbd5e1;">Click any floating pillar to inspect block.</div>
        <button id="audio-btn" type="button" style="margin-top:10px;background:#0284c7;color:#fff;border:none;padding:6px 12px;border-radius:8px;font-size:12px;cursor:pointer;">
          Start Ambient Drone
        </button>
      </div>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>("#bios-canvas")!;
  const cubeInfo = root.querySelector<HTMLElement>("#cube-info")!;
  const audioBtn = root.querySelector<HTMLButtonElement>("#audio-btn")!;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020617);
  scene.fog = new THREE.FogExp2(0x020617, 0.085);

  const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 4.5, 8.5);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const light1 = new THREE.PointLight(0x38bdf8, 45, 25);
  light1.position.set(3, 6, 4);
  scene.add(light1);
  scene.add(new THREE.AmbientLight(0x1e293b, 1.5));

  const towers = createTowerField(scene);
  const pad = new AmbientPad();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  audioBtn.addEventListener("click", () => {
    const playing = pad.toggle();
    audioBtn.textContent = playing ? "Mute Ambient Drone" : "Start Ambient Drone";
  });

  canvas.addEventListener("click", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(towers.map((t) => t.mesh));
    if (hits.length > 0) {
      const node = towers.find((t) => t.mesh === hits[0].object);
      if (node) {
        cubeInfo.textContent = `${node.label} · ${node.sizeKb} KB`;
        pad.playChime(520 + (node.sizeKb % 200));
      }
    }
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  const clock = new THREE.Clock();
  const animate = () => {
    const t = clock.getElapsedTime();
    for (const node of towers) {
      node.mesh.position.y = node.baseY + Math.sin(t * node.speed + node.phase) * 0.25;
      node.mesh.rotation.y = t * 0.15;
    }
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  };
  animate();
}
