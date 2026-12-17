import React, { useState } from 'react';
import {
  Sparkles,
  Plane,
  Shield,
  Infinity as InfinityIcon,
  Flame,
  Box,
  Zap,
  Target,
  User,
  Users,
  Compass,
  Trash2,
  RotateCcw,
  Clock,
  ChevronUp,
  ChevronDown,
  X,
  Play,
  Pause,
} from 'lucide-react';
import { GameSettings, PropType, BotBehavior } from '../types';

interface CreativeToolbarProps {
  settings: GameSettings;
  onUpdateSettings: (s: Partial<GameSettings>) => void;
  onSpawnProp: (type: PropType) => void;
  onSpawnBot: (type: 'attack' | 'idle' | 'giant' | 'mini' | 'horde') => void;
  onClearAll: () => void;
  onResetArena: () => void;
  onSuperBlast: () => void;
  onToggleFlight: () => void;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const CreativeToolbar: React.FC<CreativeToolbarProps> = ({
  settings,
  onUpdateSettings,
  onSpawnProp,
  onSpawnBot,
  onClearAll,
  onResetArena,
  onSuperBlast,
  onToggleFlight,
  isOpen,
  onToggleOpen,
}) => {
  const [activeTab, setActiveTab] = useState<'spawn' | 'physics' | 'cheats'>('spawn');
  const isUz = settings.language === 'uz';

  return (
    <div
      className="fixed bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 z-40 max-w-4xl w-[96vw] sm:w-[92vw] pointer-events-auto select-none"
      onMouseDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
    >
      {/* Floating Toggle Header */}
      <div className="flex items-center justify-between bg-neutral-900/95 border border-amber-500/60 rounded-t-xl px-3 sm:px-4 py-2 shadow-2xl backdrop-blur-md">
        <button
          onClick={onToggleOpen}
          className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-300 hover:text-amber-200 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400 animate-spin-slow" />
          <span>{isUz ? '✨ KREATIV REJIM PANEL' : '✨ CREATIVE TOOLBOX'}</span>
          <span className="text-[10px] sm:text-xs font-mono font-normal text-amber-400/80 bg-amber-500/15 border border-amber-500/40 px-1.5 py-0.5 rounded">
            {isUz ? 'Hotkeys: F (Uchish) | C (Panel) | G (O\'lmas)' : 'Hotkeys: F (Fly) | C (Tools)'}
          </span>
        </button>

        <div className="flex items-center gap-2">
          {/* Quick Flight Toggle Button */}
          <button
            onClick={onToggleFlight}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
              settings.isFlying
                ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-500/20'
                : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:text-white'
            }`}
            title={isUz ? "Uchish rejimi (Space: tepaga, Shift: pastga)" : "Flight Mode"}
          >
            <Plane className="w-3.5 h-3.5" />
            <span>{isUz ? (settings.isFlying ? "UCHILMOQDA" : "UCHISH") : (settings.isFlying ? "FLYING" : "FLY")}</span>
          </button>

          {/* Quick God Mode Toggle */}
          <button
            onClick={() => onUpdateSettings({ godMode: !settings.godMode })}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
              settings.godMode
                ? 'bg-amber-500/30 border-amber-400 text-amber-200 shadow-lg shadow-amber-500/20'
                : 'bg-neutral-800 border-neutral-700 text-neutral-400 hover:text-white'
            }`}
            title={isUz ? "O'lmaslik rejimi (Cheksiz Jon)" : "Invincibility (God Mode)"}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>{isUz ? "O'LMAS" : "GOD"}</span>
          </button>

