// terrain.js - procedural streaming terrain chunks (Three.js)
import * as THREE from 'three';
import SimplexNoise from 'simplex-noise';

export class Terrain {
  constructor(scene) {
    this.scene = scene;
    this.chunkSize = 80;
    this.visibleAhead = 6;
    this.simplex = new SimplexNoise();
    this.chunkMap = new Map();
    this.group = new THREE.Group();
    this.scene.add(this.group);

    // material templates (placeholder)
    this.material = new THREE.MeshStandardMaterial({ color: 0x7f7f7f, roughness: 1.0, metalness: 0.0 });

    this.playerX = 0;
  }

  noiseHeight(x, z) {
    // layered noise
    let h = 0;
    h += this.simplex.noise2D(x*0.002, z*0.002) * 6.0;
    h += this.simplex.noise2D(x*0.01, z*0.01) * 2.0;
    h += this.simplex.noise2D(x*0.05, z*0.05) * 0.5;
    return h;
  }

  makeChunk(ix) {
    if (this.chunkMap.has(ix)) return this.chunkMap.get(ix);
    const geom = new THREE.PlaneGeometry(this.chunkSize, this.chunkSize, 64, 64);
    geom.rotateX(-Math.PI/2);
    const baseX = ix * this.chunkSize;
    const pos = geom.attributes.position;
    for (let i=0; i<pos.count; i++) {
      const vx = pos.getX(i) + baseX;
      const vz = pos.getZ(i);
      pos.setY(i, this.noiseHeight(vx, vz));
    }
    pos.needsUpdate = true;
    geom.computeVertexNormals();
    const mesh = new THREE.Mesh(geom, this.material.clone());
    mesh.position.x = baseX;
    mesh.receiveShadow = true;
    mesh.userData.ix = ix;
    this.chunkMap.set(ix, mesh);
    return mesh;
  }

  update(dt) {
    // compute center chunk from playerX (provided externally by vehicle controller)
    // If engine/vehicle not integrated, we default to 0.
    const centerChunk = Math.floor(this.playerX / this.chunkSize);
    // ensure chunks from center-2 to center+visibleAhead exist
    const need = new Set();
    for (let i = centerChunk - 2; i <= centerChunk + this.visibleAhead; i++) {
      need.add(i);
      if (!this.group.children.find(c => c.userData.ix === i)) {
        const ch = this.makeChunk(i);
        this.group.add(ch);
      }
    }
    // remove old
    this.group.children.slice().forEach(ch => {
      if (!need.has(ch.userData.ix)) {
        this.group.remove(ch);
      }
    });
  }

  // utility: query height at world position (approx)
  getHeightAt(x, z) {
    return this.noiseHeight(x,z);
  }
}
