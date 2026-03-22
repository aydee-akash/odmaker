export interface StudentRecord {
  fullName: string;
  registrationNumber: string;
  year: string;
  branch: string;
  section: string;
}

export interface EventDetails {
  eventName: string;
  eventDate: string; // ISO date string
  fromTime: string;
  toTime: string;
  coordinatorName: string;
  sheetType: string;
}

export interface GroupedStudents {
  branch: string;
  year: string;
  courseName: string;
  shortName: string;
  yearSemester: string;
  students: StudentRecord[];
}

export const YEAR_TO_SEMESTER: Record<string, string> = {
  "1st Year": "1st, 2nd",
  "2nd Year": "2nd, 4th",
  "3rd Year": "3rd, 6th",
  "4th Year": "4th, 8th",
};

export const BRANCH_TO_COURSE: Record<string, string> = {
  "CSE-Core": "B.Tech CSE Core",
  "CSE-Data Science": "B.Tech CSE Data Science",
  "CSE-Cyber": "B.Tech CSE Cyber Security",
  "CSE-AIML": "B.Tech CSE AIML",
  "CSE-Cloud": "B.Tech CSE Cloud Computing",
};

export const BRANCH_TO_SHORT: Record<string, string> = {
  "CSE-Core": "Core",
  "CSE-Data Science": "Data Science",
  "CSE-Cyber": "Cyber",
  "CSE-AIML": "AIML",
  "CSE-Cloud": "Cloud",
};

export const YEAR_ORDER: Record<string, number> = {
  "1st Year": 1,
  "2nd Year": 2,
  "3rd Year": 3,
  "4th Year": 4,
};
