import * as THREE from 'three';
import { WeaponConfig, WeaponType } from '../types';

export const WEAPON_CONFIGS: Record<WeaponType, WeaponConfig> = {
  knife: {
    id: 'knife',
    name: 'CS2 Tactical Knife',
    nameUz: 'Taktik Pichoq',
    category: 'knife',
    price: 0,
    killReward: 1500,
    damage: 65,
    headshotMultiplier: 1.5,
    armorPenetration: 0.85,
    impulseForce: 4.0,
    fireRate: 2.2,
    magazineSize: 1,
    reserveAmmo: 1,
    recoilPower: 0.05,
    spread: 0.01,
    soundType: 'knife',
    color: '#silver',
    slideTravel: 0.0,
    barrelLength: 0.25,
    caliber: 'Steel Blade',
  },
  glock: {
    id: 'glock',
    name: 'Glock-18',
    nameUz: 'Glock-18 To\'pponcha',
    category: 'pistol',
    price: 200,
    killReward: 300,
    damage: 28,
    headshotMultiplier: 4.0,
    armorPenetration: 0.47,
    impulseForce: 7.0,
    fireRate: 6.5,
    magazineSize: 20,
    reserveAmmo: 120,
    recoilPower: 0.11,
    spread: 0.018,
    soundType: 'pistol',
    color: '#2b2d30',
    slideTravel: 0.045,
    barrelLength: 0.2,
    caliber: '9x19mm Parabellum',
  },
  usps: {
    id: 'usps',
    name: 'USP-S (Tactical Suppressed)',
    nameUz: 'USP-S Ovoz So\'ndirgichli',
    category: 'pistol',
    price: 200,
    killReward: 300,
    damage: 35,
    headshotMultiplier: 4.0,
    armorPenetration: 0.5,
    impulseForce: 7.5,
    fireRate: 5.5,
    magazineSize: 12,
    reserveAmmo: 24,
    recoilPower: 0.08,
    spread: 0.012,
    soundType: 'suppressed',
    color: '#1a1c1e',
    slideTravel: 0.042,
    barrelLength: 0.35,
    caliber: '.45 ACP Subsonic',
  },
  deagle: {
    id: 'deagle',
    name: 'Desert Eagle (.50 AE)',
    nameUz: 'Desert Eagle (.50 AE)',
    category: 'pistol',
    price: 700,
    killReward: 300,
    damage: 85,
    headshotMultiplier: 4.0,
    armorPenetration: 0.93,
    impulseForce: 16.0,
    fireRate: 3.2,
    magazineSize: 7,
    reserveAmmo: 35,
    recoilPower: 0.32,
    spread: 0.02,
    soundType: 'heavy_pistol',
    color: '#d0d4db',
    slideTravel: 0.065,
    barrelLength: 0.28,
    caliber: '.50 Action Express',
  },
  mp9: {
    id: 'mp9',
    name: 'MP9 Submachine Gun',
    nameUz: 'MP9 Pulemyotcha',
    category: 'mid_tier',
    price: 1250,
    killReward: 600,
    damage: 26,
    headshotMultiplier: 3.8,
    armorPenetration: 0.6,
    impulseForce: 6.5,
    fireRate: 14.0,
    magazineSize: 30,
    reserveAmmo: 120,
    recoilPower: 0.12,
    spread: 0.024,
    soundType: 'smg',
    color: '#32373e',
    slideTravel: 0.04,
    barrelLength: 0.28,
    caliber: '9x19mm High-Velocity',
  },
  mac10: {
    id: 'mac10',
    name: 'MAC-10',
    nameUz: 'MAC-10 Pulemyotcha',
    category: 'mid_tier',
    price: 1050,
    killReward: 600,
    damage: 29,
    headshotMultiplier: 3.8,
    armorPenetration: 0.57,
    impulseForce: 7.0,
    fireRate: 13.5,
    magazineSize: 30,
    reserveAmmo: 100,
    recoilPower: 0.15,
    spread: 0.028,
    soundType: 'smg',
    color: '#26292e',
    slideTravel: 0.04,
    barrelLength: 0.24,
    caliber: '.45 ACP Auto',
  },
  nova: {
    id: 'nova',
    name: 'Nova 12-Gauge Pump Shotgun',
    nameUz: 'Nova Drobovik',
    category: 'mid_tier',
    price: 1050,
    killReward: 900,
    damage: 26, // per pellet
    headshotMultiplier: 2.0,
    armorPenetration: 0.5,
    impulseForce: 18.0,
    fireRate: 1.3,
    magazineSize: 8,
    reserveAmmo: 32,
    recoilPower: 0.38,
    spread: 0.065,
    soundType: 'shotgun',
    color: '#353a40',
    slideTravel: 0.08,
    barrelLength: 0.65,
    caliber: '12 Gauge Buckshot',
    pellets: 8,
  },
  ak47: {
    id: 'ak47',
    name: 'AK-47 (CV-47)',
    nameUz: 'AK-47 Avtomat',
    category: 'rifle',
    price: 2700,
    killReward: 300,
    damage: 36,
    headshotMultiplier: 4.0, // 144 headshot damage (1-tap kill)
    armorPenetration: 0.77,
    impulseForce: 11.0,
    fireRate: 10.0,
    magazineSize: 30,
    reserveAmmo: 90,
    recoilPower: 0.22,
    spread: 0.015,
    soundType: 'rifle',
    color: '#8b4513',
    slideTravel: 0.06,
    barrelLength: 0.62,
    caliber: '7.62x39mm M43',
  },
  m4a1: {
    id: 'm4a1',
    name: 'M4A1-S (Suppressed Carbine)',
    nameUz: 'M4A1-S Ovoz So\'ndirgichli',
    category: 'rifle',
    price: 2900,
    killReward: 300,
    damage: 38,
    headshotMultiplier: 3.8,
    armorPenetration: 0.7,
    impulseForce: 10.5,
    fireRate: 10.0,
    magazineSize: 20,
    reserveAmmo: 80,
    recoilPower: 0.14,
    spread: 0.011,
    soundType: 'suppressed_rifle',
    color: '#25292f',
    slideTravel: 0.05,
    barrelLength: 0.68,
    caliber: '5.56x45mm NATO',
  },
  awp: {
    id: 'awp',
    name: 'AWP (Magnum Sniper Rifle)',
    nameUz: 'AWP Snayper Miltig\'i',
    category: 'rifle',
    price: 4750,
    killReward: 100,
    damage: 115,
    headshotMultiplier: 4.0, // 460 damage (1-shot torso/head)
    armorPenetration: 0.97,
    impulseForce: 24.0,
    fireRate: 0.85,
    magazineSize: 5,
    reserveAmmo: 30,
    recoilPower: 0.45,
    spread: 0.002, // pin-point accurate when scoped
    soundType: 'sniper',
    color: '#425338',
    slideTravel: 0.08,
    barrelLength: 0.95,
    caliber: '.338 Lapua Magnum',
    isScoped: true,
  },
  hegrenade: {
    id: 'hegrenade',
    name: 'High-Explosive Grenade',
    nameUz: 'Portlovchi Granata',
    category: 'grenade',
    price: 300,
    killReward: 300,
    damage: 98,
    headshotMultiplier: 1.0,
    armorPenetration: 0.6,
    impulseForce: 28.0,
    fireRate: 1.0,
    magazineSize: 1,
    reserveAmmo: 1,
    recoilPower: 0.1,
    spread: 0.01,
    soundType: 'grenade',
    color: '#344e2b',
    slideTravel: 0,
    barrelLength: 0.15,
    caliber: 'Composition B',
  },
  smoke: {
    id: 'smoke',
    name: 'Smoke Grenade',
    nameUz: 'Tutunli Granata',
    category: 'grenade',
    price: 300,
    killReward: 0,
    damage: 0,
    headshotMultiplier: 1.0,
    armorPenetration: 0,
    impulseForce: 4.0,
    fireRate: 1.0,
    magazineSize: 1,
    reserveAmmo: 1,
    recoilPower: 0.1,
    spread: 0.01,
    soundType: 'grenade',
    color: '#94a3b8',
    slideTravel: 0,
    barrelLength: 0.15,
    caliber: 'Aerosol Smoke',
  },
  flashbang: {
    id: 'flashbang',
    name: 'Flashbang Grenade',
    nameUz: 'Ko\'zni Qamashtiruvchi Granata',
    category: 'grenade',
    price: 200,
    killReward: 0,
    damage: 5,
    headshotMultiplier: 1.0,
    armorPenetration: 0,
    impulseForce: 4.0,
    fireRate: 1.0,
    magazineSize: 2,
    reserveAmmo: 2,
    recoilPower: 0.1,
    spread: 0.01,
    soundType: 'grenade',
    color: '#e2e8f0',
    slideTravel: 0,
    barrelLength: 0.15,
    caliber: 'Magnesium Flash',
  },
};

