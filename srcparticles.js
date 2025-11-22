// particles.js - small particle manager for dust/snow/sparks
import * as THREE from 'three';

export class Particles {
  constructor(scene) {
    this.scene = scene;
    this.pCount = 256;
    this.geometry = new THREE.BufferGeometry();
    this.positions = new Float32Array(this.pCount*3);
    for (let i=0;i<this.pCount;i++){ this.positions[i*3]=10000; this.positions[i*3+1]=10000; this.positions[i*3+2]=10000; }
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions,3));
    this.material = new THREE.PointsMaterial({ size:0.12, transparent:true, opacity:0.8 });
    this.points = new THREE.Points(this.geometry, this.material);
    scene.add(this.points);
  }

  spawn(pos, color = 0xCCCCCC, intensity = 1.0) {
    const arr = this.geometry.attributes.position.array;
    for (let i=0;i<32;i++) {
      const idx = Math.floor(Math.random()*this.pCount) * 3;
      arr[idx] = pos.x + (Math.random()-0.5)*2.0*intensity;
      arr[idx+1] = pos.y + Math.random()*1.2;
      arr[idx+2] = pos.z + (Math.random()-0.5)*2.0*intensity;
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.material.color.setHex(color);
    this.material.opacity = 0.5;
  }

  update(dt) {
    // slowly fade opacity
    if (this.material.opacity > 0.02) this.material.opacity *= 0.985;
  }
}
