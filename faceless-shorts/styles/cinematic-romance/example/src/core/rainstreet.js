// Cinematic Romance: two code-built 3D sets - a wet night street with a bus stop,
// umbrella and rain, and a poppy field at golden hour. No AI images or video.
import * as THREE from 'three';
import { lightRig } from './engine.js';

const rnd = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const std = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0.05, ...opts });

function texture(draw, w = 512, h = 512) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** wet cobblestones with puddles, repeated across the street */
function groundTexture() {
  return texture((g, w, h) => {
    g.fillStyle = '#2B3038'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 26) for (let x = 0; x < w; x += 42) {
      const o = (y / 26) % 2 ? 21 : 0, j = (rnd(x + y) - 0.5) * 6;
      g.fillStyle = `rgb(${58 + j},${64 + j},${72 + j})`;
      g.beginPath(); g.roundRect(x + o + 2, y + 2, 36, 21, 7); g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = rnd(i + 4) * w, y = rnd(i + 9) * h, r = 18 + rnd(i + 2) * 46;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(150,175,205,0.30)'); gr.addColorStop(1, 'rgba(150,175,205,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
}

/** windows, some lit warmly */
function facadeTexture() {
  return texture((g, w, h) => {
    g.fillStyle = '#242A34'; g.fillRect(0, 0, w, h);
    for (let y = 20; y < h; y += 76) for (let x = 18; x < w; x += 66) {
      const lit = rnd(x * 3 + y) > 0.62;
      g.fillStyle = lit ? `rgba(240,205,150,${0.55 + rnd(y) * 0.4})` : '#151A23';
      g.fillRect(x, y, 40, 48);
      g.strokeStyle = '#39414E'; g.lineWidth = 3; g.strokeRect(x, y, 40, 48);
      g.beginPath(); g.moveTo(x + 20, y); g.lineTo(x + 20, y + 48); g.stroke();
    }
  });
}

function box(scene, w, h, d, color, x, y, z, opts) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, opts));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
}

/** A black umbrella: canopy + shaft + ribs, held above the leads. */
export function umbrella() {
  const g = new THREE.Group();
  const canopy = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 0.26, 18, 2, true),
    new THREE.MeshPhysicalMaterial({ color: '#12151C', roughness: 0.34, metalness: 0.1, side: THREE.DoubleSide, clearcoat: 0.4 })
  );
  canopy.position.y = 1.92; g.add(canopy);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.85, 8), std('#3A3F49', { metalness: 0.7, roughness: 0.35 }));
  shaft.position.y = 1.0; g.add(shaft);
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, rib = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.62, 5), std('#4A505A', { metalness: 0.6 }));
    rib.position.set(Math.cos(a) * 0.31, 1.8, Math.sin(a) * 0.31);
    rib.rotation.z = Math.PI / 2 - Math.cos(a) * 0.2; rib.rotation.x = Math.sin(a) * 0.2; g.add(rib);
  }
  return g;
}

