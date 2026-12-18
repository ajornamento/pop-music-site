// 장별 "소리 듣기" 패널(SND: 절, SNDG: 곡). el() 은 common.js 에 있다.
// 소리는 ../sound/engine.js, 음 데이터는 ../sound/data.js (책 페이지와 함께 쓴다. document/악보 에서 만든다)
const DATA=new Proxy({},{get:(_,k)=>window.SOUND_DATA[k]}),stopAud=()=>Sound.stop();
// 데이터에 있는 패턴을 재생한다. lab 을 주면 그 표시를, 없으면 데이터의 표시를 쓴다
function btn(t,ids,o){o=o||{};const lab=o.lab||DATA[[].concat(ids)[0]].labels||[];return{t:t,lab:lab,run:hi=>Sound.play(ids,{gain:o.gain,loops:o.loops,labels:lab,onLabel:i=>hi(i),onEnd:o.onEnd||(()=>hi(-1))})}}
// 책 악보의 음이 시작하는 자리에 이름을 붙인다
const atNotes=(id,names,blue)=>names.map((t,i)=>({b:DATA[id].tracks[0].notes[i][0],t:t,blue:(blue||[]).includes(i)}));
const SND={"3:블루스 음계":function(box){
  const scale=atNotes("blues-scale",["도","미♭","파","솔♭","솔","시♭","도"],[1,3,5]);
  const notes=el("div","notes");box.append(notes);
  const show=a=>{notes.textContent="";a.forEach(n=>notes.append(el("span",n.blue?"blue":null,n.t)))};
  const hi=i=>[...notes.children].forEach((x,k)=>x.classList.toggle("on",k===i));
  const play=(b)=>{show(b.lab);b.run(hi)};
  const row=el("div","row");box.append(row);
  const add=(t,fn)=>{const x=el("button","btn line",t);x.type="button";x.onclick=fn;row.append(x)};
  const blues=btn("","blues-scale",{lab:scale,gain:2.5});
  add("🎹 블루스 음계 (도 기준)",()=>play(blues));
  add("🎹 장음계와 비교",()=>play(btn("","ex-major",{onEnd:()=>play(blues)})));
  add("🎹 밀어올리기 (파♯→솔)",()=>play(btn("","ex-slide-up")));
  add("🎹 끌어내리기 (미♭→레→도)",()=>play(btn("","ex-slide-down")));
  add("■ 정지",()=>{stopAud();hi(-1)});
  const tip=el("div",null,"점선 칸이 블루 노트(3·5·7음을 반음 내린 음)예요. 밀어올리기는 파♯에서 솔로 밀고 올라가고, 끌어내리기는 미♭·레·도로 내려와요(69쪽 악보).");tip.style.cssText="margin-top:6px;color:#456";box.append(tip);
}};

function panel(box,tip,btns){const notes=el("div","notes"),row=el("div","row");box.append(notes,row);
 const clr=()=>[...notes.children].forEach(s=>s.classList.remove("on"));
 btns.forEach(b=>{const x=el("button","btn line",b.t);x.type="button";x.onclick=()=>{const L=b.lab||[];notes.textContent="";L.forEach(l=>notes.append(el("span",l.blue?"blue":null,l.t)));const hi=i=>[...notes.children].forEach((s,k)=>s.classList.toggle("on",k===i));b.run(hi,L)};row.append(x)});
 const st=el("button","btn line","■ 정지");st.type="button";st.onclick=()=>{stopAud();clr()};row.append(st);
 const tp=el("div",null,tip);tp.style.cssText="margin-top:6px;color:#456";box.append(tp)}

