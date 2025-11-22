Endless Exoplanet Drive - Prototype skeleton
===========================================

How to run:
1. Ensure Node.js + npm installed.
2. Place files in a folder, run:
   npm install
   npm run dev
3. Open the local dev server URL (e.g. http://localhost:5173)

What this prototype includes:
- Three.js rendering
- Procedural streaming terrain (chunks)
- Placeholder car & bike controllers
- Particle system for dust/snow
- UI for planet/vehicle/camera selection
- Clear hooks for swapping glTF models, PBR textures, and a physics engine (cannon-es)

Where to extend (recommended next tasks):
1. Replace placeholder meshes with glTF PBR models. Use glTF with metallic-roughness maps.
   - Add three/examples/jsm/loaders/GLTFLoader.js
2. Add cannon-es rigid-body simulation:
   - Create chassis and wheel colliders
   - Sync their transforms to Three.js meshes each frame
3. Implement advanced shaders:
   - Heat distortion, volumetric fog (postprocessing)
   - Use three's EffectComposer and custom passes
4. Add audio:
   - Layered engine loops, ambient sounds by planet
5. Add decals:
   - Real-time tire tracks (decal textures) for added realism
6. Asset pipeline:
   - KTX2 compressed textures, Draco-compressed glTF
7. Optimize:
   - LODs, instancing, texture atlases, fewer draw calls

If you want, I can:
- Replace placeholders with 2 sample free glTF vehicles and plug them in.
- Integrate cannon-es vehicle physics in the next message (I will provide full code).
- Implement a heat-distortion shader and volumetric fog postprocessing example.
- Create an asset spec sheet for artists (texture maps/resolutions/ naming conventions).

Tell me which of these you'd like me to implement next — I'll produce the code immediately.
