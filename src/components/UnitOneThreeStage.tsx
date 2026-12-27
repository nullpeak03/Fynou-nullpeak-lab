"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface StageProps {
  number: string;
  params: Record<string, number>;
  playing: boolean;
}

function standardMaterial(color: number, roughness = 0.55, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function makeWoodTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#a86f3b";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 38; i++) {
      ctx.strokeStyle = i % 2 ? "rgba(76,42,20,.18)" : "rgba(235,174,102,.20)";
      ctx.lineWidth = 1 + (i % 4);
      ctx.beginPath();
      ctx.moveTo(-20, i * 7);
      ctx.bezierCurveTo(70, i * 7 + 18, 170, i * 7 - 16, 276, i * 7 + 8);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeWaterTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4aaed0";
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = "rgba(220,248,255,.35)";
    ctx.lineWidth = 3;
    for (let y = 12; y < 256; y += 28) {
      ctx.beginPath();
      for (let x = -20; x <= 276; x += 16) ctx.lineTo(x, y + Math.sin(x * 0.04 + y) * 4);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeLabel(text: string, color = "#e6f1ff") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(8,17,31,.82)";
    ctx.beginPath();
    ctx.roundRect(8, 8, 496, 112, 18);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.font = "600 38px system-ui";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(2.5, 0.625, 1);
  return sprite;
}

function addArrow(scene: THREE.Scene, from: THREE.Vector3, to: THREE.Vector3, color: number) {
  const direction = to.clone().sub(from);
  const length = direction.length();
  const arrow = new THREE.ArrowHelper(direction.normalize(), from, length, color, length * 0.16, length * 0.08);
  scene.add(arrow);
  return arrow;
}

function addSpring(group: THREE.Group, center: THREE.Vector3, length: number, radius = 0.12, turns = 8) {
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= turns * 12; i++) {
    const t = i / (turns * 12);
    const angle = t * turns * Math.PI * 2;
    points.push(new THREE.Vector3(
      center.x + Math.cos(angle) * radius,
      center.y - t * length,
      center.z + Math.sin(angle) * radius,
    ));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  const spring = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 96, 0.018, 8, false),
    standardMaterial(0x9db8d6, 0.28, 0.75),
  );
  group.add(spring);
  return spring;
}

