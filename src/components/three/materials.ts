import * as THREE from 'three';

export interface StudioMaterials {
  athleteBody: THREE.MeshStandardMaterial;
  athleteHead: THREE.MeshStandardMaterial;
  athleteJoint: THREE.MeshStandardMaterial;
  athleteShorts: THREE.MeshStandardMaterial;
  primaryMuscle: THREE.MeshStandardMaterial;
  secondaryMuscle: THREE.MeshStandardMaterial;
  shoeUpper: THREE.MeshStandardMaterial;
  shoeSole: THREE.MeshStandardMaterial;
  machineFrame: THREE.MeshStandardMaterial;
  machineAccent: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  knurledSteel: THREE.MeshStandardMaterial;
  leatherPad: THREE.MeshStandardMaterial;
  rubberPlate: THREE.MeshStandardMaterial;
  plateAccent: THREE.MeshStandardMaterial;
  gripAccent: THREE.MeshStandardMaterial;
  cableLine: THREE.MeshStandardMaterial;
  floorMat: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  textures: THREE.Texture[];
  dispose: () => void;
}

function createKnurlBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#c8c8c8';
  ctx.lineWidth = 2;
  for (let i = -128; i < 256; i += 8) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 128, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(i, 128);
    ctx.lineTo(i + 128, 0);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createLeatherBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#7c7c7c';
  ctx.fillRect(0, 0, 128, 128);
  // Subtle athletic pebble grain
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const shade = 110 + ((x * 17 + y * 31) % 34);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x, y, 3, 3);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 4);
  tex.anisotropy = maxAniso;
  return tex;
}

function createGymFloorTexture(maxAniso: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#11151d';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle EPDM rubber micro-flecks
  for (let i = 0; i < 1600; i++) {
    const x = (i * 97) % 512;
    const y = (i * 193) % 512;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(200,241,53,0.055)' : 'rgba(255,255,255,0.032)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp studio grid lines
  ctx.strokeStyle = 'rgba(255,255,255,0.055)';
  ctx.lineWidth = 2;
  for (let p = 0; p <= 512; p += 128) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(512, p);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = maxAniso;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.32)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStudioMaterials(renderer: THREE.WebGLRenderer): StudioMaterials {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const knurlTex = createKnurlBumpTexture(maxAniso);
  const leatherTex = createLeatherBumpTexture(maxAniso);
  const floorTex = createGymFloorTexture(maxAniso);
  const shadowTex = createContactShadowTexture();

  const athleteBody = new THREE.MeshStandardMaterial({
    color: 0x3b4454,
    roughness: 0.56,
    metalness: 0.14,
  });

  const athleteHead = new THREE.MeshStandardMaterial({
    color: 0x4b5568,
    roughness: 0.44,
    metalness: 0.18,
  });

  const athleteJoint = new THREE.MeshStandardMaterial({
    color: 0x333c4c,
    roughness: 0.48,
    metalness: 0.22,
  });

  const athleteShorts = new THREE.MeshStandardMaterial({
    color: 0x1d232f,
    roughness: 0.78,
    metalness: 0.05,
  });

  const primaryMuscle = new THREE.MeshStandardMaterial({
    color: 0xc8f135,
    emissive: 0x84cc16,
    emissiveIntensity: 0.45,
    roughness: 0.36,
    metalness: 0.12,
  });

  const secondaryMuscle = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.25,
    roughness: 0.42,
    metalness: 0.12,
  });

  const shoeUpper = new THREE.MeshStandardMaterial({
    color: 0x181d27,
    roughness: 0.7,
    metalness: 0.08,
  });

  const shoeSole = new THREE.MeshStandardMaterial({
    color: 0xdbe5f2,
    roughness: 0.52,
    metalness: 0.05,
  });

  const machineFrame = new THREE.MeshStandardMaterial({
    color: 0x262e3d,
    roughness: 0.42,
    metalness: 0.62,
  });

  const machineAccent = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.3,
    metalness: 0.78,
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xd8e2ee,
    roughness: 0.16,
    metalness: 0.94,
  });

  const knurledSteel = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.24,
    metalness: 0.9,
    bumpMap: knurlTex,
    bumpScale: 0.008,
  });

  const leatherPad = new THREE.MeshStandardMaterial({
    color: 0x181c24,
    roughness: 0.74,
    metalness: 0.06,
    bumpMap: leatherTex,
    bumpScale: 0.006,
  });

  const rubberPlate = new THREE.MeshStandardMaterial({
    color: 0x151820,
    roughness: 0.86,
    metalness: 0.08,
  });

  const plateAccent = new THREE.MeshStandardMaterial({
    color: 0xc8f135,
    emissive: 0x4d7c0f,
    emissiveIntensity: 0.2,
    roughness: 0.35,
    metalness: 0.35,
  });

  const gripAccent = new THREE.MeshStandardMaterial({
    color: 0xc8f135,
    roughness: 0.52,
    metalness: 0.2,
  });

  const cableLine = new THREE.MeshStandardMaterial({
    color: 0xe2f876,
    emissive: 0x84cc16,
    emissiveIntensity: 0.35,
    roughness: 0.3,
    metalness: 0.6,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: floorTex,
    roughness: 0.88,
    metalness: 0.05,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });

  const allMaterials = [
    athleteBody,
    athleteHead,
    athleteJoint,
    athleteShorts,
    primaryMuscle,
    secondaryMuscle,
    shoeUpper,
    shoeSole,
    machineFrame,
    machineAccent,
    chrome,
    knurledSteel,
    leatherPad,
    rubberPlate,
    plateAccent,
    gripAccent,
    cableLine,
    floorMat,
    contactShadow,
  ];
  const textures = [knurlTex, leatherTex, floorTex, shadowTex];

  return {
    athleteBody,
    athleteHead,
    athleteJoint,
    athleteShorts,
    primaryMuscle,
    secondaryMuscle,
    shoeUpper,
    shoeSole,
    machineFrame,
    machineAccent,
    chrome,
    knurledSteel,
    leatherPad,
    rubberPlate,
    plateAccent,
    gripAccent,
    cableLine,
    floorMat,
    contactShadow,
    textures,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
