import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import * as THREE from "three";
import { createSpaceDestinations } from './spaceDestinations.js';
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createParticleSpacecraft, spacecraftPose } from "./particleSpacecraft.js";

const vertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D sidePhoto;
  uniform sampler2D threeQuarterPhoto;
  uniform sampler2D frontPhoto;
  uniform float progress;
  uniform float aspect;
  uniform float time;
  uniform vec2 pointer;
  uniform vec3 imageAspects;

  float hash(vec2 point) {
    return fract(sin(dot(point, vec2(127.1, 311.7))) * 43758.5453);
  }

  vec2 imageUv(vec2 uv, float imageAspect, float center, float width) {
    float frameHeight = 1.0;
    float frameAspect = aspect * width / frameHeight;
    vec2 mapped = vec2((uv.x - center) / width, uv.y - 0.38);
    if (frameAspect > imageAspect) mapped.x *= frameAspect / imageAspect;
    else mapped.y *= imageAspect / frameAspect;
    return mapped + 0.5;
  }

  vec4 samplePortrait(sampler2D photo, vec2 uv, vec2 shift) {
    uv += shift;
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    float edge = smoothstep(0.0, 0.12, uv.x) * (1.0 - smoothstep(0.90, 1.0, uv.x));
    return vec4(texture2D(photo, uv).rgb, inside * edge);
  }

  void main() {
    float p = progress;
    vec2 uv = vUv;
    float width = aspect < 0.85 ? 1.0 : 0.70;
    float center = aspect < 0.85 ? 0.5 : mix(0.52, 0.34, smoothstep(0.91, 0.985, p));
    vec2 sideUv = imageUv(uv, imageAspects.x, center, width);
    vec2 angleUv = imageUv(uv, imageAspects.y, center, width);
    vec2 frontUv = imageUv(uv, imageAspects.z, center, width);

    float grain = hash(floor(uv * vec2(330.0, 270.0)));
    float assemble = smoothstep(0.91, 0.985, p);
    float fragments = 1.0 - assemble;
    vec2 drift = pointer * 0.006 + vec2(
      sin(uv.y * 80.0 + grain * 6.28 + time * 0.05),
      cos(uv.x * 60.0 + grain * 6.28 - time * 0.04)
    ) * fragments * 0.12;

    vec4 portrait = samplePortrait(sidePhoto, sideUv, drift);
    portrait = mix(portrait, samplePortrait(threeQuarterPhoto, angleUv, drift), smoothstep(0.62, 0.70, p));
    portrait = mix(portrait, samplePortrait(frontPhoto, frontUv, drift), smoothstep(0.73, 0.81, p));

    float reveal = smoothstep(grain - 0.11, grain + 0.11, assemble);
    float leftFade = aspect < 0.85 ? 1.0 : smoothstep(0.04, 0.18, uv.x) * (1.0 - smoothstep(0.52, 0.74, uv.x));
    float vertical = smoothstep(0.04, 0.15, uv.y) * (1.0 - smoothstep(0.94, 1.0, uv.y));
    vec2 stippleUv = floor(uv * vec2(360.0, 360.0));
    float stipple = mix(step(hash(stippleUv), mix(0.58, 0.94, 1.0 - dot(portrait.rgb, vec3(0.299, 0.587, 0.114)))), 1.0, smoothstep(0.55, 0.96, assemble));
    float tone = dot(portrait.rgb, vec3(0.299, 0.587, 0.114));
    float ember = clamp(smoothstep(0.67, 0.97, uv.y) * 0.76 + smoothstep(0.63, 0.93, tone) * 0.24, 0.0, 1.0);
    vec3 ink = mix(vec3(0.36, 0.025, 0.045), vec3(1.0, 0.16, 0.09), clamp(tone * 1.2 + ember * 0.25, 0.0, 1.0));
    // Fine circular samples, not rectangular holes or a solid photograph.
    vec2 q = frontUv + drift;
    vec2 cell = q * vec2(420.0,690.0);
    vec2 local = fract(cell)-0.5;
    vec2 sampleUv = (floor(cell)+0.5)/vec2(420.0,690.0);
    vec3 sampled = texture2D(frontPhoto,sampleUv).rgb;
    float y = sampleUv.y;
    float w = 0.0;
    if(y<0.32) w=0.50;
    else if(y<0.43) w=mix(0.50,0.16,smoothstep(0.32,0.43,y));
    else if(y<0.53) w=mix(0.16,0.21,smoothstep(0.43,0.53,y));
    else if(y<0.66) w=0.23;
    else if(y<0.79) w=0.27;
    else w=0.27*sqrt(max(0.0,1.0-pow((y-0.79)/0.105,2.0)));
    float matte=(1.0-smoothstep(w-0.008,w+0.006,abs(sampleUv.x-0.52)))*(1.0-smoothstep(0.89,0.90,y));
    float assembled=smoothstep(0.55,0.96,assemble);
    float dots=1.0-smoothstep(0.47,0.61,length(local));
    vec3 photoColor=pow(max(sampled,vec3(0.0)),vec3(0.4545));
    float luminance=dot(photoColor,vec3(0.299,0.587,0.114));
    vec3 finalColor=clamp(mix(photoColor,vec3(luminance*1.45,luminance*0.36,luminance*0.30),0.24)*1.22,0.0,1.0);
    float alpha=portrait.a*leftFade*vertical*mix(reveal*stipple*smoothstep(0.025,0.20,tone),matte*dots,assembled);
    gl_FragColor=vec4(mix(ink,finalColor,assembled),alpha);
  }
