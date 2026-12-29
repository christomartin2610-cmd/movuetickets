const MOVIES=[
 {id:'doom',title:'Avengers: Doomsday',genres:['Action','Superhero'],langs:['English','Hindi','Tamil','Telugu'],formats:['2D','3D','4DX'],cert:'U/A 13+',mins:150,alias:'doomsday',about:'Marvel heroes from several teams face Doctor Doom.'},
 {id:'arattu',title:'Arattu',genres:['Action','Comedy','Drama'],langs:['Malayalam'],formats:['2D'],cert:'U',mins:166,alias:'aaraattu aarattu mohanlal',about:'Mohanlal plays Neyyattinkara Gopan, who arrives in a Palakkad village in this 2022 entertainer.'},
 {id:'athi',title:'Athimanoharam',genres:['Drama','Comedy','Family'],langs:['Malayalam'],formats:['2D'],cert:'U/A',mins:179,alias:'mohanlal meera jasmine',about:'Mohanlal plays a police officer, with Meera Jasmine, in a film directed by Tharun Moorthy.'}
];
const POSTERS={
  arattu: 'images/arattu.jpg',
  doom: 'images/doomsday.jpg',
  athi: 'images/athimanoharam.jpg'
};
const REVIEWS={
  arattu: 'images/arattu-review.jpg'
};
const THEATRES=[
 {name:'Galaxy Cinemas, City Centre',times:['10:00','13:30','17:15','21:30']},
 {name:'Lakeview Multiplex',times:['11:15','14:45','18:30','22:00']},
 {name:'Royal Screens, Old Town',times:['09:30','12:45','16:00','19:45']}
];
const TIERS=[{name:'Recliner',price:350,rows:'A'},{name:'Prime',price:220,rows:'BCDE'},{name:'Classic',price:160,rows:'FGH'}];
const EXTRA={'2D':0,'3D':80,'4DX':200}, FEE=30, GST=.18, MAX=10, KEY='showtime-v1';
const PAYMENTS=['UPI','Credit or debit card','Net banking','Pay at counter'];

const $=s=>document.querySelector(s);
const money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2});
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dates=()=>Array.from({length:5},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d});
const niceDate=s=>new Date(s+'T00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
const nice=t=>{const[h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' AM':' PM')};
const isPast=(d,t)=>new Date(d+'T'+t)<=new Date();
const movie=()=>MOVIES.find(m=>m.id===S.movie);

let saved={};
try{saved=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const S={movie:null,date:iso(new Date()),lang:null,format:null,theatre:null,time:null,seats:[],ticket:saved.ticket||null,sold:saved.sold||{},filter:'All',q:'',pay:null};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({ticket:S.ticket,sold:S.sold}))}catch(e){}};

const showKey=()=>[S.movie,S.date,S.theatre,S.time,S.lang,S.format].join('|');
function isBooked(seat){
  let h=2166136261;
  for(const c of showKey()+seat){h=Math.imul(h^c.charCodeAt(0),16777619)}
  return (h>>>0)%100<24 || (S.sold[showKey()]||[]).includes(seat);
}
const tierOf=seat=>TIERS.find(t=>t.rows.includes(seat[0]));
function totals(){
  const extra=EXTRA[S.format]||0;
  const tickets=S.seats.reduce((a,s)=>a+tierOf(s).price+extra,0);
  const fee=S.seats.length*FEE, gst=Math.round(fee*GST*100)/100;
  return {tickets,fee,gst,total:tickets+fee+gst};
}

const badges=m=>`<div class="badges">${m.genres.map(g=>`<span class="badge">${g}</span>`).join('')}${m.langs.map(l=>`<span class="badge lang">${l}</span>`).join('')}${m.formats.map(f=>`<span class="badge fmt">${f}</span>`).join('')}</div>`;
const poster=m=>`<img class="poster" src="${POSTERS[m.id]}" alt="${m.title} poster">`;
const dur=m=>`${Math.floor(m.mins/60)}h ${m.mins%60}m`;

