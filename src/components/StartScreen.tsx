import React from 'react';
import {
  ArrowRight,
  Cpu,
  Fan,
  Lightbulb,
  Play,
  Radio,
  Sparkles,
  Terminal,
  Thermometer,
} from 'lucide-react';

interface StartScreenProps {
  onStart: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white flex items-center justify-center p-6 relative select-none">
      {/* Subtle Background Grid & Glow */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(148,163,184,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(148,163,184,0.2) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-blue-600/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />

      {/* Main Card */}
      <div className="relative z-10 w-full max-w-4xl bg-slate-900/80 backdrop-blur-md border border-slate-700/80 rounded-3xl shadow-2xl p-8 md:p-10 flex flex-col gap-7">
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-extrabold tracking-tight shadow-sm">
              <Cpu className="w-4 h-4" />
              코드온 진로 체험관
            </span>
            <span className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold">
              PC 2 · 임베디드 &amp; IoT
            </span>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            가상 아두이노 시뮬레이터 준비 완료
          </span>
        </div>

        {/* Hero Title & Subtitle */}
        <div className="space-y-3">
          <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white leading-tight">
            임베디드 &amp; IoT 개발자 체험
            <span className="block text-lg md:text-xl font-semibold text-blue-300 mt-1">
              Embedded &amp; IoT Developer Experience
            </span>
          </h1>
          <p className="text-sm md:text-base text-slate-300 leading-relaxed max-w-2xl">
            우리가 쓰는 스마트 조명, 에어컨, 자동 냉방 시스템은 어떻게 움직일까요?{' '}
            <strong className="text-white font-bold">
              소프트웨어 코드로 마이크로컨트롤러(Arduino Uno)의 핀 신호를 제어해
            </strong>{' '}
            현실의 전자 부품을 움직이는 원리를 직접 체험해 보세요!
          </p>
        </div>

        {/* 3 Feature Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <Lightbulb className="w-4.5 h-4.5" />
              </div>
              <span className="text-sm font-bold text-white">1. 스마트홈 제어</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              웹 대시보드에서 <strong className="text-amber-300">LED 조명</strong>,{' '}
              <strong className="text-sky-300">쿨링 팬</strong>,{' '}
              <strong className="text-emerald-300">온도 센서</strong>를 직접 조작합니다.
            </p>
          </div>

          <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-300 flex items-center justify-center">
                <Fan className="w-4.5 h-4.5" />
              </div>
              <span className="text-sm font-bold text-white">2. 실시간 회로 반응</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              아두이노 우노의 <strong className="text-white">D11 · D9 · A0 핀</strong>으로
              전기 신호가 흐르며 부품이 즉시 반응합니다.
            </p>
          </div>

          <div className="bg-slate-800/70 border border-slate-700/80 rounded-2xl p-4 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
                <Terminal className="w-4.5 h-4.5" />
              </div>
              <span className="text-sm font-bold text-white">3. 통신 &amp; 코드 확인</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                <Radio className="w-3 h-3" /> UART 패킷
              </span>
              과{' '}
              <span className="inline-flex items-center gap-1 text-sky-300 font-semibold">
                <Thermometer className="w-3 h-3" /> Arduino C++ 로그
              </span>
              가 실시간으로 기록됩니다.
            </p>
          </div>
        </div>

        {/* Bottom CTA Row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              시작하면 <strong className="text-amber-300">화살표 화면 설명</strong>이
              자동으로 안내해 드립니다.
            </span>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl text-base font-extrabold text-slate-950 bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 hover:from-amber-400 hover:to-orange-500 shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all cursor-pointer"
          >
            <Play className="w-5 h-5 fill-slate-950" />
            체험 시작하기
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
