/**
 * Draws a line as a chrome tube. The chrome is a photo of a chrome ball
 * (public/ai/chrome.webp, from the Blender scene behind the hero's stroke): for
 * every pixel the shader works out which way the tube faces and takes the
 * colour from the same place on the ball.
 */

/** Values per corner: x, y, direction x and y, side (-1 or 1), length so far. */
const SIZE = 6;

const VERTEX = `
attribute vec2 at; attribute vec2 dir; attribute vec2 edge;
uniform vec2 view; uniform vec2 move; uniform float radius;
varying vec2 vDir; varying vec2 vEdge; varying float vX;
void main() {
  vec2 p = at - move + vec2(-dir.y, dir.x) * edge.x * radius;
  vDir = dir; vEdge = edge; vX = p.x / view.x;
  gl_Position = vec4(p.x / view.x * 2.0 - 1.0, 1.0 - p.y / view.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
uniform sampler2D ball; uniform float radius; uniform float tip;
uniform float soft; uniform vec4 shade;
varying vec2 vDir; varying vec2 vEdge; varying float vX;
void main() {
  // How far past the start of the round cap, in radii.
  float cap = max(0.0, (vEdge.y - tip) / radius + 1.0);
  float r = length(vec2(vEdge.x, cap));
  if (r > 1.0) discard;
  if (soft > 0.5) {
    float a = 1.0 - r;
    gl_FragColor = vec4(shade.rgb, 1.0) * shade.a * a * a;
    return;
  }
  vec2 d = normalize(vDir);
  float up = sqrt(1.0 - r * r);
  // The tube leans in and out a little, so the reflections travel.
  float lean = 0.3 * sin(vEdge.y * 0.0045) + 0.22 * (vX - 0.5);
  vec2 n = vec2(-d.y, d.x) * vEdge.x + d * (cap + up * sin(lean));
  n *= 0.965 / max(1.0, length(n));
  vec3 c = texture2D(ball, vec2(0.5 + n.x * 0.5, 0.5 + n.y * 0.5)).rgb;
  // A faint edge, or the bright parts would vanish on a white page.
  c *= mix(vec3(1.0), vec3(0.62, 0.63, 0.74), smoothstep(0.7, 1.0, r));
  float a = clamp((1.0 - r) * radius * shade.a, 0.0, 1.0);
  gl_FragColor = vec4(c * a, a);
}`;

export type ChromeLine = {
  /** Points in pixels, close together: x, y, length so far. */
  set: (points: readonly (readonly [number, number, number])[]) => void;
  /** Shows the line up to a length, with the view moved right by `x`. */
  draw: (x: number, length: number) => void;
  dispose: () => void;
};

/** Null when the browser cannot draw it. `radius` is a share of the height. */
export function chromeLine(
  canvas: HTMLCanvasElement,
  ball: HTMLImageElement,
  radius: number
): ChromeLine | null {
  const gl = canvas.getContext("webgl2", { antialias: true });
  if (!gl || gl.isContextLost()) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  ["at", "dir", "edge"].forEach((name, i) => {
    const slot = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, SIZE * 4, i * 8);
  });

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ball);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const u = {
    view: at("view"),
    move: at("move"),
    radius: at("radius"),
    tip: at("tip"),
    soft: at("soft"),
    shade: at("shade"),
  };
  /** Length at each point, to draw only the part on screen. */
  let xs: Float32Array = new Float32Array();
  let count = 0;
  let wide = 1;
  let high = 1;
  let scale = 1;

  return {
    set(points) {
      wide = canvas.clientWidth;
      high = canvas.clientHeight;
      scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(wide * scale);
      canvas.height = Math.round(high * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const data = new Float32Array(points.length * SIZE * 2);
      xs = Float32Array.from(points, (p) => p[0]);
      points.forEach(([x, y, length], i) => {
        const a = points[Math.max(0, i - 1)] ?? [x, y];
        const b = points[Math.min(points.length - 1, i + 1)] ?? [x, y];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const dx = (b[0] - a[0]) / l;
        const dy = (b[1] - a[1]) / l;
        data.set([x, y, dx, dy, -1, length], i * SIZE * 2);
        data.set([x, y, dx, dy, 1, length], i * SIZE * 2 + SIZE);
      });
      count = points.length;
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    },
    draw(x, length) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      const r = high * radius;
      // Only the points on screen, with some to spare for the loops.
      let first = xs.findIndex((v) => v > x - high * 0.4);
      let last = count - 1;
      while (last > 0 && (xs[last] ?? 0) > x + wide + high * 0.4) last--;
      if (first < 0) first = 0;
      const n = Math.max(0, last - first + 1) * 2;

      gl.uniform2f(u.view, wide, high);
      gl.uniform1f(u.tip, length);
      // The hero stroke's soft blue shadow, then the tube.
      // Where it overlaps itself in a bend, the strongest wins: no build-up.
      gl.blendEquation(gl.MAX);
      gl.uniform1f(u.soft, 1);
      gl.uniform1f(u.radius, r * 2.6);
      gl.uniform2f(u.move, x, -r * 0.95);
      gl.uniform4f(u.shade, 0.17, 0.18, 0.94, 0.55);
      gl.drawArrays(gl.TRIANGLE_STRIP, first * 2, n);
      gl.blendEquation(gl.FUNC_ADD);
      gl.uniform1f(u.soft, 0);
      gl.uniform1f(u.radius, r);
      gl.uniform2f(u.move, x, 0);
      gl.uniform4f(u.shade, 0, 0, 0, scale);
      gl.drawArrays(gl.TRIANGLE_STRIP, first * 2, n);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}
