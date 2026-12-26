import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AudioCategory } from '../types';
import { WIRED_EARPHONE_MODELS, WIRELESS_AIRBUD_MODELS } from '../constants';

export interface AudioThreeDesignProps {
  name: string;
  audioCategory: AudioCategory;
  audioModelId: string;
  color: string;
  skin: string;
  driverSize: number;
  ancDb: number;
  transparency: boolean;
  spatialAudio: boolean;
  codecs: string;
  btVersion: string;
  cableMaterial: 'tpe' | 'ofc_braided' | 'silver_litz';
  impedance: number;
  hasInlineMic: boolean;
  lidOpen: boolean;
  budsEjected: boolean;
}

interface AudioThreeViewportProps {
  accDesign: AudioThreeDesignProps;
  rotation: { x: number; y: number };
  scale: number;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.04,
    size / 2,
    size / 2,
    size * 0.48
  );
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.45, 'rgba(0, 0, 0, 0.24)');
  grad.addColorStop(0.75, 'rgba(0, 0, 0, 0.06)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createBadgeTexture(
  primaryText: string,
  subText: string,
  bgColor: string,
  accentColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(96, 96, 12, 128, 128, 128);
  grad.addColorStop(0, '#4a3f3b');
  grad.addColorStop(0.6, bgColor);
  grad.addColorStop(1, '#141110');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(128, 128, 115, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = '900 64px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(primaryText.slice(0, 5).toUpperCase(), 128, subText ? 114 : 130);

  ctx.fillStyle = '#ff4500';
  ctx.beginPath();
  ctx.arc(64, subText ? 84 : 96, 6.5, 0, Math.PI * 2);
  ctx.fill();

  if (subText) {
    ctx.fillStyle = accentColor;
    ctx.font = '700 25px monospace';
    ctx.fillText(subText.slice(0, 10).toUpperCase(), 128, 170);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createVerticalBarrelTexture(
  label: string,
  bgColor: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 256, 256);

  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#f4f4f5';
  ctx.font = '900 54px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.slice(0, 5).toUpperCase(), 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createMeshGrilleTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#71717a';
  for (let y = 10; y < 120; y += 12) {
    for (let x = 10; x < 120; x += 12) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel = 0.03
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const w = Math.max(0.04, width - bevel * 2);
  const h = Math.max(0.04, height - bevel * 2);
  const r = Math.min(radius, w / 2 - 0.005, h / 2 - 0.005);
  const x0 = -w / 2;
  const y0 = -h / 2;

  shape.moveTo(x0 + r, y0);
  shape.lineTo(x0 + w - r, y0);
  shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  shape.lineTo(x0 + w, y0 + h - r);
  shape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  shape.lineTo(x0 + r, y0 + h);
  shape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, depth - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 20,
  });
  geo.center();
  return geo;
}

function createHorizontalPillGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  bevel = 0.025
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const w = Math.max(0.1, width - bevel * 2);
  const d = Math.max(0.1, depth - bevel * 2);
  const r = Math.min(cornerRadius, w / 2 - 0.01, d / 2 - 0.01);
  const x0 = -w / 2;
  const y0 = -d / 2;

  shape.moveTo(x0 + r, y0);
  shape.lineTo(x0 + w - r, y0);
  shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  shape.lineTo(x0 + w, y0 + d - r);
  shape.quadraticCurveTo(x0 + w, y0 + d, x0 + w - r, y0 + d);
  shape.lineTo(x0 + r, y0 + d);
  shape.quadraticCurveTo(x0, y0 + d, x0, y0 + d - r);
  shape.lineTo(x0, y0 + r);
  shape.quadraticCurveTo(x0, y0, x0 + r, y0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.04, height - bevel * 2),
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: bevel,
    bevelThickness: bevel,
    curveSegments: 24,
  });
  geo.center();
  geo.rotateX(Math.PI / 2);
  return geo;
}

