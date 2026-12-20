import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Sparkles, X } from 'lucide-react';

export interface TourStep {
  id: string;
  target: string;
  shortLabel: string;
  title: string;
  badge: string;
  description: string;
  tip: string;
  preferredSide?: 'top' | 'bottom' | 'left' | 'right';
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'header',
    target: 'header-banner',
    shortLabel: '안내·초기화',
    title: '상단 체험 안내 & 초기화 바',
    badge: '1단계 · 전체 안내',
    description:
      '이 체험관이 어떤 직업을 다루는지 알려주는 안내 영역입니다. 오른쪽의 "처음으로 (Reset)" 버튼을 누르면 모든 조명·팬·온도와 로그가 초기 상태로 되돌아갑니다.',
    tip: '언제든 상단의 "화면 설명" 버튼을 누르면 이 화살표 가이드를 다시 볼 수 있어요.',
    preferredSide: 'bottom',
  },
  {
    id: 'led',
    target: 'led-control',
    shortLabel: '스마트 조명',
    title: '스마트 조명 제어 (PIN 11 · PWM)',
    badge: '2단계 · 출력 제어',
    description:
      '전원(ON/OFF), 색상(전구색·주광색·경고등), 밝기(0~100%)를 조절하는 대시보드입니다. 조작할 때마다 아두이노의 11번(~11) PWM 핀으로 0~255 세기의 전기 신호를 보냅니다.',
    tip: '밝기 슬라이더를 움직여 오른쪽 아두이노 D11 핀과 LED 빛의 세기가 어떻게 변하는지 확인해 보세요.',
    preferredSide: 'right',
  },
  {
    id: 'fan',
    target: 'fan-control',
    shortLabel: '쿨링 팬',
    title: '스마트 쿨링 팬 제어 (PIN 9 · PWM)',
    badge: '3단계 · 모터 제어',
    description:
      '정지·약풍·중풍·강풍 4단계 버튼을 누르면 아두이노 9번(~9) 핀에서 PWM 신호를 출력해 DC 쿨링 팬 모터의 회전 속도를 실시간으로 바꿉니다.',
    tip: '단계가 올라갈수록 전선 위 전류 흐름과 팬 날개 회전 속도가 빨라집니다.',
    preferredSide: 'right',
  },
  {
    id: 'temp',
    target: 'temp-control',
    shortLabel: '자동 온도',
    title: '자동 온도 제어 모드 (PIN A0 · 센서 입력)',
    badge: '4단계 · 센서 & 자동화',
    description:
      '가상 온도 센서(18°C~35°C) 값을 조절하는 곳입니다. "자동 냉방 ON" 상태에서 온도가 28°C 이상으로 올라가면, MCU가 스스로 강풍(3)과 레드 경고등을 켭니다.',
    tip: '사람이 직접 누르지 않아도 센서 값에 따라 자동 동작하는 IoT 핵심 원리를 체험할 수 있습니다.',
    preferredSide: 'right',
  },
  {
    id: 'serial',
    target: 'serial-viewer',
    shortLabel: '시리얼 통신',
    title: '실시간 시리얼 통신 신호 뷰어 (UART)',
    badge: '5단계 · 데이터 통신',
    description:
      '왼쪽 웹 대시보드(TX: 송신)와 오른쪽 아두이노(RX: 수신)가 9600 bps 속도로 주고받는 실제 패킷(예: PIN11_PWM:204)을 실시간으로 보여줍니다.',
    tip: '버튼을 누를 때마다 새 통신 패킷이 맨 위에 기록됩니다.',
    preferredSide: 'right',
  },
  {
    id: 'arduino',
    target: 'arduino-board',
    shortLabel: '아두이노 보드',
    title: '아두이노 우노(Arduino Uno) 보드 & 핀 배선',
    badge: '6단계 · 마이크로컨트롤러',
    description:
      '두뇌 역할을 하는 MCU 보드입니다. 상단 디지털 핀(~11, ~9)과 하단 전원(5V, GND)·아날로그 입력 핀(A0), 그리고 통신할 때마다 깜빡이는 TX/RX LED를 확인할 수 있습니다.',
    tip: '제어한 장치와 연결된 핀 번호가 밝게 강조되며 점퍼 와이어로 연결됩니다.',
    preferredSide: 'left',
  },
  {
    id: 'hardware',
    target: 'hardware-modules',
    shortLabel: '가상 부품',
    title: '가상 하드웨어 부품 (LED · 쿨링 팬 · 온도 센서)',
    badge: '7단계 · 실제 하드웨어 반응',
    description:
      '아두이노 핀에 전선으로 연결된 전자 부품들입니다. 위에서부터 RGB 스마트 LED, DC 쿨링 팬 모터, DHT11 온도 센서가 실시간 신호에 맞춰 빛나고 회전하며 반응합니다.',
    tip: '전선 위를 흐르는 점선은 실제 전기 신호와 데이터의 이동 방향을 뜻합니다.',
    preferredSide: 'left',
  },
  {
    id: 'firmware',
    target: 'firmware-console',
    shortLabel: '펌웨어 로그',
    title: '임베디드 펌웨어 실행 로그 콘솔 (Arduino C++)',
    badge: '8단계 · 펌웨어 코드',
    description:
      '아두이노 내부에서 실행되는 C++ 코드(analogWrite, analogRead 등)가 어떤 핀에 어떤 값으로 명령을 내렸는지 한 줄씩 기록해 주는 개발자 콘솔입니다.',
    tip: '화면 조작이 실제 코드 한 줄로 어떻게 변환되는지 바로 비교해 보세요!',
    preferredSide: 'top',
  },
];