`;

function createStars(count) {
  let seed = 71;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 3.0 + random() * 14;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = Math.sin(angle) * radius;
    positions[i * 3 + 2] = 2 - random() * 74;
    const ember = random() > 0.77;
    colors.set(ember ? [1, 0.18, 0.09] : [0.42, 0.58, 0.72], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size: 0.04,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return { points: new THREE.Points(geometry, material), geometry, material };
}

function makePointCloud(positions, colors, size = 0.035) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    sizeAttenuation: true,
  });
  return new THREE.Points(geometry, material);
}

function createParticlePlanet(count = 4200, blueColor = 0x78bfff, emberColor = 0xff6347) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const blue = new THREE.Color(blueColor);
  const ember = new THREE.Color(emberColor);
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const radius = Math.sqrt(1 - y * y);
    const angle = goldenAngle * i;
    const wave = Math.sin(angle * 3.2 + y * 19) * Math.cos(angle * 1.8 - y * 8);
    const roughness = 2.35 + wave * 0.045;
    positions.set([Math.cos(angle) * radius * roughness, y * roughness, Math.sin(angle) * radius * roughness], i * 3);
    const color = (wave > 0.68 || (y > 0.42 && Math.sin(angle * 5) > 0.15) ? ember : blue).clone();
    color.multiplyScalar(0.55 + (i % 97) / 194);
    colors.set([color.r, color.g, color.b], i * 3);
  }
  return makePointCloud(positions, colors, 0.038);
}

export function createArcadia(scale) {
  const group=new THREE.Group();group.scale.setScalar(scale);
  const noise=`
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return .55*n(p)+.27*n(p*2.03)+.12*n(p*4.11)+.06*n(p*8.2);}
  float terrain(vec3 p){return fb(p*3.8+vec3(fb(p*5.),fb(p*5.+7.),fb(p*5.-3.))*1.9);}
  `;
  const vertex=`varying vec3 vP,vN;void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const surface=new THREE.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{time:{value:0},alpha:{value:1}},
  vertexShader:`varying vec3 vP,vN;${noise} void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);float e=max(0.,terrain(vP)-.49);gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*e*.32,1.);}`,
  fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
  void main(){vec3 p=normalize(vP),normal=normalize(vN),sun=normalize(vec3(-.65,.55,1.));
  float e=terrain(p),land=smoothstep(.47,.50,e),detail=fb(p*42.);
  vec3 ocean=mix(vec3(.008,.045,.17),vec3(.025,.65,.58),smoothstep(.24,.49,e));
  ocean+=vec3(.025,.13,.16)*sin(fb(p*22.+vec3(time*.025,0.,0.))*42.);
  vec3 ground=mix(vec3(.30,.075,.22),vec3(.91,.39,.57),detail);
  ground=mix(ground,vec3(.44,.30,.72),smoothstep(.58,.73,e));
  ground=mix(ground,vec3(.91,.82,.98),smoothstep(.71,.83,e));
  float day=.16+.84*max(0.,dot(normal,sun));
  vec3 c=mix(ocean,ground,land)*day;
  float coast=1.-smoothstep(.004,.022,abs(e-.48));
  c+=vec3(.12,.42,.35)*coast*.55;
  float spec=pow(max(0.,dot(reflect(-sun,normal),vec3(0,0,1))),42.);
  c+=vec3(.55,.85,.95)*spec*(1.-land)*.65;
  c+=vec3(.20,.08,.42)*pow(1.-max(0.,normal.z),3.);
  gl_FragColor=vec4(c,alpha);
  #include <colorspace_fragment>
  }`});
  const globe=new THREE.Mesh(new THREE.SphereGeometry(2.35,96,64),surface);globe.renderOrder=1;group.add(globe);
  const clouds=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},alpha:{value:1}},vertexShader:vertex,
  fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
  void main(){vec3 q=normalize(vP)*7.+vec3(time*.027,0.,-time*.018);
  float f=fb(q+vec3(fb(q*1.5),fb(q*1.5+5.),fb(q*1.5-5.))*3.);
  float a=smoothstep(.49,.72,f);vec3 c=mix(vec3(.45,.26,.75),vec3(.98,.79,.94),smoothstep(.52,.78,f));
  float light=.25+.75*max(0.,dot(normalize(vN),normalize(vec3(-.65,.55,1.))));
  gl_FragColor=vec4(c*light,a*.72*alpha);
  #include <colorspace_fragment>
  }`});
  const cloud=new THREE.Mesh(new THREE.SphereGeometry(2.42,64,48),clouds);cloud.renderOrder=2;group.add(cloud);
  const air=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},alpha:{value:1}},vertexShader:vertex,
  fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;void main(){float rim=pow(1.-max(0.,normalize(vN).z),3.5);gl_FragColor=vec4(.48,.22,.88,rim*.55*alpha);}`});
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(2.48,64,48),air);atmosphere.renderOrder=3;group.add(atmosphere);
  group.userData.arcadia=[surface,clouds,air];return group;
}

export function createEquinox(scale) {
  const group=new THREE.Group();group.scale.setScalar(scale);
  const noise=`
  float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
  float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fb(vec3 p){return .55*n(p)+.27*n(p*2.03)+.12*n(p*4.11)+.06*n(p*8.2);}
  float divide(vec3 p){return dot(p,normalize(vec3(.92,.35,.12)))+(fb(p*5.)-.5)*.32;}
  `;
  const vertex=`varying vec3 vP,vN;void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const surface=new THREE.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{time:{value:0},alpha:{value:1}},
  vertexShader:`varying vec3 vP,vN;${noise}
  void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);float e=fb(vP*12.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*max(0.,e-.45)*.23,1.);}`,
  fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
  void main(){vec3 p=normalize(vP),normal=normalize(vN),sun=normalize(vec3(-.35,.6,1.));
  float d=divide(p),hot=smoothstep(-.075,.075,d),terrain=fb(p*8.),detail=fb(p*43.);
  vec3 q=p*13.+vec3(fb(p*8.),fb(p*8.+5.),fb(p*8.-5.))*2.4;
  float ridge=abs(sin(fb(q)*43.));
  float cracks=1.-smoothstep(.055,.20,ridge);
  float molten=smoothstep(.48,.67,fb(p*5.+vec3(time*.025,0.,0.)));
  float day=.16+.84*max(0.,dot(normal,sun));
  vec3 ice=mix(vec3(.018,.10,.24),vec3(.68,.86,.98),smoothstep(.33,.72,terrain));
  ice+=vec3(.03,.24,.42)*cracks;
  ice=mix(ice,vec3(.83,.92,1.),smoothstep(.63,.82,detail)*.65);
  vec3 rock=mix(vec3(.016,.008,.012),vec3(.18,.075,.035),detail);
  float lava=max(cracks*.85,molten*.75);
  vec3 fire=mix(vec3(.85,.025,.002),vec3(1.,.52,.025),smoothstep(.35,.95,lava));
  float pulse=.85+.15*sin(time*1.2+terrain*24.);
  vec3 c=mix(ice,rock,hot)*day+fire*lava*hot*pulse;
  float seam=exp(-abs(d)*22.);
  c+=vec3(.32,.19,.15)*seam*(.4+.6*detail);
  float rim=pow(1.-max(0.,normal.z),3.);
  c+=mix(vec3(.04,.25,.60),vec3(.55,.055,.008),hot)*rim;
  gl_FragColor=vec4(c,alpha);
  #include <colorspace_fragment>
  }`});
  const globe=new THREE.Mesh(new THREE.SphereGeometry(2.35,96,64),surface);globe.renderOrder=1;group.add(globe);
  const storm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},alpha:{value:1}},vertexShader:vertex,
  fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
  void main(){vec3 p=normalize(vP);float d=divide(p);vec3 q=p*8.+vec3(time*.035,-time*.018,0.);
  float f=fb(q+vec3(fb(q*1.5),fb(q*1.5+5.),fb(q*1.5-5.))*3.);
  float seam=exp(-abs(d)*7.);float a=smoothstep(.48,.72,f)*(.25+.75*seam);
  vec3 c=mix(vec3(.70,.83,.95),vec3(.40,.17,.09),smoothstep(-.1,.1,d));
  c=mix(c,vec3(.85,.78,.70),seam*.65);
  float light=.25+.75*max(0.,dot(normalize(vN),normalize(vec3(-.35,.6,1.))));
  gl_FragColor=vec4(c*light,a*.72*alpha);
  #include <colorspace_fragment>
  }`});
  const cloud=new THREE.Mesh(new THREE.SphereGeometry(2.43,64,48),storm);cloud.renderOrder=2;group.add(cloud);
  const air=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},alpha:{value:1}},vertexShader:vertex,
  fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
  void main(){float hot=smoothstep(-.15,.15,divide(normalize(vP)));float rim=pow(1.-max(0.,normalize(vN).z),3.5);gl_FragColor=vec4(mix(vec3(.12,.48,1.),vec3(1.,.18,.025),hot),rim*.60*alpha);}`});
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(2.49,64,48),air);atmosphere.renderOrder=3;group.add(atmosphere);
  group.userData.equinox=[surface,storm,air];return group;
}

export function createBloodmoon(scale) {
  const group=new THREE.Group();group.scale.setScalar(scale);
  const noise=`
    float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){return .55*n(p)+.27*n(p*2.03)+.12*n(p*4.11)+.06*n(p*8.2);}
    float terrain(vec3 p){return fb(p*3.6+vec3(fb(p*5.),fb(p*5.+7.),fb(p*5.-3.))*1.7);}
  `;
  const vertex=`varying vec3 vP,vN;void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const surface=new THREE.ShaderMaterial({transparent:true,depthWrite:true,uniforms:{time:{value:0},alpha:{value:1}},
    vertexShader:`varying vec3 vP,vN;${noise}
    void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);float e=max(0.,terrain(vP)-.51);gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*e*.25,1.);}`,
    fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
    void main(){vec3 p=normalize(vP),normal=normalize(vN),sun=normalize(vec3(-.65,.55,1.));
    float height=terrain(p),land=smoothstep(.49,.52,height);
    vec3 q=p*13.+vec3(time*.035,-time*.018,0.);
    float flow=fb(q+vec3(fb(q*1.4),fb(q*1.4+4.),fb(q*1.4-7.))*2.8);
    float current=sin(flow*39.+time*.28);
    vec3 sea=mix(vec3(.075,.001,.008),vec3(.72,.012,.055),smoothstep(.29,.69,flow));
    sea+=vec3(.16,.012,.025)*smoothstep(.65,1.,current);
    float rock=fb(p*45.);
    vec3 crust=mix(vec3(.009,.007,.012),vec3(.12,.075,.08),rock);
    crust+=vec3(.17,.10,.10)*smoothstep(.65,.82,height);
    float coast=1.-smoothstep(.005,.024,abs(height-.505));
    float day=max(0.,dot(normal,sun));
    vec3 c=mix(sea,crust,land)*(.15+.85*day);
    c+=vec3(.40,.015,.035)*coast*.6;
    float spec=pow(max(0.,dot(reflect(-sun,normal),vec3(0,0,1))),38.);
    c+=vec3(.8,.28,.32)*spec*(1.-land)*.65;
    c+=vec3(.35,.012,.035)*pow(1.-max(0.,normal.z),3.);
    gl_FragColor=vec4(c,alpha);
    #include <colorspace_fragment>
    }`});
  const globe=new THREE.Mesh(new THREE.SphereGeometry(2.35,96,64),surface);globe.renderOrder=1;group.add(globe);
  const clouds=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},alpha:{value:1}},vertexShader:vertex,
    fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
    void main(){vec3 p=normalize(vP);vec3 q=p*7.+vec3(time*.023,0.,-time*.014);
    float f=fb(q+vec3(fb(q*1.5),fb(q*1.5+5.),fb(q*1.5-5.))*2.8);
    float a=smoothstep(.54,.73,f);float light=.20+.80*max(0.,dot(normalize(vN),normalize(vec3(-.65,.55,1.))));
    gl_FragColor=vec4(vec3(.72,.66,.69)*light,a*.66*alpha);
    #include <colorspace_fragment>
    }`});
  const cloudMesh=new THREE.Mesh(new THREE.SphereGeometry(2.41,64,48),clouds);cloudMesh.renderOrder=2;group.add(cloudMesh);
  const air=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},alpha:{value:1}},vertexShader:vertex,
    fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;void main(){float rim=pow(1.-max(0.,normalize(vN).z),3.5);gl_FragColor=vec4(.85,.045,.12,rim*.55*alpha);}`});
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(2.47,64,48),air);atmosphere.renderOrder=3;group.add(atmosphere);
  group.userData.bloodmoon=[surface,clouds,air];return group;
}

export function createPandora(scale) {
  const group = createTravelPlanet(scale, 0x64cfff, 0x57e5ac, 0x79cfff);
  for (const child of [...group.children]) {
    group.remove(child); child.geometry.dispose(); child.material.dispose();
  }
  const noise = `
    float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
    float fb(vec3 p){return .54*n(p)+.27*n(p*2.03)+.13*n(p*4.11)+.06*n(p*8.2);}
    float terrain(vec3 p){return fb(p*3.1+vec3(fb(p*4.2),fb(p*4.2+7.),fb(p*4.2-3.))*1.8);}
  `;
  const vertex = `varying vec3 vP,vN; ${noise}
    void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);
    float elevation=max(0.,terrain(vP)-.49);
    vec3 pos=position+normal*elevation*.32;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}`;
  const surface = new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0},alpha:{value:1}},
    vertexShader:vertex,
    fragmentShader:`uniform float time,alpha;varying vec3 vP,vN; ${noise}
    void main(){
      vec3 p=normalize(vP),normal=normalize(vN),sun=normalize(vec3(-.65,.45,1.));
      float height=terrain(p),land=smoothstep(.475,.505,height);
      float detail=fb(p*37.),ridge=1.-abs(2.*fb(p*18.)-1.);
      vec3 ocean=mix(vec3(.005,.035,.12),vec3(.015,.48,.46),smoothstep(.28,.49,height));
      ocean+=vec3(.02,.08,.10)*sin(fb(p*23.+time*.025)*35.);
      vec3 forest=mix(vec3(.012,.12,.075),vec3(.14,.43,.22),detail);
      forest=mix(forest,vec3(.25,.29,.31),smoothstep(.60,.76,height)*ridge);
      forest=mix(forest,vec3(.55,.73,.78),smoothstep(.73,.84,height));
      float day=max(0.,dot(normal,sun));
      float glow=pow(max(0.,sin(fb(p*28.)*75.+time*.6)),12.)*land;
      vec3 c=mix(ocean,forest,land)*(.12+.88*day);
      c+=vec3(.025,.75,1.)*glow*(.15+.85*(1.-day));
      float spec=pow(max(0.,dot(reflect(-sun,normal),vec3(0,0,1))),45.);
      c+=vec3(.35,.65,.75)*spec*(1.-land)*.65;
      c+=vec3(.02,.18,.35)*pow(1.-max(0.,normal.z),3.);
      gl_FragColor=vec4(c,alpha);
      #include <colorspace_fragment>
    }`
  });
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(2.35,96,64),surface);
  mesh.scale.setScalar(scale);mesh.renderOrder=1;group.add(mesh);
  const shellVertex=`varying vec3 vP,vN;void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
  const clouds=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0},alpha:{value:1}},
    vertexShader:shellVertex,
    fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;${noise}
    void main(){vec3 p=normalize(vP);float t=time*.018;
    vec3 q=p*6.+vec3(t,0.,-t);
    float cloud=fb(q+vec3(fb(q*1.5),fb(q*1.5+5.),fb(q*1.5-5.))*2.5);
    float a=smoothstep(.51,.69,cloud);
    float light=.24+.76*max(0.,dot(normalize(vN),normalize(vec3(-.65,.45,1.))));
    gl_FragColor=vec4(vec3(.65,.85,1.)*light,a*.68*alpha);
    #include <colorspace_fragment>
    }`
  });
  const cloudMesh=new THREE.Mesh(new THREE.SphereGeometry(2.41,64,48),clouds);
  cloudMesh.scale.setScalar(scale);cloudMesh.renderOrder=2;group.add(cloudMesh);
  const atmosphere=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{time:{value:0},alpha:{value:1}},vertexShader:shellVertex,
    fragmentShader:`uniform float time,alpha;varying vec3 vP,vN;
    void main(){vec3 p=normalize(vP);float rim=pow(1.-max(0.,normalize(vN).z),3.);
    float aurora=exp(-pow((abs(p.y)-.78)*18.,2.))*(.45+.55*sin(atan(p.z,p.x)*17.+time*.7+sin(p.x*24.)));
    gl_FragColor=vec4(vec3(.08,.48,1.)*rim+vec3(.08,1.,.55)*aurora*.65,(rim*.55+aurora*.3)*alpha);}
    `
  });
  const air=new THREE.Mesh(new THREE.SphereGeometry(2.48,64,48),atmosphere);
  air.scale.setScalar(scale);air.renderOrder=3;group.add(air);
  group.userData.pandora=[surface,clouds,atmosphere];
  return group;
}

export function createInkfall(scale) {
  const group = createTravelPlanet(scale, 0xffffff, 0x222222, 0xc9c9c9);
  // Replace only the surface and wireframe; keep the original ring geometry.
  for (const child of group.children.slice(0, 2)) {
    group.remove(child);
    child.geometry.dispose();
    child.material.dispose();
  }
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { time: { value: 0 }, alpha: { value: 1 } },
    vertexShader: `
      varying vec3 vP; varying vec3 vN;
      void main(){vP=normalize(position);vN=normalize(normalMatrix*normal);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader: `
      uniform float time,alpha; varying vec3 vP,vN;
      float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float noise3(vec3 p){
        vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
      }
      float fb(vec3 p){return .55*noise3(p)+.28*noise3(p*2.03)+.12*noise3(p*4.11)+.05*noise3(p*8.2);}
      void main(){
        vec3 p=normalize(vP)*3.4;
        float t=time*.075;
        vec3 q=vec3(fb(p+vec3(t,0.,2.)),fb(p+vec3(5.,-t,0.)),fb(p+vec3(0.,3.,t)));
        vec3 w=p+q*3.8;
        float f=fb(w+vec3(fb(w+1.7),fb(w-2.3),fb(w+4.1))*2.4);
        float ink=smoothstep(.43,.53,f);
        float filaments=1.-smoothstep(.008,.035,abs(f-.49));
        vec3 c=mix(vec3(.94),vec3(.012),ink);
        c=mix(c,vec3(.36),filaments*.35);
        vec3 n=normalize(vN);
        float light=.35+.65*max(0.,dot(n,normalize(vec3(-.5,.7,1.))));
        float rim=pow(1.-max(0.,n.z),3.);
        c=c*light+vec3(.16)*rim;
        gl_FragColor=vec4(c,alpha);
        #include <colorspace_fragment>
      }
    `
  });
  const surface=new THREE.Mesh(new THREE.SphereGeometry(2.35,64,48),material);
  surface.scale.setScalar(scale);
  group.add(surface);
  group.userData.inkfall=material;
  return group;
}

