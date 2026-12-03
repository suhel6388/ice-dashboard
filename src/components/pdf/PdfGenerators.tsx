"use client";

import { Document, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { Table, TD, TH, TR } from "@ag-media/react-pdf-table";
import { INSTITUTE_INFO } from "@/lib/constants";

export interface InstitutePdfMeta {
  name?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  receiptPrefix?: string | null;
}

const regStyles = StyleSheet.create({
  page: {
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontFamily: "Helvetica",
    fontSize: 10.5,
    paddingHorizontal: 34,
    paddingVertical: 28,
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#0f172a",
    paddingBottom: 10,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  title: {
    fontSize: 18,
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 9,
    color: "#475569",
    marginTop: 2,
  },
  photoBox: {
    width: 82,
    height: 92,
    borderWidth: 1,
    borderColor: "#94a3b8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    alignSelf: "flex-end",
    backgroundColor: "#f8fafc",
  },
  tableWrap: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    marginBottom: 14,
  },
  cellHead: {
    fontFamily: "Helvetica-Bold",
    padding: 5,
    backgroundColor: "#f1f5f9",
    fontSize: 9.5,
    color: "#1e293b",
  },
  cellBody: {
    padding: 5,
    fontSize: 9.5,
    color: "#0f172a",
  },
  declarationTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
    marginTop: 8,
    marginBottom: 4,
  },
  declarationText: {
    fontSize: 9.5,
    lineHeight: 1.4,
    color: "#334155",
  },
  signatureLine: {
    marginTop: 28,
    textAlign: "right",
    fontFamily: "Helvetica-Bold",
    fontSize: 10,
  },
});

const receiptStyles = StyleSheet.create({
  page: {
    backgroundColor: "#ffffff",
    color: "#0f172a",
    fontFamily: "Helvetica",
    padding: 18,
    fontSize: 9.5,
  },
  card: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 4,
    padding: 16,
    height: "100%",
    justifyContent: "space-between",
  },
  topStrip: {
    borderBottomWidth: 1.5,
    borderBottomColor: "#0f172a",
    paddingBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 10,
  },
  brandName: {
    fontSize: 13,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  brandSub: {
    fontSize: 7.5,
    color: "#475569",
    marginTop: 2,
    maxWidth: 195,
    lineHeight: 1.35,
  },
  serialPill: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#1d4ed8",
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    alignItems: "flex-end",
  },
  serialCaption: {
    fontSize: 7,
    color: "#1d4ed8",
    fontFamily: "Helvetica-Bold",
  },
  serialValue: {
    fontSize: 11,
    color: "#0f172a",
    fontFamily: "Helvetica-Bold",
    marginTop: 1,
  },
  docLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 8,
  },
  docLabel: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  dateLabel: {
    fontSize: 8.5,
    color: "#475569",
  },
  infoGrid: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 3,
    padding: 8,
    gap: 4,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  infoItem: {
    flexDirection: "row",
    gap: 4,
    fontSize: 8.5,
  },
  infoKey: {
    color: "#64748b",
  },
  infoVal: {
    color: "#0f172a",
    fontFamily: "Helvetica-Bold",
  },
  amountBox: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 3,
    overflow: "hidden",
  },
  amountHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#0f172a",
    color: "#ffffff",
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 8.5,
    fontFamily: "Helvetica-Bold",
  },
  amountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    fontSize: 9,
  },
  amountTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#f1f5f9",
    fontSize: 10.5,
    fontFamily: "Helvetica-Bold",
  },
  dueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 8.5,
    color: "#334155",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#cbd5e1",
    paddingTop: 10,
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  footerNote: {
    fontSize: 7.5,
    color: "#64748b",
    maxWidth: 175,
    lineHeight: 1.35,
  },
  signBox: {
    alignItems: "flex-end",
  },
  signLine: {
    width: 105,
    borderTopWidth: 1,
    borderTopColor: "#0f172a",
    marginBottom: 3,
  },
  signText: {
    fontSize: 8,
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
});

export interface StudentPdfInput {
  studentId: string;
  admissionDate: string;
  sName: string;
  fName: string;
  mName: string;
  dob: string;
  gender: string;
  mob: string;
  address: string;
  course: string;
  courseDuration?: string | null;
  addFee: number;
  courseFee: number;
  depositFee: number;
  srNo?: number;
  noOfInstallment?: number | null;
}

export interface InstallmentPdfRow {
  srNo: number;
  installmentNo?: number | null;
  dueDate?: string | null;
  amount?: number | null;
}

