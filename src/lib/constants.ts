export const INSTITUTE_INFO = {
  name: "ICE Computer Institute",
  shortName: "ICE Computer",
  addressLine1: "Railway Crossing W. Bhopa Bazar",
  addressLine2: "Chauri Chaura, Gorakhpur (U.P.) - 273201",
  phonePrimary: "+91 6388939189",
  phoneAdmission: "+91 84232 82543",
  hours: "Monday to Saturday, 07:30 to 18:30",
};

export const COURSES = [
  { code: "ADCA", title: "Advance Diploma in Computer Applications", duration: "12 Months", focus: "Office suite, Tally Prime, DTP, web fundamentals, Python basics" },
  { code: "DCFA", title: "Diploma in Computer Financial Accounting", duration: "12 Months", focus: "Accounting principles, Tally Prime with GST, Excel reporting" },
  { code: "DCA", title: "Diploma in Computer Applications", duration: "6 Months", focus: "Operating systems, Word, Excel, PowerPoint, internet workflows" },
  { code: "TALLY PRIME", title: "Tally Prime with GST", duration: "3 Months", focus: "Voucher entry, inventory, GST returns, payroll ledger" },
  { code: "O LEVEL", title: "NIELIT O Level", duration: "12 Months", focus: "IT tools, web designing, Python programming, IoT foundations" },
  { code: "CCC", title: "Course on Computer Concepts", duration: "3 Months", focus: "Digital literacy, LibreOffice, spreadsheet formulas, e-governance" },
  { code: "WEB DESIGN", title: "Web Design", duration: "6 Months", focus: "HTML, CSS, responsive layout, JavaScript essentials" },
  { code: "PYTHON", title: "Python Programming", duration: "3 Months", focus: "Core syntax, data structures, file handling, problem solving" },
  { code: "MS OFFICE", title: "Microsoft Office", duration: "3 Months", focus: "Document formatting, spreadsheets, presentations" },
  { code: "EXCEL+WORD", title: "Excel & Word Intensive", duration: "2 Months", focus: "Formulas, pivot summaries, mail merge, print layout" },
  { code: "DTP", title: "Desktop Publishing", duration: "3 Months", focus: "Print typography, CorelDRAW, Photoshop layouts" },
] as const;

export const COURSE_NAMES = COURSES.map((c) => c.code);

export const COURSE_DURATIONS = [
  "1 Month",
  "2 Months",
  "3 Months",
  "6 Months",
  "12 Months",
] as const;

export const GENDERS = ["Male", "Female", "Other"] as const;

export const PAYMENT_MODES = ["Cash", "UPI", "Bank"] as const;

export const EXPENSE_CATEGORIES = [
  "Stationary",
  "Salary",
  "Maintenance",
  "Rent",
  "Electricity",
  "Other",
] as const;

export const ATTENDANCE_BATCHES = [
  "Morning (07:30 - 10:30)",
  "Forenoon (10:30 - 13:30)",
  "Afternoon (14:00 - 17:00)",
  "Evening (17:00 - 19:00)",
] as const;

export function formatINR(value: number | string | null | undefined): string {
  const num = Number(value ?? 0);
  if (Number.isNaN(num)) return "₹0.00";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateISO(value: Date | string | null | undefined): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export function formatDuration(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || minutes < 0) return "—";
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  return `${hrs}h ${String(mins).padStart(2, "0")}m`;
}