function createTravelPlanet(scale, blueColor, emberColor, ringColor) {
  const group = new THREE.Group();
  const particleSurface = createParticlePlanet(3200, blueColor, emberColor);
  particleSurface.scale.setScalar(scale);
  group.add(particleSurface);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.34, 3),
    new THREE.MeshBasicMaterial({ color: blueColor, wireframe: true, transparent: true, opacity: 0.24 }),
  );
  core.scale.setScalar(scale);
  group.add(core);

  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(2.30, 40, 40),
    new THREE.MeshBasicMaterial({ color: blueColor, transparent: true, opacity: 0.12, side: THREE.BackSide }),
  );
  atmosphere.scale.setScalar(scale);
  group.add(atmosphere);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.18 * scale, 0.018, 5, 160),
    new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.68 }),
  );
  ring.rotation.set(0.68, 0.18, -0.16);
  group.add(ring);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.48 * scale, 0.008, 4, 160),
    new THREE.MeshBasicMaterial({ color: blueColor, transparent: true, opacity: 0.25 }),
  );
  outerRing.rotation.set(0.68, 0.18, -0.16);
  group.add(outerRing);
  return group;
}

function setSceneOpacity(root, amount) {
  root.traverse((item) => {
    if (!item.material) return;
    const materials = Array.isArray(item.material) ? item.material : [item.material];
    materials.forEach((material) => {
      if (material.userData.baseOpacity === undefined) material.userData.baseOpacity = material.opacity;
      material.opacity = material.userData.baseOpacity * amount;
    });
  });
}