/** The rainy street at the bus stop. update(t, { rain, light, flash }) */
export function rainStreet() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#3A434F');
  scene.fog = new THREE.FogExp2('#3A434F', 0.045);
  const rig = lightRig(scene, { key: '#C9D8F0', keyI: 1.5, keyPos: [3, 6, 4], rimCol: '#F0C58C', rimI: 1.4, sky: '#70839B', ground: '#20252D', hemiI: 1.1 });

  const gt = groundTexture(); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(6, 6);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: gt, color: '#8E99A8', roughness: 0.24, metalness: 0.42 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const ft = facadeTexture(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(2, 3);
  const wallMat = new THREE.MeshStandardMaterial({ map: ft, color: '#98A2AF', roughness: 0.9 });
  for (const s of [-1, 1]) {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 9), wallMat);
    wall.position.set(s * 5.2, 4.2, -6); wall.rotation.y = s * Math.PI / 2; scene.add(wall);
  }

  // bus shelter: glass panels, red trim, bench
  const glass = new THREE.MeshPhysicalMaterial({ color: '#9FB6C8', transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.1 });
  const shelter = new THREE.Group(); shelter.position.set(-1.7, 0, -1.2); scene.add(shelter);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.09, 1.2), std('#B8403D')); roof.position.set(0, 2.35, 0); shelter.add(roof);
  box(shelter, 0.08, 2.3, 0.08, '#39424E', -1.15, 1.18, -0.55);
  box(shelter, 0.08, 2.3, 0.08, '#39424E', 1.15, 1.18, -0.55);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.2), glass); back.position.set(0, 1.18, -0.58); shelter.add(back);
  box(shelter, 1.8, 0.09, 0.35, '#8E3634', 0, 0.55, -0.35);

  // street light with warm cone
  const lamp = new THREE.Group(); lamp.position.set(1.9, 0, -2.4); scene.add(lamp);
  box(lamp, 0.08, 4.4, 0.08, '#2B323C', 0, 2.2, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshBasicMaterial({ color: '#FFE0B0' })); head.position.set(0, 4.4, 0); lamp.add(head);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(1.25, 3.4, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#F0C58C', transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide }));
  cone.position.set(0, 2.7, 0); lamp.add(cone);
  const pl = new THREE.PointLight('#FFD9A0', 12, 11, 2); pl.position.set(1.9, 4.2, -2.4); scene.add(pl);

  // rain
  const N = 900, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { pos[i * 3] = (rnd(i) - 0.5) * 12; pos[i * 3 + 1] = rnd(i + 3) * 7; pos[i * 3 + 2] = (rnd(i + 7) - 0.5) * 12 - 2; }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.Points(rg, new THREE.PointsMaterial({ color: '#C8D8EA', size: 0.014, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(rain);

  const umb = umbrella(); umb.position.set(0, 0, 0); scene.add(umb);
  const update = (t, o = {}) => {
    const on = o.rain ?? 1, arr = rg.attributes.position.array;
    for (let i = 0; i < N; i++) { arr[i * 3 + 1] -= (0.045 + rnd(i) * 0.03) * on; if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 7; }
    rg.attributes.position.needsUpdate = true; rain.visible = on > 0.02;
    pl.intensity = 12 * (o.light ?? 1) + (o.flash || 0) * 10;
    head.material.color.set(o.flash ? '#FFFFFF' : '#FFE0B0');
    rig.key.intensity = 1.5 * (o.light ?? 1) + (o.flash || 0) * 1.5;
    umb.rotation.z = o.tilt || 0;
  };
  update(0, {});
  return { scene, update, umbrella: umb };
}

/** Golden-hour poppy field: rows of red flowers under a warm sky. */
export function poppyField() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8D9AA6');
  scene.fog = new THREE.FogExp2('#A6A79B', 0.03);
  lightRig(scene, { key: '#FFD9AE', keyI: 3.0, keyPos: [4, 5, 2], rimCol: '#E98B7A', rimI: 1.3, sky: '#C8D2DA', ground: '#5B6142', hemiI: 1.3 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std('#596345', { roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; scene.add(ground);
  const stem = new THREE.CylinderGeometry(0.006, 0.008, 0.3, 5), petal = new THREE.SphereGeometry(0.07, 10, 8);
  const sm = std('#465435'), pm = std('#D64036', { roughness: 0.8 }), bm = std('#20231A');
  for (let i = 0; i < 260; i++) {
    const x = (rnd(i) - 0.5) * 13, z = -rnd(i + 2) * 12 + 1, s = 0.7 + rnd(i + 5) * 0.7;
    const f = new THREE.Group(); f.position.set(x, 0, z); f.scale.setScalar(s);
    const st = new THREE.Mesh(stem, sm); st.position.y = 0.15; f.add(st);
    const p = new THREE.Mesh(petal, pm); p.position.y = 0.32; p.scale.y = 0.55; f.add(p);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), bm); b.position.y = 0.34; f.add(b);
    scene.add(f);
  }
  const update = (t, o = {}) => { scene.fog.density = 0.03 + (o.mist ?? 0) * 0.02; };
  return { scene, update };
}
