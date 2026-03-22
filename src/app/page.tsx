"use client";

import { useState, useCallback } from "react";
import UploadArea from "@/components/UploadArea";
import EventForm from "@/components/EventForm";
import Preview from "@/components/Preview";
import { EventDetails, GroupedStudents, StudentRecord } from "@/lib/types";
import { parseCSV, getExcelSheetNames, parseExcelSheet, groupStudents } from "@/lib/parseData";
import { generateDocument } from "@/lib/generateDoc";
import { generatePDF } from "@/lib/generatePDF";

export default function Home() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [groups, setGroups] = useState<GroupedStudents[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [generatingDocx, setGeneratingDocx] = useState(false);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Excel sheet selection state
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [excelBuffer, setExcelBuffer] = useState<ArrayBuffer | null>(null);
  const [isExcel, setIsExcel] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const [eventDetails, setEventDetails] = useState<EventDetails>({
    eventName: "",
    eventDate: today,
    fromTime: "10:00",
    toTime: "4:00",
    coordinatorName: "Dr. Niranjan Lal",
    sheetType: "Participants",
  });

  const loadSheetData = useCallback(
    (buffer: ArrayBuffer, sheetName: string) => {
      const result = parseExcelSheet(buffer, sheetName);
      setStudents(result.students);
      setErrors(result.errors);
      if (result.errors.length === 0) {
        setGroups(groupStudents(result.students));
      } else {
        setGroups([]);
      }
      setSelectedSheet(sheetName);
      setEventDetails((prev) => ({ ...prev, sheetType: sheetName }));
    },
    []
  );

  const handleFileSelect = useCallback(
    async (file: File) => {
      setFileName(file.name);
      const ext = file.name.split(".").pop()?.toLowerCase();

      if (ext === "csv") {
        setIsExcel(false);
        setSheetNames([]);
        setExcelBuffer(null);
        setSelectedSheet("");

        const text = await file.text();
        const result = parseCSV(text);
        setStudents(result.students);
        setErrors(result.errors);
        if (result.errors.length === 0) {
          setGroups(groupStudents(result.students));
        } else {
          setGroups([]);
        }
        // Keep sheetType as whatever it was (user can still toggle for doc title)
      } else if (ext === "xlsx" || ext === "xls") {
        const buffer = await file.arrayBuffer();
        const sheets = getExcelSheetNames(buffer);
        setIsExcel(true);
        setSheetNames(sheets);
        setExcelBuffer(buffer);

        // Default to "Participants" if it exists, otherwise first sheet
        const defaultSheet = sheets.includes("Participants")
          ? "Participants"
          : sheets[0];

        loadSheetData(buffer, defaultSheet);
      } else {
        setIsExcel(false);
        setSheetNames([]);
        setExcelBuffer(null);
        setStudents([]);
        setGroups([]);
        setErrors(["Unsupported file format. Please upload a CSV or Excel file."]);
      }
    },
    [loadSheetData]
  );

  const handleSheetChange = useCallback(
    (sheetName: string) => {
      if (excelBuffer) {
        loadSheetData(excelBuffer, sheetName);
      }
    },
    [excelBuffer, loadSheetData]
  );

  const handleGenerateDocx = useCallback(async () => {
    if (groups.length === 0 || !eventDetails.eventName.trim() || !eventDetails.eventDate) return;
    setGeneratingDocx(true);
    try {
      await generateDocument(groups, eventDetails);
      setToast("DOCX downloaded successfully!");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
      setToast("Error generating DOCX. Check console for details.");
      setTimeout(() => setToast(null), 4000);
    } finally {
      setGeneratingDocx(false);
    }
  }, [groups, eventDetails]);

  const handleGeneratePdf = useCallback(async () => {
    if (groups.length === 0 || !eventDetails.eventName.trim() || !eventDetails.eventDate) return;
    setGeneratingPdf(true);
    try {
      await generatePDF(groups, eventDetails);
      setToast("PDF downloaded successfully!");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      console.error(err);
      setToast("Error generating PDF. Check console for details.");
      setTimeout(() => setToast(null), 4000);
    } finally {
      setGeneratingPdf(false);
    }
  }, [groups, eventDetails]);

  const canGenerate =
    groups.length > 0 &&
    eventDetails.eventName.trim() !== "" &&
    eventDetails.eventDate !== "";

  return (
    <main className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          OD List Generator
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          ISTE-SRM NCR Chapter
        </p>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Upload + Form */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Upload Data
            </h2>
            <UploadArea onFileSelect={handleFileSelect} fileName={fileName} />

            {/* Sheet selector for Excel files */}
            {isExcel && sheetNames.length > 1 && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Sheet
                </label>
                <select
                  value={selectedSheet}
                  onChange={(e) => handleSheetChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white"
                >
                  {sheetNames.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  {sheetNames.length} sheets found in this file
                </p>
              </div>
            )}

            {isExcel && sheetNames.length === 1 && (
              <p className="mt-3 text-xs text-gray-400">
                Using sheet: {sheetNames[0]}
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <EventForm
              eventDetails={eventDetails}
              onChange={setEventDetails}
              isExcel={isExcel}
            />
          </div>
        </div>

        {/* Right: Preview */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <Preview groups={groups} errors={errors} />
        </div>
      </div>

      {/* Generate Buttons */}
      <div className="mt-8 flex justify-center gap-4">
        <button
          onClick={handleGenerateDocx}
          disabled={!canGenerate || generatingDocx}
          className={`
            inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-medium text-sm
            transition-all duration-200 shadow-lg
            ${
              canGenerate && !generatingDocx
                ? "bg-indigo-500 hover:bg-indigo-600 hover:shadow-indigo-200 cursor-pointer"
                : "bg-gray-300 cursor-not-allowed shadow-none"
            }
          `}
        >
          {generatingDocx ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Download DOCX
            </>
          )}
        </button>

        <button
          onClick={handleGeneratePdf}
          disabled={!canGenerate || generatingPdf}
          className={`
            inline-flex items-center gap-2 px-8 py-3 rounded-xl text-white font-medium text-sm
            transition-all duration-200 shadow-lg
            ${
              canGenerate && !generatingPdf
                ? "bg-rose-500 hover:bg-rose-600 hover:shadow-rose-200 cursor-pointer"
                : "bg-gray-300 cursor-not-allowed shadow-none"
            }
          `}
        >
          {generatingPdf ? (
            <>
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Generating...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Download PDF
            </>
          )}
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-5 py-3 rounded-xl shadow-2xl text-sm animate-fade-in z-50">
          {toast}
        </div>
      )}
    </main>
  );
}