function smoothWindow(progress, start, end, fade = 0.05) {
  const entering = THREE.MathUtils.smoothstep(progress, start, start + fade);
  const leaving = 1 - THREE.MathUtils.smoothstep(progress, end - fade, end);
  return entering * leaving;
}

const cameraStops = [
  { p: 0.00, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0, fov: 50 },
  { p: 0.09, x: 0, y: 0, z: 10, tx: 0, ty: 0, tz: -6, roll: 0, fov: 50 },
  { p: 0.17, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014, fov: 43 },
  { p: 0.25, x: -1.1, y: 0.5, z: 2, tx: 2.7, ty: 0.1, tz: -12, roll: -0.014, fov: 43 },
  { p: 0.34, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012, fov: 51 },
  { p: 0.43, x: 1.1, y: -0.3, z: -8, tx: -1.0, ty: 0, tz: -22, roll: 0.012, fov: 51 },
  { p: 0.52, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018, fov: 44 },
  { p: 0.61, x: -0.8, y: 0.5, z: -20, tx: 0, ty: 0.4, tz: -33, roll: -0.018, fov: 44 },
  { p: 0.70, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012, fov: 51 },
  { p: 0.78, x: 0.7, y: 0.2, z: -31, tx: 0, ty: 0, tz: -42, roll: 0.012, fov: 51 },
  { p: 0.88, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0, fov: 45 },
  { p: 1.00, x: 0, y: 0.1, z: -42, tx: 0, ty: 0, tz: -51, roll: 0, fov: 45 },
];

function catmullRom(a, b, c, d, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
}

