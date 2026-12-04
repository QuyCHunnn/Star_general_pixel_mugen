// Attack choreography. Every non-God-Mode ultimate has a real release and recovery.
export const ULTIMATE_INTRO = .65;
export const ULTIMATE_PROFILES = {
  fenrir:{theme:'blades',stages:['Tay phụ khai triển','Lang vĩ liên kích','Đại kiếm đoạn giáp'],detail:'Triển khai tay phụ, lao tới ba nhịp đại kiếm và đuôi phân đốt. Đòn cuối mạnh hơn; đối thủ có thể đỡ hoặc ngắt.'},
  nemesis:{theme:'swords',stages:['Vengeance khai triển','Bát kiếm truy kích','Song kiếm xử quyết'],detail:'Phóng lần lượt tám Vengeance Blade, sau đó lao song kiếm kết thúc. Mỗi lần phóng có vận sức; có thể đỡ hoặc ngắt.'},
  lubu: { theme:'god', stages:['Triệu hồi Xích Thố','Chiến thần giáng thế'], detail:'Triệu hồi Xích Thố, tự điều khiển trong God Mode: miễn sát thương, sức đánh +65%, loạt ba tên. Không tự tung combo.' },
  zhao: { theme:'dragon', stages:['Long kỵ đột','Hồi mã thương','Bạch Long xuyên trận'], detail:'Cưỡi Bạch Long Mã, năm nhịp lao thương kèm long khí; nhịp cuối đẩy lùi mạnh.' },
  dianwei: { theme:'rage', stages:['Lang trảo tả kích','Song kích giao đoạn','Ác Lai đoạn địa'], detail:'Lao vào cự ly gần, ba lần chém song kích; cuồng nộ tăng sức đánh 40%, giảm 50% sát thương nhận.' },
  machao: { theme:'arsenal', stages:['Thiên Hùng đột trận','Hồi mã phản kích','Lục thương hợp kích'], detail:'Cưỡi chiến mã lao qua đối thủ rồi quay lại: ba lượt đổi hướng, mỗi lượt phóng hai trong sáu thương phía sau; lượt cuối hất văng.' },
  baiqi: { theme:'swords', stages:['Khai thiên kiếm trận','Liên kiếm truy kích','Thiên kiếm hợp nhất'] },
  caoren: { theme:'fortress', stages:['Long thuẫn xung','Long đao phá giáp','Long Thành chấn địa'], detail:'Ba nhịp lao thuẫn rồi chém long đao; giảm 60% sát thương nhận và tăng sức đánh 30% khi còn hiệu lực.' },
  aobing: { theme:'ice', stages:['Băng long tụ khí','Hàn long liên phá','Thương Long băng diệt'] },
  nezha: { theme:'inferno', stages:['Lục tý khai triển','Càn khôn liên hoàn','Hỏa liên hợp kích'] },
  ganjiang: { theme:'eclipse', stages:['Hắc long giương cánh','Long dực hoành trảm','Hắc kiếm đoạn trận'] },
  moliqing: { theme:'gale', stages:['Thanh vân tụ phong','Tứ phong liên trảm','Phong kiếm khai thiên'] },
  longqie: { theme:'petal', stages:['Hoa đao đột','Hồi hoa trảm','Tam ảnh đoạn kích'] },
  niumowang: { theme:'quake', stages:['Ngưu ma đạp địa','Cự phủ chấn sơn','Bình Thiên đoạn địa'], detail:'Ba lần nện cự phủ gây chấn động gần người, đòn cuối hất văng. Tăng sức đánh 45%, giảm 35% sát thương nhận.' },
  wukong: { theme:'clones', stages:['Cân đẩu đổi ảnh','Phân thân hồi bổng','Tề Thiên thiên kích'] },
  guanyu: { theme:'cavalry', stages:['Xích Thố đột trận','Thanh Long hồi nguyệt','Thiên lý đoạn đao'] },
  yuefei: { theme:'feathers', stages:['Bằng dực khai triển','Xích vũ liên xạ','Thần Bằng xuyên trận'] },
  huoqubing: { theme:'blades', stages:['Phi kỵ đột','Song loan giao trảm','Phá Hung đoạn kích'] },
  xiangyu: { theme:'tyrant', stages:['Bá vương hoành kích','Bạt sơn hồi trảm','Sơn hà đoạn diệt'], detail:'Ba lần quét bá vương kích quanh người, đòn cuối hất văng. Tăng sức đánh 50%, giảm 25% sát thương nhận.' },
  wenzhong: { theme:'thunder', stages:['Thiên nhãn định vị','Ngũ lôi liên kích','Chính Pháp thiên lôi'] },
  dongyuan: { theme:'orbit', stages:['Tinh hoàn khai triển','Tứ hoàn chấn động','Tinh uyên sụp đổ'] },
  tiefutu: { theme:'bastion', stages:['Thiết thuẫn xung','Trường thương phá giáp','Phù Đồ trọng kích'], detail:'Ba lần tiến công bằng thuẫn và thương; giảm 70% sát thương nhận, sức đánh +20%, tốc độ còn 80,5% bình thường.' },
  weiyuan: { theme:'bolts', stages:['Liên nỏ nạp đạn','Lục tiễn liên xạ','Uy Viễn xuyên giáp'] },
  huanci: { theme:'beam', stages:['Dực pháo khai triển','Tụ năng định hướng','Diệt Quang khai hỏa'] },
  jihu: { theme:'missiles', stages:['Giàn phóng khai triển','Toàn đạn liên xạ','Cực Hổ trọng pháo'] },
  whitetiger: { theme:'bike', stages:['Tiger Shark tăng tốc','Bạch Hổ liên trảo','Truy kích đoạn trận'] },
};

export function ultimateSpec(id, character) {
  if (id === 'lubu') return { type:'buff', shots:0, damageBoost:1.65 };
  if (id === 'zhao') return { type:'rush', shots:5, delay:.1, interval:.62, damage:60, range:235, knock:12, dragon:true };
  if (id === 'machao') return { type:'rush', shots:3, delay:.1, interval:.95, damage:70, range:235, passThrough:true, spears:6 };
  if (id === 'dianwei') return { type:'rush', shots:3, delay:.1, interval:.7, damage:62, range:240, damageBoost:1.4, armor:.5 };
  const base = character.combat.ultimate;
  if (base.type !== 'buff') return { ...base, delay:.1 };
  const heavy = { caoren:{type:'rush',damage:70,range:235}, niumowang:{type:'area',damage:72,range:335},
    xiangyu:{type:'area',damage:74,range:325}, tiefutu:{type:'rush',damage:68,range:235} };
  return { ...base, ...heavy[id], shots:3, interval:.75, delay:.1 };
}

export const ultimateBusy = f => Boolean(f.ultIntro || f.ultCast || f.ultimate > 0 && f.ultShots > 0);
export const ultimateStageName = (id, step, total) => ULTIMATE_PROFILES[id].stages[step === total ? 2 : step === 1 ? 0 : 1] ?? ULTIMATE_PROFILES[id].stages[1];

export function spearRackOrigin(f, slot) { const angle=(-160+slot*20)*Math.PI/180; return {x:f.x+f.face*(-95+Math.cos(angle)*190),y:606-f.y-265+Math.sin(angle)*190}; }
