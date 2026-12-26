import React, { useState } from 'react';
import {
  Wifi,
  Battery,
  Settings,
  Camera,
  Globe,
  MessageSquare,
  Phone,
  ChevronLeft,
  Bell,
  User,
  MapPin,
  RefreshCcw,
  Gamepad2,
  Cpu,
  Radio,
} from 'lucide-react';

export default function PhoneOS({ phone, exit, frontType = 'hole_punch', era = 1 }: any) {
  const [screen, setScreen] = useState('home');
  const effectiveEra = phone?.era || era || 1;

  const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // ============================================================================
  // ERA I (2000-2003): MONOCHROME DOT-MATRIX LCD OS (NOKIA SERIES 20 / WAP 1.1)
  // ============================================================================
  if (effectiveEra === 1 || phone?.chassisArchetype === 'candybar_keypad') {
    return (
      <div className="w-full h-full bg-[#84a93c] text-[#111c06] flex flex-col justify-between p-2.5 font-mono select-none relative overflow-hidden">
        {/* Pixel Matrix Grid Overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            backgroundImage:
              'linear-gradient(#111c06 1px, transparent 1px), linear-gradient(90deg, #111c06 1px, transparent 1px)',
            backgroundSize: '3px 3px',
          }}
        />

        {/* Top Signal & Battery Bars */}
        <div className="relative z-10 flex justify-between items-center text-[9px] font-bold border-b border-[#111c06]/30 pb-1">
          <span>2G GSM</span>
          <span>{timeString}</span>
          <span>BAT 100%</span>
        </div>

        {/* Center LCD View */}
        {screen === 'home' ? (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center my-1">
            <div className="text-[10px] font-bold tracking-widest uppercase opacity-80">
              {phone?.name || 'MODEL 2000'}
            </div>
            <div className="text-lg font-black tracking-tight mt-0.5">
              {phone?.os?.name || 'RTOS 1.0'}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 w-full px-1">
              <button
                onClick={() => setScreen('msg')}
                className="border border-[#111c06] py-1 text-[8px] font-bold uppercase hover:bg-[#111c06] hover:text-[#84a93c]"
              >
                SMS
              </button>
              <button
                onClick={() => setScreen('snake')}
                className="border border-[#111c06] py-1 text-[8px] font-bold uppercase hover:bg-[#111c06] hover:text-[#84a93c]"
              >
                SNAKE
              </button>
              <button
                onClick={() => setScreen('set')}
                className="border border-[#111c06] py-1 text-[8px] font-bold uppercase hover:bg-[#111c06] hover:text-[#84a93c]"
              >
                SPECS
              </button>
            </div>
          </div>
        ) : screen === 'snake' ? (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
            <Gamepad2 size={18} />
            <div className="text-[9px] font-bold uppercase mt-1">SNAKE II • HI-SCORE: 420</div>
            <div className="w-24 h-2 bg-[#111c06]/20 border border-[#111c06] mt-1 relative">
              <div className="w-14 h-full bg-[#111c06]" />
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex-1 flex flex-col justify-center text-[8px] font-bold space-y-0.5 px-1">
            <div>CPU: {phone?.cpu?.name || 'ARM9'}</div>
            <div>DISP: MONO MATRIX LCD</div>
            <div>ROM: {phone?.os?.name || 'EMBEDDED'}</div>
          </div>
        )}

        {/* Bottom Softkey Bar */}
        <div className="relative z-10 flex justify-between items-center text-[9px] font-black border-t border-[#111c06]/30 pt-1">
          <button
            onClick={() => (screen === 'home' ? setScreen('set') : setScreen('home'))}
            className="uppercase underline"
          >
            {screen === 'home' ? 'Menu' : 'Back'}
          </button>
          <button onClick={exit} className="uppercase underline">
            Exit
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ERA II (2004-2006): SYMBIAN S60 / FEATURE PHONE 65K COLOR TFT OS
  // ============================================================================
  if (effectiveEra === 2 || phone?.chassisArchetype === 'symbian_multimedia') {
    const symbianApps = [
      { id: 'phone', name: 'Call', icon: Phone },
      { id: 'msg', name: 'Messaging', icon: MessageSquare },
      { id: 'cam', name: 'Imaging', icon: Camera },
      { id: 'net', name: 'WAP 2.0', icon: Radio },
      { id: 'maps', name: 'Organizer', icon: MapPin },
      { id: 'set', name: 'SysInfo', icon: Cpu },
    ];
    return (
      <div className="w-full h-full bg-gradient-to-b from-[#0c2d57] via-[#134074] to-[#0b1d3a] text-white flex flex-col justify-between font-sans select-none">
        {/* S60 Top Header Bar */}
        <div className="px-2.5 py-1.5 bg-black/35 border-b border-sky-300/25 flex justify-between items-center text-[9px] font-mono">
          <span className="font-bold text-sky-300">3G UMTS</span>
          <span className="font-bold">{timeString}</span>
          <Battery size={11} className="text-emerald-400" />
        </div>

        {screen === 'home' ? (
          <div className="flex-1 p-2.5 grid grid-cols-3 gap-2 place-items-center">
            {symbianApps.map((a) => (
              <button
                key={a.id}
                onClick={() => setScreen(a.id)}
                className="flex flex-col items-center gap-1 p-1.5 rounded-lg hover:bg-white/15 border border-transparent hover:border-sky-300/40 transition-colors w-full"
              >
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-blue-700 border border-white/40 flex items-center justify-center shadow">
                  <a.icon size={15} className="text-white" />
                </div>
                <span className="text-[8px] font-bold tracking-tight truncate">{a.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="flex-1 p-3 flex flex-col justify-center gap-1.5 text-[10px] font-mono bg-black/25">
            <div className="text-sky-300 font-bold uppercase border-b border-white/15 pb-1">
              {phone?.name || 'S60 Device'} • {screen.toUpperCase()}
            </div>
            <div>SoC: {phone?.cpu?.name || 'OMAP'}</div>
            <div>Optics: {phone?.rearCamera?.name || 'VGA CMOS'}</div>
            <div>OS: {phone?.os?.name || 'Symbian S60'}</div>
          </div>
        )}

        {/* Symbian Softkey Footer */}
        <div className="px-3 py-1.5 bg-black/50 border-t border-white/20 flex justify-between items-center text-[9px] font-bold uppercase tracking-wider">
          <button onClick={() => setScreen('home')} className="text-sky-300">
            Options
          </button>
          <button onClick={exit} className="text-rose-300">
            Exit OS
          </button>
        </div>
      </div>
    );
  }

  // ============================================================================
  // ERA III–VI: CAPACITIVE MULTI-TOUCH SMARTPHONE OS
  // ============================================================================
  const apps = [
    { id: 'phone', name: 'Phone', icon: Phone, color: 'bg-emerald-500' },
    { id: 'msg', name: 'Messages', icon: MessageSquare, color: 'bg-sky-500' },
    { id: 'net', name: 'Browser', icon: Globe, color: 'bg-blue-600' },
    { id: 'cam', name: 'Camera', icon: Camera, color: 'bg-slate-700' },
    { id: 'set', name: 'Settings', icon: Settings, color: 'bg-slate-600' },
    { id: 'maps', name: 'Maps', icon: MapPin, color: 'bg-teal-600' },
  ];

  const getStatusBarHeight = () => {
    if (frontType === 'notch_wide') return 'h-8 pt-1';
    if (frontType === 'dynamic_island') return 'h-10 pt-2';
    if (frontType === 'notch_drop') return 'h-7';
    return 'h-6';
  };

  const isSkeuomorphic = effectiveEra === 3;

  return (
    <div className="w-full h-full bg-slate-950 text-white flex flex-col relative overflow-hidden font-sans select-none">
      {/* Background Wallpaper */}
      <div
        className={`absolute inset-0 z-0 ${
          isSkeuomorphic
            ? 'bg-gradient-to-b from-slate-800 via-sky-950 to-slate-950'
            : 'bg-gradient-to-br from-sky-900 via-slate-950 to-indigo-950 opacity-85'
        }`}
      />

      {/* Status Bar */}
      <div
        className={`w-full flex justify-between px-4 items-center text-[10px] font-mono font-medium z-20 bg-black/30 backdrop-blur-sm relative ${getStatusBarHeight()}`}
      >
        <span>{timeString}</span>
        <div className="flex gap-1.5 items-center">
          <Wifi size={11} />
          <Battery size={12} />
        </div>
      </div>

      {/* Home Screen */}
      {screen === 'home' && (
        <div className="flex-1 z-10 flex flex-col p-4">
          <div className="mt-3 mb-6">
            <div className="text-4xl font-light font-mono text-white drop-shadow-md">
              {timeString}
            </div>
            <div className="text-[10px] text-slate-300 uppercase tracking-widest mt-1">
              Era {effectiveEra} • {phone?.os?.name || 'Mobile OS'}
            </div>
          </div>

          <div className="grid grid-cols-4 gap-x-2 gap-y-4">
            {apps.map((a) => (
              <button
                key={a.id}
                onClick={() => setScreen(a.id)}
                className="flex flex-col items-center gap-1 group"
              >
                <div
                  className={`w-11 h-11 ${a.color} rounded-xl flex items-center justify-center shadow-lg border border-white/25 group-active:scale-90 transition-transform relative overflow-hidden`}
                >
                  {isSkeuomorphic && (
                    <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/45 to-transparent pointer-events-none" />
                  )}
                  <a.icon size={20} className="text-white relative z-10" />
                </div>
                <span className="text-[9px] font-medium text-white/90">{a.name}</span>
              </button>
            ))}
          </div>

          <div
            className={`mt-auto mb-3 rounded-2xl p-2 flex justify-around border ${
              isSkeuomorphic
                ? 'bg-gradient-to-b from-white/25 to-white/5 border-white/30 shadow-inner'
                : 'bg-white/10 backdrop-blur-xl border-white/10'
            }`}
          >
            <button
              onClick={() => setScreen('phone')}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <Phone size={18} />
            </button>
            <button
              onClick={() => setScreen('net')}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <Globe size={18} />
            </button>
            <button
              onClick={() => setScreen('msg')}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <MessageSquare size={18} />
            </button>
            <button
              onClick={() => setScreen('cam')}
              className="p-2 hover:bg-white/10 rounded-lg transition"
            >
              <Camera size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Settings */}
      {screen === 'set' && (
        <div className="flex-1 bg-slate-950 z-20 flex flex-col">
          <div className="h-11 flex items-center px-2 border-b border-white/10">
            <button
              onClick={() => setScreen('home')}
              className="p-1.5 text-sky-400 flex items-center gap-1 text-xs font-semibold"
            >
              <ChevronLeft size={15} /> Home
            </button>
            <span className="font-bold text-xs ml-2">System Specs</span>
          </div>
          <div className="p-4 space-y-4 overflow-y-auto">
            <div className="bg-slate-900 rounded-xl p-3 border border-white/10">
              <div className="w-10 h-10 bg-slate-800 rounded-full mx-auto mb-2 flex items-center justify-center">
                <User size={18} className="text-sky-400" />
              </div>
              <p className="text-center font-bold text-xs">{phone.name || 'Device'}</p>
              <p className="text-center text-[10px] text-slate-400 font-mono mt-0.5">
                {phone.os?.name || 'ZenOS 1.0'}
              </p>
            </div>

            <div className="bg-slate-900 rounded-xl overflow-hidden text-xs border border-white/10 font-mono">
              <div className="p-2.5 border-b border-white/5 flex justify-between">
                <span className="text-slate-400">Processor</span>
                <span>{phone.cpu?.name || 'SoC'}</span>
              </div>
              <div className="p-2.5 border-b border-white/5 flex justify-between">
                <span className="text-slate-400">Display</span>
                <span>{phone.display?.name || 'OLED'}</span>
              </div>
              <div className="p-2.5 flex justify-between">
                <span className="text-slate-400">Optics</span>
                <span>{phone.rearCamera?.lenses || 1}x Array</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Camera */}
      {screen === 'cam' && (
        <div className="flex-1 bg-black z-20 relative">
          <div className="absolute inset-3 rounded-xl border border-white/15 bg-slate-900 flex items-center justify-center">
            <p className="text-[10px] font-mono text-sky-400">OPTICAL SENSOR ACTIVE</p>
          </div>
          <div className="absolute top-5 inset-x-6 flex justify-between text-white/70">
            <Settings size={14} />
            <span className="text-[9px] font-mono bg-black/50 px-2 py-0.5 rounded">RAW HDR</span>
            <Bell size={14} />
          </div>
          <div className="absolute bottom-3 w-full h-20 flex items-center justify-center gap-6">
            <button
              onClick={() => setScreen('home')}
              className="px-2.5 py-1 rounded bg-slate-800 text-[10px] font-mono"
            >
              Exit
            </button>
            <button className="w-12 h-12 rounded-full border-2 border-white bg-white/20 active:scale-95 transition" />
            <button className="w-8 h-8 rounded-full bg-slate-800 border border-white/20 flex items-center justify-center">
              <RefreshCcw size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Other Built-in Apps */}
      {(screen === 'net' || screen === 'phone' || screen === 'msg' || screen === 'maps') && (
        <div className="flex-1 bg-slate-950 text-white z-20 flex flex-col">
          <div className="h-10 bg-slate-900 flex items-center justify-between px-3 border-b border-white/10">
            <button
              onClick={() => setScreen('home')}
              className="text-sky-400 flex items-center gap-1 text-xs font-semibold"
            >
              <ChevronLeft size={14} /> Home
            </button>
            <span className="text-[10px] font-mono uppercase text-slate-400">{screen}</span>
          </div>
          <div className="flex-1 p-4 flex flex-col items-center justify-center text-slate-400 gap-2 text-center">
            <Globe size={32} className="text-sky-400" />
            <p className="text-xs font-semibold text-white">
              Connected • Era {effectiveEra} Radio
            </p>
            <p className="text-[10px] text-slate-500">{phone.name} System Application</p>
          </div>
        </div>
      )}

      {/* Bottom Home Indicator */}
      <div
        className="absolute bottom-1.5 left-1/2 -translate-x-1/2 z-30 w-1/3 h-1 bg-white/40 rounded-full cursor-pointer hover:bg-white"
        onClick={() => (screen === 'home' ? exit() : setScreen('home'))}
      />
    </div>
  );
}