          {/* Collapse/Expand Toggle */}
          <button
            onClick={onToggleOpen}
            className="p-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 cursor-pointer"
          >
            {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Expanded Tools Body */}
      {isOpen && (
        <div className="bg-neutral-950/95 border-x border-b border-amber-500/40 rounded-b-xl p-3 sm:p-4 shadow-2xl backdrop-blur-md max-h-[60vh] overflow-y-auto">
          {/* Sub Navigation Tabs */}
          <div className="flex items-center gap-1.5 border-b border-neutral-800 pb-2.5 mb-3 overflow-x-auto">
            <button
              onClick={() => setActiveTab('spawn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'spawn'
                  ? 'bg-amber-500/25 border border-amber-500/60 text-amber-200'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5 text-amber-400" />
              <span>{isUz ? '📦 Yaratish / Spawner' : '📦 Spawner'}</span>
            </button>

            <button
              onClick={() => setActiveTab('physics')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'physics'
                  ? 'bg-amber-500/25 border border-amber-500/60 text-amber-200'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>{isUz ? '🌍 Fizika & Dunyo' : '🌍 World Physics'}</span>
            </button>

            <button
              onClick={() => setActiveTab('cheats')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'cheats'
                  ? 'bg-amber-500/25 border border-amber-500/60 text-amber-200'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              <span>{isUz ? '⚡ Qobiliyatlar & Tozalash' : '⚡ Cheats & Actions'}</span>
            </button>
          </div>

          {/* TAB 1: SPAWNER (Props and Bots) */}
          {activeTab === 'spawn' && (
            <div className="space-y-3.5">
              {/* Props section */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1.5">
                  {isUz ? 'INTERAKTIV BUYUMLAR (PROPS)' : 'INTERACTIVE PROPS'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    onClick={() => onSpawnProp('barrel')}
                    className="flex flex-col items-center justify-center gap-1 p-2 sm:p-2.5 rounded-xl bg-red-950/40 hover:bg-red-900/60 border border-red-500/50 hover:border-red-400 text-red-200 transition-all cursor-pointer group"
                  >
                    <Flame className="w-5 h-5 text-red-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold">{isUz ? 'Portlovchi Bochka' : 'Explosive Barrel'}</span>
                    <span className="text-[9px] text-red-400/80">{isUz ? 'Otilsa portlaydi' : 'Explodes on hit'}</span>
                  </button>

                  <button
                    onClick={() => onSpawnProp('crate')}
                    className="flex flex-col items-center justify-center gap-1 p-2 sm:p-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 border border-amber-600/50 hover:border-amber-400 text-amber-200 transition-all cursor-pointer group"
                  >
                    <Box className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold">{isUz ? "Yog'och Quti" : 'Physics Crate'}</span>
                    <span className="text-[9px] text-amber-400/80">{isUz ? 'Qurish & to\'siq' : 'Stackable box'}</span>
                  </button>

                  <button
                    onClick={() => onSpawnProp('bounce_pad')}
                    className="flex flex-col items-center justify-center gap-1 p-2 sm:p-2.5 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/60 border border-cyan-500/50 hover:border-cyan-400 text-cyan-200 transition-all cursor-pointer group"
                  >
                    <Zap className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold">{isUz ? 'Sakrash Tramplini' : 'Bounce Pad'}</span>
                    <span className="text-[9px] text-cyan-400/80">{isUz ? 'Odamni osmonga otadi' : 'Launches ragdolls'}</span>
                  </button>

                  <button
                    onClick={() => onSpawnProp('target')}
                    className="flex flex-col items-center justify-center gap-1 p-2 sm:p-2.5 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/50 hover:border-emerald-400 text-emerald-200 transition-all cursor-pointer group"
                  >
                    <Target className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <span className="text-xs font-bold">{isUz ? 'Nishon Taxtasi' : 'Target Board'}</span>
                    <span className="text-[9px] text-emerald-400/80">{isUz ? 'Otish mashqi' : 'Shooting target'}</span>
                  </button>
                </div>
              </div>

              {/* Bot Spawners */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1.5">
                  {isUz ? 'BOT VA RAGDOLLARNI YARATISH' : 'BOT & RAGDOLL SPAWNERS'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  <button
                    onClick={() => onSpawnBot('attack')}
                    className="flex items-center gap-2 p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-red-500 text-neutral-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <User className="w-4 h-4 text-red-400" />
                    <div className="text-left">
                      <div>{isUz ? 'Jangchi Bot' : 'Attacking Bot'}</div>
                      <div className="text-[9px] text-neutral-400 font-normal">{isUz ? 'Urib hujum qiladi' : 'Punches player'}</div>
                    </div>
                  </button>

                  <button
                    onClick={() => onSpawnBot('idle')}
                    className="flex items-center gap-2 p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-blue-500 text-neutral-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <User className="w-4 h-4 text-blue-400" />
                    <div className="text-left">
                      <div>{isUz ? 'Harakatsiz Bot' : 'Idle Dummy'}</div>
                      <div className="text-[9px] text-neutral-400 font-normal">{isUz ? 'Tinch turadi (Nishon)' : 'Practice dummy'}</div>
                    </div>
                  </button>

                  <button
                    onClick={() => onSpawnBot('giant')}
                    className="flex items-center gap-2 p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-amber-500 text-neutral-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <User className="w-5 h-5 text-amber-400" />
                    <div className="text-left">
                      <div>{isUz ? 'Gigant Bot' : 'Giant Ragdoll'}</div>
                      <div className="text-[9px] text-amber-400/80 font-normal">{isUz ? '2.2x ulkan bahaybat' : '2.2x scale titan'}</div>
                    </div>
                  </button>

                  <button
                    onClick={() => onSpawnBot('mini')}
                    className="flex items-center gap-2 p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-emerald-500 text-neutral-200 text-xs font-bold transition-all cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    <div className="text-left">
                      <div>{isUz ? 'Mitti Bot' : 'Mini Ragdoll'}</div>
                      <div className="text-[9px] text-emerald-400/80 font-normal">{isUz ? '0.6x kichkina mitti' : '0.6x mini bot'}</div>
                    </div>
                  </button>

                  <button
                    onClick={() => onSpawnBot('horde')}
                    className="flex items-center gap-2 p-2 sm:p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 hover:border-purple-500 text-neutral-200 text-xs font-bold transition-all cursor-pointer col-span-2 sm:col-span-1"
                  >
                    <Users className="w-4 h-4 text-purple-400" />
                    <div className="text-left">
                      <div>{isUz ? '5x To\'da' : '5x Horde'}</div>
                      <div className="text-[9px] text-purple-400/80 font-normal">{isUz ? '5 ta bot birdaniga' : 'Spawn 5 bots'}</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PHYSICS & WORLD */}
          {activeTab === 'physics' && (
            <div className="space-y-4">
              {/* Gravity control */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1.5">
                  {isUz ? 'GRAVITATSIYA (TORTILISH KUCHI)' : 'GRAVITY CONTROLS'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: isUz ? '0.0 Vaznsizlik' : '0.0 Zero-G', val: 0, desc: isUz ? 'Kosmosda suzadi' : 'Float freely' },
                    { label: isUz ? 'Oy (-2.5)' : 'Moon (-2.5)', val: -2.5, desc: isUz ? 'Baland sakrash' : 'High floaty jumps' },
                    { label: isUz ? 'Oddiy (-9.8)' : 'Normal (-9.8)', val: -9.8, desc: isUz ? 'Yer tortilishi' : 'Earth standard' },
                    { label: isUz ? 'Og\'ir (-25.0)' : 'Heavy (-25.0)', val: -25.0, desc: isUz ? 'Kuchli yerga urish' : 'Slam to ground' },
                  ].map((g) => (
                    <button
                      key={g.val}
                      onClick={() => onUpdateSettings({ gravity: g.val })}
                      className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                        Math.abs(settings.gravity - g.val) < 0.1
                          ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      <div>{g.label}</div>
                      <div className="text-[9px] text-neutral-400 font-normal">{g.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Time scale control */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1.5">
                  {isUz ? 'VAQT TEZLIGI (TIME SCALE / SLO-MO)' : 'TIME SCALE CONTROLS'}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { label: isUz ? '⏸ To\'xtatish (0x)' : '⏸ Freeze (0x)', val: 0.0, desc: isUz ? 'Fizika muzlatiladi' : 'Freeze physics' },
                    { label: isUz ? '🐌 Slo-Mo (0.2x)' : '🐌 Slo-Mo (0.2x)', val: 0.2, desc: isUz ? 'Matritsa effekti' : 'Cinematic slow-mo' },
                    { label: isUz ? '▶ Normal (1.0x)' : '▶ Normal (1.0x)', val: 1.0, desc: isUz ? 'Haqiqiy tezlik' : 'Real-time' },
                    { label: isUz ? '⚡ Tezkor (2.0x)' : '⚡ Fast (2.0x)', val: 2.0, desc: isUz ? '2x tez harakat' : 'Double speed' },
                  ].map((t) => (
                    <button
                      key={t.val}
                      onClick={() => onUpdateSettings({ timeScale: t.val })}
                      className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                        Math.abs(settings.timeScale - t.val) < 0.05
                          ? 'bg-amber-500/30 border-amber-400 text-amber-200'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      <div>{t.label}</div>
                      <div className="text-[9px] text-neutral-400 font-normal">{t.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Bot behavior switcher */}
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold block mb-1.5">
                  {isUz ? 'BOTLARNING XATTI-HARAKATI (AI BEHAVIOR)' : 'BOT AI BEHAVIOR'}
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'attack' as BotBehavior, label: isUz ? '⚔️ Hujum Qilish' : '⚔️ Attack Player', desc: isUz ? 'O\'yinchiga qarab yuguradi' : 'Chases & punches' },
                    { id: 'idle' as BotBehavior, label: isUz ? '🛑 Tinch Turish' : '🛑 Stand Still', desc: isUz ? 'Joyida qimirlamay turadi' : 'Practice target' },
                    { id: 'flee' as BotBehavior, label: isUz ? '🏃 Qochish' : '🏃 Flee / Panic', desc: isUz ? 'O\'yinchidan qochadi' : 'Runs away from you' },
                  ].map((b) => (
                    <button
                      key={b.id}
                      onClick={() => onUpdateSettings({ botBehavior: b.id })}
                      className={`p-2 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer ${
                        settings.botBehavior === b.id
                          ? 'bg-purple-500/30 border-purple-400 text-purple-200'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:bg-neutral-800'
                      }`}
                    >
                      <div>{b.label}</div>
                      <div className="text-[9px] text-neutral-400 font-normal">{b.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CHEATS & UTILITIES */}
          {activeTab === 'cheats' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* God Mode toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                  <div>
                    <div className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                      <Shield className="w-4 h-4 text-amber-400" />
                      <span>{isUz ? 'O\'lmaslik Rejimi (God Mode)' : 'God Mode (Immortal)'}</span>
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {isUz ? 'Botlar sizni o\'ldira olmaydi, jon kamaymaydi' : 'Player health never decreases'}
                    </div>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ godMode: !settings.godMode })}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      settings.godMode
                        ? 'bg-amber-500 border-amber-400 text-black'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                    }`}
                  >
                    {settings.godMode ? (isUz ? 'YOQILGAN' : 'ENABLED') : (isUz ? 'O\'CHIQ' : 'OFF')}
                  </button>
                </div>

                {/* Infinite Ammo toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                  <div>
                    <div className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                      <InfinityIcon className="w-4 h-4 text-cyan-400" />
                      <span>{isUz ? 'Cheksiz O\'q (Infinite Ammo)' : 'Infinite Ammo'}</span>
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {isUz ? 'O\'q hech qachon tugamaydi, to\'xtovsiz otish' : 'Weapons never run out of bullets'}
                    </div>
                  </div>
                  <button
                    onClick={() => onUpdateSettings({ infiniteAmmo: !settings.infiniteAmmo })}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      settings.infiniteAmmo
                        ? 'bg-cyan-500 border-cyan-400 text-black'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                    }`}
                  >
                    {settings.infiniteAmmo ? (isUz ? 'YOQILGAN' : 'ENABLED') : (isUz ? 'O\'CHIQ' : 'OFF')}
                  </button>
                </div>

                {/* Flying Mode toggle */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                  <div>
                    <div className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                      <Plane className="w-4 h-4 text-emerald-400" />
                      <span>{isUz ? 'Erkin Uchish (Flight / No-Clip)' : 'Free Flight Mode'}</span>
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {isUz ? 'Space: balandlikka, Shift: pastga tushish' : 'Fly anywhere in 3D (Space / Shift)'}
                    </div>
                  </div>
                  <button
                    onClick={onToggleFlight}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                      settings.isFlying
                        ? 'bg-emerald-500 border-emerald-400 text-black'
                        : 'bg-neutral-800 border-neutral-700 text-neutral-400'
                    }`}
                  >
                    {settings.isFlying ? (isUz ? 'UCHILMOQDA' : 'FLYING') : (isUz ? 'O\'CHIQ' : 'OFF')}
                  </button>
                </div>

                {/* Super Blast Fun Action */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-neutral-900 border border-neutral-800">
                  <div>
                    <div className="text-xs font-bold text-neutral-200 flex items-center gap-1.5">
                      <Flame className="w-4 h-4 text-red-400" />
                      <span>{isUz ? 'Barchasini Osmonga Uchirish' : 'Super Shockwave Blast'}</span>
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {isUz ? 'Maydondagi barcha botlarni portlatib uchiradi' : 'Blast all ragdolls high into air'}
                    </div>
                  </div>
                  <button
                    onClick={onSuperBlast}
                    className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-lg shadow-red-600/30"
                  >
                    {isUz ? 'PORTLATISH!' : 'BLAST ALL!'}
                  </button>
                </div>
              </div>

              {/* Cleanup and Reset Controls */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-800">
                <button
                  onClick={onClearAll}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-red-950/80 border border-neutral-700 hover:border-red-500 text-neutral-300 hover:text-red-200 text-xs font-bold transition-all cursor-pointer"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                  <span>{isUz ? '🧹 Barchasini Tozalash (Clear All)' : '🧹 Clear Everything'}</span>
                </button>

                <button
                  onClick={onResetArena}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-neutral-300 hover:text-white text-xs font-bold transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span>{isUz ? '🔄 Maydonni Qayta Tiklash' : '🔄 Reset Arena'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
