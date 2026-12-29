import * as THREE from "three";
import type { Theme } from "@/config/themes";
import { mix, smooth } from "@/lib/ease";

export const LOOK = {
  trails: 12,
  stars: 110,
  reflections: true,
  lean: 0.1,
  rush: 14,
};

export type RaceCard = { title: string; image?: string };
export type Race = {
  resize: (width: number, height: number) => void;
  setTheme: (theme: Theme) => void;
  frame: (p: number, intro: number, time: number, pointer: number) => number;
  dispose: () => void;
};

const SIGN_Z = -150, RING_Z = -205, RING_R = 13;
const bend = (z: number) => {
  const u = -z / 112;
  return u <= 0 || u >= 1 ? 0 : 9 * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u) ** 2;
};

function follow(p: number, keys: [number, number][]) {
  const last = keys.length - 1;
  if (p <= keys[0][0]) return keys[0][1];
  if (p >= keys[last][0]) return keys[last][1];
  let i = 0;
  while (p > keys[i + 1][0]) i++;
  const slope = (j: number) => (j < 0 || j >= last ? 0 : (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0]));
  const tangent = (j: number) => {
    const a = slope(j - 1), b = slope(j);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  };
  const h = keys[i + 1][0] - keys[i][0], t = (p - keys[i][0]) / h, t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * keys[i][1] + (t3 - 2 * t2 + t) * h * tangent(i)
    + (3 * t2 - 2 * t3) * keys[i + 1][1] + (t3 - t2) * h * tangent(i + 1);
}

function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  return canvas;
}

function setFont(g: CanvasRenderingContext2D, family: string, size: number) {
  try { g.fontStretch = "extra-condensed"; } catch {}
  g.font = `900 ${size}px ${family}`;
}

