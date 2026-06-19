import React, { useEffect, useState } from 'react';
import { Page, Text, View, Document, PDFViewer } from '@react-pdf/renderer';
import styles from './style';
import { Table, TD, TH, TR } from '@ag-media/react-pdf-table';

// ✅ Named export so Addstudent can import it for pdf() blob generation
export const RegisterPDF = ({ data, installmentData = [] }) => (
  <Document>
    <Page size="A4" orientation="portrait" style={styles.page}>
      <View style={styles.page}>
        <Text style={styles.title}>ICE COMPUTER INSTITUTE</Text>
      </View>

      <View>
        <Text style={styles.subtitle}>Address- Bhopa Bazar Chauri Chaura Gorakhpur</Text>
      </View>
      <View>
        <Text style={styles.subtitle}>MOB - +91 84232 82543</Text>
      </View>
      <View>
        <Text style={styles.subtitle}>______________________________________________________________</Text>
        
      </View>

      {/* Photo box */}
      <Table>
        <TR style={styles.photo}>
          <TD>Paste photo here</TD>
        </TR>
      </Table>

      <Table style={styles.t_head}>
        {/* Row: Student ID, Admission Date, Signature */}
        <TH style={styles.HEIGHT}>
          <TD style={styles.cell}>Student ID</TD>
          <TD style={styles.cell}>Admission Date</TD>
          <TD style={styles.cell}>Signature Of Student</TD>
        </TH>
        <TR style={styles.HEIGHT}>
          <TD style={styles.cell}>{data.student_id}</TD>
          <TD style={styles.cell}>{data.admision_date}</TD>
          <TD style={styles.cell}></TD>
        </TR>

        {/* Row: Student Name, Father Name */}
        <TH style={styles.row3}>
          <TD>Student Name</TD>
          <TD>Father Name</TD>
        </TH>
        <TR style={styles.row3}>
          <TD>{data.s_name}</TD>
          <TD>{data.f_name}</TD>
        </TR>

        {/* Row: Mother Name, DOB */}
        <TH style={styles.row3}>
          <TD>Mother Name</TD>
          <TD>DOB</TD>
        </TH>
        <TR style={styles.row3}>
          <TD>{data.m_name}</TD>
          <TD>{data.dob}</TD>
        </TR>

        {/* Row: Gender, Occupation */}
        <TH style={styles.row3}>
          <TD>Gender</TD>
          <TD>Occupation</TD>
        </TH>
        <TR style={styles.row3}>
          <TD>{data.gender}</TD>
          <TD>Student</TD>
        </TR>

        {/* Row: Mobile, Address, Course */}
        <TH style={[styles.cell, styles.t_top]}>
          <TD>Mobile No</TD>
          <TD>Address</TD>
          <TD>Course</TD>
        </TH>
        <TR style={styles.cell}>
          <TD>{data.mob}</TD>
          <TD>{data.address}</TD>
          <TD>{data.course}</TD>
        </TR>

        {/* Row: Course Duration, Admission Fee, Course Fee, Deposit Fee */}
        <TH style={styles.cell}>
          <TD>Course Duration</TD>
          <TD>Admission Fee</TD>
          <TD>Course Fee</TD>
          <TD>Deposit Fee</TD>
        </TH>
        <TR style={styles.cell}>
          <TD>{data.course_duration}</TD>
          <TD>{data.add_fee}</TD>
          <TD>{data.course_fee}</TD>
          <TD>{data.deposit_fee}</TD>
        </TR>

        {/* Row: Due Fee, SR No, No of Installments */}
        <TH style={styles.cell}>
          <TD>Due Fee</TD>
          <TD>SR No</TD>
          <TD>No Of Installments</TD>
        </TH>
        <TR style={styles.cell}>
          <TD>{String(Number(data.course_fee) - Number(data.deposit_fee))}</TD>
          <TD>{data.sr_no}</TD>
          <TD>{data.no_of_installment}</TD>
        </TR>

        {/* Installment Table Header */}
        <TH style={styles.cell}>
          <TD>SR No.</TD>
          <TD>Installment Dates</TD>
          <TD>Amount Paid</TD>
        </TH>

        {/* Installment Rows */}
        {installmentData.map((item) => (
          <TR key={item.sr_no}>
            <TD>{String(item.sr_no)}</TD>
            <TD>{item.due_date}</TD>
            <TD>{String(item.amount)}</TD>
          </TR>
        ))}
      </Table>

      {/* Declaration */}
      <View>
        <Text style={styles.bold}>   DECLARATION :-  </Text>
        <Text>
          I hereby declare that all the information provided above is true and correct to the best of
          my knowledge and belief. I understand that any false information or misrepresentation may
          lead to rejection of my application or disciplinary action.
        </Text>
        <Text style={[styles.bold, styles.t_top, styles.underline]}>
           Signature Of Candidate
        </Text>
      </View>
    </Page>
  </Document>
);

// Default export: the full viewer component (for displaying in browser)
const Registrationform = ({ data }) => {
  const [installmentData, setInstallmentData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInstallments = async () => {
      try {
        const { data: result, error: fetchError } = await supabase
          .from('installments')
          .select('*')
          .eq('student_id', data.student_id)
          .order('installment_date', { ascending: true });

        if (fetchError) throw fetchError;
        setInstallmentData(result || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (data?.student_id) {
      fetchInstallments();
    }
  }, [data?.student_id]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <div className="w-full h-[800px]">
        <PDFViewer width="100%" height="100%">
          <RegisterPDF data={data} installmentData={installmentData} />
        </PDFViewer>
      </div>
    </div>
  );
};

export default Registrationform;