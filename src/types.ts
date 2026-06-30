export interface ProfessorAllocation {
  term_id: string; // 학기 정보 (예: 2026-1)
  prof_id: string; // 교원 사번 (Unique Key)
  prof_name: string; // 교원 성함
  dept_name: string; // 소속 학과명
  has_paper: boolean; // 최근 3년 논문 실적 여부 (Y/N)
  student_count: number; // 현재 지도학생 수
  is_committee: boolean; // 교무위원 여부 (Y/N)
  allocation_rate: number; // 최종 계산된 배정 비율 (%)
  reason: string; // 배정 사유/산출 근거
}

export interface Term {
  id: string; // 예: "2026-1"
  name: string; // 예: "2026학년도 1학기"
  isActive: boolean;
}

export interface RuleConfig {
  committeeExemption: boolean; // 교무위원인 경우 논문 실적(has_paper) 충족 여부와 관계없이 예외 적용 여부
  committeeBonus: number; // 교무위원 추가 보너스 비율 (%)
  rateFor1Student: number; // 1명 배정 비율 (기본 50)
  rateFor2Students: number; // 2명 배정 비율 (기본 100)
  rateFor3Students: number; // 3명 배정 비율 (기본 150)
  rateFor4OrMoreStudents: number; // 4명 이상 배정 비율 (기본 200)
}
