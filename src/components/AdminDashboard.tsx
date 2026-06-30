import React, { useState, useRef, useMemo } from "react";
import { ProfessorAllocation, Term, RuleConfig } from "../types";
import { calculateRate } from "../mockData";
import { generateTemplateCSV, parseCSV, exportToCSV } from "../utils/csv";
import {
  Upload,
  Download,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  Search,
  Filter,
  Layers,
  Users,
  Percent,
  CheckCircle,
  FileSpreadsheet,
  AlertCircle,
  RefreshCw
} from "lucide-react";

interface AdminDashboardProps {
  allocations: ProfessorAllocation[];
  terms: Term[];
  rules: RuleConfig;
  activeTermId: string;
  onAllocationsChange: (newAllocations: ProfessorAllocation[]) => void;
  onTermsChange: (newTerms: Term[]) => void;
  onActiveTermChange: (termId: string) => void;
}

export default function AdminDashboard({
  allocations,
  terms,
  rules,
  activeTermId,
  onAllocationsChange,
  onTermsChange,
  onActiveTermChange,
}: AdminDashboardProps) {
  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("all");

  // Add/Edit states
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // New professor form state
  const [newProf, setNewProf] = useState({
    prof_id: "",
    prof_name: "",
    dept_name: "컴퓨터학과",
    has_paper: true,
    student_count: 0,
    is_committee: false,
  });

  // Edited professor form state
  const [editProf, setEditProf] = useState<{
    prof_id: string;
    prof_name: string;
    dept_name: string;
    has_paper: boolean;
    student_count: number;
    is_committee: boolean;
  } | null>(null);

  // New term state
  const [isAddingTerm, setIsAddingTerm] = useState(false);
  const [newTermName, setNewTermName] = useState("");

  // Individual & Multi-selection deletion states
  const [isDeletingMenu, setIsDeletingMenu] = useState(false);
  const [deleteSelectedProfId, setDeleteSelectedProfId] = useState("");
  const [selectedProfIds, setSelectedProfIds] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccessCount, setImportSuccessCount] = useState<number | null>(null);

  // Get current active allocations
  const activeAllocations = useMemo(() => {
    return allocations.filter((a) => a.term_id === activeTermId);
  }, [allocations, activeTermId]);

  // Departments list for filter dropdown
  const departments = useMemo(() => {
    const depts = new Set<string>();
    allocations.forEach((a) => depts.add(a.dept_name));
    return Array.from(depts);
  }, [allocations]);

  // Filtered allocations for table
  const filteredAllocations = useMemo(() => {
    return activeAllocations.filter((a) => {
      const matchesSearch =
        a.prof_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.prof_id.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesDept = deptFilter === "all" || a.dept_name === deptFilter;
      return matchesSearch && matchesDept;
    });
  }, [activeAllocations, searchQuery, deptFilter]);

  // Stats calculation
  const stats = useMemo(() => {
    const totalProfessors = activeAllocations.length;
    const totalRate = activeAllocations.reduce((sum, a) => sum + a.allocation_rate, 0);
    const avgRate = totalProfessors > 0 ? Math.round(totalRate / totalProfessors) : 0;
    const qualifiedCount = activeAllocations.filter((a) => a.allocation_rate > 0).length;
    const qualifiedRatio = totalProfessors > 0 ? Math.round((qualifiedCount / totalProfessors) * 100) : 0;

    // Distribution for chart
    const distribution = {
      "200%": activeAllocations.filter((a) => a.allocation_rate >= 200).length,
      "150%": activeAllocations.filter((a) => a.allocation_rate === 150).length,
      "100%": activeAllocations.filter((a) => a.allocation_rate === 100).length,
      "50%": activeAllocations.filter((a) => a.allocation_rate === 50).length,
      "0%": activeAllocations.filter((a) => a.allocation_rate === 0).length,
    };

    return {
      totalProfessors,
      totalRate,
      avgRate,
      qualifiedCount,
      qualifiedRatio,
      distribution,
    };
  }, [activeAllocations]);

  // Handle template download
  const handleDownloadTemplate = () => {
    const csv = generateTemplateCSV();
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `연구조교_장학배정_업로드양식.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle data export
  const handleExportData = () => {
    if (filteredAllocations.length === 0) {
      alert("내보낼 데이터가 없습니다.");
      return;
    }
    const term = terms.find((t) => t.id === activeTermId)?.name || activeTermId;
    const csv = exportToCSV(filteredAllocations);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `장학금배정결과_${term}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Handle CSV file upload
  const handleCSVUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      try {
        const parsed = parseCSV(text, activeTermId, rules);
        if (parsed.length === 0) {
          setImportError("CSV 파싱 실패: 데이터 행을 찾을 수 없거나 형식이 올바르지 않습니다.");
          setImportSuccessCount(null);
          return;
        }

        // Merge with existing data: replace if duplicate (term_id + prof_id), otherwise add
        const updatedAllocations = [...allocations];
        let addedCount = 0;
        let updatedCount = 0;

        parsed.forEach((newRecord) => {
          const existingIdx = updatedAllocations.findIndex(
            (a) => a.term_id === activeTermId && a.prof_id === newRecord.prof_id
          );

          if (existingIdx > -1) {
            updatedAllocations[existingIdx] = newRecord;
            updatedCount++;
          } else {
            updatedAllocations.push(newRecord);
            addedCount++;
          }
        });

        onAllocationsChange(updatedAllocations);
        setImportSuccessCount(parsed.length);
        setImportError(null);
      } catch (err: any) {
        setImportError(`파일 처리 중 오류가 발생했습니다: ${err.message || err}`);
        setImportSuccessCount(null);
      }
    };
    reader.readAsText(file);
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleCSVUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleCSVUpload(e.target.files[0]);
    }
  };

  // Create single professor
  const handleAddProfSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProf.prof_id || !newProf.prof_name) {
      alert("사번과 성함을 모두 입력해주세요.");
      return;
    }

    const exists = allocations.some(
      (a) => a.term_id === activeTermId && a.prof_id === newProf.prof_id
    );
    if (exists) {
      alert("해당 학기에 이미 등록된 사번입니다.");
      return;
    }

    const { rate, reason } = calculateRate(
      newProf.has_paper,
      newProf.student_count,
      newProf.is_committee,
      rules
    );

    const record: ProfessorAllocation = {
      term_id: activeTermId,
      ...newProf,
      allocation_rate: rate,
      reason,
    };

    onAllocationsChange([...allocations, record]);
    setIsAdding(false);
    setNewProf({
      prof_id: "",
      prof_name: "",
      dept_name: "컴퓨터학과",
      has_paper: true,
      student_count: 0,
      is_committee: false,
    });
  };

  // Start row editing
  const startEditing = (prof: ProfessorAllocation) => {
    setEditingId(prof.prof_id);
    setEditProf({
      prof_id: prof.prof_id,
      prof_name: prof.prof_name,
      dept_name: prof.dept_name,
      has_paper: prof.has_paper,
      student_count: prof.student_count,
      is_committee: prof.is_committee,
    });
  };

  // Save row editing
  const saveEditing = () => {
    if (!editProf) return;

    const { rate, reason } = calculateRate(
      editProf.has_paper,
      editProf.student_count,
      editProf.is_committee,
      rules
    );

    const updated = allocations.map((a) => {
      if (a.term_id === activeTermId && a.prof_id === editProf.prof_id) {
        return {
          ...a,
          prof_name: editProf.prof_name,
          dept_name: editProf.dept_name,
          has_paper: editProf.has_paper,
          student_count: editProf.student_count,
          is_committee: editProf.is_committee,
          allocation_rate: rate,
          reason,
        };
      }
      return a;
    });

    onAllocationsChange(updated);
    setEditingId(null);
    setEditProf(null);
  };

  // Delete row
  const deleteProf = (profId: string) => {
    if (confirm("정말로 해당 교원의 배정 정보를 삭제하시겠습니까?")) {
      const filtered = allocations.filter(
        (a) => !(a.term_id === activeTermId && a.prof_id === profId)
      );
      onAllocationsChange(filtered);
      // Remove from selected list if present
      setSelectedProfIds((prev) => prev.filter((id) => id !== profId));
      if (deleteSelectedProfId === profId) {
        setDeleteSelectedProfId("");
      }
    }
  };

  // Delete multiple selected rows
  const handleDeleteSelected = () => {
    if (selectedProfIds.length === 0) return;
    if (confirm(`선택한 ${selectedProfIds.length}명의 교원 배정 정보를 정말로 삭제하시겠습니까?`)) {
      const filtered = allocations.filter(
        (a) => !(a.term_id === activeTermId && selectedProfIds.includes(a.prof_id))
      );
      onAllocationsChange(filtered);
      setSelectedProfIds([]);
    }
  };

  // Individual deletion menu action
  const handleIndividualDeleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deleteSelectedProfId) {
      alert("삭제할 교원을 선택해주세요.");
      return;
    }
    const profToDelete = activeAllocations.find((a) => a.prof_id === deleteSelectedProfId);
    if (!profToDelete) return;

    if (confirm(`교원 [${profToDelete.prof_name} (${profToDelete.prof_id})]의 배정 정보를 삭제하시겠습니까?`)) {
      const filtered = allocations.filter(
        (a) => !(a.term_id === activeTermId && a.prof_id === deleteSelectedProfId)
      );
      onAllocationsChange(filtered);
      // Remove from selected list if present
      setSelectedProfIds((prev) => prev.filter((id) => id !== deleteSelectedProfId));
      setDeleteSelectedProfId("");
      setIsDeletingMenu(false);
    }
  };

  const currentDeleteProfDetails = useMemo(() => {
    return activeAllocations.find((a) => a.prof_id === deleteSelectedProfId);
  }, [activeAllocations, deleteSelectedProfId]);

  // Clear selections when term changes
  React.useEffect(() => {
    setSelectedProfIds([]);
    setDeleteSelectedProfId("");
  }, [activeTermId]);

  // Recalculate all records in current term using current rules
  const handleRecalculateAll = () => {
    const updated = allocations.map((a) => {
      if (a.term_id === activeTermId) {
        const { rate, reason } = calculateRate(a.has_paper, a.student_count, a.is_committee, rules);
        return {
          ...a,
          allocation_rate: rate,
          reason,
        };
      }
      return a;
    });
    onAllocationsChange(updated);
    alert("현재 규칙을 반영하여 이번 학기 모든 교원의 배정 요율을 재계산하였습니다.");
  };

  // Add new semester
  const handleAddTerm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTermName.trim()) return;

    // Create unique id, e.g., 2026-2 based on text, or timestamp
    const baseId = newTermName.trim().replace(/\s+/g, "-");
    const termId = `${baseId}-${Date.now().toString().slice(-4)}`;

    const newTerm: Term = {
      id: termId,
      name: newTermName.trim(),
      isActive: false,
    };

    onTermsChange([...terms, newTerm]);
    onActiveTermChange(termId);
    setNewTermName("");
    setIsAddingTerm(false);
  };

  return (
    <div className="space-y-6">
      {/* 1. Semester Switcher and CSV Sync Operations */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-slate-50 text-crimson-600 rounded-2xl border border-slate-200/50">
            <Layers className="w-5.5 h-5.5" />
          </div>
          <div>
            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1 font-display">
              조회 및 편집 대상 학기
            </label>
            <div className="flex items-center gap-2">
              <select
                value={activeTermId}
                onChange={(e) => onActiveTermChange(e.target.value)}
                className="bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-1.5 text-xs font-bold focus:outline-hidden focus:ring-2 focus:ring-crimson-500/20 focus:border-crimson-500 cursor-pointer transition-all"
              >
                {terms.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>

              {!isAddingTerm ? (
                <button
                  onClick={() => setIsAddingTerm(true)}
                  className="p-1.5 text-slate-600 hover:text-slate-900 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors bg-white"
                >
                  <Plus className="w-3.5 h-3.5" />
                  학기 추가
                </button>
              ) : (
                <form onSubmit={handleAddTerm} className="flex items-center gap-1.5 animate-in fade-in duration-200">
                  <input
                    type="text"
                    required
                    placeholder="예: 2026학년도 2학기"
                    value={newTermName}
                    onChange={(e) => setNewTermName(e.target.value)}
                    className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-crimson-500 w-44 bg-white"
                  />
                  <button
                    type="submit"
                    className="p-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold hover:bg-slate-850 cursor-pointer transition-colors"
                  >
                    추가
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingTerm(false)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg text-xs font-medium"
                  >
                    취소
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Sync action triggers */}
        <div className="flex items-center flex-wrap gap-2">
          <button
            onClick={handleRecalculateAll}
            className="flex items-center gap-1.5 text-xs font-bold text-crimson-700 hover:text-crimson-800 bg-crimson-50 hover:bg-crimson-100 border border-crimson-200/50 rounded-xl px-4 py-2.5 transition-all cursor-pointer shadow-xs"
            title="기준 설정을 변경했다면, 이 버튼을 눌러 기존 데이터의 최종 배정 요율을 즉각 업데이트 하세요."
          >
            <RefreshCw className="w-4 h-4" />
            현 기준 전수 재계산
          </button>

          <button
            onClick={handleDownloadTemplate}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-950 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 transition-all cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4" />
            엑셀 템플릿 다운
          </button>
        </div>
      </div>

      {/* 2. Drag & Drop Uploader and Upload Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`lg:col-span-2 rounded-3xl p-1 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-300 shadow-xs relative overflow-hidden group ${
            dragOver
              ? "bg-crimson-700 ring-2 ring-crimson-500 ring-offset-2"
              : "bg-crimson-600 hover:bg-crimson-600/95 text-white"
          }`}
        >
          <div className="absolute inset-0 bg-linear-to-br from-crimson-500/20 via-transparent to-black/10 pointer-events-none" />
          <div className="w-full h-full border-2 border-dashed border-crimson-400/70 group-hover:border-white/50 rounded-2xl p-6 flex flex-col items-center justify-center">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />
            <div className="p-3 bg-white/10 text-white rounded-2xl mb-3.5 border border-white/10 group-hover:scale-105 transition-transform duration-200">
              <Upload className="w-6 h-6" />
            </div>
            <h4 className="font-extrabold text-white text-sm mb-1 font-display">
              교원 명단 CSV 업로드 (Excel 호환)
            </h4>
            <p className="text-xs text-crimson-100 max-w-sm mb-4 leading-relaxed font-medium">
              컴퓨터에서 교원 정보가 포함된 CSV 파일을 끌어다 놓거나 여기를 클릭하여 선택하세요.
              (성함, 사번, 소속학과, 논문실적, 지도학생수 필드 자동 매핑)
            </p>

            <div className="flex items-center gap-3 text-[11px] text-crimson-200 font-semibold bg-white/5 px-3.5 py-1.5 rounded-xl border border-white/5">
              <span>✓ UTF-8 인코딩 지원</span>
              <span className="text-crimson-400">•</span>
              <span>✓ 동일 사번 자동 덮어쓰기</span>
            </div>
          </div>
        </div>

        {/* Upload Status / Quick Summary Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-900 text-sm mb-3 font-display">업로드 상태 피드백</h4>
            {importError && (
              <div className="bg-red-50 text-red-700 rounded-2xl p-3.5 border border-red-200/60 flex items-start gap-2.5 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                <p className="leading-normal font-medium">{importError}</p>
              </div>
            )}
            {importSuccessCount !== null && (
              <div className="bg-emerald-50 text-emerald-800 rounded-2xl p-3.5 border border-emerald-200/60 flex items-start gap-2.5 text-xs">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
                <div>
                  <p className="font-bold text-emerald-900">업로드 완료!</p>
                  <p className="mt-1 text-emerald-700 leading-normal font-medium">{importSuccessCount}명의 교원 정보가 성공적으로 반영되었습니다.</p>
                </div>
              </div>
            )}
            {!importError && importSuccessCount === null && (
              <div className="bg-slate-50 text-slate-500 rounded-2xl p-4 text-xs text-center border border-slate-200/40 flex flex-col items-center justify-center h-28">
                <FileSpreadsheet className="w-5.5 h-5.5 text-slate-400 mb-2" />
                <p className="font-semibold text-slate-600">대기 중</p>
                <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">파일을 업로드하면 실시간 정산 결과가<br/>이곳에 자동 연계됩니다.</p>
              </div>
            )}
          </div>

          <div className="text-xs text-slate-500 border-t border-slate-100 pt-3 mt-4 flex justify-between items-center font-semibold">
            <span>현재 등록된 교원 총계</span>
            <span className="font-extrabold text-slate-900 text-sm font-display">{activeAllocations.length}명</span>
          </div>
        </div>
      </div>

      {/* 3. Stat Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 transition-all duration-300 hover:shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-display">전체 배정 교원</span>
            <div className="p-1.5 bg-slate-50 text-slate-500 rounded-lg border border-slate-150">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight font-display">{stats.totalProfessors}</span>
            <span className="text-xs font-bold text-slate-500">명</span>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 mt-1.5">현재 학기 배정 인원</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 transition-all duration-300 hover:shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-display">장학 배정 합계</span>
            <div className="p-1.5 bg-crimson-50/50 text-crimson-600 rounded-lg border border-crimson-100/30">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight font-display">{stats.totalRate.toLocaleString()}</span>
            <span className="text-xs font-bold text-slate-500">%</span>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 mt-1.5">예산 소요 환산 지표</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 transition-all duration-300 hover:shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-display">인당 평균 배정율</span>
            <div className="p-1.5 bg-crimson-50/50 text-crimson-600 rounded-lg border border-crimson-100/30 font-bold text-[10px] w-7 h-7 flex items-center justify-center">%</div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight font-display">{stats.avgRate}</span>
            <span className="text-xs font-bold text-slate-500">%</span>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 mt-1.5">전체 교원 평균 요율</p>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 transition-all duration-300 hover:shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider font-display">조건 충족률</span>
            <div className="p-1.5 bg-emerald-50/50 text-emerald-600 rounded-lg border border-emerald-100/30">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-black text-slate-900 tracking-tight font-display">{stats.qualifiedRatio}</span>
            <span className="text-xs font-bold text-slate-500">%</span>
          </div>
          <p className="text-[10px] font-semibold text-slate-400 mt-1.5">논문 충족 수혜 비율</p>
        </div>
      </div>

      {/* 3.1 Distribution Bar Chart (전체 통계 그래프) */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-6">
        <h4 className="font-bold text-slate-900 text-sm mb-4 font-display">장학 비율 배정 분포 그래프</h4>
        <div className="space-y-3.5">
          {Object.entries(stats.distribution).reverse().map(([rate, count]) => {
            const countNum = count as number;
            const percentage = stats.totalProfessors > 0 ? (countNum / stats.totalProfessors) * 100 : 0;
            return (
              <div key={rate} className="flex items-center gap-3">
                <span className="w-12 text-xs font-bold text-slate-600 text-right">{rate}</span>
                <div className="grow bg-slate-100 h-5 rounded-lg overflow-hidden relative border border-slate-200/20">
                  <div
                    style={{ width: `${percentage}%` }}
                    className={`h-full transition-all duration-500 rounded-lg ${
                      rate === "200%" ? "bg-emerald-500" :
                      rate === "150%" ? "bg-teal-500" :
                      rate === "100%" ? "bg-crimson-500" :
                      rate === "50%" ? "bg-sky-400" : "bg-slate-300"
                    }`}
                  ></div>
                  {percentage > 5 && (
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[9px] font-extrabold text-white drop-shadow-xs">
                      {Math.round(percentage)}%
                    </span>
                  )}
                </div>
                <span className="w-12 text-xs font-bold text-slate-500 text-left">
                  {count}명
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Table Filter & Header Controls */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/50">
          <div className="flex items-center flex-wrap gap-2.5">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base font-display">배정 목록 세부 조회</h3>
            <span className="px-2.5 py-1 bg-white border border-slate-200 text-slate-700 font-extrabold rounded-lg text-[10px] font-display">
              필터링 결과: {filteredAllocations.length}명
            </span>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="교수명 또는 사번 검색"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-semibold text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15 focus:border-crimson-500 w-44 bg-white"
              />
            </div>

            {/* Dept Filter */}
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-crimson-500/15 focus:border-crimson-500 cursor-pointer bg-white"
              >
                <option value="all">모든 학과</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {selectedProfIds.length > 0 && (
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all shadow-xs animate-in fade-in duration-200"
              >
                <Trash2 className="w-3.5 h-3.5" />
                선택 삭제 ({selectedProfIds.length}명)
              </button>
            )}

            {/* Export data */}
            <button
              onClick={handleExportData}
              className="flex items-center gap-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer bg-white transition-colors shadow-2xs"
            >
              <Download className="w-3.5 h-3.5" />
              CSV 내보내기
            </button>

            {/* Add single Prof trigger */}
            <button
              onClick={() => {
                setIsAdding(!isAdding);
                setIsDeletingMenu(false);
              }}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 text-white px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              교원 개별 추가
            </button>

            {/* Individual delete menu trigger */}
            <button
              type="button"
              onClick={() => {
                setIsDeletingMenu(!isDeletingMenu);
                setIsAdding(false);
              }}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs border ${
                isDeletingMenu
                  ? "bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                  : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" />
              교원 개별 삭제
            </button>
          </div>
        </div>

        {/* 4.1 Single Add Form (Inline Collapse) */}
        {isAdding && (
          <form
            onSubmit={handleAddProfSubmit}
            className="p-5 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-6 gap-3 items-end animate-in slide-in-from-top duration-200"
          >
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">사번 *</label>
              <input
                type="text"
                required
                placeholder="예: P2026"
                value={newProf.prof_id}
                onChange={(e) => setNewProf({ ...newProf, prof_id: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">교원 성함 *</label>
              <input
                type="text"
                required
                placeholder="예: 김교수"
                value={newProf.prof_name}
                onChange={(e) => setNewProf({ ...newProf, prof_name: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">소속 학과</label>
              <input
                type="text"
                required
                placeholder="예: 컴퓨터학과"
                value={newProf.dept_name}
                onChange={(e) => setNewProf({ ...newProf, dept_name: e.target.value })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-slate-400"
                list="dept-datalist"
              />
              <datalist id="dept-datalist">
                {departments.map((d) => (
                  <option key={d} value={d} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">지도학생 수</label>
              <input
                type="number"
                min="0"
                value={newProf.student_count}
                onChange={(e) =>
                  setNewProf({ ...newProf, student_count: parseInt(e.target.value, 10) || 0 })
                }
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-slate-400"
              />
            </div>
            <div className="flex gap-4 mb-2 pb-1 justify-around">
              <div className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  id="new_has_paper"
                  checked={newProf.has_paper}
                  onChange={(e) => setNewProf({ ...newProf, has_paper: e.target.checked })}
                  className="w-4 h-4 text-slate-800 rounded-sm focus:ring-slate-500 cursor-pointer"
                />
                <label htmlFor="new_has_paper" className="text-xs font-semibold text-slate-600 select-none cursor-pointer">
                  논문 충족
                </label>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  id="new_is_committee"
                  checked={newProf.is_committee}
                  onChange={(e) => setNewProf({ ...newProf, is_committee: e.target.checked })}
                  className="w-4 h-4 text-slate-800 rounded-sm focus:ring-slate-500 cursor-pointer"
                />
                <label htmlFor="new_is_committee" className="text-xs font-semibold text-slate-600 select-none cursor-pointer">
                  교무위원
                </label>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="grow bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer"
              >
                저장
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
              >
                취소
              </button>
            </div>
          </form>
        )}

        {/* 4.1.2 Individual Delete Form (Inline Collapse) */}
        {isDeletingMenu && (
          <form
            onSubmit={handleIndividualDeleteSubmit}
            className="p-5 bg-red-50/20 border-b border-red-100/50 flex flex-col md:flex-row gap-4 items-end animate-in slide-in-from-top duration-200"
          >
            <div className="flex-1 min-w-[200px]">
              <label className="text-[11px] font-bold text-red-800 block mb-1">삭제할 교원 선택 *</label>
              <select
                value={deleteSelectedProfId}
                onChange={(e) => setDeleteSelectedProfId(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-red-400 font-bold"
              >
                <option value="">-- 삭제 대상 교원 선택 --</option>
                {activeAllocations.map((a) => (
                  <option key={a.prof_id} value={a.prof_id}>
                    [{a.dept_name}] {a.prof_name} ({a.prof_id}) - 배정비율: {a.allocation_rate}%
                  </option>
                ))}
              </select>
            </div>

            {currentDeleteProfDetails && (
              <div className="flex-[2] bg-white border border-red-100 rounded-xl p-3 text-xs text-slate-600 flex gap-4 items-center shadow-2xs">
                <div>
                  <span className="font-semibold text-slate-400 block text-[10px] uppercase">사번 / 이름</span>
                  <span className="font-bold text-slate-800">{currentDeleteProfDetails.prof_id} / {currentDeleteProfDetails.prof_name}</span>
                </div>
                <div className="h-6 w-px bg-slate-100"></div>
                <div>
                  <span className="font-semibold text-slate-400 block text-[10px] uppercase">소속 학과</span>
                  <span className="font-bold text-slate-800">{currentDeleteProfDetails.dept_name}</span>
                </div>
                <div className="h-6 w-px bg-slate-100"></div>
                <div>
                  <span className="font-semibold text-slate-400 block text-[10px] uppercase">지도학생 수</span>
                  <span className="font-bold text-slate-800">{currentDeleteProfDetails.student_count}명</span>
                </div>
                <div className="h-6 w-px bg-slate-100"></div>
                <div>
                  <span className="font-semibold text-slate-400 block text-[10px] uppercase">배정 비율</span>
                  <span className="font-extrabold text-crimson-600">{currentDeleteProfDetails.allocation_rate}%</span>
                </div>
              </div>
            )}

            <div className="flex gap-2 min-w-[150px]">
              <button
                type="submit"
                disabled={!deleteSelectedProfId}
                className={`grow text-white rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer shadow-2xs flex items-center justify-center gap-1.5 ${
                  deleteSelectedProfId
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-slate-300 cursor-not-allowed"
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                삭제 실행
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsDeletingMenu(false);
                  setDeleteSelectedProfId("");
                }}
                className="border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer bg-white shadow-2xs"
              >
                취소
              </button>
            </div>
          </form>
        )}

        {/* 4.2 Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/60 border-b border-slate-100 text-slate-400 text-[10px] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4 text-center w-12">
                  <input
                    type="checkbox"
                    checked={
                      filteredAllocations.length > 0 &&
                      filteredAllocations.every((a) => selectedProfIds.includes(a.prof_id))
                    }
                    onChange={(e) => {
                      if (e.target.checked) {
                        const newSelection = Array.from(
                          new Set([...selectedProfIds, ...filteredAllocations.map((a) => a.prof_id)])
                        );
                        setSelectedProfIds(newSelection);
                      } else {
                        const filteredIds = filteredAllocations.map((a) => a.prof_id);
                        setSelectedProfIds(selectedProfIds.filter((id) => !filteredIds.includes(id)));
                      }
                    }}
                    className="w-4 h-4 text-slate-800 rounded-sm cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-4">사번</th>
                <th className="py-3.5 px-4">성함</th>
                <th className="py-3.5 px-4">소속학과</th>
                <th className="py-3.5 px-4 text-center">논문실적(3년)</th>
                <th className="py-3.5 px-4 text-center">지도학생수</th>
                <th className="py-3.5 px-4 text-center">교무위원</th>
                <th className="py-3.5 px-4 text-center">최종 배정비율</th>
                <th className="py-3.5 px-4">산출근거 요약</th>
                <th className="py-3.5 px-5 text-right">작업</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredAllocations.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    해당 학기에 배정된 데이터가 존재하지 않거나 필터에 일치하는 결과가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredAllocations.map((a) => {
                  const isEditing = editingId === a.prof_id;
                  const isSelected = selectedProfIds.includes(a.prof_id);

                  return (
                    <tr
                      key={a.prof_id}
                      className={`hover:bg-slate-50/40 transition-colors ${
                        isEditing ? "bg-crimson-50/30" : isSelected ? "bg-red-50/10" : ""
                      }`}
                    >
                      {/* 선택 */}
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            if (isSelected) {
                              setSelectedProfIds(selectedProfIds.filter((id) => id !== a.prof_id));
                            } else {
                              setSelectedProfIds([...selectedProfIds, a.prof_id]);
                            }
                          }}
                          className="w-4 h-4 text-slate-800 rounded-sm cursor-pointer"
                        />
                      </td>

                      {/* 사번 */}
                      <td className="py-3.5 px-4 font-mono text-slate-500 font-semibold">
                        {a.prof_id}
                      </td>

                      {/* 성함 */}
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editProf?.prof_name || ""}
                            onChange={(e) =>
                              setEditProf(editProf ? { ...editProf, prof_name: e.target.value } : null)
                            }
                            className="border border-slate-200 rounded-lg px-2 py-1 w-20 text-xs focus:outline-hidden focus:ring-1 focus:ring-slate-400"
                          />
                        ) : (
                          a.prof_name
                        )}
                      </td>

                      {/* 소속학과 */}
                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editProf?.dept_name || ""}
                            onChange={(e) =>
                              setEditProf(editProf ? { ...editProf, dept_name: e.target.value } : null)
                            }
                            className="border border-slate-200 rounded-lg px-2 py-1 w-28 text-xs focus:outline-hidden focus:ring-1 focus:ring-slate-400"
                            list="dept-datalist-edit"
                          />
                        ) : (
                          a.dept_name
                        )}
                        <datalist id="dept-datalist-edit">
                          {departments.map((d) => (
                            <option key={d} value={d} />
                          ))}
                        </datalist>
                      </td>

                      {/* 논문실적(3년) */}
                      <td className="py-3.5 px-4 text-center">
                        {isEditing ? (
                          <input
                            type="checkbox"
                            checked={editProf?.has_paper || false}
                            onChange={(e) =>
                              setEditProf(editProf ? { ...editProf, has_paper: e.target.checked } : null)
                            }
                            className="w-4 h-4 text-slate-800 rounded-sm cursor-pointer"
                          />
                        ) : (
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              a.has_paper
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                : "bg-red-50 text-red-700 border border-red-100"
                            }`}
                          >
                            {a.has_paper ? "Y" : "N"}
                          </span>
                        )}
                      </td>

                      {/* 지도학생수 */}
                      <td className="py-3.5 px-4 text-center font-semibold">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            value={editProf?.student_count || 0}
                            onChange={(e) =>
                              setEditProf(
                                editProf
                                  ? { ...editProf, student_count: parseInt(e.target.value, 10) || 0 }
                                  : null
                              )
                            }
                            className="border border-slate-200 rounded-lg px-2 py-1 w-14 text-center text-xs focus:outline-hidden focus:ring-1 focus:ring-slate-400"
                          />
                        ) : (
                          `${a.student_count}명`
                        )}
                      </td>

                      {/* 교무위원 */}
                      <td className="py-3.5 px-4 text-center">
                        {isEditing ? (
                          <input
                            type="checkbox"
                            checked={editProf?.is_committee || false}
                            onChange={(e) =>
                              setEditProf(editProf ? { ...editProf, is_committee: e.target.checked } : null)
                            }
                            className="w-4 h-4 text-slate-800 rounded-sm cursor-pointer"
                          />
                        ) : a.is_committee ? (
                          <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-crimson-50 text-crimson-700 border border-crimson-100">
                            Y
                          </span>
                        ) : (
                          <span className="text-slate-400">N</span>
                        )}
                      </td>

                      {/* 최종 배정비율 */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`font-bold px-2 py-1 rounded-md ${
                            a.allocation_rate >= 150
                              ? "text-emerald-700 bg-emerald-50/70"
                              : a.allocation_rate >= 100
                              ? "text-crimson-700 bg-crimson-50/70"
                              : a.allocation_rate > 0
                              ? "text-sky-700 bg-sky-50/70"
                              : "text-slate-400 bg-slate-50"
                          }`}
                        >
                          {a.allocation_rate}%
                        </span>
                      </td>

                      {/* 산출근거 요약 */}
                      <td className="py-3.5 px-4 text-slate-500 text-[11px] font-medium max-w-xs truncate" title={a.reason}>
                        {a.reason}
                      </td>

                      {/* 작업 */}
                      <td className="py-3.5 px-5 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={saveEditing}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-lg cursor-pointer"
                              title="저장"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingId(null);
                                setEditProf(null);
                              }}
                              className="p-1 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="취소"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-1 opacity-60 hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => startEditing(a)}
                              className="p-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg cursor-pointer"
                              title="행정 수정"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => deleteProf(a.prof_id)}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="배정 정보 삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
