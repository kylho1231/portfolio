/* The same point grid bends into six surfaces. Positions, lighting and
   transitions stay on the GPU, so dragging only changes two angles. */
(() => {
  "use strict";
  const canvas = document.getElementById("particles");
  const stage = canvas.parentElement;
  const rotate = stage.querySelector(".rotate-shape");
  const tools = document.querySelector(".scene-tools");
  const toggle = tools.querySelector(".motion-switch");
  const shapeLabel = tools.querySelector(".shape-name");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false });
  if (!gl) {
    stage.classList.add("is-static");
    return;
  }

  const vertex = `
    precision highp float;
    attribute vec4 seed;
    uniform vec2 scale, angle;
    uniform int shape, previous;
    uniform float morph;
    uniform float time, pixel, light;
    varying vec4 tint;
    const float TAU = 6.2831853;

    mat2 rotate(float a) {
      float c = cos(a), s = sin(a);
      return mat2(c,s,-s,c);
    }

    // Contour lines sweep across the sphere in folds.
    vec3 sphere(float u, float v) {
      float a = u*TAU;
      float b = (v-.5)*3.14159;
      float wave = sin(3.*a + sin(4.*b + time*.28) + time*.34);
      float lat = b + .45*wave*cos(b);
      float r = 1. + .095*cos(5.*lat + 3.*a - time*.4)*cos(b)
                   + .046*sin(8.*lat - 2.*a + time*.35)*cos(b);
      a += .78*sin(b*2.6 + time*.23);
      vec3 p = r*vec3(cos(a)*cos(lat), sin(lat), sin(a)*cos(lat));
      p.yz *= rotate(-.55);
      p.xy *= rotate(-.70);
      p.xz *= rotate(time*.135);
      return p;
    }

    // Each third of the centerline follows one edge and a 120-degree arc.
    vec3 triangle(float u, float v) {
      float edge = 3.*u;
      float f = fract(edge);
      float bend = max(0., (f-.74)/.26)*TAU/3.;
      vec2 normal = vec2(sin(bend), -cos(bend));
      vec2 center = vec2(mix(-.75,.75,min(1.,f/.74)), -.433013);
      vec2 tube = rotate(TAU*u*3. + time*.42) * vec2(.205*cos(TAU*v), .15*sin(TAU*v));
      vec2 xy = rotate(floor(edge)*TAU/3.) * (center + (.25 + tube.x)*normal);
      vec3 p = vec3(xy.x, xy.y-.18, tube.y + .12*sin(3.*TAU*u + time*.5));
      p.xy *= rotate(.12*sin(time*.28));
      p.xz *= rotate(.36*cos(time*.36));
      p.yz *= rotate(-.22);
      return p;
    }

    vec3 knot(float u, float v) {
      float a = u*TAU + v*TAU/30., b = v*TAU;
      float r = .685 + .305*cos(3.*a) + .19*cos(b);
      vec3 p = vec3(r*cos(2.*a), r*sin(2.*a), .38*sin(3.*a) + .215*sin(b));
      p.xy *= rotate(.32 + time*.08);
      p.xz *= rotate(.42*sin(time*.23));
      return p;
    }

    vec3 bloom(float u, float v) {
      float a = u*TAU, b = v*TAU;
      float petal = 5.*a + .48*sin(b + time*.52);
      float r = .69 + .28*cos(petal) + .235*cos(b);
      vec3 p = vec3(r*cos(a), r*sin(a), .25*sin(b) + .19*sin(petal));
      p.xy *= rotate(-time*.12);
      p.xz *= rotate(.36*sin(time*.25));
      return p;
    }

    vec3 hourglass(float u, float v) {
      float h = 2.*v - 1.;
      float a = u*TAU + 1.6*h + time*.28;
      float r = sqrt(.072 + .64*h*h) * (1. + .09*cos(8.*a - 6.*h - time*1.3));
      vec3 p = vec3(r*cos(a), .93*h, r*sin(a));
      p.yz *= rotate(.28 + .08*sin(time*.37));
      p.xy *= rotate(.34*cos(time*.24));
      return p;
    }

    vec3 disc(float u, float v) {
      float a = u*TAU + v*2.2 + time*.16;
      float b = v*TAU;
      float r = .8 + .36*cos(b);
      vec3 p = vec3(r*cos(a), r*sin(a), .34*sin(b) + .21*sin(3.*a + b + time*.6));
      p.yz *= rotate(-.93);
      p.xy *= rotate(-.55);
      p.xz *= rotate(.45*sin(time*.25));
      return p;
    }

    vec3 surface(int id, float u, float v) {
      if (id == 0) return sphere(u,v);
      if (id == 1) return triangle(u,v);
      if (id == 2) return knot(u,v);
      if (id == 3) return bloom(u,v);
      if (id == 4) return disc(u,v);
      return hourglass(u,v);
    }

    void main() {
      float u = seed.x, v = seed.y, noise = seed.z;
      float dust = step(.5,seed.w);
      vec3 p;
      if (dust > .5) {
        float a = u*TAU, b = acos(v*2.-1.);
        p = vec3(cos(a)*sin(b),cos(b),sin(a)*sin(b)) * (1. + noise*noise*1.12);
        p.xz *= rotate(-time*.035);
      } else {
        p = surface(shape,u,v);
        if (shape != previous) {
          float t = smoothstep(0.,1.,morph);
          float spread = 4.*t*(1.-t);
          p = mix(surface(previous,u,v),p,t) * (1. + .14*spread);
          p += .105*spread*vec3(sin(noise*82.),cos(noise*100.),sin(noise*48.));
        }
      }
      p.xz *= rotate(angle.x);
      p.yz *= rotate(angle.y + .1*sin(.24*time));
      float depth = smoothstep(-1.1,1.1,p.z);
      float shine = .5 + .5*cos(12.*v + 2.*u*TAU + time*.42);
      float bright = .44 + .56*shine;
      float strength = (.19 + .88*depth)*bright*(.55+.8*noise);
      vec3 blue = mix(vec3(.04,.24,.99), vec3(.13,.55,1.), shine);
      blue = mix(blue,vec3(.56,.89,1.),pow(shine,4.)*.85);
      float size = (1.32 + 1.1*noise)*(.7+.48*depth);
      if (dust > .5) {
        float glint = .5 + .5*sin(180.*v+time*1.1);
        size = .95 + 2.4*pow(glint,6.);
        strength = (.05 + .62*pow(glint,3.))*(.42+.58*depth);
        blue = mix(vec3(.09,.33,1.),vec3(.79,.95,1.),pow(glint,8.));
      }
      tint = vec4(mix(blue,vec3(.025,.18,.78),light),strength);
      gl_Position = vec4(p.xy*scale/(1.-.12*p.z),0.,1.);
      gl_PointSize = max(1., size*pixel*2.8);
    }
  `;
  const fragment = `
    precision mediump float;
    varying vec4 tint;
    void main() {
      float d = length(gl_PointCoord-.5);
      float core = 1. - smoothstep(.05,.18,d);
      float halo = .12*(1. - smoothstep(.0,.5,d));
      float opacity = min(1.,(core + halo)*tint.a);
      gl_FragColor = vec4(tint.rgb*opacity, opacity);
    }
  `;

  function shader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    return shader;
  }

  const small = matchMedia("(max-width: 700px)").matches;
  const columns = small ? 240 : 360;
  const rows = small ? 100 : 160;
  const count = columns * rows + (small ? 1200 : 3000);
  const points = new Float32Array(count * 4);
  // Reproducible dust and point sizes, including after GPU context restoration.
  let state = 37;
  const random = () => (state = state * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    const dust = i >= columns * rows;
    points[4*i] = dust ? random() : (i % columns) / columns;
    points[4*i+1] = dust ? random() : (Math.floor(i/columns) + .5) / rows;
    points[4*i+2] = random();
    points[4*i+3] = Number(dust);
  }

  const uniform = {};
  let ready = false;
  function init() {
    const program = gl.createProgram();
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, "seed");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, 0, 0);
    for (const name of ["time","scale","pixel","shape","previous","morph","angle","light"]) {
      uniform[name] = gl.getUniformLocation(program, name);
    }
    gl.enable(gl.BLEND);
    ready = true;
    resize();
    stage.classList.remove("is-static");
    rotate.hidden = tools.hidden = false;
    syncPlayback();
  }

  function resize() {
    if (!ready) return;
    const ratio = Math.min(devicePixelRatio, 2, 1440 / Math.max(canvas.clientWidth, canvas.clientHeight));
    const width = canvas.width = Math.round(canvas.clientWidth * ratio);
    const height = canvas.height = Math.round(canvas.clientHeight * ratio);
    const radius = Math.min(width, height) * .298;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(uniform.scale, radius*2/width, radius*2/height);
    gl.uniform1f(uniform.pixel, Math.max(ratio*.62, radius / (small ? 156 : 238)));
    requestFrame();
  }

  // Keep this order in sync with surface() in the vertex shader.
  const names = ["Sphere", "Triangle", "Knot", "Bloom", "Torus", "Hourglass"];
  const shapeSeconds = 10;
  const morphSeconds = 1.5;
  let frame = 0, last = null, time = 0;
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0;
  let dragging, moved = false;
  let paused = reduced.matches, visible = true;
  function requestFrame() {
    if (ready && visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!visible || document.hidden || !ready) return;
    const dt = last === null ? 0 : Math.max(0, (now - last) / 1000);
    last = now;
    if (!paused && !dragging) time += dt;
    const follow = paused || dragging ? 1 : 1 - Math.exp(-dt * 10);
    yaw += (targetYaw - yaw) * follow;
    pitch += (targetPitch - pitch) * follow;
    // Only visible playback counts. A pause also freezes a morph in progress.
    const step = Math.floor(time / shapeSeconds);
    const shape = step % names.length;
    const morph = step ? Math.min(1, (time % shapeSeconds) / morphSeconds) : 1;
    const previous = morph < 1 ? (shape + names.length - 1) % names.length : shape;
    if (shapeLabel.textContent !== names[shape]) shapeLabel.textContent = names[shape];
    const light = document.documentElement.dataset.theme === "light";
    gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uniform.light, Number(light));
    gl.uniform1f(uniform.time, time);
    gl.uniform2f(uniform.angle, yaw, pitch);
    gl.uniform1i(uniform.shape, shape);
    gl.uniform1i(uniform.previous, previous);
    gl.uniform1f(uniform.morph, morph);
    gl.drawArrays(gl.POINTS, 0, count);
    if (!paused && !dragging) requestFrame();
  }
  function resetClock() {
    last = null;
    requestFrame();
  }
  function syncPlayback() {
    toggle.classList.toggle("is-paused", paused);
    toggle.title = paused ? "Play animation" : "Pause animation";
    toggle.setAttribute("aria-label", toggle.title);
    resetClock();
  }

  toggle.addEventListener("click", () => {
    paused = !paused;
    syncPlayback();
  });
  reduced.addEventListener("change", () => {
    paused = reduced.matches;
    syncPlayback();
  });
  // A tap or key press turns the sculpture without requiring a drag gesture.
  rotate.addEventListener("keydown", event => {
    const step = Math.PI / 8;
    switch (event.key) {
      case "ArrowLeft": targetYaw += step; break;
      case "ArrowRight": targetYaw -= step; break;
      case "ArrowUp": targetPitch += step; break;
      case "ArrowDown": targetPitch -= step; break;
      default: return;
    }
    event.preventDefault();
    requestFrame();
  });
  rotate.addEventListener("click", event => {
    if (event.detail && moved) return;
    targetYaw -= Math.PI / 4;
    requestFrame();
  });
  rotate.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    rotate.setPointerCapture(event.pointerId);
    moved = false;
    dragging = { x: event.clientX, y: event.clientY, yaw, pitch, id: event.pointerId };
  });
  rotate.addEventListener("pointermove", event => {
    if (dragging?.id !== event.pointerId) return;
    const dx = event.clientX - dragging.x;
    const dy = event.clientY - dragging.y;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    targetYaw = dragging.yaw - dx * .009;
    targetPitch = dragging.pitch - dy * .009;
    requestFrame();
  });
  rotate.addEventListener("lostpointercapture", () => {
    dragging = null;
    resetClock();
  });
  document.addEventListener("visibilitychange", resetClock);
  window.addEventListener("themechange", requestFrame);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    resetClock();
  }).observe(stage);
  canvas.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    ready = false;
    stage.classList.add("is-static");
    rotate.hidden = tools.hidden = true;
  });
  function start() {
    try {
      init();
    } catch (error) {
      // Keep the static render when the device cannot compile the shaders.
      stage.classList.add("is-static");
      console.warn("Particle animation unavailable", error);
    }
  }
  canvas.addEventListener("webglcontextrestored", start);
  start();
})();
