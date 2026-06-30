import React from "react";
import { RuleConfig } from "../types";
import { DEFAULT_RULES } from "../mockData";
import { Settings, RefreshCw, Info } from "lucide-react";

interface RuleSettingsProps {
  rules: RuleConfig;
  onRulesChange: (newRules: RuleConfig) => void;
}

export default function RuleSettings({ rules, onRulesChange }: RuleSettingsProps) {
  const handleChange = (key: keyof RuleConfig, value: any) => {
    onRulesChange({
      ...rules,
      [key]: value
    });
  };

  const handleReset = () => {
    onRulesChange({ ...DEFAULT_RULES });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6">
      <div className="flex items-center justify-between mb-5 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-3 bg-slate-50 text-slate-800 rounded-2xl border border-slate-200/50">
            <Settings className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg font-display">배정 기준 설정 (Rule Engine)</h3>
            <p className="text-xs font-semibold text-slate-400">배정 요율 및 우대 가산 가이드라인 설정</p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer bg-white shadow-2xs"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          기본값 초기화
        </button>
      </div>

      <div className="space-y-6">
        {/* 1단계: 논문 자격 규정 */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-display">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            1단계: 자격 충족 규정 (논문실적 필수)
          </h4>
          <div className="bg-red-50/10 rounded-2xl p-4 border border-red-100 space-y-2">
            <div className="flex items-start gap-3">
              <span className="text-red-600 font-bold mt-0.5">⚠️</span>
              <div>
                <span className="text-xs font-black text-red-900 block font-display">
                  논문실적 미충족 시 배정 제외 (Strict Rule)
                </span>
                <p className="text-[11px] text-red-700/80 mt-1 leading-relaxed font-semibold">
                  최근 3년간 논문실적이 &apos;N&apos;인 경우, 그 어떠한 경우(교무위원 여부 포함)에도 조교를 배정하지 않습니다. 오직 논문실적이 &apos;Y&apos;인 교원만 다음 단계의 배정 요율을 적용받습니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 2단계: 학생 수별 차등 배정 비율 */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-display">
            <span className="w-1.5 h-1.5 rounded-full bg-crimson-500"></span>
            2단계: 지도학생 수에 따른 배정 요율 (%)
          </h4>
          <div className="grid grid-cols-2 gap-3.5">
            <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-3.5 flex flex-col justify-between">
              <label className="text-xs font-extrabold text-slate-600 mb-2 block">1명 지도 시</label>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">기본: 50%</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="300"
                    step="10"
                    value={rules.rateFor1Student}
                    onChange={(e) => handleChange("rateFor1Student", parseInt(e.target.value, 10) || 0)}
                    className="w-14 text-right border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15"
                  />
                  <span className="text-xs font-extrabold text-slate-500">%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-3.5 flex flex-col justify-between">
              <label className="text-xs font-extrabold text-slate-600 mb-2 block">2명 지도 시</label>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">기본: 100%</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="300"
                    step="10"
                    value={rules.rateFor2Students}
                    onChange={(e) => handleChange("rateFor2Students", parseInt(e.target.value, 10) || 0)}
                    className="w-14 text-right border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15"
                  />
                  <span className="text-xs font-extrabold text-slate-500">%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-3.5 flex flex-col justify-between">
              <label className="text-xs font-extrabold text-slate-600 mb-2 block">3명 지도 시</label>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">기본: 150%</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="300"
                    step="10"
                    value={rules.rateFor3Students}
                    onChange={(e) => handleChange("rateFor3Students", parseInt(e.target.value, 10) || 0)}
                    className="w-14 text-right border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15"
                  />
                  <span className="text-xs font-extrabold text-slate-500">%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-3.5 flex flex-col justify-between">
              <label className="text-xs font-extrabold text-slate-600 mb-2 block">4명 이상 지도 시</label>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-slate-400">기본: 200%</span>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min="0"
                    max="300"
                    step="10"
                    value={rules.rateFor4OrMoreStudents}
                    onChange={(e) => handleChange("rateFor4OrMoreStudents", parseInt(e.target.value, 10) || 0)}
                    className="w-14 text-right border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15"
                  />
                  <span className="text-xs font-extrabold text-slate-500">%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3단계: 교무위원 예외 배정 */}
        <div>
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5 font-display">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            3단계: 교무위원 예외 배정 (최소 보장)
          </h4>
          <div className="bg-emerald-50/20 rounded-2xl p-4 border border-emerald-100/50 space-y-3">
            <div className="flex items-start gap-2.5">
              <span className="text-emerald-600 font-bold text-xs mt-0.5">ℹ️</span>
              <div>
                <span className="text-xs font-bold text-emerald-950 block">지도학생 0명~1명인 교무위원 우대</span>
                <p className="text-[11px] text-slate-500 font-semibold mt-1 leading-relaxed">
                  논문실적(Y)을 보유한 교무위원 중, 지도하는 대학원생 수가 0명이거나 1명인 경우에는 원활한 행정 업무 보조를 위해 기본 요율에 상관없이 무조건 <strong className="text-crimson-600 font-extrabold">100%</strong>를 특별 배정합니다.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 헬프 센터 / 정보성 가이드 */}
        <div className="flex items-start gap-2 bg-slate-50 rounded-2xl p-3.5 border border-slate-200/60">
          <Info className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
          <p className="text-[11px] text-slate-500 font-medium leading-normal">
            설정된 배정 기준은 데이터를 신규 등록하거나, 일괄 업데이트 또는 <strong>&quot;현 기준 전수 재계산&quot;</strong> 실행 시 모든 교원 배정에 즉시 반영됩니다.
          </p>
        </div>
      </div>
    </div>
  );
}
