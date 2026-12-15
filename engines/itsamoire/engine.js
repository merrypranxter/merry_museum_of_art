import { BASIC_CONTROLS, boundedNumber, normalizeAdvanced, advancedHasSpatialChanges } from './controls.js';
import { prepareCollision } from './collision.js';
import { EXOTIC_PRESETS, prepareExotic } from './exotic.js';
/* IT'S A MOIRÉ — reusable, dependency-free pixel interference engine.
   Patterns are ORIGINAL procedural fields, not reconstructions of a source artist's work.
   Animation is deliberately palette-only: spatial indices do not move. */

export const RAINBOW = ['#ff0000','#ff7f00','#ffff00','#7fff00','#00ff00','#00ff7f','#00ffff','#007fff','#0000ff','#7f00ff','#ff00ff','#ff007f'];
export const PALETTES = {
  spectrum: { name: 'Full-spectrum seizure', colors: RAINBOW },
  acid: { name: 'Acid bath', colors: ['#fe0aaf','#ff6c00','#ffe900','#b9ff00','#39ff00','#00ffa2','#00efff','#008bff','#5421ff','#d000ff','#ff00a9','#ff3458'] },
  ultraviolet: { name: 'UV candy', colors: ['#fdff22','#fc00fb','#9700ff','#3925ff','#00b4ff','#00fbfd','#00ffb8','#aaff00','#ffdf00','#ff8200','#ff397c','#a300e8'] },
  candy: { name: 'Alien bubblegum', colors: ['#fc4acc','#ff94d8','#fcf248','#a7fb42','#34ebbc','#74dffb','#3e7afc','#aa7afc','#fe77e2','#ff8679','#ffbb59','#e6fe7d'] },
  mono: { name: 'Blacklight ink', colors: ['#030007','#160024','#32005c','#5800a2','#8915da','#c539fb','#ff40e8','#e43ffb','#a824e8','#6300ab','#30005f','#0c001b'] },
  toxic: { name: 'Toxic slime', colors: ['#f6ff00','#d8ff00','#93ff00','#39ff14','#00ff66','#00ffb7','#00fff0','#00cfff','#0088ff','#3f3dff','#9a00ff','#ff00d4'] },
  phosphor: { name: 'CRT phosphor', colors: ['#00ff66','#32ff7a','#6dff95','#b6ffb7','#e8ffe8','#7bffd9','#32ffd9','#00fff7','#00ddff','#00aaff','#0077ff','#1238ff'] },
  opal: { name: 'Opal prism', colors: ['#ffffff','#e8f6ff','#d4fffb','#cffff0','#e5ffd1','#fff9b8','#ffd8ff','#f2c7ff','#d5c8ff','#c8dcff','#b8f3ff','#f7dfff'] },
  chromeCandy: { name: 'Chrome candy', colors: ['#f3f7ff','#d7ecff','#a6d8ff','#7cf2ff','#98fffa','#d6fff7','#ffe6fb','#ffb8f2','#ff74de','#d84cff','#7a6cff','#3eb8ff'] },
  pinkViolence: { name: 'Pink/cyan violence', colors: ['#ff0080','#ff00b7','#ff38ff','#d000ff','#8600ff','#2f3cff','#00a2ff','#00ecff','#00ffd5','#35ff87','#d6ff00','#fff000'] },
  highlighter: { name: 'Highlighter demon', colors: ['#fbff12','#d8ff12','#97ff12','#53ff12','#12ff67','#12ffb6','#12f3ff','#12b6ff','#126bff','#5c12ff','#b112ff','#ff12c8'] },
  cobaltFire: { name: 'Cobalt fire', colors: ['#f8ff24','#ffb300','#ff6a00','#ff2d55','#ff00b3','#b100ff','#5a32ff','#114cff','#0088ff','#00d4ff','#00ffd9','#b8ff3d'] },
  laserLemon: { name: 'Laser lemon', colors: ['#fff200','#f6ff00','#d1ff00','#9dff00','#55ff00','#00ff66','#00ffb7','#00f5ff','#00b4ff','#006dff','#5f33ff','#ff00f5'] },
  ultravioletPop: { name: 'Ultraviolet pop', colors: ['#ffe600','#ffb000','#ff6eff','#ff29ff','#f000ff','#a400ff','#5d00ff','#243cff','#00a8ff','#00f6ff','#00ffcc','#89ff00'] },
  slimeParty: { name: 'Slime party', colors: ['#d6ff00','#b2ff00','#7dff00','#32ff00','#00ff3d','#00ff7a','#00ffbd','#00ffff','#00b8ff','#0072ff','#6723ff','#ff00c3'] },
  deepSpaceNeon: { name: 'Deep-space neon', colors: ['#02030f','#12002f','#2a0068','#4b00a8','#7a00ff','#b100ff','#ff00f0','#00e1ff','#00a4ff','#0057ff','#00ffb3','#d8ff00'] },
  bubbleRuin: { name: 'Bubblegum ruin', colors: ['#ff76d8','#ff98ea','#ffc2f4','#ffe06b','#fff48a','#c4ff75','#79ff9c','#62ffe2','#7edfff','#8ca8ff','#c18cff','#ff8fa1'] },
  prismAttack: { name: 'Prism attack', colors: ['#ff1744','#ff6d00','#ffd600','#aeea00','#00e676','#1de9b6','#00e5ff','#2979ff','#651fff','#d500f9','#ff4081','#ffffff'] },
  freezerBurn: { name: 'Freezer burn', colors: ['#ffffff','#dff6ff','#bff4ff','#87edff','#47deff','#00cfff','#00b5ff','#0098ff','#6b8cff','#a09bff','#d6d5ff','#f7f3ff'] },
  starBruise: { name: 'Star bruise', colors: ['#0a001f','#22004a','#430084','#6b00c7','#9700ff','#d100ff','#ff3bc1','#ff6f91','#5b8cff','#23c2ff','#6effff','#e9ff66'] },
  candyCore: { name: 'Candy core meltdown', colors: ['#ff4fa3','#ff6ed1','#ff95f4','#d2a8ff','#9cb8ff','#69d8ff','#5dfff2','#72ffbf','#b4ff72','#fff36a','#ffbe59','#ff7a59'] },
  ozone: { name: 'Ozone scream', colors: ['#f7ff00','#a8ff00','#00ff94','#00ffd9','#00f0ff','#00b0ff','#0064ff','#4636ff','#9f00ff','#f000ff','#ff00aa','#ff5f5f'] },
  astralJelly: { name: 'Astral jelly', colors: ['#ff00aa','#ff53d1','#ff9ff1','#d6b4ff','#9fc6ff','#69e2ff','#63fff2','#89ffcf','#c9ff86','#fff36f','#ffc66b','#ff8f9d'] },
  silverRainbow: { name: 'Silver rainbow', colors: ['#f8fbff','#e7efff','#d6e7ff','#d5f7ff','#e3fff8','#f7fff0','#fff8e9','#ffeef8','#f5e6ff','#e8dcff','#dce3ff','#edf7ff'] },
  glitchAngel: { name: 'Glitch angel', colors: ['#ffffff','#d7fbff','#8cf7ff','#2de7ff','#00b4ff','#2962ff','#7c4dff','#ea00ff','#ff4fd8','#ff8aa8','#f5ff66','#7dff7d'] },
  vampireDiscotheque: { name: 'Vampire discotheque', colors: ['#130016','#3a003f','#7a007f','#c1009b','#ff00b8','#ff4d8e','#ff7959','#ffbf00','#f0ff00','#6dff00','#00ff9f','#00d4ff'] }
};
export const PRESETS = [
  { id: 'star-crossed', name: 'STAR-CROSSED', hint: 'Saddle points / spectral fireworks' },
  { id: 'soap-cells', name: 'SOAP CELLS', hint: 'Impossible vibrating tiled cells' },
  { id: 'riptide', name: 'RIPTIDE', hint: 'Woven rivers / glitch horizons' },
  { id: 'vortex', name: 'VORTEX PELT', hint: 'Folded whirlpools / topological fur' },
  { id: 'fugue', name: 'FREQUENCY FUGUE', hint: 'High-density diagonal interference' },
  { id: 'aliens', name: 'ALIEN LATTICE', hint: 'Nonlinear geometric wallpaper' },
  { id: 'quasicrystal', name: 'QUASICRYSTAL QUEEN', hint: 'Five-direction quasiperiodic wave interference' },
  { id: 'lissajous', name: 'LISSAJOUS LUNATIC', hint: 'Entangled harmonic knot contours' },
  { id: 'voronoi', name: 'VORONOI VENOM', hint: 'Jittered nearest-neighbor alien membranes' },
  { id: 'lemniscate', name: 'LEMNISCATE LARVAE', hint: 'Cassini ovals with two feuding focal points' },
  { id: 'chirp', name: 'CHIRP DEMON', hint: 'Radial frequency acceleration and aliasing' },
  { id: 'parasite', name: 'PHASE PARASITE', hint: 'Interferometric vortices and phase singularities' },
  ...EXOTIC_PRESETS
];

