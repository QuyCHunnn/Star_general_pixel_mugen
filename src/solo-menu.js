import { CHARACTERS } from './roster.js?v=crossover21';
import { STAGES } from './stages.js?v=crossover21';
import { CHALLENGES, DIFFICULTIES, SOLO_MODES, campaignFor, hasCampaign } from './solo-content.js?v=crossover21';
import { hasAdvanced, progressKey } from './solo-progress.js?v=crossover21';
export function createSoloMenu({getPlayer,store,onStart}){
  const $=id=>document.getElementById(id);let mode='campaign',difficulty='normal',challenge='four',busy=false;
  const dialog=$('solo-menu');
  for(const [id,name] of Object.entries(SOLO_MODES)){
    const button=document.createElement('button');button.dataset.soloMode=id;button.textContent=name;
    button.onclick=()=>{mode=id;refresh();};$('solo-tabs').append(button);
  }
  for(const [id,profile] of Object.entries(DIFFICULTIES)){
    const option=document.createElement('option');option.value=id;option.textContent=profile.name;$('solo-difficulty').append(option);
  }
  $('solo-difficulty').value=difficulty;
  $('solo-difficulty').onchange=()=>{difficulty=$('solo-difficulty').value;refresh();};
  $('solo-close').onclick=$('solo-change').onclick=()=>dialog.close();
  $('solo-play').onclick=()=>launch(true);$('solo-new').onclick=()=>launch(false);
  async function launch(resume){
    if(busy)return;busy=true;$('solo-error').textContent='';
    for(const id of ['solo-play','solo-new'])$(id).disabled=true;
    try{
      const result=await onStart({mode,player:getPlayer(),difficulty,challenge,resume});
      if(result.ok){dialog.close();document.querySelector('canvas').focus();}else $('solo-error').textContent=result.message;
    }catch{$('solo-error').textContent='Chưa mở được trận. Hãy thử lại.';}
    finally{busy=false;for(const id of ['solo-play','solo-new'])$(id).disabled=false;}
  }
  function refresh(){
    const player=getPlayer(),c=CHARACTERS[player],key=progressKey(player,difficulty),progress=store.data;
    if(mode==='campaign'&&!hasCampaign(player))mode='arcade';
    const campaignTab=$('solo-tabs').querySelector('[data-solo-mode=campaign]');
    campaignTab.disabled=!hasCampaign(player);campaignTab.title=hasCampaign(player)?'':'Chưa có campaign cho nhân vật này';
    $('solo-title').textContent=`Chơi đơn · ${c.name}`;$('solo-art').src=c.boxart;$('solo-art').alt=`${c.name} · ${c.model}`;
    for(const button of $('solo-tabs').children)button.setAttribute('aria-pressed',String(button.dataset.soloMode===mode));
    $('solo-new').hidden=true;$('solo-play').textContent='Bắt đầu';
    const campaign=progress.campaigns[key],arcade=progress.records[`arcade:${key}`],survival=progress.records[`survival:${key}`];
    $('solo-records').textContent=`${DIFFICULTIES[difficulty].name} · Campaign: ${campaign?.clears??0} lần hoàn thành · Arcade: ${arcade?.bestScore??0} điểm · Survival: ${survival?.bestWins??0} lượt / ${survival?.bestScore??0} điểm`;
    $('solo-storage').textContent=store.warning||'Kỷ lục và checkpoint được lưu trên trình duyệt này.';
    if(mode==='campaign'){
      const arc=campaignFor(player),next=campaign?.active?.next??0;
      $('solo-description').innerHTML=`<h3>${arc.title}</h3><p>${arc.brief}</p><ol class="campaign-route">${arc.stages.map((node,i)=>`<li ${i===next?'aria-current="step"':''}><strong>${node.title}</strong><span>${CHARACTERS[node.opponent].name} · ${STAGES[node.stage].name}</span><small>Kỷ lục: ${campaign?.stars?.[i]??0}/3 mục tiêu</small></li>`).join('')}</ol><p class="solo-note">Thắng để qua chặng. Nhiệm vụ phụ chỉ thêm mục tiêu và điểm, không chặn tiến trình.</p>`;
      $('solo-play').textContent=campaign?.active?`Tiếp tục chặng ${next+1}`:'Bắt đầu campaign';$('solo-new').hidden=!(campaign?.active?.next>0);
    }else if(mode==='arcade'){
      $('solo-description').innerHTML='<h3>Arcade · 5 trận</h3><p>Vượt bốn đối thủ khác nhau rồi đối đầu chiến tướng cuối. Mỗi trận thắng hai hiệp; bắt đầu trận mới với đầy máu.</p><p class="solo-note">Điểm tính theo chiến thắng, chuỗi đòn, thời gian và máu còn lại. Kỷ lục tách riêng theo tướng và độ khó.</p>';
    }else if(mode==='survival'){
      $('solo-description').innerHTML='<h3>Survival · trụ lâu nhất</h3><p>Mỗi đối thủ là một hiệp. Giữ máu và năng lượng còn lại; mỗi lần thắng hồi 15% máu tối đa. Thua là kết thúc lượt chơi.</p><p class="solo-note">Độ khó AI tăng sau mỗi ba lượt, tối đa Khó. Mỗi lượt thứ năm gặp thủ lĩnh. Hết giờ hòa tính là thua; không có tăng máu hoặc sát thương bí mật cho AI.</p>';
    }else{
      const advanced=hasAdvanced(progress);
      if(CHALLENGES.find(c=>c.id===challenge)?.advanced&&!advanced)challenge='four';
      const current=CHALLENGES.find(c=>c.id===challenge),record=progress.challenges[`${key}:${challenge}`];
      $('solo-description').innerHTML=`<h3>Thử thách combo</h3><label class="challenge-choice">Bài tập<select id="solo-challenge">${CHALLENGES.map(c=>`<option value="${c.id}" ${c.id===challenge?'selected':''} ${c.advanced&&!advanced?'disabled':''}>${c.name}${c.advanced&&!advanced?' · mở sau campaign':''}</option>`).join('')}</select></label><p><b>${current.keys}</b> · ${current.hint}</p><p class="solo-note">Đầy năng lượng, máu phục hồi khi bị hạ. Chỉ ghi nhận đòn thực sự trúng, không tính việc bấm phím. ${record?`Đã hoàn thành · nhanh nhất ${record.bestSeconds.toFixed(1)} giây.`:'Chưa có kỷ lục cho bài này.'}</p><p class="solo-note">${advanced?'Đã mở cả ba bài nâng cao.':'Hoàn thành một campaign để mở ba bài mới: chuỗi dài, AI phản công và khai triển tuyệt kỹ. Tất cả nhân vật và chế độ vẫn dùng được ngay.'}</p>`;
      $('solo-challenge').onchange=()=>{challenge=$('solo-challenge').value;refresh();};
    }
  }
  return {open(){refresh();dialog.showModal();},refresh,get difficulty(){return difficulty;}};
}
