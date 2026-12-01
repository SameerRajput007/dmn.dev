
import * as THREE from "three";

// NEBULA_TEXTURED_SPATIAL_VOLUME

export function createNebulaParticleWorld(
  scene, texture, renderer, camera, mobile
){

  const group = new THREE.Group();

  group.name = "Astronomical Gas Volume";

  scene.add(group);

  // NEBULA_OPTICAL_REFINEMENT
  const layerCount = mobile ? 5 : 9;

  const layers = [];

  const geometry = new THREE.PlaneGeometry(
    1,1,1,1
  );

  const tanFov = Math.tan(
    THREE.MathUtils.degToRad(camera.fov/2)
  );

  const shared = {

    uMap: {value:texture},
    uTime: {value:0},
    uLight: {value:0}

  };

  for(let i=0;i<layerCount;i++){

    const fraction =
      (i+0.5)/layerCount;

    const depth =
      395+fraction*285;

    const material = new THREE.ShaderMaterial({

      uniforms:{

        ...shared,

        uLayer:{
          value:fraction
        },

        uDepth:{
          value:depth
        },

        uDensity:{
          value:3.2/layerCount
        },

        uNearFade:{
          value:1
        }

      },

      transparent:true,
      depthWrite:false,
      depthTest:true,

      blending:THREE.NormalBlending,

      side:THREE.FrontSide,

      vertexShader:`

        varying vec2 vUv;

        void main(){

          vUv=uv;

          gl_Position=
            projectionMatrix*
            modelViewMatrix*
            vec4(position,1.0);

        }

      `,

      fragmentShader:`

        uniform sampler2D uMap;

        uniform float uTime;
        uniform float uLight;
        uniform float uLayer;
        uniform float uDensity;
        uniform float uNearFade;

        varying vec2 vUv;

        float hash(vec2 p){

          p=fract(
            p*vec2(123.34,456.21)
          );

          p+=dot(p,p+45.32);

          return fract(p.x*p.y);

        }

        float noise(vec2 p){

          vec2 i=floor(p);
          vec2 f=fract(p);

          f=f*f*(3.0-2.0*f);

          return mix(

            mix(
              hash(i),
              hash(i+vec2(1,0)),
              f.x
            ),

            mix(
              hash(i+vec2(0,1)),
              hash(i+vec2(1,1)),
              f.x
            ),

            f.y

          );

        }

        void main(){

          vec2 uv=vUv;

          // Subtle internal gas circulation.
          // No photographic zoom.

          float phase=uLayer*6.283;

          vec2 flow=vec2(

            noise(
              uv*7.0+
              vec2(
                phase,
                uTime*0.009
              )
            ),

            noise(
              uv*7.0+
              vec2(
                uTime*0.007,
                phase+9.0
              )
            )

          )-0.5;

          uv+=flow*0.005;

          // Preserve astronomical structures.

          vec3 source=texture2D(
            uMap,
            clamp(uv,0.0,1.0)
          ).rgb;

          float lum=dot(
            source,
            vec3(0.2126,0.7152,0.0722)
          );

          float peak=max(
            source.r,
            max(source.g,source.b)
          );

          float warm=smoothstep(
            -0.025,0.32,
            source.r-source.b
          );

          float cool=smoothstep(
            0.0,0.28,
            source.b-source.r
          );

          // Preserve detailed luminous gas
          // rather than replacing it with dots.

          vec3 emerald=vec3(
            0.018,0.29,0.075
          );

          vec3 lime=vec3(
            0.27,0.65,0.075
          );

          vec3 gold=vec3(
            0.85,0.48,0.045
          );

          vec3 turquoise=vec3(
            0.025,0.40,0.34
          );

          vec3 gas=mix(
            emerald,lime,
            smoothstep(0.04,0.65,lum)
          );

          gas=mix(
            gas,gold,
            warm*0.78
          );

          gas=mix(
            gas,turquoise,
            cool*0.78
          );

          // Retain photographic filaments,
          // cavities and brightness variations.

          float detail=pow(
            max(lum,0.001),0.64
          );

          // Preserve fine astronomical contrast.
          float contrast = smoothstep(
            0.025,0.85,lum
          );

          gas *= 0.18 +
            detail*1.05 +
            contrast*0.35;

          // Retain dark dust lanes.
          gas *= mix(
            0.42,1.0,
            smoothstep(0.015,0.19,lum)
          );

          float whiteCore=smoothstep(
            0.72,0.99,
            min(
              source.r,
              min(source.g,source.b)
            )
          );

          gas=mix(
            gas,
            vec3(0.91,0.98,0.84),
            whiteCore*0.32
          );

          // Coherent depth-dependent density.

          float structure=noise(
            uv*5.0+
            vec2(
              uLayer*3.5,
              uLayer*2.7
            )
          );

          float filament=noise(
            uv*24.0+
            vec2(
              structure*2.0,
              uLayer*4.0
            )
          );

          float density=
            pow(max(peak,0.0),0.72);

          density*=

            0.82+
            structure*0.25+
            filament*0.10;

          // Soft irregular gas boundaries.

          vec2 edge=min(
            vUv,1.0-vUv
          );

          float boundary=

            smoothstep(
              0.0,0.065,edge.x
            )*

            smoothstep(
              0.0,0.065,edge.y
            );

          float alpha=

            (1.0-exp(
              -density*uDensity
            ))*

            boundary*
            uNearFade;

          if(alpha<0.002)discard;

          gas=mix(
            gas,
            gas*0.70+
            vec3(0.12,0.17,0.12),
            uLight
          );

          // Soft highlight compression.
          gas = gas / (1.0 + gas*0.32);

          gl_FragColor=vec4(
            gas,alpha
          );

          #include <colorspace_fragment>

        }

      `

    });

    const mesh = new THREE.Mesh(
      geometry,material
    );

    // Every gas layer occupies a different
    // fixed position in world space.

    mesh.position.set(
      0,0,-depth
    );

    mesh.frustumCulled=false;

    mesh.renderOrder=
      -1000-i;

    group.add(mesh);

    layers.push({
      mesh,material,depth
    });

  }

  function resizeLayers(){

    const aspect=camera.aspect;

    for(const layer of layers){

      const height=

        layer.depth*
        tanFov*
        2.0*
        1.42;

      layer.mesh.scale.set(

        height*Math.max(aspect,1),
        height,
        1

      );

    }

  }

  resizeLayers();

  let lastAspect=camera.aspect;

  return {

    update(time,camera,light,visibility){

      shared.uTime.value=time;

      shared.uLight.value=
        light?1:0;

      if(lastAspect!==camera.aspect){

        lastAspect=camera.aspect;

        resizeLayers();

      }

      for(const layer of layers){

        const distance=

          camera.position.z+
          layer.depth;

        // The camera physically crosses
        // each individual gas formation.

        layer.mesh.visible=
          distance>0.35 && visibility>0;

        layer.material.uniforms
          .uNearFade.value=

          visibility * THREE.MathUtils.smoothstep(
            distance,0.35,9.0
          );

      }

    }

  };

}
