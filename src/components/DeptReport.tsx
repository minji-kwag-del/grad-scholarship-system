import React, { useState, useMemo } from "react";
import { ProfessorAllocation, Term } from "../types";
import { exportToCSV } from "../utils/csv";
import {
  Building2,
  FileSpreadsheet,
  TrendingUp,
  Award,
  Users2,
  BookmarkCheck
} from "lucide-react";

interface DeptReportProps {
  allocations: ProfessorAllocation[];
  terms: Term[];
  activeTermId: string;
  lockedDept?: string;
}

export default function DeptReport({ allocations, terms, activeTermId, lockedDept }: DeptReportProps) {
  // Find current active term details
  const activeTerm = useMemo(() => {
    return terms.find((t) => t.id === activeTermId);
  }, [terms, activeTermId]);

  // Extract departments from current active term allocations only
  const departments = useMemo(() => {
    const depts = new Set<string>();
    allocations
      .filter((a) => a.term_id === activeTermId)
      .forEach((a) => depts.add(a.dept_name));
    return Array.from(depts);
  }, [allocations, activeTermId]);

  // Selected department state (default to first available, lockedDept, or empty state)
  const [selectedDept, setSelectedDept] = useState<string>(lockedDept || departments[0] || "");

  // Fallback if department list updates and current selected is no longer there
  React.useEffect(() => {
    if (lockedDept) {
      setSelectedDept(lockedDept);
    } else if (departments.length > 0 && !departments.includes(selectedDept)) {
      setSelectedDept(departments[0]);
    }
  }, [departments, selectedDept, lockedDept]);

  // Filter allocations for selected department and selected term
  const deptAllocations = useMemo(() => {
    return allocations.filter((a) => a.term_id === activeTermId && a.dept_name === selectedDept);
  }, [allocations, activeTermId, selectedDept]);

  // Stats for the selected department
  const deptStats = useMemo(() => {
    const totalProfessors = deptAllocations.length;
    const totalStudents = deptAllocations.reduce((sum, a) => sum + a.student_count, 0);
    const totalAllocationRate = deptAllocations.reduce((sum, a) => sum + a.allocation_rate, 0);
    const qualifiedCount = deptAllocations.filter((a) => a.has_paper).length;
    const qualifiedRatio = totalProfessors > 0 ? Math.round((qualifiedCount / totalProfessors) * 100) : 0;
    
    // Convert percentage rate to full-time equivalent scholarships (e.g., 200% = 2.0 full-time slots)
    const fteScholarships = (totalAllocationRate / 100).toFixed(1);

    return {
      totalProfessors,
      totalStudents,
      totalAllocationRate,
      qualifiedCount,
      qualifiedRatio,
      fteScholarships
    };
  }, [deptAllocations]);

  // Export department CSV
  const handleExportDeptCSV = () => {
    if (deptAllocations.length === 0) {
      alert("배정 내역이 없습니다.");
      return;
    }
    const csv = exportToCSV(deptAllocations);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `장학배정결과_${selectedDept}_${activeTerm?.name || activeTermId}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header and Selector */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-50 text-crimson-600 rounded-2xl border border-slate-200/50">
            <Building2 className="w-5.5 h-5.5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-base sm:text-lg font-display">학과별 집계 및 임명 리포트</h3>
            <p className="text-xs font-semibold text-slate-400">각 학과 담당자가 조교 장학 임명 업무의 기초 증빙자료로 활용하는 리포트</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!lockedDept && (
            <>
              <label className="text-xs font-bold text-slate-500 whitespace-nowrap">소속 학과 선택:</label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-white border border-slate-200 text-slate-800 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15 cursor-pointer min-w-44 shadow-2xs"
              >
                {departments.length === 0 ? (
                  <option value="">등록된 학과 없음</option>
                ) : (
                  departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))
                )}
              </select>
            </>
          )}
          {lockedDept && (
            <div className="flex items-center gap-2 bg-crimson-50 border border-crimson-200/60 rounded-xl px-4 py-2">
              <Building2 className="w-4 h-4 text-crimson-500" />
              <span className="font-bold text-sm text-crimson-700">{lockedDept}</span>
            </div>
          )}
        </div>
      </div>

      {!selectedDept ? (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-12 text-center text-slate-400 font-bold text-sm">
          행정 대시보드에 학과 및 교원 데이터를 업로드해주셔야 학과별 조회가 가능합니다.
        </div>
      ) : (
        <>
          {/* 2. Department Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-all duration-300">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-1 tracking-wider font-display">소속 교원 총합</span>
                <span className="text-2xl font-black text-slate-950 font-display">{deptStats.totalProfessors}명</span>
              </div>
              <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl border border-slate-150">
                <Users2 className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-all duration-300">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-1 tracking-wider font-display">지도학생 합계</span>
                <span className="text-2xl font-black text-slate-950 font-display">{deptStats.totalStudents}명</span>
              </div>
              <div className="p-2.5 bg-slate-50 text-slate-500 rounded-xl border border-slate-150">
                <BookmarkCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-all duration-300">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-1 tracking-wider font-display">장학 총량 (비율 총합)</span>
                <span className="text-2xl font-black text-crimson-600 font-display">{deptStats.totalAllocationRate}%</span>
              </div>
              <div className="p-2.5 bg-crimson-50/50 text-crimson-600 rounded-xl border border-crimson-100/30">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 flex items-center justify-between hover:shadow-sm transition-all duration-300">
              <div>
                <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-1 tracking-wider font-display">논문실적 충족비율</span>
                <span className="text-2xl font-black text-slate-950 font-display">{deptStats.qualifiedRatio}%</span>
              </div>
              <div className="p-2.5 bg-emerald-50/50 text-emerald-600 rounded-xl border border-emerald-100/30">
                <Award className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* 3. Formal Print Recommendation and Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div>
              <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/55">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm font-display">소속 교원 상세 배정 내역</h4>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">{selectedDept} 소속 교원 리스트</p>
                  </div>
                  <button
                    onClick={handleExportDeptCSV}
                    className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer bg-white shadow-2xs"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    엑셀 다운로드
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/40 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                        <th className="py-3 px-4">사번</th>
                        <th className="py-3 px-4">성함</th>
                        <th className="py-3 px-4 text-center">논문실적(3년)</th>
                        <th className="py-3 px-4 text-center">지도학생 수</th>
                        <th className="py-3 px-4 text-center">교무위원</th>
                        <th className="py-3 px-4 text-right">배정 비율</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                      {deptAllocations.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-400 font-semibold">
                            해당 학기에 {selectedDept} 소속 교원 데이터가 없습니다.
                          </td>
                        </tr>
                      ) : (
                        deptAllocations.map((a) => (
                          <tr key={a.prof_id} className="hover:bg-slate-50/40 transition-colors">
                            <td className="py-3.5 px-4 font-mono text-slate-500 font-semibold">{a.prof_id}</td>
                            <td className="py-3.5 px-4 font-bold text-slate-800">{a.prof_name}</td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  a.has_paper
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100/50"
                                    : "bg-red-50 text-red-700 border border-red-100/50"
                                }`}
                              >
                                {a.has_paper ? "Y" : "N"}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center font-bold text-slate-600">{a.student_count}명</td>
                            <td className="py-3.5 px-4 text-center">
                              {a.is_committee ? (
                                <span className="inline-flex px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-crimson-50 text-crimson-700 border border-crimson-100/50">
                                  Y
                                </span>
                              ) : (
                                <span className="text-slate-300 font-semibold">N</span>
                              )}
                            </td>
                            <td className="py-3.5 px-4 text-right font-display">
                              <span
                                className={`font-bold ${
                                  a.allocation_rate > 0 ? "text-crimson-600" : "text-slate-400"
                                }`}
                              >
                                {a.allocation_rate}%
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 text-[11px] font-medium text-slate-400 leading-normal">
                💡 학과 소계 장학 수혜 비율은 각 교수님이 실제 추천 및 임명할 수 있는 장학금 가용 한도입니다 (예: 150% = 1.5명 전액 장학금 분량).
              </div>
          </div>
        </>
      )}
    </div>
  );
}
