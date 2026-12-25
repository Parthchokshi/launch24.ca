// izzi's: one WebGL canvas behind the page. A cup that pours itself out until the tea floods
// the screen, refills with every drink on the menu, then hands over to a corndog that changes coat.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, LatheGeometry, SphereGeometry, BoxGeometry,
  CylinderGeometry, CapsuleGeometry, TubeGeometry, PlaneGeometry, TorusGeometry, IcosahedronGeometry, BufferGeometry, BufferAttribute,
  CatmullRomCurve3, Vector2, Vector3, Matrix4, Quaternion, Euler, Color, MeshPhysicalMaterial, MeshStandardMaterial,
  MeshBasicMaterial, ShaderMaterial, CanvasTexture, SRGBColorSpace, NeutralToneMapping, PMREMGenerator,
  DirectionalLight, HemisphereLight, DoubleSide, BackSide, DynamicDrawUsage, Curve,
} from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;
i=mod289(i);vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;
vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}`;

export function start({ canvas, logo, logoDark, logoOne, small }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const scene = new Scene();
  const cam = new PerspectiveCamera(24, 1, 0.1, 60);
  cam.position.set(0, 0, 14);

  /* Studio light: big soft boxes, so the glass and pearls get long clean reflections. */
  {
    const env = new Scene();
    const box = (w, h, x, y, z, k, c = 0xffffff) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
    };
    env.add(new Mesh(new SphereGeometry(20, 16, 12), new MeshBasicMaterial({ color: new Color(0.5, 0.42, 0.42), side: BackSide })));
    box(3, 11, -8, 2, 5, 9); box(1.2, 9, 8, 1, 4, 7, 0xffe9d8); box(9, 5, 0, 10, 2, 5); box(8, 3, 0, -9, 4, 0.8, 0xff9ab0);
    const g = new PMREMGenerator(renderer);
    scene.environment = g.fromScene(env, 0.02).texture;
    g.dispose();
  }
  const key = new DirectionalLight(0xfff3e6, 2.1); key.position.set(-5, 7, 8); scene.add(key);
  scene.add(new HemisphereLight(0xffffff, 0x7a3b2e, 0.55));

  /* ---------- cup ---------- */
  const H = 3.4, R = (y) => { // inner radius at height y, rounded bottom like the shop's real cup
    const t = y / H, wall = lerp(0.86, 1.2, t);
    return y < 0.62 ? wall * Math.sqrt(Math.max(0, 1 - Math.pow(1 - y / 0.62, 2.4))) * 0.985 + 0.0001 : wall;
  };
  const prof = (off, y0, y1, n) => Array.from({ length: n }, (_, i) => { const u = i / (n - 1), y = lerp(y0, y1, u < 0.4 ? u * u * 1.2 : u * 1.3467 - 0.3467); return new Vector2(Math.max(0, R(clamp(y, 0, H)) + off), y); });
  const cup = new Group(); scene.add(cup);
  const tilt = new Group(); cup.add(tilt); // pivots around the cup's middle
  const inner = new Group(); inner.position.y = -H / 2; tilt.add(inner);

  const glassMat = new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.5, side: DoubleSide, depthWrite: false });
  glassMat.onBeforeCompile = (s) => { // brighter at the edges, like thick plastic
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `float fz=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2);
      float lum=dot(outgoingLight,vec3(.33)); diffuseColor.a=clamp(.05+fz*.5+smoothstep(.75,2.4,lum)*.75,0.,.92);
      #include <opaque_fragment>`);
  };
  const glass = new Mesh(new LatheGeometry(prof(0.05, -0.05, H, 44), 72), glassMat); glass.renderOrder = 6; inner.add(glass);
  const rimMat = new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.5 });
  const rim = new Mesh(new TorusGeometry(1.27, 0.06, 14, 90), rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = H; rim.renderOrder = 7; inner.add(rim);

  /* liquid: fills to uLevel, surface stays level in the world while the cup tips */
  const liqU = {
    uA: { value: new Color("#d9a878") }, uB: { value: new Color("#c98d58") }, uS: { value: new Color("#3b1409") },
    uStreak: { value: 1 }, uT: { value: 0 }, uLevel: { value: 1 }, uUp: { value: new Vector3(0, 1, 0) }, uC: { value: new Vector3() }, uClear: { value: 0 },
    uWipe: { value: 1 }, uA2: { value: new Color() }, uB2: { value: new Color() }, uS2: { value: new Color() }, uStreak2: { value: 0 }, uClear2: { value: 0 },
  };
  const liqMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.12, side: DoubleSide, envMapIntensity: 0.5 });
  liqMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, liqU);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vL;varying vec3 vW;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvL=position;vW=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vL;varying vec3 vW;uniform vec3 uA,uB,uS,uUp,uC,uA2,uB2,uS2;uniform float uStreak,uStreak2,uT,uLevel,uClear,uClear2,uWipe;${NOISE}
      vec3 brew(vec3 a,vec3 b,vec3 st,float k,float clr,float h,float an){
        float n=sn(vec2(cos(an)*1.3+sin(an)*.7,h*.9-uT*.05)+3.);
        vec3 c=mix(b,a,smoothstep(.05,.95,h+n*.10));
        float w=sn(vec2(an*2.1+sn(vec2(an*2.,h*2.2))*.35,h*.55+uT*.03));
        float w2=sn(vec2(an*5.2+4.,h*.8));
        float run=smoothstep(.02,.5,w*.8+w2*.4+abs(h-.42)*.75-.16);
        float pool=smoothstep(.40,.14,h+w*.09);
        c=mix(c,mix(st,st*2.6+vec3(.10,.03,.0),smoothstep(.9,.2,run)*.6),clamp(run*.92+pool*.95,0.,1.)*k);
        c*=mix(1.,.80+.34*smoothstep(-.2,.9,n+h*.6),clr);
        return c;}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
        if(dot(vW-uC,uUp)>uLevel+sin(vW.x*3.+uT*2.2)*.012) discard;`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        {float h=clamp(vL.y/3.4,0.,1.);float an=atan(vL.z,vL.x);
        vec3 c1=brew(uA,uB,uS,uStreak,uClear,h,an);vec3 c0=brew(uA2,uB2,uS2,uStreak2,uClear2,h,an);
        float edge=uWipe*1.25-.12+sn(vec2(an*1.6,uT*.6))*.05;
        diffuseColor.rgb=mix(c0,c1,smoothstep(edge+.05,edge-.05,h));
        }`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nif(!gl_FrontFacing) roughnessFactor=.18;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(gl_FrontFacing?.16:.42);");
  };
  const liquid = new Mesh(new LatheGeometry(prof(-0.015, 0.02, H - 0.02, 60), 80), liqMat); liquid.renderOrder = 1; inner.add(liquid);

  /* pearls: instanced, resting in the bottom, a few drifting */
  const PN = 104, pearlMat = new MeshPhysicalMaterial({ color: 0x1b0906, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25 });
  const pearls = new InstancedMesh(new SphereGeometry(0.168, 22, 16), pearlMat, PN); pearls.instanceMatrix.setUsage(DynamicDrawUsage); pearls.renderOrder = 2; inner.add(pearls);
  const jelly = new InstancedMesh(new BoxGeometry(0.29, 0.29, 0.29, 1, 1, 1), new MeshPhysicalMaterial({ color: 0x2a1009, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.2 }), PN); jelly.renderOrder = 2; inner.add(jelly);
  const pp = Array.from({ length: PN }, (_, i) => {
    const row = Math.floor(i / 19), a = ((i % 19) / 19) * 6.283 + row * 0.165 + (rnd() - 0.5) * 0.12, y = 0.25 + row * 0.235 + (rnd() - 0.5) * 0.12 + (i > 95 ? 0.2 + rnd() * 0.8 : 0);
    return { a, y, r: R(y) - (y < 0.5 ? 0.2 : 0.105) - rnd() * 0.05, s: 0.9 + rnd() * 0.22, q: new Euler(rnd() * 6, rnd() * 6, rnd() * 6), k: rnd() };
  });
  /* ice */
  const ice = new InstancedMesh(new BoxGeometry(0.62, 0.62, 0.62, 2, 2, 2), new MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.1, clearcoat: 1, envMapIntensity: 1.7 }), 9);
  { // soften the cubes
    const p = ice.geometry.attributes.position, v = new Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const l = v.length(); v.multiplyScalar(lerp(1, 0.44 / l, 0.32)); p.setXYZ(i, v.x, v.y, v.z); }
    ice.geometry.computeVertexNormals();
  }
  ice.renderOrder = 4; inner.add(ice);
  const ip = Array.from({ length: 9 }, (_, i) => ({ a: i * 2.4 + 0.4, r: i < 6 ? 0.66 : 0.2, y: i < 6 ? 0 : 0.26, q: new Euler(rnd() * 3, rnd() * 3, rnd() * 3), k: rnd() * 6 }));
  /* blended top for smoothies and slushes */
  const domeG = new SphereGeometry(1.12, 90, 50, 0, Math.PI * 2, 0, Math.PI / 2);
  const domeU = { uT: liqU.uT, uGrain: { value: 0 } };
  const domeMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.6 });
  domeMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, domeU);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nuniform float uGrain;${NOISE}
      float dh(vec3 p){float a=atan(p.z,p.x);float r=length(p.xz);
        float sw=sin(a*1.+r*7.5-p.y*5.)*.10*(1.-uGrain);float l=sn(p.xz*1.7+p.y)*.13+sn(p.xz*4.+p.y*3.)*.045;float g=(sn(p.xz*9.+p.y*8.)*.05+sn(p.xz*17.+p.y*13.)*.028)*uGrain;
        return sw+l+g;}`)
      .replace("#include <beginnormal_vertex>", `vec3 bn=normalize(position);vec3 t1=normalize(cross(bn,vec3(.31,.2,.93)));vec3 t2=cross(bn,t1);float e=.02;
        vec3 p0=position+bn*dh(position);vec3 pa=position+t1*e;pa=pa+bn*dh(pa);vec3 pb=position+t2*e;pb=pb+bn*dh(pb);
        vec3 objectNormal=normalize(cross(pa-p0,pb-p0));if(dot(objectNormal,bn)<0.)objectNormal=-objectNormal;`)
      .replace("#include <begin_vertex>", "vec3 transformed=position+normalize(position)*dh(position);");
  };
  const dome = new Mesh(domeG, domeMat); dome.position.y = H - 0.12; dome.renderOrder = 3; inner.add(dome);

  /* logo printed on the cup */
  const pinkLost = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.hypot(c[0] - 244, c[1] - 147, c[2] - 165) < 78 || (c[0] > 235 && c[2] < 130); };
  const mkT = (c) => { const x = new CanvasTexture(c); x.colorSpace = SRGBColorSpace; x.anisotropy = 8; return x; };
  const texL = mkT(logo), texD = mkT(logoDark), texO = mkT(logoOne), logoMat = new MeshBasicMaterial({ map: texL, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false });
  {
    const arc = 1.62, g = new CylinderGeometry(1.15, 1.065, 0.95, 40, 1, true, -arc / 2, arc);
    const m = new Mesh(g, logoMat);
    m.position.y = 1.98; m.renderOrder = 8; m.scale.setScalar(1.018); m.scale.y = 1; inner.add(m);
  }

  /* pouring stream */
  const streamU = { uT: liqU.uT, uHead: { value: 0 }, uTail: { value: 0 }, uA: liqU.uB, uS: liqU.uS, uStreak: liqU.uStreak };
  const streamMat = new MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.8 });
  streamMat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, streamU);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec2 vS;uniform float uT;${NOISE}`)
      .replace("#include <begin_vertex>", `vS=uv;float w=sn(vec2(uv.x*7.-uT*2.6,uv.y*2.))*.05*smoothstep(.05,.3,uv.x)+sn(vec2(uv.x*20.-uT*6.,uv.y*3.))*.018;
        float thick=mix(1.25,.72,smoothstep(0.,.5,uv.x));vec3 transformed=position+normal*(w+(thick-1.)*.26);`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec2 vS;uniform float uT,uHead,uTail,uStreak;uniform vec3 uA,uS;${NOISE}`)
      .replace("#include <color_fragment>", `if(vS.x>uHead+sn(vec2(vS.y*6.,uT))*.012||vS.x<uTail) discard;
        float k=smoothstep(.15,.6,sn(vec2(vS.y*5.+sn(vec2(vS.x*3.-uT,1.))*.4,vS.x*2.4-uT*1.4)))*uStreak;diffuseColor.rgb=mix(uA,uS,k*.85);`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=diffuseColor.rgb*.14;");
  };
  class Fall extends Curve { constructor() { super(); this.a = new Vector3(); this.v = new Vector3(); } getPoint(t, o = new Vector3()) { const k = t * 1.0; return o.set(this.a.x + this.v.x * k * (1.5 - k * 0.5), this.a.y + 0.22 * k - this.v.y * k * k, this.a.z); } }
  const fall = new Fall(); fall.a.set(0, 0, 0); fall.v.set(1.5, 9, 0);
  const stream = new Mesh(new TubeGeometry(fall, 90, 0.26, 18, false), streamMat); stream.visible = false; scene.add(stream);

  /* ---------- the flood: marbled tea that rises over the whole screen ---------- */
  const floodU = {
    uA: liqU.uA, uB: liqU.uB, uS: liqU.uS, uStreak: liqU.uStreak, uT: liqU.uT, uTop: { value: -0.2 }, uBot: { value: -1 }, uAs: { value: 1 }, uStir: { value: 0 }, uP: { value: new Vector2(0.5, 0.5) },
  };
  const flood = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: floodU, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 vU;uniform vec3 uA,uB,uS;uniform float uStreak,uT,uTop,uBot,uAs,uStir;uniform vec2 uP;${NOISE}
      float wave(float x,float s){return sin(x*5.+uT*1.5+s)*.013+sin(x*11.-uT*2.1+s*2.)*.006+sn(vec2(x*2.+s,uT*.35))*.022;}
      void main(){vec2 u=vU;float top=uTop+wave(u.x*uAs,0.);float bot=uBot+wave(u.x*uAs,4.)*1.3;
        float a=smoothstep(top+.0016,top-.0016,u.y)*smoothstep(bot-.0016,bot+.0016,u.y);if(a<.003)discard;
        vec2 p=vec2(u.x*uAs,u.y+uStir*.55)*1.05;vec2 d=(u-uP)*vec2(uAs,1.);float sw=exp(-dot(d,d)*7.)*.55;
        float cs=cos(sw),sn_=sin(sw);p+=mat2(cs,-sn_,sn_,cs)*d-d;
        float t=uT*.045;vec2 q=vec2(sn(p*.8+vec2(0.,t)),sn(p*.8+vec2(5.2,1.3-t)));
        vec2 r=vec2(sn(p*.7+q*.75+vec2(1.7,9.2)+t),sn(p*.7+q*.75+vec2(8.3,2.8)-t*.8));
        float f=sn(p*.5+r*.55);
        float calm=smoothstep(.10,.52,abs(u.x-.5)*min(1.,.55+uAs*.35)+.02);
        float w1=.5+.5*sin((p.x*.55-p.y*.3+r.x*.95+q.y*.5)*5.2);float w2=.5+.5*sin((p.y*.7+r.y*1.1-q.x*.4)*4.1+1.7);
        vec3 c=mix(uB,uA,smoothstep(-.55,.45,f+(1.-calm)*.55));
        float syr=smoothstep(.70,1.,w1)*smoothstep(.15,.8,w2+.25);
        c=mix(c,mix(uB,uS,.45),smoothstep(.45,.9,w1)*.55*uStreak*mix(.12,1.,calm));
        c=mix(c,uS,syr*uStreak*.94*mix(.0,1.,calm));
        float g1=.5+.5*sin(((p.x+.02)*.55-p.y*.3+r.x*.95+q.y*.5)*5.2);c+=(g1-w1)*1.1*vec3(1.,.9,.8)*mix(.35,1.,calm);
        float edge=smoothstep(.035,.0,top-u.y);c=mix(c,mix(uA,vec3(1.),.55),edge*.75);
        c*=1.-.16*smoothstep(.2,1.1,length(u-.5));
        gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }`,
  }));
  flood.frustumCulled = false; flood.renderOrder = 20; scene.add(flood);
  /* pearls tumbling through the flood */
  const FN = small ? 16 : 26, fp = new InstancedMesh(new SphereGeometry(0.5, 40, 28), new MeshPhysicalMaterial({ color: 0x1d0a06, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.35, transparent: true }), FN);
  fp.renderOrder = 21; fp.frustumCulled = false; scene.add(fp);
  const fd = Array.from({ length: FN }, (_, i) => ({ x: (rnd() - 0.5) * 2, y: rnd(), s: 0.24 + Math.pow(rnd(), 2) * 1.15, v: 0.5 + rnd(), z: rnd(), i }));

  /* ---------- corndog ---------- */
  const dog = new Group(); scene.add(dog); const dg = new Group(); dog.add(dg);
  const L = 1.75, DR = 0.62;
  const crust = new Mesh(new CapsuleGeometry(DR, L, 24, 48), new MeshStandardMaterial({ color: 0xc27a2c, roughness: 0.8, envMapIntensity: 0.7 })); dg.add(crust);
  const stick = new Mesh(new CylinderGeometry(0.075, 0.075, 1.7, 14), new MeshStandardMaterial({ color: 0xdcb178, roughness: 0.7 })); stick.position.y = -L / 2 - DR - 0.7; dg.add(stick);
  const CN = small ? 1500 : 2400;
  const chip = new IcosahedronGeometry(0.5, 0);
  const crumbs = new InstancedMesh(chip, new MeshStandardMaterial({ roughness: 0.62, envMapIntensity: 0.85, flatShading: true }), CN);
  crumbs.instanceMatrix.setUsage(DynamicDrawUsage); crumbs.frustumCulled = false; dg.add(crumbs);
  const cubes = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, envMapIntensity: 0.9 }), 260);
  cubes.instanceMatrix.setUsage(DynamicDrawUsage); cubes.frustumCulled = false; dg.add(cubes);
  const surf = (u, v, o, n) => { // point on a capsule, evenly spread
    const cyl = L, cap = DR, tot = cyl + 2 * cap, y = (u - 0.5) * tot, a = v * Math.PI * 2;
    if (Math.abs(y) <= cyl / 2) { n.set(Math.cos(a), 0, Math.sin(a)); o.set(n.x * DR, y, n.z * DR); }
    else { const s = Math.sign(y), k = (Math.abs(y) - cyl / 2) / cap, r = Math.sqrt(Math.max(0, 1 - k * k)); n.set(Math.cos(a) * r, s * k, Math.sin(a) * r); o.copy(n).multiplyScalar(DR); o.y += (s * cyl) / 2; }
  };
  const mk = (N) => Array.from({ length: N }, (_, i) => { const p = new Vector3(), n = new Vector3(); surf(clamp((i + 0.5 + (rnd() - 0.5) * N * 0.03) / N, 0.001, 0.999), (i * 0.61803398875 + (rnd() - 0.5) * 0.035) % 1, p, n); return { p, n, q: new Quaternion().setFromEuler(new Euler(rnd() * 6, rnd() * 6, rnd() * 6)), k: rnd(), j: rnd(), d: new Vector3((rnd() - 0.5) * 3, rnd() * 2 - 0.6, (rnd() - 0.5) * 3) }; });
  const cd = mk(CN), kd = mk(260);
  const COATS = {
    original: { base: "#b5651d", c: ["#c9762a", "#b05c1b", "#de9544", "#8f4614"], s: [0.05, 0.085], f: [1, 0.8, 1.3] },
    potato: { base: "#b5651d", c: ["#c9762a", "#b05c1b"], s: [0.035, 0.05], f: [1, 1, 1], cube: ["#e9b15a", "#d99236", "#f0c274", "#c67a26"], cs: [0.17, 0.225], cf: [1, 1, 1] },
    cheetos: { base: "#a3200c", c: ["#d8300f", "#f0521b", "#b01c0b", "#ff6b2b"], s: [0.06, 0.13], f: [0.7, 0.7, 1.7] },
    doritos: { base: "#b5651d", c: ["#e08a1e", "#c96b12", "#f0a63a", "#a84f10"], s: [0.07, 0.15], f: [1.3, 0.35, 1.1] },
    taki: { base: "#0f7d8c", c: ["#1fa9b8", "#53cfd6", "#0d8796", "#8fe6e4"], s: [0.06, 0.135], f: [1.2, 0.45, 1.1] },
    ranch: { base: "#b98326", c: ["#e3b548", "#cf9a2e", "#f2d27a", "#7d8f3c"], s: [0.06, 0.125], f: [1.3, 0.35, 1.1] },
    sweet: { base: "#a3440f", c: ["#c9762a", "#b05c1b"], s: [0.035, 0.05], f: [1, 1, 1], cube: ["#e8661a", "#cf4c10", "#f58434", "#b93f0d"], cs: [0.16, 0.2], cf: [0.75, 0.75, 2.6] },
    cornflake: { base: "#b5651d", c: ["#e6a336", "#d18a22", "#f3c266", "#b56c17"], s: [0.13, 0.25], f: [1.4, 0.18, 1.1] },
  };
  let coat = "original", nextCoat = "original", boom = 1; // 0..0.5 off, 0.5..1 on
  const M = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), P = new Vector3(), Sc = new Vector3(), UP = new Vector3(0, 1, 0), col = new Color();
  const paint = () => {
    const c = COATS[coat], cc = c.c.map((x) => new Color(x));
    crust.material.color.set(c.base);
    cd.forEach((d, i) => { col.copy(cc[Math.floor(d.j * cc.length)]).multiplyScalar(0.85 + d.k * 0.3); crumbs.setColorAt(i, col); });
    crumbs.instanceColor.needsUpdate = true;
    if (c.cube) { const k = c.cube.map((x) => new Color(x)); kd.forEach((d, i) => { col.copy(k[Math.floor(d.j * k.length)]); cubes.setColorAt(i, col); }); cubes.instanceColor.needsUpdate = true; }
  };
  const place = (t) => { // t: 0 on the dog, 1 flung away
    const c = COATS[coat];
    const put = (mesh, arr, s, f, sink, lie) => {
      arr.forEach((d, i) => {
        const k = clamp(t * 1.5 - d.k * 0.5), e = k * k;
        P.copy(d.p).addScaledVector(d.n, sink + e * (2 + d.j * 2.4)).addScaledVector(d.d, e * 0.8); P.y -= e * k * 1.6;
        Q.setFromUnitVectors(UP, d.n);
        if (lie) { Q2.setFromAxisAngle(UP, d.k * 6.3); Q.multiply(Q2); Q2.setFromEuler(new Euler((d.j - 0.5) * 0.9, 0, (d.k - 0.5) * 0.9)); Q.multiply(Q2); } else Q.multiply(d.q);
        const z = lerp(s[0], s[1], d.j) * (1 - ss(0.55, 1, k));
        Sc.set(z * f[0], z * f[1], z * f[2]); M.compose(P, Q, Sc); mesh.setMatrixAt(i, M);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    put(crumbs, cd, c.s, c.f, 0.012, c.f[1] < 0.6 || c.f[2] > 1.5);
    cubes.visible = !!c.cube; if (c.cube) put(cubes, kd, c.cs, c.cf, 0.06, true);
  };
  paint(); place(0);

  /* ---------- state the page drives ---------- */
  const S = { mode: "cup", x: 0, y: 0, h: 0.6, pour: 0, flood: -0.2, floodBot: -1, stir: 0, spin: 0, dogIn: 0, show: 1, px: 0, py: 0, drag: 0 };
  const cur = { x: 0, y: 0, h: 0.6, pour: 0, dogIn: 0, spin: 0, px: 0, py: 0, bob: 0, show: 1 };
  let drink = null, topK = 1, topKind = "ice", kindW = { pearl: 1, jelly: 0, ice: 1, dome: 0 }, kindT = { ...kindW };
  const setDrink = (d, instant) => {
    if (drink && drink.id === d.id) return;
    drink = d;
    liqU.uA2.value.copy(liqU.uA.value); liqU.uB2.value.copy(liqU.uB.value); liqU.uS2.value.copy(liqU.uS.value); liqU.uStreak2.value = liqU.uStreak.value; liqU.uClear2.value = liqU.uClear.value;
    liqU.uA.value.set(d.a); liqU.uB.value.set(d.b); liqU.uS.value.set(d.s || d.b); liqU.uStreak.value = d.streak ?? 0; liqU.uClear.value = d.clear ?? 0;
    liqU.uWipe.value = instant ? 1 : 0;
    ice.material.color.set(d.a).lerp(new Color(1, 1, 1), 0.62);
    logoMat.map = d.ink === "dark" ? (pinkLost(d.a) ? texO : texD) : texL; // their pink + maroon; all maroon on pink, peach and orange drinks; cream on dark drinks
    kindT = { pearl: d.in === "pearl" ? 1 : 0, jelly: d.in === "jelly" ? 1 : 0, ice: d.top === "ice" ? 1 : 0, dome: d.top === "ice" ? 0 : 1 };
    domeU.uGrain.value = d.top === "slush" ? 1 : 0;
    if (instant) kindW = { ...kindT };
    if (kindT.dome) domeMat.color.set(d.a).lerp(new Color(1, 1, 1), 0.12);
    if (!instant) S.spin += Math.PI * 2;
  };
  const setCoat = (c) => { if (nextCoat === c) return; nextCoat = c; if (boom >= 1) boom = 0; else if (boom > 0.5) boom = 1 - boom; S.dogSpin = (S.dogSpin || 0) + Math.PI; };

  let W = 1, Hh = 1, halfH = 1, halfW = 1;
  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w === W && h === Hh) return; W = w; Hh = h;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75)); renderer.setSize(W, Hh, false);
    cam.aspect = W / Hh; cam.updateProjectionMatrix(); halfH = Math.tan((cam.fov * Math.PI) / 360) * 14; halfW = halfH * cam.aspect; floodU.uAs.value = Math.max(0.75, W / Hh);
  };
  resize(); addEventListener("resize", resize);

  const v = new Vector3(), q0 = new Quaternion();
  let last = performance.now(), dspin = 0, t = 0;
  const frame = (dt) => {
    t += dt; liqU.uT.value = t;
    const e = 1 - Math.exp(-dt * 7), es = 1 - Math.exp(-dt * 4.2);
    for (const k of ["x", "y", "h", "show"]) cur[k] = lerp(cur[k], S[k], e);
    cur.pour = lerp(cur.pour, S.pour, 1 - Math.exp(-dt * 9)); cur.dogIn = lerp(cur.dogIn, S.dogIn, es); cur.spin = lerp(cur.spin, S.spin, es);
    cur.px = lerp(cur.px, S.px, es); cur.py = lerp(cur.py, S.py, es);
    liqU.uWipe.value = Math.min(1, liqU.uWipe.value + dt * 1.25);
    for (const k in kindW) kindW[k] = lerp(kindW[k], kindT[k], es);

    /* cup */
    const scale = (cur.h * 2 * halfH) / (H + 0.5), p = cur.pour;
    const out = ss(0, 1, cur.dogIn);
    cup.visible = out < 0.995 && cur.show > 0.01;
    const lift = ss(0.02, 0.4, p), tip = ss(0.1, 0.62, p);
    cup.position.set(cur.x * halfW + (small ? -0.1 : -0.9) * lift, cur.y * halfH + lift * halfH * (small ? 0.42 : 0.4) + Math.sin(t * 1.1) * 0.05 + out * halfH * 2.6, 0);
    cup.scale.setScalar(scale * cur.show);
    tilt.rotation.set(0.1 + cur.py * 0.12 * (1 - tip), 0, -0.07 * Math.sin(t * 0.7) * (1 - tip) - tip * 2.02 + out * 0.6);
    inner.rotation.y = (cur.spin + cur.px * 0.55 + Math.sin(t * 0.5) * 0.12) * (1 - tip) + tip * (Math.round(cur.spin / 6.283) * 6.283 - 0.5);
    cup.updateMatrixWorld(true);
    if (cup.visible) {
      const gone = ss(0.24, 0.9, p);
      // world-level surface: height of fill measured from the cup's middle
      const full = (H / 2 - 0.2) * scale * cur.show, lipDrop = lerp(1, Math.cos(tip * 2.02), 1);
      liqU.uC.value.copy(cup.position); liqU.uLevel.value = lerp(full * Math.max(lipDrop, -0.95) + (tip > 0.3 ? 0.25 * scale : 0), -2.1 * scale, gone);
      if (p < 0.02) liqU.uLevel.value = full;
      const settle = tip;
      const setP = (mesh, w, isJ) => {
        mesh.visible = w > 0.02 && gone < 0.98; if (!mesh.visible) return;
        pp.forEach((d, i) => {
          const a = d.a + Math.sin(t * 0.4 + d.k * 6) * 0.03 + cur.spin * 0.12 * d.k, slide = ss(d.k * 0.35, 0.65 + d.k * 0.35, gone);
          const y = d.y + Math.sin(t * 0.9 + d.k * 9) * 0.015 + settle * d.k * 0.5 + slide * 4.2;
          const jr = isJ ? d.r - 0.035 : d.r; v.set(Math.cos(a) * jr, isJ ? y + 0.08 : y, Math.sin(a) * jr); if (settle > 0) v.x = lerp(v.x, 0.55 + d.k * 0.4, slide * 0.7);
          q0.setFromEuler(d.q); Sc.setScalar(d.s * (isJ ? 0.9 : 1) * w * (y > H + 0.2 ? 0 : 1)); M.compose(v, q0, Sc); mesh.setMatrixAt(i, M);
        }); mesh.instanceMatrix.needsUpdate = true;
      };
      setP(pearls, kindW.pearl); setP(jelly, kindW.jelly, true);
      ice.visible = kindW.ice > 0.02 && gone < 0.6;
      if (ice.visible) { ip.forEach((d, i) => { const a = d.a + t * 0.03; v.set(Math.cos(a) * d.r, H - 0.16 + d.y + Math.sin(t * 1.2 + d.k) * 0.025, Math.sin(a) * d.r); q0.setFromEuler(d.q); Sc.setScalar(kindW.ice * (1 - ss(0.0, 0.55, gone))); M.compose(v, q0, Sc); ice.setMatrixAt(i, M); }); ice.instanceMatrix.needsUpdate = true; }
      dome.visible = kindW.dome > 0.02; dome.scale.set(lerp(0.9, 1, kindW.dome), kindW.dome * 0.78, lerp(0.9, 1, kindW.dome));
    }
    /* stream leaves from the lowest point of the lip */
    const flow = ss(0.42, 0.62, p), stop = ss(0.86, 1, p);
    stream.visible = flow > 0.001 && stop < 0.999 && out < 0.05;
    if (stream.visible) { v.set(1.2, H, 0); inner.rotation.y; const m = new Matrix4().makeRotationZ(tilt.rotation.z); v.set(1.16, H / 2 - 0.02, 0).applyMatrix4(m).multiplyScalar(scale).add(cup.position); stream.position.copy(v); stream.scale.setScalar(Math.max(scale, 0.62)); streamU.uHead.value = flow * 1.05; streamU.uTail.value = stop * 1.02; }

    /* flood */
    floodU.uTop.value = S.flood; floodU.uBot.value = S.floodBot; floodU.uStir.value = S.stir; floodU.uP.value.set(0.5 + cur.px * 0.5, 0.5 - cur.py * 0.5);
    flood.visible = S.flood > -0.06 && S.floodBot < 1.08;
    fp.visible = flood.visible && S.flood > 0.1 && drink && drink.in !== "none";
    if (fp.visible) {
      const zc = 5, hh = Math.tan((cam.fov * Math.PI) / 360) * (14 - zc), hw = hh * cam.aspect;
      fd.forEach((d, i) => {
        let y = (d.y * 1.5 + S.stir * d.v * 0.9 + t * 0.012 * d.v) % 1.5; const top = S.flood - 0.05, rel = y - 0.25;
        const s = d.s * (small ? 0.46 : 0.62) * ss(0.0, 0.12, Math.min(top - rel, rel - S.floodBot));
        // keep the middle column readable: pearls live towards the sides
        const side = Math.sign(d.x) * lerp(small ? 0.98 : 0.76, small ? 1.3 : 1.1, Math.abs(d.x));
        v.set((side + Math.sin(t * 0.3 * d.v + i) * 0.02 + cur.px * 0.03 * d.s) * hw, (rel * 2 - 1) * hh, zc + d.z * 0.8); q0.identity(); Sc.setScalar(Math.max(0.0001, s)); M.compose(v, q0, Sc); fp.setMatrixAt(i, M);
      }); fp.instanceMatrix.needsUpdate = true;
    }

    /* corndog */
    dog.visible = out > 0.005;
    if (dog.visible) {
      const s2 = ((cur.h * 2 * halfH) / 4.6) * 1.04;
      dog.position.set(cur.x * halfW, cur.y * halfH - (1 - out) * halfH * 2.4 + Math.sin(t * 1.1) * 0.05, 0); dog.scale.setScalar(s2 * cur.show);
      dspin = lerp(dspin, S.dogSpin || 0, es);
      dg.position.y = 0.42; dg.rotation.set(0, t * 0.28 + dspin + cur.px * 0.6 + S.drag, 0); dog.rotation.set(0.12 + cur.py * 0.15, 0, -0.24 + (1 - out) * 0.9);
      if (boom < 1) {
        const b0 = boom; boom = Math.min(1, boom + dt * 1.5);
        if (b0 < 0.5 && boom >= 0.5) { coat = nextCoat; paint(); }
        else if (b0 >= 0.5 && coat !== nextCoat && boom >= 1) boom = 0;
        place(boom < 0.5 ? boom * 2 : 1 - ss(0, 1, (boom - 0.5) * 2));
      }
    }
    renderer.render(scene, cam);
  };
  return {
    S, cur, setDrink, setCoat, frame, resize, renderer, coats: COATS,
    tick(now) { const dt = Math.min(0.05, (now - last) / 1000); last = now; frame(dt); },
    snap() { Object.assign(cur, { x: S.x, y: S.y, h: S.h, pour: S.pour, dogIn: S.dogIn, spin: S.spin }); boom = 1; coat = nextCoat; paint(); place(0); kindW = { ...kindT }; liqU.uWipe.value = 1; frame(0.001); },
  };
}