function renderMovies(){
  const q=S.q.trim().toLowerCase();
  const list=MOVIES.filter(m=>(S.filter==='All'||m.langs.includes(S.filter))&&
    [m.title,m.alias,...m.genres,...m.langs,...m.formats].join(' ').toLowerCase().includes(q));
  $('#grid').innerHTML=list.length?list.map(m=>`<article class="card movie" data-m="${m.id}">${poster(m)}<div class="info"><h3>${m.title}</h3>${badges(m)}<div class="meta">${m.cert} · ${dur(m)}</div><button class="btn" data-book="${m.id}">Book Tickets</button></div></article>`).join('')
    :'<div class="card empty">No movies match your search. Try another title, genre or language.</div>';
}
function renderFilters(){
  const langs=['All',...new Set(MOVIES.flatMap(m=>m.langs))];
  $('#filters').innerHTML=langs.map(l=>`<button data-filter="${l}" aria-pressed="${S.filter===l}">${l}</button>`).join('')+'<small>Demo booking site</small>';
}

const chip=(key,val,label,on,off,extra='')=>`<button class="chip" data-${key}="${val}" ${extra} aria-pressed="${on}" ${off?'disabled':''}>${label}</button>`;
function emptyView(title,text){return `<div class="card narrow" style="text-align:center"><h2>${title}</h2><p class="meta">${text}</p><div class="actions"><a class="btn" href="#movies">Browse movies</a></div></div>`}

function seatMap(){
  if(!S.time) return '<p class="meta">Choose a showtime above to see the seats.</p>';
  return `<div class="map"><div class="map-in"><div class="screen"></div><div class="center">Screen this way</div>${TIERS.map(t=>`<div class="tier">${t.name} · ${money(t.price+EXTRA[S.format])}</div>`+[...t.rows].map(r=>`<div class="row"><span>${r}</span>${Array.from({length:12},(_,i)=>{const id=r+(i+1),b=isBooked(id),on=S.seats.includes(id);return `<button class="seat t${TIERS.indexOf(t)}${i===2||i===8?' aisle':''}" data-seat="${id}" aria-pressed="${on}" aria-label="Seat ${id}, ${t.name}, ${b?'booked':on?'selected':'available'}" ${b?'disabled':''}>${i+1}</button>`}).join('')}</div>`).join('')).join('')}</div></div>
  <div class="legend"><span><i style="border-color:#c4b5fd"></i><i style="border-color:#38bdf8"></i><i style="border-color:#2dd4bf"></i>Available</span><span><i style="background:#fff;border-color:#fff"></i>Selected</span><span><i style="background:var(--booked);border-color:var(--booked)"></i>Booked</span></div>`;
}
function renderShowtimes(msg=''){
  const v=$('#v-showtimes'), m=movie();
  if(!m){v.innerHTML=emptyView('No movie selected','Pick a film to see its showtimes and seats.');return}
  if(S.time&&isPast(S.date,S.time)){S.time=S.theatre=null;S.seats=[]}
  const x=totals(), scroll=v.querySelector('.map')?.scrollLeft||0;
  v.innerHTML=`<div class="head">${poster(m)}<div><h2>${m.title}</h2><div class="meta">${m.cert} · ${dur(m)}</div>${badges(m)}<p class="meta" style="margin-top:6px">${m.about}</p></div></div>
  <div class="layout"><div class="stack">
    ${REVIEWS[m.id]?`<div class="card review"><h3>${m.title} review</h3><img src="${REVIEWS[m.id]}" alt="Person in a khaki uniform and sunglasses giving a salute"></div>`:''}
    <div class="card"><h3>Date</h3><div class="chips">${dates().map((d,i)=>chip('date',iso(d),`${i?d.toLocaleDateString('en-IN',{weekday:'short'}):'Today'}<br><b>${d.getDate()} ${d.toLocaleDateString('en-IN',{month:'short'})}</b>`,S.date===iso(d))).join('')}</div>
      <h3 style="margin-top:16px">Language and format</h3><div class="chips">${m.langs.map(l=>chip('lang',l,l,S.lang===l)).join('')}</div><div class="chips">${m.formats.map(f=>chip('format',f,f+(EXTRA[f]?` (+${money(EXTRA[f])})`:''),S.format===f)).join('')}</div></div>
    <div class="card"><h3>Theatre and showtime</h3>${THEATRES.map((t,i)=>`<div class="theatre"><b>${t.name}</b><div class="chips">${t.times.map(tm=>chip('time',tm,nice(tm),S.theatre===i&&S.time===tm,isPast(S.date,tm),`data-theatre="${i}"`)).join('')}</div></div>`).join('')}</div>
    <div class="card"><h3>Select seats</h3>${seatMap()}</div>
  </div>
  <aside class="card side" aria-live="polite"><h3>Price</h3>
    <div class="line"><span>Seats (${S.seats.length})</span><span>${S.seats.join(', ')||'None yet'}</span></div>
    <div class="line sum"><span>Tickets</span><span>${money(x.tickets)}</span></div>
    <div class="line sum"><span>Fee + GST</span><span>${money(x.fee+x.gst)}</span></div>
    <div class="line total"><span>Total</span><span>${money(x.total)}</span></div>
    <div class="warn">${msg}</div>
    <button class="btn" id="proceed" ${S.seats.length?'':'disabled'}>Proceed to summary</button>
  </aside></div>`;
  const map=v.querySelector('.map'); if(map) map.scrollLeft=scroll;
}