export class ProceduralGun {
  public rootGroup: THREE.Group;
  public gunPivot: THREE.Group;
  public slideGroup: THREE.Group;
  public muzzlePoint: THREE.Vector3 = new THREE.Vector3();
  public laserLine: THREE.Line | null = null;
  public muzzleLight: THREE.PointLight;
  public muzzleFlashMesh: THREE.Group;

  public currentWeapon: WeaponConfig;
  public currentAmmo: number;
  public reserveAmmo: number;
  public isReloading: boolean = false;
  public isAiming: boolean = false;

  // Recoil & weapon sway kinematics
  private recoilZ: number = 0;
  private recoilRotX: number = 0;
  private recoilRotY: number = 0;
  private slideOffsetZ: number = 0;
  private flashTimer: number = 0;
  private reloadTimer: number = 0;
  private lastShotTime: number = 0;
  private inspectTimer: number = 0;

  // ADS positions
  private currentHipPos = new THREE.Vector3(0.24, -0.22, -0.48);
  private currentAdsPos = new THREE.Vector3(0.0, -0.138, -0.38);
  private currentAimProgress: number = 0;

  constructor(weaponType: WeaponType = 'ak47') {
    this.currentWeapon = WEAPON_CONFIGS[weaponType] || WEAPON_CONFIGS['ak47'];
    this.currentAmmo = this.currentWeapon.magazineSize;
    this.reserveAmmo = this.currentWeapon.reserveAmmo;

    this.rootGroup = new THREE.Group();
    this.gunPivot = new THREE.Group();
    this.slideGroup = new THREE.Group();

    this.rootGroup.add(this.gunPivot);

    this.muzzleLight = new THREE.PointLight(0xffaa44, 0, 9);
    this.rootGroup.add(this.muzzleLight);

    this.muzzleFlashMesh = this.createMuzzleFlash();
    this.muzzleFlashMesh.visible = false;
    this.rootGroup.add(this.muzzleFlashMesh);

    this.buildGun();
    this.buildLaserSight();
  }

