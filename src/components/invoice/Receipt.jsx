import React from 'react';
import { Page, Text, View, Document, PDFViewer, Image } from '@react-pdf/renderer';
import styles from './style';
import { Table, TD, TH, TR } from '@ag-media/react-pdf-table';
import { supabase_client } from '../../utils/supabaseClient';

// =========================
// PDF DOCUMENT (used by pdf().toBlob())
// =========================
export const ReceiptDocument = ({ data }) => {
  const dateToday = new Date();
  const today = dateToday.toLocaleDateString();

  const {
    receipt_no,
    student_id,
    s_name,
    f_name,
    mob,
    course,
    fee_amt,
    submit_by,
    no_of_installments,
  
    payment_mode,
  } = data || {};
const fetchdue = async (studentId) => {
  const { data, error } = await supabase_client
    .from("register_students")
    .select("course_fee, deposit_fee")
    .eq("student_id", studentId)
    .single();

  if (error) {
    console.log(error);
    return 0;
  }

  return Number(data.course_fee) - Number(data.deposit_fee);
};
console.log("Receipt No:", receipt_no);
console.log("Student ID:", student_id);
console.log("Student Name:", s_name);
console.log("Father Name:", f_name);
console.log("Mobile:", mob);
console.log("Course:", course);
console.log("Fee Amount:", fee_amt);
console.log("Submitted By:", submit_by);
console.log("No of Installments:", no_of_installments);
console.log("Payment Mode:", payment_mode);

  return (
    <Document>
      <Page size={'A6'} orientation="portrait">
        <View style={styles.border}>

          {/* Header */}
          <View style={styles.headinline}>
            <View style={styles.logo}>
              <Image src="https://i.ibb.co/9khvs1sy/ice-logo.jpg" style={{ width: 50, height: 50 }}/>
            </View>

            <View style={styles.titleContainer}>
              <View style={styles.r_head}>
                <Text>ICE COMPUTER INSTITUTE</Text>
              </View>

              <View style={styles.r_add}>
                <Text>
                  RAILWAY CROSSING W. BHOPA BAZAR{"\n"}
                  CHAURI CHAURA GORAKHPUR (U.P) - 273201
                </Text>
                <Text style={styles.bold}>MOB- +916388939189</Text>
              </View>
            </View>
          </View>

          {/* Title */}
          <View style={styles.r_receipt}>
            <Text>FEE RECEIPT</Text>
          </View>

          <View>
            <Text>----------------------------------------------</Text>
          </View>

          {/* Receipt No / Date */}
          <View style={styles.headinline}>
            <Text style={styles.r_no}>Receipt No - {receipt_no ?? ""}</Text>
            <Text style={styles.r_no}>Receipt Date - {today}</Text>
          </View>

          {/* Student Id / Name */}
          <View style={styles.headinline}>
            <Text style={styles.r_no}>Student Id - {student_id ?? ""}</Text>
            <Text style={styles.r_no}>Student Name - {s_name ?? ""}</Text>
          </View>

          {/* Father Name / Mobile */}
          <View style={styles.headinline}>
            <Text style={styles.r_no}>Father Name - {f_name ?? ""}</Text>
            <Text style={styles.r_no}>Mob - {mob ?? ""}</Text>
          </View>

          {/* Course / Installments */}
          <View style={styles.headinline}>
            <Text style={styles.r_no}>Course Name - {course ?? ""}</Text>
            <Text style={styles.r_no}>
              No of Installments - {no_of_installments ?? "-"}
            </Text>
          </View>

          {/* Table */}
          <Table>
            <TH style={styles.r_table}>
              <TD style={styles.cell}>Sr No.</TD>
              <TD style={styles.cell}>Fee</TD>
              <TD style={styles.cell}>Amount</TD>
            </TH>

            <TR style={[styles.r_table, styles.height]}>
              <TD style={styles.cell}>1</TD>
              <TD style={styles.cell}>Tuition Fee</TD>
              <TD style={styles.cell}>
                {Number(fee_amt ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </TD>
            </TR>

            <TR style={styles.r_table}>
              <TD style={[styles.cell, styles.bold, styles.cell2]}>Net Total</TD>
              <TD style={[styles.cell, styles.bold]}>
                {Number(fee_amt ?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </TD>
            </TR>

            <TR style={styles.r_table}>
              <TD style={[styles.cell, styles.bold, styles.cell2]}>Discount</TD>
              <TD style={[styles.cell, styles.bold]}>0</TD>
            </TR>

            <TR style={styles.r_table}>
              <TD style={[styles.cell, styles.bold, styles.cell2]}>Tax</TD>
              <TD style={[styles.cell, styles.bold]}>0</TD>
            </TR>

            <TR style={styles.r_table}>
              <TD style={[styles.cell, styles.bold, styles.cell2]}>Payment Mode</TD>
              <TD style={[styles.cell, styles.bold]}>{payment_mode ?? "Cash"}</TD>
            </TR>

            <TR style={styles.r_table}>
              <TD style={[styles.cell, styles.bold, styles.cell2]}>Due Amount</TD>
              <TD style={[styles.cell, styles.bold]}>
                {Number(fetchdue(student_id)?? 0).toLocaleString("en-IN", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </TD>
            </TR>
          </Table>

          <View style={styles.headinline}>
            <Text style={styles.r_no}>Submit By - {submit_by ?? ""}</Text>
            <Text style={[styles.r_no, styles.bold, styles.underline]}>Signature</Text>
          </View>

        </View>
      </Page>
    </Document>
  );
};

// =========================
// PREVIEW COMPONENT (uses PDFViewer in-browser)
// =========================
const Receipt = ({ data }) => {
  return (
    <div>
      <div className="w-full h-[800px]">
        <PDFViewer width={"100%"} height={"100%"}>
          <ReceiptDocument data={data} />
        </PDFViewer>
      </div>
    </div>
  );
};

export default Receipt;