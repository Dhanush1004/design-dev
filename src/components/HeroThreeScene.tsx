"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import * as BufferGeometryUtils from "three/addons/utils/BufferGeometryUtils.js";

interface ArtifactMeta {
  id: string;
  label: string;
  subtitle: string;
}

const ARTIFACT_META: Record<string, ArtifactMeta> = {
  cloudCore: {
    id: "cloudCore",
    label: "PulseCore Crystal",
    subtitle: "Iridescent PBR + Toon Ribbon · Click to boost",
  },
  buildStack: {
    id: "buildStack",
    label: "AI Compute Matrix",
    subtitle: "GLSL Holo-Screen · Click to cycle preview",
  },
};

const PROJECT_TEXTURES = [
  { name: "PulseCloud", url: "/images/project-pulsecloud.jpg" },
  { name: "Kinetix AI", url: "/images/project-kinetix.jpg" },
  { name: "NodeKit", url: "/images/project-nodekit.jpg" },
  { name: "GridOS", url: "/images/project-gridos.jpg" },
  { name: "OrbitPay", url: "/images/project-orbitpay.jpg" },
];

function createBrushedDataTexture(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const band = Math.sin(y * 0.45) * 18 + Math.cos(x * 0.15) * 8;
      const val = Math.max(90, Math.min(235, Math.round(165 + band)));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

function createToonGradientTexture(): THREE.DataTexture {
  // 3-step cel shading ramp (scalar data: NoColorSpace)
  const steps = new Uint8Array([105, 185, 255]);
  const tex = new THREE.DataTexture(steps, 3, 1, THREE.RedFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, "rgba(18, 28, 16, 0.36)");
    grad.addColorStop(1, "rgba(18, 28, 16, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createWaferCanvasTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#f5f3ea";
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = "rgba(37,37,37,0.08)";
    ctx.lineWidth = 2;
    for (let i = 32; i < 512; i += 48) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(512, i);
      ctx.stroke();
    }

    ctx.fillStyle = "#252525";
    ctx.fillRect(28, 28, 456, 72);
    ctx.fillStyle = "#e0fd72";
    ctx.beginPath();
    ctx.arc(64, 64, 12, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 28px sans-serif";
    ctx.fillText("DEV.78 // CORE v4", 94, 74);

    ctx.fillStyle = "#269aed";
    ctx.fillRect(28, 128, 280, 26);
    ctx.fillStyle = "#fd5d5c";
    ctx.fillRect(324, 128, 160, 26);

    const bars = [180, 240, 140, 290, 210, 260, 175];
    bars.forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? "#269aed" : "#767a3e";
      ctx.fillRect(36 + i * 64, 448 - h, 42, h);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedBezelShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function HeroThreeScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredArtifact, setHoveredArtifact] = useState<ArtifactMeta | null>(
    null
  );
  const [activeScreenName, setActiveScreenName] = useState<string>("PulseCloud");
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [drawCalls, setDrawCalls] = useState<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Create a fresh canvas per mount so React StrictMode remounts never inherit a poisoned WebGL context
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-label", "Interactive 3D dev.78 engineering diorama");
    canvas.className = "block h-full w-full touch-pan-y";
    container.prepend(canvas);

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const lowEnd = (navigator.hardwareConcurrency ?? 4) <= 2;
    const reduceMotion = prefersReduced || lowEnd;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      canvas.remove();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();

    // Studio IBL environment via PMREMGenerator + RoomEnvironment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const envTexture = pmrem.fromScene(room, 0.04).texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 0.72;
    room.dispose();
    pmrem.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 9.2);

    // Tuned Physical Lighting (candela PointLights + tight Directional shadow frustum)
    const hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x767a3e, 1.25);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4.5, 6.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -7;
    keyLight.shadow.camera.right = 7;
    keyLight.shadow.camera.top = 5;
    keyLight.shadow.camera.bottom = -5;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.updateProjectionMatrix();
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.bias = -0.0001;
    keyLight.shadow.intensity = 0.55;

    // Candela units with inverse-square decay = 2
    const rimLight = new THREE.PointLight(0xe0fd72, 95, 18, 2);
    rimLight.position.set(-5.2, -1.6, 3.2);
    const blueFill = new THREE.PointLight(0x269aed, 85, 18, 2);
    blueFill.position.set(5.2, 2.2, 2.8);
    scene.add(hemiLight, keyLight, rimLight, blueFill);

    const diorama = new THREE.Group();
    scene.add(diorama);

    // Procedural Textures
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const brushedRoughnessMap = createBrushedDataTexture();
    brushedRoughnessMap.anisotropy = maxAnisotropy;
    const toonGradientMap = createToonGradientTexture();
    const contactShadowTex = createContactShadowTexture();
    const waferLabelTex = createWaferCanvasTexture();
    waferLabelTex.anisotropy = maxAnisotropy;

    // --- Left Cluster: PulseCore LOD Crystal + Extruded Badge + Toon Tube Ribbon ---
    const cloudGroup = new THREE.Group();
    cloudGroup.name = "cloudGroupNode";
    const isNarrow = width < 920;
    cloudGroup.position.set(isNarrow ? -1.8 : -4.15, isNarrow ? 2.15 : 0.35, 0);
    diorama.add(cloudGroup);

    // Iridescent clearcoat physical crystal with LOD levels
    const cloudCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x269aed,
      emissive: 0x0b3a63,
      emissiveIntensity: 0.28,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      iridescence: 0.85,
      iridescenceIOR: 1.32,
      iridescenceThicknessMinimum: 150,
      iridescenceThicknessMaximum: 420,
    });

    const cloudLod = new THREE.LOD();
    const hiCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.76, 1),
      cloudCoreMat
    );
    const loCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.76, 0),
      cloudCoreMat
    );
    hiCore.castShadow = true;
    hiCore.name = "cloudCore";
    loCore.name = "cloudCore";
    hiCore.layers.enable(1);
    loCore.layers.enable(1);
    cloudLod.addLevel(hiCore, 0);
    cloudLod.addLevel(loCore, 9.8);
    cloudGroup.add(cloudLod);

    // Crisp EdgesGeometry overlay around crystal
    const crystalEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.84, 0), 15),
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.48,
      })
    );
    cloudGroup.add(crystalEdges);

    // Custom CatmullRomCurve3 closed TubeGeometry with MeshToonMaterial + onBeforeCompile wave
    const ribbonPoints = Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return new THREE.Vector3(
        Math.cos(a) * 1.28,
        Math.sin(a * 2) * 0.22,
        Math.sin(a) * 1.28
      );
    });
    const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints, true);
    const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 64, 0.055, 8, true);
    const ribbonMat = new THREE.MeshToonMaterial({
      color: 0xe0fd72,
      gradientMap: toonGradientMap,
    });
    ribbonMat.customProgramCacheKey = () => "dev78-wave-ribbon";
    ribbonMat.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = { value: 0 };
      ribbonMat.userData.shader = shader;
      shader.vertexShader = "uniform float uTime;\n" + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
        #include <begin_vertex>
        transformed.y += sin(position.x * 3.0 + uTime * 2.2) * 0.035;
        `
      );
    };
    const cloudRibbon = new THREE.Mesh(ribbonGeo, ribbonMat);
    cloudRibbon.rotation.set(Math.PI / 5, Math.PI / 8, 0);
    cloudRibbon.castShadow = true;
    cloudRibbon.name = "cloudCore";
    cloudRibbon.layers.enable(1);
    cloudGroup.add(cloudRibbon);

    // Cheap radial contact shadow under left cluster (matrixAutoUpdate = false)
    const cloudShadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.4),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    cloudShadowPlane.rotation.x = -Math.PI / 2;
    cloudShadowPlane.position.y = -1.42;
    cloudShadowPlane.matrixAutoUpdate = false;
    cloudShadowPlane.updateMatrix();
    cloudGroup.add(cloudShadowPlane);

    // --- Right Cluster: Compute Matrix + Extruded Bezel + Merged Standoffs + GLSL Holo Screen ---
    const buildGroup = new THREE.Group();
    buildGroup.name = "buildGroupNode";
    buildGroup.position.set(isNarrow ? 1.85 : 4.2, isNarrow ? -2.0 : -0.15, 0);
    diorama.add(buildGroup);

    const stackWaferGeo = new THREE.BoxGeometry(1.25, 0.22, 1.25);
    const waferColors = [0xffffff, 0x252525, 0xf3ea9a];
    const buildPickables: THREE.Mesh[] = [];

    waferColors.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        map: idx === 2 ? waferLabelTex : null,
        roughnessMap: brushedRoughnessMap,
        emissive: idx === 1 ? 0x161616 : 0x000000,
        emissiveIntensity: 0.2,
        roughness: 0.32,
        metalness: idx === 1 ? 0.65 : 0.2,
      });
      const wafer = new THREE.Mesh(stackWaferGeo, mat);
      wafer.position.y = (idx - 1) * 0.32;
      wafer.rotation.y = idx * 0.28;
      wafer.castShadow = true;
      wafer.receiveShadow = true;
      wafer.name = "buildStack";
      wafer.layers.enable(1);
      buildGroup.add(wafer);
      buildPickables.push(wafer);
    });

    // Merged 4 corner standoffs into 1 draw call via BufferGeometryUtils.mergeGeometries
    const pinParts: THREE.BufferGeometry[] = [];
    const pinOffset = new THREE.Matrix4();
    const cornerCoords: [number, number][] = [
      [-0.5, -0.5],
      [0.5, -0.5],
      [-0.5, 0.5],
      [0.5, 0.5],
    ];
    for (const [cx, cz] of cornerCoords) {
      const pinGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.92, 12);
      pinOffset.makeTranslation(cx, 0, cz);
      pinGeo.applyMatrix4(pinOffset);
      pinParts.push(pinGeo);
    }
    const mergedPinsGeo = BufferGeometryUtils.mergeGeometries(pinParts);
    pinParts.forEach((g) => g.dispose());
    if (mergedPinsGeo) {
      const standoffsMesh = new THREE.Mesh(
        mergedPinsGeo,
        new THREE.MeshStandardMaterial({
          color: 0xd8d8df,
          metalness: 0.75,
          roughness: 0.25,
        })
      );
      standoffsMesh.matrixAutoUpdate = false;
      standoffsMesh.updateMatrix();
      buildGroup.add(standoffsMesh);
    }

    // Extruded Beveled Frame behind holographic screen
    const bezelShape = createRoundedBezelShape(1.52, 0.98, 0.12);
    const bezelGeo = new THREE.ExtrudeGeometry(bezelShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    bezelGeo.center();
    const bezelMesh = new THREE.Mesh(
      bezelGeo,
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.2,
        metalness: 0.25,
      })
    );
    bezelMesh.position.set(0, 0.94, 0.19);
    bezelMesh.rotation.set(-0.18, -0.22, 0);
    bezelMesh.castShadow = true;
    bezelMesh.matrixAutoUpdate = false;
    bezelMesh.updateMatrix();
    buildGroup.add(bezelMesh);

    // Custom GLSL ShaderMaterial Holographic Preview Screen
    const fallbackDataTex = new THREE.DataTexture(
      new Uint8Array([235, 232, 237, 255]),
      1,
      1
    );
    fallbackDataTex.colorSpace = THREE.SRGBColorSpace;
    fallbackDataTex.needsUpdate = true;

    const holoScreenMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uMap: { value: fallbackDataTex },
        uHover: { value: 0 },
        uPulse: { value: 0 },
        uRimColor: { value: new THREE.Color(0x269aed) },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vViewNormal;
        varying vec3 vViewDir;

        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform sampler2D uMap;
        uniform float uHover;
        uniform float uPulse;
        uniform vec3 uRimColor;

        varying vec2 vUv;
        varying vec3 vViewNormal;
        varying vec3 vViewDir;

        void main() {
          vec3 texCol = texture(uMap, vUv).rgb;

          // Subtle scanline shimmer + sweep pulse on click
          float scan = 0.96 + 0.04 * sin(vUv.y * 140.0 - uTime * 5.0);
          float sweep = exp(-pow((vUv.x - fract(uTime * 0.45)) * 7.0, 2.0)) * 0.18 * (0.3 + uHover + uPulse);
          float fresnel = pow(1.0 - max(dot(normalize(vViewDir), normalize(vViewNormal)), 0.0), 3.0);

          vec3 col = texCol * scan + uRimColor * (fresnel * 0.45 + sweep);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }
      `,
    });

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.85),
      holoScreenMat
    );
    screenMesh.position.set(0, 0.94, 0.255);
    screenMesh.rotation.set(-0.18, -0.22, 0);
    screenMesh.name = "buildStack";
    screenMesh.layers.enable(1);
    buildGroup.add(screenMesh);
    buildPickables.push(screenMesh);

    const accentPin = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 20, 20),
      new THREE.MeshStandardMaterial({
        color: 0xfd5d5c,
        emissive: 0x6b1414,
        emissiveIntensity: 0.35,
        roughness: 0.2,
        metalness: 0.2,
      })
    );
    accentPin.position.set(0.65, 0.45, 0.52);
    accentPin.castShadow = true;
    accentPin.name = "buildStack";
    accentPin.layers.enable(1);
    buildGroup.add(accentPin);
    buildPickables.push(accentPin);

    const buildShadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 2.4),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    buildShadowPlane.rotation.x = -Math.PI / 2;
    buildShadowPlane.position.y = -0.92;
    buildShadowPlane.matrixAutoUpdate = false;
    buildShadowPlane.updateMatrix();
    buildGroup.add(buildShadowPlane);

    // --- Three.js LoadingManager + TextureLoader ---
    THREE.Cache.enabled = true;
    let isDisposed = false;
    const loadedScreenTextures: THREE.Texture[] = [];
    let currentScreenIdx = 0;

    const manager = new THREE.LoadingManager();
    manager.onProgress = (_url, loaded, total) => {
      if (!isDisposed && total > 0) {
        setLoadProgress(Math.round((loaded / total) * 100));
      }
    };
    manager.onLoad = () => {
      if (!isDisposed) setLoadProgress(100);
    };

    const textureLoader = new THREE.TextureLoader(manager);
    Promise.all(
      PROJECT_TEXTURES.map(async (item) => {
        const tex = await textureLoader.loadAsync(item.url);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAnisotropy;
        tex.needsUpdate = true;
        return tex;
      })
    )
      .then((textures) => {
        if (isDisposed) {
          textures.forEach((t) => t.dispose());
          return;
        }
        loadedScreenTextures.push(...textures);
        holoScreenMat.uniforms.uMap.value = loadedScreenTextures[0];
      })
      .catch(() => {});

    // --- Lightweight Floating Ambient Nodes (1 InstancedMesh draw call) ---
    const nodeCount = 18;
    const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.25,
    });
    const ambientNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    const dummy = new THREE.Object3D();
    const paletteHexes = [0xffffff, 0xe0fd72, 0xbbdafe, 0xf3ea9a, 0xfedcdd];
    const tmpColor = new THREE.Color();

    const nodeSeeds = Array.from({ length: nodeCount }, (_, i) => {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 3.2 + (i % 4) * 1.15;
      const y = ((i % 5) - 2) * 0.95;
      const z = -2.2 - (i % 3) * 0.9;
      tmpColor.setHex(paletteHexes[i % paletteHexes.length]);
      ambientNodes.setColorAt(i, tmpColor);
      return { angle, radius, y, z, speed: 0.14 + (i % 4) * 0.04 };
    });
    if (ambientNodes.instanceColor) {
      ambientNodes.instanceColor.needsUpdate = true;
    }
    diorama.add(ambientNodes);

    // --- Keyframed Three.js AnimationMixer + Clips ---
    const mixer = new THREE.AnimationMixer(diorama);

    const cloudFloatNamed = new THREE.NumberKeyframeTrack(
      "cloudGroupNode.position[y]",
      [0, 1.6, 3.2],
      [
        cloudGroup.position.y,
        cloudGroup.position.y + 0.28,
        cloudGroup.position.y,
      ]
    );
    cloudFloatNamed.setInterpolation(THREE.InterpolateSmooth);

    const buildFloatNamed = new THREE.NumberKeyframeTrack(
      "buildGroupNode.position[y]",
      [0, 1.8, 3.6],
      [
        buildGroup.position.y,
        buildGroup.position.y - 0.24,
        buildGroup.position.y,
      ]
    );
    buildFloatNamed.setInterpolation(THREE.InterpolateSmooth);

    const idleClip = new THREE.AnimationClip("idleFloat", -1, [
      cloudFloatNamed,
      buildFloatNamed,
    ]);
    mixer.clipAction(idleClip).play();

    const q0 = new THREE.Quaternion();
    const qHalf = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      Math.PI
    );
    const qFull = new THREE.Quaternion().setFromAxisAngle(
      new THREE.Vector3(0, 1, 0),
      Math.PI * 2
    );
    const boostClip = new THREE.AnimationClip("boostSpin", 0.9, [
      new THREE.QuaternionKeyframeTrack(
        "cloudGroupNode.quaternion",
        [0, 0.45, 0.9],
        [
          q0.x, q0.y, q0.z, q0.w,
          qHalf.x, qHalf.y, qHalf.z, qHalf.w,
          qFull.x, qFull.y, qFull.z, qFull.w,
        ]
      ),
      new THREE.QuaternionKeyframeTrack(
        "buildGroupNode.quaternion",
        [0, 0.45, 0.9],
        [
          q0.x, q0.y, q0.z, q0.w,
          qHalf.x, -qHalf.y, qHalf.z, qHalf.w,
          qFull.x, qFull.y, qFull.z, qFull.w,
        ]
      ),
    ]);
    const boostAction = mixer.clipAction(boostClip);
    boostAction.setLoop(THREE.LoopOnce, 1);

    // --- OrbitControls ---
    const controls = new OrbitControls(camera, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = Math.PI * 0.35;
    controls.maxPolarAngle = Math.PI * 0.65;
    controls.autoRotate = !reduceMotion;
    controls.autoRotateSpeed = 0.45;

    // --- Layer-1 Restricted Raycasting ---
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2(-99, -99);
    const pickables: THREE.Object3D[] = [
      hiCore,
      loCore,
      cloudRibbon,
      ...buildPickables,
    ];
    let currentHoverId: string | null = null;
    let cloudScale = 1;
    let buildScale = 1;
    let pulseAmount = 0;

    const setPointerFromEvent = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const onPointerMove = (event: PointerEvent) => {
      setPointerFromEvent(event);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      const hitName = hits[0]?.object.name ?? null;
      if (hitName !== currentHoverId) {
        currentHoverId = hitName;
        if (reduceMotion) {
          canvas.style.cursor = hitName ? "pointer" : "grab";
        }
        setHoveredArtifact(hitName ? ARTIFACT_META[hitName] ?? null : null);
      }
    };

    const onPointerLeave = () => {
      currentHoverId = null;
      if (reduceMotion) {
        canvas.style.cursor = "grab";
      }
      setHoveredArtifact(null);
    };

    const onPointerDown = (event: PointerEvent) => {
      setPointerFromEvent(event);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(pickables, false);
      if (hits.length > 0) {
        pulseAmount = 1;
        if (!reduceMotion) {
          boostAction.reset().fadeIn(0.1).play();
        }
        if (loadedScreenTextures.length > 0) {
          currentScreenIdx =
            (currentScreenIdx + 1) % loadedScreenTextures.length;
          holoScreenMat.uniforms.uMap.value =
            loadedScreenTextures[currentScreenIdx];
          setActiveScreenName(PROJECT_TEXTURES[currentScreenIdx].name);
        }
      }
    };

    if (reduceMotion) {
      canvas.style.cursor = "grab";
    }
    canvas.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);
    canvas.addEventListener("pointerdown", onPointerDown);

    let baseCloudX = container.offsetWidth < 920 ? -1.8 : -4.15;
    let baseBuildX = container.offsetWidth < 920 ? 1.85 : 4.2;
    let scrollProg = 0;
    let smoothScrollProg = 0;

    const updateScrollProg = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const mid = rect.top + rect.height * 0.5;
      scrollProg = (vh * 0.5 - mid) / (vh * 0.5 + rect.height * 0.5);
      scrollProg = Math.max(-1.4, Math.min(1.4, scrollProg));
    };

    window.addEventListener("scroll", updateScrollProg, { passive: true });
    updateScrollProg();

    // --- ResizeObserver ---
    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = entry.contentRect.width;
      const h = entry.contentRect.height;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);

      const narrow = w < 920;
      baseCloudX = narrow ? -1.8 : -4.15;
      baseBuildX = narrow ? 1.85 : 4.2;
      cloudGroup.position.x = baseCloudX;
      buildGroup.position.x = baseBuildX;
      updateScrollProg();
    });
    resizeObserver.observe(container);

    // --- Three.js Timer & Loop ---
    const timer = new THREE.Timer();
    timer.connect(document);
    let telemetryReported = false;

    const animate = () => {
      timer.update();
      const delta = timer.getDelta();
      const elapsed = timer.getElapsed();

      if (!reduceMotion) {
        mixer.update(delta);
        smoothScrollProg += (scrollProg - smoothScrollProg) * 0.06;

        // 2.5D Scroll-driven diorama split (threejs-parallax scrollFX/scrollFY)
        cloudGroup.position.x = baseCloudX + -1.1 * smoothScrollProg;
        cloudGroup.position.y = 0.72 * smoothScrollProg;
        buildGroup.position.x = baseBuildX + 1.1 * smoothScrollProg;
        buildGroup.position.y = 0.56 * smoothScrollProg;
        ambientNodes.position.y = -0.55 * smoothScrollProg;

        cloudLod.rotation.y += delta * 0.42;
        cloudLod.rotation.x += delta * 0.2;
        crystalEdges.rotation.y -= delta * 0.24;
        cloudRibbon.rotation.z += delta * 0.5;

        // Update ShaderMaterial & onBeforeCompile uniforms
        holoScreenMat.uniforms.uTime.value = elapsed;
        holoScreenMat.uniforms.uHover.value = THREE.MathUtils.damp(
          holoScreenMat.uniforms.uHover.value,
          currentHoverId === "buildStack" ? 1 : 0,
          7,
          delta
        );
        pulseAmount = THREE.MathUtils.damp(pulseAmount, 0, 5, delta);
        holoScreenMat.uniforms.uPulse.value = pulseAmount;

        if (ribbonMat.userData.shader) {
          ribbonMat.userData.shader.uniforms.uTime.value = elapsed;
        }

        for (let i = 0; i < nodeCount; i++) {
          const seed = nodeSeeds[i];
          const a = seed.angle + elapsed * seed.speed;
          dummy.position.set(
            Math.cos(a) * seed.radius,
            seed.y + Math.sin(elapsed * 1.1 + i) * 0.16,
            seed.z + Math.sin(a) * 0.8
          );
          dummy.rotation.set(elapsed * 0.5 + i, elapsed * 0.3, 0);
          dummy.updateMatrix();
          ambientNodes.setMatrixAt(i, dummy.matrix);
        }
        ambientNodes.instanceMatrix.needsUpdate = true;

        cloudScale = THREE.MathUtils.damp(
          cloudScale,
          currentHoverId === "cloudCore" ? 1.15 : 1,
          8,
          delta
        );
        buildScale = THREE.MathUtils.damp(
          buildScale,
          currentHoverId === "buildStack" ? 1.14 : 1,
          8,
          delta
        );
        cloudGroup.scale.setScalar(cloudScale);
        buildGroup.scale.setScalar(buildScale);

        cloudCoreMat.emissiveIntensity = THREE.MathUtils.damp(
          cloudCoreMat.emissiveIntensity,
          currentHoverId === "cloudCore" ? 0.85 : 0.28,
          8,
          delta
        );
      } else {
        for (let i = 0; i < nodeCount; i++) {
          const seed = nodeSeeds[i];
          dummy.position.set(
            Math.cos(seed.angle) * seed.radius,
            seed.y,
            seed.z + Math.sin(seed.angle) * 0.8
          );
          dummy.updateMatrix();
          ambientNodes.setMatrixAt(i, dummy.matrix);
        }
        ambientNodes.instanceMatrix.needsUpdate = true;
      }

      controls.update(delta);
      renderer.render(scene, camera);

      if (!telemetryReported) {
        telemetryReported = true;
        setDrawCalls(renderer.info.render.calls);
      }
    };

    // Pre-compile shader programs before starting animation loop to avoid first-frame stall
    renderer
      .compileAsync(scene, camera)
      .catch(() => {})
      .finally(() => {
        if (isDisposed) return;
        if (reduceMotion) {
          animate();
        } else {
          renderer.setAnimationLoop(animate);
        }
      });

    // --- Full Disposal ---
    return () => {
      isDisposed = true;
      window.removeEventListener("scroll", updateScrollProg);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointerdown", onPointerDown);

      controls.dispose();
      mixer.stopAllAction();
      mixer.uncacheRoot(diorama);
      timer.dispose();

      loadedScreenTextures.forEach((tex) => tex.dispose());
      fallbackDataTex.dispose();
      brushedRoughnessMap.dispose();
      toonGradientMap.dispose();
      contactShadowTex.dispose();
      waferLabelTex.dispose();
      envTexture.dispose();

      scene.traverse((obj) => {
        const anyObj = obj as unknown as {
          isMesh?: boolean;
          isLineSegments?: boolean;
          geometry?: THREE.BufferGeometry;
          material?: THREE.Material | THREE.Material[];
          dispose?: () => void;
        };
        if (anyObj.geometry) anyObj.geometry.dispose();
        if (anyObj.material) {
          const mats = Array.isArray(anyObj.material)
            ? anyObj.material
            : [anyObj.material];
          for (const mat of mats) {
            for (const val of Object.values(mat)) {
              if ((val as THREE.Texture)?.isTexture) {
                (val as THREE.Texture).dispose();
              }
            }
            mat.dispose();
          }
        }
        if (typeof anyObj.dispose === "function") {
          anyObj.dispose();
        }
      });

      renderer.setAnimationLoop(null);
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <div ref={containerRef} className="absolute inset-0 z-[5] overflow-hidden">
      {/* Interactive 3D HUD Pill */}
      <div className="pointer-events-none absolute bottom-8 right-6 z-20 hidden sm:flex items-center gap-2 rounded-full border border-white/60 bg-white/20 px-3.5 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-[#e0fd72]" />
        {loadProgress > 0 && loadProgress < 100 ? (
          <span>Loading 3D textures ({loadProgress}%)…</span>
        ) : hoveredArtifact ? (
          <span>
            {hoveredArtifact.label} — {hoveredArtifact.subtitle}
          </span>
        ) : (
          <span>
            3D Scene · Preview: {activeScreenName}
            {drawCalls > 0 ? ` · ${drawCalls} draws` : ""} · Click / Drag
          </span>
        )}
      </div>
    </div>
  );
}
