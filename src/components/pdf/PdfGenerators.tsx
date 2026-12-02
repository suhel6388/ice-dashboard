"use client";

import { Document, Image as PdfImage, Page, StyleSheet, Text, View, pdf } from "@react-pdf/renderer";
import { Table, TD, TH, TR } from "@ag-media/react-pdf-table";
import { INSTITUTE_INFO } from "@/lib/constants";

const styles = StyleSheet.create({
  page: {
    backgroundColor: "#ffffff",
    color: "#1e293b",
    fontFamily: "Times-Roman",
    fontSize: 11,
    paddingHorizontal: 36,
    paddingVertical: 28,
  },
  header: {
    borderBottomWidth: 2,
    borderBottomColor: "#1e293b",
    paddingBottom: 8,
    marginBottom: 14,
    textAlign: "center",
  },
  title: {
    fontSize: 20,
    fontFamily: "Times-Bold",
  },
  subtitle: {
    fontSize: 10,
    marginTop: 2,
  },
  photoBox: {
    width: 88,
    height: 98,
    borderWidth: 1.5,
    borderColor: "#1e293b",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    alignSelf: "flex-end",
  },
  tableWrap: {
    borderWidth: 1,
    borderColor: "#1e293b",
    marginBottom: 14,
  },
  cellHead: {
    fontFamily: "Times-Bold",
    padding: 5,
    backgroundColor: "#f1f5f9",
    fontSize: 10,
  },
  cellBody: {
    padding: 5,
    fontSize: 10,
  },
  declarationTitle: {
    fontFamily: "Times-Bold",
    fontSize: 11,
    marginTop: 10,
    marginBottom: 4,
  },
  declarationText: {
    fontSize: 10,
    lineHeight: 1.4,
  },
  signatureLine: {
    marginTop: 32,
    textAlign: "right",
    fontFamily: "Times-Bold",
    textDecoration: "underline",
  },
  // Receipt A6 styles
  receiptOuter: {
    borderWidth: 1.5,
    borderColor: "#1e293b",
    margin: 10,
    padding: 10,
    height: "93%",
    fontFamily: "Times-Roman",
  },
  receiptHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#1e293b",
    paddingBottom: 6,
    marginBottom: 6,
  },
  receiptTitle: {
    fontSize: 12,
    fontFamily: "Times-Bold",
    textAlign: "center",
    textDecoration: "underline",
    marginVertical: 4,
  },
  receiptMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
    fontSize: 9,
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
}: {
  student: StudentPdfInput;
  installments: InstallmentPdfRow[];
}) {
  const dueFee = Math.max(0, Number(student.courseFee) - Number(student.depositFee));
  return (
    <Document>
      <Page size="A4" orientation="portrait" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{INSTITUTE_INFO.name.toUpperCase()}</Text>
          <Text style={styles.subtitle}>
            {INSTITUTE_INFO.addressLine1}, {INSTITUTE_INFO.addressLine2}
          </Text>
          <Text style={styles.subtitle}>MOB - {INSTITUTE_INFO.phoneAdmission}</Text>
        </View>

        <View style={styles.photoBox}>
          <Text style={{ fontSize: 9 }}>Paste Photo Here</Text>
        </View>

        <View style={styles.tableWrap}>
          <Table>
            <TH>
              <TD style={styles.cellHead}>Student ID</TD>
              <TD style={styles.cellHead}>Admission Date</TD>
              <TD style={styles.cellHead}>Signature of Student</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{student.studentId}</TD>
              <TD style={styles.cellBody}>{String(student.admissionDate).slice(0, 10)}</TD>
              <TD style={styles.cellBody}> </TD>
            </TR>

            <TH>
              <TD style={styles.cellHead}>Student Name</TD>
              <TD style={styles.cellHead}>Father Name</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{student.sName}</TD>
              <TD style={styles.cellBody}>{student.fName}</TD>
            </TR>

            <TH>
              <TD style={styles.cellHead}>Mother Name</TD>
              <TD style={styles.cellHead}>Date of Birth</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{student.mName}</TD>
              <TD style={styles.cellBody}>{String(student.dob).slice(0, 10)}</TD>
            </TR>

            <TH>
              <TD style={styles.cellHead}>Gender</TD>
              <TD style={styles.cellHead}>Mobile No</TD>
              <TD style={styles.cellHead}>Course</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{student.gender}</TD>
              <TD style={styles.cellBody}>{student.mob}</TD>
              <TD style={styles.cellBody}>{student.course}</TD>
            </TR>

            <TH>
              <TD style={styles.cellHead}>Address</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{student.address}</TD>
            </TR>

            <TH>
              <TD style={styles.cellHead}>Duration</TD>
              <TD style={styles.cellHead}>Admission Fee</TD>
              <TD style={styles.cellHead}>Course Fee</TD>
              <TD style={styles.cellHead}>Deposit Fee</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{student.courseDuration ?? "—"}</TD>
              <TD style={styles.cellBody}>{String(student.addFee)}</TD>
              <TD style={styles.cellBody}>{String(student.courseFee)}</TD>
              <TD style={styles.cellBody}>{String(student.depositFee)}</TD>
            </TR>

            <TH>
              <TD style={styles.cellHead}>Due Fee</TD>
              <TD style={styles.cellHead}>SR No</TD>
              <TD style={styles.cellHead}>Installments</TD>
            </TH>
            <TR>
              <TD style={styles.cellBody}>{String(dueFee)}</TD>
              <TD style={styles.cellBody}>{String(student.srNo ?? "—")}</TD>
              <TD style={styles.cellBody}>{String(student.noOfInstallment ?? 0)}</TD>
            </TR>
          </Table>
        </View>

        {installments.length > 0 && (
          <View style={styles.tableWrap}>
            <Table>
              <TH>
                <TD style={styles.cellHead}>Installment No</TD>
                <TD style={styles.cellHead}>Due Date</TD>
                <TD style={styles.cellHead}>Amount</TD>
              </TH>
              {installments.map((item, idx) => (
                <TR key={item.srNo ?? idx}>
                  <TD style={styles.cellBody}>{String(item.installmentNo ?? idx + 1)}</TD>
                  <TD style={styles.cellBody}>{item.dueDate ? String(item.dueDate).slice(0, 10) : "—"}</TD>
                  <TD style={styles.cellBody}>{String(item.amount ?? 0)}</TD>
                </TR>
              ))}
            </Table>
          </View>
        )}

        <Text style={styles.declarationTitle}>DECLARATION</Text>
        <Text style={styles.declarationText}>
          I hereby declare that all the information provided above is true and correct to the best
          of my knowledge and belief. I understand that any false information or misrepresentation
          may lead to rejection of my application or disciplinary action.
        </Text>
        <Text style={styles.signatureLine}>Signature Of Candidate</Text>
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
}

function ReceiptDocument({ data }: { data: ReceiptPdfInput }) {
  const logoSrc =
    typeof window !== "undefined" ? `${window.location.origin}/ice_logo.jpg` : "/ice_logo.jpg";

  return (
    <Document>
      <Page size="A6" orientation="portrait">
        <View style={styles.receiptOuter}>
          <View style={styles.receiptHeadRow}>
            <PdfImage src={logoSrc} style={{ width: 42, height: 42 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 11, fontFamily: "Times-Bold", textAlign: "center" }}>
                {INSTITUTE_INFO.name.toUpperCase()}
              </Text>
              <Text style={{ fontSize: 6.5, textAlign: "center", marginTop: 2 }}>
                {INSTITUTE_INFO.addressLine1}, {INSTITUTE_INFO.addressLine2}
              </Text>
              <Text style={{ fontSize: 7, fontFamily: "Times-Bold", textAlign: "center", marginTop: 1 }}>
                MOB - {INSTITUTE_INFO.phonePrimary}
              </Text>
            </View>
          </View>

          <Text style={styles.receiptTitle}>FEE RECEIPT</Text>

          <View style={styles.receiptMetaRow}>
            <Text>Receipt No: {data.receiptNo}</Text>
            <Text>Date: {String(data.date).slice(0, 10)}</Text>
          </View>
          <View style={styles.receiptMetaRow}>
            <Text>Student ID: {data.studentId}</Text>
            <Text>Course: {data.course}</Text>
          </View>
          <View style={styles.receiptMetaRow}>
            <Text>Student: {data.sName}</Text>
          </View>
          <View style={styles.receiptMetaRow}>
            <Text>Father: {data.fName ?? "—"}</Text>
            <Text>Mob: {data.mob}</Text>
          </View>

          <View style={{ borderWidth: 1, borderColor: "#1e293b", marginTop: 6 }}>
            <Table>
              <TH>
                <TD style={styles.cellHead}>Sr</TD>
                <TD style={styles.cellHead}>Particulars</TD>
                <TD style={styles.cellHead}>Amount (INR)</TD>
              </TH>
              <TR>
                <TD style={styles.cellBody}>1</TD>
                <TD style={styles.cellBody}>Tuition Fee</TD>
                <TD style={styles.cellBody}>{Number(data.feeAmt).toFixed(2)}</TD>
              </TR>
              <TR>
                <TD style={styles.cellBody}> </TD>
                <TD style={styles.cellHead}>Payment Mode</TD>
                <TD style={styles.cellBody}>{data.paymentMode ?? "Cash"}</TD>
              </TR>
              <TR>
                <TD style={styles.cellBody}> </TD>
                <TD style={styles.cellHead}>Remaining Due</TD>
                <TD style={styles.cellBody}>{Number(data.dueAmount).toFixed(2)}</TD>
              </TR>
            </Table>
          </View>

          <View style={[styles.receiptMetaRow, { marginTop: 22 }]}>
            <Text>Submitted By: {data.submitBy ?? data.sName}</Text>
            <Text style={{ fontFamily: "Times-Bold", textDecoration: "underline" }}>
              Authorized Signature
            </Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}

export async function openRegistrationPdf(
  student: StudentPdfInput,
  installments: InstallmentPdfRow[] = []
) {
  const blob = await pdf(
    <RegistrationDocument student={student} installments={installments} />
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
