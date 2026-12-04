import { CROSSOVER_KEYS } from './crossover-roster.js?v=crossover21';
// Six high-resolution drawn poses per clip, 3 columns × 2 rows.
export const HD_FIGHTER_KEYS = {
  ...CROSSOVER_KEYS,
  guanyu: ['guanHdSupport','guanHdRun','guanHdMelee1','guanHdMelee2','guanHdMelee3','guanHdMelee4','guanHdSkill'],
  yuefei: ['yueHdSupport','yueHdRun','yueHdLight','yueHdHeavy','yueHdSkill','yueHdUltimate','yueHdCombo3','yueHdCombo4'],
  lubu: ['lubuSummon','lubuGallop','lubuGodBow','lubuHdMelee1','lubuHdMelee2','lubuHdMelee3','lubuHdMelee4'],
};
export const HD_FILES = {
  ...Object.fromEntries(['support','run','melee1','melee2','melee3','melee4','skill'].map(name=>[`guanHd${name[0].toUpperCase()+name.slice(1)}`,`animation/hd-v17/guanyu-${name}`])),
  ...Object.fromEntries(['support','run','light','heavy','skill','ultimate','combo3','combo4'].map(name=>[`yueHd${name[0].toUpperCase()+name.slice(1)}`,`animation/hd-v15/yuefei-${name}`])),
  lubuSummon:'animation/hd-v15/lubu-summon',lubuGallop:'animation/hd-v15/lubu-gallop',lubuGodBow:'animation/hd-v15/lubu-bow',
  ...Object.fromEntries([1,2,3,4].map(i=>[`lubuHdMelee${i}`,`animation/hd-v15/lubu-melee${i}`])),
};
