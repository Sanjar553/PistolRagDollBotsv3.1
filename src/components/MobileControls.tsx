import React, { useRef, useState } from 'react';
import {
  Crosshair,
  RefreshCw,
  ShoppingBag,
  Bomb,
  ArrowUp,
  Zap,
} from 'lucide-react';
import { WeaponType } from '../types';
import { WEAPON_CONFIGS } from '../scene/proceduralGun';

interface MobileControlsProps {
  onMoveVector: (vx: number, vy: number) => void;
  onCameraLookDelta: (dx: number, dy: number) => void;
  onFirePress: () => void;
  onFireRelease: () => void;
  onAimToggle: () => void;
  isAiming: boolean;
  onReload: () => void;
  isReloading: boolean;
  currentAmmo: number;
  maxAmmo: number;
  isUz: boolean;
  currentWeapon: WeaponType;
  onSelectWeapon: (w: WeaponType) => void;
  onOpenBuyMenu?: () => void;
  onJump?: () => void;
  onAction?: () => void; // Defuse or plant
}

export const MobileControls: React.FC<MobileControlsProps> = ({
  onMoveVector,
  onCameraLookDelta,
  onFirePress,
  onFireRelease,
  onAimToggle,
  isAiming,
  onReload,
  isReloading,
  currentAmmo,
  maxAmmo,
  isUz,
  currentWeapon,
  onSelectWeapon,
  onOpenBuyMenu,
  onJump,
  onAction,
}) => {
  // Virtual Joystick
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const [joystickPos, setJoystickPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const joystickTouchIdRef = useRef<number | null>(null);
  const joystickCenterRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Right-side look tracking
  const lookTouchIdRef = useRef<number | null>(null);
  const lookLastPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleJoystickTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    if (joystickTouchIdRef.current !== null) return;

    const touch = e.changedTouches[0];
    joystickTouchIdRef.current = touch.identifier;

    if (joystickBaseRef.current) {
      const rect = joystickBaseRef.current.getBoundingClientRect();
      joystickCenterRef.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
      updateJoystick(touch.clientX, touch.clientY);
    }
  };

  const handleJoystickTouchMove = (e: React.TouchEvent) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === joystickTouchIdRef.current) {
        updateJoystick(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    const dx = clientX - joystickCenterRef.current.x;
    const dy = clientY - joystickCenterRef.current.y;
    const maxRadius = 45;
    const dist = Math.sqrt(dx * dx + dy * dy);

    let clampedX = dx;
    let clampedY = dy;
    if (dist > maxRadius) {
      clampedX = (dx / dist) * maxRadius;
      clampedY = (dy / dist) * maxRadius;
    }

    setJoystickPos({ x: clampedX, y: clampedY });
    const normX = clampedX / maxRadius;
    const normY = -(clampedY / maxRadius);
    onMoveVector(normX, normY);
  };

  const handleJoystickTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === joystickTouchIdRef.current) {
        joystickTouchIdRef.current = null;
        setJoystickPos({ x: 0, y: 0 });
        onMoveVector(0, 0);
        break;
      }
    }
  };

  // Look area
  const handleLookTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement | null;
    if (target && (target.closest('button') || target.closest('input'))) return;

    if (lookTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    lookTouchIdRef.current = touch.identifier;
    lookLastPosRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleLookTouchMove = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === lookTouchIdRef.current) {
        const dx = touch.clientX - lookLastPosRef.current.x;
        const dy = touch.clientY - lookLastPosRef.current.y;
        lookLastPosRef.current = { x: touch.clientX, y: touch.clientY };
        onCameraLookDelta(dx, dy);
        break;
      }
    }
  };

  const handleLookTouchEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === lookTouchIdRef.current) {
        lookTouchIdRef.current = null;
        break;
      }
    }
  };

  const cs2Weapons: WeaponType[] = ['knife', 'glock', 'deagle', 'ak47', 'm4a1', 'awp'];

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-30">
      {/* Right side look surface */}
      <div
        className="absolute top-0 right-0 w-3/5 h-full pointer-events-auto opacity-0"
        onTouchStart={handleLookTouchStart}
        onTouchMove={handleLookTouchMove}
        onTouchEnd={handleLookTouchEnd}
        onTouchCancel={handleLookTouchEnd}
      />

      {/* Left side: Analog Joystick */}
      <div
        ref={joystickBaseRef}
        onTouchStart={handleJoystickTouchStart}
        onTouchMove={handleJoystickTouchMove}
        onTouchEnd={handleJoystickTouchEnd}
        onTouchCancel={handleJoystickTouchEnd}
        className="absolute bottom-6 left-6 w-32 h-32 rounded-full border-2 border-neutral-700/80 bg-neutral-950/60 backdrop-blur-sm pointer-events-auto flex items-center justify-center shadow-2xl active:border-orange-500"
      >
        <div
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-neutral-800 to-neutral-700 border-2 border-neutral-600 shadow-lg transition-transform duration-75 flex items-center justify-center"
          style={{
            transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)`,
          }}
        >
          <div className="w-4 h-4 rounded-full bg-orange-500/80" />
        </div>
      </div>

      {/* Quick Weapon Belt across bottom center */}
      <div className="absolute bottom-20 inset-x-0 flex justify-center gap-1.5 px-4 pointer-events-auto">
        <div className="flex items-center gap-1 bg-neutral-950/80 border border-neutral-800 rounded-xl p-1 backdrop-blur-md overflow-x-auto max-w-[95vw] no-scrollbar">
          {cs2Weapons.map((wId) => {
            const w = WEAPON_CONFIGS[wId];
            const isSelected = currentWeapon === wId;
            return (
              <button
                key={wId}
                onClick={() => onSelectWeapon(wId)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-orange-500 text-neutral-950 shadow-md font-black'
                    : 'bg-neutral-900/80 text-neutral-400 hover:text-white'
                }`}
              >
                {w.name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right side combat buttons */}
      <div className="absolute bottom-6 right-6 flex flex-col items-end gap-3 pointer-events-auto">
        <div className="flex items-center gap-2">
          {/* Defuse / Plant Action Button */}
          {onAction && (
            <button
              onClick={onAction}
              className="w-12 h-12 rounded-xl bg-red-950/80 border border-red-500 text-red-300 flex items-center justify-center shadow-lg active:scale-95"
              title="Defuse or Plant Bomb"
            >
              <Bomb className="w-5 h-5" />
            </button>
          )}

          {/* Jump Button */}
          {onJump && (
            <button
              onClick={onJump}
              className="w-12 h-12 rounded-xl bg-neutral-900/80 border border-neutral-700 text-neutral-200 flex items-center justify-center shadow-lg active:scale-95"
              title="Jump"
            >
              <ArrowUp className="w-5 h-5" />
            </button>
          )}

          {/* Reload Button */}
          <button
            onClick={onReload}
            disabled={isReloading}
            className={`w-12 h-12 rounded-xl border flex items-center justify-center shadow-lg transition-all active:scale-95 ${
              isReloading
                ? 'bg-amber-500/20 border-amber-500 text-amber-300 animate-spin'
                : 'bg-neutral-900/80 border-neutral-700 text-neutral-200'
            }`}
          >
            <RefreshCw className="w-5 h-5" />
          </button>

          {/* Aim / Scope Button */}
          <button
            onClick={onAimToggle}
            className={`w-13 h-13 rounded-xl border flex items-center justify-center shadow-lg transition-all active:scale-95 ${
              isAiming
                ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 ring-2 ring-cyan-500/50'
                : 'bg-neutral-900/80 border-neutral-700 text-neutral-200'
            }`}
          >
            <Crosshair className="w-6 h-6" />
          </button>
        </div>

        {/* Primary Fire Button */}
        <button
          onTouchStart={(e) => {
            e.stopPropagation();
            onFirePress();
          }}
          onTouchEnd={(e) => {
            e.stopPropagation();
            onFireRelease();
          }}
          className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-red-600 to-orange-500 border-2 border-orange-400 text-white flex flex-col items-center justify-center shadow-[0_0_25px_rgba(239,68,68,0.5)] active:scale-90 transition-transform cursor-pointer"
        >
          <Zap className="w-7 h-7 fill-white" />
          <span className="text-[10px] font-black tracking-widest mt-0.5 uppercase">
            FIRE
          </span>
        </button>
      </div>
    </div>
  );
};
