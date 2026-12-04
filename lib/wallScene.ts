import {
  CapsuleGeometry,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  Raycaster,
  Scene,
  ShadowMaterial,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// One unit is a foot, so the wall is ten feet tall and the person is not.
const COLS = 14;
const ROWS = 17;
const STEP = 0.585;
const VIEW = 23; // degrees
const REST = new Color("#ECEAE2");
const HOT = new Color("#F04A0A");

const matte = (color: string) => new MeshStandardMaterial({ color, roughness: 0.85 });
const part = (geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) => {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
};

/** Jeff, roughly: grey beanie, navy jacket, tan boots. Faces the wall. */
function makePerson() {
  const person = new Group();
  const jacket = matte("#272B40");
  const trousers = matte("#4A4B52");
  const boots = matte("#B67B46");
  const skin = matte("#E9BF9E");
  const wool = matte("#8F9297");

  for (const side of [-1, 1]) {
    person.add(part(new CapsuleGeometry(0.27, 1.9, 6, 16), trousers, side * 0.31, 1.45));
    const boot = part(new CapsuleGeometry(0.25, 0.34, 6, 14), boots, side * 0.31, 0.25, -0.1);
    boot.rotation.x = Math.PI / 2;
    person.add(boot);
  }
  const body = part(new CapsuleGeometry(0.62, 0.8, 8, 24), jacket, 0, 3.5);
  const hem = part(new CylinderGeometry(0.62, 0.64, 0.75, 24), jacket, 0, 2.82);
  body.scale.z = hem.scale.z = 0.72;
  person.add(body, hem);

  const resting = part(new CapsuleGeometry(0.2, 1.45, 6, 14), jacket, -0.78, 3.2);
  resting.rotation.z = -0.13;
  person.add(resting, part(new SphereGeometry(0.19, 16, 12), skin, -0.9, 2.2));

  const head = new Group();
  head.position.set(0, 4.82, 0);
  head.add(part(new SphereGeometry(0.46, 28, 20), skin));
  head.add(part(new SphereGeometry(0.475, 24, 12, 0, Math.PI * 2, Math.PI * 0.42, Math.PI * 0.2), matte("#23201F"), 0, 0, 0.02));
  head.add(part(new SphereGeometry(0.52, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), wool, 0, 0.1, 0.03));
  const brim = part(new TorusGeometry(0.48, 0.1, 12, 32), wool, 0, 0.13, 0.03);
  brim.rotation.x = Math.PI / 2;
  brim.scale.z = 1.5;
  head.add(brim);
  person.add(head);

  // Built along +z, because that's the axis lookAt points at things.
  const arm = new Group();
  arm.position.set(0.66, 3.95, -0.05);
  const sleeve = part(new CapsuleGeometry(0.2, 1.3, 6, 14), jacket, 0, 0, 0.72);
  sleeve.rotation.x = Math.PI / 2;
  arm.add(sleeve, part(new SphereGeometry(0.19, 16, 12), skin, 0, 0, 1.68));
  person.add(arm);

  return { person, head, arm };
}

/** An interactive wall with someone standing in front of it. Returns a function that tears it down. */
export function mountWall(canvas: HTMLCanvasElement, still: boolean, onReady: () => void) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const camera = new PerspectiveCamera(VIEW, 1, 1, 100);
  const look = new Vector3(0.1, 4.75, 1.2);
  camera.position.set(14.5, 9.5, 28);
  camera.lookAt(look);

  scene.add(new HemisphereLight("#ffffff", "#d9d3c6", 2));
  const sun = new DirectionalLight("#fff6ea", 2.3);
  sun.position.set(11, 16, 8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 12, bottom: -9, near: 1, far: 50 });
  scene.add(sun);

  const world = new Group();
  scene.add(world);

  const floor = new Mesh(new CircleGeometry(30, 40), new ShadowMaterial({ opacity: 0.13 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  world.add(floor);

  world.add(part(new RoundedBoxGeometry(8.9, 10.6, 1.8, 4, 0.22), matte("#1D1D1F"), 0, 5.3, -0.4));

  const pins = new InstancedMesh(new RoundedBoxGeometry(0.52, 0.52, 1.7, 3, 0.09), new MeshStandardMaterial({ roughness: 0.6 }), COLS * ROWS);
  pins.castShadow = pins.receiveShadow = true;
  world.add(pins);

  const { person, head, arm } = makePerson();
  person.position.set(1.5, 0, 3.5);
  world.add(person);

  const at = new Vector3(0.6, 6.4, 1.2); // where the wall is responding
  const goal = at.clone();
  const matrix = new Matrix4();
  const color = new Color();
  const spot = new Vector3();

  const pose = (time: number) => {
    for (let i = 0; i < COLS * ROWS; i++) {
      const x = ((i % COLS) - (COLS - 1) / 2) * STEP;
      const y = 5.3 + (Math.floor(i / COLS) - (ROWS - 1) / 2) * STEP;
      const away = Math.hypot(x - at.x, y - at.y);
      const swell = Math.exp((-away * away) / 3.4);
      const ripple = 0.15 * Math.sin(away * 2 - time * 1.3) * Math.exp(-away * 0.16);
      pins.setMatrixAt(i, matrix.makeTranslation(x, y, -0.15 + swell * 1.35 + ripple));
      pins.setColorAt(i, color.copy(REST).lerp(HOT, Math.min(1, Math.max(0, (swell - 0.4) * 2.6))));
    }
    pins.instanceMatrix.needsUpdate = true;
    if (pins.instanceColor) pins.instanceColor.needsUpdate = true;
    world.updateMatrixWorld();
    arm.lookAt(world.localToWorld(spot.copy(at)));
    head.rotation.set((at.y - 4.8) * 0.07, (person.position.x - at.x) * 0.09, 0);
  };

  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Keep the whole wall in frame whatever shape the space is.
    camera.fov = 2 * Math.atan(Math.tan((VIEW * Math.PI) / 360) * Math.max(1, 0.8 / camera.aspect)) * (180 / Math.PI);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };

  // The pointer leads the wall while it's over the model, and only tilts it from elsewhere on the page.
  const ray = new Raycaster();
  const face = new Plane();
  const ndc = new Vector2();
  let hovering = false;
  let tilt = 0;
  const pointer = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    const box = canvas.getBoundingClientRect();
    tilt = (e.clientX / window.innerWidth - 0.5) * 0.22;
    ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    hovering = Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1;
    if (!hovering) return;
    ray.setFromCamera(ndc, camera);
    face.setFromNormalAndCoplanarPoint(spot.set(0, 0, 1).applyQuaternion(world.quaternion), world.localToWorld(new Vector3(0, 0, 0.7)));
    const hit = ray.ray.intersectPlane(face, spot);
    if (!hit) return;
    world.worldToLocal(hit);
    goal.set(Math.min(3.6, Math.max(-3.6, hit.x)), Math.min(9.4, Math.max(1.4, hit.y)), 1.2);
  };

  let frame = 0;
  let last = 0;
  let time = 0;
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    if (!hovering) goal.set(0.5 + Math.sin(time * 0.42) * 1.7, 6.3 + Math.sin(time * 0.31 + 1) * 1.2, 1.2);
    at.lerp(goal, 1 - Math.exp(-dt * 3));
    const box = canvas.getBoundingClientRect();
    const scrolled = (box.top + box.height / 2) / window.innerHeight - 0.5;
    world.rotation.y += (tilt + scrolled * 0.24 - world.rotation.y) * (1 - Math.exp(-dt * 4));
    pose(time);
    renderer.render(scene, camera);
    frame = requestAnimationFrame(tick);
  };

  const run = (on: boolean) => {
    cancelAnimationFrame(frame);
    if (!on || still) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  pose(0);
  size();
  onReady();

  const resized = new ResizeObserver(size);
  resized.observe(canvas);
  const seen = new IntersectionObserver((entries) => run(entries[entries.length - 1].isIntersecting));
  seen.observe(canvas);
  if (!still) window.addEventListener("pointermove", pointer, { passive: true });

  return () => {
    run(false);
    resized.disconnect();
    seen.disconnect();
    window.removeEventListener("pointermove", pointer);
    scene.traverse((thing) => {
      if (!(thing instanceof Mesh)) return;
      thing.geometry.dispose();
      thing.material.dispose();
    });
    pins.dispose();
    renderer.dispose();
  };
}