  public setWeapon(type: WeaponType) {
    this.currentWeapon = WEAPON_CONFIGS[type] || WEAPON_CONFIGS['ak47'];
    this.currentAmmo = this.currentWeapon.magazineSize;
    this.reserveAmmo = this.currentWeapon.reserveAmmo;
    this.isReloading = false;
    this.reloadTimer = 0;
    this.inspectTimer = 0;

    // Adjust position based on weapon category
    if (this.currentWeapon.category === 'rifle') {
      if (this.currentWeapon.id === 'awp') {
        this.currentHipPos.set(0.26, -0.26, -0.6);
        this.currentAdsPos.set(0.0, -0.18, -0.45);
      } else {
        this.currentHipPos.set(0.24, -0.24, -0.52);
        this.currentAdsPos.set(0.0, -0.165, -0.42);
      }
    } else if (this.currentWeapon.category === 'knife') {
      this.currentHipPos.set(0.26, -0.22, -0.42);
      this.currentAdsPos.set(0.18, -0.18, -0.38);
    } else if (this.currentWeapon.category === 'grenade') {
      this.currentHipPos.set(0.22, -0.22, -0.4);
      this.currentAdsPos.set(0.0, -0.16, -0.38);
    } else {
      this.currentHipPos.set(0.22, -0.2, -0.46);
      this.currentAdsPos.set(0.0, -0.138, -0.38);
    }

    while (this.gunPivot.children.length > 0) {
      this.gunPivot.remove(this.gunPivot.children[0]);
    }
    this.slideGroup = new THREE.Group();
    this.buildGun();
  }

