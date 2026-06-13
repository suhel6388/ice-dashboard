import React from 'react';
import { Page, Text, View, Document, PDFViewer } from '@react-pdf/renderer';
import styles from './style';
import { Table, TD, TH, TR, } from '@ag-media/react-pdf-table';
import { AlignCenter } from 'lucide-react';
// Create Document Component





const Registrationform = () => {
  const installmentData = [
  { sr_no: 1, installment_date: "2026-01-10", amount_paid: 1000 },
  { sr_no: 2, installment_date: "2026-02-10", amount_paid: 1200 },
  { sr_no: 3, installment_date: "2026-03-10", amount_paid: 1500 },
  { sr_no: 4, installment_date: "2026-04-10", amount_paid: 1000 },
  { sr_no: 5, installment_date: "2026-05-10", amount_paid: 1800 },
  { sr_no: 6, installment_date: "2026-06-10", amount_paid: 2000 },
  { sr_no: 7, installment_date: "2026-07-10", amount_paid: 1500 },
  { sr_no: 8, installment_date: "2026-08-10", amount_paid: 2200 },
  { sr_no: 9, installment_date: "2026-09-10", amount_paid: 1000 },
  { sr_no: 10, installment_date: "2026-10-10", amount_paid: 2500 },
  { sr_no: 11, installment_date: "2026-11-10", amount_paid: 1800 },
  { sr_no: 12, installment_date: "2026-12-10", amount_paid: 2000 },
  { sr_no: 13, installment_date: "2027-01-10", amount_paid: 1500 },
  { sr_no: 14, installment_date: "2027-02-10", amount_paid: 1200 },
  { sr_no: 15, installment_date: "2027-03-10", amount_paid: 3000 },
  { sr_no: 16, installment_date: "2027-04-10", amount_paid: 1700 },
  { sr_no: 17, installment_date: "2027-05-10", amount_paid: 2000 },
  { sr_no: 18, installment_date: "2027-06-10", amount_paid: 2500 },
  { sr_no: 19, installment_date: "2027-07-10", amount_paid: 1800 },
  { sr_no: 20, installment_date: "2027-08-10", amount_paid: 2200 }
];
  const RegisterPDF = () => (

    <Document>
      <Page size="A4" orientation='portrait' style={styles.page}>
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


           <Table >
          <TR style={styles.photo}>
            <TD>
               Paste photo here
            </TD>
          </TR>
        </Table>

        {/* Student  id , admision date , Photo, and  signature */}
     

        <Table style={[styles.t_head,]}>

          <TH  style={styles.HEIGHT}>
            <TD style={[styles.cell]}>Student ID</TD>
            <TD style={styles.cell}>Admision Date</TD>
            <TD style={styles.cell}>Signature Of Student</TD>

          </TH>

          <TR  style={styles.HEIGHT}>
            <TD style={styles.cell}>ICE202626</TD>
            <TD style={styles.cell}>12/06/2026</TD>
            <TD style={styles.cell}></TD>

          </TR>
          -----------------------------------------------------------------
          <TH style={[styles.row3,]} >
            <TD >Student Name</TD>
            <TD >Father Name</TD>


          </TH>


          <TR style={styles.row3}>

            <TD >SUHEL ALI</TD>
            <TD >JAKIR HUSAIN</TD>


          </TR>
----------------------------------
           <TH style={styles.row3} >
            <TD >MOTER NAME</TD>
            <TD >DOB</TD>


          </TH>


          <TR style={styles.row3}>
            <TD >NAJMA</TD>
            <TD >02/04/2005</TD>
            


          </TR>
----------------------------
 <TH style={styles.row3} >
            <TD >GENDER</TD>
            <TD >OCCUPTION</TD>


          </TH>


          <TR style={styles.row3}>
            <TD >MALE</TD>
            <TD >STUDENT</TD>

            


          </TR>
-----------------------------


----------------------------

 <TH style={[styles.cell, styles.t_top]} >
            <TD >MOBILE NO</TD>
            <TD >ADDRESS</TD>
             <TD >COURSE</TD>



          </TH>


          <TR style={styles.cell}>
            <TD >+91 9669969969</TD>
            <TD >MUNDERA BAZAR CHAURI CHAURA GORAKHPUR</TD>
              <TD > ADCA</TD>

            

    
          </TR>

-----------------------------


----------------------------

 <TH style={styles.cell} >
            <TD > COURSE DURATION </TD>
           <TD > ADMISION FEE</TD>
            <TD >COURSE FEE</TD>
            <TD >DEPOSIT FEE</TD>
             



          </TH>


          <TR style={styles.cell}>
            <TD > 12 MONTHS </TD>
            <TD > 300</TD>
            <TD > 10,000</TD>
            <TD > 0</TD>
              

            

    
          </TR>

-----------------------------

----------------------------

 <TH style={styles.cell} >
          
             <TD >DUE FEE</TD>
             
           <TD >SR NO</TD>
             <TD >NO OF INSTALLMENT</TD>
            
           



          </TH>


          <TR style={styles.cell}>
          
              <TD > 10,000</TD>
                
            <TD > 1</TD>
            <TD > 10</TD>
            
        

            

    
          </TR>

-----------------------------
----------------------------

 <TH style={styles.cell} >
              <TD >SR NO.</TD>
             
             <TD >INSTALLMENT  DATES</TD>
             
          
             <TD >AMOUNT PAID </TD>
            
           



          </TH>


    
  {installmentData.map((item) => (
    <TR key={item.sr_no}>
      <TD> {String(item.sr_no)}</TD>
      <TD> {item.installment_date}</TD>
      <TD> {String(item.amount_paid)}</TD>
    </TR>
  ))}

          

-------------------------------------------






        </Table>
        <View>
          <Text style={styles.bold}>   DECLARATION :-  </Text>
          <Text>
           
I hereby declare that all the information provided above is true and correct to the best of my knowledge and belief. I understand that any false information or misrepresentation may lead to rejection of my application or disciplinary action.

          </Text>
          
          <Text style={[styles.bold, styles.t_top, styles.underline]}>   Signature Of Candidate </Text>
        </View>

      </Page>
    </Document>


  );
  return (
    <div>
      <div className='w-full h-[800px]'>
        <PDFViewer width={'100%'} height={"100%"}>
          <RegisterPDF />
        </PDFViewer>
      </div>
    </div>
  );
}

export default Registrationform;
