// Attack labels follow each fighter's weapon. J1/J2 reuse distinct existing clips;
// J3/J4 and mounted J2-J4 have dedicated drawn sequences.
export const COMBO_NAMES = {
 fenrir:['Lang kiếm hoành trảm','Nghịch kiếm thăng kích','Lang vĩ tảo','Đại kiếm đoạn giáp'],
 nemesis:['Tiền kiếm trảm','Khiên trảo móc','Song kiếm giao kích','Vengeance đoạn đầu'],
 lubu: ['Hoành kích', 'Nghịch trảm', 'Phá giáp đột', 'Phá Quân hồi trảm'],
 zhao: ['Long thương đột', 'Thiên long bổ', 'Hồi mã thương', 'Bạch Long hồi tảo'],
 dianwei: ['Lang nha cắt', 'Trọng kích bổ', 'Tả trảo móc', 'Song kích đoạn'],
 machao: ['Trường sóc đột', 'Thiên thương bổ', 'Hồi sóc kích', 'Phá Trận hoành tảo'],
 baiqi: ['Hoàng kích đột', 'Thiên kích bổ', 'Hồi cán kích', 'Bạch Hổ hoành trảm'],
 caoren: ['Long đao cắt', 'Trọng đao bổ', 'Long vĩ nghịch', 'Long Thành đoạn'],
 aobing: ['Băng thương đột', 'Hàn long bổ', 'Long vĩ tảo', 'Thương Long hồi trảm'],
 nezha: ['Hỏa thương đột', 'Hỏa tiêm bổ', 'Phong hỏa cước', 'Lục Tý liên trảm'],
 ganjiang: ['Hắc kiếm cắt', 'Long kiếm bổ', 'Nghịch kiếm kích', 'Hắc Long hồi trảm'],
 moliqing: ['Thanh kiếm cắt', 'Trọng kiếm bổ', 'Kiếm bính kích', 'Thanh Vân hoành tảo'],
 longqie: ['Hoa đao cắt', 'Hoa đao bổ', 'Hồi câu trảm', 'Hoa Đao phá trận'],
 niumowang: ['Ngưu phủ cắt', 'Cự phủ bổ', 'Ngưu thuẫn xung', 'Bình Thiên thăng phủ'],
 wukong: ['Kim cô đột', 'Kim cô bổ', 'Địa tảo bổng', 'Tề Thiên hồi bổng'],
 guanyu: ['Long đao cắt', 'Yển nguyệt bổ', 'Hồi cán đột', 'Thanh Long hồi nguyệt'],
 yuefei: ['Vũ kiếm cắt', 'Thần kiếm bổ', 'Bằng dực kích', 'Thần Bằng giao trảm'],
 huoqubing: ['Loan đao cắt', 'Song đao bổ', 'Nghịch loan trảm', 'Song Loan giao đoạn'],
 xiangyu: ['Bá kích đột', 'Bá vương bổ', 'Bá giáp xung', 'Bá Vương hoành tảo'],
 wenzhong: ['Lôi tiên cắt', 'Lôi tiên bổ', 'Địa tảo tiên', 'Lôi Tiên hồi chuyển'],
 dongyuan: ['Tinh kiếm cắt', 'Hoàn nhận bổ', 'Nghịch hoàn kích', 'Tinh Hoàn giao trảm'],
 tiefutu: ['Thiết thương đột', 'Trọng thương bổ', 'Thiết thuẫn kích', 'Phù Đồ phá giáp'],
 weiyuan: ['Trường đao cắt', 'Trường đao bổ', 'Hồi cán kích', 'Uy Viễn hoành tảo'],
 huanci: ['Quang kiếm cắt', 'Quang kiếm bổ', 'Tả nhận kích', 'Song Quang hồi trảm'],
 jihu: ['Thiết quyền đột', 'Trọng chùy quyền', 'Thiết thuẫn kích', 'Cực Hổ thăng quyền'],
 whitetiger: ['Hổ trảo cắt', 'Trọng trảo bổ', 'Bạch Hổ hồi cước', 'Song Trảo giao đoạn'],
};

export const COMBO_FILES = Object.fromEntries(Object.keys(COMBO_NAMES).filter(id => !['fenrir','nemesis'].includes(id)).map(id => [`${id}Combo`, `animation/combos/${id}-v13`]));
for (const id of ['lubu', 'zhao', 'guanyu', 'whitetiger']) COMBO_FILES[`${id}MountedCombo`] = `animation/combos/${id}-mounted-v13`;
