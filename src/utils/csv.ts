import { ProfessorAllocation, RuleConfig } from "../types";
import { calculateRate } from "../mockData";

/**
 * Generates a template CSV string for users to download
 */
export function generateTemplateCSV(): string {
  const headers = ["사번", "성함", "소속학과", "최근 3년 논문 실적(Y/N)", "지도학생 수", "교무위원 여부(Y/N)"];
  const rows = [
    ["P2001", "홍길동", "컴퓨터학과", "Y", "3", "N"],
    ["P2002", "김영희", "국어국문학과", "Y", "2", "Y"],
    ["P2003", "이철수", "경영학과", "N", "4", "N"],
    ["P2004", "박민준", "물리학과", "Y", "1", "N"],
    ["P2005", "최수지", "신소재공학과", "N", "2", "Y"]
  ];

  const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
  // Prepend UTF-8 BOM so Excel opens Korean correctly
  return "\uFEFF" + csvContent;
}

/**
 * Parse uploaded CSV content into allocation records
 */
export function parseCSV(
  text: string,
  termId: string,
  rules: RuleConfig
): ProfessorAllocation[] {
  const lines = text.split(/\r?\n/);
  if (lines.length < 2) return [];

  // Parse header
  const headerLine = lines[0].replace(/^\uFEFF/, ""); // Remove BOM if present
  // Detect delimiter (comma or tab or semicolon)
  let delimiter = ",";
  if (headerLine.includes("\t")) delimiter = "\t";
  else if (headerLine.includes(";")) delimiter = ";";

  const headers = headerLine.split(delimiter).map(h => h.trim().replace(/['"]/g, ""));

  // Map header indexes
  let idIdx = -1;
  let nameIdx = -1;
  let deptIdx = -1;
  let paperIdx = -1;
  let studentIdx = -1;
  let committeeIdx = -1;

  headers.forEach((h, idx) => {
    const headerName = h.toLowerCase();
    if (headerName.includes("사번") || headerName.includes("교번") || headerName.includes("id")) {
      idIdx = idx;
    } else if (headerName.includes("성함") || headerName.includes("이름") || headerName.includes("성명") || headerName.includes("name")) {
      nameIdx = idx;
    } else if (headerName.includes("학과") || headerName.includes("소속") || headerName.includes("dept")) {
      deptIdx = idx;
    } else if (headerName.includes("논문") || headerName.includes("has_paper") || headerName.includes("실적")) {
      paperIdx = idx;
    } else if (headerName.includes("학생") || headerName.includes("student") || headerName.includes("명수")) {
      studentIdx = idx;
    } else if (headerName.includes("위원") || headerName.includes("committee") || headerName.includes("보직")) {
      committeeIdx = idx;
    }
  });

  // Fallbacks if headers cannot be resolved by name, assign by position
  if (idIdx === -1) idIdx = 0;
  if (nameIdx === -1) nameIdx = 1;
  if (deptIdx === -1) deptIdx = 2;
  if (paperIdx === -1) paperIdx = 3;
  if (studentIdx === -1) studentIdx = 4;
  if (committeeIdx === -1) committeeIdx = 5;

  const allocations: ProfessorAllocation[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const values = line.split(delimiter).map(v => v.trim().replace(/['"]/g, ""));
    if (values.length < Math.max(idIdx, nameIdx, deptIdx) + 1) continue;

    const prof_id = values[idIdx] || `P${1000 + i}`;
    const prof_name = values[nameIdx] || `미명명 교원${i}`;
    const dept_name = values[deptIdx] || "기타학과";
    
    // Parse has_paper (Y, y, 예, 1, true are true)
    const paperVal = values[paperIdx]?.toLowerCase() || "";
    const has_paper = paperVal.startsWith("y") || paperVal.startsWith("예") || paperVal === "1" || paperVal === "true";

    // Parse student count
    const studentVal = values[studentIdx] || "0";
    const student_count = parseInt(studentVal, 10) || 0;

    // Parse is_committee
    const commVal = values[committeeIdx]?.toLowerCase() || "";
    const is_committee = commVal.startsWith("y") || commVal.startsWith("예") || commVal === "1" || commVal === "true";

    // Calculate rate
    const { rate, reason } = calculateRate(has_paper, student_count, is_committee, rules);

    allocations.push({
      term_id: termId,
      prof_id,
      prof_name,
      dept_name,
      has_paper,
      student_count,
      is_committee,
      allocation_rate: rate,
      reason
    });
  }

  return allocations;
}

/**
 * Exports data table to CSV string (includes UTF-8 BOM)
 */
export function exportToCSV(data: ProfessorAllocation[], title?: string): string {
  const headers = ["학기", "사번", "성함", "소속학과", "논문실적(3년)", "지도학생수", "교무위원여부", "배정비율(%)", "산출근거"];
  const rows = data.map(item => [
    item.term_id,
    item.prof_id,
    item.prof_name,
    item.dept_name,
    item.has_paper ? "Y" : "N",
    item.student_count.toString(),
    item.is_committee ? "Y" : "N",
    `${item.allocation_rate}%`,
    item.reason
  ]);

  const csvContent = [headers.join(","), ...rows.map(r => r.map(val => `"${val.replace(/"/g, '""')}"`).join(","))].join("\n");
  return "\uFEFF" + csvContent;
}
