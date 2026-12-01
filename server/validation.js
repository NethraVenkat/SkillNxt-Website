const limits={id:36,name:90,role:90,school:150,email:254,city:90,grades:3,message:500};

export function validateEnquiry(body){
 const values={};
 const errors={};
 for(const [key,max] of Object.entries(limits)){
  const raw=body?.[key];
  values[key]=typeof raw==='string'?raw.trim():'';
  if((key!=='message'&&!values[key])||values[key].length>max||(raw!=null&&typeof raw!=='string')){
   errors[key]='Enter a valid value.';
  }
 }
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.id)){
  errors.id='Refresh the page and try again.';
 }
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email='Enter a valid work email.';
 if(!['3-5','6-7','8-9','all'].includes(values.grades)) errors.grades='Choose a grade band.';
 return {values,errors};
}
