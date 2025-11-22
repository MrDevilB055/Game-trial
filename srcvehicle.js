// vehicle.js - placeholder car & bike controllers + hooks for physics
import * as THREE from 'three';

export class VehicleController {
  constructor(engine, terrain, particles) {
    this.engine = engine;
    this.terrain = terrain;
    this.particles = particles;

    // initial vehicle state
    this.vehicle = {
      position: new THREE.Vector3(0, 1.2, 0),
      velocity: new THREE.Vector3(0, 0, 0),
      yaw: 0,
      wheelSpin: 0,
      model: null,
      type: 'car' // or 'bike'
    };

    // create placeholder mesh
    this.meshGroup = new THREE.Group();
    this.engine.scene.add(this.meshGroup);
    this.setType('car');

    // input
    this.keys = {};
    window.addEventListener('keydown', e => this.keys[e.code] = true);
    window.addEventListener('keyup', e => this.keys[e.code] = false);

    // camera mode
    this.cameraMode = 'follow';

    // connect UI via events (ui module will call setPlanet / setCamera)
    this.planet = 'ares';
    this.planetPresets = {
      ares: { gravity:9.0, friction:0.95, sky:0xff6a00, dust:0xCC8A3D },
      niv: { gravity:9.8, friction:0.5, sky:0x99d6ff, dust:0xBFE4FF },
      verd: { gravity:9.7, friction:1.05, sky:0x9b59b6, dust:0x6BFFB0 },
      vulk: { gravity:10.5, friction:0.95, sky:0xff2200, dust:0xFF6B3A },
      luna: { gravity:3.2, friction:0.6, sky:0x10102b, dust:0xBBBBBB }
    };

    // register camera update via engine
    this.engine.registerUpdatable(this);
  }

  setType(type) {
    this.vehicle.type = type;
    // remove previous
    this.meshGroup.clear();
    if (type === 'car') {
      this.meshGroup.add(this.makeCarMesh());
    } else {
      this.meshGroup.add(this.makeBikeMesh());
    }
  }

  setPlanet(key) {
    this.planet = key;
    const p = this.planetPresets[key];
    this.engine.setSky(p.sky);
  }

  setCameraMode(mode) { this.cameraMode = mode; }

  makeCarMesh() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.8,0.45,3.6), new THREE.MeshStandardMaterial({ color:0x2233aa, metalness:0.2, roughness:0.45 }));
    body.position.y = 0.65; g.add(body);
    const wheelGeo = new THREE.CylinderGeometry(0.35,0.35,0.4,16);
    wheelGeo.rotateX(Math.PI/2);
    for (let dx of [-0.85,0.85]) for (let dz of [-1.35,1.35]) {
      const w = new THREE.Mesh(wheelGeo, new THREE.MeshStandardMaterial({ color:0x111111 }));
      w.position.set(dx, 0.35, dz); g.add(w);
    }
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.0,0.08,0.18), new THREE.MeshStandardMaterial({ color:0x111111 }));
    spoiler.position.set(0,0.95,1.65); g.add(spoiler);
    return g;
  }

  makeBikeMesh() {
    const g = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.18,0.18,2.0), new THREE.MeshStandardMaterial({ color:0xaa3322 }));
    frame.position.y = 0.9; g.add(frame);
    const wheelGeo = new THREE.TorusGeometry(0.38, 0.08, 8, 24);
    for (let z of [-0.95,0.95]) {
      const w = new THREE.Mesh(wheelGeo, new THREE.MeshStandardMaterial({ color:0x111111 }));
      w.rotation.x = Math.PI/2; w.position.set(0,0.4,z); g.add(w);
    }
    return g;
  }

  update(dt) {
    // basic input
    const accel = (this.keys['KeyW']||this.keys['ArrowUp']) ? 1 : (this.keys['KeyS']||this.keys['ArrowDown']) ? -1 : 0;
    const steer = (this.keys['KeyA']||this.keys['ArrowLeft']) ? 1 : (this.keys['KeyD']||this.keys['ArrowRight']) ? -1 : 0;
    const boosting = !!this.keys['Space'];

    const preset = this.planetPresets[this.planet] || this.planetPresets.ares;
    const maxSpeed = (this.vehicle.type === 'car') ? 45 : 60;
    const accelPower = (this.vehicle.type === 'car') ? 16 : 18;

    const forward = new THREE.Vector3(Math.sin(this.vehicle.yaw), 0, Math.cos(this.vehicle.yaw));
    if (accel > 0) this.vehicle.velocity.addScaledVector(forward, accelPower * accel * dt);
    else this.vehicle.velocity.multiplyScalar(Math.max(0, 1 - dt*0.6*preset.friction));
    if (boosting) this.vehicle.velocity.addScaledVector(forward, 20*dt), this.particles.spawn(this.vehicle.position, preset.dust, 0.9);

    if (this.vehicle.velocity.length() > maxSpeed) this.vehicle.velocity.setLength(maxSpeed);

    const speed = this.vehicle.velocity.length();
    const steerEffect = steer * (0.9 - Math.min(0.8, speed/120));
    this.vehicle.yaw += steerEffect * dt * 2.0;

    const move = this.vehicle.velocity.clone().multiplyScalar(dt);
    this.vehicle.position.add(move);

    // update mesh
    this.meshGroup.position.copy(this.vehicle.position);
    this.meshGroup.rotation.y = this.vehicle.yaw;

    // terrain-relative height (approx)
    const h = this.terrain.getHeightAt(this.vehicle.position.x, this.vehicle.position.z);
    this.vehicle.position.y = 1.2 - Math.min(0.65, h*0.02);

    // update camera (engine.camPivot + engine.camera already exist)
    this.updateCamera(dt);
    // hand terrain playerX to terrain for streaming
    this.terrain.playerX = this.vehicle.position.x;
  }

  updateCamera(dt) {
    const cam = this.engine.camera;
    const pivot = this.engine.camPivot;
    if (this.cameraMode === 'follow') {
      const back = new THREE.Vector3(Math.sin(this.vehicle.yaw), 0, Math.cos(this.vehicle.yaw)).multiplyScalar(-6);
      const target = this.vehicle.position.clone().add(new THREE.Vector3(0,1.8,0)).add(back);
      pivot.position.lerp(target, 1 - Math.pow(0.001, dt));
      cam.lookAt(this.vehicle.position.clone().add(new THREE.Vector3(0,0.8,0)));
    } else if (this.cameraMode === 'cockpit') {
      const offset = new THREE.Vector3(0,1.1,-0.6).applyAxisAngle(new THREE.Vector3(0,1,0), this.vehicle.yaw);
      const target = this.vehicle.position.clone().add(offset);
      pivot.position.lerp(target, 1 - Math.pow(0.001, dt));
      cam.lookAt(this.vehicle.position.clone().add(new THREE.Vector3(0,0.9,1.2)));
    } else {
      const orbitRadius = 12;
      const t = performance.now()*0.0001;
      const offset = new THREE.Vector3(Math.sin(t)*orbitRadius, 6, Math.cos(t)*orbitRadius);
      const target = this.vehicle.position.clone().add(offset);
      pivot.position.lerp(target, 1 - Math.pow(0.001, dt));
      cam.lookAt(this.vehicle.position.clone().add(new THREE.Vector3(0,0.9,0)));
    }
  }
}
