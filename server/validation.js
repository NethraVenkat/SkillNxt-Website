const limits={id:36,name:90,role:90,school:150,email:254,city:90,grades:3,message:500,phone:40,category:10,childGrade:1,organisation:150};
export function validateEnquiry(body){
 const values={},errors={};
 const explicit=body?.category!=null;
 for(const [key,max] of Object.entries(limits)){
  const raw=body?.[key];values[key]=typeof raw==='string'?raw.trim():'';
  if(values[key].length>max||(raw!=null&&typeof raw!=='string'))errors[key]='Enter a valid value.';
 }
 if(!explicit)values.category='school';
 if(!['school','parent','other'].includes(values.category))errors.category='Choose an enquiry category.';
 const required=['name','email'];
 if(values.category==='school')required.push('role','school','city','grades',...(explicit?['phone']:[]));
 if(values.category==='parent')required.push('phone','city','childGrade');
 if(values.category==='other')required.push('message');
 for(const key of required)if(!values[key])errors[key]=key==='grades'?'Choose a grade band.':key==='childGrade'?'Choose your child’s grade.':'Please complete this field.';
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.id))errors.id='Refresh the page and try again.';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email))errors.email='Enter a valid email address.';
 if(values.category==='school'&&!['3-5','6-7','8-9','all'].includes(values.grades))errors.grades='Choose a grade band.';
 if(values.category==='parent'&&!/^[3-9]$/.test(values.childGrade))errors.childGrade='Choose a grade from 3 to 9.';
 if(values.phone){const digits=values.phone.replace(/\D/g,'');if(!/^\+?[\d\s().-]+$/.test(values.phone)||digits.length<7||digits.length>15)errors.phone='Enter a valid phone number, including the country code if needed.';}
 return {values,errors};
}
