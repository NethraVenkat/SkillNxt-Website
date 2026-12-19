import React from 'react';
// Source-alpha bounds remove unequal transparent margins without changing the artwork.
const bounds=[[61,45,428,458],[526,24,502,478],[1064,24,424,460],[40,543,458,450],[515,542,491,439],[1027,537,489,461]];
export default function StationArt({index,className=''}){return <span aria-hidden="true" className={'lw-station-art '+className} data-station-art={index}>{index===1?<img src="/learning-model-bench.webp" alt="" width="1280" height="1280" decoding="async"/>:<svg viewBox={bounds[index].join(' ')} preserveAspectRatio="xMidYMid meet" focusable="false"><image href="/learning-world-stations.webp" width="1536" height="1024"/></svg>}</span>;}
