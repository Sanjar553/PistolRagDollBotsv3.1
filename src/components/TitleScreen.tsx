import React, { useEffect } from 'react';
import { Crosshair, Play, ShoppingBag, Shield, Smartphone, Zap } from 'lucide-react';

interface TitleScreenProps {
  onStartGame: () => void;
  language: 'uz' | 'en';
  onToggleLanguage: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  onStartGame,
  language,
  onToggleLanguage,
}) => {
  const isUz = language === 'uz';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onStartGame();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onStartGame]);

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-between p-4 sm:p-8 md:p-12 bg-neutral-950/90 backdrop-blur-md select-none overflow-y-auto">
      {/* Top Header / Spec Badge */}
      <div className="flex items-center justify-between w-full mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-500/50 flex items-center justify-center text-orange-400 font-black text-sm tracking-widest shadow-md">
            CS2
          </div>
          <div>
            <div className="font-mono text-xs uppercase tracking-wider text-neutral-300 font-bold">
              Counter-Strike 2: Dust II
            </div>
            <div className="text-[11px] text-neutral-400">
              Verlet Human Ragdoll & Economy System
            </div>
          </div>
        </div>

        {/* Language switch */}
        <button
          onClick={onToggleLanguage}
          className="bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold text-neutral-200 transition-colors cursor-pointer"
        >
          {isUz ? "O'zbekcha / EN" : 'English / UZ'}
        </button>
      </div>

      {/* Center Hero Lockup */}
      <div className="max-w-2xl my-auto py-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-950/70 border border-orange-500/40 text-orange-400 text-xs font-mono uppercase tracking-wider mb-3">
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          <span>{isUz ? 'DE_DUST2 KARTASI VA CS2 TIZIMI' : 'DE_DUST2 MAP & CS2 SYSTEM'}</span>
        </div>

        {/* Bespoke CS2 Title */}
        <div className="mb-4">
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white uppercase font-sans">
            COUNTER<span className="text-orange-500">-STRIKE 2</span>
          </h1>
          <div className="text-sm sm:text-base font-mono font-bold text-neutral-400 mt-1 uppercase tracking-widest">
            {isUz ? 'DE_DUST2 JANG MAYDONI & ASL ODAM RAGDOLL FIZIKASI' : 'DE_DUST2 ARENA & REALISTIC HUMAN RAGDOLLS'}
          </div>
        </div>

        <p className="text-neutral-300 text-xs sm:text-sm md:text-base leading-relaxed mb-6 max-w-xl">
          {isUz
            ? "O'yin to'liq CS2 ga aylantirildi: de_dust2 kartasi (A va B plantlar, mid eshiklar, qutilar), odam Terrorist va Kontr-Terrorist modellari, to'liq CS2 iqtisodiyoti (boshlang'ich $800, yutish/yutqazish va kill mukofotlari), [B] Xarid menyusi (AWP, AK-47, M4A1-S, Deagle, Pichoq, Kaska, Zirh, Kit), oyoq sinishi va qon sachrash fizikasi!"
            : 'The game has been completely transformed into CS2: legendary de_dust2 map (A & B sites, mid doors, catwalk, crates), authentic human T & CT soldier models, CS2 economy ($800 start, kill & round win bonuses), Buy Menu [B] (AWP, AK-47, M4A1-S, Deagle, Knife, Kevlar + Helmet, Kit), bone fractures, and blood splatter physics!'}
        </p>

        {/* CS2 Feature Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-6 max-w-xl">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs text-neutral-200">
            <ShoppingBag className="w-4 h-4 text-orange-400 shrink-0" />
            <span>{isUz ? '[B] Xarid Menyusi' : '[B] Buy Menu'}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs text-neutral-200">
            <Crosshair className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{isUz ? 'AWP Optik Pritsel' : 'AWP Optic Scope'}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-neutral-900/80 border border-neutral-800 text-xs text-neutral-200">
            <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{isUz ? 'Zirh & Kaska' : 'Kevlar + Helmet'}</span>
          </div>
        </div>

        {/* Start Game Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <button
            onClick={onStartGame}
            className="flex items-center justify-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-neutral-950 font-black rounded-xl shadow-lg shadow-orange-500/25 text-base md:text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>{isUz ? 'JANGNI BOSHLASH' : 'START MATCH'}</span>
            <kbd className="hidden sm:inline-block ml-2 px-2 py-0.5 text-xs bg-orange-700/40 text-neutral-950 rounded font-mono font-normal">
              Enter / Space
            </kbd>
          </button>
        </div>
      </div>

      {/* Control hints footer */}
      <div className="border-t border-neutral-800/80 pt-3 flex flex-wrap items-center justify-between text-xs text-neutral-400 font-mono gap-2">
        <div>
          {isUz
            ? 'Boshqaruv: [WASD] Harakat • [B] Xarid • [Sichqoncha O\'ng] Pritsel • [Chap] Otish • [R] O\'qlash • [F] Tekshirish'
            : 'Controls: [WASD] Move • [B] Buy Menu • [Right Click] Aim/Scope • [Left Click] Shoot • [R] Reload • [F] Inspect'}
        </div>
        <div className="text-neutral-500">CS2 Engine v1.0 • 60 FPS Verlet Physics</div>
      </div>
    </div>
  );
};
