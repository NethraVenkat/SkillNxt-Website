import React from 'react';

const paths={
 idea:<><path d="M9 18h6m-5 3h4M8.5 14.5a6 6 0 1 1 7 0c-1 .8-1.5 1.5-1.5 3.5h-4c0-2-.5-2.7-1.5-3.5Z"/><path d="M12 2V1M3 5l1 1m16-1-1 1M2 12H1m22 0h-1"/></>,
 build:<><path d="m14 5 5 5m-8 2 7-7 3 3-7 7M3 21l7-7m-5-9 4 4-2 2-4-4V3h4l4 4m5 9 5 5m-1-5-4 4"/></>,
 speak:<><path d="M21 11a8 8 0 0 1-8 8H7l-5 3V11a9 9 0 0 1 18-4"/><path d="M7 10h7m-7 4h10"/></>,
 create:<><path d="M12 3v18M3 12h18M5 5l14 14M5 19 19 5"/><circle cx="12" cy="12" r="4"/></>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
 collaborate:<><circle cx="8" cy="7" r="3"/><circle cx="17" cy="8" r="2.5"/><path d="M2 20v-3a6 6 0 0 1 12 0v3m2-7a5 5 0 0 1 6 5v2"/></>,
 reflect:<><path d="M4 10a8 8 0 1 1 1 8M4 4v6h6m2-3v6l4 2"/></>,
 trophy:<><path d="M7 3h10v5a5 5 0 0 1-10 0V3Zm0 2H3v3a4 4 0 0 0 5 4m9-7h4v3a4 4 0 0 1-5 4M12 13v6m-5 2h10m-8-2h6"/></>,
 demo:<><rect x="3" y="4" width="18" height="13" rx="2"/><path d="m10 8 5 3-5 3V8Zm2 9v4m-5 0h10"/></>,
 industry:<><path d="M3 21V8l6 4V8l6 4V3h5v18H3Zm4-5h1m4 0h1m4 0h1"/></>,
 visit:<><rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 9h16m-12-6v6m8-6v6M7 19v2m10-2v2M8 14h1m6 0h1"/></>,
 digital:<><rect x="3" y="4" width="18" height="14" rx="2"/><path d="m9 9-3 2 3 2m6-4 3 2-3 2m-3 5v3m-4 0h8"/></>,
 money:<><circle cx="12" cy="12" r="9"/><path d="M8 7h8M8 10h8m-7-3c5 0 6 6 0 6l6 5"/></>,
 enterprise:<><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12c6 3 12 3 18 0m-9 1v3"/></>,
 heart:<><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></>
};
export default function Icon({name,className='',...props}){return <svg className={'site-icon '+className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...props}>{paths[name]||paths.idea}</svg>;}