const line=(a,b)=>`<div class="line"><span class="meta">${a}</span><span>${b}</span></div>`;
function renderSummary(){
  const v=$('#v-summary');
  if(S.seats.length&&S.time){
    const x=totals(), m=movie();
    v.innerHTML=`<div class="narrow"><h2>Booking Summary</h2><div class="card" style="display:grid;gap:8px">
      <h3>${m.title}</h3>${line('Language · Format',S.lang+' · '+S.format)}${line('Theatre',THEATRES[S.theatre].name)}${line('Date',niceDate(S.date))}${line('Showtime',nice(S.time))}${line('Seats',S.seats.join(', '))}
      <div class="tear" style="margin:6px 0;border-width:1px 0 0"></div>
      ${S.seats.map(s=>line(`${s} (${tierOf(s).name})`,money(tierOf(s).price+EXTRA[S.format]))).join('')}
      ${line('Convenience fee',money(x.fee))}${line('GST on fee (18%)',money(x.gst))}
      <div class="line total"><span>Total payable</span><span>${money(x.total)}</span></div>
      <h3 style="margin-top:8px">Payment method</h3>
      <div class="chips" role="group" aria-label="Payment method">${PAYMENTS.map(p=>chip('pay',p,p,S.pay===p)).join('')}</div>
      <div class="actions"><a class="btn ghost" href="#showtimes">Change seats</a><button class="btn" id="confirm" ${S.pay?'':'disabled'}>${!S.pay?'Choose a payment method':S.pay==='Pay at counter'?'Confirm Booking':'Pay '+money(x.total)+' and confirm'}</button></div>
      <p class="meta">Demo only. No card or bank details are asked for, and nothing is charged.</p></div></div>`;
  }else if(S.ticket){
    const t=S.ticket;
    const bars=[...t.id.repeat(4)].map(c=>`<i style="width:${1+c.charCodeAt(0)%4}px"></i>`).join('');
    v.innerHTML=`<div class="narrow"><p class="success" role="status">✓ Booking confirmed</p><img class="booked-poster" src="${POSTERS[MOVIES.find(m=>m.title===t.title)?.id]}" alt="${t.title} poster"><div class="card ticket">
      <div class="t-top"><div class="logo">Blue<span style="color:var(--accent)">Time</span></div><h2 style="margin:4px 0 0">${t.title}</h2><div>${t.lang} · ${t.format}</div></div>
      <div class="t-body">${line('Theatre',t.theatre)}${line('Date',t.date)}${line('Showtime',t.time)}${line('Seats',t.seats)}${t.pay?line('Payment',t.pay+(t.pay==='Pay at counter'?'':' (demo)')):''}${line(t.pay==='Pay at counter'?'Amount due':'Total',money(t.total))}
      <div class="tear"></div><div class="bars" aria-hidden="true">${bars}</div><div class="bid">${t.id}</div><p class="center">Mock ticket · not valid for entry</p></div></div>
      <div class="actions"><a class="btn" href="#movies">Book another movie</a></div></div>`;
  }else v.innerHTML=emptyView('Nothing to check out yet','Choose a movie, a showtime and your seats first.');
}

