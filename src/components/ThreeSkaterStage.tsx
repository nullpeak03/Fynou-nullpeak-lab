"use client";

/**
 * Phase 1 prototype stage for §1.7.3 — rotating chair with hand weights
 * (CDC Fig. 1.14 illustration), built from original Three.js geometry.
 * Lazy-loaded by SimulationShell only for 3D simulations.
 * Props: omega (true rad/s, visual speed slowed ×0.45), extension 0..1
 * (0 = weights pulled in, 1 = weights fully out), playing.
 */

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface StageProps {
  omega: number;
  extension: number;
  playing: boolean;
}

export default function ThreeSkaterStage({ omega, extension, playing }: StageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef({ omega, extension, playing });
  liveRef.current = { omega, extension, playing };
  const armLRef = useRef<THREE.Group | null>(null);
  const armRRef = useRef<THREE.Group | null>(null);

  // Arm pose follows extension directly (no per-frame work needed).
  useEffect(() => {
    const t = THREE.MathUtils.clamp(extension, 0, 1);
    const swing = THREE.MathUtils.lerp(0.15, 1.5, t);
    if (armRRef.current) armRRef.current.rotation.z = -swing;
    if (armLRef.current) armLRef.current.rotation.z = swing;
  }, [extension]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 50);
    camera.position.set(2.6, 2.1, 4.6);
    camera.lookAt(0, 1.05, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2.5, 4, 3);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 0.7);
    rim.position.set(-3, 2, -2);
    scene.add(rim);

    const mat = (color: number, rough = 0.65) =>
      new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.08 });
    const cyan = mat(0x38bdf8);
    const navy = mat(0x1e3a5c);
    const dark = mat(0x12253d);
    const skin = mat(0xe8c39a, 0.8);
    const steel = mat(0x9db8d6, 0.4);

    // Static base: floor disc, stool pole and foot ring.
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 0.06, 48), dark);
    floor.position.y = 0.03;
    scene.add(floor);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.85, 16), steel);
    pole.position.y = 0.5;
    scene.add(pole);
    const footRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 10, 40), cyan);
    footRing.rotation.x = Math.PI / 2;
    footRing.position.y = 0.12;
    scene.add(footRing);

    // Rotating group: swivel seat + seated person holding weights.
    const rotating = new THREE.Group();
    scene.add(rotating);

    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 0.09, 32), navy);
    seat.position.y = 0.95;
    rotating.add(seat);

    const hips = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), navy);
    hips.scale.set(1.15, 0.75, 1);
    hips.position.y = 1.08;
    rotating.add(hips);

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.28, 0.66, 20), cyan);
    torso.position.y = 1.48;
    rotating.add(torso);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 18), skin);
    head.position.y = 2.02;
    rotating.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.195, 24, 18), mat(0x27334d, 0.9));
    hair.scale.set(1, 0.72, 1);
    hair.position.set(0, 2.1, -0.02);
    rotating.add(hair);

    const makeLeg = (side: 1 | -1) => {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.55, 14), navy);
      thigh.position.set(0.17 * side, 1.02, 0.32);
      thigh.rotation.x = Math.PI / 2.25;
      rotating.add(thigh);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.5, 14), navy);
      shin.position.set(0.17 * side, 0.68, 0.56);
      rotating.add(shin);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.24), dark);
      foot.position.set(0.17 * side, 0.45, 0.62);
      rotating.add(foot);
    };
    makeLeg(1);
    makeLeg(-1);

    const makeArm = (side: 1 | -1) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(0.27 * side, 1.7, 0);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.62, 14), skin);
      upper.position.y = -0.31;
      shoulder.add(upper);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), skin);
      hand.position.y = -0.62;
      shoulder.add(hand);
      // Hand weight: bar through the hand with discs at both ends.
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 10), steel);
      bar.rotation.z = Math.PI / 2;
      bar.position.y = -0.62;
      shoulder.add(bar);
      for (const s of [1, -1]) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 20), cyan);
        disc.rotation.z = Math.PI / 2;
        disc.position.set(0.15 * s, -0.62, 0);
        shoulder.add(disc);
      }
      rotating.add(shoulder);
      return shoulder;
    };
    armRRef.current = makeArm(1);
    armLRef.current = makeArm(-1);

    // ω sense-of-rotation arc around the torso.
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.022, 8, 48, Math.PI * 1.35), cyan);
    arc.rotation.x = Math.PI / 2;
    arc.position.y = 1.42;
    rotating.add(arc);
    const arcHead = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 12), cyan);
    arcHead.position.set(0.78 * Math.cos(Math.PI * 1.35), 1.42, -0.78 * Math.sin(Math.PI * 1.35));
    arcHead.rotation.z = -Math.PI / 2 + Math.PI * 0.35;
    rotating.add(arcHead);

    const resize = () => {
      const w = mount.clientWidth || 300;
      const h = mount.clientHeight || 300;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const live = liveRef.current;
      if (live.playing) rotating.rotation.y -= live.omega * 0.45 * dt;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          const m = obj.material;
          if (Array.isArray(m)) m.forEach((x) => x.dispose());
          else m.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
      armLRef.current = null;
      armRRef.current = null;
    };
  }, []);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} aria-label="3D rotating chair with hand weights" />;
}
