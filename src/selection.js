import { CHARACTERS } from './roster.js?v=polish22';
import { fighterGuide, fighterStats, radarMarkup } from './fighter-info.js?v=polish22';
import { STAGES } from './stages.js?v=polish22';

export function paintPortrait(ctx, image, id, x, y, size, mirror = false) {
  if (!image) return;
  ctx.save();ctx.translate(x+(mirror?size:0),y);ctx.scale(mirror?-1:1,1);
  ctx.drawImage(image,0,0,image.width,image.height,0,0,size,size);
  ctx.restore();
}

export function createCharacterSelect(images, onChange, onStageChange) {
  document.getElementById('roster-summary').textContent=`${Object.keys(CHARACTERS).length} chiến tướng · ${Object.keys(STAGES).length} đấu trường`;
  const picks = { player: 'lubu', opponent: 'zhao' };
  let slot = 'player';
  const $ = id => document.getElementById(id);
  const cards = new Map();
  const compactStats=matchMedia('(max-width:500px)');
  for (const target of ['player', 'opponent']) {
    const radar = document.createElement('div'); radar.id = `radar-${target}`; radar.className = 'fighter-radar';
    const details=document.createElement('details');details.className='fighter-stat-details';details.open=!compactStats.matches;
    const summary=document.createElement('summary');summary.textContent='Chỉ số chiến tướng';details.append(summary,radar);
    $(`art-${target}`).closest('article').append(details);
  }
  compactStats.addEventListener('change',event=>{for(const details of document.querySelectorAll('.fighter-stat-details'))details.open=!event.matches;});
  const guide = document.createElement('section'); guide.id = 'fighter-guide'; guide.className = 'fighter-guide';
  guide.setAttribute('aria-label', 'Bộ chiêu của chiến tướng đang chọn');
  $('pick-description').before(guide);
  let group = 'all';
  const filter = document.createElement('div'); filter.className = 'roster-filters';
  filter.innerHTML = '<div role="group" aria-label="Lọc dòng nhân vật"><button data-group="all" aria-pressed="true">Tất cả · 26</button><button data-group="star" aria-pressed="false">Star General · 21</button><button data-group="expanded" aria-pressed="false">Mở rộng · 3</button><button data-group="inera" aria-pressed="false">IN ERA+ · 1</button><button data-group="infinite" aria-pressed="false">Infinite Dimension · 1</button></div><label>Tìm chiến tướng<input type="search" placeholder="Tên hoặc mã mẫu…" aria-label="Tìm nhân vật theo tên hoặc mã mẫu"></label>';
  $('arcade-tools').append(filter);
  const search = filter.querySelector('input');
  const normalize = value => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  function filterCards() {
    const query = normalize(search.value.trim());
    let count = 0;
    for (const [id, card] of cards) {
      const c = CHARACTERS[id];
      card.button.hidden = (group !== 'all' && (c.group ?? 'star') !== group) ||
        !normalize(`${c.name} ${c.model} ${id}`).includes(query);
      if (!card.button.hidden) count++;
    }
    $('roster-count').textContent = count ? `${count} chiến tướng` : 'Không tìm thấy chiến tướng. Thử tên hoặc mã mẫu khác.';
  }
  const count = document.createElement('p'); count.id = 'roster-count'; count.className = 'roster-count';
  count.setAttribute('role', 'status'); count.setAttribute('aria-live', 'polite');
  $('character-grid').after(count);
  search.oninput = filterCards;
  for (const button of filter.querySelectorAll('[data-group]')) button.onclick = () => {
    group = button.dataset.group;
    for (const b of filter.querySelectorAll('[data-group]')) b.setAttribute('aria-pressed', String(b === button));
    filterCards();
  };
  for (const [id, character] of Object.entries(CHARACTERS)) {
    const button = document.createElement('button');
    button.className = 'fighter-card'; button.dataset.fighter = id;
    button.setAttribute('aria-label', `Chọn ${character.name}`);button.title=`${character.name} · ${character.model}`;
    const portrait = document.createElement('img'); portrait.src = character.boxart; portrait.alt = ''; portrait.loading = 'eager'; portrait.decoding = 'sync'; portrait.width = 400; portrait.height = 220; portrait.style.objectPosition = character.artPosition;
    const copy = document.createElement('span'); copy.className = 'card-copy';
    const name = document.createElement('strong'); name.textContent = character.name;
    const model = document.createElement('small'); model.textContent = character.model;
    const marker = document.createElement('span'); marker.className = 'pick-marker';
    copy.append(name, model, marker); button.append(portrait, copy);
    button.onclick = () => { picks[slot] = id; refresh(); document.querySelector('.arcade-tools').open=false; };
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const visible = [...cards.values()].map(card => card.button).filter(b => !b.hidden);
      const columns = getComputedStyle($('character-grid')).gridTemplateColumns.split(' ').length;
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[event.key] ?? 0;
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? visible.length - 1
        : (visible.indexOf(button) + step + visible.length) % visible.length;
      visible[next].click(); visible[next].focus();
    });
    $('character-grid').append(button); cards.set(id, { button, portrait, marker });
  }

  function drawArt(target, id) {
    const character = CHARACTERS[id];
    target.src = character.boxart;
    target.alt = `Chân dung ${character.name} · ${character.model}`;
    target.style.objectPosition = character.artPosition;
  }

  const stageCards = new Map();
  for (const [id, stage] of Object.entries(STAGES)) {
    const button = document.createElement('button');
    button.className = 'stage-card'; button.dataset.stage = id;
    button.setAttribute('aria-label', `Chọn đấu trường ${stage.name}`);
    const image = document.createElement('img'); image.src = `assets/${stage.file}.png`;
    image.alt = ''; image.width = 400; image.height = 225;
    const copy = document.createElement('span'), title = document.createElement('strong');
    const detail = document.createElement('small');
    title.textContent = stage.name; detail.textContent = stage.subtitle;
    copy.append(title, detail); button.append(image, copy);
    button.onclick = () => chooseStage(id);
    $('stage-grid').append(button); stageCards.set(id, button);
  }
  function chooseStage(id) {
    for (const [key, button] of stageCards) button.setAttribute('aria-pressed', String(key === id));
    $('selected-stage-name').textContent = STAGES[id].name;
    $('selection-arena').src = `assets/${STAGES[id].file}.png`;
    document.querySelector('.game-shell').style.setProperty('--lobby-arena',`url("${$('selection-arena').src}")`);
    $('selection-arena').alt = `Đấu trường ${STAGES[id].name}`;
    $('stage-description').textContent = STAGES[id].subtitle;
    $('arena-location').textContent = `${STAGES[id].name} · ${STAGES[id].subtitle}`;
    onStageChange(id);
  }
  chooseStage('tianmen');

  function refresh() {
    for (const target of ['player', 'opponent']) {
      const id = picks[target], character = CHARACTERS[id];
      $(`slot-${target}`).setAttribute('aria-pressed', String(slot === target));
      $(`name-${target}`).textContent = character.name;
      $(`model-${target}`).textContent = character.model;
      $(`style-${target}`).textContent = character.style;
      $(`stats-${target}`).textContent = `Máu ${character.hp}  ·  Tốc độ ${character.speed}`;
      $(`skills-${target}`).textContent = `${character.skill} / ${character.ultimate}`;
      $(`radar-${target}`).innerHTML = radarMarkup(id, target) + `<dl class="radar-numbers">${fighterStats(id).map(s => `<div><dt>${s.label}</dt><dd>${s.value}</dd></div>`).join('')}</dl>`;
      $(`art-${target}`).closest('article').dataset.active=String(slot===target);
      drawArt($(`art-${target}`), id, target === 'opponent');
    }
    for (const [id, card] of cards) {
      card.button.setAttribute('aria-pressed', String(picks[slot] === id));
      card.button.classList.toggle('picked-player', picks.player === id);
      card.button.classList.toggle('picked-opponent', picks.opponent === id);
      card.marker.textContent = [picks.player === id ? '1P' : '', picks.opponent === id ? '2P' : ''].filter(Boolean).join(' / ');

    }
    $('pick-status').textContent = slot === 'player' ? 'Chọn chiến tướng của bạn' : 'Chọn chiến tướng đối thủ';
    const id = picks[slot], kit = fighterGuide(id),keys=slot==='player'?{light:'J',heavy:'K',skill:'L',ultimate:'U'}:{light:'1',heavy:'2',skill:'3',ultimate:'5'};
    guide.innerHTML = `<div class="guide-heading"><b>${slot === 'player' ? '1P' : '2P'} · Bộ chiêu ${CHARACTERS[id].name}</b><span>Chỉ số so với 26 tướng · Hồi skill ngắn = trục lớn</span></div><div class="guide-content"><div class="combo-guide"><b>${[keys.light,keys.light,keys.light,keys.light].join(" → ")}</b><ol>${kit.combo.map(name => `<li>${name}</li>`).join('')}</ol><small>Đòn 4 hất văng · ${keys.light} ${keys.light} ${keys.heavy} kết thúc sớm · ${keys.light} ${keys.light} ${keys.skill} nối skill</small></div><div class="skill-guide"><b><kbd>${keys.skill}</kbd> ${kit.skill.name}</b><span>Hồi ${kit.skill.cooldown} giây</span><p>${kit.skill.detail}</p></div><div class="ultimate-guide"><b><kbd>${keys.ultimate}</kbd> ${kit.ultimate.name}</b><span>100 năng lượng · ${kit.ultimate.duration} giây</span><p>${kit.ultimate.preview}</p><details class="ultimate-how"><summary>Cách thi triển</summary><p>${kit.ultimate.detail}</p><small>${kit.ultimate.stages.join(' → ')}</small></details></div></div>`;
    $('pick-description').textContent = CHARACTERS[picks[slot]].description;
    onChange(picks.player, picks.opponent);
  }
  $('slot-player').onclick = () => { slot = 'player'; refresh(); };
  $('slot-opponent').onclick = () => { slot = 'opponent'; refresh(); };
  refresh();
  filterCards();
  return { refresh, setStage:chooseStage };
}
