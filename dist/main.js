'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], reduce=matchMedia('(prefers-reduced-motion: reduce)');
const iconPaths=[
'M8 5h32v38H8zM13 11h9v10h-9zM26 11h9v10h-9zM15 18l4-4m9 4 4-4M15 28a2 2 0 1 0 4 0a2 2 0 1 0-4 0m14 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M22 36h4',
'M7 14h34v20H7zM10 14V6h7v8m3 0V6h8v8m3 0V6h7v8M10 34v8h7v-8m3 0v8h8v-8m3 0v8h7v-8M11 19h26v10H11zM16 23h9',
'M11 5h26v38H11zM18 11h12a5 5 0 0 1 0 10H18a5 5 0 0 1 0-10zM19 14v4m9-4v4M20 36h8',
'M8 12h32v25H8zM11 12V6h5v6m5 0V6h6v6m5 0V6h5v6M11 37v6h5v-6m5 0v6h6v-6m5 0v6h5v-6M12 18h10v7H12zM27 22a4 4 0 1 0 8 0a4 4 0 1 0-8 0M13 31h12m4 0h5',
'M7 10l23-6 11 5v30l-23 5-11-5zM7 10l11 5 23-6M18 15v29M10 17l4 2m-4 2 4 2m-4 2 4 2M35 24v6M22 19v2m0 14v2'
];
const drawIcon=i=>'<svg aria-hidden="true" viewBox="0 0 48 48"><path d="'+iconPaths[i]+'"/></svg>';
const families=['Pump panels','Contactors','DOL starters','Overload relay','Panel boxes & spares'];
const kw={'0.5':'0.37','0.75':'0.55','1':'0.75','1.5':'1.1'};
const rated=amps=>({
 tab:amps+' A',title:amps+' A air break contactor',
 desc:'An electrically operated switch that carries motor current inside a pump panel or starter. We make the contactor and its replacement parts in Rajkot.',
 spec:[['Rated current',amps+' A'],['Rated voltage','500 V AC'],['Coil voltage','180–220 V']]
});
const items=[
 [
  {tab:'Single-phase',title:'Single-phase submersible pump panel',image:'front',sizes:['0.5','0.75','1','1.5'],init:1,
   desc:'The panel houses the starting and running capacitors. Separate meters show current and voltage.',features:'Start button and on/off controls'},
  {tab:'Two-phase',title:'Two-phase submersible pump panel',image:'two-phase',sizes:['0.5','1','1.5'],init:1,
   desc:'The front panel has a circuit breaker, three indicator lamps and separate meters for current and voltage.',features:'MCB and three indicator lamps'},
  {tab:'Three-phase',title:'Three-phase submersible pump panel',image:'three-phase',
   desc:'Made to order for three-phase borewell pumps. The front panel has current and voltage meters, start and stop buttons and a single indicator.',
   spec:[['Supply','Three-phase'],['Motor rating','Made to order'],['For a quote','Motor HP or kW and voltage']]}
 ],
 [
  rated(25),rated(40),
  {tab:'Standard',title:'Standard power contactor',desc:'An open-frame switch for pump control panels. The contact block and coil are available as replacement parts.',spec:[['Application','Pump control panels'],['For a quote','Amps, poles and coil voltage']]},
  {tab:'High-grade',title:'High-grade power contactor',desc:'For single-phase pump panels. Our team can match the contact and coil ratings to your existing unit.',spec:[['Application','Single-phase panels'],['For a quote','Amps, poles and coil voltage']]}
 ],
 [{tab:'Direct-on-line',title:'DOL motor starter',image:'starter',desc:'An enclosed direct-on-line starter for three-phase motors. Separate stop and start buttons operate surface pumps, cutters, mixers and mills.',spec:[['Supply','Three-phase'],['Starting method','Direct-on-line'],['For a quote','Motor HP or kW and voltage']]}],
 [{tab:'Thermal overload relay',title:'Thermal overload relay',image:'relay',desc:'The relay trips when a motor draws too much current for too long. We make these relays for pump panels and motor starters.',spec:[['Application','Pumps and motors'],['For a quote','Motor current and trip range']]}],
 [
  {tab:'Panel boxes',title:'Mini control panel box',image:'box',desc:'An empty sheet-metal box for panel builders who fit their own components. We laser-cut the enclosure and base plate in the same factory that makes our pump panels.',spec:[['Supplied as','Empty enclosure'],['Sizes and finish','On request'],['For a quote','Height × width × depth in mm']]},
  {tab:'Spare parts',title:'Contactor spare parts',image:'spares',desc:'Order a replacement base, no-volt coil or contact kit. A photograph of the existing contactor helps us identify the right part.',spec:[['Available parts','Bases, coils and contacts'],['For a quote','Part type and quantity']]}
 ]
];
let group=0,index=0,rating=1;
const productSelect=$('#product'),photo=$('#photo'),spec=$('#spec'),variant=$('#variants'),options=$('#options'),custom=$('#customHP');
const titleOf=(it,r)=>it.title+(it.sizes?' – '+it.sizes[r]+' HP':'');
const descriptionOf=(it,r)=>it.sizes?'For a '+it.sizes[r]+' HP borewell pump on a '+it.tab.toLowerCase()+' supply. '+it.desc:it.desc;
for(const family of items)for(const it of family)(it.sizes||[null]).forEach((s,k)=>productSelect.add(new Option(s?s+' HP · '+it.tab:it.title,titleOf(it,k))));
$('#families').innerHTML=families.map((s,i)=>'<button type="button" data-group="'+i+'">'+drawIcon(i)+s+'</button>').join('');
function buttons(names){
 return names.map((name,i)=>'<button type="button" data-choice="'+i+'" aria-pressed="false">'+name+'</button>').join('');
}
function setDetails(){
 const item=items[group][index],size=item.sizes?.[rating];
 const data=item.spec||[['Motor rating',size+' HP / '+kw[size]+' kW'],['Supply',item.tab],['Panel features',item.features]];
 spec.innerHTML='<h3>'+item.title+'</h3><p>'+descriptionOf(item,rating)+'</p><dl>'+data.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl>';
 Array.from(options.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===(group===1?index:rating)));
 if(!reduce.matches)spec.animate([{opacity:.45,transform:window.ajDir?'translateX('+window.ajDir*22+'px)':'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.22,1,.36,1)'});
}
function choose(g,i=0){
 group=g;index=i;
 const item=items[g][i],pic=g===1?'contactor':item.image;
 rating=item.init||0;
 $('#rangeHint').textContent=[
  'Choose your supply type and motor rating.',
  'For replacements, send a nameplate photo or share the coil voltage and pole count.',
  'Share your motor rating and supply voltage for a starter quote.',
  'Include the full-load current from the motor nameplate in your enquiry.',
  i?'Tell us which part you need and how many.':'Send the height, width and depth you need in millimetres.'
 ][g];
 $$('[data-group]').forEach((b,k)=>b.setAttribute('aria-pressed',k===g));
 variant.hidden=g!==0&&g!==4;
 if(variant.dataset.group!==String(g)){
  variant.dataset.group=g;
  variant.innerHTML=variant.hidden?'':buttons(items[g].map(it=>it.tab));
 }
 Array.from(variant.children).forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 const types=g===1?items[g].map(it=>it.tab):item.sizes?.map(n=>n+' HP');
 options.hidden=!types;
 options.innerHTML=types?buttons(types):'';
 options.setAttribute('aria-label',g===1?'Contactor type':'Motor rating');
 custom.hidden=pic!=='three-phase';
 $('#detailInside').hidden=pic!=='front';
 const caption=g===1?'Power contactor · 25 A shown':g===0?item.tab+' pump panel':item.title;
 const url='photos/'+(pic==='front'?'front':'product-'+pic)+'.webp';
 const alt=pic==='box'?'Empty mini control panel box with its door open':caption;
 photo.dataset.pic=pic;
 photo.innerHTML='<button class="inspect" aria-label="Enlarge '+caption+'"><img src="'+url+'" alt="'+alt+'"><span><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.8"/><path d="M15 15l6 6M7 10h6m-3-3v6"/></svg></span></button><figcaption>'+caption+'</figcaption>';
 photo.querySelector('button').onclick=()=>{
  const it=items[group][index];
  openProduct(url,titleOf(it,rating),caption,{desc:descriptionOf(it,rating)});
 };
 if(!reduce.matches)photo.firstElementChild.animate([{opacity:.25,transform:window.ajDir?'translateX('+window.ajDir*30+'px)':'translateY(6px)'},{opacity:1,transform:'none'}],{duration:300,easing:'cubic-bezier(.22,1,.36,1)'});
 setDetails();
}
choose(0);
$('#families').onclick=e=>{const b=e.target.closest('[data-group]');if(!b)return;choose(+b.dataset.group);(innerWidth<741?$('.rangeBody'):$('#products')).scrollIntoView()};
variant.onclick=e=>{const b=e.target.closest('button');if(b&&+b.dataset.choice!==index)choose(group,+b.dataset.choice)};
options.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.getAttribute('aria-pressed')==='true')return;
 if(group===1)index=+b.dataset.choice;else rating=+b.dataset.choice;
 setDetails()
};
function toggleMenu(flag){$('#nav').classList.toggle('open',flag);$('#menu').setAttribute('aria-expanded',flag);$('#menu use').setAttribute('href',flag?'#close':'#menuIcon')}
$('#menu').onclick=()=>toggleMenu(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))toggleMenu(false);if(!e.target.closest('.pins,#tip'))closeTip()});
$$('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}});
const look=$('#look'),large=$('#large'),choices=$('#choices');
const insideViews=[
 ['Interior','inside.webp','Single-phase controller','Three capacitors sit under a retaining strap. The contactor sits above the lower terminal block on the right.',1,50,50],
 ['Contactor','inside.webp','Air break contactor','The coloured leads enter the black terminal block above the coil and metal frame.',1.46,65,39],
 ['Capacitors','inside.webp','Start and run capacitors','One blue starting capacitor and two white running capacitors share a metal strap.',1.72,29.2,70.7],
 ['Door wiring','lid.webp','Behind the meters','The two meter backs and push buttons connect to a cable bundle that crosses the hinge.',1,50,50],
 ['Front','front.webp','Front controls','The round meters show current and voltage. The on and off buttons sit at the top right, with the start button and indicator below.',1,50,50]
];
function changeView(i){
 const [tab,img,title,copy,magnify,x,y]=insideViews[i];
 large.src='photos/'+img;large.alt=title;
 large.style.transform='scale('+magnify+') translate('+(50-x)+'%, '+(50-y)+'%)';
 $('#part').textContent=title;$('#explain').textContent=copy;
 $$('[data-view]').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
}
function openPanel(){
 stop();look.classList.remove('single');$('#lookTitle').textContent='Inside the panel';
 choices.innerHTML=insideViews.map(([name],i)=>'<button data-view="'+i+'">'+name+'</button>').join('');
 changeView(0);look.showModal();look.scrollTop=0;
}
choices.onclick=e=>{const b=e.target.closest('[data-view]');if(b)changeView(+b.dataset.view)};
$$('[data-inside]').forEach(button=>button.onclick=openPanel);
function openProduct(url,label,caption,item){
 look.classList.add('single');choices.replaceChildren();$('#lookTitle').textContent=label;
 large.src=url;large.style.transform='none';large.alt=photo.querySelector('img').alt; look.dataset.pic=photo.dataset.pic;
 $('#part').textContent=caption;$('#explain').textContent=item.desc;
 look.showModal();look.scrollTop=0;
}
function quote(){
 const hp=$('#motorHP');
 if(!custom.hidden&&!hp.reportValidity())return;
 const item=items[group][index];
 const prev=productSelect.querySelector('[data-custom]');
 if(prev)prev.remove();
 const name=titleOf(item,rating)+(!custom.hidden&&hp.value?' – '+hp.value+' HP':'');
 if(!custom.hidden&&hp.value){
  const opt=new Option(hp.value+' HP · Three-phase',name);
  opt.dataset.custom='true';productSelect.add(opt);
 }
 productSelect.value=name;$('#copyState').hidden=true;form.elements.via.value='direct';viaMode();$('#quote').showModal()
}
$$('[data-quote],#productQuote').forEach(b=>b.onclick=quote);
const form=$('#enquiry');
function viaMode(){
 const v=form.elements.via.value,direct=v==='direct';
 form.querySelector('button[type=submit]').textContent=direct?'Send enquiry':v==='email'?'Continue to email':'Continue to WhatsApp';
 $('#contactField').hidden=!direct;form.elements.contact.required=direct;
 $('#viaNote').textContent=direct?'Your enquiry comes straight to our inbox.':'Review the message in your app before sending.';
}
form.elements.via.onchange=viaMode;viaMode();
function enquiry(){
 const {product,qty,city,sender,company,notes}=Object.fromEntries(new FormData(form));
 return ['Hello Ajanta Metal Industries,','Please quote for '+product+'.','Quantity: '+qty,'Delivery: '+city.trim(),notes.trim(),[sender.trim(),company.trim()].filter(Boolean).join(', ')].filter(Boolean).join('\n');
}
form.oninput=()=>$('#copyState').hidden=true;
$('#copy').onclick=async()=>{
 if(!form.reportValidity())return;
 const out=$('#copyState');out.hidden=false;
 try{await navigator.clipboard.writeText(enquiry());out.textContent='Enquiry copied.'}
 catch{out.textContent=enquiry();const r=document.createRange();r.selectNodeContents(out);getSelection().removeAllRanges();getSelection().addRange(r)}
};
form.onsubmit=async e=>{
 e.preventDefault();
 const {via,product}=Object.fromEntries(new FormData(form));
 if(via==='direct'){
  const d=Object.fromEntries(new FormData(form)),btn=form.querySelector('button[type=submit]'),out=$('#copyState');
  btn.disabled=true;btn.textContent='Sending…';out.hidden=false;out.textContent='';
  try{
   const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000);
   const r=await fetch('https://api.web3forms.com/submit',{signal:ctl.signal,method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({access_key:'9fa0f9df-f374-48d7-882b-7f4cb17a9433',subject:'Website enquiry – '+d.product,from_name:'Ajanta website',Product:d.product,Quantity:d.qty,'Delivery city':d.city.trim(),Name:d.sender.trim(),Company:d.company.trim(),'Phone or email':d.contact.trim(),Requirements:d.notes.trim(),replyto:/@/.test(d.contact)?d.contact.trim():undefined})});
   clearTimeout(t);const res=await r.json().catch(()=>({}));
   if(!r.ok||res.success!==true)throw new Error(res.message||'failed');
   out.textContent='Thank you. Your enquiry has reached us and we will reply soon.';form.reset();viaMode();
  }catch{out.textContent='Sorry, the enquiry could not be sent. Please WhatsApp +91 94262 35363 or email ajantametalind@gmail.com.'}
  out.scrollIntoView({block:'nearest',behavior:'smooth'});
  btn.disabled=false;btn.textContent=/Thank/.test(out.textContent)?'Enquiry sent ✓':'Send enquiry';setTimeout(()=>{btn.textContent='Send enquiry'},6000);return;
 }
 const message=encodeURIComponent(enquiry());
 if(via==='email')location.href='mailto:ajantametalind@gmail.com?subject='+encodeURIComponent('Quotation request – '+product)+'&body='+message;
 else window.open('https://wa.me/'+via+'?text='+message,'_blank','noopener,noreferrer');
};
const scene=$('#scene'),machine=$('#machine'),range=$('#range'),pins=$('#pins'),tip=$('#tip'),play=$('#animate');
const scale=$('.scale');
let ticks='';for(let i=0;i<=136;i++){
 const a=(-131+262*i/136)*Math.PI/180, l=i%8===0?19:i%4===0?12:7;
 const point=r=>[400+r*Math.sin(a),356-r*Math.cos(a)];
 const p=point(322),q=point(322-l);
 ticks+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="'+(i>=100&&i<=112?'#e53220':'#8c989e')+'" stroke-width="'+(i%8?1.15:2)+'" opacity="'+(i>=100&&i<=112?.83:.55)+'"/>';
}
scale.innerHTML=ticks;
const info=[
 [32,39,'Meter connections','The ammeter and voltmeter are mounted on the door. Their leads run to the cabinet through the flexible cable bundle.'],
 [45,56,'Door wiring','The wires cross the hinge together so the door can swing open.'],
 [68,61,'Capacitor bank','A steel strap holds the blue start capacitor and both white run capacitors in place.'],
 [89,44,'Air break contactor','The black terminal block sits above the contactor coil on the right side of the enclosure.']
];
pins.innerHTML=info.map(([x,y,s],i)=>'<button aria-label="'+s+'" aria-controls="tip" aria-expanded="false" style="left:'+x+'%;top:'+y+'%"><b><svg viewBox="0 0 24 24"><path d="M5 12h14M12 5v14"/></svg></b></button>').join('');
let selected=-1;
const pinView=document.createElement('button');pinView.id='pinView';pinView.className='textLink';tip.append(pinView);pinView.textContent='View inside';
pinView.onclick=()=>{const i=selected;openPanel();changeView([3,3,2,1][i])};

