import { useEffect, useRef } from 'react';
import { Renderer, Camera, Mesh, Plane, Program, Color, Vec2 } from 'ogl';
import './LightRays.css';

function originToVec2(raysOrigin) {
  switch (raysOrigin) {
    case 'top-left':
      return [0, 1];
    case 'top-right':
      return [1, 1];
    case 'center':
      return [0.5, 0.5];
    case 'top-center':
    default:
      return [0.5, 1];
  }
}

const vertex = `
attribute vec2 uv;
attribute vec3 position;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragment = `
precision highp float;
uniform float uTime;
uniform vec2 uResolution;
uniform vec3 uColor;
uniform vec2 uOrigin;
uniform float uSpeed;
uniform float uSpread;
uniform float uRayLen;
uniform vec2 uMouse;
uniform float uMouseInfl;
uniform float uNoise;
uniform float uDistortion;
uniform float uPulse;
uniform float uFadeDist;
uniform float uSaturation;
varying vec2 vUv;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  vec2 uv = vUv;
  vec2 dir = uv - uOrigin;
  float dist = length(dir);
  float ang = atan(dir.x, -dir.y + 0.0001);

  float spread = mix(6.0, 22.0, uSpread);
  float t = uTime * uSpeed * 2.0;
  float pulse = 1.0 + uPulse * sin(uTime * 1.8) * 0.06;

  float ray = sin(ang * spread + t) * 0.5 + 0.5;
  ray = pow(ray, 1.8);

  float lenScale = max(uRayLen, 0.15);
  float lenFade = 1.0 - smoothstep(0.0, 0.95, dist * uFadeDist / lenScale);

  vec2 m = uMouse - uv;
  float mouseGlow = uMouseInfl * exp(-dot(m, m) * 6.0);

  float n = uNoise > 0.001 ? (hash(uv * 180.0 + uTime * 0.5) - 0.5) * uNoise : 0.0;

  float distort = uDistortion * sin(dist * 12.0 - t * 3.0) * 0.04;
  ray += distort;

  float alpha = ray * lenFade * 0.42 * pulse + mouseGlow * 0.55;
  alpha = clamp(alpha + n, 0.0, 1.0);

  vec3 col = uColor * alpha;
  float grey = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(grey), col, uSaturation);

  gl_FragColor = vec4(col, alpha * 0.9);
}
`;

export function LightRays({
  raysOrigin = 'top-center',
  raysColor = '#ffffff',
  raysSpeed = 1,
  lightSpread = 0.8,
  rayLength = 1.5,
  followMouse = true,
  mouseInfluence = 0.1,
  noiseAmount = 0,
  distortion = 0,
  pulsating = false,
  fadeDistance = 1,
  saturation = 1,
}) {
  const containerRef = useRef(null);
  const mouseRef = useRef(new Vec2(0.5, 0.5));
  const colorRef = useRef(new Color(raysColor));

  useEffect(() => {
    colorRef.current.set(raysColor);
  }, [raysColor]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new Renderer({
      alpha: true,
      depth: false,
      antialias: true,
      dpr: Math.min(window.devicePixelRatio || 1, 2),
    });
    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    container.appendChild(gl.canvas);

    const camera = new Camera(gl, { left: -1, right: 1, bottom: -1, top: 1, near: 0.1, far: 10 });
    camera.position.z = 1;

    const geometry = new Plane(gl, { width: 2, height: 2 });
    const origin = originToVec2(raysOrigin);
    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new Vec2(1, 1) },
        uColor: { value: colorRef.current },
        uOrigin: { value: new Vec2(origin[0], origin[1]) },
        uSpeed: { value: raysSpeed },
        uSpread: { value: lightSpread },
        uRayLen: { value: rayLength },
        uMouse: { value: mouseRef.current },
        uMouseInfl: { value: followMouse ? mouseInfluence : 0 },
        uNoise: { value: noiseAmount },
        uDistortion: { value: distortion },
        uPulse: { value: pulsating ? 1 : 0 },
        uFadeDist: { value: fadeDistance },
        uSaturation: { value: saturation },
      },
      transparent: true,
      depthTest: false,
      depthWrite: false,
      cullFace: false,
    });

    const mesh = new Mesh(gl, { geometry, program });
    mesh.frustumCulled = false;

    const resize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h);
      program.uniforms.uResolution.value.set(gl.canvas.width, gl.canvas.height);
    };

    const onMove = (e) => {
      if (!followMouse) return;
      const rect = gl.canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      mouseRef.current.set((e.clientX - rect.left) / rect.width, 1 - (e.clientY - rect.top) / rect.height);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const originVec = new Vec2(origin[0], origin[1]);
    program.uniforms.uOrigin.value = originVec;

    let rafId = 0;
    const start = performance.now();
    const loop = () => {
      rafId = requestAnimationFrame(loop);
      program.uniforms.uTime.value = (performance.now() - start) * 0.001;
      program.uniforms.uColor.value = colorRef.current;
      program.uniforms.uSpeed.value = raysSpeed;
      program.uniforms.uSpread.value = lightSpread;
      program.uniforms.uRayLen.value = rayLength;
      program.uniforms.uMouseInfl.value = followMouse ? mouseInfluence : 0;
      program.uniforms.uNoise.value = noiseAmount;
      program.uniforms.uDistortion.value = distortion;
      program.uniforms.uPulse.value = pulsating ? 1 : 0;
      program.uniforms.uFadeDist.value = fadeDistance;
      program.uniforms.uSaturation.value = saturation;
      const o = originToVec2(raysOrigin);
      originVec.set(o[0], o[1]);
      program.uniforms.uOrigin.value = originVec;
      program.uniforms.uMouse.value = mouseRef.current;
      renderer.render({ scene: mesh, camera });
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      ro.disconnect();
      container.removeChild(gl.canvas);
      gl.getExtension('WEBGL_lose_context')?.loseContext?.();
    };
  }, [
    raysOrigin,
    raysSpeed,
    lightSpread,
    rayLength,
    followMouse,
    mouseInfluence,
    noiseAmount,
    distortion,
    pulsating,
    fadeDistance,
    saturation,
  ]);

  return <div className="light-rays-container" ref={containerRef} />;
}
