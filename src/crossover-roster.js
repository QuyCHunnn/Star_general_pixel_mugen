// Original fan-game kits inspired by model weapons, not official lore.
const clips=['support','run','melee1','melee2','melee3','melee4','skill','ultimate'];
export const CROSSOVER_KEYS=Object.fromEntries(['fenrir','nemesis'].map(id=>[id,clips.map(n=>id+n[0].toUpperCase()+n.slice(1))]));
export const CROSSOVER_FILES=Object.fromEntries(Object.entries(CROSSOVER_KEYS).flatMap(([id,keys])=>keys.map((key,i)=>[key,`animation/crossover/${id}-${clips[i]}`])));
CROSSOVER_FILES.nemesisSupport='animation/crossover-v23/nemesis-support';
export const CROSSOVER_CHARACTERS={
 fenrir:{name:'Fenrir',model:'F.N.R-09',brand:'inera',group:'inera',style:'Đại kiếm · Đuôi phân đốt · Shotgun',color:'#8ae9f1',hp:1080,speed:285,damage:1.02,reach:35,cooldown:3.4,ultimateDuration:3.2,skill:'Lang Nha Tán Đạn',ultimate:'Fenrir Overdrive',description:'Đại kiếm và đuôi phân đốt nối bốn thức. Shotgun ba phát tỏa; ultimate triển khai tay phụ, lao chém ba nhịp.',combat:{skill:{type:'projectile',kind:'bolt',count:3,interval:0,spread:40,damage:30,speed:1050,life:.55,radius:48,knock:18},ultimate:{type:'rush',shots:3,interval:.8,damage:78,range:245}}},
 nemesis:{name:'Nemesis',model:'RT-002',brand:'infinite',group:'infinite',style:'Song kiếm · Khiên trảo · Vengeance Blade',color:'#ffa0a2',hp:1100,speed:245,damage:1,reach:25,cooldown:4,ultimateDuration:5,skill:'Trảo Khiên Truy Bắt',ultimate:'Vengeance Execution',description:'Song kiếm nối khiên trảo; skill kéo đối thủ khi trúng trực diện. Ultimate phóng tám kiếm rồi lao song kiếm kết thúc.',combat:{skill:{type:'hook',damage:74,range:280,stun:.42,knock:0},ultimate:{type:'revenge',shots:9,interval:.43,damage:25,kind:'sword',speed:950,range:245}}},
};
for(const [id,c] of Object.entries(CROSSOVER_CHARACTERS)){
 c.title=`${c.brand==='inera'?'IN ERA+':'Infinite Dimension'} · ${c.model}`;c.boxart=`assets/portraits/crossover/${id}.webp`;
 c.art={sheet:`${id}Support`,columns:3,rows:2,row:0,frame:0};c.muzzle={foot:[.73,.46]};c.subtitle=c.ultimate.toUpperCase();c.ultimateDetail=c.description;
}
