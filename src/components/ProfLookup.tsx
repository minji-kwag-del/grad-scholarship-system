import React, { useState, useMemo } from "react";
import { ProfessorAllocation, Term } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Search, GraduationCap, FileCheck, Landmark, ShieldCheck, Mail, Phone, Lock } from "lucide-react";

interface ProfLookupProps {
  allocations: ProfessorAllocation[];
  terms: Term[];
}

export default function ProfLookup({ allocations, terms }: ProfLookupProps) {
  const [profId, setProfId] = useState("");
  const [profName, setProfName] = useState("");
  const [selectedTermId, setSelectedTermId] = useState("");
  const [searched, setSearched] = useState(false);
  const [result, setResult] = useState<ProfessorAllocation | null>(null);

  // Default to active term or first term
  React.useEffect(() => {
    const active = terms.find((t) => t.isActive);
    if (active) {
      setSelectedTermId(active.id);
    } else if (terms.length > 0) {
      setSelectedTermId(terms[0].id);
    }
  }, [terms]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profId.trim() || !profName.trim()) return;

    // Direct search matching 사번 (prof_id) and 성함 (prof_name)
    const match = allocations.find(
      (a) =>
        a.term_id === selectedTermId &&
        a.prof_id.trim().toLowerCase() === profId.trim().toLowerCase() &&
        a.prof_name.trim() === profName.trim()
    );

    setResult(match || null);
    setSearched(true);
  };

  const selectedTermName = useMemo(() => {
    return terms.find((t) => t.id === selectedTermId)?.name || "해당 학기";
  }, [terms, selectedTermId]);

  const handleReset = () => {
    setProfId("");
    setProfName("");
    setSearched(false);
    setResult(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* 1. Header Information */}
      <div className="text-center space-y-2 mb-2">
        <h3 className="font-bold text-slate-800 text-2xl tracking-tight">개별 교원 장학 배정결과 조회</h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto leading-normal">
          사번과 성함을 입력해 본인의 당해 학기 연구조교 장학 배정 비율 및 상세 산출 내역을 확인하세요.
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!searched ? (
          <motion.div
            key="search-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 space-y-6"
          >
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-1">
              <div className="p-2.5 bg-slate-50 text-slate-700 rounded-xl">
                <Lock className="w-5 h-5 text-crimson-500" />
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 text-sm">보안 간이 인증</h4>
                <p className="text-xs text-slate-400">교원 비밀정보 보호를 위해 소속 사번과 성함 대조를 통해 조회됩니다.</p>
              </div>
            </div>

            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">조회 대상 학기</label>
                  <select
                    value={selectedTermId}
                    onChange={(e) => setSelectedTermId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-4 py-3 text-sm font-semibold focus:outline-hidden focus:ring-1 focus:ring-slate-400 cursor-pointer"
                  >
                    {terms.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500">교원 사번 (Faculty ID)</label>
                  <input
                    type="text"
                    required
                    placeholder="예: P1001"
                    value={profId}
                    onChange={(e) => setProfId(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 placeholder-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-400 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500">교원 성함 (Full Name)</label>
                <input
                  type="text"
                  required
                  placeholder="예: 홍길동"
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-semibold text-slate-800 placeholder-slate-300 focus:outline-hidden focus:ring-1 focus:ring-slate-400"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-xs flex items-center justify-center gap-2 mt-2 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                배정 결과 조회하기
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="search-result"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 25 }}
            className="space-y-6"
          >
            {result ? (
              /* GORGEOUS RESULT CARD */
              <div className="bg-white rounded-3xl border border-slate-100 shadow-lg p-8 relative overflow-hidden space-y-6">
                {/* Decorative Elements */}
                <div className="absolute right-0 top-0 w-32 h-32 bg-crimson-50/30 rounded-full -mr-12 -mt-12 pointer-events-none"></div>
                <div className="absolute left-0 bottom-0 w-24 h-24 bg-emerald-50/20 rounded-full -ml-8 -mb-8 pointer-events-none"></div>

                <div className="text-center space-y-2 border-b border-slate-50 pb-5">
                  <span className="px-3 py-1 bg-crimson-50 text-crimson-700 font-semibold rounded-full text-xs">
                    {result.term_id} 배정 공시
                  </span>
                  <h4 className="font-bold text-slate-800 text-lg">연구조교 장학금 배정 통보서</h4>
                </div>

                {/* Main Allocation Display */}
                <div className="bg-slate-50/50 rounded-2xl p-6 text-center space-y-4 border border-slate-100">
                  <p className="text-sm text-slate-500 font-medium">
                    <strong className="text-slate-800 font-semibold text-base">{result.prof_name}</strong> 교수님 귀하
                  </p>

                  <div className="space-y-1">
                    <p className="text-xs text-slate-400">연구조교 최종 장학배정 비율</p>
                    <p className="text-5xl font-extrabold text-crimson-600 tracking-tight">
                      {result.allocation_rate}%
                    </p>
                  </div>

                  <p className="text-xs font-bold text-slate-700 leading-relaxed max-w-md mx-auto">
                    &quot;교수님은 [{selectedTermName}] 연구조교 [{result.allocation_rate}%] 배정되었습니다.&quot;
                  </p>
                </div>

                {/* Core Calculation Criteria Grid */}
                <div className="space-y-3">
                  <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider">배정 요율 정밀 근거</h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-slate-50/30 border border-slate-100 rounded-xl p-3.5 flex items-start gap-2.5">
                      <FileCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">3개년 논문실적</span>
                        <span className="text-xs font-bold text-slate-700">
                          {result.has_paper ? "충족 (Y)" : "미충족 (N)"}
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-50/30 border border-slate-100 rounded-xl p-3.5 flex items-start gap-2.5">
                      <GraduationCap className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">지도학생 수</span>
                        <span className="text-xs font-bold text-slate-700">
                          {result.student_count}명 배정 대상
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-50/30 border border-slate-100 rounded-xl p-3.5 flex items-start gap-2.5">
                      <Landmark className="w-4 h-4 text-crimson-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold block">교무위원 직책</span>
                        <span className="text-xs font-bold text-slate-700">
                          {result.is_committee ? "소속 (Y)" : "대상 아님 (N)"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Guidance Footer */}
                <div className="border-t border-slate-50 pt-5 space-y-2.5 text-xs text-slate-400 leading-normal">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="font-medium text-slate-500">본 정보는 소속 규정에 의해 산출된 무오류 정밀 연산 자료입니다.</span>
                  </div>
                  <p className="pl-5">
                    산출 요율에 이의가 있거나 지도학생 수 변동에 따른 배정 조정이 긴급한 경우, 각 소속 단과대학 행정실 또는 일반대학원 장학지원과에 심사 수정안을 요청하십시오.
                  </p>
                </div>

                {/* Reset button */}
                <div className="pt-2 text-center">
                  <button
                    onClick={handleReset}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-800 border border-slate-200 hover:border-slate-300 rounded-lg px-4 py-2 transition-colors cursor-pointer"
                  >
                    이전 화면으로 (새 조회)
                  </button>
                </div>
              </div>
            ) : (
              /* FAILURE (NOT FOUND) CARD */
              <div className="bg-white rounded-3xl border border-red-50/50 shadow-md p-8 text-center space-y-6">
                <div className="inline-flex p-3 bg-red-50 text-red-500 rounded-full">
                  <Search className="w-6 h-6" />
                </div>

                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800 text-lg">배정 내역을 찾을 수 없습니다</h4>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto">
                    입력하신 사번(<strong className="text-slate-600 font-semibold">{profId}</strong>) 또는 성함(
                    <strong className="text-slate-600 font-semibold">{profName}</strong>)이 {selectedTermName} 배정 명단에 존재하지 않거나 일치하지 않습니다.
                  </p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 text-xs text-slate-500 text-left space-y-2.5 max-w-md mx-auto">
                  <p className="font-semibold text-slate-700">체크리스트:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    <li>학기 연도가 이번 학기 규정에 적합한지 확인하세요.</li>
                    <li>대소문자 구분을 확인하세요 (예: p1001 대신 P1001).</li>
                    <li>행정팀에서 아직 당해 학기 엑셀 데이터를 최종 공시 완료하지 않았을 수 있습니다.</li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                  <button
                    onClick={handleReset}
                    className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
                  >
                    다시 시도하기
                  </button>
                  <a
                    href="mailto:grad-scholarship@university.ac.kr"
                    className="w-full sm:w-auto flex items-center justify-center gap-1.5 border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold px-4 py-2.5 rounded-xl"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    장학팀 메일 문의
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Help Desk widget */}
      <div className="bg-slate-50/50 rounded-2xl border border-slate-100 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-0.5">
          <p className="font-semibold text-slate-700">대학원 장학지원 헬프데스크</p>
          <p className="text-slate-400">교직원 배정 산출 규칙 및 행정 연동 긴급 기술지원</p>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-500 font-medium">
          <span className="flex items-center gap-1">
            <Phone className="w-3.5 h-3.5 text-slate-400" />
            02-3290-1350
          </span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5 text-slate-400" />
            grad-scholarship@korea.ac.kr
          </span>
        </div>
      </div>
    </div>
  );
}
