import * as THREE from "three";

/** Satu daun pintu. Posisi dalam pecahan lebar bukaan pintu, 0 = kiri. */
export type Leaf = { from: number; to: number; hinge: number };

export type FilmSource = {
  color: string;
  ink: string;
  depth: string;
  /** Lebar dibagi tinggi foto. */
  aspect: number;
  /** Seberapa kuat kedalaman foto diterjemahkan menjadi jarak. */
  relief: number;
  /** Selisih kedalaman yang masih dianggap satu bidang dengan fasad. */
  dead?: number;
  /** Bidang tanah: v tempat tanah bertemu fasad, dan v garis cakrawala (dari atas foto). */
  floor?: { v: number; horizon: number };
  /** Titik acuan bidang fasad pada foto (u dari kiri, v dari atas). */
  anchor: { u: number; v: number };
  /** Bukaan pintu pada foto (u dari kiri, v dari atas). */
  door?: { u0: number; v0: number; u1: number; v1: number; leaves: Leaf[] };
  interior?: { color: string; depth: string; aspect: number };
};

export type FilmState = {
  /** 0..1, garis gambar kerja muncul. */
  sketch: number;
  /** 0..1 dari dasar foto: batas gambar kerja menjadi struktur. */
  frontA: number;
  /** 0..1 dari dasar foto: batas struktur menjadi bangunan jadi. */
  frontB: number;
  /** 0..1, kamera maju ke pintu. */
  dolly: number;
  /** 0..1, kamera melewati ambang pintu. */
  through: number;
  /** 0..1, pintu terbuka. */
  open: number;
  /** 0..1, kamera melayang pelan di dalam ruangan. */
  inside: number;
};

const Z0 = 1.452;
const MARGIN = 1.05;
/** Foto dilanjutkan sedikit melewati tepinya, supaya pinggirnya tidak terlihat saat kamera bergeser mengikuti kursor. */
const BLEED = 0.16;

const reliefVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const reliefFragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uInk;
uniform sampler2D uDepth;
uniform float uSketch;
uniform float uFrontA;
uniform float uFrontB;
uniform float uHole;
uniform float uGlow;
uniform float uDim;
uniform float uAspect;
uniform float uRef;
uniform float uHorizon;
uniform vec4 uDoor;
varying vec2 vUv;

const vec3 PAPER = vec3(0.039, 0.082, 0.137);
const vec3 LINE = vec3(0.78, 0.90, 1.0);
const vec3 GOLD = vec3(0.925, 0.725, 0.36);

float gridLine(vec2 cell) {
  vec2 g = abs(fract(cell - 0.5) - 0.5) / fwidth(cell);
  return 1.0 - min(min(g.x, g.y), 1.0);
}

