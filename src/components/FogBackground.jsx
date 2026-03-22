import { useEffect, useRef } from 'react';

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
  uniform vec2 u_mouse;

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
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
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

    vec2 mu = u_mouse;
    float md = length(uv - mu);
    vec2 heat = (mu - uv) * (0.038 / (0.12 + md));
    st += heat * (0.85 + 0.15 * sin(u_time * 1.4));

    st *= 1.35;
    st += vec2(sin(u_time * 0.07), cos(u_time * 0.05)) * 0.08;

    vec2 q = vec2(fbm(st), fbm(st + vec2(5.2)));
    vec2 r = vec2(
      fbm(st + 1.0 * q + vec2(1.7, 9.2) + u_time * 0.11),
      fbm(st + 1.0 * q + vec2(8.3, 2.8) + u_time * 0.09)
    );
    float f = fbm(st + r);

    vec3 deepViolet = vec3(0.22, 0.08, 0.42);
    vec3 royalViolet = vec3(0.35, 0.12, 0.58);
    vec3 darkSlate = vec3(0.07, 0.10, 0.18);
    vec3 obsidian = vec3(0.04, 0.05, 0.09);

    vec3 col = mix(obsidian, darkSlate, clamp(f * 2.2, 0.0, 1.0));
    col = mix(col, deepViolet, clamp((f * f) * 3.5, 0.0, 1.0));
    col = mix(col, royalViolet, clamp(length(q) * 0.55, 0.0, 1.0));
    col *= 0.92 + 0.08 * sin(u_time * 0.25 + f * 6.28);

    float vignette = 1.0 - clamp(length(uv - 0.5) * 1.15, 0.0, 0.55);
    col *= vignette;

    float plasma = fbm(st * 2.5 - u_time * 0.12) * 0.35;
    col += royalViolet * plasma * 0.2;

    col = clamp(col, 0.0, 1.0);
    gl_FragColor = vec4(col, 0.125);
  }
`;

export function FogBackground() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const compileShader = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(shader));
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
    const mouseLoc = gl.getUniformLocation(program, 'u_mouse');

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      mouseRef.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: 1.0 - (e.clientY - rect.top) / rect.height,
      };
    };
    window.addEventListener('mousemove', onMove);

    const resize = () => {
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * pr);
      canvas.height = Math.floor(window.innerHeight * pr);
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
      const m = mouseRef.current;
      gl.uniform2f(mouseLoc, m.x, m.y);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      afId = requestAnimationFrame(render);
    };
    afId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(afId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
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
      style={{ willChange: 'transform' }}
    />
  );
}
