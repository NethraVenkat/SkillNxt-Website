import React from 'react';
import Icon from './Icon';
export default function ProgramIcon({name,...props}){
 if(!['arrow','previous','next','pause','play','close','external','check'].includes(name))return <Icon name={name} {...props}/>;
 const shapes={arrow:<path d="M4 12h16m-6-6 6 6-6 6"/>,previous:<path d="m14 5-7 7 7 7"/>,next:<path d="m10 5 7 7-7 7"/>,pause:<path d="M8 4v16m8-16v16"/>,play:<path d="m7 4 13 8-13 8V4Z"/>,close:<path d="m5 5 14 14M5 19 19 5"/>,external:<path d="M14 3h7v7m0-7L10 14M9 3H3v18h18v-6"/>,check:<path d="m4 12 5 5L20 6"/>};
 return <svg className="site-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>{shapes[name]}</svg>;
}