void main() {
  // Di luar tepi foto, gambarnya dicerminkan. Di bawah, garis tanah tetap lurus ke titik hilang.
  vec2 uv = 1.0 - abs(1.0 - abs(vUv));
  if (vUv.y > 1.0) uv.x = 0.5 + (uv.x - 0.5) * (uv.y - uHorizon) / (vUv.y - uHorizon);
  if (uHole > 0.5 && uv.x > uDoor.x && uv.x < uDoor.z && uv.y > uDoor.y && uv.y < uDoor.w) discard;

  vec3 photo = texture2D(uColor, uv).rgb;
  // Garis gambar kerja berhenti di tepi foto, tidak ikut dicerminkan.
  vec2 inner = smoothstep(vec2(0.0), vec2(0.006), min(vUv, 1.0 - vUv));
  float ink = texture2D(uInk, uv).r * inner.x * inner.y;
  float depth = texture2D(uDepth, uv).r;
  float lum = dot(photo, vec3(0.299, 0.587, 0.114));
  float y = 1.0 - uv.y;
  vec2 p = uv * vec2(uAspect, 1.0);

  // Tahap 1: gambar kerja di atas kertas biru.
  vec2 cell = p * 26.0;
  vec3 blueprint = PAPER + vec3(0.16, 0.30, 0.48) * (gridLine(cell) * 0.07 + gridLine(cell / 4.0) * 0.10);
  float reach = distance(p, vec2(uAspect * 0.5, 0.56));
  float drawn = smoothstep(reach - 0.18, reach + 0.02, uSketch * (uAspect * 0.62 + 0.75) - 0.16);
  blueprint = mix(blueprint, LINE, clamp(ink * drawn, 0.0, 1.0) * 0.94);

  // Tahap 2: struktur beton, bukaan masih kosong, perancah di depan fasad.
  float facade = 1.0 - smoothstep(0.055, 0.12, abs(depth - uRef));
  float warm = smoothstep(0.10, 0.30, photo.r - photo.b) * smoothstep(0.30, 0.62, lum);
  vec3 concrete = mix(vec3(0.065, 0.075, 0.09), vec3(0.74, 0.76, 0.78), pow(lum, 0.78));
  concrete = mix(concrete, vec3(0.085, 0.095, 0.11), warm * 0.9);
  vec2 bay = p * vec2(21.0, 13.0);
  vec2 pole = abs(fract(bay - 0.5) - 0.5) / fwidth(bay);
  float scaffold = 1.0 - min(min(pole.x, pole.y) * 0.55, 1.0);
  float brace = abs(fract((bay.x + bay.y) * 0.5) - 0.5) / fwidth((bay.x + bay.y) * 0.5);
  scaffold = max(scaffold, (1.0 - min(brace * 0.8, 1.0)) * 0.45);
  vec3 structure = mix(concrete, vec3(0.80, 0.56, 0.24), scaffold * facade * 0.62);
  structure = mix(structure, LINE * 0.85, ink * 0.16);

  // Tahap yang belum mulai tidak boleh mengintip di tepi bawah foto.
  float edgeA = uFrontA < 0.002 ? -1.0 : uFrontA;
  float edgeB = uFrontB < 0.002 ? -1.0 : uFrontB;
  float aboveA = smoothstep(edgeA - 0.008, edgeA + 0.008, y);
  float aboveB = smoothstep(edgeB - 0.008, edgeB + 0.008, y);
  vec3 color = mix(structure, blueprint, aboveA);
  color = mix(photo, color, aboveB);

  // Garis level di batas tiap tahap.
  float liveA = step(0.002, uFrontA) * step(uFrontA, 0.998);
  float liveB = step(0.002, uFrontB) * step(uFrontB, 0.998);
  color += LINE * exp(-abs(y - uFrontA) * 420.0) * 0.85 * liveA;
  color += GOLD * exp(-abs(y - uFrontB) * 420.0) * 1.0 * liveB;
  color += GOLD * 0.12 * smoothstep(uFrontB - 0.09, uFrontB, y) * (1.0 - aboveB) * liveB;
  color += LINE * 0.07 * smoothstep(uFrontA - 0.07, uFrontA, y) * (1.0 - aboveA) * liveA;

  // Cahaya dari dalam saat pintu terbuka.
  vec2 center = (uDoor.xy + uDoor.zw) * 0.5;
  vec2 halfSize = (uDoor.zw - uDoor.xy) * 0.5;
  vec2 q = (uv - center) / halfSize;
  float away = length(max(abs(q) - 1.0, 0.0) * vec2(1.0, 0.55));
  color += vec3(1.0, 0.70, 0.40) * uGlow * 0.30 * exp(-away * 1.5);

  gl_FragColor = vec4(color * uDim, 1.0);
}`;

const leafVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const leafFragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform float uShade;
uniform float uDim;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(uColor, vUv).rgb;
  gl_FragColor = vec4(c * uShade * uDim, 1.0);
}`;

const backdropVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.999, 1.0);
}`;

const backdropFragment = /* glsl */ `
precision highp float;
uniform sampler2D uColor;
uniform sampler2D uDepth;
uniform vec2 uCover;
uniform vec2 uShift;
uniform float uScale;
uniform float uExposure;
varying vec2 vUv;
void main() {
  vec2 uv = (vUv - 0.5) * uCover / uScale + 0.5;
  uv.y = 1.0 - uv.y;
  float d = texture2D(uDepth, uv).r;
  uv += (d - 0.32) * uShift;
  vec3 c = texture2D(uColor, clamp(uv, 0.001, 0.999)).rgb;
  vec2 v = vUv - 0.5;
  c *= 1.0 - dot(v, v) * 0.55;
  gl_FragColor = vec4(c * uExposure, 1.0);
}`;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`gagal memuat ${src}`));
    image.src = src;
  });
}

function texture(image: HTMLImageElement, smooth = true): THREE.Texture {
  const tex = new THREE.Texture(image);
  tex.flipY = false;
  tex.colorSpace = THREE.NoColorSpace;
  tex.generateMipmaps = smooth;
  tex.minFilter = smooth ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

const ease = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
/** Warna dipakai apa adanya, tanpa konversi ruang warna, sama seperti tekstur foto. */
const tone = (hex: number) => new THREE.Color().setHex(hex, THREE.LinearSRGBColorSpace);

/**
 * Foto diberi kedalaman lalu ditempatkan di ruang tiga dimensi. Kamera bisa maju mendekati
 * pintu, daun pintu berputar pada engselnya, dan ruang dalam terlihat di balik bukaan.
 */
export class Film {
  readonly canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private backScene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.012, 12);
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private relief?: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private backdrop?: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private hinges: { group: THREE.Group; dir: number; face: THREE.ShaderMaterial }[] = [];
  private doorParts = new THREE.Group();
  private source: FilmSource;
  private state: FilmState = { sketch: 0, frontA: 0, frontB: 0, dolly: 0, through: 0, open: 0, inside: 0 };
  private pointer = new THREE.Vector2();
  private doorCenter = new THREE.Vector2();
  private doorWidth = 0;
  private width = 1;
  private height = 1;
  private disposed = false;
  ready = false;

  constructor(canvas: HTMLCanvasElement, source: FilmSource) {
    this.canvas = canvas;
    this.source = source;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.setClearColor(0x0a1523, 1);
    this.renderer.autoClear = false;
    this.scene.add(this.doorParts);
  }

  async load(): Promise<void> {
    const { source } = this;
    const [color, ink, depth, inColor, inDepth] = await Promise.all([
      loadImage(source.color),
      loadImage(source.ink),
      loadImage(source.depth),
      source.interior ? loadImage(source.interior.color) : Promise.resolve(null),
      source.interior ? loadImage(source.interior.depth) : Promise.resolve(null),
    ]);
    if (this.disposed) return;

    const colorTex = texture(color);
    colorTex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const inkTex = texture(ink);
    const depthTex = texture(depth, false);

    const { positions, uvs, index, ref } = this.buildRelief(depth);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    geometry.setIndex(new THREE.BufferAttribute(index, 1));
    const door = source.door;
    const material = new THREE.ShaderMaterial({
      vertexShader: reliefVertex,
      fragmentShader: reliefFragment,
      uniforms: {
        uColor: { value: colorTex },
        uInk: { value: inkTex },
        uDepth: { value: depthTex },
        uSketch: { value: 0 },
        uFrontA: { value: 0 },
        uFrontB: { value: 0 },
        uHole: { value: 0 },
        uGlow: { value: 0 },
        uDim: { value: 1 },
        uAspect: { value: source.aspect },
        uRef: { value: ref },
        uHorizon: { value: source.floor?.horizon ?? -1000 },
        uDoor: { value: door ? new THREE.Vector4(door.u0, door.v0, door.u1, door.v1) : new THREE.Vector4(2, 2, 2, 2) },
      },
    });
    this.relief = new THREE.Mesh(geometry, material);
    this.relief.frustumCulled = false;
    this.scene.add(this.relief);

    if (door) this.buildDoor(door, colorTex);

    if (source.interior && inColor && inDepth) {
      const quad = new THREE.BufferGeometry();
      quad.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3));
      quad.setAttribute("uv", new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
      quad.setIndex([0, 1, 2, 0, 2, 3]);
      this.backdrop = new THREE.Mesh(
        quad,
        new THREE.ShaderMaterial({
          vertexShader: backdropVertex,
          fragmentShader: backdropFragment,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uColor: { value: texture(inColor) },
            uDepth: { value: texture(inDepth, false) },
            uCover: { value: new THREE.Vector2(1, 1) },
            uShift: { value: new THREE.Vector2() },
            uScale: { value: 1 },
            uExposure: { value: 1 },
          },
        }),
      );
      this.backdrop.frustumCulled = false;
      this.backScene.add(this.backdrop);
    }
    this.ready = true;
    this.resize();
  }

  /** Setiap titik foto digeser sepanjang garis pandang kamera awal, jadi tampilan awal persis sama dengan fotonya. */
  private buildRelief(depth: HTMLImageElement) {
    const { aspect, relief, anchor, door } = this.source;
    const cols = aspect >= 1 ? 256 : 144;
    const rows = Math.round(cols / aspect);
    const padX = Math.ceil(cols * BLEED);
    const padY = Math.ceil(rows * BLEED);
    const across = cols + padX * 2;
    const down = rows + padY * 2;
    const probe = document.createElement("canvas");
    probe.width = cols + 1;
    probe.height = rows + 1;
    const context = probe.getContext("2d", { willReadFrequently: true })!;
    context.drawImage(depth, 0, 0, cols + 1, rows + 1);
    const pixels = context.getImageData(0, 0, cols + 1, rows + 1).data;
    const at = (i: number, j: number) => pixels[(j * (cols + 1) + i) * 4]! / 255;
    const ref = at(Math.round(anchor.u * cols), Math.round(anchor.v * rows));

    // Fasad dijaga tetap rata supaya garis bangunan tidak melengkung saat kamera maju. Yang diberi
    // jarak hanya benda di depan fasad (pohon, tanaman) dan bidang tanah yang dihitung dari perspektif.
    const dead = this.source.dead ?? 0.05;
    const floor = this.source.floor;
    const positions = new Float32Array((across + 1) * (down + 1) * 3);
    const uvs = new Float32Array((across + 1) * (down + 1) * 2);
    for (let j = 0; j <= down; j++) {
      for (let i = 0; i <= across; i++) {
        // Titik di luar foto memakai jarak dari tepi terdekat.
        const col = Math.min(cols, Math.max(0, i - padX));
        const row = Math.min(rows, Math.max(0, j - padY));
        const u = col / cols;
        const v = row / rows;
        const over = at(col, row) - ref - dead;
        // Di atas garis tanah semuanya ikut bidang fasad; tajuk pohon tidak ditarik maju.
        const lift = floor ? ease(clamp01((v - (floor.v - 0.1)) / 0.08)) : 1;
        let near = 1 + relief * lift * (over > 0 ? (over * over) / (over + 0.03) : 0);
        if (door) {
          const cx = (door.u0 + door.u1) / 2;
          const cy = (door.v0 + door.v1) / 2;
          const dx = Math.abs(u - cx) / ((door.u1 - door.u0) * 1.6);
          const dy = Math.abs(v - cy) / ((door.v1 - door.v0) * 0.72);
          const flat = 1 - ease(clamp01((Math.max(dx, dy) - 1) / 0.5));
          near = near + (1 - near) * flat;
        }
        if (floor && v > floor.v) near = Math.max(near, 1 + (v - floor.v) / (floor.v - floor.horizon));
        const z = Z0 / Math.min(7.5, near);
        const outU = (i - padX) / cols;
        const outV = (j - padY) / rows;
        const k = (j * (across + 1) + i) * 3;
        positions[k] = ((outU - 0.5) * aspect * z) / Z0;
        positions[k + 1] = ((0.5 - outV) * z) / Z0;
        positions[k + 2] = -z;
        const t = (j * (across + 1) + i) * 2;
        uvs[t] = outU;
        uvs[t + 1] = outV;
      }
    }
    const index = new Uint32Array(across * down * 6);
    let n = 0;
    for (let j = 0; j < down; j++) {
      for (let i = 0; i < across; i++) {
        const a = j * (across + 1) + i;
        const b = a + 1;
        const c = a + across + 1;
        const e = c + 1;
        index[n++] = a;
        index[n++] = c;
        index[n++] = b;
        index[n++] = b;
        index[n++] = c;
        index[n++] = e;
      }
    }
    return { positions, uvs, index, ref };
  }

  private buildDoor(door: NonNullable<FilmSource["door"]>, colorTex: THREE.Texture) {
    const { aspect } = this.source;
    const x0 = (door.u0 - 0.5) * aspect;
    const x1 = (door.u1 - 0.5) * aspect;
    const yTop = 0.5 - door.v0;
    const yBottom = 0.5 - door.v1;
    const width = x1 - x0;
    const height = yTop - yBottom;
    this.doorCenter.set((x0 + x1) / 2, (yTop + yBottom) / 2);
    this.doorWidth = width;
    const thickness = width * 0.045;

    for (const leaf of door.leaves) {
      const group = new THREE.Group();
      const hingeX = x0 + width * leaf.hinge;
      group.position.set(hingeX, (yTop + yBottom) / 2, -Z0);
      const left = x0 + width * leaf.from - 0.0015;
      const right = x0 + width * leaf.to + 0.0015;
      const leafWidth = right - left;
      const face = new THREE.PlaneGeometry(leafWidth, height + 0.003);
      const uv = face.getAttribute("uv") as THREE.BufferAttribute;
      const uA = door.u0 + (door.u1 - door.u0) * leaf.from;
      const uB = door.u0 + (door.u1 - door.u0) * leaf.to;
      // PlaneGeometry: kiri atas, kanan atas, kiri bawah, kanan bawah.
      uv.setXY(0, uA, door.v0);
      uv.setXY(1, uB, door.v0);
      uv.setXY(2, uA, door.v1);
      uv.setXY(3, uB, door.v1);
      const faceMaterial = new THREE.ShaderMaterial({
        vertexShader: leafVertex,
        fragmentShader: leafFragment,
        uniforms: { uColor: { value: colorTex }, uShade: { value: 1 }, uDim: { value: 1 } },
      });
      const front = new THREE.Mesh(face, faceMaterial);
      front.position.set((left + right) / 2 - hingeX, 0, 0.0008);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(leafWidth, height + 0.003, thickness), new THREE.MeshBasicMaterial({ color: tone(0x4a2b16) }));
      slab.position.set((left + right) / 2 - hingeX, 0, -thickness / 2);
      group.add(slab, front);
      this.doorParts.add(group);
      const centre = (leaf.from + leaf.to) / 2;
      this.hinges.push({ group, dir: centre >= leaf.hinge ? 1 : -1, face: faceMaterial });
    }

    // Kusen: lorong pendek di balik bukaan, memberi rasa tebal dinding saat kamera lewat.
    const deep = width * 0.3;
    const zFront = -Z0;
    const zBack = -Z0 - deep;
    const corners: [number, number][] = [
      [x0, yBottom],
      [x1, yBottom],
      [x1, yTop],
      [x0, yTop],
    ];
    const vertices: number[] = [];
    const colors: number[] = [];
    const near = tone(0x3b2414);
    const far = tone(0x150d08);
    for (let s = 0; s < 4; s++) {
      const [ax, ay] = corners[s]!;
      const [bx, by] = corners[(s + 1) % 4]!;
      vertices.push(ax, ay, zFront, bx, by, zFront, bx, by, zBack, ax, ay, zFront, bx, by, zBack, ax, ay, zBack);
      for (const tone of [near, near, far, near, far, far]) colors.push(tone.r, tone.g, tone.b);
    }
    const jamb = new THREE.BufferGeometry();
    jamb.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
    jamb.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    this.doorParts.add(new THREE.Mesh(jamb, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    this.doorParts.visible = false;
  }

  /** Bagian foto yang terlihat, supaya label bisa mengikuti titik pada foto. */
  project(u: number, v: number): { x: number; y: number } {
    const point = new THREE.Vector3((u - 0.5) * this.source.aspect, 0.5 - v, -Z0).project(this.camera);
    return { x: (point.x * 0.5 + 0.5) * this.width, y: (0.5 - point.y * 0.5) * this.height };
  }

  setPointer(x: number, y: number) {
    this.pointer.set(x, y);
  }

  set(state: Partial<FilmState>) {
    Object.assign(this.state, state);
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(box.width));
    const height = Math.max(1, Math.round(box.height));
    this.width = width;
    this.height = height;
    const ratio = Math.min(window.devicePixelRatio || 1, width < 760 ? 2 : 1.75);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(width, height, false);
    const view = width / height;
    const { aspect } = this.source;
    // Foto selalu menutup layar. Yang berubah hanya sudut pandang kamera.
    const visible = view > aspect ? aspect / view : 1;
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(visible / MARGIN / 2 / Z0));
    this.camera.aspect = view;
    this.camera.updateProjectionMatrix();
    if (this.backdrop && this.source.interior) {
      const inner = this.source.interior.aspect;
      const cover = this.backdrop.material.uniforms.uCover!.value as THREE.Vector2;
      if (view > inner) cover.set(1, inner / view);
      else cover.set(view / inner, 1);
    }
  }

  render() {
    if (!this.ready || !this.relief) return;
    const s = this.state;
    const u = this.relief.material.uniforms;
    u.uSketch!.value = s.sketch;
    u.uFrontA!.value = s.frontA;
    u.uFrontB!.value = s.frontB;

    const hasDoor = this.hinges.length > 0;
    const travelling = s.dolly > 0.0005 || s.open > 0.0005;
    this.doorParts.visible = hasDoor && travelling;
    u.uHole!.value = hasDoor && travelling ? 1 : 0;
    u.uGlow!.value = s.open;

    // Jarak ke bidang pintu menyusut secara eksponensial supaya laju membesarnya terasa rata.
    const rate = 3.1;
    const left = (Math.exp(-rate * s.dolly) - Math.exp(-rate)) / (1 - Math.exp(-rate));
    const deep = this.doorWidth * 0.3;
    const z = -(Z0 * (1 - left)) - s.through * (deep + 0.05);
    // Kamera berjalan lurus ke tengah pintu, jadi tingginya dari tanah tetap.
    const settle = 1 - left;
    const calm = 1 - clamp01(s.dolly * 1.6);
    const targetX = hasDoor ? this.doorCenter.x * settle : 0;
    const targetY = hasDoor ? this.doorCenter.y * settle : 0;
    this.camera.position.set(targetX + this.pointer.x * 0.03 * calm, targetY - this.pointer.y * 0.018 * calm, z);
    this.camera.rotation.set(this.pointer.y * 0.006 * calm, -this.pointer.x * 0.01 * calm, 0);

    const angle = ease(s.open) * 1.5;
    for (const hinge of this.hinges) {
      hinge.group.rotation.y = hinge.dir * angle;
      hinge.face.uniforms.uShade!.value = 1 - 0.5 * Math.sin(angle) + 0.25 * s.open * Math.cos(angle);
    }
    const dim = 1 - 0.55 * ease(clamp01((s.dolly - 0.62) / 0.38));
    u.uDim!.value = dim;
    for (const hinge of this.hinges) hinge.face.uniforms.uDim!.value = 0.55 + dim * 0.45;

    this.renderer.clear();
    if (this.backdrop) {
      const b = this.backdrop.material.uniforms;
      const arrive = ease(clamp01((s.dolly - 0.25) / 0.75));
      b.uScale!.value = 1.34 - 0.30 * arrive + 0.07 * s.inside;
      b.uExposure!.value = 1.28 - 0.28 * ease(clamp01(s.through * 0.6 + s.inside));
      const drift = 0.012 + 0.02 * s.inside;
      (b.uShift!.value as THREE.Vector2).set(-this.pointer.x * drift, this.pointer.y * drift * 0.6);
      if (travelling) this.renderer.render(this.backScene, this.flat);
    }
    this.renderer.clearDepth();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.scene.traverse((item) => {
      const mesh = item as THREE.Mesh;
      mesh.geometry?.dispose?.();
      const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
      for (const one of Array.isArray(material) ? material : material ? [material] : []) {
        const uniforms = (one as THREE.ShaderMaterial).uniforms;
        if (uniforms) for (const value of Object.values(uniforms)) (value.value as THREE.Texture | null)?.dispose?.();
        one.dispose();
      }
    });
    this.backdrop?.geometry.dispose();
    if (this.backdrop) {
      for (const value of Object.values(this.backdrop.material.uniforms)) (value.value as THREE.Texture | null)?.dispose?.();
      this.backdrop.material.dispose();
    }
    this.renderer.dispose();
  }
}
