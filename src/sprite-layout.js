import { CROSSOVER_LAYOUT } from './crossover-layout.js?v=crossover21';
import { GUAN_LAYOUT } from './guan-layout.js?v=crossover21';
import { HD_LAYOUT } from './hd-layout.js?v=crossover21';
import { ULTIMATE_LAYOUT } from './ultimate-layout.js?v=crossover21';
import { COMBO_LAYOUT } from './combo-layout.js?v=crossover21';
import { ZHAO_LAYOUT } from './zhao-layout.js?v=crossover21';
import { EXTENDED_LAYOUT } from './extended-layout.js?v=crossover21';
// Source-pixel crop boundaries and boot baselines: [top, end, ground].
export const SPRITE_LAYOUT = {
  ...CROSSOVER_LAYOUT,
  ...ULTIMATE_LAYOUT,
  ...COMBO_LAYOUT,
  ...EXTENDED_LAYOUT,
  ...ZHAO_LAYOUT,
  ...HD_LAYOUT,
  ...GUAN_LAYOUT,
  machaoAnimation: { width: 1374, height: 1145, frames: [
    [[0,213,200],[0,212,200],[0,209,190],[0,214,194],[0,215,200],[0,213,200]],
    [[213,426,412],[212,437,412],[209,430,405],[214,417,408],[215,414,406],[213,426,412]],
    [[426,636,624],[437,634,622],[430,633,620],[417,631,620],[414,632,620],[426,632,624]],
    [[636,871,854],[634,878,853],[633,880,852],[631,857,851],[632,869,852],[632,887,853]],
    [[871,1145,1101],[878,1145,1100],[880,1145,1097],[857,1145,1051],[869,1145,1103],[887,1145,1099]],
  ] },
  dianweiAnimation: { width: 1374, height: 1145, frames: [
    [[0,221,208],[0,224,208],[0,225,207],[0,228,207],[0,228,207],[0,224,208]],
    [[221,443,423],[224,447,423],[225,433,423],[228,452,422],[228,464,422],[224,443,422]],
    [[443,688,652],[447,685,652],[433,680,652],[452,677,652],[464,683,653],[443,674,652]],
    [[688,900,879],[685,907,878],[680,905,878],[677,887,876],[683,888,877],[674,922,877]],
    [[900,1145,1111],[907,1145,1111],[905,1145,1110],[887,1145,1051],[888,1145,1107],[922,1145,1111]],
  ] },
  newUltimates: { width: 2172, height: 724, frames: [
    [[0,353,339],[0,366,330],[0,344,329],[0,356,329],[0,353,324],[0,347,325]],
    [[353,724,714],[366,724,714],[344,724,714],[356,724,714],[353,724,714],[347,724,714]],
  ] },
};