function cameraAt(progress) {
  let index = 0;
  while (index < cameraStops.length - 1 && progress > cameraStops[index + 1].p) index += 1;
  if (index === cameraStops.length - 1) {
    const last = cameraStops[index];
    return { position: new THREE.Vector3(last.x, last.y, last.z), target: new THREE.Vector3(last.tx, last.ty, last.tz), roll: last.roll, fov: last.fov };
  }
  const a = cameraStops[index];
  const b = cameraStops[index + 1];
  const linear = THREE.MathUtils.clamp((progress - a.p) / Math.max(b.p - a.p, 0.0001), 0, 1);
  const t = THREE.MathUtils.smoothstep(linear, 0, 1);
  const before = cameraStops[Math.max(0, index - 1)];
  const after = cameraStops[Math.min(cameraStops.length - 1, index + 2)];
  const mix = (key) => Math.abs(b[key] - a[key]) < 0.0001 ? a[key] : catmullRom(before[key], a[key], b[key], after[key], t);
  return {
    position: new THREE.Vector3(mix("x"), mix("y"), mix("z")),
    target: new THREE.Vector3(mix("tx"), mix("ty"), mix("tz")),
    roll: THREE.MathUtils.clamp(mix("roll"), -0.035, 0.035),
    fov: THREE.MathUtils.clamp(mix("fov"), 42, 52),
  };
}


// NASA/Michael D. Carbajal EMU surface, sampled into particles only.
function createParticleAstronaut(compact) {
  const group=new THREE.Group();group.visible=false;
  const geometry=new THREE.BufferGeometry();
  const material=new THREE.ShaderMaterial({vertexColors:true,transparent:true,depthWrite:false,uniforms:{alpha:{value:0},spread:{value:0},pixelRatio:{value:1}},vertexShader:`
    attribute float aSeed; uniform float spread,pixelRatio; varying vec3 tint; varying float detail;
    void main(){tint=color;detail=aSeed;vec3 q=position+normalize(position+vec3(.01))*spread*(.3+aSeed*2.5);vec4 mv=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(16./max(1.,-mv.z),1.05,2.65)*pixelRatio;}
  `,fragmentShader:`
    uniform float alpha;varying vec3 tint;varying float detail;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(tint,alpha*(.70+.30*detail)*(1.-smoothstep(.23,.5,d)));
    #include <colorspace_fragment>
    }`});
  const points=new THREE.Points(geometry,material);points.frustumCulled=false;group.add(points);
  let ready=false,disposed=false;
  const bake=(gltf)=>{
    if(disposed)return;
    const root=gltf.scene;root.updateMatrixWorld(true);
    const bounds=new THREE.Box3().setFromObject(root),center=bounds.getCenter(new THREE.Vector3()),size=bounds.getSize(new THREE.Vector3());
    const scale=8/Math.max(size.y,size.x,size.z,.001);
    const surfaces=[];let area=0;
    root.traverse(m=>{if(!m.isMesh||!m.geometry.attributes.position)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrixWorld);const p=g.attributes.position,A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3();let weight=0;for(let i=0;i+2<p.count;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1);C.fromBufferAttribute(p,i+2);weight+=B.sub(A).cross(C.sub(A)).length()*.5;}if(weight>0){area+=weight;surfaces.push({g,weight});}else g.dispose();});
    let seed=193;const rand=()=>{seed=seed*16807%2147483647;return(seed-1)/2147483646;};
    const xyz=[],rgb=[],details=[],v=new THREE.Vector3(),normal=new THREE.Vector3(),blue=new THREE.Color('#487cc1'),gold=new THREE.Color('#e6b432'),red=new THREE.Color('#e15c50');
    for(const {g,weight} of surfaces){const mesh=new THREE.Mesh(g);const sampler=new MeshSurfaceSampler(mesh).setRandomGenerator(rand).build();const n=Math.round((compact?65000:180000)*weight/area);for(let i=0;i<n;i++){sampler.sample(v,normal);v.sub(center).multiplyScalar(scale);xyz.push(v.x,v.y,v.z);const heat=THREE.MathUtils.smoothstep(-v.x-v.y*.65,-.8,3);const light=.65+.35*Math.abs(normal.dot(new THREE.Vector3(-.4,.7,.6).normalize()));const c=blue.clone().lerp(red,heat*.8).lerp(gold,heat**3).multiplyScalar(light*(.95+rand()*.25));rgb.push(c.r,c.g,c.b);details.push(rand());}g.dispose();mesh.material.dispose();}
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));geometry.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));geometry.setAttribute('aSeed',new THREE.Float32BufferAttribute(details,1));ready=xyz.length>0;
    root.traverse(m=>{if(m.isMesh){m.geometry.dispose();for(const mat of (Array.isArray(m.material)?m.material:[m.material])){for(const value of Object.values(mat))if(value?.isTexture)value.dispose();mat.dispose();}}});
  };
  const decoder=new DRACOLoader().setDecoderPath('/draco/');
  const loader=new GLTFLoader().setDRACOLoader(decoder);
  loader.load('/models/astronaut-emu.glb',gltf=>{try{bake(gltf);}finally{decoder.dispose();}},undefined,e=>{decoder.dispose();console.error('Local astronaut model unavailable',e);});
  return {group,get ready(){return ready;},cancel(){disposed=true;},update(p,aspect,reduced,fov,pixelRatio){
    const t=THREE.MathUtils.clamp((p-.64)/.06,0,1),enter=THREE.MathUtils.smoothstep(t,0,.12),exit=THREE.MathUtils.smoothstep(t,.88,1);
    group.visible=ready&&p>.64&&p<.70;material.uniforms.alpha.value=enter*(1-exit);material.uniforms.spread.value=reduced?0:(1-enter)*.35+exit*2.2;material.uniforms.pixelRatio.value=pixelRatio;
    // Fixed physical size: perspective, not compensating scale, drives the flyby.
    const approach=THREE.MathUtils.smoothstep(t,0,.28);
    const flyby=THREE.MathUtils.smoothstep(t,.78,1);
    const orbitDepth=Math.max(16, 13 / (2*Math.tan(fov*Math.PI/360)*Math.min(1,aspect)*.78));
    const depth=reduced?orbitDepth:THREE.MathUtils.lerp(THREE.MathUtils.lerp(72,orbitDepth,approach),3.2,flyby);
    const turn=THREE.MathUtils.smoothstep(t,.28,.78);
    const half=depth*Math.tan(fov*Math.PI/360);
    const side=aspect<1?.04:.20;
    group.position.set(half*aspect*side+ (reduced?0:THREE.MathUtils.smoothstep(t,.65,1)*2.6),0,-depth);
    group.scale.setScalar(aspect<1?1.15:1.45);
    group.rotation.set(reduced?0:.12-.16*t,reduced?-.55:-.55+Math.PI*2*turn,reduced?-.18:-.25+.14*t);
  }};
}

