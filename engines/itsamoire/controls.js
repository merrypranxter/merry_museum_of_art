/* Advanced control schema: one source of truth for UI, validation, and defaults. */
export const ADVANCED_CONTROL_GROUPS = Object.freeze([
  {
    id: 'geometry', title: 'GEOMETRY / WARP THE WORLD',
    description: 'Rotate the coordinate system, stretch each axis, and move the focal point.',
    controls: [
      {key:'rotation', label:'ROTATION', unit:'°', min:-180,max:180,step:1,default:0,tip:'Rotate the underlying mathematical coordinate system.'},
      {key:'frequencyX', label:'X-AXIS FREQUENCY',unit:'×',min:0.025,max:20,step:0.001,curve:'log',default:1,tip:'Compress or stretch detail horizontally.'},
      {key:'frequencyY', label:'Y-AXIS FREQUENCY',unit:'×',min:0.025,max:20,step:0.001,curve:'log',default:1,tip:'Compress or stretch detail vertically.'},
      {key:'focalX',label:'FOCAL X',unit:'',min:-3,max:3,step:0.01,curve:'signed',default:0,tip:'Move the pattern center horizontally, relative to its smallest image dimension.'},
      {key:'focalY',label:'FOCAL Y',unit:'',min:-3,max:3,step:0.01,curve:'signed',default:0,tip:'Move the pattern center vertically, relative to its smallest image dimension.'},
      {key:'symmetry',label:'SYMMETRY SECTORS',unit:'',min:1,max:64,step:1,default:1,tip:'Fold the pattern into 2–64 mirrored wedge sectors. One sector means no folding.'},
      {key:'fold',label:'FOLD STRENGTH',unit:'',min:0,max:1,step:0.01,default:1,tip:'Blend the symmetry fold with the unmodified geometry. Works when symmetry is above 1.'},
    ]
  },
  {
    id:'topology', title:'TOPOLOGY / FOLD SPACE WRONG',
    description:'Nonlinear radial lenses, spiral displacement, skewed axes, and kaleidoscope seam rotation. Zero settings restore original math.',
    controls:[
      {key:'swirl',label:'SWIRL / SPIRAL DRAG',unit:' rad',min:-40,max:40,step:0.01,curve:'signed',default:0,tip:'Rotate nearby coordinates by a radius-dependent angle, bending straight interference into spirals.'},
      {key:'pinch',label:'CENTER PINCH / BULGE',unit:'',min:-0.99,max:8,step:0.01,curve:'signed',default:0,tip:'Compress (negative) or swell (positive) the center without changing export resolution.'},
      {key:'radialRipple',label:'RADIAL RIPPLE DEPTH',unit:'',min:-2,max:2,step:0.001,curve:'signed',default:0,tip:'Displace coordinates through concentric sinusoidal rings; negative reverses the displacement.'},
      {key:'rippleCount',label:'RIPPLE RING COUNT',unit:'',min:1,max:128,step:1,default:8,tip:'Control the number of radial ripple bands. Most visible with ripple depth above zero.'},
      {key:'shearX',label:'X-AXIS SHEAR',unit:'',min:-8,max:8,step:0.01,curve:'signed',default:0,tip:'Lean horizontal coordinates according to vertical position.'},
      {key:'shearY',label:'Y-AXIS SHEAR',unit:'',min:-8,max:8,step:0.01,curve:'signed',default:0,tip:'Lean vertical coordinates according to horizontal position.'},
      {key:'foldAngle',label:'KALEIDO SEAM ANGLE',unit:'°',min:-180,max:180,step:1,default:0,tip:'Rotate the mirror wedge boundaries without changing the original coordinate rotation. Requires symmetry sectors above one.'}
    ]
  },
  {
    id:'interference', title:'INTERFERENCE / PHASE',
    description:'Shift the microscopic phase of the interference field independently from palette animation.',
    controls:[
      {key:'patternPhase',label:'PATTERN PHASE',unit:' rad',min:-6.28,max:6.28,step:0.04,default:0,tip:'Shift the underlying field before quantization; different from color-cycle offset.'}
    ]
  }  ,
  {
    id:'collision', title:'COLLISION / BREED TWO FIELDS',
    description:'Two independent mathematical gratings collide, then modulate the selected beast. Strength zero restores the original design exactly.',
    controls:[
      {key:'collisionStrength',label:'COLLISION STRENGTH',unit:'',min:0,max:1,step:0.01,default:0,tip:'Fade the collision in or out.'},
      {key:'fieldA',label:'FIELD A',unit:'',min:0,max:6,step:1,default:0,options:['Parallel waves','Radial rings','Spiral','Square lattice','Hexagonal lattice','Hyperbolic saddle','Quasicrystal'],tip:'First independent wave geometry.'},
      {key:'fieldB',label:'FIELD B',unit:'',min:0,max:6,step:1,default:0,options:['Parallel waves','Radial rings','Spiral','Square lattice','Hexagonal lattice','Hyperbolic saddle','Quasicrystal'],tip:'Second independent wave geometry.'},
      {key:'collisionFrequency',label:'FIELD FREQUENCY',unit:' cycles',min:0.1,max:180,step:0.01,curve:'log',default:16,tip:'Base cycles per short canvas dimension.'},
      {key:'collisionRatio',label:'B / A FREQUENCY RATIO',unit:'×',min:0.05,max:20,step:0.001,curve:'log',default:1.04,tip:'Near one creates large beat envelopes; other ratios form harmonic collisions.'},
      {key:'collisionAngle',label:'A ORIENTATION',unit:'°',min:-180,max:180,step:1,default:0,tip:'Rotate both fields together.'},
      {key:'collisionDetune',label:'B RELATIVE ANGLE',unit:'°',min:-180,max:180,step:0.01,curve:'signed',default:3,tip:'Very small angular offsets can make very large interference structures.'},
      {key:'collisionPhaseA',label:'A PHASE',unit:' rad',min:-6.28,max:6.28,step:0.01,default:0,tip:'Slide the first wave independently.'},
      {key:'collisionPhaseB',label:'B PHASE',unit:' rad',min:-6.28,max:6.28,step:0.01,default:0,tip:'Slide the second wave independently.'},
      {key:'collisionBlend',label:'COLLISION OPERATOR',unit:'',min:0,max:6,step:1,default:0,options:['Product / beats','Sum','Difference','Absolute difference','Maximum','Minimum','Phase modulation'],tip:'Mathematical operation combining A and B.'},
      {key:'collisionDepth',label:'PHASE DEPTH',unit:'',min:0.1,max:120,step:0.01,curve:'log',default:12,tip:'How strongly the combined field changes palette-index phase.'},
      {key:'collisionMix',label:'BEAST → PURE COLLISION',unit:'',min:0,max:1,step:0.01,default:0,tip:'At full strength, move from a hybrid toward just the two colliding fields.'},
      {key:'collisionX',label:'B OFFSET X',unit:'',min:-2,max:2,step:0.001,curve:'signed',default:0,tip:'Move the second field independently.'},
      {key:'collisionY',label:'B OFFSET Y',unit:'',min:-2,max:2,step:0.001,curve:'signed',default:0,tip:'Move the second field independently.'}
    ]
  }
,
  {
    id:'exotic',title:'EXOTIC DNA / MULTISCALE MATH',
    description:'Additional controls for the eight exotic beasts. The twelve classic beasts ignore these settings.',
    controls:[
      {key:'exoticLevels',label:'RECURSION / SOURCE COUNT',unit:'',min:1,max:6,step:1,default:4,tip:'Controls recursive octaves and diffraction sources where applicable.'},
      {key:'exoticRatio',label:'HARMONIC RATIO',unit:'×',min:1.01,max:4,step:0.001,curve:'log',default:1.61803398875,tip:'Controls spacing, scale or modulation relationships in the exotic fields.'},
      {key:'exoticDetail',label:'FRINGE PHASE DEPTH',unit:'',min:0.1,max:100,step:0.01,curve:'log',default:15,tip:'More phase depth produces finer palette contours; low depth emphasizes the underlying structure.'}
    ]
  },
  {
    id:'motion',title:'MOTION / MAKE THE MATH ALIVE',
    description:'Geometry and palette have independent clocks. Select a motion to begin; the master pause stops both.',
    controls:[
      {key:'motionMode',label:'MOTION TYPE',unit:'',min:0,max:8,step:1,default:0,options:['Off / classic','Breathing frequency','Orbital drift','Rotating space','Elastic shear','Spiral tide','Interference migration','Kaleidoscope swing','Harmonic morph'],tip:'All motion paths close mathematically at the loop boundary.'},
      {key:'motionAmount',label:'MOTION AMPLITUDE',unit:'',min:0,max:2,step:0.01,default:.35,tip:'Scale the geometric displacement. Zero is static.'},
      {key:'motionSeconds',label:'LOOP DURATION',unit:' s',min:2,max:30,step:0.1,default:8,tip:'Seconds per complete geometry loop.'},
      {key:'motionCycles',label:'CYCLES PER LOOP',unit:'',min:1,max:4,step:1,default:1,tip:'Integer repetitions keep the loop closed.'},
      {key:'motionPosition',label:'LOOP POSITION',unit:'',min:0,max:1,step:0.001,default:0,tip:'Scrub the exact geometry phase, including when paused.'},
      {key:'motionPalette',label:'PALETTE CYCLE',unit:'',min:0,max:1,step:1,default:1,options:['Hold colors','Cycle colors'],tip:'Independent palette clock; off holds the current palette phase.'},
      {key:'motionQuality',label:'LIVE PREVIEW QUALITY',unit:'',min:0,max:2,step:1,default:1,options:['Light','Balanced','Detailed'],tip:'Pixel budget for live animation. Still PNG and paused views use full output dimensions.'}
    ]
  }
]);
export const ADVANCED_CONTROLS = Object.freeze(ADVANCED_CONTROL_GROUPS.flatMap(g=>g.controls));
export const ADVANCED_DEFAULTS = Object.freeze(Object.fromEntries(ADVANCED_CONTROLS.map(c=>[c.key,c.default])));
export const BASIC_CONTROLS = Object.freeze({
  density: {min:0.01,max:30,step:0.001,curve:'log',default:1},
  beat: {min:0,max:12,step:0.001,curve:'signed',default:0.65},
  warp: {min:-10,max:10,step:0.001,curve:'signed',default:0.6},
  twist: {min:-12,max:12,step:0.001,curve:'signed',default:0.3},
});
export function boundedNumber(value, {min,max,default:defaultValue}) {
  if(value===null || value===undefined || value==='') return defaultValue;
  const parsed=Number(value);
  if(!Number.isFinite(parsed)) return defaultValue;
  return Math.max(min,Math.min(max,parsed));
}
export function normalizeAdvanced(config={}) {
  const result={};
  for(const spec of ADVANCED_CONTROLS) {
    const value=boundedNumber(config[spec.key],spec);
    result[spec.key]=spec.step===1?Math.round(value):value;
  }
  return result;
}
export function advancedHasSpatialChanges(values) {
  return ADVANCED_CONTROL_GROUPS.filter(g=>g.id==='geometry'||g.id==='topology').some(g=>g.controls.some(c=>values[c.key]!==c.default));
}