SND["3:블루스의 형식"]=function(box){
  const names=["C","F","C",0,"F","F","C",0,"G",0,"C",0].map((c,i)=>({b:i*4,t:(i+1)+" "+(c?c+"7":"쉼")}));
  panel(box,"①은 제가 넣은 표준적인 12마디 블루스 예시예요(Ⅰ Ⅰ Ⅰ Ⅰ·Ⅳ Ⅳ Ⅰ Ⅰ·Ⅴ Ⅳ Ⅰ Ⅰ). ②는 책 69쪽 〈Downhearted Blues〉 악보의 화성이에요: C7 F7 C7 쉼 · F7 F7 C7 쉼 · G7 쉼 C7 쉼(6마디 코드는 악보에 이름이 없어 F7로 했고, 쉼 마디는 코드를 치지 않아요). 지금 나오는 마디가 켜져요.",[btn("🎹 ① 표준 12마디 블루스(예시)","ex-blues12"),btn("🎹 ② 〈Downhearted Blues〉 화성 (69쪽)","downhearted",{lab:names})])};
const SNDG={};
SNDG["Stormy Monday"]=function(box){
  // 책 74쪽 코드 진행: 화음마다 [이름, 2박인지]
  const bars=["G9","C9","G9 A♭9","G9","C9","C9","G9 Am7","Bm7 B♭m7","D9","E♭9 D9","G9 C9","G9 D7"];
  const names=[],blue=[];bars.forEach((br,i)=>br.split(" ").forEach((c,j)=>{if(c==="A♭9"||c==="E♭9")blue.push(names.length);names.push((j?"":(i+1)+" ")+c)}));
  panel(box,"책 74쪽 기준이에요. ①은 C7을 도·미·솔·시♭ 순서로 들려준 뒤 함께 울리고, C9는 도·미·솔·시♭·레 순서로 들려준 뒤 함께 울려요. 9화음은 7화음(도미솔시♭)에 9음(레)을 더한 소리예요(본문 글에는 레♭으로 적혀 있지만 74쪽 악보 그림에는 시♭ 하나만 있어서 레 자연음으로 했어요). 점선 칸은 더해진 음 또는 대리코드(A♭9는 G9의 반음 위, E♭9는 D9의 반음 위)예요. ⑤는 74쪽 악보의 화음 그대로이고 한 마디에 화음이 둘이면 2박씩이에요. ①~④의 화음 배치와 리듬은 제가 정했어요.",[
   btn("🎹 ① C7 → C9 (74쪽 악보)","ex-c7-c9"),
   btn("🎹 ② 7화음 → 9화음 (G7·C7 / G9·C9)","ex-7to9"),
   btn("🎹 ③ 대리코드 A♭9 (G를 꾸밈)","ex-sub-ab9",{loops:2}),
   btn("🎹 ④ 대리코드 E♭9 (D를 꾸밈)","ex-sub-eb9",{loops:2}),
   btn("🎹 ⑤ 〈Stormy Monday〉 코드진행 (74쪽)","stormy",{lab:atNotes("stormy",names,blue)})])};
SND["3:블루스 화성"]=function(box){
  panel(box,"블루스는 으뜸·버금딸림·딸림 화음(도·파·솔)을 쓰되 블루 노트(♭7음)를 더해 7화음으로 바꿔요. 점선 칸이 더해진 음(시♭, 미♭)이에요. 먼저 3화음과 7화음을 나란히 비교한 뒤, 각각 이어서 들어 보세요.",[btn("🎹 3화음 → 7화음 비교","ex-triad-compare"),btn("🎹 3화음 진행 (C–F–G)","ex-triad",{loops:2}),btn("🎹 7화음 진행 (C7–F7–G7)","ex-seventh",{loops:2})])};
