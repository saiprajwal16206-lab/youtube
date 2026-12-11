// No Ordinary Love - Cinematic Romance example. Code-built rainy street, one umbrella, a poppy field.
// Slow camera pushes, shallow focus, desaturated cool palette with warm lamp light.
import * as THREE from 'three';
import { ctx, setCtx, W, H, clamp, lerp, seg, eo, eio, rr } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as RS from './core/rainstreet.js';
import * as K from './core/kit.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const LOOK = { bloom: 0.45, bloomThreshold: 0.72, vignette: 0.45, grain: 0.05, warm: 0.1, exposure: 1.25, aperture: 0.0015, maxblur: 0.008 };

/** a handwritten letter, drawn in 2D over the blurred 3D frame */
function letter(x, y, sc, k, line) {
  if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.05); ctx.scale(sc * k, sc * k);
  ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 50;
  rr(-260, -180, 520, 360, 6); ctx.fillStyle = '#E8DFC9'; ctx.fill(); ctx.shadowBlur = 0;
  ctx.font = '700 38px FreeMono'; ctx.fillStyle = '#2B2A28'; ctx.textAlign = 'left';
  ctx.fillText('FOR GINA', -215, -100);
  ctx.font = '400 30px FreeMono'; ctx.fillStyle = '#5A554E';
  ctx.fillText(line || 'the same door, seven years on', -215, -25);
  ctx.fillText('GEORGE', 120, 115);
  ctx.restore();
}

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.1);
  const cam = camera(32);
  const street = RS.rainStreet(), field = RS.poppyField();

  const george = new Human({ face: true, skin: '#D9A98E', shirt: '#1B2029', pants: '#171B24', hair: '#211812', shoes: '#111319' });
  const gina = new Human({ face: true, skin: '#E7B49C', shirt: '#D9C6BC', pants: '#2A303A', hair: '#171015', shoes: '#20242C' });
  const felt = new THREE.MeshStandardMaterial({ color: '#14171D', roughness: 0.75 });
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.142, 0.14, 20), felt); crown.position.y = 0.31; george.head.add(crown);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.012, 20), felt); brim.position.y = 0.245; george.head.add(brim);
  george.group.position.set(-1.5, 0, -2.5); gina.group.position.set(1.5, 0, -2.8);
  street.scene.add(george.group, gina.group);
  field.scene.add(george.group.clone(), gina.group.clone());

  const render = (set, focusP, extra = {}) => {
    if (cam.fov !== (extra.fov || 32)) { cam.fov = extra.fov || 32; cam.updateProjectionMatrix(); }
    E.render(set.scene, cam, { ...LOOK, focus: cam.position.distanceTo(focusP), ...extra });
  };
  const streetCam = (k, target) => {
    cam.position.copy(V3(lerp(0.1, -0.25, k), lerp(1.62, 1.5, k), lerp(4.2, 2.2, k)));
    cam.lookAt(target || V3(0, 1.05, -2.5));
  };
  const poseBoth = () => { george.pose({ spine: [-3, 0, 0], head: [0, 8, 0], shL: [10, 0, 4], shR: [8, 0, -3], elL: 14, elR: 12 }); gina.pose({ spine: [-2, 0, 0], head: [0, -8, 0], shL: [8, 0, -3], shR: [10, 0, 4], elL: 12, elR: 14 }); };

  // 1 · rainy street, the date types on
  add({ id: 'S01', at: 0, note: 'wet bus stop, both figures apart, title types on', draw(lt, d, t, blit) {
    street.update(t, { rain: 1 }); poseBoth(); street.umbrella.visible = false;
    george.group.position.set(-1.6, 0, -2.5); gina.group.position.set(1.6, 0, -2.9);
    streetCam(eio(lt / d)); render(street, V3(0, 1.1, -2.5)); blit();
    K.dateStamp('MAPLE STREET', '6:12 PM · RAIN', clamp(lt / 1.5), 80, 300);
  } });
  cue(0.3, 'whoosh', { gain: 0.45 });

  // 2 · he walks toward her, umbrella opens
  { const st = cut(1), um = Wd('umbrella', 1) - st;
    add({ id: 'S02', at: st, note: 'George walks in; the umbrella rises on "umbrella"', draw(lt, d, t, blit) {
      street.update(t, { rain: 1 }); street.umbrella.visible = lt >= um;
      const k = eio(clamp(lt / Math.max(0.2, um))); street.umbrella.position.set(lerp(-1.6, 0, k), 0, -2.65);
      street.umbrella.scale.setScalar(lerp(0.6, 1, k)); street.umbrella.rotation.z = lerp(0.5, 0, k);
      george.group.position.set(lerp(-3.2, -0.55, eio(clamp(lt / d))), 0, -2.5); george.walk(lt * 5, 0.7);
      gina.group.position.set(1.45, 0, -2.85); gina.pose({ head: [0, -12, 0] });
      streetCam(eio(lt / d)); render(street, george.group.position.clone().add(V3(0, 1.1, 0))); blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + um, 'pop', { gain: 0.4 }); }

  // 3 · she looks at him like he lost his mind (close two-shot, tilt on "no")
  { const st = cut(2), no = Wd('no', 2) - st;
    add({ id: 'S03', at: st, note: 'close on the two faces; umbrella tilts on "no"', draw(lt, d, t, blit) {
      street.update(t, { rain: 1 }); george.group.position.set(-0.65, 0, -2.5); gina.group.position.set(1.2, 0, -2.8);
      poseBoth(); street.umbrella.position.set(0.25, 0, -2.65);
      street.umbrella.rotation.z = lerp(0, -0.45, eo(seg(lt, no, no + 0.5)));
      cam.position.copy(V3(lerp(0.2, 0.05, eio(lt / d)), 1.55, lerp(2.6, 1.6, eio(lt / d)))); cam.lookAt(0.25, 1.25, -2.7);
      render(street, V3(0.3, 1.3, -2.7), { fov: 26, aperture: 0.0022, maxblur: 0.011 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + no, 'tock', { gain: 0.35 }); }

  // 4 · they walk together under one umbrella
  { const st = cut(3);
    add({ id: 'S04', at: st, note: 'side tracking shot, rain streaks past', draw(lt, d, t, blit) {
      street.update(t, { rain: 1 }); const z = lerp(-1.5, -4.5, eio(lt / d));
      george.group.position.set(-0.5, 0, z); gina.group.position.set(0.65, 0, z - 0.1); george.walk(lt * 4.4, 0.55); gina.walk(lt * 4.4 + 1, 0.55);
      street.umbrella.position.set(0.08, 0, z); street.umbrella.rotation.z = -0.08;
      cam.position.copy(V3(lerp(2.6, 1.7, eio(lt / d)), 1.5, z + 1.6)); cam.lookAt(0, 1.05, z - 0.3);
      render(street, V3(0, 1.1, z), { fov: 34 }); blit();
    } });
    cue(st, 'slide', { dur: 2.4, gain: 0.4 }); }

  // 5 · seven years later: the poppy field
  { const st = cut(4), yrs = Wd('seven', 4) - st;
    add({ id: 'S05', at: st, note: 'golden poppy field, slow push, title on "seven"', draw(lt, d, t, blit) {
      field.update(t, { mist: 0.4 });
      cam.position.copy(V3(lerp(0.1, -0.2, eio(lt / d)), 1.45, lerp(4.0, 2.4, eio(lt / d)))); cam.lookAt(0, 1.1, -3);
      render(field, V3(0, 1.1, -3), { bloom: 0.6, warm: 0.18, vignette: 0.4 }); blit();
      if (lt > yrs) K.dateStamp('SEVEN YEARS', 'THE SAME STREET', clamp((lt - yrs) / 1.2), 80, 300);
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + yrs, 'tock', { gain: 0.4 }); }

  // 6 · back at the blue door: she takes his hand first
  { const st = cut(5), hand = Wd('hand', 5) - st;
    add({ id: 'S06', at: st, note: 'rain eases, she reaches first', draw(lt, d, t, blit) {
      street.update(t, { rain: lerp(1, 0.15, eio(clamp(lt / d))), light: 1.2 });
      george.group.position.set(-0.6, 0, -2.5); gina.group.position.set(lerp(1.5, 0.75, eo(seg(lt, hand, hand + 0.6))), 0, -2.8);
      poseBoth(); street.umbrella.position.set(0.1, 0, -2.65); street.umbrella.rotation.z = -0.05;
      streetCam(eio(lt / d)); render(street, V3(0.2, 1.1, -2.6), { exposure: 1.15 }); blit();
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + hand, 'pop', { gain: 0.4 }); }

  // 7 · the letter insert over the blurred street
  { const st = cut(6), rd = Wd('arrives', 6) - st;
    add({ id: 'S07', at: st, note: 'letter insert, reveal on "arrives"', draw(lt, d, t, blit) {
      street.update(t, { rain: 0.2 }); streetCam(eio(lt / d));
      render(street, V3(0, 1.1, -2.5), { aperture: 0.012, maxblur: 0.016, exposure: 0.95 }); blit();
      letter(540, 900, 1.25, eo(seg(lt, rd, rd + 0.5)), 'the same door, seven years on');
    } });
    cue(st, 'whoosh', { gain: 0.45 }); cue(st + rd, 'slide', { dur: 0.5, gain: 0.35 }); }

  // 8 · closing: one umbrella, the rain stops
  { const st = cut(7);
    add({ id: 'S08', at: st, note: 'rain stops, warm frame, closing caption', draw(lt, d, t, blit) {
      street.update(t, { rain: 1 - eio(clamp(lt / d)), light: 1.5 });
      george.group.position.set(-0.6, 0, -2.5); gina.group.position.set(0.7, 0, -2.8); poseBoth();
      street.umbrella.position.set(0.05, 0, -2.65); street.umbrella.rotation.z = -0.04;
      cam.position.copy(V3(lerp(0.15, 0, eio(lt / d)), 1.55, lerp(3.2, 2.0, eio(lt / d)))); cam.lookAt(0, 1.15, -2.6);
      render(street, V3(0, 1.2, -2.6), { exposure: 1.2, warm: 0.16 }); blit();
      K.dateStamp('NO ORDINARY LOVE', 'SOME THINGS ARE WORTH THE RAIN', clamp(lt / 1.4), 80, 280);
    } });
    cue(st, 'slide', { dur: 2.2, gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
