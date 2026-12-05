/* Satin Flow — Optimized Vanilla JS with Brightness & Performance */
(function () {
  // ==========================================
  // НАСТРОЙКИ (МЕНЯЙ ЗДЕСЬ)
  // ==========================================
  const config = {
    // --- ВИЗУАЛ ---
    color1: "#080b11",     // Цвет 1 (темный фон)
    color2: "#1f2833",     // Цвет 2 (средний)
    color3: "#2feeff",     // Цвет 3 (акцентный)
    speed: 200,            // Скорость (100 = 1.0x)
    scale: 30,             // Масштаб (100 = 1.0x, меньше = крупнее пятна)
    noiseIntensity: 20,    // Детализация (100 = 1.0x)
    interactive: true,     // Реакция на мышку
    brightness: 0.7,       // Яркость (1.0 = стандарт, 0.5 = темнее, 1.5 = светлее)
    blur: 0,               // Размытие поверх фона (в пикселях, 0 = выкл)
    
    // --- ПРОИЗВОДИТЕЛЬНОСТЬ ---
    resolutionScale: 0.5, // 1.0 = макс качество, 0.5 = размытее, но в 4 раза быстрее
    fpsLimit: 25,          // Максимальный FPS (30 - плавно и легко, 60 - супер-плавно)
    pauseOnHidden: true,   // Ставить на паузу, если вкладка неактивна или не видна
  };

  const VERTEX_SRC = `
    attribute vec4 a_position;
    void main() { gl_Position = a_position; }
  `;

  const FRAGMENT_SRC = `
    precision mediump float;
    uniform vec2 iResolution;
    uniform float iTime;
    uniform vec2 iMouse;
    uniform float iMouseStrength;
    uniform vec3 uColor1;
    uniform vec3 uColor2;
    uniform vec3 uColor3;
    uniform float uSpeed;
    uniform float uScale;
    uniform float uNoiseIntensity;
    uniform float uInteractive;
    uniform float uBrightness;

    vec3 hash(vec3 p) { 
      p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); 
      return -1.0 + 2.0 * fract(sin(p) * 43758.5453123); 
    }

    float noise(vec3 p) { 
      vec3 i = floor(p); 
      vec3 f = fract(p); 
      vec3 u = f * f * (3.0 - 2.0 * f); 
      return mix(mix(mix(dot(hash(i + vec3(0.0,0.0,0.0)), f - vec3(0.0,0.0,0.0)), dot(hash(i + vec3(1.0,0.0,0.0)), f - vec3(1.0,0.0,0.0)), u.x), mix(dot(hash(i + vec3(0.0,1.0,0.0)), f - vec3(0.0,1.0,0.0)), dot(hash(i + vec3(1.0,1.0,0.0)), f - vec3(1.0,1.0,0.0)), u.x), u.y), mix(mix(dot(hash(i + vec3(0.0,0.0,1.0)), f - vec3(0.0,0.0,1.0)), dot(hash(i + vec3(1.0,0.0,1.0)), f - vec3(1.0,0.0,1.0)), u.x), mix(dot(hash(i + vec3(0.0,1.0,1.0)), f - vec3(0.0,1.0,1.0)), dot(hash(i + vec3(1.0,1.0,1.0)), f - vec3(1.0,1.0,1.0)), u.x), u.y), u.z); 
    }

    float fbm(vec3 p) { 
      float v = 0.0; 
      float a = 0.5; 
      vec3 shift = vec3(100.0); 
      for (int i = 0; i < 3; ++i) { 
        v += a * noise(p); 
        p = p * 2.0 + shift; 
        a *= 0.5; 
      } 
      return v; 
    }

    void mainImage(out vec4 fragColor, in vec2 fragCoord) { 
      vec2 p = (2.0 * fragCoord.xy - iResolution.xy) / min(iResolution.x, iResolution.y);
      vec2 mouseUV = (2.0 * iMouse - iResolution.xy) / min(iResolution.x, iResolution.y);
      float mouseDist = length(p - mouseUV);
      float interact = exp(-mouseDist * mouseDist * 3.5) * iMouseStrength * uInteractive;

      p += (p - mouseUV) / (mouseDist + 0.001) * interact * 0.18;
      float t = iTime * uSpeed * 0.05;
      float scale = uScale * 2.2;
      vec3 p3 = vec3(p * scale, t);

      float n1 = fbm(p3);
      float n2 = fbm(p3 + vec3(n1 * 1.5, n1 * 1.2, 0.5));
      float n3 = fbm(p3 + vec3(n2 * 2.0, n2 * 1.0, 0.8));

      float pattern = 0.5 + 0.5 * sin(p.y * scale + n3 * 6.28);
      float shadow = clamp(n3 * 1.1, -0.5, 0.5);
      float highlight = pow(max(0.0, 1.0 - abs(n2)), 3.5) * 0.42;

      vec3 baseCol = mix(uColor1, uColor2, clamp(pattern + shadow, 0.0, 1.0));
      baseCol = mix(baseCol, uColor3, clamp(n1 * 1.4 + 0.5, 0.0, 1.0));
      vec3 col = baseCol + vec3(highlight) + vec3(interact * 0.08);

      float rnd = fract(sin(dot(fragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      col -= (rnd - 0.5) * 0.04 * uNoiseIntensity;

      col *= uBrightness; // Применяем яркость
      col = clamp(col, 0.0, 1.0);
      fragColor = vec4(col, 1.0);
    }

    void main() { 
      mainImage(gl_FragColor, gl_FragCoord.xy); 
    }
  `;

  function parseColor(input) {
    if (!input) return [0, 0, 0];
    let str = input.trim();
    if (str[0] === "#") {
      let hex = str.slice(1);
      if (hex.length === 3 || hex.length === 4) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
      if (hex.length >= 6) {
        return [
          parseInt(hex.slice(0, 2), 16) / 255,
          parseInt(hex.slice(2, 4), 16) / 255,
          parseInt(hex.slice(4, 6), 16) / 255
        ];
      }
      return [0, 0, 0];
    }
    const m = str.match(/[\d.]+/g);
    if (m && m.length >= 3) {
      return [
        Math.min(255, parseFloat(m[0])) / 255,
        Math.min(255, parseFloat(m[1])) / 255,
        Math.min(255, parseFloat(m[2])) / 255
      ];
    }
    return [0, 0, 0];
  }

  function compileShader(gl, type, src) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("Shader compile error:", gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  window.addEventListener("DOMContentLoaded", () => {
    const container = document.querySelector(".canvas-area");
    if (!container) return;

    container.style.position = "relative";

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:absolute; inset:0; width:100%; height:100%; display:block; z-index:0;";
    container.appendChild(canvas);

    if (config.blur > 0) {
      const blurDiv = document.createElement("div");
      blurDiv.style.cssText = `position:absolute; inset:0; z-index:1; pointer-events:none; backdrop-filter: blur(${config.blur}px); -webkit-backdrop-filter: blur(${config.blur}px);`;
      container.appendChild(blurDiv);
    }

    const wrapper = container.querySelector(".browser-wrapper");
    if (wrapper) {
      wrapper.style.position = "relative";
      wrapper.style.zIndex = "2";
    }

    const gl = canvas.getContext("webgl");
    if (!gl) {
      console.error("WebGL не поддерживается");
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    
    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      resolution: gl.getUniformLocation(program, "iResolution"),
      time: gl.getUniformLocation(program, "iTime"),
      mouse: gl.getUniformLocation(program, "iMouse"),
      mouseStrength: gl.getUniformLocation(program, "iMouseStrength"),
      color1: gl.getUniformLocation(program, "uColor1"),
      color2: gl.getUniformLocation(program, "uColor2"),
      color3: gl.getUniformLocation(program, "uColor3"),
      speed: gl.getUniformLocation(program, "uSpeed"),
      scale: gl.getUniformLocation(program, "uScale"),
      noise: gl.getUniformLocation(program, "uNoiseIntensity"),
      interactive: gl.getUniformLocation(program, "uInteractive"),
      brightness: gl.getUniformLocation(program, "uBrightness"),
    };

    const colors = [parseColor(config.color1), parseColor(config.color2), parseColor(config.color3)];
    const speedVal = config.speed / 100;
    const scaleVal = config.scale / 100;
    const noiseVal = config.noiseIntensity / 100;

    const mouseRef = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const strengthRef = { value: 0, target: 0 };
    
    let startTime = performance.now();
    let lastFrameTime = performance.now();
    let isRunning = true;
    let rafId = null;

    function render(now) {
      if (!isRunning) return;
      rafId = requestAnimationFrame(render);

      // ОПТИМИЗАЦИЯ: Ограничение FPS
      const elapsed = now - lastFrameTime;
      const interval = 1000 / config.fpsLimit;
      if (elapsed < interval) return;
      lastFrameTime = now - (elapsed % interval);

      // ОПТИМИЗАЦИЯ: Уменьшение разрешения (Resolution Scale)
      const dpr = (window.devicePixelRatio || 1) * config.resolutionScale;
      const cw = container.clientWidth || 300;
      const ch = container.clientHeight || 300;
      const bw = Math.max(1, Math.round(cw * dpr));
      const bh = Math.max(1, Math.round(ch * dpr));

      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
        gl.viewport(0, 0, bw, bh);
      }

      const t = (now - startTime) / 1000;

      mouseRef.x += (mouseRef.targetX - mouseRef.x) * 0.08;
      mouseRef.y += (mouseRef.targetY - mouseRef.y) * 0.08;
      strengthRef.value += (strengthRef.target - strengthRef.value) * 0.08;

      gl.uniform2f(u.resolution, bw, bh);
      gl.uniform1f(u.time, t);
      gl.uniform2f(u.mouse, mouseRef.x * dpr, mouseRef.y * dpr);
      gl.uniform1f(u.mouseStrength, strengthRef.value);

      gl.uniform3f(u.color1, colors[0][0], colors[0][1], colors[0][2]);
      gl.uniform3f(u.color2, colors[1][0], colors[1][1], colors[1][2]);
      gl.uniform3f(u.color3, colors[2][0], colors[2][1], colors[2][2]);

      gl.uniform1f(u.speed, speedVal);
      gl.uniform1f(u.scale, scaleVal);
      gl.uniform1f(u.noise, noiseVal);
      gl.uniform1f(u.interactive, config.interactive ? 1.0 : 0.0);
      gl.uniform1f(u.brightness, config.brightness);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    canvas.addEventListener("pointermove", (e) => {
      if (!config.interactive) return;
      const rect = canvas.getBoundingClientRect();
      mouseRef.targetX = e.clientX - rect.left;
      mouseRef.targetY = rect.height - (e.clientY - rect.top);
    });
    
    canvas.addEventListener("pointerenter", () => {
      if (config.interactive) strengthRef.target = 1.0;
    });
    
    canvas.addEventListener("pointerleave", () => {
      strengthRef.target = 0.0;
    });

    // ОПТИМИЗАЦИЯ: Пауза при скрытии вкладки
    if (config.pauseOnHidden) {
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
          isRunning = false;
          cancelAnimationFrame(rafId);
        } else {
          if (!isRunning) {
            isRunning = true;
            lastFrameTime = performance.now();
            render(performance.now());
          }
        }
      });
    }

    // Запуск
    rafId = requestAnimationFrame(render);
  });
})();