import {buildIndexMap} from './engine.js';
self.onmessage=({data})=>{
 try{
  const indices=buildIndexMap(720,576,data.recipe,[720,576],[.5,.5]);
  self.postMessage({indices},[indices.buffer]);
 }catch(error){self.postMessage({error:String(error?.message||error)})}
};