export const RESOLUTIONS = [
  { value: '720x576', label: '720 × 576 · REFERENCE FORMAT' },
  { value: '1080x864', label: '1080 × 864 · BIGGER' },
  { value: '1440x1152', label: '1440 × 1152 · LARGE' },
  { value: '1920x1080', label: '1920 × 1080 · WIDESCREEN' },
  { value: '720x1280', label: '720 × 1280 · PORTRAIT 9:16' },
  { value: '1080x1920', label: '1080 × 1920 · PORTRAIT HD 9:16' },
  { value: '1440x2560', label: '1440 × 2560 · PORTRAIT HIGH RES 9:16' },
  { value: '1080x1080', label: '1080 × 1080 · SQUARE 1:1' },
  { value: '1440x1440', label: '1440 × 1440 · SQUARE LARGE 1:1' }
];

export const DEFAULTS = Object.freeze({
  preset: 'star-crossed', density: 1.0, beat: 0.65, warp: 0.6, twist: 0.3,
  seed: 11, resolution: '720x576', speed: 1, paletteKey: 'spectrum',
  offset: 0, sampling: 'smooth', zoom: 'fit'
});

const TAU = Math.PI * 2;
const fract = (x) => x - Math.floor(x);
const mod = (a,n) => ((a % n)+n) % n;
// Deterministic integer noise used for jittered Voronoi sites. No AI, no RNG
// state, and no transcendental hash calls for every pixel.
function siteNoise(ix,iy,seed,channel=0) {
  let value=(Math.imul(ix,374761393)^Math.imul(iy,668265263)^Math.imul(seed|0,1442695041)^Math.imul(channel+1,2246822519))|0;
  value=Math.imul(value^(value>>>13),1274126177);
  return ((value^(value>>>16))>>>0)/4294967296;
}

