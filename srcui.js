// ui.js - DOM buttons hook to engine/vehicle/terrain
export class UI {
  constructor({ engine, vehicle, terrain }) {
    this.engine = engine;
    this.vehicle = vehicle;
    this.terrain = terrain;
    this.root = null;
    this.binds();
  }

  binds() {
    document.addEventListener('click', e => {
      const el = e.target;
      if (!el) return;
      if (el.dataset && el.dataset.planet) {
        this.select('planet', el.dataset.planet);
      } else if (el.dataset && el.dataset.vehicle) {
        this.select('vehicle', el.dataset.vehicle);
      } else if (el.dataset && el.dataset.camera) {
        this.select('camera', el.dataset.camera);
      }
    });

    // toggle camera via C key
    window.addEventListener('keypress', e => {
      if (e.code === 'KeyC') {
        const modes = ['follow','cockpit','cinematic'];
        const idx = modes.indexOf(this.vehicle.cameraMode || 'follow');
        this.select('camera', modes[(idx+1)%modes.length]);
      }
    });
  }

  mount(parent) {
    this.root = parent.querySelector('#ui');
  }

  select(type, val) {
    if (type === 'planet') {
      // update button styles
      this.root.querySelectorAll('[data-planet]').forEach(b => b.classList.remove('sel'));
      this.root.querySelector(`[data-planet="${val}"]`).classList.add('sel');
      this.vehicle.setPlanet(val);
    } else if (type === 'vehicle') {
      this.root.querySelectorAll('[data-vehicle]').forEach(b => b.classList.remove('sel'));
      this.root.querySelector(`[data-vehicle="${val}"]`).classList.add('sel');
      this.vehicle.setType(val);
    } else if (type === 'camera') {
      this.root.querySelectorAll('[data-camera]').forEach(b => b.classList.remove('sel'));
      this.root.querySelector(`[data-camera="${val}"]`).classList.add('sel');
      this.vehicle.setCameraMode(val);
    }
  }
}
