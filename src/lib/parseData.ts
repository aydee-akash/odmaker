import Papa from "papaparse";
import * as XLSX from "xlsx";
import {
  StudentRecord,
  GroupedStudents,
  BRANCH_TO_COURSE,
  BRANCH_TO_SHORT,
  YEAR_TO_SEMESTER,
  YEAR_ORDER,
} from "./types";

const REQUIRED_COLUMNS = [
  "Full Name",
  "Registration Number",
  "Year",
  "Branch",
  "Section",
];

function normalizeHeaders(headers: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  headers.forEach((h, i) => {
    const trimmed = h.trim();
    map[trimmed] = i;
  });
  return map;
}

function parseRows(
  headers: string[],
  rows: string[][]
): { students: StudentRecord[]; errors: string[] } {
  const errors: string[] = [];
  const headerMap = normalizeHeaders(headers);

  const missing = REQUIRED_COLUMNS.filter((col) => !(col in headerMap));
  if (missing.length > 0) {
    errors.push(`Missing required columns: ${missing.join(", ")}`);
    return { students: [], errors };
  }

  const students: StudentRecord[] = [];
  for (const row of rows) {
    const fullName = row[headerMap["Full Name"]]?.trim();
    const regNo = row[headerMap["Registration Number"]]?.trim();
    const year = row[headerMap["Year"]]?.trim();
    const branch = row[headerMap["Branch"]]?.trim();
    const section = row[headerMap["Section"]]?.trim();

    if (!fullName || !regNo || !year || !branch || !section) continue;

    students.push({
      fullName,
      registrationNumber: regNo,
      year,
      branch,
      section,
    });
  }

  if (students.length === 0) {
    errors.push("No valid student records found in the file.");
  }

  return { students, errors };
}

export function parseCSV(
  text: string
): { students: StudentRecord[]; errors: string[] } {
  const result = Papa.parse<string[]>(text, {
    skipEmptyLines: true,
  });

  if (result.errors.length > 0) {
    return {
      students: [],
      errors: result.errors.map((e) => e.message),
    };
  }

  const [headers, ...rows] = result.data;
  return parseRows(headers, rows);
}

export function getExcelSheetNames(buffer: ArrayBuffer): string[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  return workbook.SheetNames;
}

export function parseExcelSheet(
  buffer: ArrayBuffer,
  sheetName: string
): { students: StudentRecord[]; errors: string[] } {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    return { students: [], errors: [`Sheet "${sheetName}" not found.`] };
  }

  const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 });

  if (data.length < 2) {
    return { students: [], errors: ["Selected sheet appears to be empty."] };
  }

  const headers = (data[0] as string[]).map(String);
  const rows = data.slice(1).map((row) =>
    (row as string[]).map((cell) => (cell != null ? String(cell) : ""))
  );

  return parseRows(headers, rows);
}

export function groupStudents(students: StudentRecord[]): GroupedStudents[] {
  const groupMap = new Map<string, StudentRecord[]>();

  for (const s of students) {
    const key = `${s.branch}||${s.year}`;
    if (!groupMap.has(key)) groupMap.set(key, []);
    groupMap.get(key)!.push(s);
  }

  const groups: GroupedStudents[] = [];
  for (const [key, groupStudents] of groupMap) {
    const [branch, year] = key.split("||");
    const courseName = BRANCH_TO_COURSE[branch] || branch;
    const shortName = BRANCH_TO_SHORT[branch] || branch;
    const yearSemester = YEAR_TO_SEMESTER[year] || year;

    // Sort students by section ascending, then registration number ascending
    groupStudents.sort((a, b) => {
      if (a.section < b.section) return -1;
      if (a.section > b.section) return 1;
      return a.registrationNumber.localeCompare(b.registrationNumber);
    });

    groups.push({
      branch,
      year,
      courseName,
      shortName,
      yearSemester,
      students: groupStudents,
    });
  }

  // Sort groups by course name alphabetically, then year ascending
  groups.sort((a, b) => {
    if (a.courseName !== b.courseName)
      return a.courseName.localeCompare(b.courseName);
    return (YEAR_ORDER[a.year] || 0) - (YEAR_ORDER[b.year] || 0);
  });

  return groups;
}