export function parseHex(hex) {
  if (!/^#[\da-f]{6}$/i.test(hex)) throw new Error(`Invalid color: ${hex}`);
  return [parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16)];
}
export function paletteRgb(hexColors) {
  if (!Array.isArray(hexColors) || hexColors.length !== 12) throw new Error('Expected twelve palette colors');
  return hexColors.map(parseHex);
}
export function decodeResolution(s) {
  const match = /^(\d+)x(\d+)$/.exec(s);
  if (!match) throw new Error('Invalid resolution');
  const w=Number(match[1]), h=Number(match[2]);
  if (w<32 || h<32 || w*h>6500000) throw new Error('Unsupported resolution');
  return [w,h];
}

// The index map is intentionally independent from palette and time.
// Scaling a high-frequency spatial field creates authentic screen-size-dependent aliasing.
export function buildIndexMap(w, h, options = {}, virtualSize = null, sampleOffset = [0,0]) {
  const cfg = {...DEFAULTS,...options};
  const density=boundedNumber(cfg.density,BASIC_CONTROLS.density);
  const beat=boundedNumber(cfg.beat,BASIC_CONTROLS.beat);
  const warp=boundedNumber(cfg.warp,BASIC_CONTROLS.warp);
  const twist=boundedNumber(cfg.twist,BASIC_CONTROLS.twist);
  const advanced=normalizeAdvanced(cfg);
  const seed=Number.isFinite(Number(cfg.seed))?Number(cfg.seed):0;
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w*h>6500000) throw new Error('Unsupported dimensions');
  const map=new Uint8Array(w*h);
  const vw=virtualSize?.[0]??w,vh=virtualSize?.[1]??h;
  const scale=Math.min(vw,vh);
  const centerX=vw*0.5, centerY=vh*0.5;
  const stepX=vw/w,stepY=vh/h;
  const freq=1.3*density;
  const delta=0.0018+0.021*beat;
  const spatialChanged=advancedHasSpatialChanges(advanced);
  const collide=prepareCollision(advanced);
  const exotic=prepareExotic(cfg.preset,{density,beat,warp,twist,seed,advanced});
  const theta=advanced.rotation*Math.PI/180;
  const sin=Math.sin(theta),cos=Math.cos(theta);
  const symmetryInterval=TAU/advanced.symmetry;
  let pos=0;
  for(let pixelY=0;pixelY<h;pixelY++) {
    for(let pixelX=0;pixelX<w;pixelX++,pos++) {
      let x=(pixelX+sampleOffset[0])*stepX,y=(pixelY+sampleOffset[1])*stepY;
      let X=(x-centerX)/scale;
      let Y=(y-centerY)/scale;
      // Neutral settings deliberately skip all transforms: old recipes remain byte-identical.
      if(spatialChanged) {
        const relativeX=X-advanced.focalX,relativeY=Y-advanced.focalY;
        const rotatedX=(relativeX*cos-relativeY*sin)*advanced.frequencyX;
        const rotatedY=(relativeX*sin+relativeY*cos)*advanced.frequencyY;
        // Orthogonal shears can combine to form oblique, non-Euclidean-looking
        // sampling projections. Compute from unmodified axes to avoid order bias.
        X=rotatedX+advanced.shearX*rotatedY;
        Y=rotatedY+advanced.shearY*rotatedX;
        // Skip nonlinear polar conversion at neutral settings so old recipes
        // retain exactly their original floating-point pathways.
        if(advanced.swirl!==0 || advanced.pinch!==0 || advanced.radialRipple!==0) {
          const radius=Math.hypot(X,Y);
          let displacedRadius=radius;
          if(advanced.pinch!==0){
            displacedRadius*=1+advanced.pinch*Math.exp(-6*radius*radius);
          }
          if(advanced.radialRipple!==0){
            displacedRadius+=advanced.radialRipple*Math.sin(radius*TAU*advanced.rippleCount);
          }
          const angle=Math.atan2(Y,X)+advanced.swirl*radius*Math.exp(-2*radius);
          X=displacedRadius*Math.cos(angle);
          Y=displacedRadius*Math.sin(angle);
        }
        if(advanced.symmetry>1 && advanced.fold>0) {
          const radius=Math.hypot(X,Y);
          const angle=Math.atan2(Y,X);
          const seam=advanced.foldAngle*Math.PI/180;
          const wedge=Math.abs(mod(angle-seam+symmetryInterval*0.5,symmetryInterval)-symmetryInterval*0.5)+seam;
          const foldedX=radius*Math.cos(wedge),foldedY=radius*Math.sin(wedge);
          X+=(foldedX-X)*advanced.fold;
          Y+=(foldedY-Y)*advanced.fold;
        }
        x=X*scale+centerX;
        y=Y*scale+centerY;
      }
      const r=Math.hypot(X,Y)+1e-5;
      const a=Math.atan2(Y,X);
      const s=seed*0.137;
      let p=0;
      if(exotic)p=exotic(X,Y,r,a);
      else switch(cfg.preset) {
        case 'soap-cells': {
          const repeat=14+density*20;
          const gx=fract(X*repeat+0.5)-0.5;
          const gy=fract(Y*repeat+0.5)-0.5;
          const rr=Math.hypot(gx,gy);
          const wobble=warp*0.07*Math.sin((X*23+Y*18)+s);
          p=rr*(300+180*density)+ 6.5*Math.sin(x*freq*1.16+y*(freq+delta)) +
            8.5*beat*Math.sin((gx-gy)*TAU*4+wobble) + twist*14*Math.sin(20*r+12*a);
          break;
        }
        case 'riptide': {
          const line=y*freq*1.5 + x*0.14*Math.sin(y*0.007+s);
          const ripple=warp*26*Math.sin(y*(0.018+delta)+seed*0.4);
          const twin=x*(freq*0.31+delta)+y*(freq*0.87);
          p=line + ripple + beat*19*Math.sin((line-twin)*0.032) + twist*18*Math.sin(X*13+Y*27+s);
          break;
        }
        case 'vortex': {
          const whorl=a*(8+16*twist)+r*(180*density);
          const curl=warp*24*Math.sin(a*5+r*15+s);
          p=whorl + curl + beat*31*Math.sin((X+Y)*freq*75+s) +
            Math.sin((x*Math.cos(a+twist*r*10)+y*Math.sin(a+twist*r*10))*freq);
          break;
        }
        case 'fugue': {
          const first=x*(1.73*freq)+y*(1.71*freq+delta);
          const second=x*(1.69*freq+delta)+y*(1.79*freq);
          p=first+warp*19*Math.sin(second*0.093)+beat*25*Math.sin((first-second)*0.19)+
            twist*13*Math.sin(r*95+a*7+s);
          break;
        }
        case 'aliens': {
          const u=x*freq+y*(0.27+delta);
          const v=y*freq-x*(0.19+delta);
          const constellation=Math.cos(X*52+Math.sin(Y*20+s)*warp*7)*Math.sin(Y*43+s);
          p=u*1.16 + beat*21*Math.sin(v*0.42)+warp*24*constellation +
            twist*40*Math.sin((X*X-Y*Y)*91+s);
          break;
        }
        case 'quasicrystal': {
          // A fivefold wave-star is quasiperiodic, not a repeated wallpaper cell.
          let primary=0,secondary=0;
          for(let k=0;k<5;k++) {
            const angle=k*TAU/5+0.2*twist;
            const proj=X*Math.cos(angle)+Y*Math.sin(angle);
            primary+=Math.cos(proj*75*density+s+k*0.4);
            secondary+=Math.cos(proj*(75*density+beat*11)+s*0.5-k*0.23);
          }
          p=primary*(32+14*warp)+secondary*beat*23+
            twist*18*Math.sin(a*5+r*25+s)+warp*23*Math.sin(primary-secondary);
          break;
        }
        case 'lissajous': {
          // Two independently modulated harmonic coordinate oscillators.
          const u=X*TAU*(2.5+2.2*density)+warp*1.8*Math.sin(Y*11+s);
          const v=Y*TAU*(3.5+1.5*density)+warp*1.8*Math.sin(X*13-s);
          const q=Math.sin(u+s)-Math.sin(v+beat*1.7);
          p=48*q+36*Math.cos(u*0.5+v*0.75+twist*5)+
            24*beat*Math.sin(3*u-2*v)+18*warp*Math.sin(q*5+r*9);
          break;
        }
        case 'voronoi': {
          // True squared distances to the two nearest jittered seed sites.
          // Cells locally compete; the gap between winners draws membranes.
          const repeat=8+14*density;
          const cx=X*repeat+warp*0.29*Math.sin(Y*18+s);
          const cy=Y*repeat+warp*0.29*Math.sin(X*18-s);
          const ix=Math.floor(cx),iy=Math.floor(cy);
          let nearest=Infinity,runnerUp=Infinity,owner=0;
          for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++) {
            const sx=ix+dx,sy=iy+dy;
            const px=sx+0.12+0.76*siteNoise(sx,sy,seed,0);
            const py=sy+0.12+0.76*siteNoise(sx,sy,seed,1);
            const d=(cx-px)**2+(cy-py)**2;
            if(d<nearest){runnerUp=nearest;nearest=d;owner=siteNoise(sx,sy,seed,2);}
            else if(d<runnerUp)runnerUp=d;
          }
          p=(runnerUp-nearest)*(100+115*beat)+nearest*(45+90*twist)+
            owner*TAU*26+warp*16*Math.sin(cx*1.3+cy*1.7+s);
          break;
        }
        case 'lemniscate': {
          // Cassini ovals are level sets of the product of distances to foci.
          const separation=0.18+0.22*twist;
          const d1=Math.hypot(X-separation,Y);
          const d2=Math.hypot(X+separation,Y);
          const cassini=d1*d2;
          const focusPhase=Math.atan2(Y,X-separation)-Math.atan2(Y,X+separation);
          p=(cassini-0.09)*(710+850*beat)*density+
            29*warp*Math.sin(13*focusPhase+s)+16*twist*Math.sin(41*d1-32*d2+s);
          break;
        }
        case 'chirp': {
          // Quadratic radial phase: wavelength decreases as radius increases.
          const radial=(65*r+890*r*r)*density;
          const counter=(85*r-700*r*r)*(density+beat*0.1);
          p=radial+beat*28*Math.sin(counter+s)+
            warp*22*Math.cos(a*(3+9*twist)+r*42+s)+
            24*twist*Math.sin(r*150+Math.sin(a*7)*warp*5);
          break;
        }
        case 'parasite': {
          // Branching phase singularities: two winding defects embedded in
          // competing plane waves. Their opposing winding creates dislocations.
          const v1=Math.atan2(Y-0.23,X-0.22);
          const v2=Math.atan2(Y+0.19,X+0.27);
          const wave=x*freq*0.95+y*freq*(0.3+beat*0.26);
          const defect=(v1-v2)*(18+20*twist);
          p=wave+defect+warp*32*Math.sin(v1*5-v2*3+r*25+s)+
            beat*25*Math.sin(x*(freq+delta)-y*(freq-delta)+defect*0.18);
          break;
        }
        case 'star-crossed':
        default: {
          const saddle=(X*X-Y*Y)*(1250+2300*beat);
          const shear=(x-y)*freq*1.5;
          const wave=warp*22*Math.sin((X+Y)*31+s)*Math.cos((X-Y)*23-s);
          p=saddle +shear +wave + twist*24*Math.sin(r*66-8*a) +
            15*beat*Math.sin(x*(freq+delta)+y*(freq-delta));
        }
      }
      if(collide)p=collide(X,Y,p);
      // One color per index, with phase quantization; dense sampling produces scale-dependent beats.
      map[pos]=mod(Math.floor((p+advanced.patternPhase)*(12/TAU)),12);
    }
  }
  return map;
}

export function drawIndices(ctx,indexMap,w,h,palette,phase=0) {
  const rgb=paletteRgb(palette);
  const image=ctx.createImageData(w,h);
  const data=image.data;
  const p=mod(Math.floor(phase),12);
  for(let i=0,k=0;i<indexMap.length;i++,k+=4) {
    const col=rgb[(indexMap[i]+p)%12];
    data[k]=col[0];data[k+1]=col[1];data[k+2]=col[2];data[k+3]=255;
  }
  ctx.putImageData(image,0,0);
}

export function randomSeed() {
  return Math.floor(Math.random()*1000000);
}

// staging verified engine source