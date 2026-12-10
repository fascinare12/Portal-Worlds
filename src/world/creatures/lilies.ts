import * as THREE from 'three';
import type { Pool } from '../layout';

/**
 * Water lilies, on the pool that leads to the painter's garden. The pads
 * drift a little on the water, and now and then one of the flowers opens,
 * stays open a while, and closes again.
 */
export function createLilies(pool: Pool): { group: THREE.Group; update(dt: number): void } {
  const group = new THREE.Group();
  let s = 41;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const padMats = [0x4f9a5c, 0x5fae62, 0x3f8450].map((c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
  const petalMats = [0xf6d7e2, 0xf3a9c0, 0xffffff].map((c) => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide }));
  const heart = new THREE.MeshLambertMaterial({ color: 0xf2c84b });

  interface Lily {
    pad: THREE.Group;
    petals: THREE.Mesh[];
    /** How far open the flower is, and how far it is going. */
    open: number;
    want: number;
    at: number;
    far: number;
    drift: number;
  }
  const lilies: Lily[] = [];
  const count = 9;
  for (let i = 0; i < count; i++) {
    const pad = new THREE.Group();
    const size = 0.34 + rand() * 0.22;
    // A pad is a round leaf with a notch cut out of it.
    const leaf = new THREE.Mesh(new THREE.CircleGeometry(size, 18, 0.35, Math.PI * 2 - 0.7), padMats[i % padMats.length]);
    leaf.rotation.x = -Math.PI / 2;
    pad.add(leaf);
    const petals: THREE.Mesh[] = [];
    if (i % 3 !== 2) {
      const mat = petalMats[i % petalMats.length];
      for (let k = 0; k < 8; k++) {
        const petal = new THREE.Mesh(new THREE.ConeGeometry(size * 0.16, size * 0.62, 5), mat);
        // Each petal is hinged at its foot, so that the flower can open and shut.
        petal.geometry.translate(0, size * 0.31, 0);
        const hinge = new THREE.Group();
        hinge.rotation.y = (k / 8) * Math.PI * 2;
        hinge.add(petal);
        hinge.position.y = 0.03;
        pad.add(hinge);
        petals.push(petal);
      }
      const middle = new THREE.Mesh(new THREE.SphereGeometry(size * 0.12, 8, 6), heart);
      middle.position.y = 0.07;
      pad.add(middle);
    }
    group.add(pad);
    lilies.push({ pad, petals, open: 0.25, want: 0.25, at: (i / count) * Math.PI * 2 + rand(), far: pool.radius * (0.22 + rand() * 0.5), drift: 0.02 + rand() * 0.03 });
  }

  const soon = new URLSearchParams(window.location.search).get('visit') === 'now';
  let wait = soon ? 1.5 : 5;
  let time = 0;
  return {
    group,
    update(dt) {
      time += dt;
      wait -= dt;
      if (wait <= 0) {
        // One flower opens, or one that is open shuts.
        const flowers = lilies.filter((l) => l.petals.length);
        const one = flowers[Math.floor(Math.random() * flowers.length)];
        one.want = one.want > 0.6 ? 0.25 : 1;
        wait = soon ? 2 : 3 + Math.random() * 5;
      }
      for (const l of lilies) {
        l.at += l.drift * dt;
        l.pad.position.set(pool.x + Math.cos(l.at) * l.far, pool.level + 0.03 + Math.sin(time * 1.1 + l.at * 3) * 0.012, pool.z + Math.sin(l.at) * l.far);
        l.pad.rotation.y = l.at * 0.5;
        l.open += (l.want - l.open) * Math.min(1, dt * 1.2);
        for (const p of l.petals) p.rotation.x = 0.12 + l.open * 1.05;
      }
    },
  };
}
