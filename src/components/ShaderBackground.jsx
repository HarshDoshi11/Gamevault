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
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    vec2 p = uv * 2.0 - 1.0;
    p.x *= u_resolution.x / u_resolution.y;

    vec3 color = vec3(0.0196, 0.0196, 0.0627); // #050510 base

    float t = u_time * 0.2;
    
    vec2 p1 = vec2(sin(t*1.1)*1.5, cos(t*0.8)*1.0);
    float b1 = 0.15 / length(p - p1);
    color += vec3(0.0, 0.83, 1.0) * b1 * 0.22; // Cyan

    vec2 p2 = vec2(cos(t*1.3 - 2.0)*1.2, sin(t*0.9 + 1.0)*1.2);
    float b2 = 0.18 / length(p - p2);
    color += vec3(0.65, 0.54, 0.98) * b2 * 0.18; // Violet

    vec2 p3 = vec2(sin(t*0.7 + 3.0)*1.8, cos(t*1.2 - 1.0)*0.8);
    float b3 = 0.2 / length(p - p3);
    color += vec3(1.0, 0.24, 0.24) * b3 * 0.15; // Red

    // Mouse interactive blob
    vec2 mp = u_mouse * 2.0 - 1.0;
    mp.x *= u_resolution.x / u_resolution.y;
    mp.y = -mp.y; // WebGL Y is up
    float bMouse = 0.1 / length(p - mp);
    color += vec3(0.5, 0.8, 1.0) * bMouse * 0.15;

    // Organic subtle noise
    float n = hash(uv * u_time) * 0.03;
    color += vec3(n);

    // 8-second Breathing pulse
    float pulse = 1.0 + sin(u_time * (6.28318 / 8.0)) * 0.04;
    color *= pulse;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function ShaderBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return; // Silent CSS fallback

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

    // Render quad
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

    let mouseX = 0.5, mouseY = 0.5;
    let ticking = false;

    const handleMouse = (e) => {
      if (!ticking) {
        requestAnimationFrame(() => {
          mouseX = e.clientX / window.innerWidth;
          mouseY = e.clientY / window.innerHeight;
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('mousemove', handleMouse, { passive: true });

    const resize = () => {
      // Half resolution for blurry performance optimization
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
      gl.uniform2f(mouseLoc, mouseX, mouseY);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      afId = requestAnimationFrame(render);
    };
    afId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(afId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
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
      style={{ willChange: 'transform', backgroundColor: '#050510' }}
    />
  );
}
