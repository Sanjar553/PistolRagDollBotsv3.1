import React, { useState } from 'react';
import {
  GameSettings,
  HitRecord,
  KillfeedEntry,
  RoundState,
  WeaponType,
} from '../types';
import { WEAPON_CONFIGS } from '../scene/proceduralGun';
import {
  Shield,
  Crosshair,
  Volume2,
  VolumeX,
  ShoppingBag,
  Sparkles,
  Settings as SettingsIcon,
  Skull,
  Bomb,
  Flame,
  Check,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface CS2HUDProps {
  currentWeapon: WeaponType;
  currentAmmo: number;
  reserveAmmo: number;
  isReloading: boolean;
  onReload: () => void;
  playerHealth: number;
  maxPlayerHealth: number;
  playerArmor: number;
  hasHelmet: boolean;
  hasDefuseKit: boolean;
  playerMoney: number;
  roundState: RoundState;
  killfeed: KillfeedEntry[];
  hitRecord: HitRecord | null;
  hurtFlash: boolean;
  isAiming: boolean;
  onToggleAim: () => void;
  onOpenBuyMenu: () => void;
  settings: GameSettings;
  onUpdateSettings: (s: Partial<GameSettings>) => void;
  playerPos: { x: number; z: number };
  playerYaw: number;
  aliveBots: { id: string; x: number; z: number; isAlive: boolean; team: 'CT' | 'T' }[];
  isDefusing: boolean;
  defuseProgress: number;
  canPlantBomb: boolean;
  isPlanting: boolean;
  plantProgress: number;
  onResetScene: () => void;
}

export const CS2HUD: React.FC<CS2HUDProps> = ({
  currentWeapon,
  currentAmmo,
  reserveAmmo,
  isReloading,
  onReload,
  playerHealth,
  maxPlayerHealth,
  playerArmor,
  hasHelmet,
  hasDefuseKit,
  playerMoney,
  roundState,
  killfeed,
  hitRecord,
  hurtFlash,
  isAiming,
  onToggleAim,
  onOpenBuyMenu,
  settings,
  onUpdateSettings,
  playerPos,
  playerYaw,
  aliveBots,
  isDefusing,
  defuseProgress,
  canPlantBomb,
  isPlanting,
  plantProgress,
  onResetScene,
}) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isUz = settings.language === 'uz';
  const weaponConfig = WEAPON_CONFIGS[currentWeapon] || WEAPON_CONFIGS['ak47'];
  const isDead = playerHealth <= 0;
  const isAwpScoped = isAiming && currentWeapon === 'awp';

  // Format round time as M:SS
  const minutes = Math.floor(roundState.phaseTimer / 60);
  const seconds = Math.floor(roundState.phaseTimer % 60);
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const ctAliveCount = 1; // player is CT
  const tAliveCount = aliveBots.filter((b) => b.isAlive && b.team === 'T').length;

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden font-sans text-neutral-100 z-10">
      {/* Hurt flash overlay */}
      {hurtFlash && (
        <div className="absolute inset-0 pointer-events-none bg-red-600/30 shadow-[inset_0_0_120px_rgba(239,68,68,0.9)] z-20 transition-opacity duration-150 animate-pulse" />
      )}

      {/* AWP Fullscreen Optical Sniper Scope */}
      {isAwpScoped && (
        <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
          {/* Black outer scope vignette mask */}
          <div className="absolute inset-0 bg-black/90 pointer-events-none [mask-image:radial-gradient(circle_at_center,transparent_42%,black_52%)]" />

          {/* Thin CS2 reticle crosshair */}
          <div className="relative w-full h-full flex items-center justify-center">
            {/* Horizontal line */}
            <div className="absolute w-full h-[1px] bg-black/90 shadow-[0_0_1px_rgba(0,0,0,1)]" />
            {/* Vertical line */}
            <div className="absolute h-full w-[1px] bg-black/90 shadow-[0_0_1px_rgba(0,0,0,1)]" />

            {/* Scope outer ring */}
            <div className="w-[580px] h-[580px] max-w-[85vw] max-h-[85vw] rounded-full border border-neutral-700/60 shadow-[0_0_20px_rgba(0,0,0,0.8)]" />

            {/* Center aim dot */}
            <div className="absolute w-1.5 h-1.5 rounded-full bg-red-600/90 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
          </div>
        </div>
      )}

      {/* TOP BAR: CS2 Team Scores & Round Timer */}
      <div className="absolute top-2 inset-x-0 flex items-center justify-center z-30 pointer-events-auto">
        <div className="flex items-center bg-neutral-950/90 border border-neutral-800 rounded-xl shadow-2xl px-3 sm:px-6 py-1.5 backdrop-blur-md gap-4 sm:gap-6">
          {/* CT Side */}
          <div className="flex items-center gap-3">
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`w-2.5 sm:w-3.5 h-4 sm:h-5 rounded-xs transition-colors ${
                    i < ctAliveCount ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-neutral-800'
                  }`}
                />
              ))}
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-black text-blue-400 tracking-wider uppercase">
                CT
              </span>
              <span className="text-xl sm:text-2xl font-black font-mono text-neutral-100">
                {roundState.scoreCT}
              </span>
            </div>
          </div>

          {/* Round Timer / C4 Status */}
          <div className="flex flex-col items-center min-w-[70px] sm:min-w-[85px] px-2 py-0.5 rounded-lg bg-neutral-900 border border-neutral-800">
            {roundState.bombPlanted ? (
              <div className="flex items-center gap-1 text-red-500 font-mono font-black text-sm sm:text-base animate-pulse">
                <Bomb className="w-4 h-4 text-red-500" />
                <span>{Math.max(0, Math.ceil(roundState.bombTimeLeft))}s</span>
              </div>
            ) : (
              <span className="text-sm sm:text-base font-black font-mono tracking-wider text-neutral-200">
                {timeFormatted}
              </span>
            )}
            <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">
              RND {roundState.roundNumber}
            </span>
          </div>

          {/* T Side */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-black text-amber-500 tracking-wider uppercase">
                T
              </span>
              <span className="text-xl sm:text-2xl font-black font-mono text-neutral-100">
                {roundState.scoreT}
              </span>
            </div>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`w-2.5 sm:w-3.5 h-4 sm:h-5 rounded-xs transition-colors ${
                    i < tAliveCount ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-neutral-800'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* TOP LEFT: CS2 Radar / Minimap */}
      <div className="absolute top-3 left-3 z-30 pointer-events-auto">
        <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full border-2 border-neutral-700/80 bg-neutral-950/85 backdrop-blur-md overflow-hidden shadow-2xl flex items-center justify-center">
          {/* Compass grid lines */}
          <div className="absolute inset-0 border border-neutral-800/40 rounded-full" />
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-neutral-800/60" />
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-neutral-800/60" />
          <div className="absolute w-2/3 h-2/3 border border-neutral-800/40 rounded-full" />

          {/* Bomb Sites A & B labels on radar */}
          {/* Scale: map is ~80x80m */}
          <div
            className="absolute text-[10px] font-black text-red-500 font-mono"
            style={{
              left: `${50 + (16 / 45) * 45}%`,
              top: `${50 + (-21 / 45) * 45}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            A
          </div>
          <div
            className="absolute text-[10px] font-black text-blue-400 font-mono"
            style={{
              left: `${50 + (-19 / 45) * 45}%`,
              top: `${50 + (-22 / 45) * 45}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            B
          </div>

          {/* Enemy T Bot blips */}
          {aliveBots
            .filter((b) => b.isAlive)
            .map((bot) => {
              const relX = (bot.x / 45) * 42;
              const relZ = (bot.z / 45) * 42;
              return (
                <div
                  key={bot.id}
                  className="absolute w-2.5 h-2.5 rounded-full bg-red-500 border border-white/60 shadow-[0_0_6px_rgba(239,68,68,1)] transition-all duration-300"
                  style={{
                    left: `${Math.max(10, Math.min(90, 50 + relX))}%`,
                    top: `${Math.max(10, Math.min(90, 50 + relZ))}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              );
            })}

          {/* Player pointer (Center triangle rotated by player yaw) */}
          <div
            className="absolute w-3 h-3 border-l-2 border-r-2 border-b-4 border-l-transparent border-r-transparent border-b-cyan-400 filter drop-shadow-[0_0_4px_cyan]"
            style={{
              transform: `rotate(${-playerYaw * (180 / Math.PI)}deg)`,
            }}
          />
        </div>

        {/* Quick action buttons beneath radar */}
        <div className="flex items-center gap-1.5 mt-2">
          <button
            onClick={onOpenBuyMenu}
            className="px-2.5 py-1 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-black text-xs shadow-md transition-all flex items-center gap-1 cursor-pointer pointer-events-auto"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>[B] {isUz ? 'XARID' : 'BUY'}</span>
          </button>

          <button
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            className="p-1 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 transition-all cursor-pointer pointer-events-auto"
            title="Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>

          <button
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className="p-1 rounded-lg bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 transition-all cursor-pointer pointer-events-auto"
          >
            {settings.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <VolumeX className="w-4 h-4 text-red-400" />
            )}
          </button>
        </div>
      </div>

      {/* TOP RIGHT: CS2 Killfeed */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-30 pointer-events-none max-w-[280px]">
        {killfeed.slice(-4).map((entry) => (
          <div
            key={entry.id}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-neutral-950/80 border border-neutral-800/80 text-[11px] font-bold shadow-lg animate-fadeIn backdrop-blur-sm"
          >
            <span
              className={
                entry.killerTeam === 'CT' ? 'text-blue-400' : 'text-amber-400'
              }
            >
              {entry.killer}
            </span>
            <span className="px-1.5 py-0.5 rounded bg-neutral-800/80 font-mono text-[9px] text-neutral-300 uppercase">
              {entry.weapon}
            </span>
            {entry.isHeadshot && (
              <span className="text-red-500 text-[11px] font-black" title="Headshot">
                ⌖
              </span>
            )}
            <span
              className={
                entry.victimTeam === 'CT' ? 'text-blue-400' : 'text-amber-400'
              }
            >
              {entry.victim}
            </span>
          </div>
        ))}
      </div>

      {/* CENTER: Hit Impact Notification */}
      {hitRecord && (
        <div className="absolute top-24 inset-x-0 flex justify-center pointer-events-none z-20">
          <div
            className={`px-4 py-1.5 rounded-full border text-xs sm:text-sm font-black shadow-2xl tracking-wide flex items-center gap-2 ${
              hitRecord.isHeadshot
                ? 'bg-red-600/90 border-red-400 text-white animate-bounce'
                : hitRecord.brokeBone
                ? 'bg-amber-600/90 border-amber-400 text-white'
                : 'bg-neutral-900/90 border-neutral-700 text-neutral-200'
            }`}
          >
            {hitRecord.isHeadshot ? (
              <>
                <Skull className="w-4 h-4" />
                <span>{isUz ? 'BOSHGA ANIQ ZARBA! (HEADSHOT)' : 'HEADSHOT!'}</span>
              </>
            ) : hitRecord.brokeBone ? (
              <span>{isUz ? 'OYOQ SINDI! (BONE FRACTURE)' : 'BONE FRACTURED!'}</span>
            ) : (
              <span>
                {isUz ? 'ZARBA:' : 'HIT:'} -{Math.round(hitRecord.damage)} HP
              </span>
            )}
          </div>
        </div>
      )}

      {/* CENTER: Standard Crosshair (when not scoped) */}
      {!isAwpScoped && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
          <div className="relative">
            {/* Top crosshair line */}
            <div
              className="absolute -translate-x-1/2"
              style={{
                bottom: `${settings.crosshairGap}px`,
                width: '2px',
                height: `${settings.crosshairSize}px`,
                backgroundColor: settings.crosshairColor,
              }}
            />
            {/* Bottom line */}
            <div
              className="absolute -translate-x-1/2"
              style={{
                top: `${settings.crosshairGap}px`,
                width: '2px',
                height: `${settings.crosshairSize}px`,
                backgroundColor: settings.crosshairColor,
              }}
            />
            {/* Left line */}
            <div
              className="absolute -translate-y-1/2"
              style={{
                right: `${settings.crosshairGap}px`,
                height: '2px',
                width: `${settings.crosshairSize}px`,
                backgroundColor: settings.crosshairColor,
              }}
            />
            {/* Right line */}
            <div
              className="absolute -translate-y-1/2"
              style={{
                left: `${settings.crosshairGap}px`,
                height: '2px',
                width: `${settings.crosshairSize}px`,
                backgroundColor: settings.crosshairColor,
              }}
            />
            {/* Center dot */}
            {settings.crosshairDot && (
              <div
                className="w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2"
                style={{ backgroundColor: settings.crosshairColor }}
              />
            )}
          </div>
        </div>
      )}

      {/* Defuse or Plant Progress Bar */}
      {(isDefusing || isPlanting) && (
        <div className="absolute bottom-32 inset-x-0 flex flex-col items-center justify-center pointer-events-none z-30">
          <div className="w-64 bg-neutral-900/90 border border-neutral-700 rounded-xl p-3 shadow-2xl backdrop-blur-md">
            <div className="flex items-center justify-between text-xs font-bold mb-2">
              <span className="text-orange-400">
                {isDefusing
                  ? isUz
                    ? 'BOMBA ZARARSIZLANTIRILMOQDA...'
                    : 'DEFUSING BOMB...'
                  : isUz
                  ? 'BOMBA O\'RNATILMOQDA...'
                  : 'PLANTING BOMB...'}
              </span>
              <span className="font-mono text-neutral-300">
                {Math.round((isDefusing ? defuseProgress : plantProgress) * 100)}%
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-neutral-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${
                  isDefusing ? 'bg-cyan-500' : 'bg-red-500'
                }`}
                style={{
                  width: `${(isDefusing ? defuseProgress : plantProgress) * 100}%`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Round End Result Banner */}
      {roundState.phase === 'round_end' && (
        <div className="absolute inset-x-0 top-1/3 flex flex-col items-center justify-center z-40 pointer-events-none animate-fadeIn">
          <div
            className={`px-8 py-4 rounded-2xl border shadow-2xl backdrop-blur-lg flex flex-col items-center gap-1.5 ${
              roundState.winner === 'CT'
                ? 'bg-blue-950/90 border-blue-500/80 shadow-blue-500/30'
                : 'bg-amber-950/90 border-amber-500/80 shadow-amber-500/30'
            }`}
          >
            <h1 className="text-2xl sm:text-4xl font-black tracking-widest uppercase">
              {roundState.winner === 'CT'
                ? isUz
                  ? 'KONTR-TERRORISTLAR G\'ALABA QOZONDI!'
                  : 'COUNTER-TERRORISTS WIN'
                : isUz
                ? 'TERRORISTLAR G\'ALABA QOZONDI!'
                : 'TERRORISTS WIN'}
            </h1>
            <p className="text-xs sm:text-sm font-bold text-neutral-300">
              {isUz ? roundState.winReasonUz : roundState.winReason}
            </p>
          </div>
        </div>
      )}

      {/* BOTTOM LEFT: CS2 Health & Armor */}
      <div className="absolute bottom-3 left-3 sm:bottom-5 sm:left-6 flex items-center gap-3 sm:gap-4 z-30 pointer-events-auto">
        {/* Health */}
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-950/90 border border-neutral-800 shadow-xl backdrop-blur-md">
          <span className="text-red-500 font-black text-xl leading-none">+</span>
          <div className="flex flex-col">
            <span
              className={`text-2xl sm:text-3xl font-black font-mono leading-none ${
                playerHealth <= 25 ? 'text-red-500 animate-pulse' : 'text-neutral-100'
              }`}
            >
              {Math.max(0, Math.ceil(playerHealth))}
            </span>
          </div>
        </div>

        {/* Armor */}
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-950/90 border border-neutral-800 shadow-xl backdrop-blur-md">
          <Shield className="w-5 h-5 text-blue-400" />
          <div className="flex flex-col">
            <span className="text-2xl sm:text-3xl font-black font-mono leading-none text-neutral-100">
              {playerArmor}
            </span>
          </div>
          {hasHelmet && (
            <span
              className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/40 ml-1"
              title="Helmet Protection"
            >
              HELMET
            </span>
          )}
        </div>
      </div>

      {/* BOTTOM RIGHT: CS2 Cash & Ammo */}
      <div className="absolute bottom-3 right-3 sm:bottom-5 sm:right-6 flex items-center gap-3 sm:gap-4 z-30 pointer-events-auto">
        {/* Cash Balance */}
        <div className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-neutral-950/90 border border-neutral-800 shadow-xl backdrop-blur-md">
          <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
            ${playerMoney.toLocaleString()}
          </span>
        </div>

        {/* Ammo */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-950/90 border border-neutral-800 shadow-xl backdrop-blur-md">
          <div className="flex flex-col items-end">
            <div className="flex items-baseline gap-1.5">
              <span
                className={`text-2xl sm:text-3xl font-black font-mono leading-none ${
                  currentAmmo <= 3 && weaponConfig.magazineSize > 1
                    ? 'text-red-500 animate-pulse'
                    : 'text-neutral-100'
                }`}
              >
                {currentAmmo}
              </span>
              {weaponConfig.category !== 'knife' && (
                <span className="text-xs sm:text-sm font-bold font-mono text-neutral-400">
                  / {reserveAmmo}
                </span>
              )}
            </div>
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
              {isUz ? weaponConfig.nameUz : weaponConfig.name}
            </span>
          </div>
        </div>
      </div>

      {/* SETTINGS DRAWER MODAL */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 pointer-events-auto">
          <div className="w-full max-w-md bg-neutral-950 border border-neutral-800 rounded-2xl p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="font-bold text-base text-neutral-100 flex items-center gap-2">
                <SettingsIcon className="w-4 h-4 text-orange-400" />
                <span>{isUz ? 'SOZLAMALAR' : 'SETTINGS'}</span>
              </h3>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="text-xs font-bold text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Language Switch */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-300">
                {isUz ? 'Til (Language)' : 'Language'}
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => onUpdateSettings({ language: 'uz' })}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border cursor-pointer ${
                    isUz
                      ? 'bg-orange-500/20 border-orange-500 text-orange-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                >
                  UZ
                </button>
                <button
                  onClick={() => onUpdateSettings({ language: 'en' })}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border cursor-pointer ${
                    !isUz
                      ? 'bg-orange-500/20 border-orange-500 text-orange-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            {/* Bot Difficulty */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-300">
                {isUz ? 'Bot Qiyinligi' : 'Bot Difficulty'}
              </span>
              <select
                value={settings.botDifficulty}
                onChange={(e) =>
                  onUpdateSettings({
                    botDifficulty: e.target.value as any,
                  })
                }
                className="bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 rounded-lg px-2 py-1 outline-none"
              >
                <option value="easy">{isUz ? 'Oson' : 'Easy'}</option>
                <option value="medium">{isUz ? 'O\'rta' : 'Medium'}</option>
                <option value="hard">{isUz ? 'Qiyin' : 'Hard'}</option>
                <option value="expert">{isUz ? 'Ekspert' : 'Expert'}</option>
              </select>
            </div>

            {/* Touch Controls Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-300">
                {isUz ? 'Mobil / Touch Boshqaruv' : 'Touch Controls'}
              </span>
              <button
                onClick={() =>
                  onUpdateSettings({ touchControls: !settings.touchControls })
                }
                className={`px-3 py-1 text-xs font-bold rounded-lg border cursor-pointer ${
                  settings.touchControls
                    ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                }`}
              >
                {settings.touchControls ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Crosshair Color */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-300">
                {isUz ? 'Pritsel Rangi' : 'Crosshair Color'}
              </span>
              <div className="flex gap-1.5">
                {['#22c55e', '#06b6d4', '#eab308', '#ef4444', '#ffffff'].map((color) => (
                  <button
                    key={color}
                    onClick={() => onUpdateSettings({ crosshairColor: color })}
                    className="w-5 h-5 rounded-full border border-neutral-600"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-neutral-800 flex items-center justify-between">
              <button
                onClick={onResetScene}
                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-neutral-300"
              >
                {isUz ? 'Raundni Yangilash' : 'Reset Round'}
              </button>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-xs font-bold text-white"
              >
                {isUz ? 'Saqlash' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