function closeTip(){selected=-1;tip.hidden=true;$$('.pins button').forEach(btn=>btn.setAttribute('aria-expanded','false'))}
$$('.pins button').forEach((btn,i)=>btn.onclick=()=>{
 const same=selected===i;closeTip();if(same)return;
 selected=i;btn.setAttribute('aria-expanded','true');tip.style.left=i<2?'auto':'3%';tip.style.right=i<2?'3%':'auto';
 tip.querySelector('strong').textContent=info[i][2];tip.querySelector('p').textContent=info[i][3];tip.hidden=false;pinView.textContent='See close-up';
});
tip.querySelector('.close').onclick=()=>{const last=selected;closeTip();$$('.pins button')[last]?.focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeTip();toggleMenu(false)}});
let current=0,raf=0,drag;
function stop(){cancelAnimationFrame(raf);raf=0}
function show(v){
 current=Math.max(0,Math.min(48,v));
 const t=current/48, a=Math.PI*t, travel=(1-Math.cos(a))/2;
 const width=72-26*travel, left=(100-width)/2+width*travel/2;
 machine.style.width=width+'%';
 machine.style.left=left+'%';
 machine.style.setProperty('--swing',(-180*t)+'deg');
 machine.style.setProperty('--shade',String(.29*Math.sin(a)));
 machine.querySelector('.case').setAttribute('aria-hidden',t===0);
 machine.querySelector('.outer').setAttribute('aria-hidden',t>=.5);
 machine.querySelector('.inner').setAttribute('aria-hidden',t<.5);
 range.value=Math.round(current);range.style.setProperty('--at',t*100+'%');
 range.setAttribute('aria-valuetext',t===0?'Closed':t===1?'Open':Math.round(t*100)+'% open');
 pins.hidden=t!==1;if(t!==1&&selected!==-1)closeTip();
 for(const b of $$('[data-frame]')){
  const active=Number(b.dataset.frame)===current;
  b.classList.toggle('active',active);b.setAttribute('aria-pressed',active)
 }
 play.title=t<.5?'Open panel':'Close panel';play.setAttribute('aria-label',play.title)
}
function move(target){
 stop();const start=current,duration=1050*Math.sqrt(Math.abs(start-target)/48);
 if(!duration||reduce.matches)return show(target);
 const now=performance.now();
 function tick(time){
  const t=Math.min(1,Math.max(0,(time-now)/duration));
  show(t===1?target:start+(target-start)*t*t*(3-2*t));
  if(t<1)raf=requestAnimationFrame(tick);else raf=0
 }
 raf=requestAnimationFrame(tick)
}
play.onclick=()=>move(current<24?48:0);
range.oninput=()=>{stop();show(+range.value)};
$$('[data-frame]').forEach(b=>b.onclick=()=>move(+b.dataset.frame));
scene.onpointerdown=e=>{
 if(e.target.closest('button,aside')||!e.isPrimary||e.button!==0)return;
 stop();drag={x:e.clientX,start:current};scene.setPointerCapture(e.pointerId)
};
scene.onpointermove=e=>{
 if(!drag||!e.isPrimary)return;
 const dx=drag.x-e.clientX;
 if(Math.abs(dx)>4){drag.moved=true;show(drag.start+dx/scene.clientWidth*94)}
};
scene.onpointerup=e=>{
 if(!drag||!e.isPrimary)return;
 if(!drag.moved)move(current<24?48:0);
 else move(current>=24?48:0);
 drag=null
};
scene.onpointercancel=()=>{drag=null};
show(0);
if(!reduce.matches&&'IntersectionObserver' in window){
 const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');obs.unobserve(e.target)}})},{rootMargin:'90px'});
 $$('.reveal').forEach(el=>{el.classList.add('ready');obs.observe(el)})
}
