export const PRESENTATION_KEY='star-general.presentation.v1';
export function normalizePresentation(value={},reduced=false){
  if(!value||typeof value!=='object')value={};
  return {quality:value.quality==='low'?'low':'high',shake:Number.isFinite(value.shake)?Math.min(1,Math.max(0,value.shake)):reduced?0:.65,
    reduceMotion:typeof value.reduceMotion==='boolean'?value.reduceMotion:reduced,
    reduceFlashes:typeof value.reduceFlashes==='boolean'?value.reduceFlashes:reduced};
}
export function loadPresentation(storage,reduced=false){try{return normalizePresentation(JSON.parse(storage?.getItem(PRESENTATION_KEY)??'{}'),reduced);}catch{return normalizePresentation({},reduced);}}
