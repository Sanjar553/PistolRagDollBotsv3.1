/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { VerletRagdoll, ObstacleBox } from './physics/verletRagdoll';
import { HumanoidMesh } from './scene/humanoidMesh';
import { ProceduralGun, WEAPON_CONFIGS } from './scene/proceduralGun';
import { CS2Dust2Map } from './scene/cs2Dust2Map';
import { ParticleSystem } from './scene/particles';
import { soundEngine } from './audio/soundEngine';
import {
  GameSettings,
  HitRecord,
  HitZone,
  WeaponType,
  KillfeedEntry,
  RoundState,
  CS2Team,
} from './types';
import { CS2HUD } from './components/CS2HUD';
import { CS2BuyMenu } from './components/CS2BuyMenu';
import { TitleScreen } from './components/TitleScreen';
import { MobileControls } from './components/MobileControls';

export default function App() {
  const mountRef = useRef<HTMLDivElement>(null);

  // Game Shell State
  const [gameState, setGameState] = useState<'title' | 'playing' | 'paused'>('title');
  const [currentWeapon, setCurrentWeapon] = useState<WeaponType>('ak47');
  const [currentAmmo, setCurrentAmmo] = useState<number>(30);
  const [reserveAmmo, setReserveAmmo] = useState<number>(90);
  const [maxAmmo, setMaxAmmo] = useState<number>(30);
  const [isReloading, setIsReloading] = useState<boolean>(false);
  const [isAiming, setIsAiming] = useState<boolean>(false);
  const [hitRecord, setHitRecord] = useState<HitRecord | null>(null);

  // CS2 Player Combat & Economy Stats
  const [playerHealth, setPlayerHealth] = useState<number>(100);
  const maxPlayerHealth = 100;
  const playerHealthRef = useRef<number>(100);
  const [playerArmor, setPlayerArmor] = useState<number>(0);
  const playerArmorRef = useRef<number>(0);
  const [hasHelmet, setHasHelmet] = useState<boolean>(false);
  const hasHelmetRef = useRef<boolean>(false);
  const [hasDefuseKit, setHasDefuseKit] = useState<boolean>(false);
  const [playerMoney, setPlayerMoney] = useState<number>(800); // CS2 pistol round starts with $800
  const playerMoneyRef = useRef<number>(800);
  const [hurtFlash, setHurtFlash] = useState<boolean>(false);

  // CS2 Buy Menu State
  const [isBuyMenuOpen, setIsBuyMenuOpen] = useState<boolean>(false);

  // CS2 Round & Match State
  const [roundState, setRoundState] = useState<RoundState>({
    roundNumber: 1,
    scoreCT: 0,
    scoreT: 0,
    phase: 'live',
    phaseTimer: 115, // 1:55
    bombPlanted: false,
    bombSite: null,
    bombTimeLeft: 40,
    winner: null,
    winReason: '',
    winReasonUz: '',
  });
  const roundStateRef = useRef<RoundState>(roundState);

  // CS2 Killfeed
  const [killfeed, setKillfeed] = useState<KillfeedEntry[]>([]);

  // Bomb Defusing & Planting
  const [isDefusing, setIsDefusing] = useState<boolean>(false);
  const [defuseProgress, setDefuseProgress] = useState<number>(0);
  const defuseTimerRef = useRef<number>(0);

  // Player Map Position for Radar
  const [playerRadarPos, setPlayerRadarPos] = useState<{ x: number; z: number }>({ x: 0, z: 0 });
  const [playerRadarYaw, setPlayerRadarYaw] = useState<number>(0);
  const [aliveBotPositions, setAliveBotPositions] = useState<
    { id: string; x: number; z: number; isAlive: boolean; team: 'CT' | 'T' }[]
  >([]);

  // Settings
  const [settings, setSettings] = useState<GameSettings>(() => {
    const isMobileDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth <= 768 ||
        (window.matchMedia && window.matchMedia('(pointer: coarse)').matches));

    return {
      language: 'uz',
      gameMode: 'cs2_competitive',
      timeScale: 1.0,
      bulletTimeOnKill: true,
      gravity: -9.8,
      impactMultiplier: 1.0,
      soundEnabled: true,
      laserPointer: false,
      autoReload: true,
      hitboxWireframe: false,
      ragdollStiffness: 1.0,
      autoSpawn: false,
      autoSpawnInterval: 3.0,
      botAttackDamage: 18,
      touchControls: isMobileDevice,
      botDifficulty: 'medium',
      crosshairColor: '#22c55e',
      crosshairSize: 8,
      crosshairGap: 5,
      crosshairDot: false,
      isFlying: false,
      flySpeed: 12.0,
      godMode: false,
      infiniteAmmo: false,
      botBehavior: 'attack',
    };
  });

  // Mobile virtual inputs
  const mobileMoveVectorRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const isMobileFiringRef = useRef<boolean>(false);

  // Mutable refs
  const gameStateRef = useRef<'title' | 'playing' | 'paused'>('title');
  const isAimingRef = useRef<boolean>(false);
  const currentWeaponRef = useRef<WeaponType>('ak47');
  const settingsRef = useRef<GameSettings>(settings);
  const bombBeepTimerRef = useRef<number>(0);

  // Sync refs
  useEffect(() => {
    gameStateRef.current = gameState;
  }, [gameState]);

  useEffect(() => {
    isAimingRef.current = isAiming;
  }, [isAiming]);

  useEffect(() => {
    currentWeaponRef.current = currentWeapon;
  }, [currentWeapon]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    roundStateRef.current = roundState;
  }, [roundState]);

  useEffect(() => {
    playerMoneyRef.current = playerMoney;
  }, [playerMoney]);

  useEffect(() => {
    playerArmorRef.current = playerArmor;
  }, [playerArmor]);

  useEffect(() => {
    hasHelmetRef.current = hasHelmet;
  }, [hasHelmet]);

  // Three.js scene refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const gunRef = useRef<ProceduralGun | null>(null);
  const particlesRef = useRef<ParticleSystem | null>(null);
  const dust2MapRef = useRef<CS2Dust2Map | null>(null);
  const ragdollsRef = useRef<VerletRagdoll[]>([]);
  const humanoidMeshesRef = useRef<HumanoidMesh[]>([]);
  const obstaclesRef = useRef<ObstacleBox[]>([]);
  const c4MeshRef = useRef<THREE.Mesh | null>(null);

  // Player position & movement
  const playerPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.65, -30)); // CT Spawn
  const playerVelYRef = useRef<number>(0);
  const isPlayerGroundedRef = useRef<boolean>(true);
  const cameraAnglesRef = useRef<{ yaw: number; pitch: number }>({ yaw: Math.PI, pitch: 0 });
  const keysHeldRef = useRef<{ [key: string]: boolean }>({});
  const isPointerLockedRef = useRef<boolean>(false);
  const isMouseDownRef = useRef<boolean>(false);
  const isRightMouseDownRef = useRef<boolean>(false);
  const bulletTimeTimerRef = useRef<number>(0);

  const handleJump = () => {
    if (gameStateRef.current !== 'playing' || playerHealthRef.current <= 0) return;
    if (isPlayerGroundedRef.current) {
      playerVelYRef.current = 7.6;
      isPlayerGroundedRef.current = false;
    }
  };

  // Add Terrorist Bot with human CS2 model
  const addTerroristBot = (id: string, pos: THREE.Vector3, orientation: number = 0) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const ragdoll = new VerletRagdoll(id, pos, orientation, 1.0);
    ragdoll.behavior = 'attack';
    const mesh = new HumanoidMesh(ragdoll, 'T');
    mesh.setWireframeHitboxes(settingsRef.current.hitboxWireframe);
    scene.add(mesh.rootGroup);

    ragdollsRef.current.push(ragdoll);
    humanoidMeshesRef.current.push(mesh);
  };

  // Spawn Dust2 Wave of 5 Terrorists
  const spawnCS2Wave = () => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Clean previous
    for (const h of humanoidMeshesRef.current) {
      scene.remove(h.rootGroup);
      h.dispose();
    }
    ragdollsRef.current = [];
    humanoidMeshesRef.current = [];

    // Remove old C4 if any
    if (c4MeshRef.current) {
      scene.remove(c4MeshRef.current);
      c4MeshRef.current = null;
    }

    // Spawn 5 Terrorists at strategic Dust2 positions
    addTerroristBot('t_mid', new THREE.Vector3(0, 0, 8), Math.PI);
    addTerroristBot('t_catwalk', new THREE.Vector3(8, 2.2, -12), Math.PI * 0.8);
    addTerroristBot('t_long', new THREE.Vector3(26, 0, 8), Math.PI);
    addTerroristBot('t_b_site', new THREE.Vector3(-18, 0, -18), Math.PI * 0.5);
    addTerroristBot('t_t_spawn', new THREE.Vector3(2, 0, 26), Math.PI);

    // Reset player position to CT Spawn facing South into the Dust2 arena
    playerPosRef.current.set(0, 1.65, -30);
    playerVelYRef.current = 0;
    isPlayerGroundedRef.current = true;
    cameraAnglesRef.current = { yaw: Math.PI, pitch: 0 };
    playerHealthRef.current = 100;
    setPlayerHealth(100);
  };

  // Start a new round
  const startNewRound = (winnerTeam: CS2Team | null, reasonEn: string, reasonUz: string) => {
    // Award economy funds
    if (winnerTeam === 'CT') {
      const reward = 3250;
      setPlayerMoney((m) => Math.min(16000, m + reward));
      soundEngine.playRoundWin();
    } else if (winnerTeam === 'T') {
      const reward = 1400;
      setPlayerMoney((m) => Math.min(16000, m + reward));
      soundEngine.playRoundLost();
    }

    setRoundState((prev) => ({
      ...prev,
      phase: 'round_end',
      winner: winnerTeam,
      winReason: reasonEn,
      winReasonUz: reasonUz,
      scoreCT: winnerTeam === 'CT' ? prev.scoreCT + 1 : prev.scoreCT,
      scoreT: winnerTeam === 'T' ? prev.scoreT + 1 : prev.scoreT,
    }));

    // Delay 5 seconds then start fresh round
    setTimeout(() => {
      spawnCS2Wave();
      setRoundState((prev) => ({
        ...prev,
        roundNumber: prev.roundNumber + 1,
        phase: 'live',
        phaseTimer: 115,
        bombPlanted: false,
        bombSite: null,
        bombTimeLeft: 40,
        winner: null,
      }));

      // Replenish ammo on gun
      if (gunRef.current) {
        gunRef.current.currentAmmo = gunRef.current.currentWeapon.magazineSize;
        gunRef.current.reserveAmmo = gunRef.current.currentWeapon.reserveAmmo;
        setCurrentAmmo(gunRef.current.currentAmmo);
        setReserveAmmo(gunRef.current.reserveAmmo);
      }
    }, 4500);
  };

  // Player damaged by bot attack
  const handlePlayerDamaged = (damage: number) => {
    if (settingsRef.current.godMode) {
      soundEngine.playPunchSound();
      return;
    }
    if (playerHealthRef.current <= 0) return;

    // Armor damage reduction
    let actualDamage = damage;
    if (playerArmorRef.current > 0) {
      const absorbed = actualDamage * 0.45;
      actualDamage -= absorbed;
      playerArmorRef.current = Math.max(0, playerArmorRef.current - absorbed);
      setPlayerArmor(Math.round(playerArmorRef.current));
    }

    playerHealthRef.current = Math.max(0, playerHealthRef.current - actualDamage);
    setPlayerHealth(playerHealthRef.current);

    soundEngine.playPunchSound();
    soundEngine.playFleshImpact();

    setHurtFlash(true);
    setTimeout(() => setHurtFlash(false), 200);

    // If player died
    if (playerHealthRef.current <= 0) {
      const killerBot = 'Terrorist';
      setKillfeed((prev) => [
        ...prev,
        {
          id: Math.random().toString(),
          killer: killerBot,
          killerTeam: 'T',
          victim: 'Player (CT)',
          victimTeam: 'CT',
          weapon: 'knife',
          isHeadshot: false,
          timestamp: Date.now(),
        },
      ]);
      startNewRound('T', 'All Counter-Terrorists have been eliminated', "Barcha Kontr-Terroristlar yo'q qilindi");
    }
  };

  // Perform Gunshot
  const shootGun = () => {
    if (playerHealthRef.current <= 0 && !settingsRef.current.godMode) return;
    if (isBuyMenuOpen) return;

    const gun = gunRef.current;
    const camera = cameraRef.current;
    const scene = sceneRef.current;
    const particles = particlesRef.current;

    if (!gun || !camera || !scene || !particles) return;

    if (gun.currentAmmo <= 0 && gun.currentWeapon.category !== 'knife') {
      soundEngine.playNoCash();
      if (settingsRef.current.autoReload) {
        handleReload();
      }
      return;
    }

    const fired = gun.fire();
    if (!fired) return;

    setCurrentAmmo(gun.currentAmmo);
    soundEngine.playGunshot(gun.currentWeapon.soundType);

    // Eject shell casing
    if (gun.currentWeapon.category !== 'knife') {
      const casingPos = new THREE.Vector3(0.02, -0.01, -0.05).applyMatrix4(gun.gunPivot.matrixWorld);
      const rightDir = new THREE.Vector3(1, 0.2, 0).applyEuler(camera.rotation).normalize();
      particles.emitCasing(casingPos, rightDir);
    }

    // Bullet Raycasting
    const raycaster = new THREE.Raycaster();
    // Add weapon spread if not scoped
    let spreadX = 0;
    let spreadY = 0;
    if (!gun.isAiming) {
      spreadX = (Math.random() - 0.5) * gun.currentWeapon.spread;
      spreadY = (Math.random() - 0.5) * gun.currentWeapon.spread;
    }
    raycaster.setFromCamera(new THREE.Vector2(spreadX, spreadY), camera);

    const hitboxes: THREE.Mesh[] = [];
    for (const hMesh of humanoidMeshesRef.current) {
      hitboxes.push(...hMesh.hitboxMeshes);
    }

    const intersects = raycaster.intersectObjects(hitboxes, false);
    let hitPoint = raycaster.ray.origin.clone().add(raycaster.ray.direction.clone().multiplyScalar(60));

    if (intersects.length > 0) {
      const hit = intersects[0];
      hitPoint = hit.point;
      const hitMesh = hit.object as THREE.Mesh;
      const hitData = hitMesh.userData as {
        ragdollId?: string;
        zone?: HitZone;
        isHeadshot?: boolean;
      };

      if (hitData.ragdollId && hitData.zone) {
        const ragdoll = ragdollsRef.current.find((r) => r.id === hitData.ragdollId);
        if (ragdoll) {
          const bulletVec = raycaster.ray.direction.clone();
          const isHeadshot = hitData.zone === 'head';

          // Calculate lethal damage
          let damage = gun.currentWeapon.damage;
          if (isHeadshot) {
            damage *= gun.currentWeapon.headshotMultiplier;
          }

          const impulse = gun.currentWeapon.impulseForce;
          const result = ragdoll.applyHit(
            hitData.zone,
            hit.point,
            bulletVec,
            impulse * settingsRef.current.impactMultiplier,
            damage
          );

          if (isHeadshot) {
            soundEngine.playHeadshotDink();
          } else if (result.brokeBone) {
            soundEngine.playBoneBreak();
          } else {
            soundEngine.playFleshImpact();
          }

          particles.emitHit(
            hit.point,
            hit.face ? hit.face.normal : new THREE.Vector3(0, 1, 0),
            isHeadshot,
            result.brokeBone
          );

          // Record hit
          setHitRecord({
            id: Math.random().toString(),
            zone: hitData.zone,
            damage: Math.round(damage),
            isFatal: result.isFatal,
            timestamp: Date.now(),
            force: Math.round(impulse),
            brokeBone: result.brokeBone,
            isHeadshot,
            weapon: gun.currentWeapon.id,
          });

          // If kill occurred
          if (result.isFatal && result.wasAlive) {
            const reward = gun.currentWeapon.killReward;
            setPlayerMoney((m) => Math.min(16000, m + reward));

            // Killfeed entry
            setKillfeed((prev) => [
              ...prev,
              {
                id: Math.random().toString(),
                killer: 'Player (CT)',
                killerTeam: 'CT',
                victim: 'Terrorist',
                victimTeam: 'T',
                weapon: gun.currentWeapon.id,
                isHeadshot,
                timestamp: Date.now(),
              },
            ]);

            // Check if all T eliminated
            const remainingAlive = ragdollsRef.current.filter((r) => r.state === 'alive' && r.id !== ragdoll.id).length;
            if (remainingAlive === 0 && roundStateRef.current.phase === 'live') {
              startNewRound(
                'CT',
                'All Terrorists have been eliminated',
                "Barcha Terroristlar yo'q qilindi"
              );
            }
          }
        }
      }
    } else {
      // Impact on map wall or crates
      const envHits = raycaster.intersectObjects(scene.children, true);
      const envHit = envHits.find((h) => !hitboxes.includes(h.object as THREE.Mesh));
      if (envHit) {
        hitPoint = envHit.point;
        particles.emitHit(envHit.point, envHit.face ? envHit.face.normal : new THREE.Vector3(0, 1, 0), false);
      }
    }

    // Tracer line
    if (gun.currentWeapon.category !== 'knife') {
      const muzzleWorld = new THREE.Vector3();
      gun.muzzleFlashMesh.getWorldPosition(muzzleWorld);
      particles.emitTracer(muzzleWorld, hitPoint);
    }
  };

  // Reload handler
  const handleReload = () => {
    const gun = gunRef.current;
    if (!gun || gun.isReloading || gun.currentAmmo === gun.currentWeapon.magazineSize) return;
    if (gun.reserveAmmo <= 0) return;

    gun.reload();
    setIsReloading(true);
    soundEngine.playReload();
  };

  // Switch weapon
  const handleSelectWeapon = (w: WeaponType) => {
    setCurrentWeapon(w);
    currentWeaponRef.current = w;
    const gun = gunRef.current;
    if (gun) {
      gun.setWeapon(w);
      setCurrentAmmo(gun.currentAmmo);
      setReserveAmmo(gun.reserveAmmo);
      setMaxAmmo(gun.currentWeapon.magazineSize);
      setIsReloading(false);
    }
  };

  // Purchase Weapon in CS2 Buy Menu
  const handleBuyWeapon = (weapon: WeaponType, price: number): boolean => {
    if (playerMoneyRef.current < price) return false;

    setPlayerMoney((m) => m - price);
    handleSelectWeapon(weapon);
    return true;
  };

  // Purchase Gear (Armor, Helmet, Defuse kit)
  const handleBuyGear = (item: 'armor' | 'helmet' | 'kit', price: number): boolean => {
    if (playerMoneyRef.current < price) return false;

    setPlayerMoney((m) => m - price);
    if (item === 'armor') {
      setPlayerArmor(100);
      playerArmorRef.current = 100;
    } else if (item === 'helmet') {
      setPlayerArmor(100);
      playerArmorRef.current = 100;
      setHasHelmet(true);
      hasHelmetRef.current = true;
    } else if (item === 'kit') {
      setHasDefuseKit(true);
    }
    return true;
  };

  // Setup Three.js Scene Lifecycle
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xd6c29b); // Mediterranean warm sky
    scene.fog = new THREE.Fog(0xd6c29b, 40, 110);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(
      70,
      mount.clientWidth / mount.clientHeight,
      0.05,
      350
    );
    camera.position.copy(playerPosRef.current);
    cameraRef.current = camera;

    // 3. Renderer with PBR settings
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Studio Environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    pmremGenerator.dispose();

    // 4. CS2 Dust2 Sun Lighting
    const sunLight = new THREE.DirectionalLight(0xfffaea, 2.5);
    sunLight.position.set(25, 40, 20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 120;
    sunLight.shadow.camera.left = -45;
    sunLight.shadow.camera.right = 45;
    sunLight.shadow.camera.top = 45;
    sunLight.shadow.camera.bottom = -45;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.02;
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0xd4b382, 0.7);
    scene.add(hemiLight);

    // 5. Build CS2 de_dust2 Map
    const dust2 = new CS2Dust2Map();
    scene.add(dust2.group);
    dust2MapRef.current = dust2;
    obstaclesRef.current = dust2.obstacles;

    // 6. Particle System
    const particles = new ParticleSystem();
    scene.add(particles.group);
    particlesRef.current = particles;

    // 7. Weapon
    const gun = new ProceduralGun(currentWeaponRef.current);
    camera.add(gun.rootGroup);
    scene.add(camera);
    gunRef.current = gun;

    // 8. Spawn initial 5 Terrorists
    spawnCS2Wave();

    renderer.compile(scene, camera);

    // 9. Pointer Lock & Mouse Listeners
    const onPointerLockChange = () => {
      isPointerLockedRef.current = document.pointerLockElement === renderer.domElement;
    };
    document.addEventListener('pointerlockchange', onPointerLockChange);

    const onKeyDown = (e: KeyboardEvent) => {
      keysHeldRef.current[e.code] = true;
      if (e.key) keysHeldRef.current[e.key.toLowerCase()] = true;

      if (e.code === 'Space' && gameStateRef.current === 'playing') {
        e.preventDefault();
        handleJump();
      } else if (e.code === 'KeyB') {
        setIsBuyMenuOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        setIsBuyMenuOpen(false);
      } else if (e.code === 'KeyR') {
        handleReload();
      } else if (e.code === 'KeyF') {
        gun.inspect();
      } else if (e.code === 'Digit1') {
        handleSelectWeapon('ak47');
      } else if (e.code === 'Digit2') {
        handleSelectWeapon('deagle');
      } else if (e.code === 'Digit3') {
        handleSelectWeapon('knife');
      } else if (e.code === 'Digit4') {
        handleSelectWeapon('hegrenade');
      } else if (e.code === 'Digit5') {
        handleSelectWeapon('awp');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeldRef.current[e.code] = false;
      if (e.key) keysHeldRef.current[e.key.toLowerCase()] = false;
    };

    const onMouseDown = (e: MouseEvent) => {
      if (gameStateRef.current !== 'playing') return;
      if (isBuyMenuOpen) return;

      const target = e.target as HTMLElement | null;
      if (target && target.closest('.pointer-events-auto')) return;

      if (e.button === 0) {
        // Left click
        isMouseDownRef.current = true;
        shootGun();
      } else if (e.button === 2) {
        // Right click: Aim or AWP sniper scope zoom
        e.preventDefault();
        isRightMouseDownRef.current = true;
        setIsAiming(true);
        if (gunRef.current) gunRef.current.isAiming = true;
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0) {
        isMouseDownRef.current = false;
      } else if (e.button === 2) {
        isRightMouseDownRef.current = false;
        setIsAiming(false);
        if (gunRef.current) gunRef.current.isAiming = false;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (gameStateRef.current !== 'playing') return;
      if (isBuyMenuOpen) return;

      if (isPointerLockedRef.current || isRightMouseDownRef.current || isMouseDownRef.current) {
        const sensitivity = 0.0022;
        cameraAnglesRef.current.yaw -= e.movementX * sensitivity;
        cameraAnglesRef.current.pitch -= e.movementY * sensitivity;
        cameraAnglesRef.current.pitch = Math.max(
          -Math.PI * 0.46,
          Math.min(Math.PI * 0.46, cameraAnglesRef.current.pitch)
        );
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    const onResize = () => {
      if (!mount) return;
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('resize', onResize);

    // 10. Main Game & CS2 Round Loop
    let lastTime = performance.now();
    let animFrameId: number;

    const tick = () => {
      animFrameId = requestAnimationFrame(tick);

      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      // Camera FOV zoom when AWP is scoped
      if (gun.isAiming && currentWeaponRef.current === 'awp') {
        camera.fov = THREE.MathUtils.damp(camera.fov, 28, 14, dt);
      } else {
        camera.fov = THREE.MathUtils.damp(camera.fov, 70, 14, dt);
      }
      camera.updateProjectionMatrix();

      // Continuous firing for automatic weapons
      if (
        (isMouseDownRef.current || isMobileFiringRef.current) &&
        (currentWeaponRef.current === 'ak47' ||
          currentWeaponRef.current === 'm4a1' ||
          currentWeaponRef.current === 'mp9' ||
          currentWeaponRef.current === 'mac10') &&
        !isBuyMenuOpen
      ) {
        shootGun();
      }

      // Smooth camera orientation
      const targetQuat = new THREE.Quaternion().setFromEuler(
        new THREE.Euler(cameraAnglesRef.current.pitch, cameraAnglesRef.current.yaw, 0, 'YXZ')
      );
      camera.quaternion.slerp(targetQuat, 0.38);

      // Player Movement & Collision
      let isPlayerMoving = false;
      if (gameStateRef.current === 'playing' && playerHealthRef.current > 0) {
        const k = keysHeldRef.current;
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(
          new THREE.Euler(0, cameraAnglesRef.current.yaw, 0)
        );
        const right = new THREE.Vector3(1, 0, 0).applyEuler(
          new THREE.Euler(0, cameraAnglesRef.current.yaw, 0)
        );
        const moveDir = new THREE.Vector3();

        if (k['KeyW'] || k['w'] || k['ArrowUp']) moveDir.add(forward);
        if (k['KeyS'] || k['s'] || k['ArrowDown']) moveDir.sub(forward);
        if (k['KeyA'] || k['a'] || k['ArrowLeft']) moveDir.sub(right);
        if (k['KeyD'] || k['d'] || k['ArrowRight']) moveDir.add(right);

        // Mobile joystick input
        if (mobileMoveVectorRef.current.x !== 0 || mobileMoveVectorRef.current.y !== 0) {
          moveDir.addScaledVector(forward, mobileMoveVectorRef.current.y);
          moveDir.addScaledVector(right, mobileMoveVectorRef.current.x);
        }

        const eyeHeight = 1.65;
        let footY = playerPosRef.current.y - eyeHeight;

        const isBlockedAt = (tx: number, tz: number) => {
          for (const obs of obstaclesRef.current) {
            if (
              tx >= obs.min.x - 0.42 &&
              tx <= obs.max.x + 0.42 &&
              tz >= obs.min.z - 0.42 &&
              tz <= obs.max.z + 0.42
            ) {
              if (obs.max.y > footY + 0.65 && footY < obs.max.y - 0.1) {
                return true;
              }
            }
          }
          return false;
        };

        if (moveDir.lengthSq() > 0.001) {
          isPlayerMoving = true;
          moveDir.normalize();
          const speed = gun.isAiming ? 3.0 : 5.8;
          const stepX = moveDir.x * speed * dt;
          const stepZ = moveDir.z * speed * dt;

          // Slide cleanly along X and Z axes independently
          if (!isBlockedAt(playerPosRef.current.x + stepX, playerPosRef.current.z)) {
            playerPosRef.current.x += stepX;
          }
          if (!isBlockedAt(playerPosRef.current.x, playerPosRef.current.z + stepZ)) {
            playerPosRef.current.z += stepZ;
          }
        }

        // Vertical jumping, gravity & platform landing
        const supportY = VerletRagdoll.getSupportHeight(
          playerPosRef.current.x,
          playerPosRef.current.z,
          footY,
          obstaclesRef.current,
          0.38,
          0.65
        );
        const targetEyeY = supportY + eyeHeight;

        if (!isPlayerGroundedRef.current || playerPosRef.current.y > targetEyeY + 0.05 || playerVelYRef.current > 0) {
          playerVelYRef.current -= 22.0 * dt;
          playerPosRef.current.y += playerVelYRef.current * dt;

          if (playerPosRef.current.y <= targetEyeY) {
            if (playerVelYRef.current < -3.5) {
              soundEngine.playBodyThud(Math.min(1.0, Math.abs(playerVelYRef.current) / 14));
            }
            playerPosRef.current.y = targetEyeY;
            playerVelYRef.current = 0;
            isPlayerGroundedRef.current = true;
          }
        } else {
          playerPosRef.current.y = targetEyeY;
          playerVelYRef.current = 0;
          isPlayerGroundedRef.current = true;
        }

        camera.position.copy(playerPosRef.current);
        setPlayerRadarPos({ x: playerPosRef.current.x, z: playerPosRef.current.z });
        setPlayerRadarYaw(cameraAnglesRef.current.yaw);
      }

      // Update gun procedural kinematics and sync reload completion
      const wasReloading = gun.isReloading;
      gun.update(dt, isPlayerMoving);
      if (wasReloading && !gun.isReloading) {
        setIsReloading(false);
        setCurrentAmmo(gun.currentAmmo);
        setReserveAmmo(gun.reserveAmmo);
      }

      // Round Timer Countdown & Bomb Logic
      if (roundStateRef.current.phase === 'live') {
        const nextTimer = roundStateRef.current.phaseTimer - dt;
        if (nextTimer <= 0) {
          // Time expired: CT Wins if bomb not planted!
          startNewRound(
            'CT',
            'Target area protected - Time expired',
            "Vaqt tugadi - Hudud himoyalandi"
          );
        } else {
          setRoundState((prev) => ({ ...prev, phaseTimer: nextTimer }));
        }

        // Periodic Bomb Beeps if planted
        if (roundStateRef.current.bombPlanted) {
          bombBeepTimerRef.current += dt;
          const urgency = 1.0 - roundStateRef.current.bombTimeLeft / 40;
          const beepInterval = Math.max(0.2, 1.2 - urgency * 0.9);

          if (bombBeepTimerRef.current >= beepInterval) {
            bombBeepTimerRef.current = 0;
            soundEngine.playBombBeep(urgency);
          }

          const nextBombTime = roundStateRef.current.bombTimeLeft - dt;
          if (nextBombTime <= 0) {
            // Bomb exploded: T Wins!
            soundEngine.playExplosion();
            particles.emitExplosion(new THREE.Vector3(14, 1.4, -22));
            startNewRound('T', 'Target detonated successfully', "Bomba portladi - Terroristlar g'alabasi");
          } else {
            setRoundState((prev) => ({ ...prev, bombTimeLeft: nextBombTime }));
          }
        }
      }

      // Bot Combat & Ragdoll physics
      for (const ragdoll of ragdollsRef.current) {
        if (ragdoll.state === 'alive') {
          ragdoll.updateBotCombat(dt, playerPosRef.current, obstaclesRef.current, (damage) => {
            handlePlayerDamaged(damage);
          });
        } else {
          ragdoll.updatePhysics(
            dt,
            settingsRef.current.gravity,
            obstaclesRef.current,
            (intensity) => soundEngine.playBodyThud(intensity)
          );
        }
      }

      // Sync bot positions for radar
      const botBlips = ragdollsRef.current.map((r) => {
        const node = r.nodes[VerletRagdoll.CHEST];
        return {
          id: r.id,
          x: node.pos.x,
          z: node.pos.z,
          isAlive: r.state === 'alive',
          team: 'T' as const,
        };
      });
      setAliveBotPositions(botBlips);

      // Humanoid meshes update
      for (const hMesh of humanoidMeshesRef.current) {
        hMesh.update(dt);
      }

      // Particles update
      particles.update(dt);

      // Render
      renderer.render(scene, camera);
    };

    animFrameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animFrameId);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('resize', onResize);

      gun.dispose();
      dust2.dispose();
      renderer.dispose();
      if (mount && renderer.domElement) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleUpdateSettings = (newSettings: Partial<GameSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-neutral-950 font-sans select-none touch-none">
      {/* 3D Canvas Mount Point */}
      <div
        ref={mountRef}
        onClick={() => {
          if (
            rendererRef.current &&
            !document.pointerLockElement &&
            !settings.touchControls &&
            !isBuyMenuOpen
          ) {
            rendererRef.current.domElement.requestPointerLock();
          }
        }}
        className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
      />

      {/* Title Screen */}
      {gameState === 'title' && (
        <TitleScreen
          onStartGame={() => setGameState('playing')}
          language={settings.language}
          onToggleLanguage={() =>
            setSettings((prev) => ({
              ...prev,
              language: prev.language === 'uz' ? 'en' : 'uz',
            }))
          }
        />
      )}

      {/* Playing: CS2 HUD */}
      {gameState === 'playing' && (
        <>
          <CS2HUD
            currentWeapon={currentWeapon}
            currentAmmo={currentAmmo}
            reserveAmmo={reserveAmmo}
            isReloading={isReloading}
            onReload={handleReload}
            playerHealth={playerHealth}
            maxPlayerHealth={maxPlayerHealth}
            playerArmor={playerArmor}
            hasHelmet={hasHelmet}
            hasDefuseKit={hasDefuseKit}
            playerMoney={playerMoney}
            roundState={roundState}
            killfeed={killfeed}
            hitRecord={hitRecord}
            hurtFlash={hurtFlash}
            isAiming={isAiming}
            onToggleAim={() => {
              setIsAiming(!isAiming);
              if (gunRef.current) gunRef.current.isAiming = !isAiming;
            }}
            onOpenBuyMenu={() => setIsBuyMenuOpen(true)}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            playerPos={playerRadarPos}
            playerYaw={playerRadarYaw}
            aliveBots={aliveBotPositions}
            isDefusing={isDefusing}
            defuseProgress={defuseProgress}
            canPlantBomb={false}
            isPlanting={false}
            plantProgress={0}
            onResetScene={() => spawnCS2Wave()}
          />

          {/* CS2 Buy Menu */}
          <CS2BuyMenu
            isOpen={isBuyMenuOpen}
            onClose={() => setIsBuyMenuOpen(false)}
            playerMoney={playerMoney}
            onBuyWeapon={handleBuyWeapon}
            onBuyGear={handleBuyGear}
            hasArmor={playerArmor > 0}
            hasHelmet={hasHelmet}
            hasDefuseKit={hasDefuseKit}
            currentWeapon={currentWeapon}
            language={settings.language}
          />

          {/* Mobile Touch Controls */}
          {settings.touchControls && (
            <MobileControls
              onMoveVector={(vx, vy) => {
                mobileMoveVectorRef.current = { x: vx, y: vy };
              }}
              onCameraLookDelta={(dx, dy) => {
                const sensitivity = 0.0035;
                cameraAnglesRef.current.yaw -= dx * sensitivity;
                cameraAnglesRef.current.pitch -= dy * sensitivity;
                cameraAnglesRef.current.pitch = Math.max(
                  -Math.PI * 0.46,
                  Math.min(Math.PI * 0.46, cameraAnglesRef.current.pitch)
                );
              }}
              onFirePress={() => {
                isMobileFiringRef.current = true;
                shootGun();
              }}
              onFireRelease={() => {
                isMobileFiringRef.current = false;
              }}
              onAimToggle={() => {
                setIsAiming(!isAiming);
                if (gunRef.current) gunRef.current.isAiming = !isAiming;
              }}
              isAiming={isAiming}
              onReload={handleReload}
              isReloading={isReloading}
              currentAmmo={currentAmmo}
              maxAmmo={maxAmmo}
              isUz={settings.language === 'uz'}
              currentWeapon={currentWeapon}
              onSelectWeapon={handleSelectWeapon}
              onOpenBuyMenu={() => setIsBuyMenuOpen(true)}
              onJump={handleJump}
            />
          )}
        </>
      )}
    </div>
  );
}
