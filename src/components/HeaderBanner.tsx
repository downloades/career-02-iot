import React from 'react';
import { Cpu, Plug, RotateCcw, Unplug, Sparkles } from 'lucide-react';
import type { SerialConnectionStatus } from '../types/iot';

interface HeaderBannerProps {
  connectionStatus: SerialConnectionStatus;
  serialError: string | null;
  onConnectToggle: () => void;
  onReset: () => void;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  connectionStatus,
  serialError,
  onConnectToggle,
  onReset,
}) => {
  const isConnected = connectionStatus === 'connected';
  const isConnecting = connectionStatus === 'connecting';

  return (
    <header className="shrink-0">
      {/* Top Header */}
      <div className="h-14 px-5 bg-white border-b border-slate-200 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-600 text-white text-xs font-bold tracking-tight shadow-xs shrink-0">
            <Cpu className="w-3.5 h-3.5" />
            코드온 진로 체험관
          </span>
          <h1 className="text-lg font-extrabold text-slate-900 tracking-tight truncate">
            PC 2. 임베디드 &amp; IoT 개발자{' '}
            <span className="font-semibold text-slate-500 text-base">
              (Embedded &amp; IoT)
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Simulator / Connected Status Badge */}
          {isConnected ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              실물 아두이노 연결됨 (9600 baud)
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              가상 시뮬레이터 모드
            </span>
          )}

          {serialError && (
            <span
              title={serialError}
              className="hidden xl:inline-flex items-center px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium max-w-64 truncate"
            >
              {serialError}
            </span>
          )}

          {/* Secondary Button: Arduino USB Connect */}
          <button
            type="button"
            onClick={onConnectToggle}
            disabled={isConnecting}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
              isConnected
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300 shadow-2xs'
            } disabled:opacity-60`}
          >
            {isConnected ? (
              <>
                <Unplug className="w-3.5 h-3.5" />
                USB 연결 해제
              </>
            ) : (
              <>
                <Plug className="w-3.5 h-3.5 text-blue-600" />
                {isConnecting ? '연결 중...' : '🔌 아두이노 USB 연결'}
              </>
            )}
          </button>

          {/* Primary Button: Reset */}
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            처음으로 (Reset)
          </button>
        </div>
      </div>

      {/* Top 2-line Core Guide Banner */}
      <div className="px-5 py-2 bg-gradient-to-r from-blue-50 via-indigo-50/60 to-slate-50 border-b border-blue-100 flex flex-col gap-0.5 text-[13px] leading-snug">
        <div className="flex items-center gap-2 text-slate-700">
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-600 text-white text-[11px] font-bold shrink-0">
            이 직업은?
          </span>
          <span>
            소프트웨어 코드로 마이크로컨트롤러(MCU)의 핀 신호를 제어해 현실의 전자
            부품(LED, 모터, 센서)을 움직입니다.
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-600 text-white text-[11px] font-bold shrink-0">
            <Sparkles className="w-3 h-3" />
            직접 해보기
          </span>
          <span>
            왼쪽 웹 대시보드에서 장치를 조작하면, 오른쪽{' '}
            <strong className="text-indigo-700 font-bold">
              아두이노 우노(Arduino Uno)의 몇 번 핀에 신호가 꽂혀 부품이 작동하는지
            </strong>{' '}
            실시간 배선도로 확인하세요!
          </span>
        </div>
      </div>
    </header>
  );
};
