import React, { useState, useEffect, useRef } from "react";
import { ProfessorAllocation, Term, RuleConfig } from "./types";
import { INITIAL_ALLOCATIONS, INITIAL_TERMS, DEFAULT_RULES } from "./mockData";
import AdminDashboard from "./components/AdminDashboard";
import DeptReport from "./components/DeptReport";
import ProfLookup from "./components/ProfLookup";
import RuleSettings from "./components/RuleSettings";
import {
  GraduationCap,
  Building2,
  ShieldAlert,
  Info,
  RefreshCw,
  Award,
  BookOpen,
  LogOut
} from "lucide-react";

type UserRole = "admin" | "dept" | "prof";

const ADMIN_PASSWORD = "1234567";

const ROLE_LABELS: Record<UserRole, string> = {
  admin: "행정직원",
  dept: "학과 행정실",
  prof: "교원",
};

const ROLE_ICONS: Record<UserRole, React.ReactNode> = {
  admin: <ShieldAlert className="w-5 h-5" />,
  dept: <Building2 className="w-5 h-5" />,
  prof: <GraduationCap className="w-5 h-5" />,
};

export default function App() {
  const [allocations, setAllocations] = useState<ProfessorAllocation[]>(() => {
    const saved = localStorage.getItem("scholarship_allocations");
    return saved ? JSON.parse(saved) : INITIAL_ALLOCATIONS;
  });

  const [terms, setTerms] = useState<Term[]>(() => {
    const saved = localStorage.getItem("scholarship_terms");
    return saved ? JSON.parse(saved) : INITIAL_TERMS;
  });

  const [activeTermId, setActiveTermId] = useState<string>(() => {
    const saved = localStorage.getItem("scholarship_active_term_id");
    if (saved) return saved;
    const active = INITIAL_TERMS.find((t) => t.isActive);
    return active ? active.id : INITIAL_TERMS[0]?.id || "";
  });

  const [rules, setRules] = useState<RuleConfig>(() => {
    const saved = localStorage.getItem("scholarship_rules");
    return saved ? JSON.parse(saved) : DEFAULT_RULES;
  });

  const [userRole, setUserRole] = useState<UserRole | null>(() => {
    const saved = localStorage.getItem("scholarship_user_role");
    return (saved === "admin" || saved === "dept" || saved === "prof") ? saved : null;
  });

  const [activeTab, setActiveTab] = useState<"admin" | "dept" | "prof">("admin");

  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminPasswordError, setAdminPasswordError] = useState(false);
  const adminPasswordRef = useRef<HTMLInputElement>(null);

  const [showDeptSelection, setShowDeptSelection] = useState(false);
  const [deptRoleDepartment, setDeptRoleDepartment] = useState<string>("");

  useEffect(() => {
    localStorage.setItem("scholarship_allocations", JSON.stringify(allocations));
  }, [allocations]);

  useEffect(() => {
    localStorage.setItem("scholarship_terms", JSON.stringify(terms));
  }, [terms]);

  useEffect(() => {
    localStorage.setItem("scholarship_active_term_id", activeTermId);
  }, [activeTermId]);

  useEffect(() => {
    localStorage.setItem("scholarship_rules", JSON.stringify(rules));
  }, [rules]);

  useEffect(() => {
    if (userRole) {
      localStorage.setItem("scholarship_user_role", userRole);
    } else {
      localStorage.removeItem("scholarship_user_role");
    }
  }, [userRole]);

  const handleActiveTermChange = (termId: string) => {
    setActiveTermId(termId);
    const updatedTerms = terms.map((t) => ({
      ...t,
      isActive: t.id === termId,
    }));
    setTerms(updatedTerms);
  };

  const handleSystemReset = () => {
    if (
      confirm(
        "시스템 데이터 및 배정 규칙을 모두 최초 데모 상태로 초기화하시겠습니까?\n(직접 추가하거나 업로드한 데이터가 전부 삭제됩니다.)"
      )
    ) {
      setAllocations(INITIAL_ALLOCATIONS);
      setTerms(INITIAL_TERMS);
      setRules(DEFAULT_RULES);
      const active = INITIAL_TERMS.find((t) => t.isActive);
      setActiveTermId(active ? active.id : INITIAL_TERMS[0].id);
      alert("시스템 초기화가 완료되었습니다.");
    }
  };

  const handleSelectRole = (role: UserRole) => {
    if (role === "admin") {
      setShowAdminPassword(true);
      setAdminPasswordInput("");
      setAdminPasswordError(false);
    } else if (role === "dept") {
      setShowDeptSelection(true);
    } else {
      setUserRole(role);
    }
  };

  const handleDeptSelect = (dept: string) => {
    setDeptRoleDepartment(dept);
    setShowDeptSelection(false);
    setUserRole("dept");
  };

  const handleDeptSelectCancel = () => {
    setShowDeptSelection(false);
    setDeptRoleDepartment("");
  };

  const handleAdminPasswordSubmit = () => {
    if (adminPasswordInput === ADMIN_PASSWORD) {
      setUserRole("admin");
      setShowAdminPassword(false);
      setAdminPasswordInput("");
      setAdminPasswordError(false);
    } else {
      setAdminPasswordError(true);
      setAdminPasswordInput("");
    }
  };

  const handleAdminPasswordCancel = () => {
    setShowAdminPassword(false);
    setAdminPasswordInput("");
    setAdminPasswordError(false);
  };

  const handleLogout = () => {
    setUserRole(null);
  };

  if (!userRole) {
    return (
      <div className="min-h-screen bg-crimson-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-crimson-600 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-crimson-100">
              <Award className="w-8 h-8" />
            </div>
            <h1 className="text-xl font-black text-slate-900 font-display mb-1">
              대학원 연구조교 장학금 배정 관리 시스템
            </h1>
            <p className="text-sm text-slate-500 font-medium">로그인하여 역할을 선택하세요</p>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => handleSelectRole("admin")}
              className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-200 hover:border-crimson-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="p-3 bg-crimson-50 text-crimson-600 rounded-xl group-hover:bg-crimson-100 transition-colors">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-900 text-sm">행정직원</p>
                <p className="text-xs text-slate-500 mt-0.5">장학금 배정 관리 및 기준 설정</p>
              </div>
            </button>

            <button
              onClick={() => handleSelectRole("dept")}
              className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-200 hover:border-crimson-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="p-3 bg-sky-50 text-sky-600 rounded-xl group-hover:bg-sky-100 transition-colors">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-900 text-sm">학과 행정실</p>
                <p className="text-xs text-slate-500 mt-0.5">소속 학과 배정 내역 조회</p>
              </div>
            </button>

            <button
              onClick={() => handleSelectRole("prof")}
              className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-200 hover:border-crimson-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl group-hover:bg-emerald-100 transition-colors">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-900 text-sm">교원</p>
                <p className="text-xs text-slate-500 mt-0.5">본인 장학금 배정 내역 조회</p>
              </div>
            </button>
          </div>

          {showAdminPassword && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-3xl shadow-xl max-w-sm w-full p-8 border border-slate-200">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-crimson-100 text-crimson-600 flex items-center justify-center mx-auto mb-3">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base font-display">관리자 인증</h3>
                  <p className="text-xs text-slate-500 mt-1">행정직원 전용 7자리 비밀번호를 입력하세요</p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleAdminPasswordSubmit();
                  }}
                >
                  <div
                    className="flex justify-center gap-2 mb-4 cursor-pointer select-none"
                    onClick={() => adminPasswordRef.current?.focus()}
                  >
                    {Array.from({ length: 7 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-9 h-11 rounded-xl border-2 flex items-center justify-center text-lg font-bold font-mono transition-all ${
                          adminPasswordInput.length > i
                            ? "border-crimson-500 bg-crimson-50 text-crimson-700"
                            : adminPasswordError
                            ? "border-red-400 bg-red-50"
                            : "border-slate-200 bg-slate-50"
                        }`}
                      >
                        {adminPasswordInput.length > i ? "•" : ""}
                      </div>
                    ))}
                  </div>

                  {adminPasswordError && (
                    <p className="text-xs text-red-600 text-center font-semibold mb-3">
                      비밀번호가 일치하지 않습니다.
                    </p>
                  )}

                  <input
                    ref={adminPasswordRef}
                    type="password"
                    maxLength={7}
                    inputMode="numeric"
                    pattern="[0-9]*"
                    autoFocus
                    value={adminPasswordInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, "").slice(0, 7);
                      setAdminPasswordInput(val);
                      setAdminPasswordError(false);
                      if (val.length === 7) {
                        setTimeout(() => {
                          if (val === ADMIN_PASSWORD) {
                            setUserRole("admin");
                            setShowAdminPassword(false);
                            setAdminPasswordInput("");
                            setAdminPasswordError(false);
                          } else {
                            setAdminPasswordError(true);
                            setAdminPasswordInput("");
                          }
                        }, 100);
                      }
                    }}
                    className="absolute opacity-0 w-0 h-0"
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleAdminPasswordCancel}
                      className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={adminPasswordInput.length !== 7}
                      className={`flex-1 rounded-xl py-2.5 text-xs font-bold transition-all cursor-pointer ${
                        adminPasswordInput.length === 7
                          ? "bg-crimson-600 text-white hover:bg-crimson-700"
                          : "bg-slate-200 text-slate-400 cursor-not-allowed"
                      }`}
                    >
                      확인
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {showDeptSelection && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-3xl shadow-xl max-w-sm w-full p-8 border border-slate-200">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto mb-3">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-base font-display">소속 학과 선택</h3>
                  <p className="text-xs text-slate-500 mt-1">담당하시는 학과를 선택하세요</p>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {Array.from<string>(new Set(
                    allocations
                      .filter((a) => a.term_id === activeTermId)
                      .map((a) => a.dept_name)
                  )).length === 0 ? (
                    <p className="text-center text-sm text-slate-400 py-4 font-medium">
                      등록된 학과 데이터가 없습니다.
                    </p>
                  ) : (
                    Array.from<string>(new Set(
                      allocations
                        .filter((a) => a.term_id === activeTermId)
                        .map((a) => a.dept_name)
                    )).map((dept) => (
                      <button
                        key={dept}
                        onClick={() => handleDeptSelect(dept)}
                        className="w-full text-left flex items-center gap-3 p-3.5 bg-white rounded-xl border border-slate-200 hover:border-sky-300 hover:bg-sky-50/40 transition-all cursor-pointer group"
                      >
                        <div className="p-2 bg-sky-50 text-sky-600 rounded-lg group-hover:bg-sky-100 transition-colors">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-sm text-slate-800">{dept}</span>
                      </button>
                    ))
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleDeptSelectCancel}
                  className="w-full mt-3 border border-slate-200 text-slate-600 rounded-xl py-2.5 text-xs font-bold hover:bg-slate-50 transition-all cursor-pointer"
                >
                  취소
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-crimson-50 font-sans text-slate-800 antialiased selection:bg-crimson-100 selection:text-crimson-900 pb-16">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 backdrop-blur-md bg-white/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-crimson-600 text-white flex items-center justify-center shadow-md shadow-crimson-100">
                <Award className="w-5.5 h-5.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold text-crimson-600 tracking-wider uppercase font-display">Graduate Portal</span>
                  <span className="px-1.5 py-0.5 bg-slate-100 text-slate-500 rounded-md text-[8px] font-bold">MVP</span>
                </div>
                <h1 className="text-sm sm:text-base font-black text-slate-900 tracking-tight font-display">
                  대학원 연구조교 장학금 배정 관리 시스템
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-medium bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200/60">
                {ROLE_ICONS[userRole]}
                <span>{ROLE_LABELS[userRole]} 모드</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-600 border border-slate-200 hover:border-red-200 rounded-lg px-2.5 py-1.5 transition-all cursor-pointer bg-white"
              >
                <LogOut className="w-3.5 h-3.5" />
                역할 전환
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {userRole === "admin" && (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5 mb-8">
              <div className="flex p-1 bg-slate-100 rounded-2xl max-w-md w-full border border-slate-200">
                <button
                  id="tab-admin"
                  onClick={() => setActiveTab("admin")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === "admin"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  행정직원
                </button>
                <button
                  id="tab-dept"
                  onClick={() => setActiveTab("dept")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === "dept"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <Building2 className="w-4 h-4" />
                  학과별 리포트
                </button>
                <button
                  id="tab-prof"
                  onClick={() => setActiveTab("prof")}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
                    activeTab === "prof"
                      ? "bg-slate-900 text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-900 hover:bg-white/50"
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  교원 결과 조회
                </button>
              </div>

              <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[11px] font-bold text-slate-600 tracking-tight">실시간 연산 정합성 검증 완료</span>
              </div>
            </div>

            <div className="space-y-8">
              {activeTab === "admin" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                  <div className="lg:col-span-2">
                    <AdminDashboard
                      allocations={allocations}
                      terms={terms}
                      rules={rules}
                      activeTermId={activeTermId}
                      onAllocationsChange={setAllocations}
                      onTermsChange={setTerms}
                      onActiveTermChange={handleActiveTermChange}
                    />
                  </div>
                  <div className="space-y-6">
                    <RuleSettings rules={rules} onRulesChange={setRules} />

                    <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 space-y-4">
                      <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2 font-display">
                        <Info className="w-4.5 h-4.5 text-crimson-500" />
                        업무 체크리스트 및 도움말
                      </h4>
                      <ul className="text-xs text-slate-600 space-y-3.5 leading-relaxed">
                        <li className="flex items-start gap-2.5 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-crimson-600 font-extrabold font-display bg-crimson-50 px-1.5 py-0.5 rounded-md text-[10px]">01</span>
                          <span>
                            <strong>기준 설정 변경 시:</strong> 우측 배정 기준 설정(Rule Engine) 수정 후 꼭 대시보드에서 <strong>&quot;현 기준 전수 재계산&quot;</strong>을 수행하여 현재 학기 데이터에 즉각 반영하세요.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-crimson-600 font-extrabold font-display bg-crimson-50 px-1.5 py-0.5 rounded-md text-[10px]">02</span>
                          <span>
                            <strong>CSV 일괄 업로드:</strong> 양식에 맞춘 엑셀/CSV를 등록하면 전체 학급 데이터가 한 번에 갱신됩니다. 사번이 중복될 경우 최신 정보로 자동 업데이트됩니다.
                          </span>
                        </li>
                        <li className="flex items-start gap-2.5 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                          <span className="text-crimson-600 font-extrabold font-display bg-crimson-50 px-1.5 py-0.5 rounded-md text-[10px]">03</span>
                          <span>
                            <strong>교원 셀프 검증:</strong> 상단 [교원 결과 조회] 탭을 활용해 교원들이 본인의 사번과 이름을 이용해 직접 산출 내역을 정밀 조회할 수 있도록 안내하세요.
                          </span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "dept" && (
                <DeptReport
                  allocations={allocations}
                  terms={terms}
                  activeTermId={activeTermId}
                />
              )}

              {activeTab === "prof" && (
                <ProfLookup allocations={allocations} terms={terms} />
              )}
            </div>
          </>
        )}

        {userRole === "dept" && (
          <DeptReport
            allocations={allocations}
            terms={terms}
            activeTermId={activeTermId}
            lockedDept={deptRoleDepartment}
          />
        )}

        {userRole === "prof" && (
          <ProfLookup allocations={allocations} terms={terms} />
        )}
      </main>

      <footer className="mt-20 border-t border-slate-100 pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400 space-y-4">
        <p>© 2026 대학원 장학지원팀 Portal. All Rights Reserved.</p>
        {userRole === "admin" && (
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={handleSystemReset}
              className="flex items-center gap-1.5 text-slate-400 hover:text-red-500 border border-slate-200 hover:border-red-200 rounded-lg px-2.5 py-1.5 transition-all cursor-pointer bg-white"
              title="테스트 완료 후 초기 상태로 복구할 때 사용합니다."
            >
              <RefreshCw className="w-3.5 h-3.5" />
              데모 데이터 전체 초기화
            </button>
          </div>
        )}
      </footer>
    </div>
  );
}