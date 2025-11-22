// engine.js - Three.js scene, camera, lights, and main loop
import * as THREE from 'three';

export class Engine {
  constructor(opts = {}) {
    this.container = opts.container || document.body;
    this.scene = new THREE.Scene();
    this.clock = new THREE.Clock();
    this.updatables = [];

    this.renderer = new THREE.WebGLRenderer({ antialias:true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.container.appendChild(this.renderer.domElement);

    // camera rig
    this.camPivot = new THREE.Object3D();
    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth/window.innerHeight, 0.1, 2000);
    this.camPivot.add(this.camera);
    this.scene.add(this.camPivot);
    this.camera.position.set(0, 2.2, -6);

    // lights
    this.sun = new THREE.DirectionalLight(0xffffff, 1.0);
    this.sun.position.set(30, 70, 20);
    this.scene.add(this.sun);
    this.scene.add(new THREE.AmbientLight(0x404040, 0.7));

    // sky color default
    this.setSky(0xff6a00);

    // resize
    window.addEventListener('resize', ()=> this.onResize());
  }

  setSky(hex) { this.renderer.setClearColor(hex); this.sun.color.setHex(hex); }

  registerUpdatable(obj) {
    this.updatables.push(obj);
  }

  start() {
    this.clock.start();
    this.last = performance.now();
    this.running = true;
    requestAnimationFrame((t)=>this.tick(t));
  }

  tick(t) {
    const dt = Math.min(0.05, (t - this.last)/1000); this.last = t;
    for (const u of this.updatables) {
      if (u.update) u.update(dt);
    }
    this.renderer.render(this.scene, this.camera);
    if (this.running) requestAnimationFrame((t)=>this.tick(t));
  }

  onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w/h; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w,h);
  }
}