SND["4:스윙의 유행"]=function(box){
  panel(box,"같은 8분음표 멜로디(도레미파솔라시도…)를 두 가지로 쳐요. 스트레이트는 8분음표 둘을 똑같은 길이로(길이 1:1), 스윙은 첫 음을 길게·둘째 음을 짧게 3연음식으로(길이 2:1) 나눠요. 그래서 스윙은 '딴-따 딴-따'처럼 출렁이고, 스트레이트는 '따다 따다'처럼 딱딱해요. 먼저 ③번으로 두 가지를 이어 비교해 보세요.",[btn("🎹 ① 스트레이트 8분 멜로디","ex-straight"),btn("🎹 ② 스윙 8분 멜로디","ex-swing"),btn("🎹 ③ 스트레이트 → 스윙 연이어 비교","ex-straight-swing"),btn("🎹 ④ 스트레이트 드럼 반주 (심벌 8분음표 동일 간격)","ex-straight-drum"),btn("🎹 ⑤ 스윙 드럼 반주 (심벌 딩-따 딩-따, 길고 짧게)","ex-swing-drum")])};
SND["4:쿨 재즈"]=function(box){
  const L=["레","미","파","솔","라","시","도","레"].map((t,i)=>({t:t,blue:i===5}));
  const L2=L.map((x,i)=>i===5?{t:"시♭",blue:true}:x);
  panel(box,"모달 재즈는 코드 진행 대신 도리아 선법을 써요. 도리아는 단음계에서 6음(시)이 반음 높은 선법이에요. 점선 칸이 둘의 차이예요.",[btn("🎹 도리아 선법 (레 기준, 99쪽)","dorian",{gain:2.5,lab:atNotes("dorian",L.map(x=>x.t),[5])}),btn("🎹 자연단음계와 비교","ex-minor",{gain:2.5,lab:atNotes("ex-minor",L2.map(x=>x.t),[5])})])};
SND["6:두왑 스타일"]=function(box){
  const lab=["Ⅰ C","ⅵ Am","ⅱ Dm","Ⅴ G"].map((t,i)=>({b:i*2,t:t}));
  panel(box,"책 140쪽 악보예요. 두왑은 거의 같은 코드 진행 Ⅰ–ⅵ–ⅱ–Ⅴ(C조에서 C–Am–Dm–G)를 쓰고, 한 박을 세 개의 화음으로 쪼개 피아노가 반복해 두드려요. 베이스는 긴 음과 짧은 3연음을 섞어 다음 코드로 이어 가요.",[btn("🎹 두왑 코드 진행 (3연음 반주)","doowop",{lab:lab,loops:4})])};
SND["6:컨템퍼러리 알앤비"]=function(box){
  panel(box,"알앤비의 화성은 소울보다 다채로워요. maj9는 도미솔시(시♭이 아닌 시)에 레를 더한 화음이고, sus4는 3음 미를 파로 바꾼 도파솔 화음이에요(잠시 떠 있다가 도미솔로 풀려요). 모달 인터체인지는 같은 으뜸음의 다른 조(여기서는 C단조)에서 화음을 빌려 오는 것인데, 책에는 용어만 나와 있어서 ③의 예시는 제가 만들었어요.",[btn("🎹 ① maj9 (도미솔시레)","ex-maj9"),btn("🎹 ② sus4 (도미솔 → 도파솔)","ex-sus4",{loops:2}),btn("🎹 ③ 모달 인터체인지 (예시)","ex-interchange",{loops:2})])};
SND["6:알앤비 창법"]=function(box){
  const NM={74:"레",73:"도♯",71:"시",69:"라",66:"파♯",62:"레(낮은)"};
  const names=id=>DATA[id].tracks[0].notes.map(n=>({b:n[0],t:NM[n[2]]}));
  const a=names("melisma1"),b=names("melisma2"),len=DATA.melisma1.bars*6;
  panel(box,"보이즈투맨 〈I'll Make Love to You〉 첫 부분이에요(D장조, 12/8박자). 악보1은 가사 그대로 단순하게 부른 선율이고, 악보2는 같은 선율에 멜리스마(한 음절에 여러 음)를 얹어 부른 것이에요. ③번으로 이어서 비교해 보세요. 책 사진을 보고 음을 옮긴 것이라 틀린 음이 있을 수 있어요. 소리는 피아노 음색의 선율만 들려줘요.",[
   btn("🎹 ① 악보1 (단순한 선율)","melisma1",{gain:2.5,lab:a}),
   btn("🎹 ② 악보2 (멜리스마를 넣어 부른 선율)","melisma2",{gain:2.5,lab:b}),
   btn("🎹 ③ 악보1 → 악보2 이어서 비교",["melisma1","melisma2"],{gain:2.5,lab:a.concat(b.map(x=>({b:x.b+len,t:x.t})))})])};
