import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff } from 'lucide-react';

interface IPhoneFrameProps {
  deviceTitle: string;
  appBadge: string;
  isOffline: boolean;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Photorealistic Xcode-style iPhone 17 Pro Simulator shell.
 * Automatically scales proportionally on shorter laptop screens so the ENTIRE
 * titanium hardware frame, black glass bezel, Dynamic Island, and bottom bezel
 * remain 100% visible with zero clipping at any desktop window size.
 */
export const IPhoneFrame: React.FC<IPhoneFrameProps> = ({
  deviceTitle,
  appBadge,
  isOffline,
  headerRight,
  children,
}) => {
  const PHONE_W = 418;
  const PHONE_H = 856;
  const CHROME_H = 72;

  const [scale, setScale] = useState(1);

  useEffect(() => {
    const computeScale = () => {
      const availH = window.innerHeight - CHROME_H;
      const availW = window.innerWidth - 32;
      const s = Math.min(1, availH / PHONE_H, availW / PHONE_W);
      setScale(Math.max(0.55, Number(s.toFixed(3))));
    };
    computeScale();
    window.addEventListener('resize', computeScale);
    return () => window.removeEventListener('resize', computeScale);
  }, []);

  const scaledW = Math.round(PHONE_W * scale);
  const scaledH = Math.round(PHONE_H * scale);

  return (
    <div className="flex flex-col items-center justify-center select-none">
      {/* Subtle Xcode Simulator window caption directly above the iPhone */}
      <div
        className="flex items-center justify-between gap-2 mb-3 px-2"
        style={{ width: `${Math.max(300, scaledW)}px` }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56]/90 border border-black/20" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E]/90 border border-black/20" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F]/90 border border-black/20" />
          </div>
          <span className="text-xs font-semibold tracking-tight text-slate-300 truncate ml-1">
            {deviceTitle}
          </span>
          <span className="rounded-full bg-white/10 border border-white/10 px-2 py-0.5 text-[10px] font-bold text-indigo-200 shrink-0">
            {appBadge}
          </span>
        </div>

        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      {/* Exact bounding box matching scaled phone dimensions so centering & spacing stay tight */}
      <div
        className="relative"
        style={{
          width: `${scaledW}px`,
          height: `${scaledH}px`,
        }}
      >
        <div
          className="iphone-titanium-frame origin-top-left"
          style={{
            width: `${PHONE_W}px`,
            height: `${PHONE_H}px`,
            transform: `scale(${scale})`,
          }}
        >
          {/* Left hardware buttons: Action button + Volume Up + Volume Down */}
          <div className="iphone-side-btn-left" style={{ top: '126px', height: '30px' }} />
          <div className="iphone-side-btn-left" style={{ top: '176px', height: '56px' }} />
          <div className="iphone-side-btn-left" style={{ top: '246px', height: '56px' }} />

          {/* Right hardware button: Power / Side button */}
          <div className="iphone-side-btn-right" style={{ top: '198px', height: '84px' }} />

          {/* Thick Glossy Black OLED Glass Bezel */}
          <div className="iphone-black-bezel">
            {/* Active iOS Display Surface */}
            <div className="iphone-oled-screen flex flex-col">
              {/* iOS Status Bar + Dynamic Island */}
              <div className="flex items-center justify-between px-7 pt-3 pb-2 bg-[#FAF7F2] shrink-0 z-20">
                <span className="text-[14px] font-semibold tracking-tight text-[#1A2645] w-16">
                  9:41
                </span>

                {/* Dynamic Island */}
                <div className="iphone-dynamic-island" aria-hidden="true">
                  <div className="w-10 h-1 rounded-full bg-white/[0.06]" />
                  <div className="iphone-camera-lens" />
                </div>

                {/* Cellular + Wi-Fi / Offline + Battery */}
                <div className="flex items-center justify-end gap-1.5 w-16 text-[#1A2645]">
                  {isOffline ? (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-800">
                      <WifiOff className="w-2.5 h-2.5" />
                      Off
                    </span>
                  ) : (
                    <>
                      {/* Crisp 4-bar cellular signal */}
                      <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor" aria-hidden="true">
                        <rect x="0" y="7.5" width="2.4" height="3.5" rx="0.8" />
                        <rect x="4" y="5.5" width="2.4" height="5.5" rx="0.8" />
                        <rect x="8" y="3" width="2.4" height="8" rx="0.8" />
                        <rect x="12" y="0.5" width="2.4" height="10.5" rx="0.8" />
                      </svg>
                      <Wifi className="w-3.5 h-3.5 stroke-[2.4]" />
                    </>
                  )}

                  {/* Authentic iOS battery */}
                  <div className="flex items-center gap-[1.5px]">
                    <div className="w-[23px] h-[12px] rounded-[3.5px] border-[1.2px] border-[#1A2645]/80 p-[1.5px] flex items-center">
                      <div className="w-full h-full rounded-[1.5px] bg-[#1A2645]" />
                    </div>
                    <div className="w-[1.5px] h-[4.5px] rounded-r bg-[#1A2645]/70" />
                  </div>
                </div>
              </div>

              {/* Active App Content */}
              <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden select-text">
                {children}
              </div>

              {/* iOS Bottom Home Indicator */}
              <div className="flex justify-center pt-1.5 pb-2 bg-white/95 shrink-0 z-20">
                <div className="w-[134px] h-[5px] rounded-full bg-[#1A2645]/25" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
