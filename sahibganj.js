/* Sahibganj water-quality dashboard add-on.
   Data: uploaded CPCB Jharkhand BOD, DO and pH workbooks (Jan-Dec 2025).
   Model settings: RandomForestRegressor, 250 estimators, max_depth=3,
   min_samples_leaf=2, random_state=42. Chronological 75/25 holdout.
   The chart values and forecasts are indicative academic outputs, not official predictions. */
(() => {
"use strict";
const DATA={"10144":{"name":"Upstream near LCT Ghat","BOD":{"v":[1.3,1.4,1.3,1.25,1.3,1.35,1.3,1.15,1.2,1.2,1.35,1.2],"f":[1.296,1.339,1.313,1.302,1.323,1.329],"mean":1.275,"last":1.2,"mae":0.083,"rmse":0.107},"DO":{"v":[7.25,7.2,7.65,8.25,8,7.95,7.9,7.1,7.35,7.45,6.15,5.65],"f":[7.451,7.377,7.379,7.403,7.437,7.424],"mean":7.325,"last":6,"mae":1.061,"rmse":1.406},"pH":{"v":[7.55,7.45,7.45,7.6,7.5,7.55,7.5,7.2,6.8,7.1,7.3,7.5],"f":[7.46,7.473,7.473,7.527,7.51,7.514],"mean":7.375,"last":7.5,"mae":0.157,"rmse":0.198}},"10145":{"name":"Downstream near Janta Ghat","BOD":{"v":[1.25,1.3,1.3,1.2,1.3,1.25,1.2,1.2,1.3,1.2,1.3,1.15],"f":[1.301,1.284,1.27,1.241,1.288,1.252],"mean":1.246,"last":1.1,"mae":0.08,"rmse":0.094},"DO":{"v":[7.3,7.3,7.8,8.05,7.95,7.95,7.7,7.05,7.15,7.1,6.6,6.25],"f":[7.498,7.524,7.587,7.783,7.836,7.819],"mean":7.35,"last":6.2,"mae":0.714,"rmse":0.899},"pH":{"v":[7.5,7.5,7.5,7.45,7.45,7.55,7.55,7.1,6.7,7.1,7.45,7.4],"f":[7.473,7.479,7.479,7.464,7.469,7.519],"mean":7.354,"last":7.4,"mae":0.176,"rmse":0.242}},"1059":{"name":"Rajmahal","BOD":{"v":[1.15,1.15,1.15,1.1,1.15,1.25,1.25,1.25,1.1,1.2,1.2,1.2],"f":[1.136,1.135,1.148,1.135,1.175,1.222],"mean":1.179,"last":1.2,"mae":0.061,"rmse":0.071},"DO":{"v":[7.45,7.25,7.75,8.2,8,8,7.8,7.05,7.15,7.2,6.65,6.4],"f":[7.505,7.415,7.531,7.485,7.51,7.501],"mean":7.408,"last":6.5,"mae":0.64,"rmse":0.813},"pH":{"v":[7.45,7.3,7.45,7.5,7.4,7.5,7.4,7.1,6.7,7.1,7.4,7.45],"f":[7.369,7.375,7.416,7.433,7.418,7.438],"mean":7.312,"last":7.5,"mae":0.193,"rmse":0.249}},"10146":{"name":"Sangi Dalan","BOD":{"v":[1.2,1.15,1.2,1.1,1.15,1.25,1.2,1.1,1.15,1.2,1.2,1.15],"f":[1.156,1.155,1.17,1.139,1.173,1.208],"mean":1.171,"last":1.1,"mae":0.047,"rmse":0.047},"DO":{"v":[7.2,7.15,7.55,8.05,8,8,7.8,7.05,7,7.1,6.5,6.2],"f":[7.323,7.287,7.351,7.299,7.321,7.319],"mean":7.3,"last":6,"mae":0.641,"rmse":0.885},"pH":{"v":[7.6,7.4,7.58,7.6,7.5,7.6,7.5,7.15,6.7,7.1,7.4,7.45],"f":[7.51,7.502,7.53,7.547,7.536,7.544],"mean":7.382,"last":7.6,"mae":0.246,"rmse":0.271}}}};
const MONTHS=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const META={BOD:{label:"Biochemical Oxygen Demand",unit:"mg/L",limit:"≤ 3 mg/L",ok:v=>v<=3,color:"#0891b2"},DO:{label:"Dissolved Oxygen",unit:"mg/L",limit:"≥ 5 mg/L",ok:v=>v>=5,color:"#2563eb"},pH:{label:"pH",unit:"pH units",limit:"6.5–8.5",ok:v=>v>=6.5&&v<=8.5,color:"#7c3aed"}};
const COORDS={"10144":"25.292498°N, 87.631830°E","10145":"25.210819°N, 87.769721°E","1059":"25.056707°N, 87.831867°E","10146":"25.056340°N, 87.835150°E"};
let stationId="10144",param="BOD";
const fmt=v=>Number(v).toFixed(2),pct=v=>(v>0?"+":"")+v.toFixed(1)+"%";
function chart(d,p){
 const m=META[p],all=d.v.concat(d.f);let lo=Math.min(...all),hi=Math.max(...all),pad=(hi-lo)*.18||.2;lo-=pad;hi+=pad;
 const W=760,H=260,L=45,R=14,T=15,B=35,x=i=>L+(W-L-R)*i/17,y=v=>T+(H-T-B)*(1-(v-lo)/(hi-lo));
 let s='<svg viewBox="0 0 760 260" class="w-full h-auto" role="img" aria-label="'+p+' monthly history and forecast">';
 for(let g=0;g<=4;g++){let v=lo+(hi-lo)*g/4,yy=y(v);s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+yy+'" y2="'+yy+'" stroke="#e2e8f0"/><text x="39" y="'+(yy+4)+'" text-anchor="end" font-size="11" fill="#64748b">'+v.toFixed(1)+'</text>';}
 s+='<rect x="'+x(11)+'" y="'+T+'" width="'+(W-R-x(11))+'" height="'+(H-T-B)+'" fill="#f1f5f9"/><text x="'+(x(11)+5)+'" y="27" font-size="10" fill="#64748b">RF forecast →</text>';
 for(let i=0;i<12;i+=2)s+='<text x="'+x(i)+'" y="250" text-anchor="middle" font-size="10" fill="#64748b">'+MONTHS[i]+'</text>';
 for(let i=0;i<6;i++)s+='<text x="'+x(12+i)+'" y="250" text-anchor="middle" font-size="10" fill="#64748b">'+MONTHS[i]+'</text>';
 s+='<polyline fill="none" stroke="'+m.color+'" stroke-width="2.5" points="'+d.v.map((v,i)=>x(i)+','+y(v)).join(" ")+'"/>';
 s+='<polyline fill="none" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="6 4" points="'+x(11)+','+y(d.v[11])+' '+d.f.map((v,i)=>x(12+i)+','+y(v)).join(" ")+'"/>';
 d.v.forEach((v,i)=>s+='<circle cx="'+x(i)+'" cy="'+y(v)+'" r="2.5" fill="'+m.color+'"><title>'+MONTHS[i]+' 2025: '+v+'</title></circle>');
 d.f.forEach((v,i)=>s+='<circle cx="'+x(12+i)+'" cy="'+y(v)+'" r="3.5" fill="#f59e0b"><title>'+MONTHS[i]+' 2026 forecast: '+v+'</title></circle>');
 return s+'</svg>';
}
function render(){
 const st=DATA[stationId],d=st[param],m=META[param],dev=(d.last-d.mean)/d.mean*100;
 const card=(title,value,note,color="text-slate-900")=>'<div class="bg-white border border-slate-200 rounded-xl p-4"><p class="text-xs uppercase tracking-wide text-slate-500">'+title+'</p><p class="text-2xl font-bold mt-2 '+color+'">'+value+'</p><p class="text-xs text-slate-500 mt-1">'+note+'</p></div>';
 let h='<div class="flex flex-wrap gap-3 mb-5"><label for="sg-station" class="text-sm font-semibold self-center">Select Sahibganj station</label><select id="sg-station" class="border border-slate-300 rounded-lg px-3 py-2 bg-white text-sm">'+Object.entries(DATA).map(([id,s])=>'<option value="'+id+'" '+(id===stationId?'selected':'')+'>'+s.name+'</option>').join("")+'</select><span class="text-xs text-slate-500 self-center">'+COORDS[stationId]+'</span></div>';
 h+='<div class="flex flex-wrap gap-2 mb-5">'+Object.keys(META).map(p=>'<button type="button" data-sg-param="'+p+'" class="px-4 py-2 rounded-full text-sm font-semibold border '+(p===param?'bg-slate-900 text-white':'bg-white text-slate-700')+'">'+p+'</button>').join("")+'</div>';
 h+='<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+card("December 2025",fmt(d.last)+" "+m.unit,"latest monthly mean")+card("2025 baseline",fmt(d.mean)+" "+m.unit,"annual average")+card("Deviation from baseline",pct(dev),"December vs annual mean",Math.abs(dev)>10?"text-amber-600":"text-slate-900")+card("Reference screening",m.ok(d.last)?"Within reference":"Outside reference",m.limit,m.ok(d.last)?"text-emerald-600":"text-red-600")+'</div>';
 h+='<div class="bg-white border border-slate-200 rounded-xl p-5 mb-5"><h4 class="font-bold mb-1">'+m.label+' — observed history and archived Random Forest projection</h4><p class="text-xs text-slate-500 mb-3">Solid: 2025 monthly means · Dashed: archived Jan–Jun 2026 projection (not a current forecast)</p>'+chart(d,param)+'</div>';
 h+='<div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5"><div class="bg-white border border-slate-200 rounded-xl p-5 overflow-x-auto"><h4 class="font-bold mb-3">Archived projection and deviation table</h4><table class="w-full text-sm"><thead><tr class="text-left text-slate-500 border-b"><th class="py-2">Month</th><th>Prediction</th><th>Deviation</th><th>Reference</th></tr></thead><tbody>'+d.f.map((v,i)=>'<tr class="border-b border-slate-100"><td class="py-2">'+MONTHS[i]+' 2026</td><td>'+fmt(v)+'</td><td>'+pct((v-d.mean)/d.mean*100)+'</td><td class="'+(m.ok(v)?"text-emerald-600":"text-red-600")+'">'+(m.ok(v)?"Within":"Outside")+'</td></tr>').join("")+'</tbody></table></div>';
 h+='<div class="bg-white border border-slate-200 rounded-xl p-5"><h4 class="font-bold mb-3">Model and data preparation</h4><ul class="text-sm text-slate-600 space-y-2"><li><b>Source:</b> CPCB Jharkhand manual monitoring sheets, Jan–Dec 2025.</li><li><b>Cleaning:</b> numeric parsing, missing-value interpolation when needed, average of first and second monthly rounds.</li><li><b>Algorithm:</b> RandomForestRegressor, 250 estimators, maximum depth 3, minimum leaf size 2.</li><li><b>Features:</b> month seasonality, round number, previous two readings and rolling mean of recent readings.</li><li><b>Chronological holdout:</b> 75% training / 25% testing.</li><li><b>Validation:</b> MAE '+d.mae+'; RMSE '+d.rmse+' '+m.unit+'.</li></ul><p class="text-xs text-amber-800 bg-amber-50 rounded-lg p-3 mt-4">Only one year of source data is available. The Jan–Jun 2026 values are now historical projections, not future predictions, live measurements or operational forecasts. Treat them only as an academic demonstration.</p></div></div>';
 h+='<p class="text-xs text-slate-500">Screening references shown for demonstration: BOD ≤ 3 mg/L, DO ≥ 5 mg/L, pH 6.5–8.5. These are not a formal regulatory compliance determination.</p>';
 document.getElementById("sg-content").innerHTML=h;
 document.getElementById("sg-station").addEventListener("change",e=>{stationId=e.target.value;render();});
 document.querySelectorAll("[data-sg-param]").forEach(b=>b.addEventListener("click",()=>{param=b.dataset.sgParam;render();}));
}
window.toggleJharkhand=function(){
 const panel=document.getElementById("jh-panel"),button=document.getElementById("jh-btn");
 const open=panel.classList.toggle("hidden")===false;
 button.textContent=open?"Hide Sahibganj ▲":"View Sahibganj →";
 if(open)render();
};
})();