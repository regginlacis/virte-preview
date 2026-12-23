// Clear water behind the thank-you, on its own page and in the pop-up: udens(canvas). One drop falls, the rings open and VIRTE's V shows under the water.
// A tap or a click anywhere makes a new drop. Without WebGL the page keeps its plain blue and the plain V.
window.udens = (canvas) => {
  if (canvas.again) return canvas.again();
  const root = canvas.parentElement, mark = root.querySelector(".mark"), words = root.querySelector(".won");
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power", preserveDrawingBuffer: true });
  if (!gl) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vertex = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  const fragment = `precision highp float;
uniform float H,S,T;uniform vec3 M;uniform vec4 B;uniform vec4 D[8];uniform sampler2D V;
vec2 spot(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
// Light on the bottom of a pool: the bright lines between moving cells.
float net(vec2 p,float t){vec2 g=floor(p),f=fract(p);float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),r=spot(g+o);r=.5+.4*sin(t+6.2831*r);
    float d=length(o+r-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}
  return pow(1.-smoothstep(0.,.42,b-a),3.);}
void main(){
  vec2 p=vec2(gl_FragCoord.x/S,H-gl_FragCoord.y/S),n=vec2(0.);
  for(int i=0;i<8;i++){vec4 d=D[i];float age=T-d.z;if(d.w>0.&&age>0.){
    vec2 v=p-d.xy;float r=length(v)+.01,x=r-age*250.;
    n+=v/r*cos(x*.135)*exp(-x*x/3800.)*d.w*exp(-age*.62)*smoothstep(0.,26.,r);}}
  vec2 w=n+.09*vec2(sin(p.y*.017+T*.8)+sin((p.x+p.y)*.011-T*.6),sin(p.x*.015-T*.7)+sin((p.x-p.y)*.012+T*.5));
  vec2 q=p+w*30.;
  float far=length((p-M.xy)/vec2(1.25,1.)),glow=exp(-far*far/110000.);
  // The words get calm, darker water behind them.
  vec2 e=max(abs(p-B.xy)-B.zw,0.);float calm=smoothstep(0.,130.,length(e));
  // Bends the light lines, so none of them is straight.
  vec2 g=q/104.;g+=.20*vec2(sin(g.y*2.7+T*.5),sin(g.x*2.5-T*.45));g+=.09*vec2(sin(g.y*6.1-T*.8),sin(g.x*5.7+T*.7));
  float c=net(g+vec2(T*.03,-T*.02),T*.6)*.8+net(g*1.75+vec2(-T*.05,T*.03)+7.,T*.75)*.38;
  vec3 col=mix(vec3(.0,.330,.462),vec3(.0,.463,.632),.12+.88*glow); // VIRTE's blues
  col*=mix(.80,1.,calm);
  col+=vec3(.27,.56,.66)*c*mix(.09,.40,calm)*(.5+.5*glow);
  // The V lies under the water: the waves bend it, and it throws a soft shadow on the bottom.
  float front=smoothstep(0.,60.,(T-D[0].z)*250.-length(p-M.xy)*.9)*step(0.,T-D[0].z);
  vec2 b=w*7.;b*=min(1.,1.7/(length(b)+.01));vec2 u=(p+b-M.xy)/M.z+.5,s=(p+w*30.-M.xy-vec2(12.,20.))/M.z+.5;
  float shade=texture2D(V,s,3.6).a*front;col*=1.-.5*shade;
  float v=texture2D(V,u).a*front;
  col=mix(col,vec3(.93,.985,1.)+vec3(.1)*c,v);
  // Sunlight on the wave tops.
  vec3 k=normalize(vec3(-w*1.25,1.));
  float shine=pow(max(dot(k,normalize(vec3(.42,-.62,1.))),0.),26.);
  col+=vec3(.85,.97,1.)*shine*mix(.10,.6,calm)*smoothstep(.02,.25,length(n));
  col+=vec3(.55,.85,.95)*dot(n,normalize(vec2(.5,-.8)))*mix(.05,.16,calm);
  gl_FragColor=vec4(col,1.);
}`;
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return;
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "a"); gl.vertexAttribPointer(gl.getAttribLocation(program, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (n) => gl.getUniformLocation(program, n), u = { H: at("H"), S: at("S"), T: at("T"), M: at("M"), B: at("B"), D: at("D") };

  // The V from the logo as a picture, with room around it so the waves can move it.
  const side = 512, room = .5, paper = document.createElement("canvas"), pen = paper.getContext("2d");
  const [, , boxW, boxH] = mark.getAttribute("viewBox").split(" ").map(Number);
  paper.width = paper.height = side;
  const size = side * room / boxH;
  pen.setTransform(size, 0, 0, size, (side - boxW * size) / 2, (side - boxH * size) / 2);
  pen.fillStyle = "#fff"; pen.fill(new Path2D(mark.querySelector("path").getAttribute("d")));
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const drops = new Float32Array(32);
  let next = 1, scale = 1, awake = 0, running = false;
  const born = performance.now(), now = () => (performance.now() - born) / 1000;
  const drop = (x, y, force) => { drops.set([x, y, now(), force], next * 4); next = next % 7 + 1; wake(); };
  function measure() {
    const box = canvas.getBoundingClientRect(), w = box.width, h = box.height;
    if (!w) return;
    scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1300000 / (w * h)));
    canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale);
    gl.viewport(0, 0, canvas.width, canvas.height);
    const m = mark.getBoundingClientRect(), top = box.top, cx = m.left + m.width / 2 - box.left, cy = m.top + m.height / 2 - top;
    const t = words.querySelector("h1,h2").getBoundingClientRect(), b = words.getBoundingClientRect(), y1 = t.top - top + 12, y2 = b.bottom - top;
    let half = 0; for (const p of words.querySelectorAll("h1,h2,p")) { const r = document.createRange(); r.selectNodeContents(p); half = Math.max(half, r.getBoundingClientRect().width / 2); }
    gl.uniform1f(u.H, h); gl.uniform1f(u.S, scale); gl.uniform3f(u.M, cx, cy, m.height / room); gl.uniform4f(u.B, cx, (y1 + y2) / 2, half, (y2 - y1) / 2);
    drops[0] = cx; drops[1] = cy;
  }
  function draw() { gl.uniform1f(u.T, still ? 6 : now()); gl.uniform4fv(u.D, drops); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  function frame() {
    if (document.hidden || now() > awake || !canvas.offsetWidth) { running = false; return; }
    draw(); requestAnimationFrame(frame);
  }
  // It rests after half a minute, so it does not use the battery for nothing.
  function wake() { awake = now() + 30; if (!running && !still) { running = true; requestAnimationFrame(frame); } }

  drops[2] = still ? -20 : .3; drops[3] = 1;
  measure(); draw(); root.classList.add("has-water");
  // Opened a second time: calm water, new words, and the first drop falls again.
  canvas.again = () => { for (let i = 3; i < 32; i += 4) drops[i] = 0; drops[2] = still ? -20 : now() + .3; drops[3] = 1; measure(); draw(); wake(); if (!still) setTimeout(() => drop(drops[0], drops[1], .55), 950); };
  if (still) { addEventListener("resize", () => { measure(); draw(); }); return; }
  wake();
  // A second, smaller drop right after the first, the way it happens with real water.
  setTimeout(() => drop(drops[0], drops[1], .55), 950);
  addEventListener("pointerdown", (e) => { const b = canvas.getBoundingClientRect(); if (b.width && !e.target.closest("a,button,.cookies")) drop(e.clientX - b.left, e.clientY - b.top, .9); });
  addEventListener("resize", () => { measure(); wake(); });
  document.addEventListener("visibilitychange", () => document.hidden || wake());
  document.fonts?.ready.then(() => { measure(); wake(); });
};
if (document.body.classList.contains("thank")) window.udens(document.querySelector(".water"));
