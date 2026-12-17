export type WeaponType =
  | 'knife'
  | 'glock'
  | 'usps'
  | 'deagle'
  | 'mp9'
  | 'mac10'
  | 'nova'
  | 'ak47'
  | 'm4a1'
  | 'awp'
  | 'hegrenade'
  | 'smoke'
  | 'flashbang';

export type WeaponCategory = 'knife' | 'pistol' | 'mid_tier' | 'rifle' | 'grenade' | 'gear';

export interface WeaponConfig {
  id: WeaponType;
  name: string;
  nameUz: string;
  category: WeaponCategory;
  price: number;
  killReward: number;
  damage: number;
  headshotMultiplier: number;
  armorPenetration: number; // 0.0 - 1.0
  impulseForce: number;
  fireRate: number; // shots per sec
  magazineSize: number;
  reserveAmmo: number;
  recoilPower: number;
  spread: number;
  soundType: 'knife' | 'pistol' | 'heavy_pistol' | 'suppressed' | 'smg' | 'shotgun' | 'rifle' | 'suppressed_rifle' | 'sniper' | 'grenade';
  color: string;
  slideTravel: number;
  barrelLength: number;
  caliber: string;
  isScoped?: boolean;
  pellets?: number; // shotgun pellet count
}

export type HitZone =
  | 'head'
  | 'neck'
  | 'chest'
  | 'spine'
  | 'pelvis'
  | 'left_arm'
  | 'right_arm'
  | 'left_leg'
  | 'right_leg';

export interface HitRecord {
  id: string;
  zone: HitZone;
  damage: number;
  isFatal: boolean;
  timestamp: number;
  force: number;
  brokeBone?: boolean;
  isHeadshot?: boolean;
  weapon: WeaponType;
}

export interface KillfeedEntry {
  id: string;
  killer: string;
  killerTeam: 'CT' | 'T';
  victim: string;
  victimTeam: 'CT' | 'T';
  weapon: WeaponType;
  isHeadshot: boolean;
  isWallbang?: boolean;
  timestamp: number;
}

export type GameMode = 'cs2_competitive' | 'cs2_deathmatch' | 'standard' | 'creative';

export type PropType = 'barrel' | 'crate' | 'bounce_pad' | 'target' | 'c4';

export type BotBehavior = 'attack' | 'idle' | 'flee' | 'defuse' | 'plant';

export type CS2Team = 'CT' | 'T';

export type RoundPhase = 'warmup' | 'buy_time' | 'live' | 'bomb_planted' | 'round_end';

export interface RoundState {
  roundNumber: number;
  scoreCT: number;
  scoreT: number;
  phase: RoundPhase;
  phaseTimer: number; // countdown in seconds
  bombPlanted: boolean;
  bombSite: 'A' | 'B' | null;
  bombTimeLeft: number; // 40s
  winner: CS2Team | null;
  winReason: string;
  winReasonUz: string;
}

export interface GameSettings {
  language: 'uz' | 'en';
  gameMode: GameMode;
  timeScale: number; // 1.0, 0.25, 0.05
  bulletTimeOnKill: boolean;
  gravity: number; // -9.8
  impactMultiplier: number; // 1.0 - 3.0
  soundEnabled: boolean;
  laserPointer: boolean;
  autoReload: boolean;
  hitboxWireframe: boolean;
  ragdollStiffness: number;
  autoSpawn: boolean;
  autoSpawnInterval: number; // in seconds
  botAttackDamage: number;
  touchControls: boolean;
  botDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
  crosshairColor: string;
  crosshairSize: number;
  crosshairGap: number;
  crosshairDot: boolean;
  // Creative Mode options
  isFlying: boolean;
  flySpeed: number;
  godMode: boolean;
  infiniteAmmo: boolean;
  botBehavior: BotBehavior;
}

export type SpawnScenario = 'single' | 'triple' | 'ledge' | 'patrol' | 'horde';