function route(){
  const view=['showtimes','summary'].includes(location.hash.slice(1))?location.hash.slice(1):'movies';
  for(const n of ['movies','showtimes','summary']) $('#v-'+n).hidden=n!==view;
  $('#filters').parentElement.hidden=view!=='movies';
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  ({movies:renderMovies,showtimes:renderShowtimes,summary:renderSummary})[view]();
  scrollTo(0,0);
  const el=$('#v-'+view);el.classList.add('enter');
  clearTimeout(enterTimer);enterTimer=setTimeout(()=>el.classList.remove('enter'),1000);
}
let enterTimer;
function confetti(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for(let i=0;i<70;i++){
    const c=document.createElement('i');c.className='confetti';
    c.style.cssText=`left:${Math.random()*100}%;background:${['#38bdf8','#c4b5fd','#2dd4bf','#fde047','#fff'][i%5]};--x:${Math.random()*160-80}px;animation-delay:${Math.random()*.6}s`;
    document.body.append(c);setTimeout(()=>c.remove(),3200);
  }
}
const go=v=>location.hash===('#'+v)?route():location.hash=v;
const resetShow=()=>{S.theatre=S.time=null;S.seats=[]};

document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b||b.disabled) return;
  b.closest('section')?.classList.remove('enter');
  const d=b.dataset;
  if(d.book){
    if(S.movie!==d.book){const m=MOVIES.find(x=>x.id===d.book);S.movie=m.id;S.lang=m.langs[0];S.format=m.formats[0];resetShow()}
    return go('showtimes');
  }
  if(d.filter){S.filter=d.filter;renderFilters();return renderMovies()}
  if(b.id==='proceed') return go('summary');
  if(d.pay){S.pay=d.pay;renderSummary();$(`[data-pay="${d.pay}"]`).focus({preventScroll:true});return}
  if(b.id==='confirm'){
    if(isPast(S.date,S.time)){resetShow();return go('showtimes')}
    const id='BT-'+Date.now().toString(36).slice(-4).toUpperCase()+Math.random().toString(36).slice(2,6).toUpperCase();
    S.ticket={id,title:movie().title,lang:S.lang,format:S.format,theatre:THEATRES[S.theatre].name,date:niceDate(S.date),time:nice(S.time),seats:S.seats.join(', '),total:totals().total,pay:S.pay};
    (S.sold[showKey()]??=[]).push(...S.seats);
    S.seats=[];S.pay=null;save();route();return confetti();
  }
  let msg='';
  if(d.seat){
    if(S.seats.includes(d.seat)) S.seats=S.seats.filter(s=>s!==d.seat);
    else if(S.seats.length<MAX) S.seats.push(d.seat);
    else msg=`You can book up to ${MAX} seats at a time.`;
  }else if(d.time){S.theatre=+d.theatre;S.time=d.time;S.seats=[]}
  else if(d.date){S.date=d.date;resetShow()}
  else if(d.lang){S.lang=d.lang;S.seats=[]}
  else if(d.format){S.format=d.format;S.seats=[]}
  else return;
  const attr=['seat','time','date','lang','format'].find(k=>d[k]);
  const sel=`[data-${attr}="${d[attr]}"]`+(d.theatre?`[data-theatre="${d.theatre}"]`:'');
  renderShowtimes(msg);
  const el=$('#v-showtimes').querySelector(sel);el?.focus({preventScroll:true});
  if(d.seat){el?.classList.add('pop');$('.total span:last-child').classList.add('bump')}
});
$('#q').addEventListener('input',e=>{
  S.q=e.target.value;
  if(!$('#v-movies').hidden) renderMovies();
  else{history.replaceState(null,'','#movies');route()}
});
addEventListener('hashchange',route);
renderFilters();route();