function RegistrationDocument({
  student,
  installments,
  institute,
}: {
  student: StudentPdfInput;
  installments: InstallmentPdfRow[];
  institute?: InstitutePdfMeta;
}) {
  const instName = (institute?.name || INSTITUTE_INFO.name).toUpperCase();
  const instAddr =
    institute?.address || `${INSTITUTE_INFO.addressLine1}, ${INSTITUTE_INFO.addressLine2}`;
  const instPhone = institute?.phone || INSTITUTE_INFO.phoneAdmission;
  const dueFee = Math.max(0, Number(student.courseFee) - Number(student.depositFee));

  return (
    <Document>
      <Page size="A4" orientation="portrait" style={regStyles.page}>
        <View style={regStyles.header}>
          <View>
            <Text style={regStyles.title}>{instName}</Text>
            <Text style={regStyles.subtitle}>{instAddr}</Text>
            <Text style={regStyles.subtitle}>Contact: {instPhone}</Text>
          </View>
          <View>
            <Text style={{ fontSize: 10, fontFamily: "Helvetica-Bold" }}>ADMISSION FORM</Text>
            <Text style={regStyles.subtitle}>ID: {student.studentId}</Text>
          </View>
        </View>

        <View style={regStyles.photoBox}>
          <Text style={{ fontSize: 8.5, color: "#64748b" }}>Paste Photo Here</Text>
        </View>

        <View style={regStyles.tableWrap}>
          <Table>
            <TH>
              <TD style={regStyles.cellHead}>Student ID</TD>
              <TD style={regStyles.cellHead}>Admission Date</TD>
              <TD style={regStyles.cellHead}>Course</TD>
            </TH>
            <TR>
              <TD style={regStyles.cellBody}>{student.studentId}</TD>
              <TD style={regStyles.cellBody}>{String(student.admissionDate).slice(0, 10)}</TD>
              <TD style={regStyles.cellBody}>{student.course}</TD>
            </TR>

            <TH>
              <TD style={regStyles.cellHead}>Student Name</TD>
              <TD style={regStyles.cellHead}>Father Name</TD>
              <TD style={regStyles.cellHead}>Mother Name</TD>
            </TH>
            <TR>
              <TD style={regStyles.cellBody}>{student.sName}</TD>
              <TD style={regStyles.cellBody}>{student.fName}</TD>
              <TD style={regStyles.cellBody}>{student.mName}</TD>
            </TR>

            <TH>
              <TD style={regStyles.cellHead}>Date of Birth</TD>
              <TD style={regStyles.cellHead}>Gender</TD>
              <TD style={regStyles.cellHead}>Mobile No</TD>
            </TH>
            <TR>
              <TD style={regStyles.cellBody}>{String(student.dob).slice(0, 10)}</TD>
              <TD style={regStyles.cellBody}>{student.gender}</TD>
              <TD style={regStyles.cellBody}>{student.mob}</TD>
            </TR>

            <TH>
              <TD style={regStyles.cellHead}>Residential Address</TD>
            </TH>
            <TR>
              <TD style={regStyles.cellBody}>{student.address}</TD>
            </TR>

            <TH>
              <TD style={regStyles.cellHead}>Duration</TD>
              <TD style={regStyles.cellHead}>Admission Fee</TD>
              <TD style={regStyles.cellHead}>Course Fee</TD>
              <TD style={regStyles.cellHead}>Deposited</TD>
              <TD style={regStyles.cellHead}>Remaining Due</TD>
            </TH>
            <TR>
              <TD style={regStyles.cellBody}>{student.courseDuration ?? "—"}</TD>
              <TD style={regStyles.cellBody}>INR {String(student.addFee)}</TD>
              <TD style={regStyles.cellBody}>INR {String(student.courseFee)}</TD>
              <TD style={regStyles.cellBody}>INR {String(student.depositFee)}</TD>
              <TD style={regStyles.cellBody}>INR {String(dueFee)}</TD>
            </TR>
          </Table>
        </View>

        {installments.length > 0 && (
          <View style={regStyles.tableWrap}>
            <Table>
              <TH>
                <TD style={regStyles.cellHead}>Installment No</TD>
                <TD style={regStyles.cellHead}>Due Date</TD>
                <TD style={regStyles.cellHead}>Amount (INR)</TD>
              </TH>
              {installments.map((item, idx) => (
                <TR key={item.srNo ?? idx}>
                  <TD style={regStyles.cellBody}>{String(item.installmentNo ?? idx + 1)}</TD>
                  <TD style={regStyles.cellBody}>
                    {item.dueDate ? String(item.dueDate).slice(0, 10) : "—"}
                  </TD>
                  <TD style={regStyles.cellBody}>{String(item.amount ?? 0)}</TD>
                </TR>
              ))}
            </Table>
          </View>
        )}

        <Text style={regStyles.declarationTitle}>DECLARATION</Text>
        <Text style={regStyles.declarationText}>
          I hereby declare that all details stated above are true and complete to the best of my
          knowledge and belief. Fees once paid follow the institute admission policy.
        </Text>
        <Text style={regStyles.signatureLine}>Candidate Signature</Text>
      </Page>
    </Document>
  );
}

export interface ReceiptPdfInput {
  receiptNo: number;
  date: string;
  studentId: string;
  sName: string;
  fName?: string | null;
  mob: string;
  course: string;
  feeAmt: number;
  paymentMode?: string | null;
  submitBy?: string | null;
  dueAmount: number;
  noOfInstallments?: number | null;
  institute?: InstitutePdfMeta;
}

