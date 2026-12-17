import React, { useState } from 'react';
import { WeaponConfig, WeaponType } from '../types';
import { WEAPON_CONFIGS } from '../scene/proceduralGun';
import { soundEngine } from '../audio/soundEngine';
import {
  Shield,
  Crosshair,
  Zap,
  DollarSign,
  X,
  Flame,
  Check,
  Bomb,
  Award,
} from 'lucide-react';

interface CS2BuyMenuProps {
  isOpen: boolean;
  onClose: () => void;
  playerMoney: number;
  onBuyWeapon: (weapon: WeaponType, price: number) => boolean;
  onBuyGear: (item: 'armor' | 'helmet' | 'kit', price: number) => boolean;
  hasArmor: boolean;
  hasHelmet: boolean;
  hasDefuseKit: boolean;
  currentWeapon: WeaponType;
  language: 'uz' | 'en';
}

export const CS2BuyMenu: React.FC<CS2BuyMenuProps> = ({
  isOpen,
  onClose,
  playerMoney,
  onBuyWeapon,
  onBuyGear,
  hasArmor,
  hasHelmet,
  hasDefuseKit,
  currentWeapon,
  language,
}) => {
  const [activeCategory, setActiveCategory] = useState<
    'pistol' | 'mid_tier' | 'rifle' | 'grenade' | 'gear'
  >('rifle');

  if (!isOpen) return null;

  const isUz = language === 'uz';

  const categories = [
    { id: 'pistol', labelEn: 'Pistols', labelUz: "To'pponchalar", key: '1' },
    { id: 'mid_tier', labelEn: 'Mid-Tier', labelUz: 'Pulemyot / Drobovik', key: '2' },
    { id: 'rifle', labelEn: 'Rifles', labelUz: 'Miltiqlar (Rifles)', key: '3' },
    { id: 'grenade', labelEn: 'Grenades', labelUz: 'Granatalar', key: '4' },
    { id: 'gear', labelEn: 'Equipment', labelUz: 'Himoya & Aslahalar', key: '5' },
  ] as const;

  const getWeaponsInCategory = (cat: typeof activeCategory): WeaponConfig[] => {
    return Object.values(WEAPON_CONFIGS).filter((w) => w.category === cat);
  };

  const handlePurchaseWeapon = (w: WeaponConfig) => {
    if (playerMoney < w.price) {
      soundEngine.playNoCash();
      return;
    }
    const success = onBuyWeapon(w.id, w.price);
    if (success) {
      soundEngine.playBuy();
    }
  };

  const handlePurchaseGear = (item: 'armor' | 'helmet' | 'kit', price: number) => {
    if (playerMoney < price) {
      soundEngine.playNoCash();
      return;
    }
    const success = onBuyGear(item, price);
    if (success) {
      soundEngine.playBuy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4 select-none font-sans"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-neutral-950/95 border border-neutral-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CS2 Header Bar */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-neutral-900/90 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-orange-500/20 text-orange-400 font-black text-sm tracking-widest border border-orange-500/40">
              CS2
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-wide text-neutral-100 uppercase">
                {isUz ? "XARID MENYUSI (BUY MENU)" : "BUY MENU"}
              </h2>
              <p className="text-[11px] text-neutral-400">
                {isUz ? "[B] yoki [Esc] bosib yoping" : "Press [B] or [Esc] to exit"}
              </p>
            </div>
          </div>

          {/* Current Money Balance */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 shadow-inner">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              <span className="text-xl sm:text-2xl font-black text-emerald-400 font-mono tracking-tight">
                {playerMoney.toLocaleString()}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Category Navigation Tabs */}
        <div className="flex border-b border-neutral-800 bg-neutral-900/40 overflow-x-auto no-scrollbar">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-1 min-w-[100px] px-3 py-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all cursor-pointer ${
                  isActive
                    ? 'border-orange-500 text-orange-400 bg-orange-500/10'
                    : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/40'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] text-neutral-400">
                  {cat.key}
                </span>
                <span>{isUz ? cat.labelUz : cat.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Catalog Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {activeCategory !== 'gear' ? (
            getWeaponsInCategory(activeCategory).map((w) => {
              const canAfford = playerMoney >= w.price;
              const isEquipped = currentWeapon === w.id;

              return (
                <div
                  key={w.id}
                  onClick={() => handlePurchaseWeapon(w)}
                  className={`group relative p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isEquipped
                      ? 'bg-amber-950/20 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                      : canAfford
                      ? 'bg-neutral-900/70 hover:bg-neutral-800/80 border-neutral-800 hover:border-neutral-600 shadow-md'
                      : 'bg-neutral-950/40 border-neutral-900 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <h3 className="font-bold text-sm sm:text-base text-neutral-100 group-hover:text-orange-400 transition-colors">
                          {isUz ? w.nameUz : w.name}
                        </h3>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-400">
                          {w.caliber}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5 px-2.5 py-1 rounded-md bg-neutral-800 font-mono text-xs font-bold text-emerald-400">
                        ${w.price}
                      </div>
                    </div>

                    {/* Stats bar */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-300 my-2 pt-2 border-t border-neutral-800/60">
                      <div className="flex items-center gap-1.5">
                        <Flame className="w-3.5 h-3.5 text-red-400" />
                        <span>{isUz ? 'Zarar' : 'Dmg'}:</span>
                        <span className="font-bold font-mono text-neutral-100">
                          {w.damage}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isUz ? 'Tezlik' : 'RPM'}:</span>
                        <span className="font-bold font-mono text-neutral-100">
                          {Math.round(w.fireRate * 60)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Crosshair className="w-3.5 h-3.5 text-blue-400" />
                        <span>{isUz ? 'O\'q' : 'Clip'}:</span>
                        <span className="font-bold font-mono text-neutral-100">
                          {w.magazineSize}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{isUz ? 'Mukofot' : 'Reward'}:</span>
                        <span className="font-bold font-mono text-emerald-400">
                          +${w.killReward}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {isEquipped ? (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-amber-400">
                        <Check className="w-3.5 h-3.5" />
                        {isUz ? 'QO\'LDA BOR' : 'EQUIPPED'}
                      </span>
                    ) : canAfford ? (
                      <span className="text-[11px] font-bold text-orange-400 group-hover:underline">
                        {isUz ? 'SOTIB OLISH' : 'BUY WEAPON'}
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-red-500">
                        {isUz ? 'MABLAG\' YETMAYDI' : 'NEED MORE $'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          ) : (
            // Equipment items: Kevlar, Helmet, Defuse kit
            <>
              {/* Kevlar Vest */}
              <div
                onClick={() => !hasArmor && handlePurchaseGear('armor', 650)}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                  hasArmor
                    ? 'bg-neutral-900/30 border-neutral-800 opacity-60 cursor-default'
                    : playerMoney >= 650
                    ? 'bg-neutral-900/70 hover:bg-neutral-800 border-neutral-700'
                    : 'bg-neutral-950/40 border-neutral-900 opacity-50 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-blue-400" />
                      <h3 className="font-bold text-neutral-100">
                        {isUz ? 'Kevlar Zirhi' : 'Kevlar Vest'}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-neutral-800 font-mono text-xs font-bold text-emerald-400">
                      $650
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-2">
                    {isUz
                      ? "O'qlardan zararni 50% gacha kamaytiradi."
                      : 'Absorbs torso bullet damage and reduces aim punch.'}
                  </p>
                </div>
                <div className="mt-4">
                  {hasArmor ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      {isUz ? 'SOTIB OLINGAN' : 'PURCHASED'}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-orange-400">
                      {isUz ? 'SOTIB OLISH' : 'BUY'}
                    </span>
                  )}
                </div>
              </div>

              {/* Kevlar + Helmet */}
              <div
                onClick={() => (!hasArmor || !hasHelmet) && handlePurchaseGear('helmet', 1000)}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                  hasArmor && hasHelmet
                    ? 'bg-neutral-900/30 border-neutral-800 opacity-60 cursor-default'
                    : playerMoney >= 1000
                    ? 'bg-neutral-900/70 hover:bg-neutral-800 border-neutral-700'
                    : 'bg-neutral-950/40 border-neutral-900 opacity-50 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-amber-400" />
                      <h3 className="font-bold text-neutral-100">
                        {isUz ? 'Zirh + Kaska' : 'Kevlar + Helmet'}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-neutral-800 font-mono text-xs font-bold text-emerald-400">
                      $1000
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-2">
                    {isUz
                      ? 'Boshga 1-zarba bilan o\'lishdan (Glock/USP/Deagle) himoyalaydi.'
                      : 'Protects from lethal one-hit headshots from pistols & SMGs.'}
                  </p>
                </div>
                <div className="mt-4">
                  {hasArmor && hasHelmet ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      {isUz ? 'SOTIB OLINGAN' : 'PURCHASED'}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-orange-400">
                      {isUz ? 'SOTIB OLISH' : 'BUY'}
                    </span>
                  )}
                </div>
              </div>

              {/* Defuse Kit */}
              <div
                onClick={() => !hasDefuseKit && handlePurchaseGear('kit', 400)}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all cursor-pointer ${
                  hasDefuseKit
                    ? 'bg-neutral-900/30 border-neutral-800 opacity-60 cursor-default'
                    : playerMoney >= 400
                    ? 'bg-neutral-900/70 hover:bg-neutral-800 border-neutral-700'
                    : 'bg-neutral-950/40 border-neutral-900 opacity-50 cursor-not-allowed'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bomb className="w-5 h-5 text-emerald-400" />
                      <h3 className="font-bold text-neutral-100">
                        {isUz ? 'Zararsizlantirish To\'plami (Kit)' : 'Defuse Kit'}
                      </h3>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-neutral-800 font-mono text-xs font-bold text-emerald-400">
                      $400
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 mt-2">
                    {isUz
                      ? 'Bombani zararsizlantirish vaqtini 10s dan 5s ga tushiradi.'
                      : 'Cuts C4 bomb defusal time in half (10s down to 5s).'}
                  </p>
                </div>
                <div className="mt-4">
                  {hasDefuseKit ? (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      {isUz ? 'SOTIB OLINGAN' : 'PURCHASED'}
                    </span>
                  ) : (
                    <span className="text-xs font-bold text-orange-400">
                      {isUz ? 'SOTIB OLISH' : 'BUY'}
                    </span>
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer info */}
        <div className="px-6 py-3 bg-neutral-900/60 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-400">
          <span>
            {isUz ? "CS2 Iqtisodiyoti: Har bir o'ldirish va g'alaba pul beradi" : "CS2 Economy: Earn cash per kill & round outcome"}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold transition-all shadow-md"
          >
            {isUz ? 'Yopish' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