export default function UnitOneThreeStage({ number, params, playing }: StageProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef({ number, params, playing });
  liveRef.current = { number, params, playing };

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091526);
    scene.fog = new THREE.Fog(0x091526, 8, 18);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
    camera.position.set(4.8, 3.2, 6.2);
    camera.lookAt(0, 1.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xdff5ff, 0x26384d, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(4, 7, 5);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rim.position.set(-5, 3, -4);
    scene.add(rim);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshStandardMaterial({ color: 0x10233a, roughness: 0.82, metalness: 0.08 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.02;
    floor.receiveShadow = true;
    scene.add(floor);

    const cyan = standardMaterial(0x38bdf8, 0.38, 0.25);
    const cyanBright = standardMaterial(0x67e8f9, 0.28, 0.2);
    const navy = standardMaterial(0x1e3a5c, 0.48, 0.12);
    const steel = standardMaterial(0x9db8d6, 0.24, 0.78);
    const dark = standardMaterial(0x12253d, 0.62, 0.12);
    const red = standardMaterial(0xef5b63, 0.48, 0.08);
    const green = standardMaterial(0x34d399, 0.42, 0.08);
    const amber = standardMaterial(0xf59e0b, 0.48, 0.12);
    const glass = new THREE.MeshPhysicalMaterial({
      color: 0x87d7f0, roughness: 0.08, metalness: 0, transmission: 0.72, transparent: true, opacity: 0.42,
      thickness: 0.08,
    });
    const waterTexture = makeWaterTexture();
    const water = new THREE.MeshStandardMaterial({
      color: 0x63c8e8, map: waterTexture, roughness: 0.16, metalness: 0.04, transparent: true, opacity: 0.72,
    });
    const woodTexture = makeWoodTexture();
    const wood = new THREE.MeshStandardMaterial({ color: 0xffffff, map: woodTexture, roughness: 0.72, metalness: 0 });

    const rotating = new THREE.Group();
    scene.add(rotating);
    let animatedObject: THREE.Object3D | null = rotating;
    let springGroup: THREE.Group | null = null;
    let weightLeft: THREE.Mesh | null = null;
    let weightRight: THREE.Mesh | null = null;
    let pendulum: THREE.Group | null = null;
    let fluidSurface: THREE.Mesh | null = null;
    let particle: THREE.Mesh | null = null;

    const isRotation = number.startsWith("1.");
    const isPeriodic = number.startsWith("2.");
    const isFluid = number.startsWith("3.");

    if (isRotation) {
      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.5, 32), navy);
      pedestal.position.y = 0.75;
      pedestal.castShadow = pedestal.receiveShadow = true;
      scene.add(pedestal);
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.7, 0.12, 48), dark);
      plate.position.y = 1.53;
      plate.receiveShadow = true;
      rotating.add(plate);
    }

    if (number === "1.1.1") {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.12, 64), cyan);
      disc.rotation.z = Math.PI / 2;
      disc.castShadow = true;
      rotating.add(disc);
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 16), amber);
      marker.position.set(1.15, 0, 0);
      rotating.add(marker);
      const ghost = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), green);
      ghost.position.set(0.575, 0, 0);
      rotating.add(ghost);
    } else if (number === "1.2" || number === "1.3.1" || number === "1.7.1" || number === "1.7.2") {
      const flywheel = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.15, 20, 64), steel);
      flywheel.rotation.y = Math.PI / 2;
      flywheel.castShadow = true;
      rotating.add(flywheel);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.32, 32), cyan);
      hub.rotation.z = Math.PI / 2;
      rotating.add(hub);
      if (number === "1.3.1") {
        const k = Math.sqrt((params.inertia_kgm2 ?? 1) / (params.mass_kg ?? 1));
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 18), amber);
        bead.position.set(Math.min(1.5, k), 0.05, 0);
        rotating.add(bead);
      }
      if (number === "1.7.1" || number === "1.7.2") {
        addArrow(scene, new THREE.Vector3(0, 2.35, 0), new THREE.Vector3(0, 3.15, 0), 0x34d399);
      }
    } else if (number === "1.4.1") {
      const rod = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 0.16), wood);
      rod.position.y = 1.65;
      rod.castShadow = true;
      rotating.add(rod);
      const pivot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.5, 24), steel);
      pivot.position.set(params.axis_mode >= 0.5 ? -1.6 : 0, 1.65, 0);
      pivot.rotation.z = Math.PI / 2;
      rotating.add(pivot);
    } else if (number === "1.5" || number === "1.6") {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.18, 48), steel);
      wheel.rotation.z = Math.PI / 2;
      wheel.castShadow = true;
      rotating.add(wheel);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.08, 12, 48), cyan);
      rim.rotation.y = Math.PI / 2;
      rotating.add(rim);
      addArrow(scene, new THREE.Vector3(0.8, 1.55, 0.2), new THREE.Vector3(1.7, 2.15, 0.2), 0xef5b63);
    } else if (number === "1.7.3") {
      const chair = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 32), navy);
      chair.position.y = 1.65;
      rotating.add(chair);
      const person = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.75, 8, 16), cyanBright);
      person.position.y = 2.18;
      person.castShadow = true;
      rotating.add(person);
      weightLeft = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), amber);
      weightRight = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), amber);
      weightLeft.position.set(-0.9, 2.25, 0);
      weightRight.position.set(0.9, 2.25, 0);
      rotating.add(weightLeft, weightRight);
    }

    if (isPeriodic) {
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.15, 2.2), dark);
      base.position.y = 0.1;
      base.receiveShadow = true;
      scene.add(base);
    }

    if (number === "2.1.1" || number === "2.2") {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 0.12), steel);
      rail.position.y = 0.55;
      scene.add(rail);
      particle = new THREE.Mesh(new THREE.SphereGeometry(0.22, 28, 20), cyanBright);
      particle.position.set(0, 0.82, 0);
      particle.castShadow = true;
      scene.add(particle);
      if (number === "2.2") {
        const greenBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), green);
        greenBar.position.set(-1.2, 1.35, 0);
        scene.add(greenBar);
        const blueBar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.12, 0.12), cyan);
        blueBar.position.set(1.2, 1.35, 0);
        scene.add(blueBar);
      }
      springGroup = new THREE.Group();
      springGroup.position.set(-2.25, 0.82, 0);
      addSpring(springGroup, new THREE.Vector3(0, 0, 0), 0.12);
      scene.add(springGroup);
    } else if (number === "2.3.1" || number === "2.3.2") {
      const ceiling = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.2), dark);
      ceiling.position.y = number === "2.3.1" ? 2.5 : 3.3;
      scene.add(ceiling);
      springGroup = new THREE.Group();
      scene.add(springGroup);
      const topY = number === "2.3.1" ? 2.5 : 3.3;
      addSpring(springGroup, new THREE.Vector3(0, topY, 0), 1.25);
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), navy);
      block.position.set(0, topY - 1.55, 0);
      block.castShadow = true;
      scene.add(block);
    } else if (number === "2.3.3") {
      pendulum = new THREE.Group();
      const support = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), dark);
      support.position.y = 3.15;
      scene.add(support);
      const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), steel);
      pendulum.add(pivot);
      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 20), amber);
      bob.position.y = -1.55;
      bob.castShadow = true;
      pendulum.add(bob);
      pendulum.position.y = 3.15;
      scene.add(pendulum);
    } else if (number === "2.4") {
      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.4, 16), steel);
      wire.position.y = 1.65;
      scene.add(wire);
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.12, 48), cyan);
      disk.position.y = 1.55;
      disk.rotation.z = 0.15;
      disk.castShadow = true;
      rotating.add(disk);
    } else if (number === "2.5") {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 0.12), steel);
      rail.position.y = 0.55;
      scene.add(rail);
      const oscillator = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.65, 0.65), navy);
      oscillator.position.y = 0.95;
      oscillator.castShadow = true;
      scene.add(oscillator);
      addSpring(new THREE.Group(), new THREE.Vector3(-2.2, 0.95, 0), 0.1);
      scene.add(makeLabel("Free  |  Damped  |  Forced  |  Resonance"));
    }

    if (isFluid) {
      const floorPad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 4.2), dark);
      floorPad.position.y = 0.1;
      floorPad.receiveShadow = true;
      scene.add(floorPad);
    }

    if (number === "3.1.1" || number === "3.3.1") {
      const tank = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 3.2), glass);
      tank.position.y = 1.5;
      scene.add(tank);
      const waterSurface = new THREE.Mesh(new THREE.PlaneGeometry(4.05, 3.05), water);
      waterSurface.rotation.x = -Math.PI / 2;
      waterSurface.position.y = 2.15;
      scene.add(waterSurface);
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.1, 0.7, 0.9),
        standardMaterial(number === "3.1.1" ? 0xc8a36a : 0xa86f3b, 0.55, 0.08),
      );
      body.position.set(0, number === "3.1.1" ? 1.45 : 1.82, 0);
      body.castShadow = true;
      scene.add(body);
      addArrow(scene, new THREE.Vector3(0, 1.05, 0), new THREE.Vector3(0, 2.55, 0), 0x34d399);
    } else if (number === "3.2.1") {
      const tank = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.1, 3.1), glass);
      tank.position.y = 1.55;
      scene.add(tank);
      fluidSurface = new THREE.Mesh(new THREE.PlaneGeometry(3.65, 2.95), water);
      fluidSurface.rotation.x = -Math.PI / 2;
      fluidSurface.position.y = 2.5;
      scene.add(fluidSurface);
      for (let y = 0.45; y < 2.5; y += 0.45) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.018, 8, 32), green);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        ring.position.z = 1.58;
        scene.add(ring);
      }
    } else if (number.startsWith("3.4") || number.startsWith("3.5") || number === "3.6.1") {
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.12, 48), navy);
      dish.position.y = 0.22;
      scene.add(dish);
      const surface = new THREE.Mesh(new THREE.CircleGeometry(1.95, 48), water);
      surface.rotation.x = -Math.PI / 2;
      surface.position.y = 0.34;
      scene.add(surface);
      const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), glass);
      droplet.scale.y = number === "3.6.1" ? 0.55 : 0.75;
      droplet.position.set(0, 0.72, 0);
      droplet.castShadow = true;
      scene.add(droplet);
    } else if (number === "3.6.2") {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 3.2, 32, 1, true), glass);
      tube.position.y = 1.75;
      scene.add(tube);
      const column = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.245, 1.8, 32), water);
      column.position.y = 1.3;
      scene.add(column);
      addArrow(scene, new THREE.Vector3(0.5, 1.1, 0), new THREE.Vector3(0.5, 2.2, 0), 0x34d399);
    } else if (number === "3.7" || number === "3.8" || number === "3.9" || number === "3.11" || number === "3.12.1") {
      const pipeMat = standardMaterial(0xb4c7d9, 0.18, 0.72);
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(number === "3.12.1" ? 0.42 : 0.58, number === "3.12.1" ? 0.42 : 0.58, 5.2, 32, 1, true), pipeMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.y = 1.3;
      scene.add(pipe);
      const flow = new THREE.Mesh(new THREE.CylinderGeometry(number === "3.12.1" ? 0.34 : 0.48, number === "3.12.1" ? 0.34 : 0.48, 5, 32), water);
      flow.rotation.z = Math.PI / 2;
      flow.position.y = 1.3;
      scene.add(flow);
      for (let x = -2; x <= 2; x += 0.8) {
        const marker = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), cyanBright);
        marker.position.set(x, 1.3, 0);
        scene.add(marker);
      }
    } else if (number === "3.10.1") {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 3.2, 48, 1, true), glass);
      tube.position.y = 1.7;
      scene.add(tube);
      const fluid = new THREE.Mesh(new THREE.CylinderGeometry(1.43, 1.43, 2.9, 48), water);
      fluid.position.y = 1.55;
      scene.add(fluid);
      particle = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), amber);
      particle.position.set(0, 2.7, 0);
      particle.castShadow = true;
      scene.add(particle);
    }

    const label = makeLabel(number);
    label.position.set(0, 4.25, 0);
    scene.add(label);

    const resize = () => {
      const w = mount.clientWidth || 300;
      const h = mount.clientHeight || 340;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    let raf = 0;
    let last = performance.now();
    let time = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const live = liveRef.current;
      if (live.playing) time += dt;

      if (isRotation && live.playing) rotating.rotation.y += dt * (0.35 + (live.params.omega_rad_s ?? live.params.omega_ref_rad_s ?? 3) * 0.08);
      if (number === "1.7.3" && weightLeft && weightRight) {
        const extension = THREE.MathUtils.clamp((live.params.arm_distance_m - 0.2) / 0.5, 0, 1);
        const x = THREE.MathUtils.lerp(0.45, 0.9, extension);
        weightLeft.position.x = -x;
        weightRight.position.x = x;
      }
      if (particle && live.playing) {
        if (number === "2.1.1" || number === "2.3.1" || number === "2.3.2") {
          const amplitude = live.params.amplitude_m ?? live.params.extension_m ?? 0.5;
          particle.position.x = Math.sin(time * (live.params.omega_rad_s ?? 2)) * Math.min(1.7, amplitude * 1.2);
        }
      }
      if (pendulum && live.playing) {
        const angle = THREE.MathUtils.degToRad(live.params.angle_deg ?? 5);
        pendulum.rotation.z = Math.sin(time * Math.sqrt((live.params.gravity_m_s2 ?? 9.8) / (live.params.length_m ?? 1))) * angle;
      }
      if (fluidSurface && live.playing) {
        fluidSurface.position.y += Math.sin(time * 2) * 0.0002;
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry?.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else material?.dispose();
        }
      });
      waterTexture.dispose();
      woodTexture.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [number]);

  return (
    <div
      ref={mountRef}
      style={{ width: "100%", height: "100%" }}
      aria-label={`3D textbook visual for simulation ${number}`}
    />
  );
}
