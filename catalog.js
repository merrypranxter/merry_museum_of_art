// Museum exhibit catalog. One entry = one artwork, not one application.
// All built-in studies are demonstration content, not imported artist works.
export const COLLECTIONS = [
 ['prism','Prismatic Collection'],['glitch','Glitch Core'],['fractal','Recursive Forms'],
 ['moire','Interference'],['noise','Noise & Chroma'],['pattern','Ornament'],
 ['symmetry','Symmetry'],['glyph','Glypharium'],['sculpture','Sculptural Mathematics'],
 ['experimental','Experimental Annex'],['worlds','Environmental Installations'],['optical','Optical Liar']
];
const names={
 prism:['Spectral Study','Refraction Study','Chromatic Fold','Light Study','Central Spectrum'],
 glitch:['Signal Study','Interrupted Raster','Displacement Study','Broken Sequence','Signal Field'],
 fractal:['Recursive Study','Deep Structure','Iterative Form','Recursion Study','Central Recursion'],
 moire:['Interference Study','Crossing Frequencies','Phase Study','Line Field','Optical Study'],
 noise:['Chromatic Noise','Organic Field','Color Study','Noise Structure','Central Field'],
 pattern:['Pattern Study','Repeat Study','Ornamental Field','Surface Study','Central Pattern'],
 symmetry:['Symmetry Study','Mirrored Field','Rotation Study','Radial Study','Central Symmetry'],
 glyph:['Glyph Study','Typographic Field','Symbol Study','Character Study','Central Field'],
 sculpture:['Form Study','Surface Study','Volume Study','Geometry Study','Central Form'],
 experimental:['Unclassified Study','Field Experiment','Coordinate Study','Prototype Study','Central Experiment'],
 worlds:['Atmospheric Study','Spatial Study','Light Field','Environmental Study','Central Study']
};
const kind={prism:0,glitch:1,fractal:2,moire:3};
export const PAGE_SIZE=5;
export const EXHIBITS=COLLECTIONS.filter(([id])=>id!=='moire'&&id!=='optical').flatMap(([collection])=>names[collection].map((title,i)=>({
 id:collection+'-study-'+(i+1),collection,title,artist:'Museum prototype',
 medium:'Generative study',type:'shader',engine:'study-v1',kind:kind[collection]??4,
 seed:i===4?7:i+1,aspect:1.25,frame:['gallery','float','ink','gallery','float'][i],
 interactive:collection!=='moire'&&[0,2,4].includes(i),placeholder:true
})));
// Source-derived works: exact upstream spatial engine, museum-selected recipes.
const moireRecipes=[
 ['star-crossed','STAR-CROSSED','prismAttack',11,1.05,.65,.6,.3],
 ['quasicrystal','QUASICRYSTAL QUEEN','starBruise',47,1.3,.8,.5,.6],
 ['vortex','VORTEX PELT','ultraviolet',87,1.2,.75,.8,.6],
 ['lissajous','LISSAJOUS LUNATIC','candyCore',31,1.1,.6,.8,.4],
 ['supermoire','SUPERMOIRÉ','pinkViolence',73,1.2,.7,.6,.5]
];
EXHIBITS.push(...moireRecipes.map(([preset,title,paletteKey,seed,density,beat,warp,twist],i)=>({
 id:'itsamoire-'+preset,collection:'moire',title,artist:'Merrypranxter',
 medium:'ITSAMOIRE · Palette-cycling interference',type:'shader',engine:'itsamoire-v1',
 seed,aspect:1.25,frame:['gallery','float','ink','gallery','float'][i],interactive:false,
 sourceRepo:'merrypranxter/itsamoire',sourceBlob:'98903611411c9b5e3daa2a9392a0a789b3820321',
 recipe:{preset,paletteKey,seed,density,beat,warp,twist,offset:0}
})));
// Optical Liar originals, new museum-selected compositions.
const opticalPalettes={
 acid:['#13021c','#00f9ed','#ff00bb','#dbff00','#ff7c00','#7b48ff'],
 arcade:['#080a27','#02fdcf','#e021ff','#f7ee09','#ff4f7a','#1765ff'],
 frank:['#25044b','#ff42d2','#00dfff','#f8ff28','#ff884b','#b66aff'],
 uv:['#120322','#7d2aff','#ff009f','#0cffef','#f9ff06','#ff6700']
};
const opticalWorks=[
 {id:'optical-ghost',title:'Phantom Contour',kernel:'ghost',palette:'frank',interactive:false,params:{lobes:7,density:15}},
 {id:'optical-vortex-a',title:'Phase Defect I',kernel:'vortex',palette:'acid',interactive:true,charges:[1,-1],params:{frequency:3.2,boil:3}},
 {id:'optical-boundary',title:'Boundary Boil',kernel:'boundary',palette:'arcade',interactive:false,params:{density:21,lobes:8,frequency:19}},
 {id:'optical-vortex-b',title:'Phase Defect II',kernel:'vortex',palette:'uv',interactive:true,charges:[2,-1],params:{frequency:2.5,boil:4},nodes:[[-.23,-.1],[.18,.18]]}
];
EXHIBITS.push(...opticalWorks.map((w,i)=>({
 id:w.id,collection:'optical',title:w.title,artist:'Merrypranxter',
 medium:'Optical Liar · Mathematical stimulus',type:'shader',engine:'optical-liar-v1',
 aspect:1.25,frame:['gallery','float','ink','gallery'][i],interactive:w.interactive,
 sourceRepo:'merrypranxter/optical_liar',sourceBlob:'b01417190651c74a174be21d78cc050c3affe2e7',
 recipe:{kernel:w.kernel,palette:opticalPalettes[w.palette],params:w.params,charges:w.charges,nodes:w.nodes}
})));
EXHIBITS.push({
 id:'experimental-image-demo',collection:'experimental',title:'Print Study',
 artist:'Museum prototype',medium:'Static vector image',type:'image',
 src:'art/demo-print.svg',aspect:1.25,frame:'ink',interactive:false,placeholder:true
});
// To import a real artwork, add an object here or generate this module.
// Example loop: {id:'my-loop',collection:'noise',title:'Title',artist:'Merrypranxter',
// type:'video',src:'art/my-loop.mp4',poster:'art/my-loop.jpg',aspect:1,frame:'float'}
// Example still: {id:'my-print',collection:'pattern',title:'Title',type:'image',
// src:'art/my-print.png',aspect:1.5,frame:'gallery'}
// Only registered shader engines with input support may advertise interactivity.
export function normalizeExhibit(e){
 if(!e||!e.id||!e.title||!COLLECTIONS.some(c=>c[0]===e.collection))return null;
 if(!['image','video','shader'].includes(e.type))return null;
 if(e.type!=='shader'&&(typeof e.src!=='string'||!e.src.trim()))return null;
 if(e.type==='shader'&&!['study-v1','itsamoire-v1','optical-liar-v1'].includes(e.engine))return null;
 if(e.engine==='itsamoire-v1'&&(!e.recipe||e.collection!=='moire'))return null;
 if(e.engine==='optical-liar-v1'&&(!e.recipe||!['ghost','vortex','boundary'].includes(e.recipe.kernel)||!Array.isArray(e.recipe.palette)||e.recipe.palette.length!==6||!e.recipe.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c))))return null;
 const aspect=Number(e.aspect),seed=Number(e.seed),k=Number(e.kind);
 return {...e,artist:e.artist||'Merrypranxter',medium:e.medium||({image:'Digital print',video:'Animated loop',shader:'Live shader'}[e.type]),
 aspect:Number.isFinite(aspect)?Math.min(3,Math.max(.4,aspect)):1.25,
 seed:Number.isFinite(seed)?seed:1,kind:Number.isFinite(k)?Math.min(4,Math.max(0,k)):4,
 frame:['gallery','float','ink'].includes(e.frame)?e.frame:'gallery',
 interactive:e.type==='shader'&&e.interactive===true&&(e.engine==='study-v1'||(e.engine==='optical-liar-v1'&&e.recipe.kernel==='vortex'))};
}
export function getPage(collection,page=0){
 const seen=new Set(),all=EXHIBITS.map(normalizeExhibit).filter(e=>e&&e.collection===collection&&!seen.has(e.id)&&seen.add(e.id));
 const total=Math.max(1,Math.ceil(all.length/PAGE_SIZE));
 page=Math.min(total-1,Math.max(0,Math.floor(Number(page)||0)));
 return {page,total,items:all.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)};
}
