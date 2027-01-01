import * as THREE from "three";
import type { Theme } from "@/config/story";
import { FOV, type Font } from "./engine";
import { lerp, smooth } from "./math";

const NOISE = `
float h1(vec2 v){return fract(sin(dot(v,vec2(41.31,289.17)))*43758.5453);}
float ns(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fb(vec2 v){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(v);v=v*2.04+7.3;a*=.5;}return s;}
`;

const SKY = NOISE + `
varying vec2 v;
uniform mat4 iP,cW;uniform float m,T,e,sr;uniform vec3 ct,cm,ch,sa,sb;
void main(){
  vec4 k=iP*vec4(v*2.-1.,-1.,1.);
  vec3 D=normalize(mat3(cW[0].xyz,cW[1].xyz,cW[2].xyz)*(k.xyz/k.w));D.y*=m;
  float h=max(D.y,0.),az=atan(D.x,-D.z);
  vec3 o=mix(ch,cm,smoothstep(0.,.26,h));o=mix(o,ct,smoothstep(.16,.72,h));
  vec3 S=vec3(0.,sin(e),-cos(e));float a=acos(clamp(dot(D,S),-1.,1.));
  o+=sb*(.42*exp(-a*4.6)+.24*exp(-max(a-sr,0.)*15.));
  o=mix(o,mix(sb,sa,clamp((D.y-sin(e))/sr*.5+.5,0.,1.)),1.-smoothstep(sr-.0022,sr+.0022,a));
  float n=fb(vec2(az*3.+T*.012,h*24.));
  o=mix(o,mix(o,cm,.8),smoothstep(.54,.74,n)*(1.-smoothstep(.03,.3,h))*.6);
  float r1=.018+.035*fb(vec2(az*3.+4.,1.)),r2=.006+.02*fb(vec2(az*6.+11.,5.));
  o=mix(o,mix(ch,cm,.6)*.42,1.-smoothstep(-.0025,.0025,h-r1));
  o=mix(o,cm*.22,1.-smoothstep(-.002,.002,h-r2));
  gl_FragColor=vec4(o,1.);
}`;

const ROAD = NOISE + `
uniform sampler2D r;uniform vec2 z;uniform vec3 am;uniform float T,hz;varying vec3 w;
float ln(float d,float a,float f){return (1.-smoothstep(a-f,a+f,d))*min(1.,a*1.7/f);}
void main(){
  vec2 u=gl_FragCoord.xy/z;
  float ds=length(w-cameraPosition),si=cameraPosition.y/ds,nr=clamp(13./ds,0.,1.);
  float x=w.x,ax=abs(x),f=fwidth(x)*1.1+.004,fz=fwidth(w.z);
  float rd=1.-smoothstep(8.5-f,8.5+f,ax);
  float gr=mix(.5,ns(w.xz*19.)*.5+ns(w.xz*61.)*.5,nr*nr),big=fb(vec2(x*.32,w.z*.07));
  vec3 al=vec3(.07,.066,.073)*(.55+.75*gr)*(.78+.44*big);
  al=mix(vec3(.032,.028,.026)*(.45+1.1*mix(.5,fb(w.xz*1.7),nr)),al,rd);
  float dz=fract(w.z/9.);
  float dq=mix(smoothstep(0.,.02+fz*.1,dz)*(1.-smoothstep(.4,.42+fz*.1,dz)),.4,clamp(fz*.35,0.,1.));
  float pt=max(ln(abs(ax-7.8),.09,f),ln(ax,.08,f)*dq)*(.55+.45*ns(w.xz*7.));
  al=mix(al,vec3(.55,.52,.47),pt*.9);
  vec3 c=al*am;
  float n1=ns(w.xz*vec2(1.3,.6)+T*.05)-.5;
  float pd=smoothstep(.54,.62,fb(vec2(x*.3+5.,w.z*.11)))*rd,ro=mix(1.,.14,pd);
  vec2 of=vec2(n1*.012+(gr-.5)*.022*ro,(gr-.5)*.018*ro)*nr;
  vec3 rf=vec3(0.);float Wt=0.;
  for(int i=0;i<8;i++){float q=float(i),g=1.-q*.09;
    rf+=texture2D(r,u+of+vec2((h1(u*731.+q)-.5)*.01*ro*nr,-q*.018*ro*(.25+.75*nr))).rgb*g;Wt+=g;}
  rf/=Wt;
  float gz=exp(-si*12.),k=mix(mix(.14,.72,gz)*(.7+.5*big),mix(.42,.95,gz),pd);
  k=mix(.34*exp(-si*42.),k,rd);
  c=mix(c,rf,clamp(k,0.,1.));
  vec3 hc=texture2D(r,vec2(u.x,hz-.012)).rgb;
  float fog=ds*.0052;
  c=mix(c,hc*.8,1.-exp(-fog*fog));
  gl_FragColor=vec4(c,1.);
}`;

function wordCanvas(text: string, font: Font) {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = font(260);
  const m = probe.measureText(text);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight + 12);
  canvas.height = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent + 12);
  const ctx = canvas.getContext("2d")!;
  ctx.font = font(260);
  ctx.fillStyle = "#fff";
  ctx.fillText(text, m.actualBoundingBoxLeft + 6, m.actualBoundingBoxAscent + 6);
  return canvas;
}

export type Hero = ReturnType<typeof createHero>;