SND["7:하드록 또는 헤비메탈"]=function(box){
  panel(box,"헤비메탈은 묵직한 기타 리프, 강한 드럼, 왜곡(디스토션)된 사운드가 특징이에요. 같은 리프를 깨끗한 소리와 왜곡된 소리로 비교해 보세요.",[btn("🎹 깨끗한 기타","ex-metal-clean",{loops:2}),btn("🎹 디스토션 기타","ex-metal-dist",{loops:2})])};
SND["9:제임스 브라운"]=function(box){
  panel(box,"베이스 드럼이 네 박을 모두 치고, 스네어가 2·4박을 강조하며, 기타·키보드가 그 사이를 다른 리듬으로 메워서 그루브가 만들어져요. 코드는 하나로 계속 가요(②). ①은 책 203쪽에 실린 〈Papa's Got a Brand New Bag〉의 리듬 악보예요.",[btn("🎹 ① 책 203쪽 리듬 (관·하이햇·스네어·베이스)","funk",{loops:2}),btn("🎹 ② 펑크 그루브 (설명용 예시)","ex-funk-groove")])};
SND["9:파티 음악"]=function(box){
  panel(box,"디스코는 한 마디 4박 모두에 일정한 강세를 주는 '포 온 더 플로어'가 핵심이에요. 박마다 울리는 베이스 드럼을 들어 보세요. ①은 책 207쪽 악보의 4박 리듬만, ②는 베이스와 스네어를 더한 예시예요.",[btn("🎹 ① 책 207쪽 4박 리듬","hotstuff"),btn("🎹 ② 포 온 더 플로어 (설명용 예시)","ex-four-floor",{loops:2})])};
SND["10:레게"]=function(box){
  panel(box,"레게는 첫 박에 강세가 오지 않아요. 책 231쪽 악보에서는 첫 박을 비우고 스네어와 베이스 드럼이 2·4박에, 발 하이햇이 3박에 와요. 첫 박을 강조하는 록 비트와 비교해 보세요.",[btn("🎹 레게 드럼 리듬 (231쪽 악보)","reggae",{loops:2}),btn("🎹 록 비트(첫 박 강조)","ex-rock",{loops:2})])};
SND["10:클라베"]=function(box){
  panel(box,"클라베는 살사 타악기 연주자들이 모두 기준으로 삼는 리듬이에요. 3-2 클라베는 앞 마디에 세 번, 뒤 마디에 두 번 쳐요(237쪽 악보). 먼저 클라베만, 다음에 다른 타악기를 얹어 들어 보세요.",[btn("🎹 클라베 (3-2)","clave",{loops:8}),btn("🎹 카우벨·셰이커와 함께","ex-clave-perc",{loops:8})])};
SND["10:탱고의 탄생"]=function(box){
  panel(box,"탱고의 바탕이 된 하바네라 리듬이에요. 점8분음표 + 16분음표 + 8분음표 + 8분음표(2박 단위)로 반복해요.",[btn("🎹 하바네라 리듬","ex-habanera",{loops:8})])};
SND["10:삼바의 탄생"]=function(box){
  panel(box,"삼바는 저음의 큰북(수르도)이 둘째 박을 강조하고(①, 책 242쪽), 16분음표로 쪼개 치는 스네어가 박마다 첫 번째와 네 번째에 악센트를 줘서 싱커페이션이 생겨요(②, 책 245쪽).",[btn("🎹 ① 삼바 리듬 (242쪽)","samba",{loops:4}),btn("🎹 ② 삼바 스네어 (245쪽)","samba-snare",{loops:4})])};
