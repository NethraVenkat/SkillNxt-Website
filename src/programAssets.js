// Programs-only asset roles. Original assets remain available to other pages.
export const projectArt=[
 {src:'/programs/project-story-wide.webp',width:1816,height:866,grade:0,alt:'Mira considers a river crossing in an illustrated adventure landscape',purpose:'Mira considers a river crossing',ratio:'2.1:1',interactive:false},
 {src:'/programs/project-planter-wide.webp',width:1817,height:866,grade:1,purpose:'Reservoir, delivery tube, planter and observation notebook',ratio:'2.1:1',interactive:false},
 {src:'/programs/project-venture-wide.webp',width:1816,height:866,grade:2,purpose:'Students plan a community lending shelf',ratio:'2.1:1',interactive:false}
];
export const rhythmArt=[
 {src:'/programs/rhythm-discover.webp',alt:'Two comparable plants, observation notebook and a magnifier'},
 {src:'/programs/rhythm-create.webp',alt:'Hands constructing a bottle reservoir and planter prototype'},
 {src:'/programs/rhythm-collaborate.webp',alt:'Illustrative students discussing a shared planter test plan'},
 {src:'/programs/rhythm-reflect.webp',alt:'Original and revised test setups with an observation notebook'}
].map(asset=>({...asset,width:1536,height:1024,ratio:'3:2',interactive:false}));
// Normalised source coordinates, shared by the map image, route and labels.
export const storyMap={src:'/programs/story-map.webp',width:1536,height:1024,ratio:'3:2',interactive:true,viewBox:[0,50,1000,490],
 start:[160,480],destination:[865,187],crossing:[500,367],
 direct:'M160 480Q220 468 285 414Q350 365 430 367',
 alternative:'M160 480Q115 440 120 360Q115 285 165 200Q175 110 265 107H720Q790 107 810 165L865 187',
 continuation:'M550 367Q660 350 750 310Q820 270 820 220L865 187'};


export const programAssetManifest=[
 {src:'/programs-project-studio.png',section:'Hero',grade:'all',purpose:'Notebook, robotics prototype and paper engineering',width:1536,height:1024,ratio:'3:2',interactive:false,retained:true},
 ...projectArt.map(a=>({...a,section:'Project Studio and learning-card thumbnail',retained:false})),
 {...storyMap,section:'Story decision',grade:0,purpose:'Two proposed plans in one coordinate system',displayViewBox:[0,50,1000,490]},
 {section:'Planter decision',grade:1,source:'ProgramDecisionVisuals.jsx',ratio:'700:360',interactive:true,purpose:'Fixed test setup with a changing outlet',coordinates:{outlet:[191,247],detail:[488,87],radii:[7,17]}},
 {section:'Lending-shelf decision',grade:2,source:'ProgramDecisionVisuals.jsx',ratio:'700:350',interactive:true,purpose:'Eight fixed shelf positions, one shared box size',coordinates:{columns:4,rows:2,first:[119,67],columnStep:117,rowStep:127}},
 ...rhythmArt.map((a,i)=>({...a,section:'Learning rhythm',grade:'all',stage:i,purpose:a.alt}))
];
