/* Locus tour book renderer. Tour.mount(root,{list,title,client,edit,onRemove,land,streets}) -> {set(list),head(title,client),destroy()}.
   A space record: {id,a,s,ar,bo,sf,r,mo,ty,cd,lt,d,la,lo,g:[[sheet,row,w,rowsInSheet,sheetWidth],...]}. Photo sheets live in g/NNN.jpg, cells 480px tall. */
var Tour=(function(){
  var CELL=480,STRIP=250,FILM=132,BEAR=29; /* BEAR turns the map so Manhattan's avenues run straight up */
  var AGENT={n:'César Ripa',c:'Norman Bobrow & Co.',p:'(267) 690-8956',e:'cesar@normanbobrow.com'};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var fmt=function(n){return Number(n).toLocaleString('en-US')};
  /* icons: Lucide (ISC licence), one stroke weight throughout */
  var IC={"search": "<path d=\"m21 21-4.34-4.34\"/> <circle cx=\"11\" cy=\"11\" r=\"8\"/>", "chevron-down": "<path d=\"m6 9 6 6 6-6\"/>", "chevron-left": "<path d=\"m15 18-6-6 6-6\"/>", "chevron-right": "<path d=\"m9 18 6-6-6-6\"/>", "arrow-up": "<path d=\"m5 12 7-7 7 7\"/> <path d=\"M12 19V5\"/>", "arrow-down": "<path d=\"M12 5v14\"/> <path d=\"m19 12-7 7-7-7\"/>", "x": "<path d=\"M18 6 6 18\"/> <path d=\"m6 6 12 12\"/>", "bookmark": "<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>", "check": "<path d=\"M20 6 9 17l-5-5\"/>", "mail": "<path d=\"m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7\"/> <rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/>", "pentagon": "<path d=\"M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z\"/>", "ban": "<circle cx=\"12\" cy=\"12\" r=\"10\"/> <path d=\"M4.929 4.929 19.07 19.071\"/>", "rotate-ccw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/> <path d=\"M3 3v5h5\"/>", "map-pin": "<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/> <circle cx=\"12\" cy=\"10\" r=\"3\"/>", "external-link": "<path d=\"M15 3h6v6\"/> <path d=\"M10 14 21 3\"/> <path d=\"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6\"/>", "images": "<path d=\"m22 11-1.296-1.296a2.4 2.4 0 0 0-3.408 0L11 16\"/> <path d=\"M4 8a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2\"/> <circle cx=\"13\" cy=\"7\" r=\"1\" fill=\"currentColor\"/> <rect x=\"8\" y=\"2\" width=\"14\" height=\"14\" rx=\"2\"/>", "download": "<path d=\"M12 15V3\"/> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/> <path d=\"m7 10 5 5 5-5\"/>", "phone": "<path d=\"M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384\"/>", "box": "<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/> <path d=\"m3.3 7 8.7 5 8.7-5\"/> <path d=\"M12 22V12\"/>"};
  function ico(n){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">'+IC[n]+'</svg>'}
  var pad=function(n){return (n<10?'0':'')+n};
  function sheet(p){return /^(https|blob):/.test(p[0])?p[0]:'g/'+('00'+p[0]).slice(-3)+'.jpg'}
  /* an added photo {u,w,h} as a photo record: one row, its own width at the cell height */
  var OWN=/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/space-photos\/[\w.\-\/]+$/;
  function photo(x){if(!x||!OWN.test(x.u)||!(x.w>0&&x.h>0))return null;var w=Math.round(CELL*x.w/x.h);return [x.u,0,w,1,w]}
  function made(m){var w=String(m.company||m.client||'').trim();return w?'Made for '+w:''}
  function cell(p,h,eager,label){
    var w=Math.round(h*p[2]/CELL);
    return '<div class="tr-ph" role="img" aria-label="'+esc(label)+'" '+(eager?'':'data-bg="'+sheet(p)+'" ')+'style="width:'+w+'px;height:'+h+'px;'+(eager?'background-image:url('+sheet(p)+');':'')+'background-size:'+(p[4]/p[2]*100).toFixed(2)+'% auto;background-position:0 '+(p[3]>1?(p[1]/(p[3]-1)*100).toFixed(3):0)+'%"></div>';
  }
  /* photos and floor plans of a space, each keeping its place in s.g */
  function split(s){var P=window.LOCUS_PLANS||{},o={ph:[],pl:[]};(s.g||[]).forEach(function(p,k){(P[p[0]+'-'+p[1]]?o.pl:o.ph).push(k)});return o}
  /* a photo cropped to fill whatever box the stylesheet gives it; fit() does the sums once the box has a size */
  function cover(p,attr,label){return '<div class="tr-cov" role="img" aria-label="'+esc(label||'')+'" data-cv="'+p.join(',')+'" '+(attr||'')+'></div>'}
  function fit(el){
    var p=el.getAttribute('data-cv').split(',').map(Number),W=el.clientWidth,H=el.clientHeight;if(!W||!H)return;
    var k=Math.max(W/p[2],H/CELL),sz=(p[4]*k).toFixed(1)+'px auto',pos=(-(p[2]*k-W)/2).toFixed(1)+'px '+(-(p[1]*CELL*k)-(CELL*k-H)/2).toFixed(1)+'px';
    el.style.backgroundSize=sz;el.style.backgroundPosition=pos;
  }
  function paint(el){if(!el.style.backgroundImage)el.style.backgroundImage='url('+sheet(el.getAttribute('data-cv').split(','))+')'}
  function covers(root,eager,scroller){
    var els=[].slice.call(root.querySelectorAll('.tr-cov'));els.forEach(fit);
    if(eager||!('IntersectionObserver' in window)){els.forEach(paint);return null}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fit(e.target);paint(e.target);io.unobserve(e.target)}})},{root:scroller||null,rootMargin:'600px'});
    els.forEach(function(e){io.observe(e)});return io;
  }
  /* full-screen photo viewer, shared by the presentation and the app */
  var LB=null;
  function shut(){if(LB){LB.remove();LB=null}}
  function light(s,k){
    shut();var g=s.g,P=window.LOCUS_PLANS||{},h=Math.min(typeof g[k][0]==='string'?1400:CELL,Math.round(window.innerHeight*0.78)),w=Math.min(1,(window.innerWidth-40)/Math.max(1,Math.round(h*g[k][2]/CELL)));h=Math.round(h*w);
    LB=document.createElement('div');LB.className='tr-lb';LB.setAttribute('role','dialog');LB.setAttribute('aria-label','Photo viewer');
    LB.innerHTML=cell(g[k],h,true,'Photo '+(k+1)+' of '+g.length)+'<button type="button" data-x aria-label="Close">'+ico('x')+'</button>'+(g.length>1?'<button type="button" data-l="-1" aria-label="Previous photo">'+ico('chevron-left')+'</button><button type="button" data-l="1" aria-label="Next photo">'+ico('chevron-right')+'</button>':'')+'<span>'+esc(s.a)+', '+(P[g[k][0]+'-'+g[k][1]]?'floor plan, ':'')+(k+1)+' of '+g.length+'</span>';
    LB.addEventListener('click',function(e){e.stopPropagation();var t=e.target;if(t.hasAttribute('data-l'))light(s,(k+ +t.getAttribute('data-l')+g.length)%g.length);else if(!t.classList.contains('tr-ph'))shut()});
    LB._s=s;LB._k=k;document.body.appendChild(LB);
  }
  document.addEventListener('keydown',function(e){if(!LB)return;var g=LB._s.g;
    if(e.key==='Escape'){shut();e.stopImmediatePropagation()}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.stopImmediatePropagation();light(LB._s,(LB._k+(e.key==='ArrowRight'?1:-1)+g.length)%g.length)}},true);

  /* ---------- the real city map (OpenStreetMap through OpenFreeMap), shared by the app and the client page ---------- */
  var CITY='https://tiles.openfreemap.org/styles/liberty';
  function tuneMap(m,names){
    /* a quiet city: pale land, white streets, soft water and parks. Everything that does not help place a building is off. */
    var P=function(id,k,v){try{m.setPaintProperty(id,k,v)}catch(e){}},off=function(id){try{m.setLayoutProperty(id,'visibility','none')}catch(e){}};
    (m.getStyle().layers||[]).forEach(function(l){
      var id=l.id,s=l['source-layer'];if(l.source&&l.source!=='openmaptiles'&&l.type!=='raster')return;
      if(l.type==='background'){P(id,'background-color','#eceff3');return}
      if(l.type==='raster'){off(id);return}
      if(s==='water'&&l.type==='fill'){P(id,'fill-color','#cbd8e5');return}
      if(s==='waterway'&&l.type==='line'){P(id,'line-color','#cbd8e5');return}
      if(l.type==='fill'&&/park|grass|wood/.test(id)){P(id,'fill-color','#d9e5d6');P(id,'fill-opacity',1);return}
      if(s==='transportation'&&l.type==='line'&&!/rail|transit|ferry|cable|path|pedestrian|steps|hatching/.test(id)){P(id,'line-color',/casing/.test(id)?'#dde2e9':'#ffffff');if(l.paint&&l.paint['line-dasharray'])off(id);return}
      if(s==='transportation_name'&&!/shield/.test(id)){P(id,'text-color','#66717f');P(id,'text-halo-color','#ffffff');P(id,'text-halo-width',1.4);return}
      if(s==='building'){if(l.type==='fill'){P(id,'fill-color','#dfe4ea');P(id,'fill-outline-color','#d3dae2');try{m.setLayerZoomRange(id,14.5,24)}catch(e){}}else{P(id,'fill-extrusion-color','#dfe4ea');P(id,'fill-extrusion-opacity',1);off(id)}return}
      if(id==='poi_transit'){try{m.setFilter(id,['match',['get','class'],['railway','rail'],true,false]);m.setLayerZoomRange(id,14.2,24)}catch(e){}P(id,'text-color','#66717f');P(id,'icon-opacity',0.75);P(id,'text-halo-color','#ffffff');return}
      if(names&&id==='label_other'){P(id,'text-color','#7a8594');P(id,'text-halo-color','#ffffff');return}
      off(id);
    });
    try{m.setLight({anchor:'map',color:'#ffffff',intensity:0.3,position:[1.3,210,35]})}catch(e){}
  }
  /* the one choice on the map: flat, or the same pale city standing up */
  function tall(m,on){try{m.setLayoutProperty('building-3d','visibility',on?'visible':'none');m.setLayerZoomRange('building-3d',13,24)}catch(e){}}
  /* paint the building a space is in, so it stands out from its block; returns true when one was found */
  function block(m,lo,la){
      var L=m.getLayer('building-3d');if(!L)return null;
      var kx=Math.cos(la*Math.PI/180)*111320,ky=111320,best=null,bd=32;
      m.querySourceFeatures(L.source,{sourceLayer:'building'}).forEach(function(f){
        var ps=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.type==='MultiPolygon'?f.geometry.coordinates:[];
        ps.forEach(function(p){
          var r=p[0],inn=false,d=1e9;
          for(var i=0,j=r.length-1;i<r.length;j=i++){
            var xi=(r[i][0]-lo)*kx,yi=(r[i][1]-la)*ky,xj=(r[j][0]-lo)*kx,yj=(r[j][1]-la)*ky;
            if((yi>0)!==(yj>0)&&0<(xj-xi)*(-yi)/(yj-yi)+xi)inn=!inn;
            var dx=xj-xi,dy=yj-yi,q=dx*dx+dy*dy,u=q?Math.max(0,Math.min(1,-(xi*dx+yi*dy)/q)):0;d=Math.min(d,Math.hypot(xi+u*dx,yi+u*dy));
          }
          if(inn)d=0;if(d<bd){bd=d;best={type:'Feature',properties:{h:(+f.properties.render_height||10)+1.5,b:+f.properties.render_min_height||0},geometry:{type:'Polygon',coordinates:p}}}
        });
      });
      return best;
  }
  /* how far, in pixels, a point h metres above the street sits from the same point on the street */
  function rise(m,lo,la,h){
    try{
      var M=m.transform.mercatorMatrix,c=maplibregl.MercatorCoordinate.fromLngLat([lo,la],h),el=m.getContainer(),W=el.clientWidth,H=el.clientHeight;
      if(!M||!h||m.getPitch()<8)return [0,0];
      var at=function(z){var w=M[3]*c.x+M[7]*c.y+M[11]*z+M[15];return w>0?[((M[0]*c.x+M[4]*c.y+M[8]*z+M[12])/w+1)/2*W,(1-(M[1]*c.x+M[5]*c.y+M[9]*z+M[13])/w)/2*H]:null},a=at(0),b=at(c.z);
      return a&&b?[b[0]-a[0],b[1]-a[1]]:[0,0];
    }catch(e){return [0,0]}
  }
  function lift(m,lo,la){
    try{
      if(lo==null){if(m.getSource('me'))m.getSource('me').setData({type:'FeatureCollection',features:[]});return 0}
      var best=block(m,lo,la),fc={type:'FeatureCollection',features:best?[best]:[]};
      if(m.getSource('me'))m.getSource('me').setData(fc);
      else{m.addSource('me',{type:'geojson',data:fc});m.addLayer({id:'me',type:'fill-extrusion',source:'me',paint:{'fill-extrusion-color':'#12386e','fill-extrusion-height':['get','h'],'fill-extrusion-base':['get','b'],'fill-extrusion-opacity':1}},m.getLayer('pins')?'cl':undefined)}
      return best?best.properties.h:0;
    }catch(e){return 0}
  }
  function added(s){var o=[];(s.g||[]).forEach(function(p,k){if(typeof p[0]==='string')o.push(k)});return o}
  function ask(s){return s.r!=null?'$'+s.r+' / SF / yr':(s.mo!=null?'$'+fmt(Math.round(s.mo))+' / month':'On request')}
  /* Deck notes never repeat the size or the price: those live in the figures above, and the deck text is often out of date. A line the broker types is kept as typed. */
  var MONEY_OR_SIZE=/\$|\b\d[\d,.]*\s*k?\s*(?:r?sf|rsf|psf|sq\.?\s?f(?:t|eet|oot)?|square\s?f(?:ee|oo)t)\b|\b(?:r?sf|rsf|psf|per\s+(?:month|year|annum|sf|rsf|foot)|\/\s?(?:mo|month|yr|year|sf|rsf)|asking(?:\s+rent)?|rent\s*:|price)\b/i;
  function bullets(s,over){var raw=over!=null?over.split('\n'):(s.d||'').split(' • ').filter(function(x){return !MONEY_OR_SIZE.test(x)});return raw.map(function(x){return x.replace(/^[-–•\s]+/,'').trim()}).filter(Boolean)}
  function card(s,i,edit,over,n){
    var g=s.g||[],sp=split(s),ph=sp.ph,notes=bullets(s,over);
    var st=[['Size',s.sf!=null?fmt(s.sf)+' SF':'On request'],['Asking rent',ask(s)]];
    if(s.r!=null&&s.mo!=null)st.push(['Monthly','$'+fmt(Math.round(s.mo))]);
    if(s.cd)st.push(['Condition',s.cd]);if(s.lt)st.push(['Lease',s.lt]);if(s.ty)st.push(['Type',s.ty]);
    var li=function(x){return '<li>'+esc(x)+'</li>'};
    return '<li class="tr-card" data-id="'+esc(s.id)+'">'+
      '<div class="tr-top"><span class="tr-num">'+(i+1)+'</span><div><h2>'+esc(s.a)+'</h2><p class="tr-sub">'+esc([s.s,s.ar||s.bo].filter(Boolean).join(', '))+'</p></div>'+(edit?'<span class="tr-mv"><button type="button" class="tr-rm" data-mv="-1" aria-label="Move up"'+(i?'':' disabled')+'>'+ico('arrow-up')+'</button><button type="button" class="tr-rm" data-mv="1" aria-label="Move down"'+(i<n-1?'':' disabled')+'>'+ico('arrow-down')+'</button><button type="button" class="tr-rm" data-rm="'+esc(s.id)+'">Remove</button></span>':'')+'</div>'+
      (ph.length?'<div class="tr-mos n'+Math.min(3,ph.length)+'">'+ph.slice(0,3).map(function(k,i){return cover(g[k],'data-k="'+k+'" tabindex="0"','Photo '+(i+1)+' of '+ph.length)}).join('')+(g.length>1?'<button type="button" class="tr-all" data-k="'+ph[0]+'">'+ico('images')+(ph.length>1?ph.length+' photos':'Photo')+(sp.pl.length?' and floor plan':'')+'</button>':'')+'</div>':(sp.pl.length?'':'<div class="tr-noph">Photos on request.</div>'))+
      '<div class="tr-cols'+(notes.length?'':' one')+'"><section class="tr-spec"><h3>Details</h3><dl>'+st.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl></section>'+
      (notes.length?'<section class="tr-high"><h3>Highlights</h3><ul class="tr-notes">'+notes.slice(0,edit?99:6).map(li).join('')+'</ul>'+(!edit&&notes.length>6?'<details class="tr-more"><summary>More highlights</summary><ul class="tr-notes">'+notes.slice(6).map(li).join('')+'</ul></details>':'')+'</section>':'')+'</div>'+
      (sp.pl.length?'<section class="tr-planw"><h3>Floor plan</h3>'+sp.pl.slice(0,2).map(function(k){var p=g[k];return '<div class="tr-plan" role="img" tabindex="0" aria-label="Floor plan of '+esc(s.a)+'" data-k="'+k+'" data-bg="'+sheet(p)+'" style="aspect-ratio:'+p[2]+'/'+CELL+';max-width:'+Math.min(p[2],640)+'px;background-size:'+(p[4]/p[2]*100).toFixed(2)+'% auto;background-position:0 '+(p[3]>1?(p[1]/(p[3]-1)*100).toFixed(3):0)+'%"></div>'}).join('')+'</section>':'')+
      (edit?'<div class="tr-edit"><button type="button" class="tr-rm" data-ed="'+esc(s.id)+'">'+(notes.length?'Edit bullet points':'Add bullet points')+'</button>'+(window.LOCUS_UPLOAD_PHOTO?'<label class="tr-rm tr-addph">'+ico('images')+'Add photos<input type="file" accept="image/*" multiple data-addph="'+esc(s.id)+'"></label><span class="tr-drop">or drop them here</span>':'')+(added(s).length?'<div class="tr-mine"><p>Your photos, shown first:</p>'+added(s).map(function(k){return '<span>'+cover(g[k],'','Added photo')+'<button type="button" data-rmph="'+esc(s.id)+'" data-u="'+esc(g[k][0])+'" aria-label="Remove this photo">'+ico('x')+'</button></span>'}).join('')+'</div>':'')+'</div>':'')+
      '<a class="tr-maps" href="https://www.google.com/maps/search/?api=1&query='+s.la+','+s.lo+'" target="_blank" rel="noopener">'+ico('map-pin')+'Open in Google Maps</a></li>';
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
    var first=AGENT.n.split(' ')[0],tel='<a href="tel:'+AGENT.p.replace(/\D/g,'')+'">'+ico('phone')+esc(AGENT.p)+'</a>',mail='<a href="mailto:'+esc(AGENT.e)+'">'+ico('mail')+esc(AGENT.e)+'</a>';
    var show=pics.slice(0,pics.length>=5?5:Math.min(3,pics.length));
    return '<div class="tr-mast"><div class="tr-brand">'+PIN+'Locus</div><p>'+esc(AGENT.n)+', '+esc(AGENT.c)+'</p><div class="tr-agent">'+tel+mail+(m.pdf?'<button type="button" class="tr-pdf" data-pdf>'+ico('download')+'Save as PDF</button>':'')+'</div></div>'+
      '<div class="tr-cvr'+(show.length?'':' nophoto')+'"><div class="tr-cv">'+
      (ok?'<div class="tr-cv-logo"><img alt="'+esc(m.company||m.client||'Client')+' logo" src="'+esc(lg)+'"></div>':'')+
      (who?'<p class="tr-cv-who">Made for <b>'+esc(who)+'</b>'+(m.client&&m.company?', '+esc(m.company):'')+'</p>':'')+
      '<h1>'+esc(m.title||'Available spaces')+'</h1>'+
      '<dl class="tr-cv-facts">'+facts.map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl>'+
      (list.length?'<button type="button" class="tr-pb-btn" data-go="'+esc(list[0].id)+'">See the spaces</button>':'')+'</div>'+
      (show.length?'<div class="tr-cvph n'+show.length+'">'+show.map(function(s){var sp=split(s),i=list.indexOf(s)+1;return '<button type="button" data-go="'+esc(s.id)+'">'+cover(s.g[sp.ph.concat(sp.pl)[0]],'','')+'<span><b>'+i+'</b>'+esc(s.a)+'</span></button>'}).join('')+'</div>':'')+'</div>';
  }
  function closing(){return '<li class="tr-end"><h2>Want to see any of these?</h2><p>Send me the numbers and I will set up the tours.</p><address><b>'+esc(AGENT.n)+'</b><span>'+esc(AGENT.c)+'</span><a href="tel:'+AGENT.p.replace(/\D/g,'')+'">'+ico('phone')+esc(AGENT.p)+'</a><a href="mailto:'+esc(AGENT.e)+'">'+ico('mail')+esc(AGENT.e)+'</a></address></li>'}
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
    var list=o.list||[],io=null,cio=null,open3=false,map=null,marks=[],byId={},mapReady=false,box=null,moved=false,ro=null;
    root.innerHTML='<div class="tr'+(o.edit?' tr-editing':'')+'"><header class="tr-hero"></header><div class="tr-body"><ol class="tr-list"></ol><div class="tr-mapwrap"><div class="tr-map"></div></div></div></div>';
    var q=function(s){return root.querySelector(s)},ol=q('.tr-list'),sc=q('.tr'),meta={title:o.title||'',client:o.client||'',company:o.company||'',logo:o.logo||'',pdf:!o.edit},notes=o.notes||{};
    function head(m){
      if(m)for(var k in m)meta[k]=m[k];
      q('.tr-hero').innerHTML=hero(list,meta);covers(q('.tr-hero'),true);
    }
    function lazy(){
      if(cio)cio.disconnect();cio=covers(ol,false,sc);
      var els=ol.querySelectorAll('[data-bg]');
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
        var m=new maplibregl.Marker({element:el}).setLngLat([g.s.lo,g.s.la]).addTo(map);m._at=[g.s.lo,g.s.la];marks.push(m);g.ids.forEach(function(id){byId[id]=el});
        if(g.s.lo<a)a=g.s.lo;if(g.s.lo>c)c=g.s.lo;if(g.s.la<b)b=g.s.la;if(g.s.la>d)d=g.s.la;
      });
      box=order.length?[[a,b],[c,d]]:null;moved=false;frame();act=null;spy();
    }
    /* on the 3D map a pin stands on its own roof, not at street level behind the building in front */
    function perch(look){
      if(!map||!open3)return;
      marks.forEach(function(k){if(look&&!k._h){var b=block(map,k._at[0],k._at[1]);if(b)k._h=b.properties.h}var r=k._h&&map.getZoom()>=14?rise(map,k._at[0],k._at[1],k._h):[0,0];k.setOffset(r)});
    }
    function frame(dur){
      if(!map||!box)return;try{map.resize()}catch(e){}
      var el=q('.tr-map');if(el.clientWidth<40||el.clientHeight<40)return;
      if(box[0][0]===box[1][0]&&box[0][1]===box[1][1])map.jumpTo({center:box[0],zoom:15.5,bearing:BEAR,pitch:0});
      else map.fitBounds(box,{padding:Math.max(24,Math.min(56,Math.round(Math.min(el.clientWidth,el.clientHeight)/(open3?5:6)))),maxZoom:16,duration:dur||0,bearing:BEAR,pitch:0});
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
        if(s){map.easeTo({center:[s.lo,s.la],zoom:15.7,pitch:0,bearing:BEAR,duration:calm?0:1100});if(open3)glow(s)}}
      else{if(open3)lift(map,null);frame(calm?0:800)}
    }
    function glow(s){var tries=0,run=function(){if(act!==s.id||!map)return;if(!lift(map,s.lo,s.la)&&tries++<4)setTimeout(run,700)};map.once('idle',run);lift(map,s.lo,s.la)}
    function go(id){var el=ol.querySelector('.tr-card[data-id="'+id+'"]');if(!el)return;el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},1400)}
    function set(l){
      list=l;act=null;head();
      ol.innerHTML=list.length?(list.length>1?intro(list):'')+list.map(function(s,i){return card(s,i,o.edit,notes[s.id],list.length)}).join('')+(o.edit?'':closing()):'<li class="tr-empty"><b>No spaces in this list.</b>Every space was removed. Restore one or go back to the search.</li>';
      lazy();pins();spy();
      /* spaces rise into place as the reader reaches them */
      if(rev){rev.disconnect();rev=null}
    }
    function key(e){
      if(e.key==='Enter'&&e.target.getAttribute){if(e.target.getAttribute('data-go')){go(e.target.getAttribute('data-go'));return}if(e.target.hasAttribute('data-k')&&e.target.tagName!=='BUTTON')e.target.click()}}
    ol.addEventListener('click',function(e){var t=e.target;
      var row=t.closest&&t.closest('tr[data-go]');if(row){go(row.getAttribute('data-go'));return}
      var rp=t.closest&&t.closest('[data-rmph]');if(rp){if(o.onPhotoOff)o.onPhotoOff(rp.getAttribute('data-rmph'),rp.getAttribute('data-u'));return}
      if(t.hasAttribute('data-rm')){if(o.onRemove)o.onRemove(t.getAttribute('data-rm'));return}
      if(t.hasAttribute('data-ed')){var id=t.getAttribute('data-ed'),sp=list.filter(function(x){return x.id===id})[0],box=t.parentNode;
        box.innerHTML='<label>Bullet points, one per line<textarea rows="5"></textarea></label><button type="button" class="tr-rm" data-sv="'+esc(id)+'">Save</button><button type="button" class="tr-rm" data-cx>Cancel</button>';
        var ta=box.querySelector('textarea');ta.value=bullets(sp,notes[id]).join('\n');ta.focus();return}
      if(t.hasAttribute('data-sv')){var id2=t.getAttribute('data-sv'),val=t.parentNode.querySelector('textarea').value.split('\n').map(function(x){return x.trim()}).filter(Boolean).join('\n');
        notes[id2]=val;if(o.onNotes)o.onNotes(id2,val);var y=sc.scrollTop;set(list);sc.scrollTop=y;return}
      if(t.hasAttribute('data-cx')){var y2=sc.scrollTop;set(list);sc.scrollTop=y2;return}
      if(t.hasAttribute('data-mv')){var cm=t.closest('.tr-card').getAttribute('data-id');if(o.onMove)o.onMove(cm,+t.getAttribute('data-mv'));return}
      if(t.hasAttribute('data-k')){var c=t.closest('.tr-card'),s=list.filter(function(x){return x.id===c.getAttribute('data-id')})[0];if(s)light(s,+t.getAttribute('data-k'))}});
    sc.addEventListener('scroll',function(e){if(e.target===sc){if(!raf)raf=requestAnimationFrame(spy)}},true);
    if(o.edit&&o.onPhotos){
      ol.addEventListener('change',function(e){var id=e.target.getAttribute&&e.target.getAttribute('data-addph');if(id&&e.target.files.length)o.onPhotos(id,[].slice.call(e.target.files))});
      var over=function(e){var c=e.target.closest&&e.target.closest('.tr-card');[].forEach.call(ol.querySelectorAll('.tr-card.dropping'),function(x){if(x!==c)x.classList.remove('dropping')});return c};
      ol.addEventListener('dragover',function(e){if(!e.dataTransfer||[].indexOf.call(e.dataTransfer.types,'Files')<0)return;e.preventDefault();var c=over(e);if(c)c.classList.add('dropping')});
      ol.addEventListener('dragleave',function(e){if(!ol.contains(e.relatedTarget))over({target:document.body})});
      ol.addEventListener('drop',function(e){if(!e.dataTransfer||!e.dataTransfer.files.length)return;e.preventDefault();var c=over(e);if(c){c.classList.remove('dropping');o.onPhotos(c.getAttribute('data-id'),[].slice.call(e.dataTransfer.files))}});
    }
    q('.tr-hero').addEventListener('click',function(e){if(e.target.hasAttribute&&e.target.hasAttribute('data-pdf')){pdf();return}var b=e.target.closest&&e.target.closest('[data-go]');if(b)go(b.getAttribute('data-go'))});
    var size=function(){sc.style.setProperty('--tr-h',sc.clientHeight+'px');if(!sc.classList.contains('tr-printing'))[].forEach.call(sc.querySelectorAll('.tr-cov'),fit)},ro2=null;size();
    if(window.ResizeObserver){ro2=new ResizeObserver(size);ro2.observe(sc)}
    /* printing: one page for the cover, one per space, no map; every photo is loaded first */
    function paper(on){sc.classList.toggle('tr-printing',on);[].forEach.call(sc.querySelectorAll('.tr-cov'),function(el){fit(el);if(on)paint(el)});if(on)[].forEach.call(ol.querySelectorAll('[data-bg]'),show)}
    var pOn=function(){paper(true)},pOff=function(){paper(false)};window.addEventListener('beforeprint',pOn);window.addEventListener('afterprint',pOff);
    function pdf(){
      var b=q('[data-pdf]'),urls={};list.forEach(function(s){var sp=split(s);sp.ph.slice(0,3).concat(sp.pl.slice(0,2)).forEach(function(k){urls[sheet(s.g[k])]=1})});
      if(b){b.disabled=true;b.textContent='Preparing…'}
      Promise.all(Object.keys(urls).map(function(u){return new Promise(function(ok){var i=new Image();i.onload=i.onerror=ok;i.src=u})})).then(function(){if(b){b.disabled=false;b.textContent='Save as PDF'}window.print()});
    }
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
        var local={version:8,glyphs:gl,sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':tok('--map-water','#dfe3e6')}}]};
        var make=function(city){
          var m=new maplibregl.Map({container:q('.tr-map'),style:city?CITY:local,center:[-73.9855,40.7445],zoom:12.5,bearing:BEAR,minZoom:8,maxZoom:18.5,maxPitch:70,antialias:true,attributionControl:city?{compact:true}:false,dragRotate:city,pitchWithRotate:city}),up=false,timer=0;
          var back=function(){if(up||!city)return;up=true;clearTimeout(timer);try{m.remove()}catch(e){}q('.tr-map').innerHTML='';make(false)};
          if(city){timer=setTimeout(back,9000);m.on('error',back)}
          m.addControl(new maplibregl.NavigationControl({showCompass:city,visualizePitch:city}),'top-right');
          m.addControl(new maplibregl.ScaleControl({unit:'imperial'}),'bottom-right');
          m.once('style.load',function(){if(up)return;up=true;clearTimeout(timer);map=m;open3=city;if(city)tuneMap(m,true);else baseLayers(m,{land:land,streets:streets});mapReady=true;pins();if(city){m.on('move',function(){perch()});m.on('idle',function(){perch(true)})}});
          m.on('dragstart',function(){moved=true});m.on('zoomstart',function(e){if(e.originalEvent)moved=true});
          return m;
        };
        map=make(!!window.LOCUS_OPEN_MAP);
        if(window.ResizeObserver){ro=new ResizeObserver(function(){if(!moved&&!act)frame();else{try{map.resize()}catch(e){}}});ro.observe(q('.tr-map'))}
      }catch(e){map=null;q('.tr-mapwrap').innerHTML='<p class="tr-empty">The map could not be shown in this browser. The list still has every address.</p>'}
    }
    set(list);
    if(o.land)startMap(o.land,o.streets);
    return {set:set,head:head,map:startMap,destroy:function(){shut();window.removeEventListener('beforeprint',pOn);window.removeEventListener('afterprint',pOff);if(ro2)ro2.disconnect();if(cio)cio.disconnect();document.removeEventListener('keydown',key,true);if(io)io.disconnect();if(ro)ro.disconnect();try{map&&map.remove()}catch(e){}root.innerHTML=''}};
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
  return {mount:mount,encode:encode,decode:decode,bullets:bullets,split:split,cover:cover,covers:covers,light:light,lightOpen:function(){return !!LB},tuneMap:tuneMap,tall:tall,photo:photo,made:made,ico:ico,lift:lift,rise:rise,city:CITY};
})();