export function createJourneyScene(canvas, onAssetError = () => {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 720 ? 1.25 : 1.6));
  renderer.setClearColor(0x030406, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07090e, 0.012);
  const camera = new THREE.PerspectiveCamera(49, 1, 0.1, 140);
  camera.position.set(0, 0, 10);



  scene.add(new THREE.HemisphereLight(0xbddcff, 0x15151c, 2.0));
  const keyLight = new THREE.DirectionalLight(0xffe7d4, 2.1);
  keyLight.position.set(-3, 5, 6);
  scene.add(keyLight);

  const starfield = createStars(window.innerWidth < 720 ? 1500 : 3000);
  scene.add(starfield.points);

  // Camera-relative dotted depth gates: scroll moves the viewer through
  // concentric rings without changing the world camera or encounters.
  const loopGroup = new THREE.Group();
  const loopCount = 7;
  const loopSpacing = 5.5;
  const loopDots = 104;
  const loopPositions = new Float32Array(loopDots * 3);
  for (let i = 0; i < loopDots; i++) {
    const angle = i / loopDots * Math.PI * 2;
    loopPositions.set([Math.cos(angle) * 4.5, Math.sin(angle) * 4.5, 0], i * 3);
  }
  const loopGeometry = new THREE.BufferGeometry();
  loopGeometry.setAttribute("position", new THREE.BufferAttribute(loopPositions, 3));
  for (let i = 0; i < loopCount; i++) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        alpha: { value: 0 },
        pixelRatio: { value: renderer.getPixelRatio() },
        tint: { value: new THREE.Color(0xff5034) },
      },
      vertexShader: `
        uniform float pixelRatio;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(3.0 + 12.0 / max(1.0, -mv.z), 3.0, 5.5) * pixelRatio;
        }
      `,
      fragmentShader: `
        uniform float alpha;
        uniform vec3 tint;
        void main() {
          float dotMask = 1.0 - smoothstep(0.34, 0.5, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(tint, alpha * dotMask);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
    });
    const ring = new THREE.Points(loopGeometry, material);
    ring.frustumCulled = false;
    loopGroup.add(ring);
  }
  camera.add(loopGroup);
  const debris = new THREE.Group();
  let rockSeed = 813;
  const rockRandom = () => { rockSeed = rockSeed * 16807 % 2147483647; return (rockSeed-1)/2147483646; };
  const cold = new THREE.Color('#487cc1'), hot = new THREE.Color('#e69a42');
  for (let i=0;i<18;i++) {
    const giant = i >= 12 && i < 15;
    const xyz=[], rgb=[];
    const shape = new THREE.IcosahedronGeometry(1,giant ? 2 : 1);
    const v=shape.attributes.position;
    const tint=new THREE.Color();
    const deform=(x,y,z)=> {
      const r=0.85+0.23*Math.sin(x*4+y*3+i)+0.14*Math.cos(z*6-y*4+i)+(giant?0.065*Math.sin(x*13+y*9-z*11+i):0);
      return [x*r,y*r*(0.62+i%3*0.12),z*r*0.83];
    };
    for(let k=0;k<v.count;k+=3){
      const a=deform(v.getX(k),v.getY(k),v.getZ(k));
      const b=deform(v.getX(k+1),v.getY(k+1),v.getZ(k+1));
      const c=deform(v.getX(k+2),v.getY(k+2),v.getZ(k+2));
      for(let n=0;n<(giant ? (window.innerWidth < 720 ? 26 : 58) : (window.innerWidth < 720 ? 28 : 48));n++){
        const u=Math.sqrt(rockRandom()), w=rockRandom();
        const x=a[0]*(1-u)+b[0]*u*(1-w)+c[0]*u*w;
        const y=a[1]*(1-u)+b[1]*u*(1-w)+c[1]*u*w;
        const z=a[2]*(1-u)+b[2]*u*(1-w)+c[2]*u*w;
        xyz.push(x,y,z);
        tint.copy(cold).lerp(hot,THREE.MathUtils.smoothstep(x+y*0.5,-0.1,0.65)).multiplyScalar(0.55+rockRandom()*0.45);
        rgb.push(tint.r,tint.g,tint.b);
      }
    }
    shape.dispose();
    const rock=makePointCloud(xyz,rgb,giant ? 0.012 : 0.018);
    rock.scale.setScalar(giant ? [3.1, 3.8, 2.8][i-12] : 0.48+(i%5)*0.23);
    rock.userData.giant = giant;
    debris.add(rock);
  }
  camera.add(debris);

  const worldSpecs = [
    { x: 2.7, y: 0.15, z: -12.5, size: 1.0, blue: 0x78bfff, ember: 0xff6347, ring: 0xff6748, start: 0.06, end: 0.34 },
    { x: 2.65, y: 0.35, z: -25.5, size: 0.82, blue: 0x8ad8ff, ember: 0xff8b53, ring: 0x88d7ff, start: 0.27, end: 0.52 },
    { x: 1.9, y: -0.25, z: -36.7, size: 1.1, blue: 0x728fff, ember: 0xff6848, ring: 0xff7152, start: 0.45, end: 0.70 },
    { x: -1.95, y: 0.45, z: -47.8, size: 0.76, blue: 0x75d4cc, ember: 0xffb35e, ring: 0x83d7cf, start: 0.62, end: 0.89 },
    { x: 2.35, y: 0.1, z: -57.8, size: 1.04, blue: 0x9ab7ff, ember: 0xff6848, ring: 0xff7352, start: 0.78, end: 1.04 },
  ];
  const worlds = worldSpecs.map((spec, index) => {
    const group = index === 0 ? createInkfall(spec.size) : index === 1 ? createPandora(spec.size) : index === 2 ? createBloodmoon(spec.size) : index === 3 ? createArcadia(spec.size) : index === 4 ? createEquinox(spec.size) : createTravelPlanet(spec.size, spec.blue, spec.ember, spec.ring);
    group.position.set(spec.x, spec.y, spec.z);
    group.rotation.set(0.12 * (index % 2), 0, 0.1 * index);
    scene.add(group);
    return { group, spec };
  });

  // Four short, scroll-scrubbed appearances keep the ship in the active camera view.
  const travelWindows = [
    { start: 0.25, end: 0.34 },
    { start: 0.43, end: 0.52 },
    { start: 0.61, end: 0.70 },
    { start: 0.78, end: 0.88 },
  ];

  const ship = createParticleSpacecraft(window.innerWidth < 720);
  camera.add(ship.group);
  const astronaut=createParticleAstronaut(window.innerWidth<720);
  camera.add(astronaut.group);
  const destinations = createSpaceDestinations(window.innerWidth < 720);
  camera.add(destinations.group);
  scene.add(camera);

  const avatarStage = new THREE.Group();
  avatarStage.position.set(0, -1.8, -55.4);
  avatarStage.visible = true;
  scene.add(avatarStage);

  const gltfLoader = new GLTFLoader();
  let mixer = null;
  let avatarAction = null;
  let previousAnimationTime = 0;
  gltfLoader.load(
    "/models/avatar_walking_final.glb",
    (gltf) => {
      const avatar = gltf.scene;
      avatar.traverse((item) => {
        if (item.isMesh) {
          item.castShadow = true;
          item.receiveShadow = true;
          if (item.material) {
            item.material.transparent = true;
            item.material.depthWrite = false;
          }
        }
      });
      const bounds = new THREE.Box3().setFromObject(avatar);
      const size = bounds.getSize(new THREE.Vector3());
      const height = Math.max(size.y, 0.001);
      avatar.scale.setScalar(3.8 / height);
      bounds.setFromObject(avatar);
      avatar.position.y -= bounds.min.y;
      avatarStage.add(avatar);
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(avatar);
        avatarAction = mixer.clipAction(gltf.animations[0]);
        avatarAction.play();
      }
    },
    undefined,
    () => {},
  );

  const uniforms = {
    sidePhoto: { value: null },
    threeQuarterPhoto: { value: null },
    frontPhoto: { value: null },
    progress: { value: 0 },
    aspect: { value: 1 },
    time: { value: 0 },
    pointer: { value: new THREE.Vector2() },
    imageAspects: { value: new THREE.Vector3(1, 1, 1) },
  };
  const portraitMaterial = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const portraitPlane = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), portraitMaterial);
  portraitPlane.frustumCulled = false;
  portraitPlane.renderOrder = 10;
  scene.add(portraitPlane);

  let disposed = false;
  const textureLoader = new THREE.TextureLoader();
  Promise.all([
    textureLoader.loadAsync("/images/portrait-side.png"),
    textureLoader.loadAsync("/images/portrait-three-quarter.png"),
    textureLoader.loadAsync("/images/portrait-front.png"),
  ]).then((loaded) => {
    if (disposed) {
      loaded.forEach((texture) => texture.dispose());
      return;
    }
    loaded.forEach((texture) => { texture.colorSpace = THREE.SRGBColorSpace; });
    uniforms.imageAspects.value.set(...loaded.map((texture) => texture.image.width / texture.image.height));
    uniforms.sidePhoto.value = loaded[0];
    uniforms.threeQuarterPhoto.value = loaded[1];
    uniforms.frontPhoto.value = loaded[2];
  }).catch(onAssetError);

  const resize = (width, height) => {
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    camera.updateProjectionMatrix();
    uniforms.aspect.value = width / Math.max(height, 1);
  };

  let lastFrame = [0, { x: 0, y: 0 }, 0, false];
  const draw = (progress, pointer = { x: 0, y: 0 }, time = 0, reducedMotion = false) => {
    lastFrame = [progress, { ...pointer }, time, reducedMotion];
    const p = THREE.MathUtils.clamp(progress, 0, 1);
    uniforms.progress.value = p;
    uniforms.pointer.value.set(pointer.x, pointer.y);
    uniforms.time.value = time;

    const pose = cameraAt(p);
    camera.position.copy(pose.position);
    camera.position.x += pointer.x * 0.18;
    camera.position.y += pointer.y * 0.12;
    camera.fov = pose.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(pose.target);
    camera.rotateZ(pose.roll + pointer.x * 0.003);

    starfield.points.rotation.z = -p * 0.28;
    // Opening arrival only: finish fading before the About beat (1/22).
    const openingEnd = 1 / 22;
    const openingAlpha = 1 - THREE.MathUtils.smoothstep(p, openingEnd * 0.65, openingEnd);
    loopGroup.visible = openingAlpha > 0;
    const darkTheme = document.documentElement.dataset.theme === 'dark';
    const loopTravel = reducedMotion ? 0 : Math.min(p / openingEnd, 1) * 16;
    const loopSpan = loopCount * loopSpacing;
    loopGroup.children.forEach((ring, i) => {
      const depth = 1 + ((i * loopSpacing + 9 - loopTravel) % loopSpan + loopSpan) % loopSpan;
      ring.position.z = -depth;
      const near = THREE.MathUtils.smoothstep(depth, 2.5, 6);
      const far = 1 - THREE.MathUtils.smoothstep(depth, 25, 36);
      ring.material.uniforms.tint.value.setHex(darkTheme ? 0xff795e : 0x9b382b);
      ring.material.uniforms.alpha.value = 0.92 * near * far * openingAlpha;
      ring.material.uniforms.pixelRatio.value = renderer.getPixelRatio();
    });
    worlds.forEach(({ group, spec }, index) => {
      group.rotation.y = p * (index % 2 === 0 ? 0.34 : -0.3) + time * 0.012;
      group.rotation.x = 0.08 * Math.sin(time * 0.12 + index);
      group.position.y = spec.y + Math.sin(p * Math.PI * 4 + index * 1.3) * 0.12;
      const windows = [[0.09,0.20],[0.42,0.49],[0.57,0.63],[0.77,0.83],[0.83,0.89]];
      const [start,end] = windows[index];
      const alpha = smoothWindow(p,start,end,0.018);
      group.visible = alpha > 0;
      setSceneOpacity(group, alpha);
      if (group.userData.arcadia) {
        const local=THREE.MathUtils.clamp((p-start)/(end-start),0,1);
        const travel=THREE.MathUtils.smoothstep(local,0,1);
        group.position.x=spec.x+(reducedMotion?0:THREE.MathUtils.lerp(.35,-1.3,travel));
        group.position.z=spec.z+(reducedMotion?0:THREE.MathUtils.lerp(-4.5,4.0,travel));
        group.rotation.y=reducedMotion?0:local*1.25+time*.012;
        for(const material of group.userData.arcadia){
          material.uniforms.time.value=reducedMotion?0:time;
          material.uniforms.alpha.value=alpha;
        }
      }
      if (group.userData.equinox) {
        const local=THREE.MathUtils.clamp((p-start)/(end-start),0,1);
        const travel=THREE.MathUtils.smoothstep(local,0,1);
        group.position.x=spec.x-2.6+(reducedMotion?0:THREE.MathUtils.lerp(-0.9,-1.7,travel));
        group.position.z=spec.z+(reducedMotion?0:THREE.MathUtils.lerp(-4.5,4.0,travel));
        group.rotation.y=reducedMotion?0:THREE.MathUtils.lerp(-0.45,0.65,local)+time*.012;
        group.rotation.z=0.12;
        for(const material of group.userData.equinox){
          material.uniforms.time.value=reducedMotion?0:time;
          material.uniforms.alpha.value=alpha;
        }
      }
      if (group.userData.bloodmoon) {
        // Scrub a genuine world-space approach and flyby through this encounter.
        const local = THREE.MathUtils.clamp((p - start) / (end - start), 0, 1);
        const travel = THREE.MathUtils.smoothstep(local, 0, 1);
        group.position.x = spec.x + THREE.MathUtils.lerp(-0.7, 2.0, travel);
        group.position.z = spec.z + THREE.MathUtils.lerp(-5.5, 5.0, travel);
        group.rotation.y += local * 1.65;
        group.rotation.z = 0.2 + local * 0.18;
        if (reducedMotion) {
          group.position.x = spec.x;
          group.position.z = spec.z;
          group.rotation.y = 0.2;
          group.rotation.z = 0.2;
        }
        for (const material of group.userData.bloodmoon) {
          material.uniforms.time.value = reducedMotion ? 0 : time;
          material.uniforms.alpha.value = alpha;
        }
      }
      if (group.userData.pandora) {
        for (const material of group.userData.pandora) {
          material.uniforms.time.value = reducedMotion ? 0 : time;
          material.uniforms.alpha.value = alpha;
        }
      }
      if (group.userData.inkfall) {
        group.userData.inkfall.uniforms.time.value = reducedMotion ? 0 : time;
        group.userData.inkfall.uniforms.alpha.value = alpha;
      }
    });

    // Preserve the original background camera push during travel transitions.
    const activeLeg = travelWindows.find(({ start, end }) => p >= start && p <= end);
    if (activeLeg) {
      const local = THREE.MathUtils.clamp((p - activeLeg.start) / (activeLeg.end - activeLeg.start), 0, 1);
      const approach = THREE.MathUtils.smoothstep(local, 0.02, 0.58);
      const recede = THREE.MathUtils.smoothstep(local, 0.58, 0.92);
      camera.updateMatrixWorld(true);
      const forward = camera.getWorldDirection(new THREE.Vector3()).normalize();
      camera.position.addScaledVector(forward, approach * (1 - recede * 0.45) * 0.72);
      camera.updateMatrixWorld(true);
    }

    const compact = camera.aspect < 1;
    const shipWindows = [[0.24,0.34,0.015,0.30],[0.50,0.56,0.335,0.605]];
    const leg = shipWindows.find(([a,b]) => p > a && p < b);
    const shipPose = spacecraftPose(leg ? THREE.MathUtils.lerp(leg[2],leg[3],(p-leg[0])/(leg[1]-leg[0])) : 1, compact, reducedMotion);
    if (!leg) shipPose.opacity = 0;
    else if (reducedMotion) shipPose.opacity = smoothWindow(p,leg[0],leg[1],0.01);
    // The ship owns its projection, dolly and depth focus. The world camera and
    // its background choreography remain untouched.
    ship.update(shipPose, camera.aspect, renderer.getPixelRatio());
    astronaut.update(p,camera.aspect,reducedMotion,camera.fov,renderer.getPixelRatio());
    destinations.update(p, camera.aspect, reducedMotion);
    const dust = smoothWindow(p,0.20,0.24,0.004);
    const belt = THREE.MathUtils.clamp((p-0.20)/0.04,0,1);
    debris.visible = dust > 0;
    debris.children.forEach((rock,i) => {
      const giant = rock.userData.giant;
      const angle = i * 2.39996;
      const wave = giant ? [0.24,0.51,0.79][i-12] : 0.08+(i%9)*0.105;
      const depth = 9 + (wave-belt)*42;
      const side = giant ? (i%2===0?-1:1) : Math.cos(angle);
      const x = giant ? side*(compact?3.1:5.0) : side*(2.5+i%5);
      const y = giant ? (i===13?1.6:-1.0) : Math.sin(angle)*(2+i%4);
      const proximity = 1-THREE.MathUtils.smoothstep(depth,7,30);
      const drift = giant && !reducedMotion ? proximity * (compact ? 0.22 : 0.55) : 0;
      rock.position.set(x + side*drift - (reducedMotion?0:pointer.x*proximity*0.45),y + (reducedMotion?0:pointer.y*proximity*0.28),-depth);
      rock.rotation.set(i+(reducedMotion?0:belt*(giant?2.4:1.8)), i*0.7+(reducedMotion?0:belt*(giant?3.6:2.5)), i+(reducedMotion?0:belt*0.9));
      rock.material.opacity = dust * 0.95 * THREE.MathUtils.smoothstep(depth,3.5,8) * (1-THREE.MathUtils.smoothstep(depth,30,40));
      rock.visible = rock.material.opacity > 0;
    });
    starfield.points.material.opacity = 0.9 * THREE.MathUtils.smoothstep(p,0.005,0.065);

    avatarStage.rotation.y = -0.12 + Math.sin(p * 4) * 0.1;
    setSceneOpacity(avatarStage, smoothWindow(p, 0.91, 1.05, 0.05));
    const delta = previousAnimationTime ? Math.min(0.05, Math.max(0, time - previousAnimationTime)) : 0;
    previousAnimationTime = time;
    if (mixer && avatarAction) mixer.update(delta);
    // Project the Aetheris encounter into the HTML overlay each frame.
    const stage = canvas.closest(".journey-stage");
    if (stage) {
      const saturn = destinations.saturn;
      const alpha = saturn.material.uniforms.alpha.value / .82;
      stage.style.setProperty("--horizon-alpha", String(alpha));
      stage.dataset.horizonVisible = alpha > .03 && saturn.visible ? "true" : "false";
      if (saturn.visible) {
        camera.updateMatrixWorld(true);
        saturn.updateWorldMatrix(true, false);
        const center = saturn.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse);
        const distance = center.length();
        const axis = center.clone().normalize();
        const diagonal = new THREE.Vector3(1, 1, 0);
        diagonal.addScaledVector(axis, -diagonal.dot(axis)).normalize();
        const radius = Math.min(saturn.getWorldScale(new THREE.Vector3()).x, distance * .99);
        const edge = center.clone().addScaledVector(axis, -radius * radius / distance).addScaledVector(diagonal, radius * Math.sqrt(1 - (radius / distance) ** 2)).applyMatrix4(camera.projectionMatrix);
        stage.style.setProperty("--horizon-x", ((edge.x * .5 + .5) * 100) + "%");
        stage.style.setProperty("--horizon-y", ((-edge.y * .5 + .5) * 100) + "%");
      }
    }
    if (stage && ((p > .10 && p < .20) || (p > .425 && p < .485) || (p > .57 && p < .63) || (p > .77 && p < .83) || (p > .83 && p < .89))) {
      camera.updateMatrixWorld(true);
      const inkfall = p < .20;
      const equinox = p > .83;
      const arcadia = p > .77 && !equinox;
      const moonfall = p > .57 && !arcadia;
      const planet = worlds[equinox ? 4 : arcadia ? 3 : moonfall ? 2 : inkfall ? 0 : 1].group;
      planet.updateWorldMatrix(true, true);
      const center = planet.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse);
      const radius = equinox ? 2.49 * worlds[4].spec.size : arcadia ? 2.48 * worlds[3].spec.size : moonfall ? 2.47 * worlds[2].spec.size : inkfall ? 2.35 * worlds[0].spec.size : 2.48 * planet.children[2].getWorldScale(new THREE.Vector3()).x;
      // Inkfall and Equinox use the upper-left limb to avoid overlapping content.
      const exploreLeft = inkfall || equinox;
      const distance = center.length();
      const axis = center.clone().normalize();
      const diagonal = new THREE.Vector3(exploreLeft ? -1 : 1, 1, 0);
      diagonal.addScaledVector(axis, -diagonal.dot(axis)).normalize();
      const r = Math.min(radius, distance * .99);
      const edge = center.clone()
        .addScaledVector(axis, -r * r / distance)
        .addScaledVector(diagonal, r * Math.sqrt(1 - (r / distance) ** 2))
        .applyMatrix4(camera.projectionMatrix);
      const x = (edge.x * .5 + .5) * 100;
      const y = (-edge.y * .5 + .5) * 100;
      stage.dataset.exploreSide = exploreLeft ? "left" : "right";
      stage.style.setProperty("--explore-x", x + "%");
      stage.style.setProperty("--explore-y", y + "%");
    }
    renderer.render(scene, camera);
  };

  ship.ready.then(() => { if (!disposed) draw(...lastFrame); });

  return {
    resize,
    draw,
    dispose() {
      disposed = true;
      ship.cancelLoading();
      astronaut.cancel();
      scene.traverse((item) => {
        if (item.geometry) item.geometry.dispose();
        if (item.material) {
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
