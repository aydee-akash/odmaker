import ReactPDF, {
  Document,
  Page,
  View,
  Text,
  StyleSheet,
} from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import { EventDetails, GroupedStudents, BRANCH_TO_SHORT } from "./types";
import React from "react";

function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const day = date.getDate();
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  let suffix = "th";
  if (day === 1 || day === 21 || day === 31) suffix = "st";
  else if (day === 2 || day === 22) suffix = "nd";
  else if (day === 3 || day === 23) suffix = "rd";

  return `${day}${suffix} ${month}, ${year}`;
}

function formatTableDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yy = String(date.getFullYear()).slice(-2);
  return `${dd}-${mm}-${yy}`;
}

const COL_WIDTHS = [0.05, 0.22, 0.23, 0.20, 0.12, 0.09, 0.09];
const HEADERS = ["Sno.", "Registration No.", "Name", "Branch & Section", "Date", "From", "To"];

const styles = StyleSheet.create({
  page: {
    paddingTop: 54,
    paddingBottom: 54,
    paddingLeft: 54,
    paddingRight: 54,
    fontFamily: "Helvetica",
    fontSize: 9,
  },
  titleCenter: {
    textAlign: "center",
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    marginBottom: 8,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    fontSize: 9,
  },
  courseRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    fontSize: 9,
  },
  table: {
    width: "100%",
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#000000",
  },
  tableRow: {
    flexDirection: "row",
  },
  tableHeaderCell: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#000000",
    backgroundColor: "#D9E2F3",
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 4,
    paddingRight: 4,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    textAlign: "center",
  },
  tableCell: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#000000",
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 4,
    paddingRight: 4,
    fontSize: 8,
    textAlign: "left",
  },
  tableCellCenter: {
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#000000",
    paddingTop: 3,
    paddingBottom: 3,
    paddingLeft: 4,
    paddingRight: 4,
    fontSize: 8,
    textAlign: "center",
  },
  signatureBlock: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    fontSize: 9,
  },
  coordinatorName: {
    fontSize: 9,
    marginTop: 4,
  },
  summaryTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    marginBottom: 12,
  },
  summaryLine: {
    fontSize: 10,
    marginBottom: 4,
  },
  summaryTotal: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    marginTop: 12,
  },
});

function TableHeader() {
  return React.createElement(
    View,
    { style: styles.tableRow },
    ...HEADERS.map((header, i) =>
      React.createElement(
        Text,
        {
          key: i,
          style: { ...styles.tableHeaderCell, width: `${COL_WIDTHS[i] * 100}%` },
        },
        header
      )
    )
  );
}

function StudentRow({
  index,
  student,
  tableDate,
  fromTime,
  toTime,
}: {
  index: number;
  student: { fullName: string; registrationNumber: string; branch: string; section: string };
  tableDate: string;
  fromTime: string;
  toTime: string;
}) {
  const branchSection = `${BRANCH_TO_SHORT[student.branch] || student.branch}-${student.section}`;
  const cells = [
    { text: String(index), center: true },
    { text: student.registrationNumber, center: false },
    { text: student.fullName, center: false },
    { text: branchSection, center: false },
    { text: tableDate, center: false },
    { text: fromTime, center: false },
    { text: toTime, center: false },
  ];

  return React.createElement(
    View,
    { style: styles.tableRow },
    ...cells.map((cell, i) =>
      React.createElement(
        Text,
        {
          key: i,
          style: {
            ...(cell.center ? styles.tableCellCenter : styles.tableCell),
            width: `${COL_WIDTHS[i] * 100}%`,
          },
        },
        cell.text
      )
    )
  );
}

function GroupPage({
  group,
  eventDetails,
  displayDate,
  tableDate,
  isFirst,
}: {
  group: GroupedStudents;
  eventDetails: EventDetails;
  displayDate: string;
  tableDate: string;
  isFirst: boolean;
}) {
  const children: React.ReactElement[] = [];

  if (isFirst) {
    children.push(
      React.createElement(Text, { key: "title", style: styles.titleCenter }, "STUDENT FORM FOR ATTENDANCE REQUEST")
    );
    children.push(
      React.createElement(
        View,
        { key: "eventHeader", style: styles.headerRow },
        React.createElement(Text, null, `Name of the Event : ${eventDetails.eventName}`),
        React.createElement(Text, null, `Date of Event : ${displayDate}`)
      )
    );
  }

  children.push(
    React.createElement(
      View,
      { key: "courseHeader", style: styles.courseRow },
      React.createElement(Text, null, `Course : ${group.courseName}`),
      React.createElement(Text, null, `Year/Semester : ${group.yearSemester}`)
    )
  );

  children.push(
    React.createElement(
      View,
      { key: "table", style: styles.table },
      React.createElement(TableHeader, { key: "thead" }),
      ...group.students.map((student, i) =>
        React.createElement(StudentRow, {
          key: i,
          index: i + 1,
          student,
          tableDate,
          fromTime: eventDetails.fromTime,
          toTime: eventDetails.toTime,
        })
      )
    )
  );

  children.push(
    React.createElement(
      View,
      { key: "sig", style: styles.signatureBlock },
      React.createElement(Text, null, "Event Coordinator"),
      React.createElement(Text, null, "Head Student Welfare"),
      React.createElement(Text, null, "HOD")
    )
  );

  children.push(
    React.createElement(Text, { key: "coordName", style: styles.coordinatorName }, eventDetails.coordinatorName)
  );

  return React.createElement(Page, { key: `page-${group.branch}-${group.year}`, size: "LETTER", style: styles.page }, ...children);
}

function SummaryPage({
  groups,
  sheetType,
}: {
  groups: GroupedStudents[];
  sheetType: string;
}) {
  let totalCount = 0;
  const lines = groups.map((g) => {
    totalCount += g.students.length;
    return `${g.courseName} (${g.yearSemester}): ${g.students.length} students`;
  });

  return React.createElement(
    Page,
    { key: "summary", size: "LETTER", style: styles.page },
    React.createElement(Text, { style: styles.summaryTitle }, `Summary - ${sheetType}`),
    ...lines.map((line, i) =>
      React.createElement(Text, { key: i, style: styles.summaryLine }, line)
    ),
    React.createElement(Text, { style: styles.summaryTotal }, `Total: ${totalCount} students`)
  );
}

export async function generatePDF(
  groups: GroupedStudents[],
  eventDetails: EventDetails
): Promise<void> {
  const displayDate = formatDisplayDate(eventDetails.eventDate);
  const tableDate = formatTableDate(eventDetails.eventDate);

  const pages = groups.map((group, i) =>
    GroupPage({ group, eventDetails, displayDate, tableDate, isFirst: i === 0 })
  );

  pages.push(SummaryPage({ groups, sheetType: eventDetails.sheetType }));

  const doc = React.createElement(Document, null, ...pages);

  const blob = await ReactPDF.pdf(doc).toBlob();
  const fileName = `OD_List_${eventDetails.eventName.replace(/\s+/g, "_")}_${tableDate}_[${eventDetails.sheetType}].pdf`;
  saveAs(blob, fileName);
}