interface ScreenTourOverlayProps {
  onClose: () => void;
}

interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export const ScreenTourOverlay: React.FC<ScreenTourOverlayProps> = ({
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);
  const [cardSize, setCardSize] = useState({ width: 370, height: 260 });
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 720,
  });

  const cardRef = useRef<HTMLDivElement>(null);
  const step = TOUR_STEPS[stepIndex];

  const measureTarget = useCallback(() => {
    setViewport({ width: window.innerWidth, height: window.innerHeight });

    const el = document.querySelector(`[data-tour="${step.target}"]`);
    if (el) {
      const r = el.getBoundingClientRect();
      setTargetRect({
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      });
    } else {
      setTargetRect(null);
    }
  }, [step.target]);

  useLayoutEffect(() => {
    const raf = requestAnimationFrame(measureTarget);
    window.addEventListener('resize', measureTarget);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measureTarget);
    };
  }, [measureTarget]);

  useLayoutEffect(() => {
    if (!cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      setCardSize((prev) =>
        Math.abs(prev.width - r.width) > 2 || Math.abs(prev.height - r.height) > 2
          ? { width: r.width, height: r.height }
          : prev
      );
    }
  }, [stepIndex, viewport.width, viewport.height]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if (stepIndex < TOUR_STEPS.length - 1) {
          setStepIndex((i) => i + 1);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft') {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [stepIndex, onClose]);

  const vw = viewport.width;
  const vh = viewport.height;
  const pad = 8;
  const gap = 46; // Space for the arrow between card and spotlight

  const spotRect: Rect = targetRect
    ? {
        left: Math.max(4, targetRect.left - pad),
        top: Math.max(4, targetRect.top - pad),
        right: Math.min(vw - 4, targetRect.right + pad),
        bottom: Math.min(vh - 4, targetRect.bottom + pad),
        width: Math.min(vw - 8, targetRect.width + pad * 2),
        height: Math.min(vh - 8, targetRect.height + pad * 2),
      }
    : {
        left: vw / 2 - 120,
        top: vh / 2 - 60,
        right: vw / 2 + 120,
        bottom: vh / 2 + 60,
        width: 240,
        height: 120,
      };

  const cw = Math.min(380, vw - 32);
  const ch = cardSize.height;

  // Determine placement side
  const spaceRight = vw - spotRect.right;
  const spaceLeft = spotRect.left;
  const spaceBottom = vh - spotRect.bottom;
  const spaceTop = spotRect.top;

  type Side = 'top' | 'bottom' | 'left' | 'right';
  const fits = (side: Side) => {
    if (side === 'right') return spaceRight >= cw + gap + 16;
    if (side === 'left') return spaceLeft >= cw + gap + 16;
    if (side === 'bottom') return spaceBottom >= ch + gap + 16;
    return spaceTop >= ch + gap + 16;
  };

  let side: Side = step.preferredSide ?? 'right';
  if (!fits(side)) {
    const candidates: Side[] = ['right', 'left', 'bottom', 'top'];
    const best = candidates.find(fits);
    if (best) {
      side = best;
    } else {
      // Pick side with largest available space
      const spaces: Record<Side, number> = {
        right: spaceRight,
        left: spaceLeft,
        bottom: spaceBottom,
        top: spaceTop,
      };
      side = (Object.keys(spaces) as Side[]).sort((a, b) => spaces[b] - spaces[a])[0];
    }
  }

  let cardLeft = 16;
  let cardTop = 16;

  if (side === 'right') {
    cardLeft = spotRect.right + gap;
    cardTop = spotRect.top + spotRect.height / 2 - ch / 2;
  } else if (side === 'left') {
    cardLeft = spotRect.left - cw - gap;
    cardTop = spotRect.top + spotRect.height / 2 - ch / 2;
  } else if (side === 'bottom') {
    cardLeft = spotRect.left + spotRect.width / 2 - cw / 2;
    cardTop = spotRect.bottom + gap;
  } else {
    cardLeft = spotRect.left + spotRect.width / 2 - cw / 2;
    cardTop = spotRect.top - ch - gap;
  }

  // Clamp card inside viewport
  cardLeft = Math.max(16, Math.min(vw - cw - 16, cardLeft));
  cardTop = Math.max(16, Math.min(vh - ch - 16, cardTop));

  // Compute arrow start (from card) and end (pointing to spotlight border)
  const cardCenterX = cardLeft + cw / 2;
  const cardCenterY = cardTop + ch / 2;
  const spotCenterX = spotRect.left + spotRect.width / 2;
  const spotCenterY = spotRect.top + spotRect.height / 2;

  let startX = cardCenterX;
  let startY = cardCenterY;
  let endX = spotCenterX;
  let endY = spotCenterY;

  if (side === 'right') {
    startX = cardLeft;
    startY = Math.max(cardTop + 28, Math.min(cardTop + ch - 28, spotCenterY));
    endX = spotRect.right + 6;
    endY = Math.max(spotRect.top + 20, Math.min(spotRect.bottom - 20, startY));
  } else if (side === 'left') {
    startX = cardLeft + cw;
    startY = Math.max(cardTop + 28, Math.min(cardTop + ch - 28, spotCenterY));
    endX = spotRect.left - 6;
    endY = Math.max(spotRect.top + 20, Math.min(spotRect.bottom - 20, startY));
  } else if (side === 'bottom') {
    startX = Math.max(cardLeft + 36, Math.min(cardLeft + cw - 36, spotCenterX));
    startY = cardTop;
    endX = Math.max(spotRect.left + 24, Math.min(spotRect.right - 24, startX));
    endY = spotRect.bottom + 6;
  } else {
    startX = Math.max(cardLeft + 36, Math.min(cardLeft + cw - 36, spotCenterX));
    startY = cardTop + ch;
    endX = Math.max(spotRect.left + 24, Math.min(spotRect.right - 24, startX));
    endY = spotRect.top - 6;
  }

  // Smooth curved Bezier control points
  const dx = endX - startX;
  const dy = endY - startY;
  let c1x = startX;
  let c1y = startY;
  let c2x = endX;
  let c2y = endY;

  if (side === 'left' || side === 'right') {
    c1x = startX + dx * 0.5;
    c1y = startY;
    c2x = endX - dx * 0.45;
    c2y = endY;
  } else {
    c1x = startX;
    c1y = startY + dy * 0.5;
    c2x = endX;
    c2y = endY - dy * 0.45;
  }

  const arrowPath = `M ${startX} ${startY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${endY}`;

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 select-none"
      role="dialog"
      aria-modal="true"
      aria-label="화면 구성 화살표 가이드"
    >
      {/* Fullscreen SVG Backdrop with Spotlight Cutout & Animated Arrow */}
      <svg
        width={vw}
        height={vh}
        className="fixed inset-0 pointer-events-none"
      >
        <defs>
          <mask id="tour-spotlight-mask">
            <rect x="0" y="0" width={vw} height={vh} fill="white" />
            <rect
              x={spotRect.left}
              y={spotRect.top}
              width={spotRect.width}
              height={spotRect.height}
              rx="14"
              fill="black"
            />
          </mask>
          <marker
            id="tour-arrowhead"
            markerWidth="12"
            markerHeight="12"
            refX="9"
            refY="6"
            orient="auto"
          >
            <path d="M 1 1 L 11 6 L 1 11 L 3.5 6 Z" fill="#facc15" />
          </marker>
          <filter id="tour-arrow-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="4" floodColor="#000000" floodOpacity="0.6" />
          </filter>
        </defs>

        {/* Dimmed overlay outside the spotlight */}
        <rect
          x="0"
          y="0"
          width={vw}
          height={vh}
          fill="rgba(15, 23, 42, 0.68)"
          mask="url(#tour-spotlight-mask)"
        />

        {/* Glowing highlight ring around the target element */}
        <rect
          x={spotRect.left}
          y={spotRect.top}
          width={spotRect.width}
          height={spotRect.height}
          rx="14"
          fill="none"
          stroke="#facc15"
          strokeWidth="3"
          strokeDasharray="8 4"
          className="tour-ring-pulse"
        />

        {/* Arrow Connector from Explanation Card -> Target Element */}
        <g filter="url(#tour-arrow-glow)">
          {/* Outer dark outline for crisp contrast */}
          <path
            d={arrowPath}
            fill="none"
            stroke="#0f172a"
            strokeWidth="7"
            strokeLinecap="round"
            opacity="0.55"
          />
          {/* Bright yellow arrow shaft */}
          <path
            d={arrowPath}
            fill="none"
            stroke="#facc15"
            strokeWidth="3.8"
            strokeLinecap="round"
            markerEnd="url(#tour-arrowhead)"
          />
          {/* Origin dot at card edge */}
          <circle cx={startX} cy={startY} r="5" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
        </g>
      </svg>

      {/* Clickable backdrop layer to dismiss if desired? Better keep focus on buttons, or allow click on dimmed area? Let's keep explicit Skip/Close so kids at booth don't accidentally dismiss on first tap */}
      <div
        ref={cardRef}
        style={{
          width: cw,
          left: cardLeft,
          top: cardTop,
        }}
        className="fixed z-50 bg-white rounded-2xl border-2 border-amber-400 shadow-2xl p-4 flex flex-col gap-3 transition-all duration-200"
      >
        {/* Top Row: Step Badge + Close */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[11px] font-extrabold">
              <Compass className="w-3.5 h-3.5" />
              {step.badge}
            </span>
            <span className="text-[11px] font-mono font-bold text-slate-400">
              {stepIndex + 1} / {TOUR_STEPS.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            title="가이드 닫기 (ESC)"
          >
            <span>건너뛰기</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="text-[15px] font-extrabold text-slate-900 tracking-tight mb-1">
            {step.title}
          </h3>
          <p className="text-[12.5px] text-slate-600 leading-relaxed">
            {step.description}
          </p>
        </div>

        {/* Tip Box */}
        <div className="px-2.5 py-2 rounded-xl bg-blue-50 border border-blue-100 flex items-start gap-2 text-[11.5px] text-blue-800 leading-snug">
          <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
          <span>{step.tip}</span>
        </div>

        {/* Quick Step Jump Pills */}
        <div className="flex flex-wrap gap-1 pt-0.5">
          {TOUR_STEPS.map((s, idx) => {
            const active = idx === stepIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setStepIndex(idx)}
                className={`px-2 py-0.5 rounded-md text-[10.5px] font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-amber-300 shadow-2xs'
                    : idx < stepIndex
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                }`}
              >
                {idx + 1}. {s.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between pt-1 border-t border-slate-100">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isFirst
                ? 'text-slate-300 cursor-not-allowed'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            이전
          </button>

          {isLast ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-extrabold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-sm cursor-pointer"
            >
              체험 시작하기
              <Sparkles className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-extrabold text-slate-950 bg-amber-400 hover:bg-amber-500 shadow-xs cursor-pointer"
            >
              다음 설명
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
