
(()=>{"use strict";
const D=window.CODEX_DATA,I=window.CODEX_IMAGES,P=window.CODEX_MAP_PREVIEWS;
if(!D||!I||!P){document.getElementById("loading").textContent="圖鑑資料載入失敗：請保留部署包內所有檔案及相對位置。";return}
const R=D.records,$=id=>document.getElementById(id),G=["綠","藍","紫","金","紅"],GC=["#8bd0a3","#91b9ef","#bca0ef","#ecca7c","#f18e9f"],nf=new Intl.NumberFormat("zh-Hant-TW",{maximumFractionDigits:8});
const nfmt=v=>typeof v==="number"?nf.format(v):v===null||v===undefined?"—":String(v);
function pct(v){if(v===null||v===undefined)return"未確認";if(v===0)return"0%";const x=v*100;return (x<.0000000001?x.toExponential(3):x.toLocaleString("en-US",{maximumFractionDigits:10}))+"%"}
const isNum=v=>typeof v==="number"&&Number.isFinite(v),val=v=>isNum(v)?nfmt(v):Array.isArray(v)?v.filter(x=>typeof x!=="object").map(nfmt).join("、"):typeof v==="object"&&v!==null?"—":typeof v==="boolean"?(v?"是":"否"):nfmt(v);
function el(tag,text,cls){let x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function button(text,fn,cls,aria){let b=el("button",text,cls);b.type="button";b.onclick=fn;if(aria)b.setAttribute("aria-label",aria);return b}
function txt(parent,tag,text,cls){let x=el(tag,text,cls);parent.append(x);return x}
function safeRead(k,fallback){try{return JSON.parse(localStorage.getItem(k)||"null")??fallback}catch{return fallback}}
function safeWrite(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
const byKey=new Map(R.map(r=>[r.key,r])),byCat=new Map(),idIndex=new Map(),mobIndex=new Map(),bossIndex=new Map(),skillByJob=new Map();
for(const r of R){
 if(!byCat.has(r.cat))byCat.set(r.cat,[]);byCat.get(r.cat).push(r);
 let k=r.cat+":"+r.id;if(!idIndex.has(k))idIndex.set(k,r);
 if(r.cat==="怪物"){if(!mobIndex.has(r.id))mobIndex.set(r.id,[]);mobIndex.get(r.id).push(r)}
 if(r.cat==="BOSS"&&r.mapId){if(!bossIndex.has(r.mapId))bossIndex.set(r.mapId,[]);bossIndex.get(r.mapId).push(r)}
 if(r.cat==="技能")for(const job of r.owners||[]){if(!skillByJob.has(job))skillByJob.set(job,[]);skillByJob.get(job).push(r)}
 r.search=[r.name,r.id,r.cat,r.group,r.desc,r.family,r.status,r.skill,r.data?.target,r.data?.affix,r.data?.minQuality,(r.links||[]).map(x=>D.maps[x.map]?.name).join(" "),r.cat==="裝備"?Object.entries(r.data).filter(([k])=>k.startsWith("inc")).map(([k,v])=>(D.labels[k]||k)+" "+v).join(" "):""].filter(Boolean).join(" ").toLowerCase().normalize("NFKC");
}
const rowsOf=c=>byCat.get(c)||[],rec=(c,id)=>idIndex.get(c+":"+String(id)),isGear=r=>r.cat==="裝備",isRaw=r=>["原始裝備","原始卷軸","舊版怪物"].includes(r.cat);
function configuredMob(id,mid){let list=mobIndex.get(String(id))||[],cfg=D.maps[mid]?.config||{},v=cfg.mobDir;if(!v&&["220010100","240030000","230040400","280030000","270010100"].includes(String(mid)))v="mob145";return list.find(r=>r.variant===v)||list[0]}
const views={
 home:{name:"總覽",desc:"",icon:"⌂",section:"圖鑑總覽",test:()=>false},
 equip:{name:"全部裝備",desc:"3,181 件核心裝備，按部位、原始職系、需求等級及理論掉率查詢。",icon:"◇",section:"裝備圖鑑",test:isGear},
 weapon:{name:"武器",desc:"按武器類型搜尋基礎物攻、魔力與各品質數值。",icon:"⚔",section:"裝備圖鑑",test:r=>isGear(r)&&r.equipClass==="武器"},
 armor:{name:"防具",desc:"帽子、上衣、套服、褲裙、鞋子、手套、披風與盾牌。",icon:"▱",section:"裝備圖鑑",test:r=>isGear(r)&&r.equipClass==="防具"},
 accessories:{name:"飾品",desc:"戒指、勳章、耳環、項鍊、腰帶與臉眼飾品。",icon:"◈",section:"裝備圖鑑",test:r=>isGear(r)&&r.equipClass==="飾品"},
 scroll:{name:"強化卷軸",desc:"合併後的通用及其他強化卷軸，保留原始成功率及調整後數值。另收錄特殊強化道具。",icon:"▤",section:"強化與詞綴",test:r=>r.cat==="卷軸"||r.cat==="道具"&&r.group==="特殊卷軸"},
 affix:{name:"裝備詞綴",desc:"94 種有效詞綴定義及品質限制、數值範圍、部位與相對權重。",icon:"✧",section:"強化與詞綴",test:r=>r.cat==="詞綴"},
 affixscroll:{name:"詞綴賦予卷軸",desc:"由客戶端生成且可與有效詞綴對應的賦予卷軸，詳細伺服器獎池仍需另行確認。",icon:"✎",section:"強化與詞綴",test:r=>r.cat==="詞綴卷軸"},
 items:{name:"道具與消耗品",desc:"消耗品、一般與特殊卷軸、傷害字形、轉職卡與寶箱。可篩選本關 BOSS 寶箱獎勵。",icon:"▧",section:"道具與獎勵",test:r=>r.cat==="道具"||r.cat==="卷軸"},
 chestLoot:{name:"BOSS 寶箱獎池",desc:"選擇關卡寶箱、職系與裝備品質，直接查詢可能開出的裝備及卷軸，依單箱命中率排序。",icon:"▣",section:"道具與獎勵",test:r=>!!r.chestP&&(chestType(r)===0||chestType(r)===1)},
 chests:{name:"寶箱與獎勵",desc:"BOSS 寶箱、隨機事件及獎勵寶箱；已知機制與伺服器專屬獎池分開。",icon:"▣",section:"道具與獎勵",test:r=>r.cat==="寶箱"||r.cat==="道具"&&r.group==="特殊寶箱"},
 maps:{name:"關卡地圖",desc:"21 個關卡設定、7 個開放關卡；原版九張地圖預覽與全部原始縮圖。",icon:"▥",section:"探索與討伐",test:r=>r.cat==="地圖"},
 monsters:{name:"怪物圖鑑",desc:"外層顯示基準經驗；點開怪物詳情可切換五種難度，查看換算後的屬性與經驗。",icon:"♧",section:"探索與討伐",test:r=>r.cat==="怪物"},
 bosses:{name:"BOSS 圖鑑",desc:"依關卡與階段展示 BOSS 基準經驗；詳情可切換五種難度，查看換算數值及寶箱內容。",icon:"♜",section:"探索與討伐",test:r=>r.cat==="BOSS"},
 jobs:{name:"職業",desc:"12 個職業的特性、武器、主被動技能池及天賦入口。",icon:"♙",section:"角色成長",test:r=>r.cat==="職業"},
 skills:{name:"技能",desc:"161 筆原始技能公式與局內調校，對照職業和天賦。",icon:"✦",section:"角色成長",test:r=>r.cat==="技能"},
 talents:{name:"天賦",desc:"534 個天賦節點，依職業、技能及前置節點查詢。",icon:"⌘",section:"角色成長",test:r=>r.cat==="天賦"},
 pets:{name:"寵物",desc:"60 筆原始寵物定義及實際圖示。個別商城供應狀態未確認。",icon:"♡",section:"角色成長",test:r=>r.cat==="寵物"},
 fashion:{name:"商城時裝",desc:"3,097 件商城時裝素材，依部位與名稱瀏覽；不視為一般掉落裝備。",icon:"♢",section:"外觀與收藏",test:r=>r.cat==="時裝"},
 favorites:{name:"我的收藏",desc:"在任何條目按下愛心即可儲存；收藏只留在目前瀏覽器。",icon:"♡",section:"外觀與收藏",test:r=>fav.has(r.key)},
 rules:{name:"掉落與遊戲機制",desc:"基礎掉率、難度、品質、保底、角色成長及其他核心設定。",icon:"⚙",section:"資料與規則",test:r=>["掉落","品質","難度","系統","機制"].includes(r.cat)},
 archive:{name:"歷史與外觀資料",desc:"核心池外的裝備、卷軸舊名稱與歷史怪物；不代表目前可以取得。",icon:"▨",section:"資料與規則",test:isRaw},
 search:{name:"全站搜尋",desc:"跨裝備、技能、道具、怪物、機制與原始資料搜尋。",icon:"⌕",section:"圖鑑總覽",test:()=>true}
};
const navGroups=[["圖鑑總覽",["home"]],["裝備圖鑑",["equip","weapon","armor","accessories"]],["強化與詞綴",["scroll","affix","affixscroll"]],["道具與獎勵",["items","chests","chestLoot"]],["探索與討伐",["maps","monsters","bosses"]],["角色成長",["jobs","skills","talents","pets"]],["外觀與收藏",["fashion","favorites"]],["資料與規則",["rules","archive"]]];
const gearViews=new Set(["equip","weapon","armor","accessories"]);
const savedFav=safeRead("th-codex-v4-favorites",[]),savedCompare=safeRead("th-codex-v4-compare",[]);let fav=new Set((Array.isArray(savedFav)?savedFav:[]).filter(k=>byKey.has(k)));
let compare=(Array.isArray(savedCompare)?savedCompare:[]).filter(k=>isGear(byKey.get(k)||{})).slice(0,4);
let state={view:"home",page:0,mode:safeRead("th-codex-v4-view","grid")==="table"?"table":"grid",per:36,rows:[],filtered:[]},detailStack=[],toastTimer=0,debounce=0;
const savedContext=safeRead("th-codex-v4-context",{}),initContext=savedContext&&typeof savedContext==="object"?savedContext:{};
function options(id,values,placeholder){let s=$(id),old=s.value;s.replaceChildren();if(placeholder!==undefined){let o=el("option",placeholder);o.value="";s.append(o)}for(const [v,t]of values){let o=el("option",t);o.value=String(v);s.append(o)}if([...s.options].some(o=>o.value===old))s.value=old}
options("map",D.openIds.map(id=>[id,D.maps[id].name]));options("line",D.lines.map((k,i)=>[i,D.lineNames[k]]));options("diff",D.difficulty.map((x,i)=>[i,x.name]));options("family",[...D.lines.map(k=>[D.lineNames[k],D.lineNames[k]]),["共通","共通"]],"全部職系");options("location",Object.values(D.maps).sort((a,b)=>Number(b.open)-Number(a.open)||(a.config.recommend||0)-(b.config.recommend||0)).map(m=>[m.id,m.name+(m.open?"":"（未開放）")]),"全部關卡");
for(const k of ["map","line","diff","bonus","quality"]){if(initContext[k]!==undefined){let x=$(k);if(x.tagName==="SELECT"&&[...x.options].some(o=>o.value===String(initContext[k]))||x.tagName==="INPUT")x.value=String(initContext[k])}}

$("shadowerEnabled").checked=initContext.shadowerEnabled===true;
if(initContext.shadowerLevel!==undefined&&[...$("shadowerLevel").options].some(o=>o.value===String(initContext.shadowerLevel)))$("shadowerLevel").value=String(initContext.shadowerLevel);
function shadowerState(){let enabled=$("shadowerEnabled").checked,level=Math.min(D.shadowerBonus.levels.length,Math.max(1,Math.floor(Number($("shadowerLevel").value)||7))),boost=enabled?D.shadowerBonus.levels[level-1]/100:0;return {enabled,level,boost,elite:D.shadowerBonus.eliteMax*boost}}
function ctx(mid=$("map").value,diffIndex=Number($("diff").value)||0){let map=D.maps[mid]||D.maps[D.openIds[0]],line=Number($("line").value)||0,diff=D.difficulty[diffIndex]||D.difficulty[0],manualBonus=Math.max(0,Math.min(1000,Number($("bonus").value)||0)),shadower=shadowerState(),bonus=manualBonus*(1+shadower.boost),tier=Number($("quality").value),lv=map.config.recommend||1,ix=D.bands.findIndex(x=>lv<x);let w=D.weights[ix<0?D.weights.length-1:ix].map((x,i)=>x*(1+diff.boost*i)),total=w.reduce((s,x)=>s+x,0);return{map,line,diff,manualBonus,shadower,bonus,tier,base:Math.min(1,D.dropChance*diff.drop*bonus),q:w.map(x=>x/total)}}
function qualityFactor(r,c){if(c.tier<0)return 1;return D.qualityStatKeys.some(k=>r.data[k]>0)?c.q[c.tier]:(c.tier===0?1:0)}

function chestType(r){return isGear(r)&&r.status==="一般掉落"?0:r.cat==="卷軸"&&r.status==="一般卷軸池"?1:r.cat==="掉落"&&r.id==="meso"?2:-1}
function chestFactor(r,c){if(!isGear(r)||c.tier<0)return 1;if(!D.qualityStatKeys.some(k=>r.data[k]>0))return c.tier===0?1:0;let i=D.bands.findIndex(x=>c.map.config.recommend<x),w=D.chestModel.quality[Math.max(0,i)];return w[c.tier]/w.reduce((s,x)=>s+x,0)}
function chestRoll(r,c=ctx()){let type=chestType(r);if(type<0)return null;if(type===2)return 1;return (r.chestP?.[c.map.id]?.[c.line]||0)*chestFactor(r,c)}
function atLeast(p,n){if(p<=0||n<=0)return 0;if(p>=1)return 1;return -Math.expm1(n*Math.log1p(-p))}
function chestChance(r,c=ctx()){let type=chestType(r),p=chestRoll(r,c);if(type<0||p===null)return null;return D.chestModel.counts.reduce((s,[counts,w])=>s+w*atLeast(p,counts[type]),0)}
function chance(r,c=ctx()){if(isGear(r)&&r.status==="一般掉落")return (r.p?.[c.map.id]?.[c.line]||0)*c.base*qualityFactor(r,c);if(r.cat==="卷軸"&&r.status==="一般卷軸池")return (r.chestP?.[c.map.id]?.[c.line]||0)*Math.min(1,D.chestModel.eliteChance*c.diff.drop*c.bonus);return null}

function eliteEquipChance(r,c=ctx()){if(!isGear(r)||r.status!=="一般掉落")return null;let item=(r.p?.[c.map.id]?.[c.line]||0)*qualityFactor(r,c);let normal=c.base*item,extra=c.shadower.elite*item;return normal+(1-normal)*extra}
function eliteEquipTrigger(c=ctx()){return c.base+(1-c.base)*c.shadower.elite}
function eligibleIn(r,c=ctx()){return (chance(r,c)??0)>0}
function chestLabel(r){return r.cat==="卷軸"?"每隻菁英掉率":"每次擊殺掉率"}
function chestCategoryChance(type){return D.chestModel.counts.reduce((s,[a,w])=>s+(a[type]>0?w:0),0)}
function qualityRange(r,k,tier){let base=Number(r.data[k]||0);if(k==="incSpeed"&&r.slot==="Shoes")return [base+D.shoeSpeed[tier],base+D.shoeSpeed[tier]];if(!D.qualityStatKeys.includes(k)||base<=0)return [base,base];let [a,b]=D.ranges[tier],lo=Math.round(base*a),hi=Math.round(base*b);if(tier>0){lo=Math.max(base+1,lo);hi=Math.max(lo,hi)}return [lo,hi]}
function formatRange(a){return a[0]===a[1]?nfmt(a[0]):nfmt(a[0])+"–"+nfmt(a[1])}
function keyStat(r){return Object.entries(r.data||{}).filter(([k,v])=>k.startsWith("inc")&&isNum(v)&&v!==0)}
function qchips(target,rows){$(target).replaceChildren(...rows.map(([label,value,color])=>{let a=el("span");a.append(el("small",label),el("b",value));if(color)a.style.color=color;return a}))}

function shadowerText(c){return c.shadower.enabled?`已啟用 Lv.${c.shadower.level}：掉寶 +${Math.round(c.shadower.boost*100)}%；菁英額外掉裝判定 ${pct(c.shadower.elite)}。其他掉寶 ×${nfmt(c.manualBonus)}，合計 ×${nfmt(c.bonus)}。`:"目前未啟用；勾選後才套用勇者掠奪術加成。"}
function updateContext(){let c=ctx();$("shadowerLevel").disabled=!c.shadower.enabled;$("shadowerSummary").textContent=shadowerText(c);$("shadowerSummary").classList.toggle("active",c.shadower.enabled);$("contextSummary").textContent=`${c.map.name} · ${D.lineNames[D.lines[c.line]]} · ${c.diff.name} · ${c.tier<0?"不限品質":G[c.tier]+"階"}${c.shadower.enabled?" · 掠奪術 +"+Math.round(c.shadower.boost*100)+"%":""}`;qchips("contextStrip",[["裝備判定",pct(c.base),"var(--gold)"],...(c.shadower.enabled?[["菁英至少一次裝備判定",pct(eliteEquipTrigger(c)),"var(--green)"]]:[]),...c.q.map((p,i)=>[G[i]+"階",pct(p),GC[i]])]);safeWrite("th-codex-v4-context",{...Object.fromEntries(["map","line","diff","bonus","quality","shadowerLevel"].map(k=>[k,$(k).value])),shadowerEnabled:$("shadowerEnabled").checked})}
function toast(message){clearTimeout(toastTimer);$("toast").textContent=message;$("toast").hidden=false;toastTimer=setTimeout(()=>$("toast").hidden=true,2400)}
function updateActions(){ $("favN").textContent=fav.size;$("compareN").textContent=compare.length; }
function favorite(r){if(fav.has(r.key))fav.delete(r.key);else fav.add(r.key);safeWrite("th-codex-v4-favorites",[...fav]);updateActions();renderNav();if(state.view!=="home")render();if($("detail").open)renderDetail(detailStack[detailStack.length-1]);toast(fav.has(r.key)?"已加入收藏":"已取消收藏")}
function compareToggle(r){if(compare.includes(r.key))compare=compare.filter(k=>k!==r.key);else{if(compare.length>=4){toast("最多比較 4 件裝備，請先移除一件。");return}compare.push(r.key)}safeWrite("th-codex-v4-compare",compare);updateActions();if(state.view!=="home")render();if($("detail").open)renderDetail(detailStack[detailStack.length-1]);toast(compare.includes(r.key)?"已加入比較":"已移出比較")}
function imageElement(src,alt,cls){let im=el("img",undefined,cls);im.src=src;im.alt=alt;im.loading="lazy";im.decoding="async";return im}
function sprite(r,cls=""){let b=el("div",undefined,"sprite"+(cls?" "+cls:""));let s=r&&I[r.icon];if(s)b.append(imageElement(s,r.name||"原始圖示"));else b.textContent=r?.cat||"—";if(r?.iconNote)b.title=r.iconNote;return b}
function mapImage(mid){let m=rec("地圖",mid);let div=el("div",undefined,"mapimage");if(P[mid])div.append(imageElement(P[mid],m?.name||"地圖預覽"));else if(m&&I[m.icon])div.append(imageElement(I[m.icon],m.name+" 原始縮圖","mini"));else div.textContent="尚無地圖影像";return div}
function mapTile(mid){let m=D.maps[mid],r=rec("地圖",mid),b=button("",()=>openDetail(r),"maptile");b.append(mapImage(mid));let d=el("div",undefined,"mapbody");d.append(el("span",m.open?"● 開放":"未列入開放",m.open?"mapstate":"mapstate closed"),el("h3",m.name),el("p",m.region+" · Lv."+m.config.band));b.append(d);return b}
const navCounts=Object.fromEntries(Object.entries(views).filter(([k])=>k!=="favorites").map(([k,v])=>[k,R.filter(v.test).length]));function renderNav(){let nav=$("nav");nav.replaceChildren(...navGroups.map(([label,ids])=>{let group=el("div",undefined,"navgroup");txt(group,"h3",label);for(let id of ids){let v=views[id],b=button("",()=>go(id),"navbutton"+(state.view===id?" active":""));b.dataset.view=id;b.setAttribute("aria-current",state.view===id?"page":"false");b.append(el("span",v.icon,"nicon"),el("span",v.name));if(id!=="home")b.append(el("span",nfmt(id==="favorites"?fav.size:navCounts[id]),"ncount"));group.append(b)}return group}))}
function openMenu(open){$("sidebar").classList.toggle("open",open);$("overlay").hidden=!open;$("menu").setAttribute("aria-expanded",String(open))}
$("menu").onclick=()=>openMenu(!$("sidebar").classList.contains("open"));$("overlay").onclick=()=>openMenu(false);
function go(id,opts={}){if(!views[id])id="home";state.view=id;state.page=0;openMenu(false);$("home").hidden=id!=="home";$("library").hidden=id==="home";renderNav();if(id==="home"){try{history.replaceState(null,"","#home")}catch{}if(opts.scroll!==false)window.scrollTo({top:0,behavior:"instant"});return}let v=views[id];$("crumb").textContent="總覽 / "+v.section+" / "+v.name;$("pageKicker").textContent=v.section;$("heading").textContent=v.name;$("subheading").textContent=v.desc;state.rows=R.filter(v.test);$("q").value=opts.q||"";$("lo").value="";$("hi").value="";$("family").value="";$("location").value=opts.location||"";$("available").checked=!!opts.available;$("chestOnly").checked=!!opts.chest||id==="chestLoot";$("archiveFilter").checked=true;
 if(opts.map&&D.openIds.includes(String(opts.map)))$("map").value=String(opts.map);
 setupFilters(opts.group,opts.status,opts.sort||(id==="chestLoot"?"chest":"default"));
 $("contextPanel").hidden=!(gearViews.has(id)||["scroll","items","chestLoot","chests","search","favorites"].includes(id));$("contextPanel").open=gearViews.has(id)||["scroll","chestLoot"].includes(id);
 $("availableWrap").hidden=!(gearViews.has(id)||id==="scroll");$("chestWrap").hidden=!(gearViews.has(id)||["scroll","chestLoot","items","search","favorites"].includes(id));$("familyWrap").hidden=!(gearViews.has(id)||id==="archive"||id==="search");$("loWrap").hidden=$("hiWrap").hidden=!(gearViews.has(id)||["monsters","bosses","archive","maps","search"].includes(id));$("locWrap").hidden=!["monsters","bosses"].includes(id);$("archiveWrap").hidden=id!=="archive";
 let sub=$("subtabs");sub.replaceChildren();if(gearViews.has(id)){for(const s of ["equip","weapon","armor","accessories"]){let b=button(views[s].name,()=>go(s));b.setAttribute("aria-pressed",String(id===s));sub.append(b)}}else if(["scroll","affix","affixscroll"].includes(id)){for(let s of ["scroll","affix","affixscroll"]){let b=button(views[s].name,()=>go(s));b.setAttribute("aria-pressed",String(id===s));sub.append(b)}}else if(["maps","monsters","bosses"].includes(id)){for(let s of ["maps","monsters","bosses"]){let b=button(views[s].name,()=>go(s));b.setAttribute("aria-pressed",String(id===s));sub.append(b)}}
 const notices={equip:"原始職系為掉落偏好而非穿戴限制。一般裝備掉落池 3,150 件；特殊裝備及初始裝備另標示。",scroll:"成功率為強化判定，不是卷軸掉落率；部分卷軸在載入時合併或調整成功率及屬性。",affix:"詞綴的相對權重不是直接掉落率；需要先通過裝備詞綴出現判定，並依部位、品質及無放回抽取。",maps:"選關清單可能與執行設定的等級帶不同，詳情分欄保留兩者。",monsters:"外層圖卡及列表固定顯示原始基準經驗；點開詳情可按難度係數換算戰鬥屬性與經驗。相同 ID 的素材版本分開顯示。",bosses:"外層顯示關卡設定的基準經驗；點開詳情可切換難度試算，不含局內成長。特殊階段無對應原圖時保留空缺。",archive:"原始素材不等於目前可掉落、可購買或可穿戴的裝備。僅提供玩家可讀的名稱與數值。",fashion:"商城素材表標價與實際上架、購買資格並非同一件事。",rules:"僅呈現已知的遊戲機制與理論數值，伺服器差異仍可能存在。"};
 $("viewNote").textContent=notices[gearViews.has(id)?"equip":id]||"詳情提供數值、取得方式與已知機率。";updateContext();render();if(opts.scroll!==false)window.scrollTo({top:0,behavior:"instant"});
 try{history.replaceState(null,"","#"+id)}catch{}
}
function setupFilters(group,status,sort){const vals=k=>[...new Set(state.rows.map(r=>r[k]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh-Hant")).map(v=>[v,v]);options("group",vals("group"),"全部分類");$("group").value=group||"";options("status",vals("status"),"全部狀態");$("status").value=status||"";
 let order=[["default","預設排序"],["name","名稱"]];
 if(gearViews.has(state.view)||["maps","monsters","bosses","archive","search","favorites"].includes(state.view))order.push(["lvup","等級 ↑"],["lvdown","等級 ↓"]);
 if(gearViews.has(state.view)||["search","favorites","scroll","chestLoot"].includes(state.view))order.push(["rate","本關打怪掉率 ↓"],["elite","本關菁英掉率 ↓"],["atk","物攻／魔力 ↓"]);
 if(gearViews.has(state.view)||["scroll","chestLoot","items","chests","search","favorites"].includes(state.view))order.push(["chest","本關 BOSS 寶箱開出率 ↓"]);if(state.view==="scroll"||state.view==="search"||state.view==="chestLoot")order.push(["success","成功率 ↓"]);
 if(["monsters","bosses"].includes(state.view))order.push(["hp","HP ↓"],["exp","基準經驗 ↓"]);
 options("sort",order);$("sort").value=sort||"default";
}
function matching(){const q=$("q").value.trim().toLowerCase().normalize("NFKC").split(/\s+/).filter(Boolean),g=$("group").value,s=$("status").value,f=$("familyWrap").hidden?"":$("family").value,lo=$("loWrap").hidden?"":$("lo").value,hi=$("hiWrap").hidden?"":$("hi").value,loc=$("locWrap").hidden?"":$("location").value,c=ctx(),sort=$("sort").value;let base=state.view==="favorites"?R.filter(views.favorites.test):state.rows;let a=base.filter(r=>(!g||r.group===g)&&(!s||r.status===s)&&(!f||(r.family||"").split("、").includes(f))&&(!lo||r.lv!==null&&r.lv!==undefined&&r.lv>=Number(lo))&&(!hi||r.lv!==null&&r.lv!==undefined&&r.lv<=Number(hi))&&(!loc||r.mapId===loc||(r.links||[]).some(x=>String(x.map)===loc))&&($("availableWrap").hidden||!$("available").checked||eligibleIn(r,c))&&($("chestWrap").hidden||!$("chestOnly").checked||(chestChance(r,c)??0)>0)&&($("archiveWrap").hidden||!$("archiveFilter").checked||!r.overlapFashion)&&q.every(w=>r.search.includes(w)));
 if(sort==="name")a.sort((x,y)=>x.name.localeCompare(y.name,"zh-Hant"));else if(sort==="id")a.sort((x,y)=>Number.isFinite(+x.id)&&Number.isFinite(+y.id)?+x.id-+y.id:x.id.localeCompare(y.id));else if(sort==="lvup")a.sort((x,y)=>(x.lv??Infinity)-(y.lv??Infinity));else if(sort==="lvdown")a.sort((x,y)=>(y.lv??-1)-(x.lv??-1));else if(sort==="rate")a.sort((x,y)=>(chance(y,c)??-1)-(chance(x,c)??-1));else if(sort==="elite")a.sort((x,y)=>(eliteEquipChance(y,c)??(y.cat==="卷軸"?chance(y,c):null)??-1)-(eliteEquipChance(x,c)??(x.cat==="卷軸"?chance(x,c):null)??-1));else if(sort==="chest")a.sort((x,y)=>(chestChance(y,c)??-1)-(chestChance(x,c)??-1));else if(sort==="atk")a.sort((x,y)=>Math.max(y.data.incPAD||0,y.data.incMAD||0)-Math.max(x.data.incPAD||0,x.data.incMAD||0));else if(sort==="success")a.sort((x,y)=>(y.success??-1)-(x.success??-1));else if(sort==="hp")a.sort((x,y)=>(y.data.hp??y.data.maxHP??-1)-(x.data.hp??x.data.maxHP??-1));else if(sort==="exp")a.sort((x,y)=>(isNum(y.data.exp)?y.data.exp:-1)-(isNum(x.data.exp)?x.data.exp:-1));else if(state.view==="maps")a.sort((x,y)=>Number(y.data.open)-Number(x.data.open)||(x.lv??0)-(y.lv??0));else if(state.view==="bosses")a.sort((x,y)=>Number(y.data.open)-Number(x.data.open)||(x.lv??0)-(y.lv??0));
 return a}
// Base EXP is independent of all selected difficulty and drop modifiers.
function baseExp(r){
 let v=r?.data?.exp;
 if(isNum(v))return nfmt(v);
 if(v&&typeof v==="object"&&!Array.isArray(v)){
  let a=Object.values(v).filter(isNum);
  if(a.length)return nfmt(Math.min(...a))+"–"+nfmt(Math.max(...a))+"（各部件）";
 }
 return "未收錄";
}
 // Monster difficulty is independent of equipment/drop settings. Never mutate base data.
 let monsterDiffIndex=Number(safeRead("th-codex-v4-monster-difficulty",0));
 if(!Number.isInteger(monsterDiffIndex)||!D.difficulty[monsterDiffIndex])monsterDiffIndex=0;
 function monsterScaled(v,mult){return isNum(v)?v*mult:undefined}
 function monsterDisplay(v,mult,missing="—"){
  if(isNum(v))return nfmt(monsterScaled(v,mult));
  if(Array.isArray(v)){let a=v.filter(isNum);return a.length?a.map(x=>nfmt(monsterScaled(x,mult))).join(" / "):missing}
  if(v&&typeof v==="object"){let a=Object.values(v).filter(isNum);if(a.length){let lo=monsterScaled(Math.min(...a),mult),hi=monsterScaled(Math.max(...a),mult);return (lo===hi?nfmt(lo):nfmt(lo)+"–"+nfmt(hi))+"（各部件）"}}
  return missing;
 }
 function monsterDifficultyDetails(b,r){
  const d=r.data||{},boss=r.cat==="BOSS",legacy=r.cat==="舊版怪物";
  let s=section(b,boss?"BOSS 難度數值":"怪物難度數值",legacy?"歷史素材試算，非目前實戰數值。":"選擇難度後即時更新戰鬥屬性及擊殺經驗，外層仍固定顯示基準經驗。");
  let controls=el("div",undefined,"detail-controls monster-controls"),field=el("label",undefined,"field"),select=el("select");
  select.id="monsterDifficulty";select.setAttribute("aria-label","怪物難度");
  for(const [i,diff] of D.difficulty.entries()){let o=el("option",diff.name+"（×"+nfmt(diff.step)+"）");o.value=String(i);select.append(o)}
  select.value=String(monsterDiffIndex);field.append(el("span","難度篩選"),select);controls.append(field);s.append(controls);
  let target=el("div");target.id="monsterDifficultyStats";target.setAttribute("aria-live","polite");s.append(target);
  function draw(){
   let diff=D.difficulty[monsterDiffIndex],mult=diff.step,scaled=v=>monsterDisplay(v,mult),exp=monsterDisplay(d.exp,mult,"未收錄"),base=mult===1;
   let summary=el("div",undefined,"qualitystrip"),chip=el("span");chip.append(el("small","目前難度"),el("b",diff.name+" · ×"+nfmt(mult),"rose"));summary.append(chip);
   target.replaceChildren(summary);
   const attrs=boss?[["生命值（HP）",d.hp],["攻擊力",d.atk],["物理防禦",d.pdd],["迴避",d.eva]]:[["生命值（HP）",d.maxHP??d.hp],["物理攻擊",d.PADamage??d.pad],["魔法攻擊",d.MADamage??d.mad],["物理防禦",d.PDDamage??d.pdd],["魔法防禦",d.MDDamage??d.mdd],["命中",d.acc],["迴避",d.eva],["魔力值（MP）",d.maxMP??d.mp]];
   valuesGrid(target,[["基準等級",d.level??r.lv],[base?"基準經驗":"擊殺經驗",exp],...attrs.filter(([,v])=>v!==undefined&&v!==null).map(([label,v])=>[label,scaled(v)]),...(boss?[["階段",d.final?"最終 BOSS":d["序號"]]]:[])]);
   let expParts=d.exp&&typeof d.exp==="object"&&!Array.isArray(d.exp)?d.exp:null,hpParts=d.hp&&typeof d.hp==="object"&&!Array.isArray(d.hp)?d.hp:null;
   if(expParts||hpParts){let keys=[...new Set([...Object.keys(expParts||{}),...Object.keys(hpParts||{})])].filter(k=>isNum(expParts?.[k])||isNum(hpParts?.[k]));if(keys.length){txt(target,"h4","部件數值（原始索引）","monster-subhead");target.append(table(["部件索引",...(hpParts?["生命值"]:[]),...(expParts?[base?"基準經驗":"擊殺經驗"]:[])],keys.map(k=>[k,...(hpParts?[scaled(hpParts[k])]:[]),...(expParts?[monsterDisplay(expParts[k],mult,"未收錄")]:[])]),"drop-matrix"))}}
   if(Array.isArray(d.hp)||Array.isArray(d.atk)){let len=Math.max(Array.isArray(d.hp)?d.hp.length:0,Array.isArray(d.atk)?d.atk.length:0);txt(target,"h4","各階段數值（原始順序）","monster-subhead");target.append(table(["階段",...(Array.isArray(d.hp)?["生命值"]:[]),...(Array.isArray(d.atk)?["攻擊力"]:[])],Array.from({length:len},(_,i)=>[i+1,...(Array.isArray(d.hp)?[scaled(d.hp[i])]:[]),...(Array.isArray(d.atk)?[scaled(d.atk[i])]:[])]),"drop-matrix"))}
   txt(target,"p","試算方式：原始基準數值 × 難度係數。保留小數；等級、階段及部件索引不乘倍率。不另套用 BOSS 生命係數、掉寶倍率、局內成長或角色加成。未收錄的經驗不補值。","note");
  }
  select.onchange=()=>{monsterDiffIndex=Number(select.value);safeWrite("th-codex-v4-monster-difficulty",monsterDiffIndex);draw()};draw();return s;
 }
function statChips(r,c){let values=[];if(r.cat==="裝備"||r.cat==="原始裝備"){let list=keyStat(r);const priority=["incPAD","incMAD","incPDD","incMDD","incSTR","incDEX","incINT","incLUK","incMHP","incSpeed","incACC","incEVA"];list.sort((a,b)=>(priority.indexOf(a[0])<0?99:priority.indexOf(a[0]))-(priority.indexOf(b[0])<0?99:priority.indexOf(b[0])));values=list.slice(0,5).map(([k,v])=>[D.labels[k]||k,c.tier>=0&&isGear(r)?formatRange(qualityRange(r,k,c.tier)):nfmt(v)]);if(r.data.tuc!==undefined)values.push(["強化",r.data.tuc+" 次"])}
 else if(["怪物","BOSS","舊版怪物"].includes(r.cat)){values=[["基準經驗",baseExp(r)]]}
 else if(r.cat==="卷軸"||r.cat==="原始卷軸"){values=Object.entries(r.data.inc||{}).slice(0,5).map(([k,v])=>[D.labels[k]||k,"+"+v]);if(r.data.main)values.push(["主屬性","+"+r.data.main])}
 else if(r.cat==="道具"){if(r.data.time)values.push(["持續",nfmt(r.data.time/1000)+" 秒"]);if(r.data.price!==undefined)values.push(["表列價格",nfmt(r.data.price)])}
 else if(r.cat==="天賦"){values=[["最高等級",nfmt(r.data.maxLv)]]}
 else if(r.cat==="時裝"||r.cat==="詞綴卷軸"){if(r.data.price!==undefined)values=[["表列價格",nfmt(r.data.price)]]}
 else if(r.cat==="詞綴"){if(r.data["最低品質"])values=[["最低品質",r.data["最低品質"]],["池內權重",r.data["池內相對權重"]]]}
 else if(r.cat==="技能"){if(r.data.maxLevel!==undefined)values=[["原始等級上限",r.data.maxLevel]]}
 return values.map(([k,v])=>{let e=el("span",undefined,"stat");e.append(document.createTextNode(k+" "),el("b",String(v)));return e})}
function nameBtn(r){return button(r.name,()=>openDetail(r),"linklike")}
function recordLink(r,label){if(!r)return el("span",label||"未收錄","muted");return button(label||r.name,()=>openDetail(r),"linklike")}
function statusText(r,c){if(isGear(r)){if(r.status!=="一般掉落")return r.status;if(!eligibleIn(r,c))return "本設定無候選";return "一般掉落 · "+(r.family||"共通")}return r.status}

function rateBlock(r,c){let e=el("div",undefined,"rate-stack"),p=chance(r,c),box=chestChance(r,c);
 if(p!==null){let x=el("div");x.append(el("small",chestLabel(r)),el("div",pct(p),"rate"));e.append(x)}
 if(c.shadower.enabled&&isGear(r)&&p!==null){let x=el("div",undefined,"elite-rate");x.append(el("small","菁英怪 · 至少一件"),el("div",pct(eliteEquipChance(r,c)),"rate"));e.append(x)}
 if(box!==null){let x=el("div",undefined,"chest-rate");x.append(el("small","BOSS 寶箱 · 每箱"),el("div",pct(box),"rate"));e.append(x)}
 if(r.success!=null){let x=el("div");x.append(el("small","強化成功率"),el("div",r.success+"%","rate"));e.append(x)}
 if(p===null&&box===null&&r.success==null)e.append(el("div",statusText(r,c),"status"));
 return e}
function entry(r,c){let e=el("article",undefined,"entry"),h=el("div",undefined,"entry-head"),title=el("div",undefined,"entry-title"),tags=el("div",undefined,"tagline");tags.append(el("span",r.cat+" / "+r.group));if(r.lv!==undefined&&r.lv!==null)tags.append(el("span","Lv."+r.lv,"num"));if(Number.isInteger(r.grade)){let q=el("span",G[r.grade]+"階","tier");q.style.color=GC[r.grade];tags.append(q)}title.append(tags,button(r.name,()=>openDetail(r)),el("div",r.family||"","id"));let heart=button(fav.has(r.key)?"♥":"♡",()=>favorite(r),"iconbtn"+(fav.has(r.key)?" on":""),"收藏 "+r.name);heart.setAttribute("aria-pressed",String(fav.has(r.key)));h.append(sprite(r),title,heart);e.append(h);
 if(r.cat==="地圖"&&P[r.id]){let im=el("div",undefined,"mapmini");im.append(imageElement(P[r.id],r.name+"原版地圖影像"));e.append(im)}
 if(r.cat==="裝備"||r.cat==="原始裝備"){let s=el("div",undefined,"statline");s.append(...statChips(r,c));e.append(s);if(isGear(r)&&r.status!=="一般掉落")e.append(el("div",r.status,"description"))}
 else{if(r.desc)e.append(el("p",r.desc,"description"));let ss=statChips(r,c);if(ss.length){let s=el("div",undefined,"statline");s.append(...ss);e.append(s)}}
 let bottom=el("div",undefined,"entry-bottom"),actions=el("div",undefined,"entry-buttons");if(isGear(r)){let b=button(compare.includes(r.key)?"已比較":"＋比較",()=>compareToggle(r));b.setAttribute("aria-pressed",String(compare.includes(r.key)));actions.append(b)}actions.append(button("詳情",()=>openDetail(r)));bottom.append(rateBlock(r,c),actions);e.append(bottom);return e}
function table(headers,rows,cls=""){let wrap=el("div",undefined,"tablewrap"+(cls?" "+cls:"")),t=el("table"),h=el("thead"),tr=el("tr"),b=el("tbody");for(let col of headers)tr.append(el("th",col));h.append(tr);t.append(h);for(let row of rows){let tr=el("tr");for(let v of row){let cell=el("td");if(v instanceof Node)cell.append(v);else cell.textContent=val(v);tr.append(cell)}b.append(tr)}t.append(b);wrap.append(t);return wrap}
function catalogTable(rows,c){return table(["名稱","分類","等級","重點數值","取得／機率","操作"],rows.map(r=>{let name=el("div",undefined,"table-title"),label=el("div");label.append(nameBtn(r));name.append(sprite(r,"small"),label);let stats=el("div",undefined,"statline");stats.append(...statChips(r,c).slice(0,4));if(!stats.childNodes.length)stats.textContent=r.desc?.slice(0,85)||"—";let actions=el("div",undefined,"entry-buttons");actions.append(button(fav.has(r.key)?"♥":"♡",()=>favorite(r),"iconbtn"+(fav.has(r.key)?" on":"")));if(isGear(r))actions.append(button(compare.includes(r.key)?"已加入":"比較",()=>compareToggle(r)));actions.append(button("詳情",()=>openDetail(r)));return[name,r.cat+" / "+r.group,r.lv??"—",stats,rateBlock(r,c),actions]}),"catalog-table")}
function render(){if(state.view==="home")return;let a=matching(),c=ctx(),n=Math.max(1,Math.ceil(a.length/state.per));state.filtered=a;state.page=Math.min(n-1,Math.max(0,state.page));$("count").replaceChildren(el("strong",nfmt(a.length)),document.createTextNode(" 筆符合 · 第 "+(state.page+1)+" / "+n+" 頁"));let visible=a.slice(state.page*state.per,(state.page+1)*state.per),out=$("results");out.replaceChildren();if(!visible.length){out.className="cards";let e=el("div",undefined,"empty");e.append(el("h3","沒有符合的資料"),el("p","請調整搜尋或清除部分篩選。"));out.append(e)}else if(state.mode==="table"){out.className="";out.append(catalogTable(visible,c))}else{out.className="cards";out.append(...visible.map(r=>entry(r,c)))}
 $("gridView").setAttribute("aria-pressed",String(state.mode==="grid"));$("tableView").setAttribute("aria-pressed",String(state.mode==="table"));
 let prev=button("← 上一頁",()=>{state.page--;render();$("count").scrollIntoView({block:"start",behavior:"instant"})}),next=button("下一頁 →",()=>{state.page++;render();$("count").scrollIntoView({block:"start",behavior:"instant"})}),first=button("首頁",()=>{state.page=0;render()}),last=button("末頁",()=>{state.page=n-1;render()});prev.disabled=first.disabled=state.page===0;next.disabled=last.disabled=state.page>=n-1;let num=el("input");num.type="number";num.min=1;num.max=n;num.value=state.page+1;num.setAttribute("aria-label","跳轉頁碼");num.onchange=()=>{state.page=Math.max(0,Math.min(n-1,(Number(num.value)||1)-1));render()};$("pages").replaceChildren(first,prev,num,el("span","/ "+n,"muted tiny"),next,last);$("pages").hidden=n<=1;
}
function clearFilters(){let id=state.view;go(id,{scroll:false})}
function section(b,title,caption){let e=el("section",undefined,"dsection");e.append(el("h3",title));if(caption)e.append(el("p",caption));b.append(e);return e}
function valuesGrid(b,items){let grid=el("div",undefined,"detail-grid");for(let [k,v]of items){if(v===undefined||v===null||v==="")continue;let e=el("div",undefined,"detail-value");e.append(el("small",k),el("b",val(v)));grid.append(e)}b.append(grid);return grid}
function smallLink(r,label){let e=el("div",undefined,"mini-row");if(r)e.append(sprite(r,"small"));e.append(recordLink(r,label));return e}
function closeDetail(){if($("detail").open)$("detail").close();detailStack=[]}
function openDetail(r){if(!r){toast("此資料未收錄");return}if($("comparison").open)$("comparison").close();if(!detailStack.length||detailStack.at(-1)!==r.key)detailStack.push(r.key);renderDetail(r.key);if(!$("detail").open)$("detail").showModal();$("detail").scrollTop=0}
function navFromDetail(view,opts){closeDetail();go(view,opts)}

function readableStats(d){return Object.entries(d||{}).filter(([k,v])=>D.labels[k]&&typeof v==="number").map(([k,v])=>[D.labels[k],v])}

function detailShadower(s,r){let box=el("div",undefined,"shadower-panel"),main=el("div",undefined,"shadower-main"),check=el("label",undefined,"shadower-check"),input=el("input"),label=el("span"),field=el("label",undefined,"field shadower-level"),select=el("select");input.type="checkbox";input.checked=$("shadowerEnabled").checked;input.setAttribute("aria-label","暗影神偷掉寶加成");label.append(el("strong","暗影神偷掉寶加成"),el("small","勇者掠奪術・自己或隊友提供"));check.append(input,label);for(let i=0;i<D.shadowerBonus.levels.length;i++){let o=el("option",`Lv.${i+1}（+${D.shadowerBonus.levels[i]}%）`);o.value=i+1;select.append(o)}select.value=$("shadowerLevel").value;select.disabled=!input.checked;select.setAttribute("aria-label","詳情勇者掠奪術技能等級");field.append(el("span","技能等級"),select);main.append(check,field);box.append(main,el("p",shadowerText(ctx()),"shadower-note"+(input.checked?" active":"")));let refresh=()=>{updateContext();render();renderDetail(r.key)};input.onchange=()=>{$("shadowerEnabled").checked=input.checked;refresh()};select.onchange=()=>{$("shadowerLevel").value=select.value;refresh()};s.append(box)}
function setDetailContext(s,r){let grid=el("div",undefined,"detail-controls");const make=(label,id,choices)=>{let f=el("label",undefined,"field"),select=el("select");for(let [v,t]of choices){let o=el("option",t);o.value=String(v);select.append(o)}select.value=$(id).value;select.onchange=()=>{$(id).value=select.value;updateContext();render();renderDetail(r.key)};f.append(el("span",label),select);grid.append(f)};
 make("開箱／掉落職系","line",D.lines.map((l,i)=>[i,D.lineNames[l]]));if(isGear(r))make("目標裝備品質","quality",[[-1,"不限品質"],...G.map((x,i)=>[i,x+"階"])]);let f=el("label",undefined,"field"),bonus=el("input");bonus.type="number";bonus.min=0;bonus.max=1000;bonus.step=.1;bonus.value=$("bonus").value;bonus.onchange=()=>{$("bonus").value=bonus.value;updateContext();render();renderDetail(r.key)};f.append(el("span","其他掉寶倍率（×）"),bonus);grid.append(f);s.append(grid);detailShadower(s,r)}
function rateDetails(b,r){let c=ctx(),isScroll=r.cat==="卷軸",type=chestType(r),capable=type===0||type===1;
 let s=section(b,"取得方式與難度掉率",`${isScroll?"菁英怪擊殺":"一般怪物擊殺"}理論值；選擇的職系、裝備品質與額外掉寶倍率會更新整張表。保底、最終 BOSS 強制判定和額外掉裝另計。`);
 if(capable){setDetailContext(s,r);let rows=D.openIds.map(mid=>({mid,p:D.difficulty.map((_,i)=>chance(r,ctx(mid,i))||0)}));s.append(table(["關卡",...D.difficulty.map(d=>d.name)],rows.map(x=>[recordLink(rec("地圖",x.mid)),...x.p.map(pct)]),"drop-matrix"));txt(s,"p","0% 代表本模型在此條件下沒有可抽出的候選；選定紅階等品質可能限制普通掉落。")}
 else txt(s,"p",r.status==="一般掉落"?"未取得此物品的完整掉落規則。":r.status+"；一般打怪的個別機率未確認。");

 if(capable&&isGear(r)&&c.shadower.enabled){let e=section(b,"菁英怪掉落率（含勇者掠奪術）","每隻菁英怪至少掉出一件指定裝備的理論機率；包含普通掉裝判定與技能額外掉裝判定，假設兩次抽取獨立。不含保底或最終 BOSS 強制掉裝。");e.append(table(["關卡",...D.difficulty.map(d=>d.name)],D.openIds.map(mid=>[recordLink(rec("地圖",mid)),...D.difficulty.map((_,i)=>pct(eliteEquipChance(r,ctx(mid,i))))]),"drop-matrix"));}
 let box=section(b,"BOSS 寶箱開出機率","營地背包開箱，和普通打怪分開。每箱至少開出一件指定物品的理論機率；不同關卡、開箱職系及裝備品質會改變結果。");
 if(!capable){txt(box,"p",r.cat==="原始卷軸"&&r.canonical?"此卷軸已合併，請以合併後的通用卷軸機率為準。":"已知營地 BOSS 寶箱只抽裝備、一般卷軸及楓幣；此物品不在已知獎池，其他活動／伺服器寶箱來源未確認。");return}
 let batch=el("label",undefined,"field"),input=el("input");input.type="number";input.min=1;input.max=100000;input.step=1;input.value=10;batch.classList.add("batch-control");batch.append(el("span","連續開箱數量"),input);box.append(batch);
 let target=el("div");box.append(target);function draw(){let n=Math.min(100000,Math.max(1,Math.floor(Number(input.value)||1))),rows=D.openIds.map(mid=>{let cx=ctx(mid),p=chestChance(r,cx)||0;return {mid,p,roll:chestRoll(r,cx)||0}});rows.sort((a,b)=>b.p-a.p);target.replaceChildren(table(["BOSS 寶箱","單箱至少一次","連開 "+nfmt(n)+" 箱","理論平均箱數"],rows.map(x=>{let br=rec("道具",D.chestModel.chestIds[x.mid]);let h=smallLink(br,D.chestModel.chestNames[x.mid]||D.maps[x.mid].name);return[h,pct(x.p),pct(atLeast(x.p,n)),x.p>0?nfmt(Math.ceil(1/x.p)):"—"]}),"drop-matrix"))}input.oninput=draw;draw();
 txt(box,"p","同種營地寶箱不依原關卡難度、其他掉寶倍率或勇者掠奪術調整；表內五階品質使用寶箱專用權重。連續開箱假設各箱獨立，實際結果及伺服器差異仍可能不同。")}
function chestOverview(b,mid){let c=ctx(mid),s=section(b,"這個 BOSS 寶箱能開到什麼？","營地背包寶箱每箱可能抽出 1、3 或 4 項獎勵。下方是獎勵類別的單箱至少一次機率。");
 valuesGrid(s,[["裝備",pct(chestCategoryChance(0))],["卷軸",pct(chestCategoryChance(1))],["楓幣",pct(chestCategoryChance(2))],["每次楓幣獎勵",D.chestModel.mesoPerReward[mid]],["一項獎勵","90%"],["三項／四項","8%／2%"]]);
 let w=D.chestModel.quality[D.bands.findIndex(x=>c.map.config.recommend<x)],sum=w.reduce((a,b)=>a+b,0);let q=section(b,"裝備品質機率","成功抽取具有可成長屬性的裝備後，使用寶箱專用品質表。");q.append(table(G.map(g=>g+"階"),[w.map(v=>pct(v/sum))]));
 let btn=el("div",undefined,"detail-badges");btn.append(button("瀏覽全部可開出的裝備與卷軸",()=>navFromDetail("chestLoot",{map:mid,chest:true,sort:"chest"}),"action"));s.append(btn);txt(s,"p","各類別可同時出現，比例加總可能超過100%。不含未公開的伺服器活動獎池。")}
function renderDetail(key){let r=byKey.get(key);if(!r)return;let b=$("detailBody"),h=$("detailHead"),c=ctx(),d=r.data||{};$("detailBack").hidden=detailStack.length<2;$("detailPath").textContent=r.cat+" / "+r.group;
 let text=el("div",undefined,"dtitle"),title=el("h2",r.name);title.id="detailTitle";text.append(el("div",r.status,"eyebrow"),title,el("div",`${r.cat} · ${r.group}${r.lv!=null?" · Lv."+r.lv:""}`,"tags"));if(r.iconNote)text.append(el("small",r.iconNote,"tiny"));let actions=el("div",undefined,"buttons");actions.append(button(fav.has(r.key)?"♥ 已收藏":"♡ 收藏",()=>favorite(r)));if(isGear(r))actions.append(button(compare.includes(r.key)?"已加入比較":"＋比較裝備",()=>compareToggle(r)));h.replaceChildren(sprite(r,"large"),text,actions);b.replaceChildren();if(r.desc)txt(b,"p",r.desc,"dialog-desc");
 if(isGear(r)){
  let s=section(b,"基礎裝備資料","未強化、未套用角色或品質加成的基礎能力。");valuesGrid(s,[["需求等級",r.lv],["裝備職系",r.family],["部位",r.group],["強化次數",d.tuc],["表列價格",d.price],["售價",d.sell]]);
  if(d.eqSkill){let x=section(b,"裝備特殊技能");txt(x,"h4",d.eqSkill.name);txt(x,"p",d.eqSkill.note)}
  let q=section(b,"五階品質數值","正值品質屬性依品質倍率浮動；鞋子另有移速加成。");let attrs=keyStat(r);if(r.slot==="Shoes"&&!attrs.some(([k])=>k==="incSpeed"))attrs.push(["incSpeed",0]);if(attrs.length)q.append(table(["屬性","基礎",...G.map(x=>x+"階")],attrs.map(([k,v])=>[D.labels[k]||k,v,...G.map((_,i)=>{let t=el("span",formatRange(qualityRange(r,k,i)));t.style.color=GC[i];return t})])));else txt(q,"p","沒有可成長的基礎屬性。");
  rateDetails(b,r);
  let sc=section(b,"可使用的強化卷軸");let sr=rowsOf("卷軸").filter(x=>x.data.target===r.slot).sort((a,b)=>(b.grade??0)-(a.grade??0));if(sr.length)sc.append(table(["卷軸","成功率","加成"],sr.map(x=>[smallLink(x),x.success+"%",x.desc])));else txt(sc,"p","未收錄此部位的普通強化卷軸。");
  let af=section(b,"適用裝備詞綴");let label=D.slots[r.slot]||r.group,ar=rowsOf("詞綴").filter(x=>Array.isArray(x.data["可用部位"])&&x.data["可用部位"].includes(label));if(ar.length)af.append(table(["詞綴","最低品質","相對權重"],ar.map(x=>[recordLink(x),x.data["最低品質"],x.data["池內相對權重"]])));else txt(af,"p","未收錄對應詞綴。");
 }else if(r.cat==="卷軸"||r.cat==="原始卷軸"){
  let s=section(b,"卷軸數值");valuesGrid(s,[["成功率",r.success!=null?r.success+"%":null],["適用部位",D.slots[d.target]||r.group],["品質",Number.isInteger(r.grade)?G[r.grade]+"階":null],["表列價格",d.price],["持有上限",d.slotMax],["主屬性加成",d.main]]);if(d.inc)s.append(table(["屬性","加成"],readableStats(d.inc)));
  if(r.canonical){let x=section(b,"合併後的通用卷軸");x.append(smallLink(rec("卷軸",r.canonical)))}if(r.aliases?.length){let x=section(b,"合併前名稱");for(let id of r.aliases){let a=rec("原始卷軸",id);if(a)x.append(smallLink(a))}}
  rateDetails(b,r);
 }else if(r.cat==="詞綴"){
  let s=section(b,"詞綴生成條件");valuesGrid(s,[["最低品質",d["最低品質"]],["池內相對權重",d["池內相對權重"]],["適用部位",(d["可用部位"]||[]).join("、")],["數值單位",d["數值單位"]],["固定數值",d["固定"]===undefined?null:d["固定"]?"是":"否"]]);if(d["實際數值範圍"])s.append(table(["品質","數值範圍"],Object.entries(d["實際數值範圍"]).map(([k,v])=>[k,Array.isArray(v)?formatRange(v)+(d["數值單位"]||""):val(v)])));let a=rowsOf("詞綴卷軸").find(x=>x.data.affix===r.id);if(a){let p=section(b,"對應賦予卷軸");p.append(smallLink(a))}
 }else if(r.cat==="詞綴卷軸"){
  let s=section(b,"賦予卷軸資訊");valuesGrid(s,[["表列價格",d.price],["售價",d.sell],["品質",G[d.grade]],["最低裝備品質",d.minQuality],["適用部位",(d.applicable||[]).join("、")],["一般商店",d.shop?"可見":"未開放"]]);let a=rec("詞綴",d.affix);if(a){let x=section(b,"賦予的詞綴");x.append(recordLink(a))}rateDetails(b,r);
 }else if(r.cat==="地圖"){
  let m=d,cfg=m.config||{};if(P[r.id])b.append(imageElement(P[r.id],r.name+"地圖預覽","detail-map"));let s=section(b,"關卡與等級");valuesGrid(s,[["關卡等級帶",cfg.band],["普通裝備等級帶",cfg.wildBand||cfg.band],["建議等級",cfg.recommend],["狀態",m.open?"開放":"未列入開放清單"],["地圖名稱",m.sourceMapName]]);
  let btn=el("div",undefined,"detail-badges");if(m.open){btn.append(button("本關打怪掉落",()=>navFromDetail("equip",{map:m.id,available:true,sort:"rate"}),"action"),button("本關 BOSS 寶箱獎池",()=>navFromDetail("chestLoot",{map:m.id,chest:true,sort:"chest"}),"action"))}btn.append(button("本關怪物",()=>navFromDetail("monsters",{location:m.id})),button("本關 BOSS",()=>navFromDetail("bosses",{location:m.id})));s.append(btn);
  if(m.open){let x=section(b,"五種難度掉落判定","這裡是獎勵類別觸發機率，個別裝備與卷軸請前往各自詳情。");detailShadower(x,r);x.append(table(["難度","裝備／一般怪","裝備／菁英怪","卷軸／菁英怪"],D.difficulty.map((v,i)=>{let c=ctx(m.id,i);return[v.name,pct(c.base),pct(eliteEquipTrigger(c)),pct(Math.min(1,D.chestModel.eliteChance*v.drop*c.bonus))]})));let br=rec("道具",D.chestModel.chestIds[m.id]);if(br)x.append(smallLink(br));}
  let ms=section(b,"關卡怪物","下列為關卡引用的怪物、設定等級及素材基準經驗（未計難度、角色加成）。");let a=[];for(const [tier,ids]of Object.entries(cfg.tiers||{}))for(let id of ids){let x=configuredMob(id,r.id);a.push([tier,smallLink(x,x?.name||"未命名怪物"),cfg.mobLv?.[tier]??"—",baseExp(x)])}for(const [id,tier]of Object.entries(cfg.extraMobs||{})){let x=configuredMob(id,r.id);a.push(["額外 "+tier,smallLink(x,x?.name||"未命名怪物"),"—",baseExp(x)])}if(a.length)ms.append(table(["階級","名稱","關卡等級","基準經驗"],a));else txt(ms,"p","未取得一般怪物清單。");
  let bs=section(b,"BOSS 與階段");let br=(bossIndex.get(r.id)||[]);if(br.length)bs.append(table(["階段","BOSS","等級","HP","基準經驗"],br.map(x=>[x.data.final?"最終 BOSS":x.data["序號"]??"特殊階段",smallLink(x),x.lv??"—",val(x.data.hp),baseExp(x)])));else txt(bs,"p","未取得獨立 BOSS 階段。");
 }else if(r.cat==="怪物"||r.cat==="舊版怪物"){
  monsterDifficultyDetails(b,r);let loc=section(b,"出現關卡與掉落查詢");if(r.links?.length)loc.append(table(["關卡","類型","關卡等級","BOSS 基準 HP","掉落裝備"],r.links.map(x=>[recordLink(rec("地圖",x.map)),x.kind,x.level??x.boss?.level??"—",x.boss?.hp??"—",D.openIds.includes(x.map)?button("查掉落",()=>navFromDetail("equip",{map:x.map,available:true,sort:"rate"})):"未開放"])));else txt(loc,"p","沒有查到目前核心關卡引用。");txt(loc,"p","普通裝備由關卡共用抽取池產生，不是怪物固定掉落表。");
  let v=(mobIndex.get(r.id)||[]).filter(x=>x.key!==r.key);if(v.length){let x=section(b,"其他素材版本");for(let z of v)x.append(smallLink(z,z.name+" · "+z.group))}
 }else if(r.cat==="BOSS"){
  let s=monsterDifficultyDetails(b,r);if(r.mapId)s.append(recordLink(rec("地圖",r.mapId),"前往 "+D.maps[r.mapId].name));if(r.mapId&&D.openIds.includes(r.mapId)){let x=section(b,"BOSS 寶箱取得與內容");x.append(smallLink(rec("道具",D.chestModel.chestIds[r.mapId])));x.append(button("查看此寶箱獎池",()=>navFromDetail("chestLoot",{map:r.mapId,chest:true,sort:"chest"}),"action"));txt(x,"p","單人非練習關卡，非部件 BOSS 擊破後可取得對應關卡寶箱；最終 BOSS 另有裝備判定。")}
 }else if(r.cat==="職業"){
  let s=section(b,"職業特性");for(let t of d["特性"]?.text||[])txt(s,"p",t);valuesGrid(s,[["職系",r.group],["武器",d["技能池"]?.weapons],["全域技能調校",d["技能傷害全域調校"]],["BOSS 調校",d["BOSS調校"]],["一般怪物調校",d["一般怪調校"]]]);
  for(let [k,label]of [["active","主動技能"],["passive","被動技能"]]){let x=section(b,label);for(let id of d["技能池"]?.[k]||[]){let a=rec("技能",id);if(a)x.append(smallLink(a))}}if(r.id==="shadower"){let x=section(b,"暗影神偷掉寶加成");x.append(smallLink(rec("技能","4211003")));detailShadower(x,r)}let t=section(b,"職業天賦");t.append(button("查看 "+r.name+" 的天賦",()=>navFromDetail("talents",{group:r.name}),"action"));
 
}else if(r.cat==="技能"){
  if(r.id==="4211003"){let s=section(b,"勇者掠奪術・局內掉寶增益","全隊生效，單人時也適用。隊伍同類增益取較高值，不重複疊加。");s.append(table(["等級","裝備／卷軸掉寶加成","菁英怪額外掉裝判定"],D.shadowerBonus.levels.map((v,i)=>["Lv."+(i+1),"+"+v+"%",pct(D.shadowerBonus.eliteMax*v/100)])));detailShadower(s,r);txt(s,"p","額外掉裝判定不是指定物品的直接掉率。營地 BOSS 寶箱不受此技能影響。")}
  else {let s=section(b,"技能數值","等級變數以「技能等級」表示，局內另有職業與天賦調校。");valuesGrid(s,[["等級上限",d.maxLevel],["已知職業",(r.owners||[]).join("、")]]);let data=Object.entries(d.common||{}).filter(([k])=>D.skillLabels[k]).map(([k,v])=>[D.skillLabels[k],typeof v==="string"?v.replace(/\bu\(/g,"向上取整(").replace(/\bd\(/g,"向下取整(").replace(/\bx\b/g,"技能等級").replaceAll("*"," × "):v]);if(data.length)s.append(table(["效果","數值／計算式"],data));}
  let a=rowsOf("天賦").filter(x=>String(x.data.col)===r.id);if(a.length){let t=section(b,"相關天賦");t.append(table(["職業","天賦","最高等級"],a.map(x=>[x.group,recordLink(x),x.data.maxLv])))}
 }else if(r.cat==="天賦"){
  let s=section(b,"天賦節點");let skill=rec("技能",d.col);valuesGrid(s,[["職業",r.group],["所屬技能",skill?.name],["最大等級",d.maxLv],["分支",d.blockName]]);let tree=section(b,"前置及後續節點");if(d.parent){let a=rec("天賦",d.parent);tree.append(smallLink(a,"前置："+(a?.name||"未收錄")))}else txt(tree,"p","根節點，無前置。");let kids=rowsOf("天賦").filter(x=>x.data.parent===r.id);if(kids.length)tree.append(table(["後續天賦","說明"],kids.map(x=>[recordLink(x),x.data.note])));if(skill){let x=section(b,"所屬技能");x.append(smallLink(skill))}
 }else if(["道具","時裝","寵物","原始裝備"].includes(r.cat)){
  let s=section(b,"道具資訊");valuesGrid(s,[["表列價格",d.price],["售價",d.sell],["堆疊上限",d.slotMax],["持續秒數",d.time!==undefined?d.time/1000:null],["成功率",d.success!=null?d.success+"%":null],["需求等級",d.lv],["強化次數",d.tuc],["部位",D.slots[d.slot]]]);if(d.buff)s.append(table(["效果","數值"],readableStats(d.buff)));if(d.inc)s.append(table(["加成","數值"],readableStats(d.inc)));if(d.field&&D.maps[String(d.field)])s.append(recordLink(rec("地圖",d.field),"取得關卡："+D.maps[String(d.field)].name));
  if(d.bosschest&&D.openIds.includes(String(d.field)))chestOverview(b,String(d.field));else if(r.cat==="道具")rateDetails(b,r);
  if(r.cat==="原始裝備"){let a=keyStat(r);if(a.length)s.append(table(["屬性","數值"],a.map(([k,v])=>[D.labels[k]||k,v])));if(r.overlapFashion)s.append(recordLink(rec("時裝",r.id),"查看對應商城時裝"))}
 }else{
  let s=section(b,"機制與數值");
  if(r.cat==="寶箱"&&r.group==="獎勵寶箱"){s.append(table(["獎勵","理論機率"],Object.entries(d).filter(([k,v])=>isNum(v)).map(([k,v])=>[k,pct(v)])));txt(s,"p","這是另外的獎勵寶箱模型，不等同營地 BOSS 寶箱。")}
  else{let a=Object.entries(d).filter(([k,v])=>(D.ruleLabels[k]||/[\u3400-\u9fff]/.test(k))&&(isNum(v)||typeof v==="boolean"||typeof v==="string"&&!/[{}]/.test(v)||Array.isArray(v)&&v.every(x=>isNum(x)))).map(([k,v])=>[D.ruleLabels[k]||k,["chance","elite","ownLine","原始判定","實際分支機率","回復比例","詞綴觸發率"].includes(k)&&isNum(v)?pct(v):val(v)]);if(a.length)s.append(table(["項目","數值"],a))}
  if(r.cat==="掉落"&&r.id==="meso"){let x=section(b,"BOSS 寶箱楓幣");x.append(table(["寶箱","至少獲得一次楓幣","每次獎勵"],D.openIds.map(mid=>[recordLink(rec("道具",D.chestModel.chestIds[mid])),pct(chestCategoryChance(2)),nfmt(D.chestModel.mesoPerReward[mid])])))}
 }
 txt(b,"p","資料版本：2026-12-05｜客戶端規則推算，未知伺服器資料不填假機率。","sourceblock");
}
$("detailBack").onclick=()=>{if(detailStack.length>1){detailStack.pop();renderDetail(detailStack.at(-1));$("detail").scrollTop=0}};$("detailClose").onclick=closeDetail;$("detail").addEventListener("close",()=>{detailStack=[]});$("detail").addEventListener("cancel",()=>{detailStack=[]});
function showCompare(){closeDetail();let b=$("compareBody"),a=compare.map(k=>byKey.get(k)).filter(Boolean),c=ctx();b.replaceChildren();if(!a.length){let e=el("div",undefined,"empty");e.append(el("h3","尚未加入裝備"),el("p","在裝備圖卡點擊「＋比較」，最多同時比較 4 件。"));b.append(e)}else{let top=section(b,"比較條件",`${c.map.name} · ${D.lineNames[D.lines[c.line]]} · ${c.diff.name} · ${c.tier<0?"基礎屬性":G[c.tier]+"階屬性區間"}。不包含角色與強化。`);let labels=["屬性",...a.map(x=>x.name)],items=[["裝備",...a.map(x=>{let e=el("div");e.append(sprite(x),button("詳情",()=>openDetail(x),"ghost"),button("移除",()=>{compareToggle(x);showCompare()},"ghost"));return e})],["需求等級",...a.map(x=>x.lv)],["部位",...a.map(x=>x.group)],["原始職系",...a.map(x=>x.family)],["強化次數",...a.map(x=>x.data.tuc??"—")]];let keys=[...new Set(a.flatMap(x=>keyStat(x).map(([k])=>k)))];for(let k of keys)items.push([D.labels[k]||k,...a.map(x=>c.tier>=0?formatRange(qualityRange(x,k,c.tier)):nfmt(x.data[k]||0))]);items.push(["本關每擊殺理論掉率",...a.map(x=>pct(chance(x,c)))],["本關 BOSS 寶箱單箱機率",...a.map(x=>pct(chestChance(x,c)))]);if(c.shadower.enabled)items.push(["本關菁英怪掉率（含額外判定）",...a.map(x=>pct(eliteEquipChance(x,c)))]);top.append(table(labels,items,"compare-table"));b.append(button("清空比較",()=>{compare=[];safeWrite("th-codex-v4-compare",compare);updateActions();render();showCompare()},"ghost"))}
 if(!$("comparison").open)$("comparison").showModal();$("comparison").scrollTop=0}
$("compareClose").onclick=()=>$("comparison").close();$("compareTop").onclick=showCompare;$("favTop").onclick=()=>go("favorites");


function exportBaseExpCSV(){
 let head=["分類","名稱","素材版本／BOSS 階段","等級","基準經驗","部件基準經驗（原始索引）","出現關卡"];
 let rows=state.filtered.map(r=>[r.cat,r.name,r.group,r.lv,isNum(r.data.exp)?r.data.exp:"",r.data.exp&&typeof r.data.exp==="object"?JSON.stringify(r.data.exp):"",[...new Set([r.mapId,...(r.links||[]).map(x=>x.map)].filter(Boolean).map(id=>D.maps[id]?.name||id))].join("、")]);
 let esc=v=>'"'+String(v??"").replaceAll('"','""')+'"',csv=[head,...rows].map(row=>row.map(esc).join(",")).join("\r\n"),u=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"})),a=el("a");a.href=u;a.download="tuohuang-"+state.view+"-base-exp-v432.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);toast("已產生 "+nfmt(rows.length)+" 筆 CSV");
}
function exportCSV(){if(["monsters","bosses"].includes(state.view)){exportBaseExpCSV();return}let c=ctx(),head=["分類","名稱","部位／子類","等級","職系","說明","取得狀態","關卡","品質","勇者掠奪術","技能等級","技能掉寶加成(%)","其他掉寶倍率",...D.difficulty.map(d=>d.name+"打怪掉率(%)"),...D.difficulty.map(d=>d.name+"菁英裝備掉率(%)"),"BOSS寶箱單箱機率(%)","強化成功率(%)"],esc=v=>'"'+String(v??"").replaceAll('"','""')+'"',percent=v=>v===null?"":v*100;let data=[head,...state.filtered.map(r=>[r.cat,r.name,r.group,r.lv,r.family,r.desc,r.status,c.map.name,c.tier<0?"不限":G[c.tier],c.shadower.enabled?"啟用":"關閉",c.shadower.enabled?c.shadower.level:"",Math.round(c.shadower.boost*100),c.manualBonus,...D.difficulty.map((_,i)=>percent(chance(r,ctx(c.map.id,i)))),...D.difficulty.map((_,i)=>percent(eliteEquipChance(r,ctx(c.map.id,i)))),percent(chestChance(r,c)),r.success])].map(row=>row.map(esc).join(",")).join("\r\n"),u=URL.createObjectURL(new Blob(["\ufeff"+data],{type:"text/csv;charset=utf-8"})),a=el("a");a.href=u;a.download="tuohuang-"+state.view+"-v431.csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);toast("已產生 "+nfmt(state.filtered.length)+" 筆 CSV")}
$("export").onclick=exportCSV;$("clear").onclick=clearFilters;$("gridView").onclick=()=>{state.mode="grid";safeWrite("th-codex-v4-view","grid");render()};$("tableView").onclick=()=>{state.mode="table";safeWrite("th-codex-v4-view","table");render()};
for(const id of ["group","status","sort","family","location","available","archiveFilter","chestOnly"]){$(id).addEventListener("change",()=>{state.page=0;render()})}
for(const id of ["q","lo","hi"]){$(id).addEventListener("input",()=>{clearTimeout(debounce);debounce=setTimeout(()=>{state.page=0;render()},90)})}
for(const id of ["map","line","diff","quality","bonus","shadowerEnabled","shadowerLevel"]){$(id).addEventListener("input",()=>{state.page=0;updateContext();render()})}
$("globalForm").onsubmit=e=>{e.preventDefault();go("search",{q:$("globalQ").value.trim()})};$("brand").onclick=$("backHome").onclick=()=>go("home");$("startGear").onclick=()=>go("equip");$("startMaps").onclick=()=>go("maps");$("allRules").onclick=()=>go("rules");$("allMaps").onclick=()=>go("maps");
function home(){let m=D.meta;
 if(P["101030000"]){let img=imageElement(P["101030000"],"巨大的樹木原始地圖預覽");$("heroArt").prepend(img)}
 $("metrics").replaceChildren(...[[m.dropEquip,"一般掉落裝備","3,181 件核心裝備"],[m.iconCount,"獨立原始圖示","採集無缺漏"],[m.openMaps,"開放關卡","21 個設定地圖"],[m.recordCount,"資料索引","含原始參考及機制"]].map(([v,k,n])=>{let e=el("div",undefined,"metric");e.append(el("div",k,"mcap"),el("b",nfmt(v)),el("small",n));return e}));
 const quick=[["equip","裝備圖鑑","武器、防具、飾品與掉率",rec("裝備","1002002")],["scroll","強化與詞綴","卷軸成功率、品質及詞綴",rowsOf("卷軸")[0]],["chestLoot","BOSS 寶箱獎池","依關卡、職系與品質查單箱機率",rec("道具","2995001")],["monsters","探索與討伐","怪物、BOSS、地圖與關卡",rowsOf("怪物").find(r=>r.name==="綠水靈")],["jobs","角色成長","12 職業、技能、534 天賦",rec("技能","1001004")],["fashion","外觀收藏","商城時裝、寵物及收藏",rowsOf("寵物")[0]]];
 $("quick").replaceChildren(...quick.map(([id,n,t,r])=>{let b=button("",()=>go(id),"quick"),s=el("div",undefined,"quicktext");s.append(el("h3",n),el("p",t));b.append(sprite(r),s,el("span","›","arrow"));return b}));
 $("rulesHome").replaceChildren(...[["0.58%","裝備基礎判定"],["500","連續未觸發保底設定"],["30 / 50 / 20","武器／防具／飾品權重"],["±5","首次裝備等級搜尋"]].map(([v,k])=>{let e=el("div",undefined,"rule-stat");e.append(el("small",k),el("b",v));return e}));qchips("homeQuality",G.map((x,i)=>[x+"階",D.ranges[i][0]+"–"+D.ranges[i][1]+"×",GC[i]]));$("homeMaps").replaceChildren(...D.openIds.map(mapTile));
 $("sourceHome").replaceChildren(el("p","玩家專用圖鑑：已整合 7,877 張遊戲圖示及九張地圖預覽。裝備與一般卷軸提供普通打怪及 BOSS 寶箱的個別機率。掉落試算可勾選暗影神偷的勇者掠奪術。","muted"),el("p","營地 BOSS 寶箱使用獨立獎池；同種寶箱不套用原關卡難度與掉寶倍率。所有機率為客戶端理論推算，伺服器未公開的獎池保持未確認。","muted"));
}
home();updateActions();updateContext();$("loading").hidden=true;let hash=location.hash.slice(1);if(hash.startsWith("item=")){go("home");try{let r=byKey.get(decodeURIComponent(hash.slice(5)));if(r)openDetail(r)}catch{}}else go(views[hash]?hash:"home",{scroll:false});
window.CODEX_READY=true;
})();
