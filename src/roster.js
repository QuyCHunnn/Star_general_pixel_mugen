import { CROSSOVER_CHARACTERS, CROSSOVER_FILES } from './crossover-roster.js?v=crossover21';
import { HD_FILES } from './hd-roster.js?v=crossover21';
import { COMBO_FILES } from './combo-data.js?v=crossover21';
import { EXTENDED_CHARACTERS } from './extended-roster.js?v=crossover21';
export const CHARACTERS = {
  lubu: { name: 'Lữ Bố', title: 'Phá Quân · MNQ-XH05', color: '#d984ff', skill: 'Xuyên Vân Tiễn', ultimate: 'Chiến Thần Giáng Thế',
    boxart: 'assets/boxart/lubu-user-v2.png', artPosition: '50% 50%', model: 'MNQ-XH05', style: 'Kích & cung', hp: 1000, speed: 265, damage: 1, reach: 0, cooldown: 3, ultimateDuration: 8,
    mountedUltimate: true, subtitle: 'XÍCH THỐ · GOD MODE · 8 GIÂY',
    description: 'Quét kích nối combo, bắn cung tầm xa. Triệu hồi Xích Thố để vào God Mode.',
    ultimateDetail: 'Cưỡi Xích Thố 8 giây, miễn sát thương, tăng sức mạnh và bắn loạt ba tên.',
    art: { sheet: 'lubuSlash', columns: 6, rows: 3, row: 0, frame: 0 },
    muzzle: { foot: [.75, .36], mounted: [.64, .33] } },
  zhao: { name: 'Triệu Vân', title: 'Bạch Long · MNP-XH05', color: '#79edff', skill: 'Long Nha', ultimate: 'Bạch Long Phá Trận',
    boxart: 'assets/boxart/zhao.jpg', artPosition: '40% 45%', model: 'MNP-XH05', style: 'Long thương', hp: 1000, speed: 280, damage: 1, reach: 0, cooldown: 3, ultimateDuration: 3.5,
    mountedUltimate: true, subtitle: 'BẠCH LONG MÃ · NGŨ LIÊN KÍCH',
    description: 'Long thương linh hoạt và long khí tầm xa. Bạch Long Mã lao kích năm nhịp.',
    ultimateDetail: 'Triệu hồi Bạch Long Mã, năm nhịp lao thương kèm long khí. Đối thủ có thể đỡ.',
    art: { sheet: 'zhaoSupport', columns: 3, rows: 2, row: 0, frame: 0 },
    portrait: [.10, .035, .15, .21],
    muzzle: { foot: [.76, .4], mounted: [.73, .33] } },
  dianwei: { name: 'Điển Vi', title: 'Ác Lai · MNP-XH16', color: '#ff987e', skill: 'Lang Trảo', ultimate: 'Ác Lai Cuồng Nộ',
    boxart: 'assets/boxart/dianwei-user-v2.png', artPosition: '50% 35%', model: 'MNP-XH16', style: 'Song kích · Giáp nặng', hp: 1200, speed: 225, damage: 1.18, reach: -15, cooldown: 4, ultimateDuration: 8,
    subtitle: 'MỞ GIÁP · CUỒNG CHIẾN · 8 GIÂY',
    description: 'Song kích nặng, máu cao. Ultimate ba nhịp lao và chém song kích, tăng sức mạnh và giảm sát thương.',
    ultimateDetail: 'Mở giáp, tự đánh ba nhịp song kích; cuồng chiến tăng sát thương 40%, ra đòn nhanh hơn và giảm 50% sát thương nhận.',
    art: { sheet: 'dianwei', columns: 1, rows: 1, row: 0, frame: 0 }, portrait: [.31, .07, .37, .31],
    muzzle: { foot: [.75, .4] } },
  machao: { name: 'Mã Siêu', title: 'Thiên Hùng · MNP-XH17', color: '#c4e795', skill: 'Phá Trận Lao', ultimate: 'Lục Thương Phá Trận',
    boxart: 'assets/boxart/machao.jpg', artPosition: '55% 0%', model: 'MNP-XH17', style: 'Trường sóc · Lao', hp: 950, speed: 310, damage: .94, reach: 30, cooldown: 3, ultimateDuration: 3.2, mountedUltimate: true,
    subtitle: 'CHIẾN MÃ · HỒI MÃ KÍCH · LỤC THƯƠNG',
    description: 'Trường sóc cơ động. Ultimate cưỡi chiến mã xung kích qua lại và phóng sáu thương phía sau.',
    ultimateDetail: 'Cưỡi chiến mã ba lượt đổi hướng, mỗi lượt phóng hai thương; kết thúc rồi xuống ngựa.',
    art: { sheet: 'machao', columns: 1, rows: 1, row: 0, frame: 0 }, portrait: [.42, .14, .38, .27],
    muzzle: { foot: [.81, .39], mounted: [.75,.4] } },
  ...EXTENDED_CHARACTERS,
  ...CROSSOVER_CHARACTERS,
};

export const UPCOMING_CHARACTERS = [];
export const isMounted = f => Boolean(CHARACTERS[f.id].mountedUltimate && f.ultimate > 0);

// Bespoke in-game portraits. Product photographs remain local design references only.
for (const [id, character] of Object.entries(CHARACTERS)) {
  if (!CROSSOVER_CHARACTERS[id]) character.boxart = `assets/portraits/v17/${id}.webp`;
  character.artPosition = '50% 42%';
}

CHARACTERS.zhao.boxart = 'assets/portraits/v18/zhao-horse.webp';

export const ASSET_FILES = {
  machaoGallop:'animation/ultimates/machao-gallop-v14', machaoCharge:'animation/ultimates/machao-charge-v14',
  lubuGodBow:'animation/ultimates/lubu-bow-v14', lubuSummon:'animation/ultimates/lubu-summon-v14', lubuGallop:'animation/ultimates/lubu-gallop-v14',
  ...COMBO_FILES,
  lubu: 'lubu', zhao: 'animation/zhao-support-v3', arena: 'arena',
  lubuAnimation: 'animation/lubu-v1', lubuSlash: 'animation/lubu-slash-v1',
  zhaoRun: 'animation/zhao-run-v3', zhaoLight: 'animation/zhao-light-v3',
  zhaoHeavy: 'animation/zhao-heavy-v3', zhaoSkill: 'animation/zhao-skill-v3',
  zhaoSupport: 'animation/zhao-support-v3', zhaoGallop: 'animation/zhao-gallop-v3',
  zhaoMountedMelee: 'animation/zhao-mounted-melee-v3', zhaoMountedSkill: 'animation/zhao-mounted-skill-v3',
  mountedCombat: 'animation/mounted-combat-v2',
  lubuMountedAttacks: 'animation/lubu-mounted-attacks-v2',
  dianwei: 'characters/dianwei-v1', machao: 'characters/machao-v1',
  dianweiAnimation: 'animation/dianwei-v1', machaoAnimation: 'animation/machao-v1',
  newUltimates: 'animation/new-ultimates-v1',
  ...Object.fromEntries(Object.keys(EXTENDED_CHARACTERS).map(id => [`${id}Animation`, `animation/${id}-v10`])),
  ...HD_FILES,
  ...CROSSOVER_FILES,
  nezhaAnimation:'animation/hd-v17/nezha-base',
  yueHdHeavy:'animation/hd-v17/yuefei-heavy',
  yueHdUltimate:'animation/hd-v17/yuefei-ultimate',
};