  private buildGun() {
    const id = this.currentWeapon.id;

    if (id === 'knife') {
      this.buildKnife();
      return;
    }

    if (id === 'awp') {
      this.buildAwpSniper();
      return;
    }

    if (id === 'ak47') {
      this.buildAK47();
      return;
    }

    if (id === 'm4a1') {
      this.buildM4A1();
      return;
    }

    if (id === 'nova') {
      this.buildNovaShotgun();
      return;
    }

    if (id === 'mp9' || id === 'mac10') {
      this.buildSMG(id === 'mp9');
      return;
    }

    if (id === 'hegrenade' || id === 'smoke' || id === 'flashbang') {
      this.buildGrenade(id);
      return;
    }

    // Default pistols (Glock, USP-S, Deagle)
    this.buildPistol(id === 'deagle', id === 'usps');
  }

  private buildKnife() {
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xd8dde6,
      roughness: 0.15,
      metalness: 0.95,
    });
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0x181a1f,
      roughness: 0.85,
      metalness: 0.1,
    });

    // Handle
    const handleMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.024, 0.15, 12),
      handleMat
    );
    handleMesh.rotation.x = Math.PI / 2;
    this.gunPivot.add(handleMesh);

    // Crossguard
    const guardMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.015, 0.02),
      handleMat
    );
    guardMesh.position.set(0, 0, -0.08);
    this.gunPivot.add(guardMesh);

    // Tactical blade
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.lineTo(0.035, 0.22);
    bladeShape.lineTo(0.01, 0.25);
    bladeShape.lineTo(-0.01, 0.22);
    bladeShape.lineTo(-0.015, 0);
    bladeShape.closePath();

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.006,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.003,
      bevelThickness: 0.003,
    });
    const bladeMesh = new THREE.Mesh(bladeGeo, bladeMat);
    bladeMesh.rotation.x = -Math.PI / 2;
    bladeMesh.position.set(0, -0.003, -0.08);
    this.gunPivot.add(bladeMesh);

    this.muzzlePoint.set(0, 0, -0.32);
  }

  private buildAwpSniper() {
    // Olive Drab body material
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3d4b38,
      roughness: 0.7,
      metalness: 0.2,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x1f2328,
      roughness: 0.35,
      metalness: 0.85,
    });
    const scopeLensMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a192f,
      roughness: 0.05,
      metalness: 0.9,
      clearcoat: 1.0,
    });

    // Stock & Lower Receiver
    const stockMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.12, 0.42),
      bodyMat
    );
    stockMesh.position.set(0, -0.02, 0.14);
    this.gunPivot.add(stockMesh);

    // Forend
    const forendMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.052, 0.08, 0.38),
      bodyMat
    );
    forendMesh.position.set(0, 0.01, -0.22);
    this.gunPivot.add(forendMesh);

    // Long fluted barrel
    const barrelMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.02, 0.55, 14),
      metalMat
    );
    barrelMesh.rotation.x = Math.PI / 2;
    barrelMesh.position.set(0, 0.035, -0.65);
    this.gunPivot.add(barrelMesh);

    // Muzzle Brake
    const brakeMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.042, 0.09),
      metalMat
    );
    brakeMesh.position.set(0, 0.035, -0.95);
    this.gunPivot.add(brakeMesh);

    // Giant Optical Scope Tube
    const scopeTubeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.32, 16),
      metalMat
    );
    scopeTubeMesh.rotation.x = Math.PI / 2;
    scopeTubeMesh.position.set(0, 0.11, -0.08);
    this.gunPivot.add(scopeTubeMesh);

    // Front scope bell
    const scopeBellMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.028, 0.09, 16),
      metalMat
    );
    scopeBellMesh.rotation.x = Math.PI / 2;
    scopeBellMesh.position.set(0, 0.11, -0.26);
    this.gunPivot.add(scopeBellMesh);

    // Scope front glass lens
    const lensMesh = new THREE.Mesh(
      new THREE.CircleGeometry(0.036, 16),
      scopeLensMat
    );
    lensMesh.position.set(0, 0.11, -0.306);
    this.gunPivot.add(lensMesh);

    // Scope mounting rings
    for (const z of [-0.01, -0.15]) {
      const ringMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.065, 0.07, 0.025),
        metalMat
      );
      ringMesh.position.set(0, 0.085, z);
      this.gunPivot.add(ringMesh);
    }

    // Magazine (5 rounds .338 Lapua box)
    const magMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.11, 0.12),
      metalMat
    );
    magMesh.position.set(0, -0.09, -0.06);
    this.gunPivot.add(magMesh);

    // Bolt action handle
    const boltMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.07, 8),
      metalMat
    );
    boltMesh.rotation.z = Math.PI / 3;
    boltMesh.position.set(0.045, 0.05, 0.02);
    this.slideGroup.add(boltMesh);
    this.gunPivot.add(this.slideGroup);

    this.muzzlePoint.set(0, 0.035, -1.0);
  }

  private buildAK47() {
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x78350f, // rich reddish wood
      roughness: 0.5,
      metalness: 0.1,
    });
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x1f242b,
      roughness: 0.45,
      metalness: 0.8,
    });

    // Stamped Steel Receiver
    const receiver = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.085, 0.28),
      metalMat
    );
    receiver.position.set(0, 0, 0);
    this.gunPivot.add(receiver);

    // Wood Handguard
    const handguard = new THREE.Mesh(
      new THREE.BoxGeometry(0.052, 0.075, 0.22),
      woodMat
    );
    handguard.position.set(0, 0.01, -0.24);
    this.gunPivot.add(handguard);

    // Long Barrel & Gas tube
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.36, 12),
      metalMat
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.48);
    this.gunPivot.add(barrel);

    // Front sight post
    const frontSight = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.05, 0.02),
      metalMat
    );
    frontSight.position.set(0, 0.06, -0.62);
    this.gunPivot.add(frontSight);

    // Slanted muzzle brake
    const brake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.04, 10),
      metalMat
    );
    brake.rotation.x = Math.PI / 2;
    brake.position.set(0, 0.02, -0.68);
    this.gunPivot.add(brake);

    // Curved Banana Magazine (30 round 7.62)
    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.22, 0.1),
      metalMat
    );
    mag.rotation.x = 0.28;
    mag.position.set(0, -0.12, -0.06);
    this.gunPivot.add(mag);

    // Wood Buttstock
    const stock = new THREE.Mesh(
      new THREE.BoxGeometry(0.046, 0.11, 0.32),
      woodMat
    );
    stock.position.set(0, -0.04, 0.26);
    this.gunPivot.add(stock);

    // Pistol grip
    const grip = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.12, 0.05),
      woodMat
    );
    grip.rotation.x = -0.3;
    grip.position.set(0, -0.09, 0.09);
    this.gunPivot.add(grip);

    // Bolt carrier charging handle
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.05, 8),
      metalMat
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0.04, 0.02, -0.04);
    this.slideGroup.add(bolt);
    this.gunPivot.add(this.slideGroup);

    this.muzzlePoint.set(0, 0.02, -0.7);
  }

  private buildM4A1() {
    const metalMat = new THREE.MeshStandardMaterial({
      color: 0x1e232a,
      roughness: 0.4,
      metalness: 0.85,
    });
    const suppressorMat = new THREE.MeshStandardMaterial({
      color: 0x14171c,
      roughness: 0.6,
      metalness: 0.7,
    });

    // Upper & Lower Receiver
    const receiver = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.09, 0.26),
      metalMat
    );
    this.gunPivot.add(receiver);

    // Quad Rail Handguard
    const handguard = new THREE.Mesh(
      new THREE.BoxGeometry(0.048, 0.065, 0.26),
      metalMat
    );
    handguard.position.set(0, 0.015, -0.24);
    this.gunPivot.add(handguard);

    // Cylindrical QD Suppressor
    const suppressor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.025, 0.32, 16),
      suppressorMat
    );
    suppressor.rotation.x = Math.PI / 2;
    suppressor.position.set(0, 0.02, -0.52);
    this.gunPivot.add(suppressor);

    // Telescopic Carbine Stock
    const stock = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.1, 0.26),
      metalMat
    );
    stock.position.set(0, -0.02, 0.24);
    this.gunPivot.add(stock);

    // Straight 20-round STANAG Mag
    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.17, 0.08),
      metalMat
    );
    mag.position.set(0, -0.1, -0.04);
    this.gunPivot.add(mag);

    this.muzzlePoint.set(0, 0.02, -0.69);
  }

  private buildNovaShotgun() {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x22262c,
      roughness: 0.6,
      metalness: 0.4,
    });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.3), mat);
    this.gunPivot.add(receiver);

    // Stock
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.11, 0.32), mat);
    stock.position.set(0, -0.04, 0.28);
    this.gunPivot.add(stock);

    // Heavy shotgun barrel & magazine tube
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.016, 0.48, 12),
      mat
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.02, -0.38);
    this.gunPivot.add(barrel);

    const magTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.42, 12),
      mat
    );
    magTube.rotation.x = Math.PI / 2;
    magTube.position.set(0, -0.01, -0.35);
    this.gunPivot.add(magTube);

    // Pump forend slider
    const pumpForend = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.16, 12),
      mat
    );
    pumpForend.rotation.x = Math.PI / 2;
    pumpForend.position.set(0, -0.01, -0.3);
    this.slideGroup.add(pumpForend);
    this.gunPivot.add(this.slideGroup);

    this.muzzlePoint.set(0, 0.02, -0.64);
  }

  private buildSMG(isMp9: boolean) {
    const mat = new THREE.MeshStandardMaterial({
      color: isMp9 ? 0x2e353f : 0x1f2228,
      roughness: 0.5,
      metalness: 0.6,
    });

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.09, isMp9 ? 0.32 : 0.26),
      mat
    );
    this.gunPivot.add(body);

    // Mag in grip
    const mag = new THREE.Mesh(
      new THREE.BoxGeometry(0.038, 0.18, 0.05),
      mat
    );
    mag.position.set(0, -0.11, 0.02);
    this.gunPivot.add(mag);

    // Barrel
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 0.16, 10),
      mat
    );
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.015, -0.22);
    this.gunPivot.add(barrel);

    this.muzzlePoint.set(0, 0.015, -0.32);
  }

  private buildGrenade(type: 'hegrenade' | 'smoke' | 'flashbang') {
    const colors = {
      hegrenade: 0x36482e, // OD green
      smoke: 0x94a3b8, // Light gray
      flashbang: 0x3b82f6, // Blue rim
    };

    const grenadeMat = new THREE.MeshStandardMaterial({
      color: colors[type],
      roughness: 0.4,
      metalness: 0.6,
    });

    const bodyGeo =
      type === 'hegrenade'
        ? new THREE.SphereGeometry(0.05, 14, 12)
        : new THREE.CylinderGeometry(0.038, 0.038, 0.12, 14);

    const body = new THREE.Mesh(bodyGeo, grenadeMat);
    this.gunPivot.add(body);

    // Spoon lever & pin
    const spoonMat = new THREE.MeshStandardMaterial({
      color: 0x71717a,
      metalness: 0.9,
    });
    const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.09, 0.015), spoonMat);
    spoon.position.set(0.04, 0.01, 0);
    this.gunPivot.add(spoon);

    this.muzzlePoint.set(0, 0, -0.1);
  }

  private buildPistol(isDeagle: boolean, isSuppressed: boolean) {
    const slideMat = new THREE.MeshStandardMaterial({
      color: isDeagle ? 0xc8cdd6 : 0x22252a,
      roughness: isDeagle ? 0.25 : 0.65,
      metalness: isDeagle ? 0.9 : 0.4,
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x181a1e,
      roughness: 0.75,
      metalness: 0.2,
    });

    const frameW = isDeagle ? 0.046 : 0.038;
    const frameL = isDeagle ? 0.22 : 0.18;
    const frameMesh = new THREE.Mesh(
      new THREE.BoxGeometry(frameW, 0.05, frameL),
      frameMat
    );
    this.gunPivot.add(frameMesh);

    // Grip
    const gripMesh = new THREE.Mesh(
      new THREE.BoxGeometry(frameW - 0.004, 0.11, 0.06),
      frameMat
    );
    gripMesh.rotation.x = -0.25;
    gripMesh.position.set(0, -0.06, 0.04);
    this.gunPivot.add(gripMesh);

    // Slide
    const slideMesh = new THREE.Mesh(
      new THREE.BoxGeometry(frameW + 0.004, 0.045, frameL + 0.02),
      slideMat
    );
    slideMesh.position.set(0, 0.035, 0);
    this.slideGroup.add(slideMesh);

    // Sights
    const frontSight = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.014, 0.012),
      slideMat
    );
    frontSight.position.set(0, 0.062, -(frameL / 2));
    this.slideGroup.add(frontSight);

    this.gunPivot.add(this.slideGroup);

    // Suppressor if USP-S
    if (isSuppressed) {
      const suppressor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 0.18, 14),
        slideMat
      );
      suppressor.rotation.x = Math.PI / 2;
      suppressor.position.set(0, 0.035, -(frameL / 2) - 0.09);
      this.gunPivot.add(suppressor);
      this.muzzlePoint.set(0, 0.035, -(frameL / 2) - 0.18);
    } else {
      this.muzzlePoint.set(0, 0.035, -(frameL / 2) - 0.02);
    }
  }

  private buildLaserSight() {
    const points = [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, -50),
    ];
    const geo = new THREE.BufferGeometry().setFromPoints(points);
    const mat = new THREE.LineBasicMaterial({
      color: 0x22c55e, // CS2 vibrant green laser
      transparent: true,
      opacity: 0.65,
    });
    this.laserLine = new THREE.Line(geo, mat);
    this.laserLine.visible = true;
    this.gunPivot.add(this.laserLine);
  }

  private createMuzzleFlash(): THREE.Group {
    const flashGroup = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      transparent: true,
      opacity: 0.9,
    });

    for (let i = 0; i < 4; i++) {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), mat);
      plane.rotation.z = (i * Math.PI) / 4;
      flashGroup.add(plane);
    }

    return flashGroup;
  }

  public fire(): boolean {
    if (this.isReloading) return false;
    if (this.currentWeapon.category === 'knife') {
      // Knife slash recoil
      this.recoilZ = -0.06;
      this.recoilRotX = 0.2;
      this.recoilRotY = 0.3;
      return true;
    }

    if (this.currentAmmo <= 0) return false;

    this.currentAmmo--;
    this.lastShotTime = performance.now();

    // Kick recoil
    this.recoilZ = this.currentWeapon.recoilPower * 0.45;
    this.recoilRotX = this.currentWeapon.recoilPower * 0.8;
    this.recoilRotY = (Math.random() - 0.5) * this.currentWeapon.recoilPower * 0.4;
    this.slideOffsetZ = this.currentWeapon.slideTravel;

    // Trigger flash
    this.flashTimer = 0.04;
    this.muzzleFlashMesh.visible = true;
    this.muzzleLight.intensity = 3.5;

    return true;
  }

  public reload() {
    if (this.isReloading) return;
    if (this.currentAmmo >= this.currentWeapon.magazineSize) return;
    if (this.reserveAmmo <= 0) return;

    this.isReloading = true;
    this.reloadTimer = 1.6;
  }

  public inspect() {
    this.inspectTimer = 2.0;
  }

  public update(delta: number, isMoving: boolean) {
    // 1. Aim interpolation
    const targetAim = this.isAiming ? 1.0 : 0.0;
    this.currentAimProgress = THREE.MathUtils.damp(
      this.currentAimProgress,
      targetAim,
      14,
      delta
    );

    const targetPos = new THREE.Vector3().lerpVectors(
      this.currentHipPos,
      this.currentAdsPos,
      this.currentAimProgress
    );

    // 2. Weapon breathing & movement bobbing
    const time = performance.now() * 0.003;
    let bobX = Math.cos(time * 0.6) * 0.003;
    let bobY = Math.sin(time * 1.2) * 0.003;
    if (isMoving && !this.isAiming) {
      bobX += Math.cos(time * 2.5) * 0.012;
      bobY += Math.abs(Math.sin(time * 2.5)) * 0.014;
    }

    // 3. Inspect weapon twist
    let inspectRotZ = 0;
    let inspectRotY = 0;
    if (this.inspectTimer > 0) {
      this.inspectTimer -= delta;
      const progress = 1.0 - this.inspectTimer / 2.0;
      inspectRotZ = Math.sin(progress * Math.PI) * 0.45;
      inspectRotY = Math.sin(progress * Math.PI) * 0.3;
    }

    // 4. Reload animation dip & tilt
    let reloadRotX = 0;
    let reloadPosY = 0;
    if (this.isReloading) {
      this.reloadTimer -= delta;
      reloadRotX = -0.4 * Math.sin((1 - this.reloadTimer / 1.6) * Math.PI);
      reloadPosY = -0.12 * Math.sin((1 - this.reloadTimer / 1.6) * Math.PI);

      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        const needed = this.currentWeapon.magazineSize - this.currentAmmo;
        const take = Math.min(needed, this.reserveAmmo);
        this.currentAmmo += take;
        this.reserveAmmo -= take;
      }
    }

    // 5. Recover recoil
    this.recoilZ = THREE.MathUtils.damp(this.recoilZ, 0, 16, delta);
    this.recoilRotX = THREE.MathUtils.damp(this.recoilRotX, 0, 18, delta);
    this.recoilRotY = THREE.MathUtils.damp(this.recoilRotY, 0, 18, delta);
    this.slideOffsetZ = THREE.MathUtils.damp(this.slideOffsetZ, 0, 22, delta);

    // Apply transforms
    this.gunPivot.position.set(
      targetPos.x + bobX,
      targetPos.y + bobY + reloadPosY,
      targetPos.z + this.recoilZ
    );

    this.gunPivot.rotation.set(
      this.recoilRotX + reloadRotX,
      this.recoilRotY + inspectRotY,
      inspectRotZ
    );

    this.slideGroup.position.z = this.slideOffsetZ;

    // Update laser line origin to muzzle
    if (this.laserLine) {
      this.laserLine.position.copy(this.muzzlePoint);
    }

    // Update muzzle flash & light
    if (this.flashTimer > 0) {
      this.flashTimer -= delta;
      this.muzzleFlashMesh.position.copy(this.muzzlePoint);
      this.muzzleFlashMesh.position.z -= 0.05;
      this.muzzleLight.position.copy(this.muzzlePoint);
      if (this.flashTimer <= 0) {
        this.muzzleFlashMesh.visible = false;
        this.muzzleLight.intensity = 0;
      }
    }
  }

  public setLaserVisible(visible: boolean) {
    if (this.laserLine) {
      this.laserLine.visible = visible;
    }
  }

  public dispose() {
    this.muzzleLight.dispose();
  }
}
