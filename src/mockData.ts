import { ProfessorAllocation, Term, RuleConfig } from "./types";

export const DEFAULT_RULES: RuleConfig = {
  committeeExemption: false,
  committeeBonus: 0,
  rateFor1Student: 50,
  rateFor2Students: 100,
  rateFor3Students: 150,
  rateFor4OrMoreStudents: 200,
};

export const INITIAL_TERMS: Term[] = [
  { id: "2026-1", name: "2026학년도 1학기", isActive: true },
  { id: "2025-2", name: "2025학년도 2학기", isActive: false },
  { id: "2025-1", name: "2025학년도 1학기", isActive: false },
];

export function calculateRate(
  hasPaper: boolean,
  studentCount: number,
  isCommittee: boolean,
  rules: RuleConfig = DEFAULT_RULES
): { rate: number; reason: string } {
  // 1단계: 자격 충족 규정 (최근 3년 논문 실적이 Y인 경우만 배정 가능, N이면 무조건 배정 불가)
  if (!hasPaper) {
    return {
      rate: 0,
      reason: "1단계 자격 미충족: 최근 3년 논문 실적 미보유 (조교 배정 대상 제외)",
    };
  }

  // 2단계: 지도학생 수에 따른 배정 요율
  let baseRate = 0;
  if (studentCount <= 0) {
    baseRate = 0;
  } else if (studentCount === 1) {
    baseRate = rules.rateFor1Student;
  } else if (studentCount === 2) {
    baseRate = rules.rateFor2Students;
  } else if (studentCount === 3) {
    baseRate = rules.rateFor3Students;
  } else {
    baseRate = rules.rateFor4OrMoreStudents;
  }

  let finalRate = baseRate;
  let reasonDetails = `2단계 지도학생 ${studentCount}명 기준 요율 (${baseRate}%)`;

  // 3단계: 교무위원 예외 배정 (교무위원 중 지도학생이 0명이거나 1명인 경우 100% 보장 배정)
  if (isCommittee && (studentCount === 0 || studentCount === 1)) {
    finalRate = 100;
    reasonDetails = `3단계 교무위원 예외 배정: 지도학생 ${studentCount}명 기준 100% 보장`;
  } else if (isCommittee) {
    reasonDetails = `3단계 교무위원 배정: 지도학생 ${studentCount}명 기준 배정 (${baseRate}%)`;
  }

  return {
    rate: finalRate,
    reason: reasonDetails,
  };
}

export const INITIAL_ALLOCATIONS: ProfessorAllocation[] = [
  // 2026-1 Term
  {
    term_id: "2026-1",
    prof_id: "P1001",
    prof_name: "김철수",
    dept_name: "컴퓨터학과",
    has_paper: true,
    student_count: 3,
    is_committee: false,
    allocation_rate: 150,
    reason: "지도학생 3명 기준 (150%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1002",
    prof_name: "이영희",
    dept_name: "컴퓨터학과",
    has_paper: true,
    student_count: 2,
    is_committee: true,
    allocation_rate: 100,
    reason: "지도학생 2명 기준 (100%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1003",
    prof_name: "박민준",
    dept_name: "컴퓨터학과",
    has_paper: false,
    student_count: 4,
    is_committee: false,
    allocation_rate: 0,
    reason: "최근 3년 논문 실적 미충족 (연구조교 배정 대상 제외)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1004",
    prof_name: "최지우",
    dept_name: "경영학과",
    has_paper: true,
    student_count: 1,
    is_committee: false,
    allocation_rate: 50,
    reason: "지도학생 1명 기준 (50%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1005",
    prof_name: "정우성",
    dept_name: "경영학과",
    has_paper: true,
    student_count: 5,
    is_committee: false,
    allocation_rate: 200,
    reason: "지도학생 5명 기준 (200%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1006",
    prof_name: "한소희",
    dept_name: "국어국문학과",
    has_paper: true,
    student_count: 2,
    is_committee: false,
    allocation_rate: 100,
    reason: "지도학생 2명 기준 (100%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1007",
    prof_name: "강하늘",
    dept_name: "국어국문학과",
    has_paper: false,
    student_count: 2,
    is_committee: true,
    allocation_rate: 0,
    reason: "최근 3년 논문 실적 미충족 (연구조교 배정 대상 제외)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1008",
    prof_name: "홍길동",
    dept_name: "물리학과",
    has_paper: true,
    student_count: 4,
    is_committee: false,
    allocation_rate: 200,
    reason: "지도학생 4명 기준 (200%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1009",
    prof_name: "손흥민",
    dept_name: "신소재공학과",
    has_paper: true,
    student_count: 3,
    is_committee: false,
    allocation_rate: 150,
    reason: "지도학생 3명 기준 (150%)",
  },
  {
    term_id: "2026-1",
    prof_id: "P1010",
    prof_name: "이강인",
    dept_name: "신소재공학과",
    has_paper: false,
    student_count: 1,
    is_committee: false,
    allocation_rate: 0,
    reason: "최근 3년 논문 실적 미충족 (연구조교 배정 대상 제외)",
  },

  // 2025-2 Term
  {
    term_id: "2025-2",
    prof_id: "P1001",
    prof_name: "김철수",
    dept_name: "컴퓨터학과",
    has_paper: true,
    student_count: 2,
    is_committee: false,
    allocation_rate: 100,
    reason: "지도학생 2명 기준 (100%)",
  },
  {
    term_id: "2025-2",
    prof_id: "P1002",
    prof_name: "이영희",
    dept_name: "컴퓨터학과",
    has_paper: true,
    student_count: 3,
    is_committee: false,
    allocation_rate: 150,
    reason: "지도학생 3명 기준 (150%)",
  },
  {
    term_id: "2025-2",
    prof_id: "P1004",
    prof_name: "최지우",
    dept_name: "경영학과",
    has_paper: true,
    student_count: 2,
    is_committee: false,
    allocation_rate: 100,
    reason: "지도학생 2명 기준 (100%)",
  },
  {
    term_id: "2025-2",
    prof_id: "P1005",
    prof_name: "정우성",
    dept_name: "경영학과",
    has_paper: false,
    student_count: 4,
    is_committee: false,
    allocation_rate: 0,
    reason: "최근 3년 논문 실적 미충족 (연구조교 배정 대상 제외)",
  },
  {
    term_id: "2025-2",
    prof_id: "P1006",
    prof_name: "한소희",
    dept_name: "국어국문학과",
    has_paper: true,
    student_count: 1,
    is_committee: false,
    allocation_rate: 50,
    reason: "지도학생 1명 기준 (50%)",
  }
];
