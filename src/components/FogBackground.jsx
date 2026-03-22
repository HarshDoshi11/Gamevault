import React, { useEffect, useRef } from 'react';

const VS = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const FS = `
  precision mediump float;
  uniform float u_time;
  uniform vec2 u_resolution;

  float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
  }

  float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);

      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));

      vec2 u = f * f * (3.0 - 2.0 * f);

      return mix(a, b, u.x) +
              (c - a)* u.y * (1.0 - u.x) +
              (d - b) * u.x * u.y;
  }

  #define OCTAVES 5
  float fbm(vec2 st) {
      float value = 0.0;
      float amplitude = 0.5;
      for (int i = 0; i < OCTAVES; i++) {
          value += amplitude * noise(st);
          st *= 2.0;
          amplitude *= 0.5;
      }
      return value;
  }

  void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      vec2 st = uv;
      st.x *= u_resolution.x / u_resolution.y;
      
      // Scale down noise so it's broad and rolling
      st *= 1.5;

      // Domain warping
      vec2 q = vec2(0.0);
      q.x = fbm(st + 0.00 * u_time);
      q.y = fbm(st + vec2(1.0));

      vec2 r = vec2(0.0);
      r.x = fbm(st + 1.0 * q + vec2(1.7, 9.2) + 0.15 * u_time);
      r.y = fbm(st + 1.0 * q + vec2(8.3, 2.8) + 0.126 * u_time);

      float f = fbm(st + r);

      // Deep atmospheric palette
      vec3 colorBase = vec3(0.015, 0.015, 0.047); // #04040cish
      vec3 colorFog1 = vec3(0.039, 0.102, 0.102); // #0a1a1a
      vec3 colorFog2 = vec3(0.066, 0.133, 0.133); // #112222

      // Mix based on fbm values
      vec3 color = mix(colorBase, colorFog1, clamp((f * f) * 4.0, 0.0, 1.0));
      color = mix(color, colorFog2, clamp(length(q), 0.0, 1.0));
      color = mix(color, vec3(0.01, 0.01, 0.02), clamp(length(r.x), 0.0, 1.0));

      // Density is highest at bottom (uv.y closest to 0 in WebGL)
      float density = pow(1.0 - uv.y, 1.5) * 1.5 + 0.2;
      color *= density;

      // Subtle Vignette
      float vignette = length(uv - 0.5) * 1.2;
      color *= 1.0 - clamp(vignette, 0.0, 1.0);

      // Darker wisps
      color -= fbm(st * 3.0 - u_time * 0.3) * 0.15;
      
      color = clamp(color, 0.0, 1.0);

      gl_FragColor = vec4(color, 1.0);
  }
`;

export function FogBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return;

    const compileShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('Shader compile error:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VS);
    const fs = compileShader(gl.FRAGMENT_SHADER, FS);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    const timeLoc = gl.getUniformLocation(program, 'u_time');
    const resLoc = gl.getUniformLocation(program, 'u_resolution');

    const resize = () => {
      // 0.5 pixel ratio for blurry aesthetic and huge perf gains
      const pixelRatio = 0.5;
      canvas.width = window.innerWidth * pixelRatio;
      canvas.height = window.innerHeight * pixelRatio;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resLoc, canvas.width, canvas.height);
    };
    window.addEventListener('resize', resize);
    resize();

    let afId;
    const startTime = performance.now();

    const render = (time) => {
      const uTime = (time - startTime) * 0.001;
      gl.uniform1f(timeLoc, uTime);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      afId = requestAnimationFrame(render);
    };
    afId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(afId);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed inset-0 w-[100vw] h-[100vh] z-0 pointer-events-none"
      style={{ willChange: 'transform', backgroundColor: '#04040c' }}
    />
  );
}