function formatSerialReceipt(num: number, prefix?: string | null) {
  const padded = String(Math.max(1, num)).padStart(4, "0");
  return prefix ? `${prefix.toUpperCase()}-${padded}` : `#${padded}`;
}

function ReceiptDocument({ data }: { data: ReceiptPdfInput }) {
  const instName = data.institute?.name || INSTITUTE_INFO.name;
  const instAddress =
    data.institute?.address || `${INSTITUTE_INFO.addressLine1}, ${INSTITUTE_INFO.addressLine2}`;
  const instPhone = data.institute?.phone || INSTITUTE_INFO.phonePrimary;
  const serialCode = formatSerialReceipt(data.receiptNo, data.institute?.receiptPrefix);

  return (
    <Document>
      <Page size="A5" orientation="portrait" style={receiptStyles.page}>
        <View style={receiptStyles.card}>
          <View>
            <View style={receiptStyles.topStrip}>
              <View>
                <Text style={receiptStyles.brandName}>{instName}</Text>
                <Text style={receiptStyles.brandSub}>{instAddress}</Text>
                <Text style={receiptStyles.brandSub}>Phone: {instPhone}</Text>
              </View>
              <View style={receiptStyles.serialPill}>
                <Text style={receiptStyles.serialCaption}>SERIAL RECEIPT</Text>
                <Text style={receiptStyles.serialValue}>{serialCode}</Text>
              </View>
            </View>

            <View style={receiptStyles.docLabelRow}>
              <Text style={receiptStyles.docLabel}>OFFICIAL FEE RECEIPT</Text>
              <Text style={receiptStyles.dateLabel}>
                Date: {String(data.date).slice(0, 10)}
              </Text>
            </View>

            <View style={receiptStyles.infoGrid}>
              <View style={receiptStyles.infoRow}>
                <View style={receiptStyles.infoItem}>
                  <Text style={receiptStyles.infoKey}>Student:</Text>
                  <Text style={receiptStyles.infoVal}>{data.sName}</Text>
                </View>
                <View style={receiptStyles.infoItem}>
                  <Text style={receiptStyles.infoKey}>ID:</Text>
                  <Text style={receiptStyles.infoVal}>{data.studentId}</Text>
                </View>
              </View>
              <View style={receiptStyles.infoRow}>
                <View style={receiptStyles.infoItem}>
                  <Text style={receiptStyles.infoKey}>Father:</Text>
                  <Text style={receiptStyles.infoVal}>{data.fName ?? "—"}</Text>
                </View>
                <View style={receiptStyles.infoItem}>
                  <Text style={receiptStyles.infoKey}>Course:</Text>
                  <Text style={receiptStyles.infoVal}>{data.course}</Text>
                </View>
              </View>
              <View style={receiptStyles.infoRow}>
                <View style={receiptStyles.infoItem}>
                  <Text style={receiptStyles.infoKey}>Mobile:</Text>
                  <Text style={receiptStyles.infoVal}>{data.mob}</Text>
                </View>
                <View style={receiptStyles.infoItem}>
                  <Text style={receiptStyles.infoKey}>Mode:</Text>
                  <Text style={receiptStyles.infoVal}>{data.paymentMode ?? "Cash"}</Text>
                </View>
              </View>
            </View>

            <View style={receiptStyles.amountBox}>
              <View style={receiptStyles.amountHead}>
                <Text>Particulars</Text>
                <Text>Amount (INR)</Text>
              </View>
              <View style={receiptStyles.amountRow}>
                <Text>Tuition / Installment Payment</Text>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  INR {Number(data.feeAmt).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </Text>
              </View>
              <View style={receiptStyles.amountTotalRow}>
                <Text>Total Received</Text>
                <Text>
                  INR {Number(data.feeAmt).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </Text>
              </View>
              <View style={receiptStyles.dueRow}>
                <Text>Remaining Course Balance Due</Text>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  INR {Number(data.dueAmount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                </Text>
              </View>
            </View>
          </View>

          <View style={receiptStyles.footer}>
            <View>
              <Text style={{ fontSize: 8, fontFamily: "Helvetica-Bold", marginBottom: 2 }}>
                Submitted by: {data.submitBy ?? data.sName}
              </Text>
              <Text style={receiptStyles.footerNote}>
                Auto-generated serial receipt ({serialCode}) via Institute Manager. Keep for
                fee verification records.
              </Text>
            </View>
            <View style={receiptStyles.signBox}>
              <View style={receiptStyles.signLine} />
              <Text style={receiptStyles.signText}>Authorized Signatory</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function openRegistrationPdf(
  student: StudentPdfInput,
  installments: InstallmentPdfRow[] = [],
  institute?: InstitutePdfMeta
) {
  const blob = await pdf(
    <RegistrationDocument student={student} installments={installments} institute={institute} />
  ).toBlob();
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

export async function openReceiptPdf(data: ReceiptPdfInput) {
  const blob = await pdf(<ReceiptDocument data={data} />).toBlob();
  const url = URL.createObjectURL(blob);
  window.open(url, "_blank", "noopener,noreferrer");
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}
