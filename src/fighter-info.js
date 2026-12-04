import { ULTIMATE_INTRO, ULTIMATE_PROFILES, ultimateSpec } from './ultimate-data.js?v=crossover21';
import { CHARACTERS } from './roster.js?v=crossover21';
import { COMBO_NAMES } from './combo-data.js?v=crossover21';

const axes = [
  ['Sinh lực', c => c.hp, n => `${n} HP`],
  ['Sức đánh', c => c.damage, n => `×${n}`],
  ['Cơ động', c => c.speed, n => `${n} px/s`],
  ['Tầm gần', c => 205 + c.reach, n => `${n} px`],
  ['Hồi skill', c => c.cooldown, n => `${n} giây`, true],
  ['Thời gian U', c => c.ultimateDuration, n => `${n} giây`],
];
export function fighterStats(id) {
  return axes.map(([label, get, format, inverse]) => {
    const values = Object.values(CHARACTERS).map(get), raw = get(CHARACTERS[id]);
    const score = inverse ? Math.min(...values) / raw : raw / Math.max(...values);
    return { label, raw, value: format(raw), score };
  });
}

const projectiles = { sword: 'phi kiếm', ice: 'băng khí', ring: 'vòng lửa', wind: 'phong nhận', crescent: 'nguyệt nhận', feather: 'phi vũ', lightning: 'lôi tiên', orb: 'tinh cầu', bolt: 'tên nỏ', beam: 'quang tuyến', missile: 'tên lửa' };
function effect(spec, c, ultimate = false) {
  const actions = { projectile: `Phóng ${spec.count ?? 1} ${projectiles[spec.kind] ?? 'đạn'}`, barrage: `Phóng ${spec.shots} ${projectiles[spec.kind] ?? 'đạn'}`,
    hook:'Khiên trảo đánh và kéo gần khi trúng; không kéo mục tiêu cưỡi ngựa', revenge:'Phóng 8 kiếm rồi lao song kiếm', rush: 'Lao tới đánh', blink: 'Đổi phía rồi đánh', area: 'Đánh vùng quanh người', thunder: 'Gọi sét vào đối thủ', buff: 'Cường hóa bản thân' };
  const parts = [actions[spec.type]];
  if (spec.shots && !['barrage', 'projectile'].includes(spec.type)) parts.push(`${spec.shots} nhịp`);
  if (spec.damage) parts.push(`${Math.round(spec.damage * c.damage)} sát thương / đòn`);
  if (spec.range) parts.push(`tầm ${spec.range} px`);
  if (spec.slow) parts.push(`làm chậm ${spec.slow} giây`);
  if (spec.stun) parts.push(`choáng ${spec.stun} giây`);
  if (spec.armor) parts.push(`giảm ${Math.round((1 - spec.armor) * 100)}% sát thương nhận`);
  if (spec.damageBoost) parts.push(`sức đánh +${Math.round((spec.damageBoost - 1) * 100)}%`);
  if (spec.reach) parts.push(`tầm gần +${spec.reach} px`);
  if (spec.speed) {
    if (spec.type === 'buff') parts.push(`tốc độ ×${+(1.15 * spec.speed).toFixed(2)}`);
  } else if (ultimate) parts.push('di chuyển +15%');
  return parts.join(' · ') + '.';
}
export function fighterGuide(id) {
  const c = CHARACTERS[id];
  const originalSkill = { lubu: 'Bắn một tên · 78 sát thương. Trong God Mode: loạt 3 tên, hồi 1,1 giây.', zhao: 'Phóng long khí · 93 sát thương.', dianwei: 'Lao tới cào · 136 sát thương · tầm 190 px.', machao: 'Phóng lao · 83 sát thương.' };
  const customSkills={fenrir:'Shotgun 3 viên tỏa đồng thời · 31 sát thương / viên · tầm hữu hiệu khoảng 580 px. Bắn xa sẽ hết đạn.',nemesis:'Khiên trảo đánh 74 sát thương trong 280 px, kéo mục tiêu lại gần khi trúng trực diện. Đỡ hoặc né sẽ tránh kéo; tướng cưỡi ngựa giữ vị trí.'};
  return { combo: COMBO_NAMES[id], skill: { name: c.skill, cooldown: c.cooldown, detail: customSkills[id]??(c.combat ? effect(c.combat.skill, c) : originalSkill[id]) },
    ultimate: { name: c.ultimate, preview:id === 'lubu' ? 'Triệu hồi Xích Thố · God Mode · tự điều khiển.' : id === 'machao' ? 'Chiến mã xung kích qua lại 3 lượt · phóng 6 thương.' : `${ultimateSpec(id,c).shots} nhịp tuyệt kỹ tự động · đòn cuối hất văng.`, duration: c.ultimateDuration, stages: ULTIMATE_PROFILES[id].stages,
      detail: `${ULTIMATE_PROFILES[id].detail ?? `${c.mountedUltimate ? id === 'whitetiger' ? 'Cưỡi Tiger Shark. ' : 'Cưỡi Xích Thố. ' : ''}${effect(ultimateSpec(id,c),c,true)}`} Vận sức ${ULTIMATE_INTRO} giây. ${id === 'lubu' ? 'God Mode kéo dài sau triệu hồi.' : `Tự thi triển; ${c.mountedUltimate ? 'giữ trạng thái cưỡi khi trúng đòn' : 'có thể bị ngắt'}. Đòn cuối tăng lực đẩy` + (ultimateSpec(id,c).shots > 1 ? ' và sát thương ×1,6.' : '.')}` } };
}

export function radarMarkup(id, slot) {
  const stats = fighterStats(id), center = [130, 90], radius = 57;
  const point = (i, scale = 1) => { const a = (i * 60 - 90) * Math.PI / 180; return [center[0] + Math.cos(a) * radius * scale, center[1] + Math.sin(a) * radius * scale]; };
  const points = scale => stats.map((_, i) => point(i, scale).join(',')).join(' ');
  const name = CHARACTERS[id].name;
  return `<svg viewBox="0 0 260 180" role="img" aria-labelledby="radar-title-${slot}"><title id="radar-title-${slot}">${name}: ${stats.map(s => `${s.label} ${s.value}`).join(', ')}. Hồi skill càng ngắn, trục càng lớn.</title>${[.25,.5,.75,1].map(r => `<polygon class="radar-grid" points="${points(r)}"/>`).join('')}${stats.map((_, i) => `<line class="radar-grid" x1="130" y1="90" x2="${point(i)[0]}" y2="${point(i)[1]}"/>`).join('')}<polygon class="radar-value" points="${stats.map((s,i) => point(i,s.score).join(',')).join(' ')}"/>${stats.map((s,i) => { const [x,y] = point(i,1.29); return `<text x="${x}" y="${y - 3}" text-anchor="${i===0||i===3?'middle':i<3?'start':'end'}">${s.label}<tspan x="${x}" dy="12">${s.value}</tspan></text>`; }).join('')}</svg>`;
}
