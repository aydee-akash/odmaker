"use client";

import { GroupedStudents } from "@/lib/types";

interface PreviewProps {
  groups: GroupedStudents[];
  errors: string[];
}

export default function Preview({ groups, errors }: PreviewProps) {
  if (errors.length > 0) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h3 className="text-sm font-semibold text-red-800 mb-2">
          Validation Errors
        </h3>
        <ul className="list-disc list-inside space-y-1">
          {errors.map((err, i) => (
            <li key={i} className="text-sm text-red-700">
              {err}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (groups.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-8 text-center">
        <div className="text-gray-400 mb-2">
          <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-sm text-gray-500">
          Upload a file to see the data preview
        </p>
      </div>
    );
  }

  const totalStudents = groups.reduce((sum, g) => sum + g.students.length, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Data Preview</h2>
        <span className="text-sm font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          {totalStudents} students total
        </span>
      </div>

      <div className="rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-gray-600">
                Course
              </th>
              <th className="text-left px-4 py-3 font-medium text-gray-600">
                Year / Semester
              </th>
              <th className="text-right px-4 py-3 font-medium text-gray-600">
                Count
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group, i) => (
              <tr
                key={i}
                className="border-b border-gray-100 last:border-0 hover:bg-gray-50"
              >
                <td className="px-4 py-3 text-gray-800">{group.courseName}</td>
                <td className="px-4 py-3 text-gray-600">
                  {group.yearSemester}
                </td>
                <td className="px-4 py-3 text-right font-medium text-gray-800">
                  {group.students.length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