export function createHero(canvas: HTMLCanvasElement, font: Font) {
  // Use the exact hex colours, so the 3D sun matches the 2D one
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV.wide, 1.6, 0.05, 1400);
  const time = { value: 2 };

  const skyUniforms = {
    iP: { value: camera.projectionMatrixInverse }, cW: { value: camera.matrixWorld },
    m: { value: 1 }, T: time, e: { value: 0.1 }, sr: { value: 0.16 },
    ct: { value: new THREE.Color() }, cm: { value: new THREE.Color() }, ch: { value: new THREE.Color() },
    sa: { value: new THREE.Color() }, sb: { value: new THREE.Color() },
  };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: skyUniforms, fragmentShader: SKY, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}",
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -20;
  scene.add(sky);

  const mirror = new THREE.WebGLRenderTarget(4, 4);
  const roadUniforms = {
    r: { value: mirror.texture }, z: { value: new THREE.Vector2(1, 1) },
    am: { value: new THREE.Vector3(1, 1, 1) }, T: time, hz: { value: 0.4 },
  };
  const road = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600), new THREE.ShaderMaterial({
    uniforms: roadUniforms, fragmentShader: ROAD,
    vertexShader: "varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
  }));
  road.rotation.x = -Math.PI / 2;
  scene.add(road);

  const world = new THREE.Group(), name = new THREE.Group();
  world.add(name);
  scene.add(world);

  let trash: { dispose: () => void }[] = [];
  let phone = false, field = "#c23320", sunAngle = 0.16;
  let quality = 1, box = { width: 1, height: 1, dpr: 1 };
  const fitBuffers = () => {
    renderer.setPixelRatio(Math.min(box.dpr, phone ? 1.3 : 1.6) * quality);
    renderer.setSize(box.width, box.height, false);
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    mirror.setSize(Math.max(1, size.x >> 1), Math.max(1, size.y >> 1));
    roadUniforms.z.value.copy(size);
  };

  const clearName = () => {
    name.clear();
    trash.forEach((item) => item.dispose());
    trash = [];
  };
  const buildName = () => {
    clearName();
    const put = (text: string, y: number, width: number, fixed?: number) => {
      const source = wordCanvas(text, font), ratio = source.width / source.height;
      const height = fixed ?? width / ratio;
      const map = new THREE.CanvasTexture(source);
      map.anisotropy = 8;
      const geometry = new THREE.PlaneGeometry(height * ratio, height);
      trash.push(map, geometry);
      for (let i = 0; i < 6; i++) {
        const color = i === 5 ? new THREE.Color("#fff3df") : new THREE.Color(field).multiplyScalar(0.28 + i * 0.07);
        const material = new THREE.MeshBasicMaterial({ map, color, transparent: true, alphaTest: 0.4 });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(0, y + height / 2 - 0.05, -0.55 + i * 0.11);
        name.add(mesh);
        trash.push(material);
      }
      return height;
    };
    if (phone) {
      const height = put("PATEL", 0, 7.4);
      put("ARY", height + 0.12, 0, height);
    } else put("ARY PATEL", 0, 14.6);
  };

  const horizon = new THREE.Vector3();
  return {
    resize(width: number, height: number, dpr: number, isPhone: boolean, angle: number) {
      phone = isPhone;
      sunAngle = angle;
      box = { width, height, dpr };
      fitBuffers();
      camera.aspect = width / height;
      buildName();
    },
    setQuality(value: number) {
      quality = value;
      fitBuffers();
    },
    setTheme(theme: Theme) {
      skyUniforms.ct.value.set(theme.top);
      skyUniforms.cm.value.set(theme.mid);
      skyUniforms.ch.value.set(theme.horizon);
      skyUniforms.sa.value.set(theme.sunA);
      skyUniforms.sb.value.set(theme.sunB);
      const h = skyUniforms.ch.value;
      roadUniforms.am.value.set(0.42 + h.r, 0.42 + h.g, 0.42 + h.b);
      field = theme.field;
      buildName();
    },
    /** h: hero progress 0 to 1. intro: sunrise 0 to 1. */
    render(h: number, intro: number, now: number, pointer: number, still: boolean) {
      const sunUp = lerp(0.085, 0.34, smooth(0.1, 0.95, h));
      const y = lerp(1.9, 7.6, smooth(0.04, 0.74, h)) + (still ? 0 : Math.sin(now * 0.6) * 0.03);
      const z = lerp(15, 2, smooth(0, 1, h));
      const pitch = lerp(phone ? -0.06 : 0.075, sunUp, smooth(0.2, 0.78, h));
      camera.fov = phone ? FOV.phone : FOV.wide;
      camera.updateProjectionMatrix();
      camera.position.set(pointer * 1.8 * (1 - smooth(0.1, 0.6, h)), y, z);
      camera.lookAt(0, y + Math.tan(pitch) * 30, z - 30);
      camera.updateMatrixWorld();
      time.value = now;
      skyUniforms.e.value = sunUp;
      skyUniforms.sr.value = sunAngle;
      name.position.y = -6 * (1 - smooth(0, 0.6, intro));
      roadUniforms.hz.value = horizon.set(0, y, z - 6000).project(camera).y * 0.5 + 0.5;
      // First the upside-down world for the wet road, then the real one
      road.visible = false;
      world.scale.y = -1;
      skyUniforms.m.value = -1;
      renderer.setRenderTarget(mirror);
      renderer.render(scene, camera);
      road.visible = true;
      world.scale.y = 1;
      skyUniforms.m.value = 1;
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    },
    dispose() {
      clearName();
      [sky, road].forEach((mesh) => { mesh.geometry.dispose(); mesh.material.dispose(); });
      mirror.dispose();
      renderer.dispose();
    },
  };
}