/* Slider coordinates are independent from stored physical parameters.
   Log scale for positive ratios; asinh for signed/zero-inclusive controls. */
const transform = (v,spec) => spec.curve==='log'?Math.log(v):Math.asinh(v/0.2);
const inverse = (v,spec) => spec.curve==='log'?Math.exp(v):0.2*Math.sinh(v);
export function sliderValue(value,spec){
  if(!spec.curve)return boundedNumber(value,spec);
  const lo=transform(spec.min,spec),hi=transform(spec.max,spec);
  return 1000*(transform(boundedNumber(value,spec),spec)-lo)/(hi-lo);
}
export function parameterValue(position,spec){
  if(!spec.curve)return boundedNumber(position,spec);
  const t=Math.max(0,Math.min(1,Number(position)/1000));
  const lo=transform(spec.min,spec),hi=transform(spec.max,spec);
  return boundedNumber(Number(inverse(lo+(hi-lo)*t,spec).toFixed(4)),spec);
}
export function configureSlider(input,spec,value){
  input.min=spec.curve?0:spec.min;
  input.max=spec.curve?1000:spec.max;
  input.step=spec.curve?1:spec.step;
  input.value=sliderValue(value,spec);
}
export const formatParameter=value=>Number(value.toFixed(4)).toString();
