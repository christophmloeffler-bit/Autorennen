// Die Modelle der Gegner laden und fahrbereit machen (Aufbau federt, Räder drehen und lenken)
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const DATEI=[null,'rivale.json','claus.json'],fertig=[];
export const setzeAuto=(id,scene)=>{fertig[id]=Promise.resolve(scene)};
export function holeAuto(id){return fertig[id]??=(async()=>{const r=await fetch(DATEI[id]);if(!r.ok)throw Error(DATEI[id]);const s=atob((await r.json())[0]),g=await new GLTFLoader().parseAsync(Uint8Array.from(s,c=>c.charCodeAt(0)).buffer,'');
 g.scene.traverse(o=>{if(!o.isMesh)return;const m=o.material,N=m.name;m.fog=false;if(/Deko/.test(N)){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.depthWrite=false;m.side=T.FrontSide;o.renderOrder=4}if(/Glas/.test(N)){m.depthWrite=false;m.side=T.FrontSide;o.renderOrder=5}if(/LED|Rueck/.test(N))m.emissiveIntensity=N=='LED'?4:1.4;if(m.map)m.map.anisotropy=8});return g.scene})().catch(e=>{fertig[id]=undefined;throw e})}
export function montiere(modell,schattenTex,sx,sz){const wagen=new T.Group(),bau=new T.Group(),k=modell.clone(),raeder=[],liste=[];wagen.rotation.order='YXZ';wagen.add(bau);k.position.set(0,0,0);k.traverse(o=>{if(/^Rad_\d$/.test(o.name))liste.push(o)});
 for(const o of liste){const p=new T.Group(),d=new T.Group();p.position.copy(o.position);o.position.set(0,0,0);o.removeFromParent();d.add(o);p.add(d);wagen.add(p);raeder.push({p,d,vorn:p.position.x<0})}
 bau.add(k);wagen.traverse(o=>{if(o.isMesh&&!/Glas|Linse|Deko/.test(o.material.name))o.castShadow=true});
 const ks=new T.Mesh(new T.PlaneGeometry(sx,sz),new T.MeshBasicMaterial({map:schattenTex,transparent:true,depthWrite:false,opacity:.75,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-16}));ks.rotation.x=-Math.PI/2;ks.position.y=.06;ks.renderOrder=2;wagen.add(ks);return{wagen,bau,raeder}}