export default function AudioThreeViewport({
  accDesign,
  rotation,
  scale,
}: AudioThreeViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const targetTransformRef = useRef({
    rotX: THREE.MathUtils.degToRad(rotation.x),
    rotY: THREE.MathUtils.degToRad(rotation.y),
    scale: scale,
    lidOpen: accDesign.lidOpen,
    budsEjected: accDesign.budsEjected && accDesign.lidOpen,
  });

  const sceneRefs = useRef<{
    renderer?: THREE.WebGLRenderer;
    scene?: THREE.Scene;
    camera?: THREE.PerspectiveCamera;
    rootGroup?: THREE.Group;
    modelGroup?: THREE.Group;
    lidPivot?: THREE.Group;
    leftBudGroup?: THREE.Group;
    rightBudGroup?: THREE.Group;
    requestRender?: () => void;
    maxAniso?: number;
  }>({});

  useEffect(() => {
    targetTransformRef.current = {
      rotX: THREE.MathUtils.degToRad(rotation.x),
      rotY: THREE.MathUtils.degToRad(rotation.y),
      scale: scale,
      lidOpen: accDesign.lidOpen,
      budsEjected: accDesign.budsEjected && accDesign.lidOpen,
    };
    sceneRefs.current.requestRender?.();
  }, [rotation.x, rotation.y, scale, accDesign.lidOpen, accDesign.budsEjected]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = Math.max(320, container.clientWidth || 560);
    const height = Math.max(320, container.clientHeight || 500);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.05, 8.6);
    camera.lookAt(0, 0, 0);

    // Neutral-balanced commercial product-photography lighting rig (keeps white/silver/frost/titanium true-to-color)
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x111115, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 2.65);
    keyLight.position.set(5.5, 6.8, 6.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 1.15);
    fillLight.position.set(-5.8, 0.8, 5.2);
    scene.add(fillLight);

    const coolRimLight = new THREE.DirectionalLight(0xe0f2fe, 2.15);
    coolRimLight.position.set(0, 5.8, -5.8);
    scene.add(coolRimLight);

    const bottomBounce = new THREE.DirectionalLight(0xd4d4d8, 0.55);
    bottomBounce.position.set(0, -5.5, 2.5);
    scene.add(bottomBounce);

    // Soft grounded studio contact shadow plane beneath floating hardware
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(5.2, 5.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -2.05, 0);
    scene.add(contactShadow);

    const rootGroup = new THREE.Group();
    const modelGroup = new THREE.Group();
    rootGroup.add(modelGroup);
    scene.add(rootGroup);

    rootGroup.rotation.x = targetTransformRef.current.rotX;
    rootGroup.rotation.y = targetTransformRef.current.rotY;
    rootGroup.scale.setScalar(targetTransformRef.current.scale);

    let frameId = 0;
    let timeoutId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const allowIdleFloat = !isSoftwareGl && !prefersReducedMotion;
    const startTime = performance.now();

    function requestRender() {
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        const tgt = targetTransformRef.current;
        const dampLambda = 16;

        rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, tgt.rotX, dampLambda, dt);
        rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, tgt.rotY, dampLambda, dt);
        const nextScale = THREE.MathUtils.damp(rootGroup.scale.x, tgt.scale, dampLambda, dt);
        rootGroup.scale.setScalar(nextScale);

        if (allowIdleFloat) {
          const elapsed = (now - startTime) * 0.001;
          const floatOffset = Math.sin(elapsed * 1.25) * 0.07;
          rootGroup.position.y = floatOffset;
          const shadowScale = 1 - floatOffset * 0.85;
          contactShadow.scale.set(shadowScale, shadowScale, 1);
          shadowMat.opacity = 0.72 - floatOffset * 1.1;
        } else {
          rootGroup.position.y = 0;
          contactShadow.scale.set(1, 1, 1);
          shadowMat.opacity = 0.72;
        }

        let stillMoving =
          allowIdleFloat ||
          Math.abs(rootGroup.rotation.x - tgt.rotX) > 0.0015 ||
          Math.abs(rootGroup.rotation.y - tgt.rotY) > 0.0015 ||
          Math.abs(rootGroup.scale.x - tgt.scale) > 0.0015;

        const lidPivot = sceneRefs.current.lidPivot;
        if (lidPivot) {
          const targetLidRot = tgt.lidOpen ? -Math.PI * 0.58 : 0;
          lidPivot.rotation.x = THREE.MathUtils.damp(
            lidPivot.rotation.x,
            targetLidRot,
            dampLambda,
            dt
          );
          if (Math.abs(lidPivot.rotation.x - targetLidRot) > 0.002) {
            stillMoving = true;
          }
        }

        const leftBud = sceneRefs.current.leftBudGroup;
        const rightBud = sceneRefs.current.rightBudGroup;
        if (leftBud && rightBud) {
          const targetY = !tgt.lidOpen ? -0.14 : tgt.budsEjected ? 1.15 : 0.14;
          const targetX = tgt.budsEjected ? 0.92 : 0.56;
          const targetZ = tgt.budsEjected ? 0.22 : 0;
          const targetTilt = tgt.budsEjected ? 0.22 : 0;

          leftBud.position.y = THREE.MathUtils.damp(leftBud.position.y, targetY, dampLambda, dt);
          rightBud.position.y = THREE.MathUtils.damp(rightBud.position.y, targetY, dampLambda, dt);
          leftBud.position.x = THREE.MathUtils.damp(leftBud.position.x, -targetX, dampLambda, dt);
          rightBud.position.x = THREE.MathUtils.damp(rightBud.position.x, targetX, dampLambda, dt);
          leftBud.position.z = THREE.MathUtils.damp(leftBud.position.z, targetZ, dampLambda, dt);
          rightBud.position.z = THREE.MathUtils.damp(rightBud.position.z, targetZ, dampLambda, dt);
          leftBud.rotation.z = THREE.MathUtils.damp(leftBud.rotation.z, targetTilt, dampLambda, dt);
          rightBud.rotation.z = THREE.MathUtils.damp(
            rightBud.rotation.z,
            -targetTilt,
            dampLambda,
            dt
          );

          if (
            Math.abs(leftBud.position.y - targetY) > 0.002 ||
            Math.abs(leftBud.position.x + targetX) > 0.002
          ) {
            stillMoving = true;
          }
        }

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || stillMoving) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          timeoutId = window.setTimeout(done, 16);
        } else {
          done();
        }
      });
    }

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      rootGroup,
      modelGroup,
      requestRender,
      maxAniso: renderer.capabilities.getMaxAnisotropy(),
    };

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(260, entry.contentRect.width);
        const h = Math.max(260, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      clearTimeout(timeoutId);
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const { modelGroup, requestRender, maxAniso = 4 } = sceneRefs.current;
    if (!modelGroup || !requestRender) return;

    sceneRefs.current.lidPivot = undefined;
    sceneRefs.current.leftBudGroup = undefined;
    sceneRefs.current.rightBudGroup = undefined;

    while (modelGroup.children.length > 0) {
      const child = modelGroup.children[0];
      child.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      modelGroup.remove(child);
    }

    const isDefaultDark = !accDesign.color || accDesign.color === '#18181b';
    const shellColor = new THREE.Color(isDefaultDark ? '#322622' : accDesign.color);
    const isLight =
      accDesign.color === '#f8fafc' ||
      accDesign.color === '#cbd5e1' ||
      accDesign.color === '#eab308';

    const primaryShellMat = new THREE.MeshPhysicalMaterial({
      color: shellColor,
      metalness: 0.78,
      roughness: 0.24,
      clearcoat: 0.65,
      clearcoatRoughness: 0.16,
    });

    const glossyShellMat = new THREE.MeshPhysicalMaterial({
      color: shellColor,
      metalness: 0.18,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });

    const whitePolyMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isDefaultDark ? '#f8fafc' : accDesign.color),
      metalness: 0.08,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });

    const darkAlloyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(isDefaultDark ? '#241b18' : '#201e20'),
      metalness: 0.76,
      roughness: 0.28,
    });

    const chromeRingMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#f4f4f5'),
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 0.5,
    });

    const goldPlatedMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#facc15'),
      metalness: 0.95,
      roughness: 0.15,
      clearcoat: 0.55,
    });

    const blackInsulatorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#09090b'),
      metalness: 0.12,
      roughness: 0.78,
    });

    const rubberStrainMat = new THREE.MeshStandardMaterial({
      color: isLight ? shellColor.clone().multiplyScalar(0.88) : new THREE.Color('#221b19'),
      metalness: 0.1,
      roughness: 0.76,
    });

    const cableColorHex =
      accDesign.cableMaterial === 'silver_litz'
        ? '#cbd5e1'
        : accDesign.cableMaterial === 'ofc_braided'
        ? '#b45309'
        : accDesign.color === '#e11d48' || accDesign.color === '#f8fafc'
        ? accDesign.color
        : '#231b18';

    const cableMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(cableColorHex),
      metalness: accDesign.cableMaterial === 'tpe' ? 0.15 : 0.55,
      roughness: accDesign.cableMaterial === 'tpe' ? 0.65 : 0.32,
    });

    const cordStripeColor =
      accDesign.cableMaterial === 'silver_litz'
        ? 0x38bdf8
        : accDesign.cableMaterial === 'ofc_braided'
        ? 0xf59e0b
        : 0xff3b1f;
    const cordEdgeStripeMat = new THREE.MeshBasicMaterial({
      color: cordStripeColor,
    });

    const translucentSiliconeMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isLight ? '#e4e4e7' : '#27272a'),
      metalness: 0.05,
      roughness: 0.16,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.DoubleSide,
    });

    const foamTipMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#18181b'),
      metalness: 0.04,
      roughness: 0.92,
    });

    const meshGrilleTex = createMeshGrilleTexture(maxAniso);
    const nozzleGrilleMat = new THREE.MeshStandardMaterial({
      map: meshGrilleTex,
      metalness: 0.75,
      roughness: 0.35,
    });

    const build3DSiliconeTipGroup = (
      mode: 'silicone' | 'foam' | 'flange' = 'silicone',
      coreColorHex = '#ff3b1f'
    ) => {
      const tipGroup = new THREE.Group();

      const innerCoreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(coreColorHex),
        metalness: 0.35,
        roughness: 0.24,
        emissive: new THREE.Color(coreColorHex),
        emissiveIntensity: 0.58,
      });
      const innerStem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.145, 0.165, 0.44, 28),
        innerCoreMat
      );
      innerStem.position.y = -0.02;
      innerStem.renderOrder = 1;
      tipGroup.add(innerStem);

      const frontLip = new THREE.Mesh(
        new THREE.TorusGeometry(0.135, 0.024, 14, 28),
        blackInsulatorMat
      );
      frontLip.rotation.x = Math.PI / 2;
      frontLip.position.y = 0.21;
      tipGroup.add(frontLip);

      const grilleDisk = new THREE.Mesh(new THREE.CircleGeometry(0.13, 24), nozzleGrilleMat);
      grilleDisk.rotation.x = -Math.PI / 2;
      grilleDisk.position.y = 0.205;
      tipGroup.add(grilleDisk);

      const points: THREE.Vector2[] = [];
      if (mode === 'flange') {
        points.push(
          new THREE.Vector2(0.135, 0.24),
          new THREE.Vector2(0.25, 0.18),
          new THREE.Vector2(0.31, 0.04),
          new THREE.Vector2(0.21, 0.0),
          new THREE.Vector2(0.37, -0.11),
          new THREE.Vector2(0.4, -0.26),
          new THREE.Vector2(0.25, -0.29)
        );
      } else {
        for (let i = 0; i <= 16; i++) {
          const t = i / 16;
          const r = 0.135 + Math.sin(t * Math.PI * 0.84) * 0.26;
          const y = 0.23 - t * 0.51;
          points.push(new THREE.Vector2(r, y));
        }
        points.push(new THREE.Vector2(0.25, -0.29));
      }

      const domeGeo = new THREE.LatheGeometry(points, 36);
      const domeMesh = new THREE.Mesh(
        domeGeo,
        mode === 'foam' ? foamTipMat : translucentSiliconeMat
      );
      domeMesh.renderOrder = 2;
      tipGroup.add(domeMesh);

      return tipGroup;
    };

    const buildVerticalStripedCord = (
      length: number,
      stripeSide: -1 | 1 = -1,
      isRibbon = false,
      customCableMat?: THREE.Material
    ) => {
      const cordGroup = new THREE.Group();
      const radius = isRibbon ? 0.056 : 0.045;

      const mainCord = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius, length, 20),
        customCableMat || cableMat
      );
      if (isRibbon) mainCord.scale.set(1.45, 1, 0.48);
      cordGroup.add(mainCord);

      const stripeMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.015, 0.015, length, 12),
        cordEdgeStripeMat
      );
      stripeMesh.position.set(stripeSide * (isRibbon ? 0.074 : 0.043), 0, 0.012);
      cordGroup.add(stripeMesh);

      return cordGroup;
    };

    // ========================================================================
    // BRANCH 1: WIRED IN-EAR EARPHONES & USB-C IEMs (All 12 Distinct Models)
    // Exact 4-column studio showcase matching image_ae8b528d.png
    // ========================================================================
    if (
      accDesign.audioCategory === 'wired_earphones' ||
      accDesign.audioCategory === 'usb_c_wired'
    ) {
      const activeWiredModel =
        WIRED_EARPHONE_MODELS.find((m) => m.id === accDesign.audioModelId) ||
        (accDesign.audioCategory === 'usb_c_wired'
          ? WIRED_EARPHONE_MODELS[7]
          : WIRED_EARPHONE_MODELS[3]);

      const style = activeWiredModel.style;
      const isUsbC =
        accDesign.audioCategory === 'usb_c_wired' || activeWiredModel.connector === 'usb_c';
      const isMonoLapel = style === 'mono_lapel';
      const isFoamFlathead = style === 'foam_flathead';
      const isWhiteClick = style === 'white_click';
      const isContouredPod = style === 'contoured_pod';
      const isTransparentIem = style === 'resin_stage' || style === 'tribrid_est';
      const isPlanarTi = style === 'planar_ti';
      const isFlatRibbon = style === 'flat_ribbon';

      const wiredStage = new THREE.Group();
      wiredStage.position.y = 0.24;

      const brandCode =
        (accDesign.name || '').trim().split(/\s+/)[0]?.slice(0, 4).toUpperCase() || 'JBL';
      const subBadge =
        style === 'mono_lapel'
          ? 'MONO'
          : style === 'foam_flathead'
          ? '15MM'
          : style === 'walkman_canal'
          ? 'BASS'
          : style === 'white_click'
          ? 'CLICK'
          : style === 'flat_ribbon'
          ? 'TOUR'
          : style === 'contoured_pod'
          ? 'POD'
          : style === 'kevlar_dual'
          ? 'HYBRID'
          : style === 'usbc_anc'
          ? 'ANC'
          : style === 'resin_stage'
          ? '5-BA'
          : style === 'planar_ti'
          ? 'PLANAR'
          : style === 'usbc_dsp'
          ? '32-BIT'
          : 'EST';

      const emblemTex = createBadgeTexture(
        brandCode,
        subBadge,
        isDefaultDark ? '#322622' : accDesign.color,
        isPlanarTi || style === 'kevlar_dual' || style === 'tribrid_est' ? '#facc15' : '#e4e4e7',
        maxAniso
      );
      const emblemFaceMat = new THREE.MeshStandardMaterial({
        map: emblemTex,
        metalness: 0.64,
        roughness: 0.24,
      });

      const barrelLogoTex = createVerticalBarrelTexture(
        brandCode,
        isDefaultDark ? '#241c19' : '#1f1c1d',
        maxAniso
      );
      const barrelLogoMat = new THREE.MeshStandardMaterial({
        map: barrelLogoTex,
        metalness: 0.68,
        roughness: 0.28,
      });

      // Helper: Embossed 'L' / 'R' Stem + Vertical Striped Drop Cord
      const attachStemAndCord = (
        parent: THREE.Group,
        stemX: number,
        stemY: number,
        stemZ: number,
        isLeft: boolean,
        cordBottomY: number,
        hasMmcx: boolean,
        useWhiteStem = false
      ) => {
        const stemGroup = new THREE.Group();
        stemGroup.position.set(stemX, stemY, stemZ);

        if (hasMmcx) {
          const mmcxRing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.14, 0.1, 24),
            goldPlatedMat
          );
          mmcxRing.position.y = 0.24;
          stemGroup.add(mmcxRing);
        }

        const stemBody = new THREE.Mesh(
          createRoundedBoxGeometry(0.26, 0.52, 0.22, 0.075, 0.025),
          useWhiteStem ? whitePolyMat : rubberStrainMat
        );
        stemGroup.add(stemBody);

        const lrCanvas = document.createElement('canvas');
        lrCanvas.width = 128;
        lrCanvas.height = 128;
        const lrCtx = lrCanvas.getContext('2d')!;
        lrCtx.clearRect(0, 0, 128, 128);
        lrCtx.fillStyle = useWhiteStem ? 'rgba(15,23,42,0.45)' : 'rgba(255,255,255,0.28)';
        lrCtx.font = '800 84px system-ui, sans-serif';
        lrCtx.textAlign = 'center';
        lrCtx.textBaseline = 'middle';
        lrCtx.fillText(isLeft ? 'L' : 'R', 64, 68);
        const lrTex = new THREE.CanvasTexture(lrCanvas);
        const lrPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(0.17, 0.17),
          new THREE.MeshBasicMaterial({ map: lrTex, transparent: true })
        );
        lrPlane.position.set(0, -0.03, 0.114);
        stemGroup.add(lrPlane);

        parent.add(stemGroup);

        const cordTopY = stemY - 0.24;
        const cordLen = Math.max(0.5, cordTopY - cordBottomY);
        const straightCord = buildVerticalStripedCord(
          cordLen,
          isLeft ? 1 : -1,
          isFlatRibbon,
          useWhiteStem ? whitePolyMat : undefined
        );
        straightCord.position.set(stemX, cordTopY - cordLen / 2, stemZ);
        parent.add(straightCord);
      };

      const buildStudioEarbud3D = (side: 'left' | 'right') => {
        const isLeft = side === 'left';
        const dir = isLeft ? 1 : -1;
        const budRoot = new THREE.Group();
        const cordBottomY = isLeft ? -3.45 : -2.05;

        // ------------------------------------------------------------------
        // MODEL VARIANT A: 2001 CLASSIC 15MM FOAM FLATHEAD (`foam_flathead`)
        // ------------------------------------------------------------------
        if (isFoamFlathead) {
          const headGroup = new THREE.Group();
          budRoot.add(headGroup);

          const rearCone = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.42, 0.42, 32),
            primaryShellMat
          );
          rearCone.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          rearCone.position.x = -dir * 0.18;
          headGroup.add(rearCone);

          const rearCap = new THREE.Mesh(
            new THREE.CircleGeometry(0.19, 28),
            emblemFaceMat
          );
          rearCap.position.set(-dir * 0.28, 0, 0.18);
          headGroup.add(rearCap);

          // Wide 15mm Perforated Sponge Foam Cushion Pad
          const foamPad = new THREE.Mesh(
            new THREE.CylinderGeometry(0.49, 0.46, 0.24, 36),
            foamTipMat
          );
          foamPad.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          foamPad.position.x = dir * 0.16;
          headGroup.add(foamPad);

          const chromeRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.45, 0.025, 14, 36),
            chromeRingMat
          );
          chromeRim.rotation.y = Math.PI / 2;
          chromeRim.position.x = dir * 0.04;
          headGroup.add(chromeRim);

          attachStemAndCord(budRoot, -dir * 0.28, -0.44, 0.04, isLeft, cordBottomY, false);
          return budRoot;
        }

        // ------------------------------------------------------------------
        // MODEL VARIANT B: 2004 WHITE CLICK-WHEEL DISH BUD (`white_click`)
        // ------------------------------------------------------------------
        if (isWhiteClick) {
          const headGroup = new THREE.Group();
          budRoot.add(headGroup);

          const dishHousing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.44, 0.38, 36),
            whitePolyMat
          );
          dishHousing.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          dishHousing.position.x = -dir * 0.14;
          headGroup.add(dishHousing);

          const greyRubberRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.43, 0.04, 16, 36),
            new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 })
          );
          greyRubberRing.rotation.y = Math.PI / 2;
          greyRubberRing.position.x = dir * 0.06;
          headGroup.add(greyRubberRing);

          const speakerMeshDisk = new THREE.Mesh(
            new THREE.CircleGeometry(0.41, 32),
            nozzleGrilleMat
          );
          speakerMeshDisk.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
          speakerMeshDisk.position.x = dir * 0.09;
          headGroup.add(speakerMeshDisk);

          attachStemAndCord(budRoot, -dir * 0.26, -0.46, 0.04, isLeft, cordBottomY, false, true);
          return budRoot;
        }

        // ------------------------------------------------------------------
        // MODEL VARIANT C: 2012 CONTOURED OPEN-FIT POD (`contoured_pod`)
        // ------------------------------------------------------------------
        if (isContouredPod) {
          const podGroup = new THREE.Group();
          budRoot.add(podGroup);

          const mainDrop = new THREE.Mesh(
            new THREE.SphereGeometry(0.38, 32, 32),
            glossyShellMat
          );
          mainDrop.scale.set(1.28, 0.96, 0.86);
          mainDrop.position.x = -dir * 0.06;
          podGroup.add(mainDrop);

          const nozzleHorn = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.31, 0.26, 32),
            glossyShellMat
          );
          nozzleHorn.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          nozzleHorn.position.x = dir * 0.38;
          podGroup.add(nozzleHorn);

          const ovalGrille = new THREE.Mesh(
            new THREE.CircleGeometry(0.2, 28),
            nozzleGrilleMat
          );
          ovalGrille.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
          ovalGrille.position.x = dir * 0.515;
          podGroup.add(ovalGrille);

          const bassVent = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.035, 0.14, 8, 16),
            blackInsulatorMat
          );
          bassVent.rotation.z = Math.PI / 2;
          bassVent.position.set(-dir * 0.22, 0.05, 0.32);
          podGroup.add(bassVent);

          attachStemAndCord(budRoot, -dir * 0.28, -0.48, 0.04, isLeft, cordBottomY, false);
          return budRoot;
        }

        // ------------------------------------------------------------------
        // MODEL VARIANT D: CUSTOM RESIN STAGE / TRIBRID / PLANAR IEMs
        // (`resin_stage`, `tribrid_est`, `planar_ti`)
        // ------------------------------------------------------------------
        if (isTransparentIem || isPlanarTi) {
          const iemGroup = new THREE.Group();
          budRoot.add(iemGroup);

          const shellMat = isTransparentIem
            ? new THREE.MeshPhysicalMaterial({
                color: shellColor,
                metalness: 0.08,
                roughness: 0.12,
                transparent: true,
                opacity: 0.56,
                depthWrite: false,
                clearcoat: 1.0,
              })
            : primaryShellMat;

          const iemBody = new THREE.Mesh(
            createRoundedBoxGeometry(0.68, 0.64, 0.42, 0.24, 0.05),
            shellMat
          );
          iemBody.position.set(-dir * 0.18, 0.02, 0);
          iemGroup.add(iemBody);

          // Front Faceplate (Gold Planar Laser Grille or Branded IEM Emblem)
          const faceplate = new THREE.Mesh(
            new THREE.CircleGeometry(0.26, 32),
            emblemFaceMat
          );
          faceplate.position.set(-dir * 0.2, 0.02, 0.22);
          iemGroup.add(faceplate);

          const faceplateRim = new THREE.Mesh(
            new THREE.TorusGeometry(0.265, 0.022, 14, 32),
            goldPlatedMat
          );
          faceplateRim.position.set(-dir * 0.2, 0.02, 0.215);
          iemGroup.add(faceplateRim);

          if (isTransparentIem) {
            const baDriver1 = new THREE.Mesh(
              new THREE.BoxGeometry(0.22, 0.14, 0.14),
              goldPlatedMat
            );
            baDriver1.position.set(-dir * 0.12, 0.1, 0);
            const baDriver2 = new THREE.Mesh(
              new THREE.BoxGeometry(0.18, 0.12, 0.12),
              chromeRingMat
            );
            baDriver2.position.set(-dir * 0.22, -0.08, 0);
            iemGroup.add(baDriver1, baDriver2);
          }

          const nozzleNeck = new THREE.Mesh(
            new THREE.CylinderGeometry(0.2, 0.26, 0.28, 32),
            goldPlatedMat
          );
          nozzleNeck.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          nozzleNeck.position.set(dir * 0.22, 0, 0);
          iemGroup.add(nozzleNeck);

          const tipGroup = build3DSiliconeTipGroup(
            isPlanarTi ? 'foam' : 'silicone',
            isPlanarTi ? '#facc15' : '#38bdf8'
          );
          tipGroup.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          tipGroup.position.set(dir * 0.5, 0, 0);
          iemGroup.add(tipGroup);

          attachStemAndCord(budRoot, -dir * 0.34, -0.48, 0.04, isLeft, cordBottomY, true);
          return budRoot;
        }

        // ------------------------------------------------------------------
        // MODEL VARIANT E: STUDIO ANGLED FLUTED CANALPHONE (JBL C200SI Reference)
        // (`walkman_canal`, `flat_ribbon`, `kevlar_dual`, `usbc_anc`, `usbc_dsp`, `mono_lapel`)
        // Exact single rear circular logo boss angled toward viewer + horizontal fluted barrel
        // ------------------------------------------------------------------
        const headGroup = new THREE.Group();
        budRoot.add(headGroup);

        // 1. Rear Cylindrical Emblem Housing Boss angled toward viewer (single clean cap, no duplicate boss!)
        const rearBossGroup = new THREE.Group();
        rearBossGroup.position.set(-dir * 0.42, 0.02, 0.06);
        rearBossGroup.rotation.y = isLeft ? -0.42 : 0.42;

        const rearBossCyl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.34, 0.26, 36),
          primaryShellMat
        );
        rearBossCyl.rotation.x = Math.PI / 2;
        rearBossGroup.add(rearBossCyl);

        const logoCapDisk = new THREE.Mesh(
          new THREE.CircleGeometry(0.305, 36),
          emblemFaceMat
        );
        logoCapDisk.position.z = 0.134;
        rearBossGroup.add(logoCapDisk);

        const logoBevelRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.31, 0.02, 16, 36),
          chromeRingMat
        );
        logoBevelRing.position.z = 0.125;
        rearBossGroup.add(logoBevelRing);

        headGroup.add(rearBossGroup);

        // Smooth transition collar connecting Rear Boss to Horizontal Fluted Chamber
        const midStepRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.345, 0.028, 16, 36),
          chromeRingMat
        );
        midStepRing.rotation.y = Math.PI / 2;
        midStepRing.position.set(-dir * 0.22, 0, 0);
        headGroup.add(midStepRing);

        // 2. Stepped Metallic Acoustic Chamber Barrel along X axis
        const barrelPts: THREE.Vector2[] = [
          new THREE.Vector2(0.01, -0.26),
          new THREE.Vector2(0.36, -0.26),
          new THREE.Vector2(0.39, -0.12),
          new THREE.Vector2(0.38, 0.08),
          new THREE.Vector2(0.31, 0.22),
          new THREE.Vector2(0.23, 0.34),
          new THREE.Vector2(0.01, 0.34),
        ];
        const barrelGeo = new THREE.LatheGeometry(barrelPts, 36);
        const barrelMesh = new THREE.Mesh(barrelGeo, primaryShellMat);
        barrelMesh.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
        headGroup.add(barrelMesh);

        // 6 Sculpted Longitudinal Flutes / Ribs around Main Chamber (Exact JBL Reference)
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const flute = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.042, 0.2, 10, 16),
            darkAlloyMat
          );
          flute.rotation.z = Math.PI / 2;
          flute.position.set(
            -dir * 0.02,
            Math.cos(angle) * 0.365,
            Math.sin(angle) * 0.365
          );
          headGroup.add(flute);
        }

        // USB-C ANC / DSP accent ring on chamber
        if (style === 'usbc_anc' || style === 'usbc_dsp') {
          const dspRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.385, 0.018, 12, 32),
            new THREE.MeshBasicMaterial({
              color: style === 'usbc_dsp' ? 0x38bdf8 : 0x10b981,
            })
          );
          dspRing.rotation.y = Math.PI / 2;
          dspRing.position.x = dir * 0.08;
          headGroup.add(dspRing);
        }

        // 3. Bright Polished Silver / Gold Chamfer Ring at Nozzle Neck
        const neckRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.295, 0.032, 16, 36),
          style === 'kevlar_dual' ? goldPlatedMat : chromeRingMat
        );
        neckRing.rotation.y = Math.PI / 2;
        neckRing.position.x = dir * 0.23;
        headGroup.add(neckRing);

        // 4. Coaxial Smoked Translucent Silicone Eartip + Glowing Orange-Red Inner Core
        const tipMode = style === 'walkman_canal' ? 'flange' : 'silicone';
        const coreHex = style === 'usbc_dsp' ? '#38bdf8' : '#ff3b1f';
        const tipGroup = build3DSiliconeTipGroup(tipMode, coreHex);
        tipGroup.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
        tipGroup.position.set(dir * 0.52, 0, 0);
        headGroup.add(tipGroup);

        // 5. Tapered Strain-Relief Stem & Vertical Striped Drop Cord directly under Rear Boss
        attachStemAndCord(budRoot, -dir * 0.42, -0.48, 0.06, isLeft, cordBottomY, false);

        return budRoot;
      };

      // Add Upper 'L' Earbud (Staggered upper-middle, pointing right)
      const leftEarbud = buildStudioEarbud3D('left');
      leftEarbud.position.set(0.08, 1.05, 0);
      wiredStage.add(leftEarbud);

      // Add Lower 'R' Earbud (Staggered lower-middle, pointing left; omitted only for 1999 Single-Ear Mono)
      if (!isMonoLapel) {
        const rightEarbud = buildStudioEarbud3D('right');
        rightEarbud.position.set(0.12, -0.35, 0);
        wiredStage.add(rightEarbud);
      }

      // ======================================================================
      // COLUMN 1 (x = -1.55): STRAIGHT VERTICAL CORD + SCULPTED 3D INLINE MIC
      // ======================================================================
      const leftColGroup = new THREE.Group();
      leftColGroup.position.set(-1.55, -0.1, 0.06);

      const fullLeftCord = buildVerticalStripedCord(
        4.9,
        -1,
        isFlatRibbon,
        isWhiteClick ? whitePolyMat : undefined
      );
      leftColGroup.add(fullLeftCord);

      const remoteGroup = new THREE.Group();
      remoteGroup.position.set(0, 0.02, 0.04);

      const isDigitalDsp = style === 'usbc_anc' || style === 'usbc_dsp';
      const remoteMat = isWhiteClick
        ? whitePolyMat
        : isContouredPod
        ? glossyShellMat
        : primaryShellMat;

      const upperBlock = new THREE.Mesh(
        createRoundedBoxGeometry(0.36, 0.42, 0.26, 0.06, 0.025),
        remoteMat
      );
      upperBlock.position.y = 0.62;
      remoteGroup.add(upperBlock);

      const lowerBlock = new THREE.Mesh(
        createRoundedBoxGeometry(0.36, 0.56, 0.26, 0.06, 0.025),
        remoteMat
      );
      lowerBlock.position.y = -0.58;
      remoteGroup.add(lowerBlock);

      const centerSaddle = new THREE.Mesh(
        createRoundedBoxGeometry(0.33, 0.82, 0.19, 0.05, 0.02),
        darkAlloyMat
      );
      centerSaddle.position.set(0, 0.04, -0.02);
      remoteGroup.add(centerSaddle);

      const topSaddleLip = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.025, 0.23),
        chromeRingMat
      );
      topSaddleLip.position.set(0, 0.42, 0);
      const botSaddleLip = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.025, 0.23),
        chromeRingMat
      );
      botSaddleLip.position.set(0, -0.31, 0);
      remoteGroup.add(topSaddleLip, botSaddleLip);

      if (accDesign.hasInlineMic) {
        const pillButton = new THREE.Mesh(
          createRoundedBoxGeometry(0.16, 0.34, 0.08, 0.075, 0.02),
          remoteMat
        );
        pillButton.position.set(0, 0.06, 0.075);
        remoteGroup.add(pillButton);

        const buttonRim = new THREE.Mesh(
          createRoundedBoxGeometry(0.19, 0.37, 0.04, 0.085, 0.01),
          blackInsulatorMat
        );
        buttonRim.position.set(0, 0.06, 0.055);
        remoteGroup.add(buttonRim);
      }

      if (isDigitalDsp) {
        const ancLed = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.18, 0.02),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        ancLed.position.set(0.11, 0.62, 0.13);
        remoteGroup.add(ancLed);
      }

      const micHole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.05, 18),
        blackInsulatorMat
      );
      micHole.rotation.x = Math.PI / 2;
      micHole.position.set(0, -0.46, 0.12);
      remoteGroup.add(micHole);

      leftColGroup.add(remoteGroup);
      wiredStage.add(leftColGroup);

      // ======================================================================
      // COLUMN 4 (x = +1.55): UPWARD-POINTING 3.5MM GOLD TRRS / USB-C PLUG
      // ======================================================================
      const plugGroup = new THREE.Group();
      plugGroup.position.set(1.55, -0.86, 0.06);

      if (isUsbC) {
        const usbcTongue = new THREE.Mesh(
          createRoundedBoxGeometry(0.26, 0.44, 0.11, 0.04, 0.015),
          chromeRingMat
        );
        usbcTongue.position.y = 0.96;
        plugGroup.add(usbcTongue);

        const dacCollar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.21, 0.21, 0.09, 28),
          goldPlatedMat
        );
        dacCollar.position.y = 0.72;
        plugGroup.add(dacCollar);
      } else {
        const pinGroup = new THREE.Group();
        pinGroup.position.y = 0.68;

        const baseStep = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14, 0.16, 0.05, 28),
          goldPlatedMat
        );
        baseStep.position.y = 0.025;
        pinGroup.add(baseStep);

        const sleeve = new THREE.Mesh(
          new THREE.CylinderGeometry(0.092, 0.092, 0.2, 28),
          goldPlatedMat
        );
        sleeve.position.y = 0.15;
        pinGroup.add(sleeve);

        const ins1 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.093, 0.093, 0.04, 28),
          blackInsulatorMat
        );
        ins1.position.y = 0.27;
        pinGroup.add(ins1);

        const ring2 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.092, 0.092, 0.16, 28),
          goldPlatedMat
        );
        ring2.position.y = 0.37;
        pinGroup.add(ring2);

        const ins2 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.093, 0.093, 0.04, 28),
          blackInsulatorMat
        );
        ins2.position.y = 0.47;
        pinGroup.add(ins2);

        const ring1 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.092, 0.15, 28),
          goldPlatedMat
        );
        ring1.position.y = 0.565;
        pinGroup.add(ring1);

        const ins3 = new THREE.Mesh(
          new THREE.CylinderGeometry(0.078, 0.086, 0.035, 28),
          blackInsulatorMat
        );
        ins3.position.y = 0.655;
        pinGroup.add(ins3);

        const tipPts = [
          new THREE.Vector2(0.001, 0.67),
          new THREE.Vector2(0.065, 0.67),
          new THREE.Vector2(0.096, 0.74),
          new THREE.Vector2(0.048, 0.88),
          new THREE.Vector2(0.001, 0.89),
        ];
        const goldTip = new THREE.Mesh(
          new THREE.LatheGeometry(tipPts, 32),
          goldPlatedMat
        );
        pinGroup.add(goldTip);

        if (isMonoLapel) {
          pinGroup.scale.set(0.78, 0.9, 0.78);
        }
        plugGroup.add(pinGroup);
      }

      const plugBarrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.21, 0.21, 0.68, 36),
        barrelLogoMat
      );
      plugBarrel.rotation.y = -Math.PI / 2;
      plugBarrel.position.y = 0.34;
      plugGroup.add(plugBarrel);

      const plugBoot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.195, 0.105, 0.54, 32),
        isWhiteClick ? whitePolyMat : rubberStrainMat
      );
      plugBoot.position.y = -0.27;
      plugGroup.add(plugBoot);

      const bootDimple = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 16, 16),
        blackInsulatorMat
      );
      bootDimple.position.set(0, -0.34, 0.115);
      plugGroup.add(bootDimple);

      const plugCord = buildVerticalStripedCord(
        1.5,
        -1,
        isFlatRibbon,
        isWhiteClick ? whitePolyMat : undefined
      );
      plugCord.position.y = -1.28;
      plugGroup.add(plugCord);

      wiredStage.add(plugGroup);
      modelGroup.add(wiredStage);
      requestRender();
      return;
    }

    // ========================================================================
    // BRANCH 2: OVER-EAR STUDIO MONITOR HEADPHONES (`wired_headphones`)
    // ========================================================================
    if (accDesign.audioCategory === 'wired_headphones') {
      const cansGroup = new THREE.Group();
      cansGroup.position.y = 0.24;

      // 1. Wide Padded Leatherette Headband Arch (flattened oval cross-section)
      const headbandArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.48, 0.14, 24, 64, Math.PI),
        primaryShellMat
      );
      headbandArch.scale.set(1, 1, 1.55);
      headbandArch.position.y = 0.42;
      cansGroup.add(headbandArch);

      const innerPadArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.38, 0.085, 18, 48, Math.PI * 0.82),
        foamTipMat
      );
      innerPadArch.rotation.z = Math.PI * 0.09;
      innerPadArch.scale.set(1, 1, 1.45);
      innerPadArch.position.y = 0.42;
      cansGroup.add(innerPadArch);

      // 2. Left & Right Headband End-Caps, Telescoping Sliders, Yoke Forks & Earcups
      (['left', 'right'] as const).forEach((side) => {
        const isLeft = side === 'left';
        const sign = isLeft ? -1 : 1;

        // Headband End-Cap Block with Gold Accent Collar
        const endCap = new THREE.Mesh(
          createRoundedBoxGeometry(0.26, 0.34, 0.42, 0.06, 0.02),
          darkAlloyMat
        );
        endCap.position.set(sign * 1.48, 0.36, 0);
        cansGroup.add(endCap);

        // Telescoping Stainless Steel Slider Rod
        const sliderRod = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.56, 20),
          chromeRingMat
        );
        sliderRod.position.set(sign * 1.48, -0.02, 0);
        cansGroup.add(sliderRod);

        // Symmetric Tilted Earcup + Yoke Assembly Group
        const cupGroup = new THREE.Group();
        cupGroup.position.set(sign * 1.36, -0.58, 0);
        cupGroup.rotation.z = sign * -0.15;

        // Two-Pronged Hinged Yoke Fork wrapping front & back of earcup and meeting slider rod at top
        const yokeFork = new THREE.Mesh(
          new THREE.TorusGeometry(0.46, 0.042, 14, 32, Math.PI),
          chromeRingMat
        );
        yokeFork.rotation.y = Math.PI / 2;
        yokeFork.scale.set(1.02, 0.92, 1);
        yokeFork.position.set(sign * 0.08, 0.02, 0);
        cupGroup.add(yokeFork);

        // Yoke Pivot Pins on Front & Rear of Earcup
        [-0.46, 0.46].forEach((zPin) => {
          const pin = new THREE.Mesh(
            new THREE.CylinderGeometry(0.05, 0.05, 0.12, 16),
            goldPlatedMat
          );
          pin.rotation.x = Math.PI / 2;
          pin.position.set(sign * 0.08, 0.02, zPin);
          cupGroup.add(pin);
        });

        // Outer CNC Anodized Aluminum Earcup Shell
        const outerCup = new THREE.Mesh(
          new THREE.CylinderGeometry(0.52, 0.64, 0.36, 36),
          primaryShellMat
        );
        outerCup.rotation.z = sign * (Math.PI / 2);
        outerCup.position.x = sign * 0.1;
        outerCup.scale.set(1.2, 1, 0.94);
        cupGroup.add(outerCup);

        // Outer Perforated Acoustic Grille Plate + Gold Trim Ring
        const outerGrille = new THREE.Mesh(
          new THREE.CircleGeometry(0.45, 32),
          nozzleGrilleMat
        );
        outerGrille.rotation.y = isLeft ? -Math.PI / 2 : Math.PI / 2;
        outerGrille.position.x = sign * 0.29;
        outerGrille.scale.set(0.94, 1.2, 1);
        cupGroup.add(outerGrille);

        const outerRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.46, 0.032, 16, 36),
          goldPlatedMat
        );
        outerRing.rotation.y = Math.PI / 2;
        outerRing.position.x = sign * 0.29;
        outerRing.scale.set(0.94, 1.2, 1);
        cupGroup.add(outerRing);

        // Plush Circumaural Memory-Foam Ear Cushion
        const earCushion = new THREE.Mesh(
          new THREE.TorusGeometry(0.5, 0.17, 24, 42),
          foamTipMat
        );
        earCushion.rotation.y = Math.PI / 2;
        earCushion.position.x = -sign * 0.14;
        earCushion.scale.set(0.94, 1.22, 1);
        cupGroup.add(earCushion);

        // Inner Perforated Transducer Baffle
        const driverBaffle = new THREE.Mesh(
          new THREE.CircleGeometry(0.46, 32),
          nozzleGrilleMat
        );
        driverBaffle.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
        driverBaffle.position.x = -sign * 0.06;
        cupGroup.add(driverBaffle);

        // Bottom Brass Strain-Relief Jack Socket
        const brassJack = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.048, 0.22, 18),
          goldPlatedMat
        );
        brassJack.position.set(0, -0.74, 0);
        cupGroup.add(brassJack);

        cansGroup.add(cupGroup);

        // Braided Y-Cable Branch from Earcup to Splitter
        const branchCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sign * 1.24, -1.24, 0),
          new THREE.Vector3(sign * 0.72, -1.68, 0.12),
          new THREE.Vector3(0, -1.9, 0.18),
        ]);
        const branchTube = new THREE.Mesh(
          new THREE.TubeGeometry(branchCurve, 24, 0.038, 14, false),
          cableMat
        );
        cansGroup.add(branchTube);
      });

      const splitter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.095, 0.095, 0.26, 20),
        darkAlloyMat
      );
      splitter.position.set(0, -1.92, 0.18);
      cansGroup.add(splitter);

      modelGroup.add(cansGroup);
      requestRender();
      return;
    }

    // ========================================================================
    // BRANCH 3: WIRELESS BLUETOOTH EAR-HOOK / SPORT TETHER / NECKBAND
    // ========================================================================
    const activeWirelessModel =
      WIRELESS_AIRBUD_MODELS.find((m) => m.id === accDesign.audioModelId) ||
      (accDesign.audioCategory === 'bt_neckband'
        ? WIRELESS_AIRBUD_MODELS[1]
        : accDesign.audioCategory === 'tws_dot'
        ? WIRELESS_AIRBUD_MODELS[4]
        : WIRELESS_AIRBUD_MODELS[3]);

    if (
      accDesign.audioCategory === 'bt_neckband' ||
      activeWirelessModel.style === 'bt_earhook' ||
      activeWirelessModel.style === 'neck_collar' ||
      activeWirelessModel.style === 'sport_wing'
    ) {
      if (activeWirelessModel.style === 'bt_earhook') {
        const hookGroup = new THREE.Group();
        hookGroup.position.y = 0.2;

        const mainBody = new THREE.Mesh(
          createRoundedBoxGeometry(0.92, 1.82, 0.44, 0.24, 0.05),
          primaryShellMat
        );
        hookGroup.add(mainBody);

        const callRing = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.032, 16, 32),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        callRing.position.set(0, 0.36, 0.23);
        hookGroup.add(callRing);

        const boomArm = new THREE.Mesh(
          createRoundedBoxGeometry(0.5, 1.12, 0.18, 0.14, 0.03),
          chromeRingMat
        );
        boomArm.position.set(0, -1.22, 0.04);
        boomArm.rotation.x = 0.16;
        hookGroup.add(boomArm);

        const earHookCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.45, -0.22),
          new THREE.Vector3(-0.55, 0.95, -0.35),
          new THREE.Vector3(-0.95, 0.35, -0.35),
          new THREE.Vector3(-0.75, -0.55, -0.28),
        ]);
        const earHookTube = new THREE.Mesh(
          new THREE.TubeGeometry(earHookCurve, 32, 0.065, 16, false),
          rubberStrainMat
        );
        hookGroup.add(earHookTube);

        const rearTip = build3DSiliconeTipGroup('silicone', '#38bdf8');
        rearTip.rotation.x = -Math.PI / 2;
        rearTip.position.set(0, 0.15, -0.46);
        hookGroup.add(rearTip);

        modelGroup.add(hookGroup);
        requestRender();
        return;
      }

      if (activeWirelessModel.style === 'sport_wing') {
        const sportGroup = new THREE.Group();
        sportGroup.position.y = 0.22;

        (['left', 'right'] as const).forEach((side) => {
          const isLeft = side === 'left';
          const sign = isLeft ? -1 : 1;
          const bud = new THREE.Group();
          bud.position.set(sign * 1.25, 0.62, 0);

          const body = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.35, 0.48, 32),
            primaryShellMat
          );
          body.rotation.z = Math.PI / 2;
          bud.add(body);

          const finCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0.28, 0),
            new THREE.Vector3(-sign * 0.18, 0.72, 0.05),
            new THREE.Vector3(sign * 0.25, 0.82, 0),
          ]);
          const finMesh = new THREE.Mesh(
            new THREE.TubeGeometry(finCurve, 20, 0.055, 12, false),
            rubberStrainMat
          );
          bud.add(finMesh);

          const tip = build3DSiliconeTipGroup('silicone', '#ff3b1f');
          tip.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          tip.position.set(-sign * 0.46, 0, 0);
          bud.add(tip);

          sportGroup.add(bud);
        });

        const tetherCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-1.25, 0.42, 0),
          new THREE.Vector3(-0.98, -1.25, 0.1),
          new THREE.Vector3(0, -1.62, 0.15),
          new THREE.Vector3(0.98, -1.25, 0.1),
          new THREE.Vector3(1.25, 0.42, 0),
        ]);
        const tetherTube = new THREE.Mesh(
          new THREE.TubeGeometry(tetherCurve, 40, 0.045, 16, false),
          cableMat
        );
        sportGroup.add(tetherTube);

        modelGroup.add(sportGroup);
        requestRender();
        return;
      }

      // Ergonomic Memory-Alloy Collar Neckband
      const collarGroup = new THREE.Group();
      collarGroup.position.y = 0.22;

      const collarArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.46, 0.12, 20, 56, Math.PI * 1.12),
        rubberStrainMat
      );
      collarArch.rotation.z = -Math.PI * 0.06;
      collarArch.position.y = 0.25;
      collarGroup.add(collarArch);

      (['left', 'right'] as const).forEach((side) => {
        const isLeft = side === 'left';
        const sign = isLeft ? -1 : 1;

        const tipModule = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.16, 0.56, 16, 24),
          primaryShellMat
        );
        tipModule.position.set(sign * 1.42, -0.24, 0.08);
        tipModule.rotation.z = sign * 0.16;
        collarGroup.add(tipModule);

        const wireCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(sign * 1.36, -0.6, 0.08),
          new THREE.Vector3(sign * 1.12, -1.32, 0.16),
          new THREE.Vector3(sign * 0.72, -1.08, 0.2),
        ]);
        const wireMesh = new THREE.Mesh(
          new THREE.TubeGeometry(wireCurve, 24, 0.028, 12, false),
          cableMat
        );
        collarGroup.add(wireMesh);

        const budGroup = new THREE.Group();
        budGroup.position.set(sign * 0.65, -1.05, 0.2);
        const budBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.24, 0.28, 0.38, 28),
          primaryShellMat
        );
        budBody.rotation.z = Math.PI / 2;
        budGroup.add(budBody);

        const tip = build3DSiliconeTipGroup('silicone', '#ff3b1f');
        tip.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
        tip.position.x = -sign * 0.38;
        budGroup.add(tip);

        collarGroup.add(budGroup);
      });

      modelGroup.add(collarGroup);
      requestRender();
      return;
    }

    // ========================================================================
    // BRANCH 4: TRUE WIRELESS (TWS) AIRBUDS & INTERACTIVE CHARGING CASE
    // ========================================================================
    const wStyle = activeWirelessModel.style;
    const isDotForm =
      accDesign.audioCategory === 'tws_dot' ||
      wStyle === 'kidney_bean' ||
      wStyle === 'open_cuff' ||
      wStyle === 'touch_dots' ||
      wStyle === 'coaxial_ldac';
    const isBean = wStyle === 'kidney_bean';
    const isOpenRing = wStyle === 'open_cuff';
    const isTransparentCyber = wStyle === 'cyber_clear';
    const isRgbGaming = wStyle === 'rgb_gaming';
    const isLongStem = wStyle === 'long_stem';
    const isOledSmartCase = wStyle === 'oled_case_anc';
    const isCoaxialStudio = wStyle === 'coaxial_ldac';

    const caseMat = isTransparentCyber
      ? new THREE.MeshPhysicalMaterial({
          color: shellColor,
          metalness: 0.08,
          roughness: 0.12,
          transparent: true,
          opacity: 0.56,
          depthWrite: false,
          clearcoat: 1.0,
        })
      : glossyShellMat;

    const twsAssembly = new THREE.Group();
    twsAssembly.position.y = -0.18;

    const caseW = isLongStem || isBean ? 2.18 : 2.52;
    const caseH = 1.48;
    const caseD = 1.12;
    const caseCornerR = isRgbGaming ? 0.24 : 0.52;

    // 1. Lower Charging Case Body (Small bevel so top split-line seam is flush & crisp)
    const lowerCaseGroup = new THREE.Group();
    const lowerBodyMesh = new THREE.Mesh(
      createHorizontalPillGeometry(caseW, caseH, caseD, caseCornerR, 0.025),
      caseMat
    );
    lowerBodyMesh.position.y = -caseH / 2;
    lowerCaseGroup.add(lowerBodyMesh);

    // Flush Metallic Split-Seam Rim Collar & Recessed Interior Cradle Deck
    const seamCollar = new THREE.Mesh(
      createHorizontalPillGeometry(caseW + 0.015, 0.04, caseD + 0.015, caseCornerR, 0.008),
      chromeRingMat
    );
    seamCollar.position.y = 0;
    lowerCaseGroup.add(seamCollar);

    const interiorDeck = new THREE.Mesh(
      createHorizontalPillGeometry(caseW - 0.12, 0.04, caseD - 0.12, caseCornerR * 0.9, 0.008),
      blackInsulatorMat
    );
    interiorDeck.position.y = 0.01;
    lowerCaseGroup.add(interiorDeck);

    [-0.56, 0.56].forEach((wellX) => {
      const wellRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.024, 14, 28),
        darkAlloyMat
      );
      wellRim.rotation.x = Math.PI / 2;
      wellRim.position.set(wellX, 0.025, 0);
      wellRim.scale.set(1.15, 0.85, 1);
      lowerCaseGroup.add(wellRim);

      [-0.07, 0.07].forEach((pinOffset) => {
        const pogoPin = new THREE.Mesh(
          new THREE.SphereGeometry(0.028, 12, 12),
          goldPlatedMat
        );
        pogoPin.position.set(wellX + pinOffset, 0.025, 0);
        lowerCaseGroup.add(pogoPin);
      });
    });

    // Front Case Finger-Lip Recess + Status LED
    const lipGroove = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.024, 0.64, 8, 16),
      darkAlloyMat
    );
    lipGroove.rotation.z = Math.PI / 2;
    lipGroove.position.set(0, -0.05, caseD / 2 + 0.006);
    lowerCaseGroup.add(lipGroove);

    const ledHex = isRgbGaming ? 0x10b981 : 0x38bdf8;
    const statusLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 16, 16),
      new THREE.MeshBasicMaterial({ color: ledHex })
    );
    statusLed.position.set(0, -0.26, caseD / 2 + 0.008);
    lowerCaseGroup.add(statusLed);

    const statusLedHalo = new THREE.Mesh(
      new THREE.RingGeometry(0.044, 0.088, 24),
      new THREE.MeshBasicMaterial({
        color: ledHex,
        transparent: true,
        opacity: 0.34,
        side: THREE.DoubleSide,
      })
    );
    statusLedHalo.position.set(0, -0.26, caseD / 2 + 0.009);
    lowerCaseGroup.add(statusLedHalo);

    if (isOledSmartCase) {
      const oledTex = createBadgeTexture(
        accDesign.ancDb > 0 ? `-${accDesign.ancDb}dB` : 'HI-FI',
        `${accDesign.codecs} 100%`,
        '#090d16',
        '#38bdf8',
        maxAniso
      );
      const oledScreen = new THREE.Mesh(
        createRoundedBoxGeometry(1.32, 0.76, 0.06, 0.14, 0.015),
        new THREE.MeshBasicMaterial({ map: oledTex })
      );
      oledScreen.position.set(0, -0.8, caseD / 2 + 0.006);
      lowerCaseGroup.add(oledScreen);
    } else if (isTransparentCyber) {
      const copperCoil = new THREE.Mesh(
        new THREE.TorusGeometry(0.38, 0.055, 16, 40),
        new THREE.MeshStandardMaterial({
          color: 0xd97706,
          metalness: 0.88,
          roughness: 0.22,
        })
      );
      copperCoil.position.set(0, -0.8, caseD / 2 - 0.12);
      lowerCaseGroup.add(copperCoil);
    } else if (isRgbGaming) {
      const rgbBar = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.035, 1.22, 12, 16),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      rgbBar.rotation.z = Math.PI / 2;
      rgbBar.position.set(0, -0.82, caseD / 2 + 0.01);
      lowerCaseGroup.add(rgbBar);
    }

    const rearHinge = new THREE.Mesh(
      createRoundedBoxGeometry(0.92, 0.18, 0.08, 0.03, 0.015),
      chromeRingMat
    );
    rearHinge.position.set(0, -0.05, -caseD / 2);
    lowerCaseGroup.add(rearHinge);

    const bottomUsbPort = new THREE.Mesh(
      createRoundedBoxGeometry(0.42, 0.06, 0.16, 0.04, 0.01),
      chromeRingMat
    );
    bottomUsbPort.position.set(0, -caseH, 0);
    lowerCaseGroup.add(bottomUsbPort);

    twsAssembly.add(lowerCaseGroup);

    // 2. Hinged Upper Case Lid (Mates flush with lower body at y = 0)
    const lidH = 0.68;
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0, -caseD / 2 + 0.05);
    lidPivot.rotation.x = targetTransformRef.current.lidOpen ? -Math.PI * 0.58 : 0;

    const lidMesh = new THREE.Mesh(
      createHorizontalPillGeometry(caseW, lidH, caseD, caseCornerR, 0.025),
      caseMat
    );
    lidMesh.position.set(0, lidH / 2, caseD / 2 - 0.05);
    lidPivot.add(lidMesh);

    const lidInnerCavity = new THREE.Mesh(
      createHorizontalPillGeometry(
        caseW - 0.14,
        0.04,
        caseD - 0.14,
        caseCornerR * 0.88,
        0.008
      ),
      blackInsulatorMat
    );
    lidInnerCavity.position.set(0, 0.01, caseD / 2 - 0.05);
    lidPivot.add(lidInnerCavity);

    twsAssembly.add(lidPivot);
    sceneRefs.current.lidPivot = lidPivot;

    // 3. Left & Right 3D Wireless Earbuds
    const buildTwsEarbud3D = (side: 'left' | 'right') => {
      const isLeft = side === 'left';
      const dir = isLeft ? 1 : -1;
      const bud = new THREE.Group();

      if (isBean) {
        const beanUpper = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 28, 28),
          primaryShellMat
        );
        beanUpper.position.set(0, 0.12, 0);
        beanUpper.scale.set(0.95, 1.15, 0.82);
        const beanLower = new THREE.Mesh(
          new THREE.SphereGeometry(0.25, 28, 28),
          primaryShellMat
        );
        beanLower.position.set(dir * 0.06, -0.12, 0);
        beanLower.scale.set(0.9, 1.1, 0.82);
        const beanGrille = new THREE.Mesh(
          new THREE.CircleGeometry(0.11, 20),
          nozzleGrilleMat
        );
        beanGrille.position.set(dir * 0.05, -0.1, 0.21);
        bud.add(beanUpper, beanLower, beanGrille);
      } else if (isOpenRing) {
        const sphereHead = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 28, 28),
          primaryShellMat
        );
        sphereHead.position.set(dir * 0.22, 0.08, 0);
        const comfortBean = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.16, 0.22, 16, 24),
          primaryShellMat
        );
        comfortBean.position.set(-dir * 0.22, -0.05, 0);
        const cBridge = new THREE.Mesh(
          new THREE.TorusGeometry(0.26, 0.038, 16, 32, Math.PI * 1.25),
          chromeRingMat
        );
        cBridge.rotation.z = isLeft ? -0.4 : -2.7;
        bud.add(sphereHead, comfortBean, cBridge);
      } else {
        const headGeo = new THREE.SphereGeometry(0.31, 32, 32);
        const headMesh = new THREE.Mesh(
          headGeo,
          isTransparentCyber ? caseMat : primaryShellMat
        );
        headMesh.scale.set(1.12, 0.96, 0.88);
        headMesh.position.set(0, 0.16, 0);
        bud.add(headMesh);

        if (isCoaxialStudio) {
          const goldRing = new THREE.Mesh(
            new THREE.TorusGeometry(0.14, 0.028, 16, 32),
            goldPlatedMat
          );
          goldRing.position.set(-dir * 0.12, 0.18, 0.26);
          bud.add(goldRing);
        } else {
          const ventPill = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.045, 0.11, 10, 16),
            nozzleGrilleMat
          );
          ventPill.rotation.z = Math.PI / 2;
          ventPill.position.set(0, 0.2, 0.26);
          bud.add(ventPill);
        }

        if (isLongStem) {
          // Open-Fit Contoured Acoustic Port for Classic Long-Stem AirPods
          const hornPort = new THREE.Mesh(
            new THREE.CylinderGeometry(0.14, 0.2, 0.16, 24),
            primaryShellMat
          );
          hornPort.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          hornPort.position.set(dir * 0.34, 0.15, 0);
          bud.add(hornPort);

          const portGrille = new THREE.Mesh(
            new THREE.CircleGeometry(0.13, 24),
            nozzleGrilleMat
          );
          portGrille.rotation.y = isLeft ? Math.PI / 2 : -Math.PI / 2;
          portGrille.position.set(dir * 0.425, 0.15, 0);
          bud.add(portGrille);
        } else {
          const tip = build3DSiliconeTipGroup(
            isCoaxialStudio ? 'foam' : 'silicone',
            isRgbGaming ? '#10b981' : '#ff3b1f'
          );
          tip.scale.setScalar(0.76);
          tip.rotation.z = isLeft ? -Math.PI / 2 : Math.PI / 2;
          tip.position.set(dir * 0.42, 0.15, 0);
          bud.add(tip);
        }

        if (!isDotForm) {
          const stemLen = isLongStem ? 0.72 : 0.52;
          const stemMesh = new THREE.Mesh(
            new THREE.CylinderGeometry(0.11, 0.088, stemLen, 24),
            isTransparentCyber ? caseMat : primaryShellMat
          );
          stemMesh.position.set(-dir * 0.14, 0.04 - stemLen / 2, 0.04);
          stemMesh.rotation.z = isLeft ? 0.12 : -0.12;
          bud.add(stemMesh);

          const chargeRing = new THREE.Mesh(
            new THREE.CylinderGeometry(0.09, 0.09, 0.06, 24),
            chromeRingMat
          );
          chargeRing.position.set(-dir * 0.18, 0.04 - stemLen, 0.04);
          bud.add(chargeRing);
        }
      }

      const tgt = targetTransformRef.current;
      const initY = !tgt.lidOpen ? -0.14 : tgt.budsEjected ? 1.15 : 0.14;
      const initX = tgt.budsEjected ? 0.92 : 0.56;
      const initZ = tgt.budsEjected ? 0.22 : 0;
      const initTilt = tgt.budsEjected ? 0.22 : 0;

      bud.position.set(isLeft ? -initX : initX, initY, initZ);
      bud.rotation.z = isLeft ? initTilt : -initTilt;

      return bud;
    };

    const leftBud = buildTwsEarbud3D('left');
    const rightBud = buildTwsEarbud3D('right');
    twsAssembly.add(leftBud, rightBud);
    sceneRefs.current.leftBudGroup = leftBud;
    sceneRefs.current.rightBudGroup = rightBud;

    modelGroup.add(twsAssembly);
    requestRender();
  }, [
    accDesign.name,
    accDesign.audioCategory,
    accDesign.audioModelId,
    accDesign.color,
    accDesign.driverSize,
    accDesign.ancDb,
    accDesign.codecs,
    accDesign.cableMaterial,
    accDesign.hasInlineMic,
  ]);

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none">
      <div ref={mountRef} className="w-full h-full min-h-[360px]" />
    </div>
  );
}
