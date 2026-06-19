// Create styles
import {Font, StyleSheet } from '@react-pdf/renderer';

 
 const styles = StyleSheet.create({
  page: { 
    backgroundColor:"#fff",
    color:"#262626",
    fontFamily:"Times-Roman",
    fontSize:"12px",
    padding:"5px 50px",
    display:"flex",
   alignItems:"center"
 
  }, 
 

   title:{
    fontSize:25,
    fontFamily:"Times-Bold",
    
    
   },
   subtitle:{
    fontSize:14,
     fontFamily:"Times-Bold",
     padding:"5px 3px"

   },
   t_head:{
          border: "1px solid black",
          display:"flex",
          justifyContent:"flex-start",
        padding: 2,
      
       
      
  

      
       
       
      },
      bold:{
            fontWeight: "bold",
      },
      underline:{
        textDecoration:"underline"
      },
     
    
      cell: {
  
     width:"100%",
  
    textAlign: "center",
    justifyContent:"center",
  },
  HEIGHT:{
    height:"3%"
  },
  height2:{
    height:"30"
  },
  row3:{
    width:"66.6%",
    

  },

  WXH:{
    width:"20px",
    height:"20px"
  
  },
  t_top:{
    marginTop:"40px"
  },
  photo:{
    width:"100px",
    height:"100px",
    border:"2px solid black",
    position:"absolute",
    right:"0",
    top:"40"

  },
  border:{
    border:"2px solid black",
   marginTop:"10px",
   marginBottom:"10px",
   marginLeft:"10px",
   marginRight:"10px",
   height:"94%",
   display:"flex",
   fontFamily:"Times-Roman"
  

  },
 headinline: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 10,
},

logo: {
  width: 60,
  height: 60,
},

titleContainer: {
  flex: 1,
  marginLeft: 15,
},

r_head: {
  fontSize: 13,
  fontWeight: 'bold',
  textAlign: 'center',
},

r_add: {
  fontSize: 6,
  textAlign: 'center',
},
r_receipt:{
  display:"flex",
  fontFamily:"Times-Roman",
  fontWeight:"bold",
  fontSize:"12px",
  justifyContent:"center",
  textAlign:"center",
  textDecoration:"underline"

},
r_no:{
  fontSize:"10px"
},
r_table:{
  fontSize:"10px",
  display:"flex",
  justifyContent:"center",
  alignContent:"center",
  textAlign:"center"
},
cell2:{
 
  marginLeft:'33%'
},
headvertical: {
  flexDirection: "column",
  gap: 4, // if supported
},
height:{
height:"40px"
}




 
   
});

   export default styles