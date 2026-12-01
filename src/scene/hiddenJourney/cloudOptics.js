export const cloudOptics = /* glsl */`
  uniform highp sampler3D uNoise;
  uniform highp sampler3D uDensity;
  uniform vec3 uExtent;
  uniform float uReady;
  uniform float uPost;

  float noise3(vec3 p) {
    return texture(uNoise, p / 32.0).r;
  }


  float astronomicalFBM(vec3 p) {
    float n = 0.0;
    float a = 0.5;
    for(int j = 0; j < 4; j++) {
      n += a * noise3(p);
      p = p * 2.07 + vec3(7.1,13.7,19.3);
      a *= 0.51;
    }
    return n * 1.054;
  }


  // SPATIAL_TRAVERSAL_V1

  vec4 originalField(vec3 p) {
    vec3 uv = p / (uExtent * 2.0) + 0.5;

    vec3 edge = smoothstep(
      vec3(0.0), vec3(0.08), uv
    ) * (1.0 - smoothstep(
      vec3(0.92), vec3(1.0), uv
    ));

    return texture(uDensity, clamp(uv,0.0,1.0))
      * edge.x * edge.y * edge.z;
  }

  float cloudBank(vec3 p, vec3 center, vec3 size) {
    vec3 q = (p-center)/size;

    float envelope = exp(-dot(q,q)*1.8);

    vec3 w = p + vec3(
      noise3(p*8.0+7.0)-0.5,
      noise3(p*8.0+19.0)-0.5,
      noise3(p*8.0+31.0)-0.5
    )*0.24;

    float broad = noise3(w*12.0);
    float middle = noise3(w*29.0+11.0);
    float fine = noise3(w*67.0+23.0);

    float structure = smoothstep(
      0.29,0.73,
      broad*0.52+middle*0.32+fine*0.16
    );

    return envelope*structure;
  }

  vec4 field(vec3 p) {

    vec4 base = originalField(p);

    if(uPost <= 0.0) return base;

    float a = cloudBank(
      p,vec3(-0.38,0.19,0.40),
      vec3(0.65,0.51,0.36)
    );

    float b = cloudBank(
      p,vec3(0.34,-0.16,-0.15),
      vec3(0.55,0.49,0.39)
    );

    float c = cloudBank(
      p,vec3(-0.23,0.12,-0.78),
      vec3(0.63,0.53,0.42)
    );

    float density = a+b+c;

    float filament = smoothstep(
      0.32,0.78,noise3(p*83.0+17.0)
    );

    float dust = smoothstep(
      0.39,0.79,noise3(p*24.0+8.0)
    );

    float warm = smoothstep(
      0.46,0.76,noise3(p*7.0+13.0)
    );

    vec4 banks = vec4(
      density*0.95,
      density*dust*0.36,
      density*filament*0.42,
      warm
    );

    vec4 spatial = vec4(
      max(base.r*0.68,banks.r),
      max(base.g*0.72,banks.g),
      max(base.b*0.65,banks.b),
      max(base.a*0.65,banks.a)
    );

    // NATURAL_NEBULA_EXIT
    // Density decreases naturally toward open space.
    float exitDensity = smoothstep(
      -1.65, -0.82, p.z
    );

    spatial.rgb *= exitDensity;

    return mix(base,spatial,uPost);
  }


  vec3 toDensitySpace(vec3 world) {
    vec3 p = (world - vec3(-7.0, 4.0, -512.0)) / vec3(168.0, 124.0, 164.0);
    p.xy += vec2(-0.23, 0.12) * p.z;
    return p;
  }

  vec3 cloudOptics(inout vec3 p, out vec4 material, out float fine) {
      vec3 detailWarp = vec3(
        noise3(p*8.0+3.0)-0.5,
        noise3(p*9.0+17.0)-0.5,
        noise3(p*7.0+29.0)-0.5
      );
      p += detailWarp * 0.115 * uPost;
      material = field(p);
      fine = 0.0;
      if (max(max(material.r, material.g), material.b) < 0.008) return vec3(0.0);

      // The high-frequency texture is sampled in folded volume coordinates.
      // It erodes the local dust optical depth rather than painting the screen.
      float warp = noise3(p * vec3(11.0, 18.0, 9.0) + 5.3);
      vec3 dustCoord = vec3(p.x * 39.0, (p.y - p.x * 0.49) * 95.0 + warp * 5.0, p.z * 33.0);
      float thread = noise3(dustCoord) * 0.64 + noise3(dustCoord * 2.13 + 7.2) * 0.36;
      float lace = material.b * (0.24 + 1.28 * smoothstep(0.31, 0.69, thread));
      float dust = material.g * mix(0.56, 1.63, smoothstep(0.16, 0.82, thread));
      float gas = material.r * (0.74 + thread * 0.46);
      // Post-flyby only: anisotropic, multiscale gas erosion in world coordinates.

      if (uPost > 0.0) {
        vec3 q = p + 0.18 * vec3(
          astronomicalFBM(p*9.0+3.0)-0.5,
          astronomicalFBM(p*9.0+17.0)-0.5,
          astronomicalFBM(p*9.0+29.0)-0.5
        );

        float large = astronomicalFBM(q*13.0);
        float detail = astronomicalFBM(q*48.0+11.0);
        fine = astronomicalFBM(q*145.0+19.0);

        float structure = smoothstep(
          0.32,0.76,
          large*0.28+detail*0.42+fine*0.30
        );

        float cavity = smoothstep(
          0.34,0.56,
          astronomicalFBM(q*7.0+42.0)
        );

        float fragments = pow(
          smoothstep(0.34,0.78,detail),2.1
        );

        float luminousDust =
          fragments * smoothstep(0.34,0.68,fine);

        gas *= mix(1.0,
          structure*cavity*1.85,uPost);

        lace = mix(lace,
          material.b*fragments*2.8
          +material.r*luminousDust*0.7,
          uPost);

        dust *= mix(1.0,
          0.65+4.2*pow(detail,2.0),
          uPost);

      }
      return vec3(gas, lace, dust);
  }

  float extinction(vec3 optics) {
    return dot(optics, vec3(0.017, 0.046, 0.1));
  }
`;
