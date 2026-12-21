import * as THREE from 'three';
import { fbm, mulberry32 } from '../../noise';
import { daylight } from '../daylight';
import { groundHeight, poolAt, pools } from '../layout';
import type { Pool } from '../layout';

/**
 * Bees from the honey tree. They come up out of the amber pool in ones and twos,
 * fly off to wherever the wood is in flower, work the flowers there, and carry
 * what they find back down into the pool. By day there are always some on the wing;
 * after sunset they stay in.
 */
export function createBees(pool: Pool, stirPool: () => void): { group: THREE.Group; update(dt: number): void } {
  const COUNT = 110;
  const rand = mulberry32(2718);
  const group = new THREE.Group();

  // A striped body, painted once.
  const cv = document.createElement('canvas');
  cv.width = 64; cv.height = 8;
  const c = cv.getContext('2d')!;
  const bands = ['#2a1708', '#2a1708', '#e9b85a', '#c98a2a', '#2a1505', '#e8a22e', '#2a1505', '#e0962a', '#2a1505', '#3a2008'];
  bands.forEach((b, i) => { c.fillStyle = b; c.fillRect((i * 64) / bands.length, 0, 64 / bands.length + 1, 8); });
  const skin = new THREE.CanvasTexture(cv);
  skin.colorSpace = THREE.SRGBColorSpace;
  // The sphere's stripes run round its poles; laid on its side, they ring the body from head to tail.
  const bodyGeo = new THREE.SphereGeometry(1, 10, 8);
  bodyGeo.rotateZ(Math.PI / 2);
  bodyGeo.scale(1, 0.55, 0.55);
  const bodyMat = new THREE.MeshBasicMaterial({ map: skin });
  bodyMat.color = daylight.ambient; // they dim with the wood
  const bodies = new THREE.InstancedMesh(bodyGeo, bodyMat, COUNT);
  const wingGeo = new THREE.CircleGeometry(1, 8);
  wingGeo.rotateX(-Math.PI / 2);
  wingGeo.scale(0.55, 1, 1);
  const wings = new THREE.InstancedMesh(wingGeo, new THREE.MeshBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false }), COUNT * 2);
  // A glint of gold on each, so that from high above the comings and goings still show as moving specks.
  const glints = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffc850, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), COUNT);
  bodies.frustumCulled = wings.frustumCulled = glints.frustumCulled = false;
  group.add(bodies, wings, glints);

  // Where the wood is in flower: the same meadows the sprays grow in, all the way out between the pools.
  const meadows: { x: number; z: number }[] = [];
  for (let tries = 0; meadows.length < 26 && tries < 4000; tries++) {
    const a = rand() * 6.283, d = 8 + Math.sqrt(rand()) * 78;
    const x = pool.x + Math.cos(a) * d * (rand() < 0.5 ? 0.45 : 1), z = pool.z + Math.sin(a) * d * (rand() < 0.5 ? 0.45 : 1);
    if (Math.hypot(x, z) > 92 || poolAt(x, z, 3)) continue;
    if (fbm(x * 0.06 + 200, z * 0.06 + 200, 2) <= 0.47 && fbm(x * 0.05 + 400, z * 0.05 + 400, 2) <= 0.5) continue;
    if (meadows.some((m) => Math.hypot(m.x - x, m.z - z) < 6)) continue;
    meadows.push({ x, z });
  }
  // The rim of every other open pool counts too, so that some are always seen going from world to world.
  for (const p of pools) if (p.open && p !== pool) meadows.push({ x: p.x + p.radius + 2.2, z: p.z });

  type Bee = { stage: 0 | 1 | 2 | 3; t: number; len: number; from: THREE.Vector3; to: THREE.Vector3; pos: THREE.Vector3; face: THREE.Vector3; hops: number; spot: { x: number; z: number }; high: number; phase: number };
  const bees: Bee[] = Array.from({ length: COUNT }, (_, i) => ({
    stage: 0, t: 0, len: 0.4 + i * 0.13 + rand() * 0.3, from: new THREE.Vector3(), to: new THREE.Vector3(), pos: new THREE.Vector3(0, -50, 0), face: new THREE.Vector3(1, 0, 0),
    hops: 0, spot: meadows[0], high: 1, phase: rand() * 6.283,
  }));
  const SPEED = 7.5;
  const leg = (b: Bee, x: number, y: number, z: number, high: number): void => {
    b.from.copy(b.pos); b.to.set(x, y, z); b.t = 0; b.high = high;
    b.len = Math.max(0.25, b.from.distanceTo(b.to) / SPEED);
  };
  const door = (b: Bee): void => { const a = rand() * 6.283, r = rand() * pool.radius * 0.5; b.pos.set(pool.x + Math.cos(a) * r, pool.level - 0.1, pool.z + Math.sin(a) * r); };

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), tilt = new THREE.Quaternion(), scale = new THREE.Vector3(), at = new THREE.Vector3(), side = new THREE.Vector3(), prev = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0), UP = new THREE.Vector3(0, 1, 0);
  let time = 0, stirred = 0;
  const S = 0.2; // a bee is about this long, far bigger than life, as everything from the other worlds is here

  return {
    group,
    update(dt) {
      time += dt;
      stirred -= dt;
      // Bees fly by the sun. Once it has set none leave, and those still out finish the flower they are on and come home.
      const sunUp = daylight.sunDir.y > 0;
      bees.forEach((b, i) => {
        b.t += dt;
        if (!sunUp && b.stage === 2) b.hops = 0;
        prev.copy(b.pos);
        if (b.stage === 0) { // down in the pool
          if (b.t >= b.len && sunUp) {
            b.spot = meadows[Math.floor(rand() * meadows.length)] ?? { x: pool.x + 8, z: pool.z };
            door(b);
            const x = b.spot.x + (rand() - 0.5) * 2.4, z = b.spot.z + (rand() - 0.5) * 2.4;
            leg(b, x, groundHeight(x, z) + 0.5 + rand() * 0.6, z, 1.6 + rand() * 2.2);
            b.stage = 1; b.hops = 3 + Math.floor(rand() * 4);
            if (stirred <= 0) { stirPool(); stirred = 2.5; }
          }
        } else {
          const s = Math.min(1, b.t / b.len), e = s * s * (3 - 2 * s);
          b.pos.lerpVectors(b.from, b.to, e);
          b.pos.y += Math.sin(Math.PI * e) * b.high + Math.sin(time * 9 + b.phase) * 0.06;
          // a bee's line is never quite straight
          side.subVectors(b.to, b.from).cross(UP).normalize();
          b.pos.addScaledVector(side, Math.sin(e * Math.PI * 3 + b.phase) * Math.sin(Math.PI * e) * 0.5);
          if (s >= 1) {
            if (b.stage === 1 || (b.stage === 2 && b.hops > 0)) { // on to the next flower of the patch
              b.stage = 2; b.hops--;
              const x = b.spot.x + (rand() - 0.5) * 3.2, z = b.spot.z + (rand() - 0.5) * 3.2;
              leg(b, x, groundHeight(x, z) + 0.45 + rand() * 0.6, z, 0.25);
              b.len += 0.5 + rand() * 0.9; // and a moment on it
            } else if (b.stage === 2) { // home, loaded
              b.stage = 3;
              const a = rand() * 6.283, r = rand() * pool.radius * 0.5;
              leg(b, pool.x + Math.cos(a) * r, pool.level - 0.15, pool.z + Math.sin(a) * r, 1.8 + rand() * 2);
            } else { b.stage = 0; b.t = 0; b.len = 1 + rand() * 5; b.pos.y = -50; if (stirred <= 0) { stirPool(); stirred = 2.5; } }
          }
        }
        at.subVectors(b.pos, prev);
        if (b.stage !== 0 && at.lengthSq() > 1e-6) b.face.lerp(at.normalize(), Math.min(1, dt * 10)).normalize();
        q.setFromUnitVectors(X, b.face);
        scale.setScalar(b.stage === 0 ? 0 : S);
        m4.compose(b.pos, q, scale);
        bodies.setMatrixAt(i, m4);
        glints.setMatrixAt(i, m4);
        // Two wings, beating too fast to see: a pale blur that flickers each side of her back.
        for (const k of [0, 1]) {
          const beat = Math.sin(time * 70 + b.phase + k) * 0.5;
          tilt.setFromAxisAngle(X, (k ? 1 : -1) * (0.5 + beat));
          at.set(0.1, 0.45, (k ? 1 : -1) * 0.75).multiplyScalar(S).applyQuaternion(q).add(b.pos);
          m4.compose(at, tilt.premultiply(q), scale);
          wings.setMatrixAt(i * 2 + k, m4);
        }
      });
      bodies.instanceMatrix.needsUpdate = true;
      wings.instanceMatrix.needsUpdate = true;
      glints.instanceMatrix.needsUpdate = true;
    },
  };
}
