/* Locus tour book renderer. Tour.mount(root,{list,title,client,edit,onRemove,land,streets}) -> {set(list),head(title,client),destroy()}.
   A space record: {id,a,s,ar,bo,sf,r,mo,ty,cd,lt,d,la,lo,g:[[sheet,row,w,rowsInSheet,sheetWidth],...]}. Photo sheets live in g/NNN.jpg, cells 480px tall. */
var Tour=(function(){
  var CELL=480,STRIP=250,FILM=132,BEAR=29; /* BEAR turns the map so Manhattan's avenues run straight up */
  var AGENT={n:'César Ripa',c:'Norman Bobrow & Co.',p:'(267) 690-8956',e:'cesar@normanbobrow.com'};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var fmt=function(n){return Number(n).toLocaleString('en-US')};
  var pad=function(n){return (n<10?'0':'')+n};
  function sheet(p){return 'g/'+('00'+p[0]).slice(-3)+'.jpg'}
  function cell(p,h,eager,label){
    var w=Math.round(h*p[2]/CELL);
    return '<div class="tr-ph" role="img" aria-label="'+esc(label)+'" '+(eager?'':'data-bg="'+sheet(p)+'" ')+'style="width:'+w+'px;height:'+h+'px;'+(eager?'background-image:url('+sheet(p)+');':'')+'background-size:'+(p[4]/p[2]*100).toFixed(2)+'% auto;background-position:0 '+(p[3]>1?(p[1]/(p[3]-1)*100).toFixed(3):0)+'%"></div>';
  }
  function ask(s){return s.r!=null?'$'+s.r+' / SF / yr':(s.mo!=null?'$'+fmt(Math.round(s.mo))+' / month':'On request')}
  /* Deck notes never repeat the size or the price: those live in the figures above, and the deck text is often out of date. A line the broker types is kept as typed. */
  var MONEY_OR_SIZE=/\$|\b\d[\d,.]*\s*k?\s*(?:r?sf|rsf|psf|sq\.?\s?f(?:t|eet|oot)?|square\s?f(?:ee|oo)t)\b|\b(?:r?sf|rsf|psf|per\s+(?:month|year|annum|sf|rsf|foot)|\/\s?(?:mo|month|yr|year|sf|rsf)|asking(?:\s+rent)?|rent\s*:|price)\b/i;
  function bullets(s,over){var raw=over!=null?over.split('\n'):(s.d||'').split(' • ').filter(function(x){return !MONEY_OR_SIZE.test(x)});return raw.map(function(x){return x.replace(/^[-–•\s]+/,'').trim()}).filter(Boolean)}
  function card(s,i,edit,over){
    var g=s.g||[],notes=bullets(s,over);
    var st=[['Size',s.sf!=null?fmt(s.sf)+' SF':'On request'],['Asking rent',ask(s)]];
    if(s.r!=null&&s.mo!=null)st.push(['Monthly','$'+fmt(Math.round(s.mo))]);
    if(s.cd)st.push(['Condition',s.cd]);if(s.lt)st.push(['Lease',s.lt]);if(s.ty)st.push(['Type',s.ty]);
    var li=function(x){return '<li>'+esc(x)+'</li>'};
    return '<li class="tr-card" data-id="'+esc(s.id)+'">'+
      '<div class="tr-top"><span class="tr-num">'+(i+1)+'</span><div><h2>'+esc(s.a)+'</h2><p class="tr-sub">'+esc([s.s,s.ar||s.bo].filter(Boolean).join(', '))+'</p></div>'+(edit?'<button type="button" class="tr-rm" data-rm="'+esc(s.id)+'">Remove</button>':'')+'</div>'+
      (g.length?'<div class="tr-gal"><div class="tr-strip" tabindex="0" aria-label="Photos of '+esc(s.a)+'">'+g.map(function(p,k){return cell(p,STRIP,false,'Photo '+(k+1)+' of '+g.length)}).join('')+'</div>'+(g.length>1?'<button type="button" class="tr-nav" data-d="-1" aria-label="Previous photo" disabled>‹</button><button type="button" class="tr-nav" data-d="1" aria-label="Next photo">›</button><span class="tr-cnt">1 / '+g.length+'</span>':'')+'</div>':'<div class="tr-noph">No photos on file for this space yet.</div>')+
      '<div class="tr-cols'+(notes.length?'':' one')+'"><section class="tr-spec"><h3>Details</h3><dl>'+st.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl></section>'+
      (notes.length?'<section class="tr-high"><h3>Highlights</h3><ul class="tr-notes">'+notes.slice(0,edit?99:6).map(li).join('')+'</ul>'+(!edit&&notes.length>6?'<details class="tr-more"><summary>More highlights</summary><ul class="tr-notes">'+notes.slice(6).map(li).join('')+'</ul></details>':'')+'</section>':'')+'</div>'+
      (edit?'<div class="tr-edit"><button type="button" class="tr-rm" data-ed="'+esc(s.id)+'">'+(notes.length?'Edit bullet points':'Add bullet points')+'</button></div>':'')+
      '<a class="tr-maps" href="https://www.google.com/maps/search/?api=1&query='+s.la+','+s.lo+'" target="_blank" rel="noopener">Open in Google Maps</a></li>';
  }
  function tok(n,d){try{return getComputedStyle(document.querySelector('.tr')||document.documentElement).getPropertyValue(n).trim()||d}catch(e){return d}}
  /* Overview at the top of the list: one sentence on the range, then a row per space that jumps to it. */
  function range(list,k){var v=list.map(function(s){return s[k]}).filter(function(x){return x!=null});if(!v.length)return null;return [Math.min.apply(null,v),Math.max.apply(null,v)]}
  /* a client logo is either a file shipped with the page (logos/<slug>.png) or one a broker uploaded to Locus storage */
  function logoSrc(l){l=l||'';if(/^[a-z0-9-]{1,40}$/.test(l))return 'logos/'+l+'.png';return /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/logos\/[\w.\-\/]+$/.test(l)?l:''}
  function initials(x){return String(x||'').split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w.charAt(0).toUpperCase()}).join('')}
  var PIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 1.5a8 8 0 0 0-8 8c0 5.6 8 13 8 13s8-7.4 8-13a8 8 0 0 0-8-8zM9 13.6V9.4a3 3 0 0 1 6 0v4.2z"/></svg>';
  /* The opening: who sent it, who it is for, what it is, the range at a glance, then one photo per space to jump to. */
  function hero(list,m){
    var sf=range(list,'sf'),r=range(list,'r'),facts=[['Spaces',String(list.length)]];
    if(sf)facts.push(['Size',sf[0]===sf[1]?fmt(sf[0])+' SF':fmt(sf[0])+' to '+fmt(sf[1])+' SF']);
    if(r)facts.push(['Asking rent',(r[0]===r[1]?'$'+r[0]:'$'+r[0]+' to $'+r[1])+' per SF']);
    var who=m.client||m.company,lg=logoSrc(m.logo),ok=!!lg,pics=list.filter(function(s){return s.g&&s.g.length});
    return '<div class="tr-pb'+(ok?' has-logo':'')+'">'+
      '<p class="tr-pb-spine">'+esc(AGENT.n)+', '+esc(AGENT.c)+'</p>'+
      '<h1>'+esc(m.title||'Available spaces')+'</h1>'+
      (ok?'<div class="tr-pb-logo"><img alt="'+esc(m.company||m.client||'Client')+' logo" src="'+esc(lg)+'"></div>':'')+
      '<div class="tr-pb-work">'+
      (who?'<div class="tr-cv-who">'+(ok?'':'<span class="tr-cv-mono" aria-hidden="true">'+esc(initials(m.company||m.client))+'</span>')+'<div><span>Prepared for</span><b>'+esc(who)+'</b>'+(m.client&&m.company?'<span>'+esc(m.company)+'</span>':'')+'</div></div>':'')+
      '<dl class="tr-cv-facts">'+facts.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl></div>'+
      (list.length?'<div class="tr-pb-act"><button type="button" class="tr-pb-btn" data-go="'+esc(list[0].id)+'">See the spaces</button></div>':'')+
      '<div class="tr-bar"><div class="tr-brand">'+PIN+'Locus</div><div class="tr-agent"><a href="tel:'+AGENT.p.replace(/\D/g,'')+'">'+esc(AGENT.p)+'</a><a href="mailto:'+esc(AGENT.e)+'">'+esc(AGENT.e)+'</a></div></div></div>'+
      (pics.length>1?'<div class="tr-film">'+list.map(function(s,i){return s.g&&s.g.length?'<button type="button" data-go="'+esc(s.id)+'">'+cell(s.g[0],FILM,true,'')+'<span><b>'+(i+1)+'</b>'+esc(s.a)+'</span></button>':''}).join('')+'</div>':'');
  }
  function closing(){return '<li class="tr-end"><h2>Like any of these?</h2><p>Send me the numbers and I will set up the tours.</p><div><a href="mailto:'+esc(AGENT.e)+'">Email '+esc(AGENT.n.split(' ')[0])+'</a><a href="tel:'+AGENT.p.replace(/\D/g,'')+'">Call '+esc(AGENT.p)+'</a></div></li>'}
  function intro(list){
    var sf=list.map(function(s){return s.sf}).filter(function(x){return x!=null}),r=list.map(function(s){return s.r}).filter(function(x){return x!=null}),line=[];
    var lo=function(a){return Math.min.apply(null,a)},hi=function(a){return Math.max.apply(null,a)};
    if(sf.length)line.push(lo(sf)===hi(sf)?fmt(lo(sf))+' SF.':'Sizes from '+fmt(lo(sf))+' to '+fmt(hi(sf))+' SF.');
    if(r.length)line.push(lo(r)===hi(r)?'Asking $'+lo(r)+' per SF a year.':'Asking rents from $'+lo(r)+' to $'+hi(r)+' per SF a year.');
    return '<li class="tr-intro"><table><thead><tr><th scope="col"><span class="tr-vh">Number</span></th><th scope="col">Address</th><th scope="col">Floor</th><th scope="col" class="tr-r">Size</th><th scope="col" class="tr-r">Asking rent</th><th scope="col" class="tr-r">Monthly</th></tr></thead><tbody>'+
      list.map(function(s,i){return '<tr data-go="'+esc(s.id)+'" tabindex="0"><td><span class="tr-num">'+(i+1)+'</span></td><td><b>'+esc(s.a)+'</b><span>'+esc(s.ar||s.bo||'')+'</span></td><td>'+esc(s.s||'')+'</td><td class="tr-r">'+(s.sf!=null?fmt(s.sf)+' SF':'On request')+'</td><td class="tr-r">'+(s.r!=null?'$'+s.r:(s.mo!=null?'':'On request'))+'</td><td class="tr-r">'+(s.mo!=null?'$'+fmt(Math.round(s.mo)):'')+'</td></tr>'}).join('')+'</tbody></table></li>';
  }
  function baseLayers(m,o){
    var cLand=tok('--map-land','#f1f1f1'),cFar=tok('--map-land-far','#e9e9e9'),cSt=tok('--map-street','#ffffff'),cHw=tok('--map-highway','#e7dcc6'),cLb=tok('--map-label','#6a6a6a');
    if(o.land){m.addSource('land',{type:'geojson',data:o.land});m.addLayer({id:'land',type:'fill',source:'land',paint:{'fill-color':['match',['get','k'],'nj',cFar,cLand],'fill-antialias':false}})}
    if(o.streets){
      m.addSource('streets',{type:'geojson',data:o.streets,tolerance:0.2});
      var L={'line-cap':'round','line-join':'round'};
      m.addLayer({id:'st-local',type:'line',source:'streets',minzoom:11.5,filter:['==',['get','c'],3],layout:L,paint:{'line-color':cSt,'line-width':['interpolate',['exponential',1.6],['zoom'],11.5,0.4,14,1.8,17,9,19,22]}});
      m.addLayer({id:'st-major',type:'line',source:'streets',filter:['==',['get','c'],2],layout:L,paint:{'line-color':cSt,'line-width':['interpolate',['exponential',1.6],['zoom'],9,0.8,14,3.4,17,13,19,28]}});
      m.addLayer({id:'st-hwy',type:'line',source:'streets',filter:['==',['get','c'],1],layout:L,paint:{'line-color':cHw,'line-width':['interpolate',['exponential',1.6],['zoom'],8,1,14,3.5,17,14,19,30]}});
      m.addLayer({id:'st-name',type:'symbol',source:'streets',minzoom:13.4,layout:{'symbol-placement':'line','text-field':['get','n'],'text-font':['os'],'text-size':['interpolate',['linear'],['zoom'],13.4,10,17,13],'symbol-spacing':320,'text-max-angle':35},paint:{'text-color':cLb,'text-halo-color':cSt,'text-halo-width':1.5}});
    }
  }
  function mount(root,o){
    var list=o.list||[],io=null,map=null,marks=[],byId={},mapReady=false,lb=null,box=null,moved=false,ro=null;
    root.innerHTML='<div class="tr'+(o.edit?' tr-editing':'')+'"><header class="tr-hero"></header><div class="tr-body"><ol class="tr-list"></ol><div class="tr-mapwrap"><div class="tr-map"></div></div></div></div>';
    var q=function(s){return root.querySelector(s)},ol=q('.tr-list'),sc=q('.tr'),meta={title:o.title||'',client:o.client||'',company:o.company||'',logo:o.logo||''},notes=o.notes||{};
    function head(m){
      if(m)for(var k in m)meta[k]=m[k];
      q('.tr-hero').innerHTML=hero(list,meta);
    }
    function lazy(){
      var els=ol.querySelectorAll('.tr-ph[data-bg]');
      if(!('IntersectionObserver' in window)){[].forEach.call(els,show);return}
      if(io)io.disconnect();
      io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){show(e.target);io.unobserve(e.target)}})},{rootMargin:'500px'});
      [].forEach.call(els,function(el){io.observe(el)});
    }
    function show(el){el.style.backgroundImage='url('+el.getAttribute('data-bg')+')';el.removeAttribute('data-bg')}
    function pins(){
      if(!map||!mapReady)return;marks.forEach(function(m){m.remove()});marks=[];byId={};
      var G={},order=[];
      list.forEach(function(s,i){var k=s.la.toFixed(5)+','+s.lo.toFixed(5);if(!G[k]){G[k]={s:s,n:[],ids:[]};order.push(k)}G[k].n.push(i+1);G[k].ids.push(s.id)});
      var a=1e9,b=1e9,c=-1e9,d=-1e9;
      order.forEach(function(k){
        var g=G[k],el=document.createElement('button');el.type='button';el.className='tr-pin';
        el.textContent=g.n.length>2?g.n[0]+'+':g.n.join(', ');el.setAttribute('aria-label','Space '+g.n.join(', ')+': '+g.s.a);
        el.addEventListener('click',function(){go(g.ids[0])});
        var m=new maplibregl.Marker({element:el}).setLngLat([g.s.lo,g.s.la]).addTo(map);marks.push(m);g.ids.forEach(function(id){byId[id]=el});
        if(g.s.lo<a)a=g.s.lo;if(g.s.lo>c)c=g.s.lo;if(g.s.la<b)b=g.s.la;if(g.s.la>d)d=g.s.la;
      });
      box=order.length?[[a,b],[c,d]]:null;moved=false;frame();act=null;spy();
    }
    function frame(dur){
      if(!map||!box)return;try{map.resize()}catch(e){}
      var el=q('.tr-map');if(el.clientWidth<40||el.clientHeight<40)return;
      if(box[0][0]===box[1][0]&&box[0][1]===box[1][1])map.jumpTo({center:box[0],zoom:15.5,bearing:BEAR,pitch:0});
      else map.fitBounds(box,{padding:Math.max(24,Math.min(56,Math.round(Math.min(el.clientWidth,el.clientHeight)/6))),maxZoom:16,duration:dur||0,bearing:BEAR,pitch:0});
    }
    /* The map follows the reader: the space being read is the pin in focus; at the cover it shows them all. */
    var rev=null,act=null,raf=0,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
    function spy(){
      raf=0;var cards=ol.querySelectorAll('.tr-card'),top=sc.getBoundingClientRect().top,line=top+sc.clientHeight*0.45,cur=null;
      for(var i=0;i<cards.length;i++){if(cards[i].getBoundingClientRect().top<=line)cur=cards[i];else break}
      var id=cur?cur.getAttribute('data-id'):null;if(id===act)return;
      if(act&&byId[act])byId[act].classList.remove('on');
      var old=ol.querySelector('.tr-card.cur');if(old)old.classList.remove('cur');
      act=id;if(cur)cur.classList.add('cur');
      if(!map||!mapReady)return;
      if(id&&byId[id]){byId[id].classList.add('on');var s=list.filter(function(x){return x.id===id})[0];
        if(s)map.easeTo({center:[s.lo,s.la],zoom:16.2,pitch:calm?0:50,bearing:BEAR,duration:calm?0:900})}
      else frame(calm?0:700);
    }
    function go(id){var el=ol.querySelector('.tr-card[data-id="'+id+'"]');if(!el)return;el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},1400)}
    function set(l){
      list=l;act=null;head();
      ol.innerHTML=list.length?(list.length>1?intro(list):'')+list.map(function(s,i){return card(s,i,o.edit,notes[s.id])}).join('')+(o.edit?'':closing()):'<li class="tr-empty"><b>No spaces in this list.</b>Every space was removed. Restore one or go back to the search.</li>';
      lazy();pins();spy();
      /* spaces rise into place as the reader reaches them */
      if(rev){rev.disconnect();rev=null}
      if(!o.edit&&!calm&&'IntersectionObserver' in window){ol.classList.add('tr-anim');rev=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');rev.unobserve(e.target)}})},{root:sc,rootMargin:'0px 0px -8% 0px'});[].forEach.call(ol.querySelectorAll('.tr-card,.tr-intro,.tr-end'),function(el){rev.observe(el)})}
    }
    function nav(strip){var kids=strip.children,x=strip.scrollLeft,i=0;for(var k=0;k<kids.length;k++){if(kids[k].offsetLeft-strip.offsetLeft<=x+8)i=k}
      if(strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-4&&x>0){for(var k2=0;k2<kids.length;k2++){if(kids[k2].offsetLeft-strip.offsetLeft+kids[k2].offsetWidth>x+8){i=Math.max(i,k2);break}}}
      return i}
    function sync(strip){var gal=strip.parentNode,cnt=gal.querySelector('.tr-cnt');if(!cnt)return;var i=nav(strip),end=strip.scrollLeft+strip.clientWidth>=strip.scrollWidth-4;
      cnt.textContent=(end?strip.children.length:i+1)+' / '+strip.children.length;gal.querySelector('[data-d="-1"]').disabled=strip.scrollLeft<4;gal.querySelector('[data-d="1"]').disabled=end}
    function step(strip,d){var i=nav(strip)+d,k=strip.children[Math.max(0,Math.min(strip.children.length-1,i))];strip.scrollTo({left:k.offsetLeft-strip.offsetLeft,behavior:'smooth'})}
    function light(s,k){
      close();var g=s.g,h=Math.min(CELL,Math.round(window.innerHeight*0.8)),w=Math.min(1,(window.innerWidth-40)/Math.max(1,Math.round(h*g[k][2]/CELL)));h=Math.round(h*w);
      lb=document.createElement('div');lb.className='tr-lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Photo viewer');
      lb.innerHTML=cell(g[k],h,true,'Photo '+(k+1)+' of '+g.length)+'<button type="button" data-x aria-label="Close">×</button>'+(g.length>1?'<button type="button" data-l="-1" aria-label="Previous photo">‹</button><button type="button" data-l="1" aria-label="Next photo">›</button>':'')+'<span>'+esc(s.a)+', photo '+(k+1)+' of '+g.length+'</span>';
      lb.addEventListener('click',function(e){var t=e.target;if(t.hasAttribute('data-l'))light(s,(k+ +t.getAttribute('data-l')+g.length)%g.length);else if(!t.classList.contains('tr-ph'))close()});
      lb._s=s;lb._k=k;document.body.appendChild(lb);
    }
    function close(){if(lb){lb.remove();lb=null}}
    function key(e){if(lb){if(e.key==='Escape'){close();e.stopPropagation()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var g=lb._s.g;light(lb._s,(lb._k+(e.key==='ArrowRight'?1:-1)+g.length)%g.length)}return}
      if(e.key==='Enter'&&e.target.getAttribute&&e.target.getAttribute('data-go')){go(e.target.getAttribute('data-go'));return}
      var st=e.target.classList&&e.target.classList.contains('tr-strip')?e.target:null;if(st&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();step(st,e.key==='ArrowRight'?1:-1)}}
    ol.addEventListener('click',function(e){var t=e.target;
      var row=t.closest&&t.closest('tr[data-go]');if(row){go(row.getAttribute('data-go'));return}
      if(t.hasAttribute('data-rm')){if(o.onRemove)o.onRemove(t.getAttribute('data-rm'));return}
      if(t.hasAttribute('data-ed')){var id=t.getAttribute('data-ed'),sp=list.filter(function(x){return x.id===id})[0],box=t.parentNode;
        box.innerHTML='<label>Bullet points, one per line<textarea rows="5"></textarea></label><button type="button" class="tr-rm" data-sv="'+esc(id)+'">Save</button><button type="button" class="tr-rm" data-cx>Cancel</button>';
        var ta=box.querySelector('textarea');ta.value=bullets(sp,notes[id]).join('\n');ta.focus();return}
      if(t.hasAttribute('data-sv')){var id2=t.getAttribute('data-sv'),val=t.parentNode.querySelector('textarea').value.split('\n').map(function(x){return x.trim()}).filter(Boolean).join('\n');
        notes[id2]=val;if(o.onNotes)o.onNotes(id2,val);var y=sc.scrollTop;set(list);sc.scrollTop=y;return}
      if(t.hasAttribute('data-cx')){var y2=sc.scrollTop;set(list);sc.scrollTop=y2;return}
      if(t.classList.contains('tr-nav')){step(t.parentNode.querySelector('.tr-strip'),+t.getAttribute('data-d'));return}
      if(t.classList.contains('tr-ph')){var c=t.closest('.tr-card'),s=list.filter(function(x){return x.id===c.getAttribute('data-id')})[0];if(s)light(s,[].indexOf.call(t.parentNode.children,t))}});
    sc.addEventListener('scroll',function(e){if(e.target===sc){if(!raf)raf=requestAnimationFrame(spy)}else if(e.target.classList&&e.target.classList.contains('tr-strip'))sync(e.target)},true);
    var hov=function(on){return function(e){var c=e.target.closest&&e.target.closest('.tr-card');if(c&&byId[c.getAttribute('data-id')])byId[c.getAttribute('data-id')].classList.toggle('on',on||c.getAttribute('data-id')===act)}};

    q('.tr-hero').addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-go]');if(b)go(b.getAttribute('data-go'))});
    var fit=function(){sc.style.setProperty('--tr-h',sc.clientHeight+'px')};fit();
    if(window.ResizeObserver){var ro2=new ResizeObserver(fit);ro2.observe(sc)}
    document.addEventListener('keydown',key,true);
    function startMap(land,streets){
      if(map||!window.maplibregl)return;
      try{
        var base=document.baseURI.replace(/[#?].*$/,'').replace(/[^\/]*$/,''),gl=base+'fonts/{fontstack}/{range}.pbf';
        if(window.LOCUS_GLYPHS&&maplibregl.addProtocol){
          var bin=atob(LOCUS_GLYPHS),buf=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
          try{maplibregl.addProtocol('locusglyph',function(p){return Promise.resolve({data:/\/0-255$/.test(p.url)?buf.buffer.slice(0):new ArrayBuffer(0)})})}catch(e){}
          gl='locusglyph://{fontstack}/{range}';
        }
        map=new maplibregl.Map({container:q('.tr-map'),style:{version:8,glyphs:gl,sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':tok('--map-water','#dfe3e6')}}]},center:[-73.9855,40.7445],zoom:12.5,bearing:BEAR,minZoom:8,maxZoom:18.5,attributionControl:false,dragRotate:false,pitchWithRotate:false});
        map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');
        map.addControl(new maplibregl.ScaleControl({unit:'imperial'}),'bottom-right');
        map.on('load',function(){baseLayers(map,{land:land,streets:streets});mapReady=true;pins()});
        map.on('dragstart',function(){moved=true});map.on('zoomstart',function(e){if(e.originalEvent)moved=true});
        if(window.ResizeObserver){ro=new ResizeObserver(function(){if(!moved&&!act)frame();else{try{map.resize()}catch(e){}}});ro.observe(q('.tr-map'))}
      }catch(e){map=null;q('.tr-mapwrap').innerHTML='<p class="tr-empty">The map could not be shown in this browser. The list still has every address.</p>'}
    }
    set(list);
    if(o.land)startMap(o.land,o.streets);
    return {set:set,head:head,map:startMap,destroy:function(){close();document.removeEventListener('keydown',key,true);if(io)io.disconnect();if(ro)ro.disconnect();try{map&&map.remove()}catch(e){}root.innerHTML=''}};
  }
  /* link code: lowercase letters, digits and hyphens only.
     v2: m + 3 base-36 chars per space id + - + base-36 of the UTF-8 JSON {t,c,co,lg,n:{position:"bullets"}}.
     v1 (still read): l + ids + - + hex(title) + - + hex(client). */
  function b36(s){var b=new TextEncoder().encode(s),n=1n;for(var i=0;i<b.length;i++)n=(n<<8n)|BigInt(b[i]);return n.toString(36)}
  function un36(c){try{var n=0n;for(var i=0;i<c.length;i++){var d=parseInt(c[i],36);if(isNaN(d))return '';n=n*36n+BigInt(d)}var h=n.toString(16);if(h.length%2)h='0'+h;var b=new Uint8Array(h.length/2-1);for(var k=0;k<b.length;k++)b[k]=parseInt(h.substr(2+k*2,2),16);return new TextDecoder().decode(b)}catch(e){return ''}}
  function unhex(h){try{var b=new Uint8Array(h.length/2);for(var i=0;i<b.length;i++)b[i]=parseInt(h.substr(i*2,2),16);return new TextDecoder().decode(b)}catch(e){return ''}}
  function sid(c){return 'SP-'+('000'+parseInt(c,36)).slice(-4)}
  function encode(ids,m){
    m=m||{};var p={},n={};if(m.title)p.t=String(m.title).slice(0,80);if(m.client)p.c=String(m.client).slice(0,60);if(m.company)p.co=String(m.company).slice(0,60);if(/^[a-z0-9-]{1,40}$/.test(m.logo||''))p.lg=m.logo;
    ids.forEach(function(id,i){if(m.notes&&m.notes[id]!=null)n[i]=String(m.notes[id]).slice(0,600)});if(Object.keys(n).length)p.n=n;
    return 'm'+ids.map(function(id){return ('00'+parseInt(String(id).replace(/\D/g,''),10).toString(36)).slice(-3)}).join('')+'-'+b36(JSON.stringify(p));
  }
  function decode(h){
    var m=/^#?m((?:[0-9a-z]{3})+)-([0-9a-z]+)$/.exec(h||''),ids=[],i;
    if(m){for(i=0;i<m[1].length;i+=3)ids.push(sid(m[1].substr(i,3)));var p={};try{p=JSON.parse(un36(m[2]))||{}}catch(e){return null}
      var notes={};if(p.n)Object.keys(p.n).forEach(function(k){if(ids[+k])notes[ids[+k]]=String(p.n[k])});
      return {ids:ids,title:String(p.t||''),client:String(p.c||''),company:String(p.co||''),logo:/^[a-z0-9-]{1,40}$/.test(p.lg||'')?p.lg:'',notes:notes}}
    m=/^#?l((?:[0-9a-z]{3})+)-([0-9a-f]*)-([0-9a-f]*)$/.exec(h||'');if(!m)return null;
    for(i=0;i<m[1].length;i+=3)ids.push(sid(m[1].substr(i,3)));
    return {ids:ids,title:unhex(m[2]),client:unhex(m[3]),company:'',logo:'',notes:{}};
  }
  return {mount:mount,encode:encode,decode:decode,bullets:bullets};
})();
