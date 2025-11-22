// simple heat distortion - placeholder (not used directly, included as a reference)
precision mediump float;
uniform sampler2D tDiffuse;
uniform sampler2D tNoise;
uniform float time;
varying vec2 vUv;

void main() {
  vec2 n = texture2D(tNoise, vUv * 2.0 + vec2(time*0.02)).rg;
  vec2 uv = vUv + (n - 0.5) * 0.02;
  gl_FragColor = texture2D(tDiffuse, uv);
}
