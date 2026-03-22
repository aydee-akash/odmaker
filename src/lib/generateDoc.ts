import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  WidthType,
  AlignmentType,
  BorderStyle,
  ShadingType,
  TabStopPosition,
  TabStopType,
  PageBreak,
  TableLayoutType,
  VerticalAlign,
} from "docx";
import { saveAs } from "file-saver";
import { EventDetails, GroupedStudents, BRANCH_TO_SHORT } from "./types";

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

const COL_WIDTHS = [500, 2000, 2200, 1700, 1000, 960, 1000];
const TABLE_WIDTH = COL_WIDTHS.reduce((a, b) => a + b, 0);

const CELL_MARGINS = {
  top: 40,
  bottom: 40,
  left: 80,
  right: 80,
};

const CELL_BORDERS = {
  top: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
  bottom: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
  left: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
  right: { style: BorderStyle.SINGLE, size: 1, color: "000000" },
};

function makeTextRun(text: string, bold = false, size = 20): TextRun {
  return new TextRun({
    text,
    bold,
    size,
    font: "Arial",
  });
}

function makeHeaderCell(text: string, width: number): TableCell {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders: CELL_BORDERS,
    margins: CELL_MARGINS,
    shading: {
      type: ShadingType.SOLID,
      color: "D9E2F3",
      fill: "D9E2F3",
    },
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [makeTextRun(text, true)],
      }),
    ],
  });
}

function makeDataCell(
  text: string,
  width: number,
  center = false
): TableCell {
  return new TableCell({
    width: { size: width, type: WidthType.DXA },
    borders: CELL_BORDERS,
    margins: CELL_MARGINS,
    verticalAlign: VerticalAlign.CENTER,
    children: [
      new Paragraph({
        alignment: center ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [makeTextRun(text)],
      }),
    ],
  });
}

function createTable(
  group: GroupedStudents,
  tableDate: string,
  fromTime: string,
  toTime: string
): Table {
  const headerRow = new TableRow({
    children: [
      makeHeaderCell("Sno.", COL_WIDTHS[0]),
      makeHeaderCell("Registration No.", COL_WIDTHS[1]),
      makeHeaderCell("Name", COL_WIDTHS[2]),
      makeHeaderCell("Branch & Section", COL_WIDTHS[3]),
      makeHeaderCell("Date", COL_WIDTHS[4]),
      makeHeaderCell("From", COL_WIDTHS[5]),
      makeHeaderCell("To", COL_WIDTHS[6]),
    ],
  });

  const dataRows = group.students.map(
    (student, index) =>
      new TableRow({
        children: [
          makeDataCell(String(index + 1), COL_WIDTHS[0], true),
          makeDataCell(student.registrationNumber, COL_WIDTHS[1]),
          makeDataCell(student.fullName, COL_WIDTHS[2]),
          makeDataCell(
            `${BRANCH_TO_SHORT[student.branch] || student.branch}-${student.section}`,
            COL_WIDTHS[3]
          ),
          makeDataCell(tableDate, COL_WIDTHS[4]),
          makeDataCell(fromTime, COL_WIDTHS[5]),
          makeDataCell(toTime, COL_WIDTHS[6]),
        ],
      })
  );

  return new Table({
    width: { size: TABLE_WIDTH, type: WidthType.DXA },
    layout: TableLayoutType.FIXED,
    rows: [headerRow, ...dataRows],
  });
}

const RIGHT_TAB_POS = 9360; // roughly right margin position in DXA

export async function generateDocument(
  groups: GroupedStudents[],
  eventDetails: EventDetails
): Promise<void> {
  const displayDate = formatDisplayDate(eventDetails.eventDate);
  const tableDate = formatTableDate(eventDetails.eventDate);

  const sections: Paragraph[] = [];
  const allChildren: (Paragraph | Table)[] = [];

  // Document header (first page)
  allChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [makeTextRun("STUDENT FORM FOR ATTENDANCE REQUEST", true)],
    })
  );

  allChildren.push(
    new Paragraph({
      spacing: { after: 200 },
      tabStops: [
        {
          type: TabStopType.RIGHT,
          position: RIGHT_TAB_POS,
        },
      ],
      children: [
        makeTextRun(`Name of the Event : ${eventDetails.eventName}`),
        new TextRun({
          text: `\tDate of Event : ${displayDate}`,
          font: "Arial",
          size: 20,
        }),
      ],
    })
  );

  // Each group
  groups.forEach((group, groupIndex) => {
    // Page break before each group except the first
    if (groupIndex > 0) {
      allChildren.push(
        new Paragraph({
          children: [new PageBreak()],
        })
      );
    }

    // Course / Year-Semester line
    allChildren.push(
      new Paragraph({
        spacing: { after: 120 },
        tabStops: [
          {
            type: TabStopType.RIGHT,
            position: RIGHT_TAB_POS,
          },
        ],
        children: [
          makeTextRun(`Course : ${group.courseName}`),
          new TextRun({
            text: `\tYear/Semester : ${group.yearSemester}`,
            font: "Arial",
            size: 20,
          }),
        ],
      })
    );

    // Table
    allChildren.push(
      createTable(group, tableDate, eventDetails.fromTime, eventDetails.toTime)
    );

    // Signature block
    allChildren.push(new Paragraph({ spacing: { before: 300 }, children: [] }));

    allChildren.push(
      new Paragraph({
        tabStops: [
          {
            type: TabStopType.CENTER,
            position: Math.round(RIGHT_TAB_POS / 2),
          },
          {
            type: TabStopType.RIGHT,
            position: RIGHT_TAB_POS,
          },
        ],
        children: [
          makeTextRun("Event Coordinator"),
          new TextRun({ text: "\tHead Student Welfare", font: "Arial", size: 20 }),
          new TextRun({ text: "\tHOD", font: "Arial", size: 20 }),
        ],
      })
    );

    allChildren.push(
      new Paragraph({
        children: [makeTextRun(eventDetails.coordinatorName)],
      })
    );
  });

  // Summary page
  allChildren.push(
    new Paragraph({
      children: [new PageBreak()],
    })
  );

  allChildren.push(
    new Paragraph({
      spacing: { after: 200 },
      children: [makeTextRun(`Summary - ${eventDetails.sheetType}`, true)],
    })
  );

  let totalCount = 0;
  for (const group of groups) {
    totalCount += group.students.length;
    allChildren.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          makeTextRun(
            `${group.courseName} (${group.yearSemester}): ${group.students.length} students`
          ),
        ],
      })
    );
  }

  allChildren.push(
    new Paragraph({
      spacing: { before: 200 },
      children: [makeTextRun(`Total: ${totalCount} students`, true)],
    })
  );

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              width: 12240,
              height: 15840,
            },
            margin: {
              top: 1080,
              right: 1080,
              bottom: 1080,
              left: 1080,
            },
          },
        },
        children: allChildren,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const fileName = `OD_List_${eventDetails.eventName.replace(/\s+/g, "_")}_${tableDate}_[${eventDetails.sheetType}].docx`;
  saveAs(blob, fileName);
}
