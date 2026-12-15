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
import {feedbackSources} from './engines/shaderslop/feedback-sources.js';
import {archive} from './engines/shaderslop/archive.js';
const replacedStudyIds=new Set(['fractal-study-1','fractal-study-2','fractal-study-3','glitch-study-2','experimental-study-1','experimental-study-2','symmetry-study-2','symmetry-study-3','glyph-study-2','glyph-study-3','glitch-study-1','glitch-study-3','glitch-study-4','sculpture-study-1','sculpture-study-2','sculpture-study-3']);
export const EXHIBITS=COLLECTIONS.filter(([id])=>id!=='moire'&&id!=='optical'&&id!=='pattern'&&id!=='noise'&&id!=='prism'&&id!=='worlds').flatMap(([collection])=>names[collection].map((title,i)=>({
 id:collection+'-study-'+(i+1),collection,title,artist:'Museum prototype',
 medium:'Generative study',type:'shader',engine:'study-v1',kind:kind[collection]??4,
 seed:i===4?7:i+1,aspect:1.25,frame:['gallery','float','ink','gallery','float'][i],
 interactive:collection!=='moire'&&[0,2,4].includes(i),placeholder:true
}))).filter(e=>!replacedStudyIds.has(e.id));
// Source-derived works: exact upstream spatial engine, museum-selected recipes.
const moireRecipes=[
 ['star-crossed','STAR-CROSSED','prismAttack',11,1.05,.65,.6,.3],
 ['quasicrystal','QUASICRYSTAL QUEEN','starBruise',47,1.3,.8,.5,.6],
 ['vortex','VORTEX PELT','ultraviolet',87,1.2,.75,.8,.6],
 ['lissajous','LISSAJOUS LUNATIC','candyCore',31,1.1,.6,.8,.4],
 ['supermoire','SUPERMOIRÉ','pinkViolence',73,1.2,.7,.6,.5]
];
EXHIBITS.push(...moireRecipes.map(([preset,title,paletteKey,seed,density,beat,warp,twist],i)=>({
 id:'itsamoire-'+preset,collection:'moire',title,artist:'Astral Trash (Merry)',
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
 id:w.id,collection:'optical',title:w.title,artist:'Astral Trash (Merry)',
 medium:'Optical Liar · Mathematical stimulus',type:'shader',engine:'optical-liar-v1',
 aspect:1.25,frame:['gallery','float','ink','gallery'][i],interactive:w.interactive,
 sourceRepo:'merrypranxter/optical_liar',sourceBlob:'b01417190651c74a174be21d78cc050c3affe2e7',
 recipe:{kernel:w.kernel,palette:opticalPalettes[w.palette],params:w.params,charges:w.charges,nodes:w.nodes}
})));
// Original Linoleumancy palettes, curated motif/layout combinations.
const linoWorks=[
 {id:'lino-atomic',title:'Atomic Domesticity',palette:['#19172f','#ff3979','#f8ef44','#13c6ca','#f97c24'],params:{motifA:12,motifB:15,uRepeatLayout:1,finish:1,motion:0,density:5,detail:4,blend:.32,grain:.45,warp:.15},seconds:9},
 {id:'lino-op',title:'Formica Phantasm',palette:['#231a2b','#fff0cc','#d5457e','#91bd42','#505cb1'],params:{motifA:28,motifB:22,uRepeatLayout:15,finish:2,motion:1,density:5.5,detail:6,blend:.45,grain:.4,warp:.22,uBreedOp:5},interactive:true,seconds:10},
 {id:'lino-botanical',title:'Botanical Broadcast',palette:['#41335f','#e5adcb','#b4d044','#eb794f','#69d4bd'],params:{motifA:29,motifB:31,uRepeatLayout:3,finish:3,motion:8,density:4.5,detail:5,blend:.37,grain:.38,warp:.2},seconds:12},
 {id:'lino-glitter',title:'Disco Formica',palette:['#2a1e54','#ee4494','#f0db67','#14bdc3','#8d70f0'],params:{motifA:24,motifB:17,uRepeatLayout:2,finish:0,motion:2,density:5,detail:4,blend:.4,grain:.25,warp:.15,uGlitterOn:1,uGlitterAmount:.45,uGlitterSize:1.5},seconds:10},
 {id:'lino-breed',title:'Wallpaper Possession',palette:['#20174a','#e2fe75','#b52fea','#fa6b51','#61d6c3'],params:{motifA:13,motifB:26,uRepeatLayout:19,finish:1,motion:15,density:5,detail:5,blend:.5,grain:.4,warp:.18,uBreedOp:0},interactive:true,seconds:8}
];
EXHIBITS.push(...linoWorks.map((w,i)=>({
 id:w.id,collection:'pattern',title:w.title,artist:'Astral Trash (Merry)',
 medium:'Linoleumancy · Procedural ornamental print',type:'shader',engine:'linoleumancy-v1',
 aspect:1.25,frame:['gallery','float','ink','gallery','float'][i],interactive:w.interactive===true,
 sourceRepo:'merrypranxter/linoleumancy',sourceBlob:'36830ea493b470d50dbf53314c860ca509a29c11',
 recipe:{palette:w.palette,params:w.params,seconds:w.seconds}
})));
// More Noise Candy: original Strata Relief + Colorama, no 3D editor imported.
const candyWorks=[
 {id:'candy-fordite',title:'Chromatic Excavation',palette:['#090716','#29d9e6','#8c9ef0','#ff4280','#ff7333','#2e0f3d'],scalar:{u_engine:12,u_density:9,u_strataSeed:7,uStrataRelief:.65},post:{uPaletteFreq:1.34,uPalettePhase:.68},seconds:12},
 {id:'candy-agate',title:'Synthetic Agate',palette:['#160b29','#60f9d0','#c9ff58','#ffca80','#ff52a8','#542680'],scalar:{u_engine:2,u_density:8,u_warp:1.3,uStrataSharpness:.48},post:{uPaletteFreq:1.1,uPalettePhase:.23},interactive:true,seconds:10},
 {id:'candy-cubic',title:'Pigment Singularity',palette:['#0a0c14','#00e5a0','#d4ff33','#ff4fa3','#7a5cff','#14102b'],scalar:{u_engine:23,u_density:6,u_warp:.8,uStrataZoom:.85},post:{uPaletteFreq:1.2,uPalettePhase:.42,uPigmentMode:2,uPigmentMix:.45},seconds:14},
 {id:'candy-roses',title:'Powdered Rosette',palette:['#100923','#321287','#7052ef','#ff63c3','#8bdcff','#2b164b'],scalar:{u_engine:6,u_density:7,u_symmetry:7,u_warp:.7},post:{uPaletteFreq:1.4,uPalettePhase:.15,uChromaSpread:1.2},interactive:true,seconds:12},
 {id:'candy-fold',title:'Color Fold',palette:['#130c30','#3959dc','#00d5e7','#fcf06e','#ff477e','#631b81'],scalar:{u_engine:3,u_density:6,u_warp:1,u_breedEngine:10,u_breedEnabled:1,u_breedMode:3,u_breedStrength:.35},post:{uPaletteFreq:1.25,uPalettePhase:.5},seconds:16}
];
EXHIBITS.push(...candyWorks.map((w,i)=>({
 id:w.id,collection:'noise',title:w.title,artist:'Astral Trash (Merry)',
 medium:'More Noise Candy · Strata Relief / Colorama',type:'shader',engine:'more-noise-candy-v1',
 aspect:1.25,frame:['gallery','float','ink','gallery','float'][i],interactive:w.interactive===true,
 sourceRepo:'merrypranxter/more_noise_candy',sourceBlob:'36f59ca9a52a11a2c4f4044cb008021c03958aac',
 recipe:{palette:w.palette,scalar:w.scalar,post:w.post,seconds:w.seconds}
})));
// Oracle optical laboratories, with the original Garden ecology on a small host.
const oracleWorks=[
 {id:'oracle-dichroic',title:'Dichroic Protozoa',lab:'anatomy',palette:['#232b58','#87e1d1','#c2b5ff','#f8c9da','#fcf6d5'],seed:271,law:'quantum',hostMix:.26,settings:{anatomyMode:'glass organisms',anatomyLayout:'floating colonies',anatomyGlass:.95,anatomyIridescence:.95,anatomyShells:4,anatomyAmount:.88}},
 {id:'oracle-cathedral',title:'Iridescent Architecture',lab:'prism',palette:['#f72585','#00f5d4','#d5ff00','#ff7a00','#7209b7'],seed:137,law:'territories',hostMix:.32,interactive:true,settings:{prismMode:'cathedral',prismAmount:.9,prismBiref:.85,prismStereo:.5,prismContrast:.5,prismFold:8}},
 {id:'oracle-mineral',title:'Mineral Circulatory System',lab:'anatomy',palette:['#031b34','#155d93','#18dcc7','#76f5ff','#9262ff'],seed:910,law:'predation',hostMix:.36,settings:{anatomyMode:'mineral veins',anatomyLayout:'branching colony',anatomyVeins:1,anatomyWarp:.72,anatomyIridescence:.95,anatomyAmount:.9}},
 {id:'oracle-histology',title:'Impossible Histology',lab:'anatomy',palette:['#19062c','#5133a7','#b547bf','#ed7bbf','#92a9ef'],seed:461,law:'quantum',hostMix:.28,interactive:true,settings:{anatomyMode:'chimeric anatomy',anatomyLayout:'branching colony',anatomyAmount:.86,anatomyVeins:.85,anatomyNerves:.72,anatomyDots:.68,anatomyShells:4}},
 {id:'oracle-diffraction',title:'Diffraction Reliquary',lab:'prism',palette:['#ff94d8','#ff487e','#31ddff','#ffe562','#6c48ec'],seed:718,law:'cannibal',hostMix:.3,settings:{prismMode:'diffraction fans',prismAmount:.88,prismDiffraction:1,prismFold:12,prismScale:.95}}
];
EXHIBITS.push(...oracleWorks.map((w,i)=>({
 id:w.id,collection:'prism',title:w.title,artist:'Astral Trash (Merry)',
 medium:'Phosphor Candy Oracle · Living optical study',type:'shader',engine:'phosphor-oracle-v1',
 aspect:1.25,frame:['gallery','float','ink','gallery','float'][i],interactive:w.interactive===true,
 sourceRepo:'merrypranxter/phosphor_candy_oracle',sourceBlob:w.lab==='prism'?'63b215a07eaea2c2651c2fe8fae4639f4f4139f8':'ccf7f97715ff43d49d19ab8819f3af8d390683d7',
 recipe:{lab:w.lab,palette:w.palette,settings:w.settings,seed:w.seed,law:w.law,hostMix:w.hostMix}
})));
// Archived compositions, not new recipes from the source app engines.
const archiveWorks=[
 {archiveId:'fractal-circuit',collection:'fractal',title:'Colorful Fractals',interactive:true,start:0,speed:.75,frame:'gallery',maxQuality:2},
 {archiveId:'fractal-rainbow',collection:'fractal',title:'Rainbow Fractal',start:0,speed:.8,frame:'float',maxQuality:2},
 {archiveId:'fractal-acid',collection:'fractal',title:'Acidic Neon Fractal',start:2,speed:.5,frame:'ink',maxQuality:1},
 {archiveId:'glitchscape',collection:'glitch',title:'Glitchscape',start:8.4,speed:0,staticOnly:true,frame:'gallery',maxQuality:2},
 {archiveId:'chromasoup',collection:'experimental',title:'Chromasoup',start:0,speed:.75,frame:'float',maxQuality:2},
 {archiveId:'quasi-oscillator',collection:'symmetry',title:'Quasicrystal Oscillator',start:1.7,speed:.45,frame:'gallery',maxQuality:2},
 {archiveId:'quasifunk',collection:'symmetry',title:'Quasifunk',start:0,speed:.65,frame:'float',maxQuality:2},
 {archiveId:'tarot',collection:'glyph',title:'Tarot Math',start:1.1,speed:.6,frame:'ink',maxQuality:2,aspect:.8},
 {archiveId:'iching',collection:'glyph',title:'Acid I Ching',start:0,speed:.6,frame:'float',maxQuality:2},
 {archiveId:'acid-candy',collection:'glitch',title:'Acidic Candy',start:0,speed:.65,frame:'gallery',maxQuality:2},
 {archiveId:'glitchiness',collection:'glitch',title:'Glitchiness',start:4.3,speed:0,staticOnly:true,frame:'ink',maxQuality:2},
 {archiveId:'neon-oracle',collection:'glitch',title:'Neon Trash Oracle',interactive:true,start:0,speed:.5,frame:'float',maxQuality:1}
];
EXHIBITS.push(...archiveWorks.map(w=>({
 id:'archive-'+w.archiveId,collection:w.collection,title:w.title,artist:'Astral Trash (Merry)',
 medium:w.staticOnly?'ShaderSlop Designs · Archived shader still':'ShaderSlop Designs · Archived live shader',
 type:'shader',engine:'shaderslop-v1',aspect:w.aspect||1.25,frame:w.frame,interactive:w.interactive===true,
 staticOnly:w.staticOnly===true,maxQuality:w.maxQuality,sourceRepo:'merrypranxter/shaderslop_designs',sourceFile:archive[w.archiveId].file,sourceBlob:archive[w.archiveId].blob,
 recipe:{archiveId:w.archiveId,start:w.start,speed:w.speed}
})));
// Archived stateful works, using their real simulation and display passes.
EXHIBITS.push(...[
 {feedbackId:'reaction',collection:'experimental',title:'Dynamic Interactive Design',frame:'ink',maxQuality:1},
 {feedbackId:'cathedral',collection:'prism',title:'Chimeric Prism Cathedral',frame:'float',maxQuality:1}
].map(w=>({
 id:'archive-feedback-'+w.feedbackId,collection:w.collection,title:w.title,artist:'Astral Trash (Merry)',
 medium:'ShaderSlop Designs · Living feedback artwork',type:'shader',engine:'shaderslop-feedback-v1',
 aspect:1.25,frame:w.frame,interactive:true,maxQuality:w.maxQuality,sourceRepo:'merrypranxter/shaderslop_designs',
 sourceFile:feedbackSources[w.feedbackId].file,sourceBlob:feedbackSources[w.feedbackId].blob,
 recipe:{feedbackId:w.feedbackId}
})));
// Original Shapeshift generator with museum-curated shape recipes and skins.
const sculptureWorks=[
 {id:'shape-organism',title:'Anatomy of a Hypersurface',shape:{family:'Superorganism',seed:8127,complexity:7,detail:32,shape:.68,twist:.52,ripple:.12,warp:.09},palette:['#171043','#6334f5','#ff42c5','#f6ee55','#00dfba']},
 {id:'shape-knot',title:'Impossible Braid',shape:{family:'Braided knot',seed:3409,complexity:9,detail:32,tube:.24,shape:.85,twist:.33,bulge:.15,ripple:.06,warp:.06},palette:['#26113f','#de256f','#ff9f42','#eafa55','#14c5e3']},
 {id:'shape-gyroid',title:'Porous Infinity',shape:{family:'Gyroid shell',seed:1976,complexity:5,detail:28,tube:.16,shape:.4,twist:.3,ripple:.06,warp:.05},palette:['#18153d','#7350ef','#00e4ce','#f7ff80','#ff58b6']}
];
EXHIBITS.push(...sculptureWorks.map(w=>({
 id:w.id,collection:'sculpture',title:w.title,artist:'Astral Trash (Merry)',medium:'Shapeshift 3D · Mathematical sculpture',
 type:'sculpture',engine:'shapeshift-v1',interactive:w.id!=='shape-knot',sourceRepo:'merrypranxter/shapeshift_3D',
 sourceBlob:'4e275f944fd0921cb1ae0a65238f941ed55277bc',recipe:{shape:w.shape,palette:w.palette,skinMode:sculptureWorks.indexOf(w)}
})));
EXHIBITS.push({
 id:'experimental-image-demo',collection:'experimental',title:'Print Study',
 artist:'Museum prototype',medium:'Static vector image',type:'image',
 src:'art/demo-print.svg',aspect:1.25,frame:'ink',interactive:false,placeholder:true
});
// To import a real artwork, add an object here or generate this module.
// Example loop: {id:'my-loop',collection:'noise',title:'Title',artist:'Astral Trash (Merry)',
// type:'video',src:'art/my-loop.mp4',poster:'art/my-loop.jpg',aspect:1,frame:'float'}
// Example still: {id:'my-print',collection:'pattern',title:'Title',type:'image',
// src:'art/my-print.png',aspect:1.5,frame:'gallery'}
// Only registered shader engines with input support may advertise interactivity.
export function normalizeExhibit(e){
 if(!e||!e.id||!e.title||!COLLECTIONS.some(c=>c[0]===e.collection))return null;
 if(!['image','video','shader','sculpture'].includes(e.type))return null;
 if(['image','video'].includes(e.type)&&(typeof e.src!=='string'||!e.src.trim()))return null;
 if(e.type==='shader'&&!['study-v1','itsamoire-v1','optical-liar-v1','linoleumancy-v1','more-noise-candy-v1','phosphor-oracle-v1','shaderslop-v1','shaderslop-feedback-v1'].includes(e.engine))return null;
 if(e.engine==='itsamoire-v1'&&(!e.recipe||e.collection!=='moire'))return null;
 if(e.engine==='optical-liar-v1'&&(!e.recipe||!['ghost','vortex','boundary'].includes(e.recipe.kernel)||!Array.isArray(e.recipe.palette)||e.recipe.palette.length!==6||!e.recipe.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c))))return null;
 if(e.engine==='linoleumancy-v1'&&(!e.recipe||!Array.isArray(e.recipe.palette)||e.recipe.palette.length!==5||!e.recipe.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c))||!e.recipe.params||!Object.values(e.recipe.params).every(Number.isFinite)))return null;
 if(e.engine==='more-noise-candy-v1'&&(!e.recipe||!Array.isArray(e.recipe.palette)||e.recipe.palette.length!==6||!e.recipe.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c))||!e.recipe.scalar||!e.recipe.post||![...Object.values(e.recipe.scalar),...Object.values(e.recipe.post)].every(Number.isFinite)))return null;
 if(e.engine==='phosphor-oracle-v1'&&(!e.recipe||!['anatomy','prism'].includes(e.recipe.lab)||!Array.isArray(e.recipe.palette)||e.recipe.palette.length!==5||!e.recipe.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c))||!e.recipe.settings||!['quantum','territories','predation','cannibal'].includes(e.recipe.law)))return null;
 if(e.engine==='shaderslop-v1'&&(!e.recipe||!Object.prototype.hasOwnProperty.call(archive,e.recipe.archiveId)||!Number.isFinite(e.recipe.start)||!Number.isFinite(e.recipe.speed)))return null;
 if(e.engine==='shaderslop-feedback-v1'&&(!e.recipe||!Object.prototype.hasOwnProperty.call(feedbackSources,e.recipe.feedbackId)))return null;
 if(e.type==='sculpture'&&(e.collection!=='sculpture'||e.engine!=='shapeshift-v1'||!e.recipe?.shape||!['Superorganism','Braided knot','Gyroid shell'].includes(e.recipe.shape.family)||!Number.isInteger(e.recipe.shape.detail)||e.recipe.shape.detail<22||e.recipe.shape.detail>32||!Array.isArray(e.recipe.palette)||e.recipe.palette.length<2||!e.recipe.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c))))return null;
 const aspect=Number(e.aspect),seed=Number(e.seed),k=Number(e.kind);
 return {...e,artist:e.artist||'Astral Trash (Merry)',medium:e.medium||({image:'Digital print',video:'Animated loop',shader:'Live shader'}[e.type]),
 aspect:Number.isFinite(aspect)?Math.min(3,Math.max(.4,aspect)):1.25,
 seed:Number.isFinite(seed)?seed:1,kind:Number.isFinite(k)?Math.min(4,Math.max(0,k)):4,
 frame:['gallery','float','ink'].includes(e.frame)?e.frame:'gallery',
 interactive:(e.type==='sculpture'&&e.engine==='shapeshift-v1'&&e.interactive===true)||(e.type==='shader'&&e.interactive===true&&(e.engine==='study-v1'||e.engine==='linoleumancy-v1'||e.engine==='more-noise-candy-v1'||e.engine==='phosphor-oracle-v1'||e.engine==='shaderslop-feedback-v1'||(e.engine==='shaderslop-v1'&&!e.staticOnly&&archive[e.recipe.archiveId].mouse)||(e.engine==='optical-liar-v1'&&e.recipe.kernel==='vortex')))};
}
export function getPage(collection,page=0){
 const seen=new Set(),all=EXHIBITS.map(normalizeExhibit).filter(e=>e&&e.collection===collection&&!seen.has(e.id)&&seen.add(e.id));
 const total=Math.max(1,Math.ceil(all.length/PAGE_SIZE));
 page=Math.min(total-1,Math.max(0,Math.floor(Number(page)||0)));
 return {page,total,items:all.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE)};
}
