import { CHARACTERS } from './roster.js?v=crossover21';

export const DIFFICULTIES = {
  easy:{name:'Dễ',reaction:.55,jitter:.35,guard:.18,evade:.06,attack:.68,skill:.35,heavy:.3},
  normal:{name:'Thường',reaction:.23,jitter:.27,guard:.45,evade:.12,attack:.9,skill:.65,heavy:.22},
  hard:{name:'Khó',reaction:.13,jitter:.13,guard:.65,evade:.3,attack:.98,skill:.85,heavy:.12},
};
const arcs = {
  lubu:['Phá Quân độc hành','Một lời thách đấu đưa Phá Quân qua ba cửa ải.',['machao','guanyu','xiangyu']],
  zhao:['Bạch Long hộ tống','Đưa tín hiệu cầu viện vượt qua vòng vây Thiên môn.',['weiyuan','longqie','lubu']],
  dianwei:['Ác Lai thủ thành','Giữ cổng thành trước ba đợt công kích cơ giới.',['huoqubing','tiefutu','niumowang']],
  machao:['Thiên Hùng truy kích','Lần theo đoàn vận tải bị chiếm và phá vòng phong tỏa.',['weiyuan','caoren','guanyu']],
  baiqi:['Thiên kiếm thức tỉnh','Thu hồi ba mảnh khóa điều khiển kiếm trận.',['dongyuan','ganjiang','xiangyu']],
  caoren:['Long Thành bất động','Kiểm chứng tuyến phòng ngự trước các mũi đột kích.',['machao','longqie','lubu']],
  aobing:['Băng long vượt hải','Mở lại đường tiếp tế qua vùng năng lượng đóng băng.',['nezha','moliqing','niumowang']],
  nezha:['Hỏa liên phá trận','Đốt cháy ba trạm khóa đang bóp nghẹt đường rút lui.',['aobing','tiefutu','wenzhong']],
  ganjiang:['Hắc kiếm tìm chủ','Lần theo nguồn nhiễu đang chiếm quyền điều khiển long kiếm.',['huanci','dongyuan','baiqi']],
  moliqing:['Thanh Vân trấn ải','Dựng lại phòng tuyến trên con đường gió bị phong tỏa.',['yuefei','aobing','wukong']],
  longqie:['Tam ảnh xuất kích','Luồn qua tuyến canh gác để đánh vào sở chỉ huy.',['weiyuan','caoren','xiangyu']],
  niumowang:['Bình Thiên chiến lộ','Phá ba lớp phong tỏa trước khi dung lò ngừng hoạt động.',['tiefutu','dianwei','lubu']],
  wukong:['Tam ảnh Tề Thiên','Tìm đường vào trung tâm trận đồ bằng những lần đổi ảnh.',['moliqing','wenzhong','niumowang']],
  guanyu:['Thiên lý độc kỵ','Vượt ba cửa thành, giữ lời hẹn ở Thiên môn.',['caoren','machao','lubu']],
  yuefei:['Bằng dực tuần thiên','Khôi phục các đài quan sát bị mất liên lạc.',['huanci','huoqubing','ganjiang']],
  huoqubing:['Phi kỵ viễn chinh','Đánh nhanh vào ba tuyến tiếp vận trước khi quân viện tới.',['weiyuan','tiefutu','caoren']],
  xiangyu:['Bá Vương đăng đài','Đối mặt ba chiến tướng để giành quyền chỉ huy liên quân.',['dianwei','guanyu','lubu']],
  wenzhong:['Ngũ lôi chấn vực','Truy tìm ba nguồn nhiễu đang làm lệch thiên lôi.',['aobing','dongyuan','wukong']],
  dongyuan:['Tinh hoàn khép kín','Nối lại ba mạch trường lực trước khi kết giới sụp đổ.',['baiqi','huanci','wenzhong']],
  tiefutu:['Thiết Thành tiền tuyến','Đẩy lùi các mũi công thành và dựng lại tuyến thuẫn.',['huoqubing','machao','niumowang']],
  weiyuan:['Liên nỏ vượt ải','Đột phá vòng vây bằng tầm bắn và những bước tiến ngắn.',['longqie','dianwei','caoren']],
  huanci:['Diệt Quang tín hiệu','Giải mã tín hiệu lạ đang điều khiển mạng pháo cánh.',['jihu','dongyuan','baiqi']],
  jihu:['Toàn đạn phản công','Thu hồi các kho tiếp vận để mở đường phản công.',['weiyuan','tiefutu','huanci']],
  whitetiger:['Tiger Shark truy dấu','Bám theo dấu vết của đoàn xe mất tích xuyên ba chiến trường.',['huoqubing','machao','ganjiang']],
};
const arenas=['tianmen','bamboo','forge'];
export const SIDE_GOALS={
  combo4:{id:'combo4',label:'Nối đủ 4 đòn J trúng liên tiếp',target:1},
  skill:{id:'skill',label:'Đánh trúng bằng skill L',target:1},
  guard:{id:'guard',label:'Đỡ thành công 3 đòn',target:3},
  health:{id:'health',label:'Thắng với ít nhất 50% máu',target:1},
};
export const hasCampaign = id => Object.hasOwn(arcs,id);
export function campaignFor(id){
  if(!Object.hasOwn(arcs,id))throw new RangeError('Unknown campaign fighter');
  const [title,brief,rivals]=arcs[id],offset=Object.keys(arcs).indexOf(id)%3;
  return {title,brief,stages:rivals.map((opponent,i)=>({
    opponent,stage:arenas[(i+offset)%3],title:['Phá vòng ngoài','Giành thế chủ động','Quyết chiến'][i],
    brief:`${CHARACTERS[opponent].name} chặn đường. ${i===2?'Thắng trận quyết định để hoàn tất chiến dịch.':'Thắng để mở đường tới chặng tiếp theo.'}`,
    goals:[SIDE_GOALS[['combo4','skill','guard'][(i+offset)%3]],SIDE_GOALS.health],
  }))};
}
export const CHALLENGES=[
  {id:'four',name:'Liên kích bốn thức',keys:'J → J → J → J',goal:'four',hint:'Đánh đủ bốn đòn khác nhau trúng liên tiếp. Đối thủ đứng yên.',ai:false},
  {id:'heavy',name:'Kết thúc bằng trọng kích',keys:'J → J → K',goal:'heavy',hint:'Hai đòn J trúng, sau đó nối K trước khi chuỗi kết thúc.',ai:false},
  {id:'skill',name:'Nối chuỗi sang skill',keys:'J → J → L',goal:'skillRoute',hint:'Hai đòn J phải trúng; skill nối tiếp cũng phải gây sát thương.',ai:false},
  {id:'guard',name:'Giữ vững phòng tuyến',keys:'Giữ S',goal:'guard',hint:'Đỡ ba đòn của AI. Có thể di chuyển để chọn cự ly.',ai:true},
  {id:'long',name:'Trọng kích bốn nhịp',keys:'J → J → J → K',goal:'long',hint:'Nối ba đòn J trúng rồi kết thúc bằng K.',ai:false,advanced:true},
  {id:'clean',name:'Liên kích dưới áp lực',keys:'J → J → J → J',goal:'cleanFour',hint:'Nối đủ bốn J trước AI mà không bị đánh trúng trong chính chuỗi đó.',ai:true,advanced:true},
  {id:'ultimate',name:'Khai triển tuyệt kỹ',keys:'U rồi thi triển',goal:'ultimate',hint:'Gây sát thương trong ultimate trước AI. Lữ Bố cần tự đánh khi ở God Mode.',ai:true,advanced:true},
];
export const SOLO_MODES={campaign:'Campaign',arcade:'Arcade',survival:'Survival',challenge:'Thử thách combo'};
export const BOSSES=['lubu','xiangyu','niumowang','guanyu'];
export function shuffledOpponents(player,random=Math.random){
  const ids=Object.keys(CHARACTERS).filter(id=>id!==player);
  for(let i=ids.length-1;i>0;i--){const j=Math.max(0,Math.min(i,Math.floor(random()*(i+1))));[ids[i],ids[j]]=[ids[j],ids[i]];}
  return ids;
}