const glyph = (ch: string, family: string) => paint(256, 384, (g) => {
  setFont(g, family, 300);
  const m = g.measureText(ch);
  g.save();
  g.translate(4, 4);
  g.scale(248 / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight), 376 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
  g.fillStyle = "#fff";
  g.fillText(ch, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  g.restore();
  const shade = g.createLinearGradient(0, 0, 0, 384);
  shade.addColorStop(0, "#fff");
  shade.addColorStop(1, "#c4bdba");
  g.globalCompositeOperation = "source-in";
  g.fillStyle = shade;
  g.fillRect(0, 0, 256, 384);
});

function drawCard(canvas: HTMLCanvasElement, title: string, family: string, image?: HTMLImageElement) {
  const g = canvas.getContext("2d")!, w = canvas.width, h = canvas.height;
  g.clearRect(0, 0, w, h);
  g.save();
  g.beginPath();
  g.roundRect(0, 0, w, h, 26);
  g.clip();
  g.fillStyle = "#1c1a2c";
  g.fillRect(0, 0, w, h);
  if (image) {
    const s = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    g.drawImage(image, (w - image.naturalWidth * s) / 2, 0, image.naturalWidth * s, image.naturalHeight * s);
  } else {
    setFont(g, family, 120);
    g.fillStyle = "#fff";
    g.fillText(title, 48, h - 64, w - 96);
  }
  g.restore();
}

function ribbon(a: [number, number], b: [number, number], steps: number, repeat: number) {
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const z = mix(40, -142, i / steps), x = bend(z), v = (i / steps) * repeat;
    position.push(x + a[0], a[1], z, x + b[0], b[1], z);
    uv.push(0, v, 1, v);
    if (i < steps) { const k = i * 2; index.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

export function createRace(host: HTMLElement, name: string, cards: RaceCard[], family: string): Race {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1.5, 0.1, 700);
  const fog = new THREE.FogExp2("#000000", 0.0098);
  scene.fog = fog;

  const world = new THREE.Group();
  const moving: THREE.Object3D[] = [];
  const textures: THREE.Texture[] = [];
  let phone = false, alive = true;

  const keep = <T extends THREE.Object3D>(object: T, moves = false) => {
    world.add(object);
    if (moves) moving.push(object);
    return object;
  };
  const texture = (canvas: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    textures.push(t);
    return t;
  };
  const flat = (options: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial(options);

  const skyCanvas = paint(1024, 512, () => {});
  const sky = texture(skyCanvas);
  sky.wrapS = THREE.RepeatWrapping;
  scene.background = sky;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), flat({ color: "#090b10", transparent: true, opacity: LOOK.reflections ? 0.86 : 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -200;
  ground.renderOrder = -6;
  scene.add(ground);

  const roadMap = texture(paint(512, 512, (g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#f3ece2" : "#d3261c";
      g.fillRect(0, i * 64, 26, 64);
      g.fillRect(486, i * 64, 26, 64);
    }
    g.fillStyle = "#f3ece2";
    g.fillRect(40, 0, 7, 512);
    g.fillRect(465, 0, 7, 512);
    g.fillStyle = "rgba(243,236,226,.66)";
    g.fillRect(253, 0, 6, 215);
  }));
  roadMap.wrapT = THREE.RepeatWrapping;
  const road = new THREE.Mesh(ribbon([-6.4, 0.02], [6.4, 0.02], 180, 20), flat({ map: roadMap, transparent: true, side: THREE.DoubleSide }));
  road.renderOrder = -4;
  scene.add(road);

  const wallMap = texture(paint(256, 64, (g) => {
    g.fillStyle = "#1a1c26"; g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#3a3d4e"; g.fillRect(200, 0, 30, 64);
    g.fillStyle = "#fff"; g.fillRect(236, 0, 8, 64);
  }));
  wallMap.wrapT = THREE.RepeatWrapping;
  [-1, 1].forEach((side) => keep(new THREE.Mesh(ribbon([side * 8.6, 0], [side * 8.6, 1.25], 140, 18), flat({ map: wallMap, side: THREE.DoubleSide }))));

  const spots: number[] = [];
  for (let z = 10; z > -142; z -= 19) spots.push(z);
  const poles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 13, 0.22), flat({ color: "#14161f" }), spots.length * 2);
  const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(3, 0.5, 0.3), flat({ color: "#fff6df" }), spots.length * 2);
  const holder = new THREE.Object3D(), lampSpots: number[] = [];
  spots.forEach((z, i) => [-1, 1].forEach((side, j) => {
    const x = bend(z) + side * 12.5;
    holder.position.set(x, 6.5, z); holder.updateMatrix(); poles.setMatrixAt(i * 2 + j, holder.matrix);
    holder.position.set(x - side * 0.9, 13, z); holder.updateMatrix(); bars.setMatrixAt(i * 2 + j, holder.matrix);
    lampSpots.push(x - side * 0.9, 13, z);
  }));
  poles.frustumCulled = false; bars.frustumCulled = false;
  keep(poles); keep(bars);

  const glowMap = texture(paint(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "#fff");
    r.addColorStop(0.2, "rgba(255,255,255,.53)");
    r.addColorStop(0.5, "rgba(255,255,255,.12)");
    r.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  }));
  const lampGeometry = new THREE.BufferGeometry();
  lampGeometry.setAttribute("position", new THREE.Float32BufferAttribute(lampSpots, 3));
  const lamps = new THREE.Points(lampGeometry, new THREE.PointsMaterial({ size: 7, map: glowMap, color: "#ffe7b8", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  lamps.frustumCulled = false;
  keep(lamps);

  const time = { value: 0 }, power = { value: 1 };
  const raw = (hex: number) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);
  for (let i = 0; i < LOOK.trails; i++) {
    const away = i % 2 === 1, lane = (away ? -1 : 1) * (0.9 + ((i * 0.618) % 1) * 4.2), height = 0.32 + ((i * 0.37) % 1) * 0.75;
    const points: THREE.Vector3[] = [];
    for (let k = 0; k <= 46; k++) {
      const z = mix(34, -140, k / 46);
      points.push(new THREE.Vector3(bend(z) + lane + Math.sin(z * 0.05 + i) * 0.35, height, z));
    }
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: {
        time, power,
        tint: { value: raw(away ? 0xff2f1f : i % 3 ? 0xffe2a6 : 0xff9a3d) },
        offset: { value: (i * 0.71) % 1 }, way: { value: away ? 1 : -1 }, pace: { value: 0.28 + ((i * 0.29) % 1) * 0.3 },
      },
      vertexShader: "varying float u, far; void main() { u = uv.x; vec4 m = modelViewMatrix * vec4(position, 1.); far = -m.z; gl_Position = projectionMatrix * m; }",
      fragmentShader: `
        varying float u, far;
        uniform float time, power, offset, way, pace;
        uniform vec3 tint;
        void main() {
          float h = fract(way * u * 4. - time * pace + offset);
          float v = pow(h, 3.5) * smoothstep(1., .985, h) + .06;
          v *= smoothstep(0., .04, u) * smoothstep(1., .9, u) * exp(-pow(far * .0105, 2.));
          gl_FragColor = vec4(mix(tint, vec3(1., .96, .9), pow(h, 14.) * .7), v * power);
        }`,
    });
    const trail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.045, 5), material);
    trail.frustumCulled = false;
    keep(trail);
  }

  const plane = new THREE.PlaneGeometry(1, 1);
  const letterMesh = (ch: string, inFront: boolean) => keep(new THREE.Mesh(plane, flat({
    map: texture(glyph(ch, family)), transparent: true, side: THREE.DoubleSide, fog: false, depthWrite: !inFront,
  })), true);
  const words = name.toUpperCase().split(/\s+/);
  const letters = words.join("").split("").map((ch) => ({ mesh: letterMesh(ch, true), x: 0, y: 0, w: 1, h: 1 }));
  letters.forEach((letter) => { letter.mesh.renderOrder = 1; });

  const sign = ([["W", -7.8, 6.2], ["R", 7, 4.6], ["K", 12.3, 4.8]] as const).map(([ch, x, w]) => {
    const mesh = letterMesh(ch, false);
    mesh.position.set(x, 4.6, SIGN_Z);
    mesh.scale.set(w, 7.9, 1);
    return mesh;
  });
  const hoops = [{ tube: 0.55, alpha: 1 }, { tube: 1.25, alpha: 0.16 }].map(({ tube, alpha }) => {
    const mesh = keep(new THREE.Mesh(new THREE.TorusGeometry(3.4, tube, 14, 90), flat({
      transparent: true, fog: false, depthWrite: alpha === 1, blending: alpha === 1 ? THREE.NormalBlending : THREE.AdditiveBlending,
    })), true);
    mesh.position.set(0, 4.6, SIGN_Z);
    return { mesh, alpha };
  });

  const cardMaps = cards.map((card) => {
    const canvas = paint(1024, 640, () => {});
    drawCard(canvas, card.title, family);
    const map = texture(canvas);
    if (card.image) {
      const image = new Image();
      image.onload = () => {
        if (!alive) return;
        drawCard(canvas, card.title, family, image);
        map.needsUpdate = true;
      };
      image.src = card.image;
    }
    return map;
  });
  const total = cards.length < 6 ? cards.length * 2 : cards.length;
  const turn = (Math.PI * 2) / Math.max(1, total);
  const cardShape = new THREE.PlaneGeometry(9.6, 6);
  const ring = Array.from({ length: total }, (_, i) =>
    keep(new THREE.Mesh(cardShape, flat({ map: cardMaps[i % cards.length], transparent: true, alphaTest: 0.02 })), true));

  scene.add(world);
  let twins: THREE.Object3D[] = [];
  if (LOOK.reflections) {
    const mirror = world.clone(true);
    mirror.scale.y = -1.12;
    mirror.traverse((object) => { object.renderOrder = -10; });
    scene.add(mirror);
    twins = moving.map((object) => mirror.children[world.children.indexOf(object)]);
  }

  const ruler = document.createElement("canvas").getContext("2d")!;
  setFont(ruler, family, 100);
  const widthOf = (ch: string) => (ch === " " ? ruler.measureText("A").width * 0.42 : ruler.measureText(ch).width);
  const place = () => {
    const halfH = 42 * Math.tan(((phone ? 70 : 52) * Math.PI) / 360), halfW = halfH * camera.aspect;
    const rows = phone ? words : [words.join(" ")];
    let n = 0;
    rows.forEach((row, j) => {
      const widths = row.split("").map(widthOf), sum = widths.reduce((a, b) => a + b, 0), wide = halfW * 1.84;
      const top = 5.8 + halfH * (phone ? (j ? 0.2 : 0.64) : 0.56), tall = halfH * (phone ? (j ? 0.33 : 0.4) : 0.7);
      let x = -wide / 2;
      row.split("").forEach((ch, i) => {
        const w = (widths[i] / sum) * wide;
        if (ch !== " ") Object.assign(letters[n++], { x: x + w / 2, y: top - tall / 2, w: w * 0.93, h: tall });
        x += w;
      });
    });
  };

  return {
    resize(width, height) {
      phone = width / height < 0.8;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      place();
    },

    setTheme(theme) {
      const g = skyCanvas.getContext("2d")!, fade = g.createLinearGradient(0, 0, 0, 512);
      fade.addColorStop(0, theme.top);
      fade.addColorStop(0.36, theme.mid);
      fade.addColorStop(0.58, theme.horizon);
      fade.addColorStop(0.63, theme.fog);
      g.fillStyle = fade;
      g.fillRect(0, 0, 1024, 512);
      g.fillStyle = "#fff";
      for (let i = 0; i < LOOK.stars; i++) {
        g.globalAlpha = 0.15 + ((i * 0.37) % 1) * 0.5;
        g.fillRect((i * 157.3) % 1024, (i * i * 3.7) % 210, 1.6, 1.6);
      }
      g.globalAlpha = 1;
      g.fillStyle = theme.fog;
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 8) {
        const a = (x / 1024) * Math.PI * 2;
        g.lineTo(x, 300 - 14 * Math.sin(a * 2 + 1) - 9 * Math.sin(a * 5) - 5 * Math.sin(a * 11 + 2));
      }
      g.lineTo(1024, 512);
      g.fill();
      sky.needsUpdate = true;
      fog.color.set(theme.fog);
      letters.forEach((letter) => letter.mesh.material.color.set(theme.text));
      sign.forEach((mesh) => mesh.material.color.set(theme.accent));
      hoops.forEach((hoop) => hoop.mesh.material.color.set(theme.accent));
    },

    frame(p, intro, now, pointer) {
      const z = follow(p, [[0, 9], [1.1, 3], [2.4, -44], [4.4, -118], [5.4, -152], [6.7, -177], [10, -177]]);
      const y = follow(p, [[0, 2.2], [1.2, 1.6], [3.6, 1.6], [5, 4.6], [6.7, 4.8], [10, 4.8]]);
      const lookY = follow(p, [[0, 3.4], [1.2, 2.2], [3.4, 2.6], [5, 4.6], [6.7, 3.9], [10, 3.9]]);
      const x = bend(z), ahead = bend(z - 15) - x, heading = Math.atan2(ahead, 14);
      camera.fov = follow(p, [[0, 52], [1.2, 55], [3, 52 + LOOK.rush], [5.2, 60], [6.7, 48], [10, 48]]) + (phone ? 18 : 0);
      camera.updateProjectionMatrix();
      camera.position.set(x + pointer * 1.4 * (1 - smooth(0.5, 1.5, p)), y + Math.sin(now * 0.7) * 0.04, z);
      camera.lookAt(x + ahead, lookY, z - 14);
      camera.rotateZ(-heading * LOOK.lean);
      sky.offset.x = heading * 0.35;
      time.value = now;
      power.value = mix(0.9, 1.25, smooth(0.4, 2, p)) * (1 - smooth(4, 4.8, p));

      letters.forEach((letter, i) => {
        const out = smooth(0.3 + i * 0.05, 2 + i * 0.05, p), rise = smooth(0.05 + i * 0.06, 0.5 + i * 0.06, intro);
        const side = letters.length > 1 ? (i / (letters.length - 1)) * 2 - 1 : 0;
        letter.mesh.position.set(letter.x + side * out * 46, letter.y - (1 - rise) * letter.h * 0.9 + out * out * (18 + (i % 3) * 3), -34 + out * (12 + (i % 2) * 3));
        letter.mesh.rotation.set(-out * 0.17, side * out * 0.5, -side * out * 0.4);
        letter.mesh.scale.set(letter.w, letter.h, 1);
        letter.mesh.material.opacity = rise * (1 - smooth(1.2, 2.1, p));
        letter.mesh.visible = letter.mesh.material.opacity > 0.01;
      });

      const lit = smooth(2.4, 3.7, p) * (1 - smooth(5.6, 5.9, p));
      sign.forEach((mesh) => { mesh.material.opacity = lit; mesh.visible = lit > 0.01; });
      hoops.forEach(({ mesh, alpha }) => { mesh.material.opacity = lit * alpha; mesh.visible = lit > 0.01; });

      let stops = 0;
      for (let k = 1; k < cards.length; k++) {
        const at = 6.8 + (k * 3.2) / cards.length;
        stops += smooth(at - 0.3, at + 0.3, p);
      }
      const angle = mix(3.4, 0, smooth(4.6, 6.8, p)) - turn * stops;
      ring.forEach((mesh, i) => {
        const a = i * turn + angle, front = Math.cos(a), drop = smooth(3.6 + i * 0.06, 5.4 + i * 0.06, p);
        let face = Math.atan2(Math.sin(a), front);
        if (Math.abs(face) > Math.PI / 2) face -= Math.sign(face) * Math.PI;
        const focus = smooth(0.75, 1, front);
        mesh.position.set(Math.sin(a) * RING_R, 4.5 - front * 0.75 + (1 - drop) * 9 + Math.sin(now * 0.9 + i) * 0.06, RING_Z + front * RING_R);
        mesh.rotation.y = face;
        mesh.scale.setScalar(Math.max(0.001, drop * (1 + focus * 0.05)));
        mesh.material.color.setScalar(mix(0.32, 1, focus));
        mesh.visible = drop > 0.01;
      });

      moving.forEach((object, i) => {
        const twin = twins[i];
        if (!twin) return;
        twin.position.copy(object.position);
        twin.rotation.copy(object.rotation);
        twin.scale.copy(object.scale);
        twin.visible = object.visible;
      });
      renderer.render(scene, camera);
      return Math.max(0, Math.min(cards.length - 1, Math.round(stops)));
    },

    dispose() {
      alive = false;
      scene.traverse((object) => {
        const { geometry, material } = object as THREE.Mesh;
        geometry?.dispose();
        (Array.isArray(material) ? material : [material]).forEach((entry) => entry?.dispose());
      });
      textures.forEach((entry) => entry.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
