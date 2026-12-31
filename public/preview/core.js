/* Locus client presentation, next version. One engine, three designs (data-d = a, b or c on <html>).
   Preview only: feedback and edited text stay in this browser; nothing is written to the database. */
(function(){
'use strict';
var DS=document.documentElement.getAttribute('data-d'),API=window.LOCUS_API,MK=window.LOCUS_MARKS||{hide:{},weak:{},best:[]};
var code=(location.pathname.match(/\/([a-z0-9]{16,40})\/?$/)||[])[1]||'',qs=new URLSearchParams(location.search);
var app=document.getElementById('app'),AG={n:'César Ripa',first:'César',t:'Associate Director',c:'Norman Bobrow & Co.',p:'(267) 690-8956',e:'cesar@normanbobrow.com'};
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
function esc(x){return String(x==null?'':x).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function mem(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||'null');localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
var CK='locus-preview:'+code,FK='locus-client:'+code;
var C=Object.assign({picks:[],needs:{}},mem(CK)||{}),FB=Object.assign({saved:{},st:{},co:{}},mem(FK)||{});
var LG=(qs.get('lang')||C.lang||'en')==='fr'?'fr':'en',clean=qs.get('clean')==='1';

/* ---------- words ---------- */
var T={en:{ov:'Overview',re:'Recommendations',pr:'Properties',map:'Map',cmp:'Compare',sv:'Saved',contact:'Contact César',pdf:'Download PDF',eyebrow:['New York City','Commercial real estate'],title:'Your next address.',
 lead:function(w){return 'A curated selection of commercial spaces'+(w?' prepared for '+w:'')+'.'},opp:function(n){return n+(n===1?' space':' spaces')},across:' across ',by:'Prepared by',explore:'Explore the collection',size:'Size',rent:'Asking rent',month:'Monthly rent',year:'Annual rent',psf:'per SF per year',mo:'a month',yr:'a year',ur:'Upon request',
 myrec:'My recommendations',labels:{pick:"César's selection",value:'Best value',tour:'Worth touring',ready:'Move-in ready',alt:'Alternative location'},from:'From César',needs:'Your requirements',needk:{hoods:'Neighborhoods',size:'Size',budget:'Monthly budget',term:'Lease term',move:'Target occupancy',type:'Property type',other:'Special requirements'},
 coll:'The collection',gal:'Gallery',list:'List',all:'All',area:'Neighborhood',addr:'Address',type:'Type',cond:'Condition',srt:'Sort by',s0:"César's order",s1:'Monthly rent',s2:'Rent per SF',s3:'Size',s4:'Neighborhood',filters:'Refine',clear:'Clear',find:'Search address or neighborhood',none:'Nothing matches those choices.',any:'Any',upto:'Up to ',save:'Save',saved:'Saved',compare:'Compare',comparing:'Comparing',open:'View space',
 high:'Highlights',details:'Details',floor:'Floor',lease:'Lease',term:'Term',avail:'Availability',plan:'Floor plan',loc:'Location',gmaps:'Open in Google Maps',prev:'Previous',next:'Next',back:'Back to the collection',tourq:'Request a tour',ask:'Ask César a question',asks:'Ask César',photos:function(n){return n+(n===1?' photo':' photos')},
 st:{yes:'Interested',maybe:'Maybe',no:'Not for us'},cmt:'Add a comment for César (optional)',short:'Your shortlist',shortnone:'Save a space and it will be kept here, on this device, for the next time you open the link.',selq:'Request a tour of my selection',selpdf:'PDF of my selection',
 cmph:'Compare side by side',cmpnone:'Choose up to four spaces to see their figures next to each other.',cmpadd:'Add a space',cmpsav:'Compare my saved spaces',exp:'Additional expenses',calc:'Calculated',quoted:'Quoted',basis:'Calculated figures use base rent only: annual rent per SF × SF ÷ 12. Rents may be quoted on different bases (gross, modified gross or net), so confirm what is included before comparing.',remove:'Remove',
 plate:'Photography upon request',misplaced:'Exact location to be confirmed',more:function(n){return n+' spaces at this address'},yourself:'Your details',name:'Your name',email:'Your email',when:'Dates and times that suit you',note:'Anything César should know (optional)',review:'Review my request',edit:'Change something',send:'Send request',rv:'Please check your request',sent:'Preview only: nothing was sent.',sent2:'When this design is live, César receives this request in Locus, linked to this presentation and these spaces.',close:'Close',like:'Shall we go and see some?',like2:'Save the spaces you like and I will arrange the visits.',toc:'Contents',summary:'Summary',locs:'Locations',approx:'approx.',subl:'Sublease',direct:'Direct',conds:{},types:{}},
fr:{ov:'Aperçu',re:'Recommandations',pr:'Espaces',map:'Carte',cmp:'Comparer',sv:'Sélection',contact:'Contacter César',pdf:'Télécharger le PDF',eyebrow:['New York','Immobilier commercial'],title:'Votre prochaine adresse.',
 lead:function(w){return 'Une sélection d’espaces commerciaux'+(w?' préparée pour '+w:'')+'.'},opp:function(n){return n+(n===1?' espace':' espaces')},across:' à ',by:'Préparé par',explore:'Découvrir la sélection',size:'Surface',rent:'Loyer demandé',month:'Loyer mensuel',year:'Loyer annuel',psf:'par SF par an',mo:'par mois',yr:'par an',ur:'Sur demande',
 myrec:'Mes recommandations',labels:{pick:'La sélection de César',value:'Meilleur rapport qualité-prix',tour:'À visiter',ready:'Prêt à occuper',alt:'Autre emplacement'},from:'Le mot de César',needs:'Vos critères',needk:{hoods:'Quartiers',size:'Surface',budget:'Budget mensuel',term:'Durée du bail',move:'Date d’occupation',type:'Type de bien',other:'Besoins particuliers'},
 coll:'La sélection',gal:'Galerie',list:'Liste',all:'Tous',area:'Quartier',addr:'Adresse',type:'Type',cond:'État',srt:'Trier par',s0:'Ordre de César',s1:'Loyer mensuel',s2:'Loyer par SF',s3:'Surface',s4:'Quartier',filters:'Affiner',clear:'Effacer',find:'Chercher une adresse ou un quartier',none:'Aucun espace ne correspond à ces choix.',any:'Tous',upto:'Jusqu’à ',save:'Garder',saved:'Gardé',compare:'Comparer',comparing:'Comparé',open:'Voir l’espace',
 high:'Points forts',details:'Détails',floor:'Étage',lease:'Bail',term:'Durée',avail:'Disponibilité',plan:'Plan',loc:'Emplacement',gmaps:'Ouvrir dans Google Maps',prev:'Précédent',next:'Suivant',back:'Retour à la sélection',tourq:'Demander une visite',ask:'Poser une question à César',asks:'Écrire à César',photos:function(n){return n+(n===1?' photo':' photos')},
 st:{yes:'Intéressé',maybe:'Peut-être',no:'Pas pour nous'},cmt:'Ajouter un commentaire pour César (facultatif)',short:'Votre sélection',shortnone:'Gardez un espace et il restera ici, sur cet appareil, pour votre prochaine visite.',selq:'Demander une visite de ma sélection',selpdf:'PDF de ma sélection',
 cmph:'Comparer côte à côte',cmpnone:'Choisissez jusqu’à quatre espaces pour comparer leurs chiffres.',cmpadd:'Ajouter un espace',cmpsav:'Comparer mes espaces gardés',exp:'Charges supplémentaires',calc:'Calculé',quoted:'Annoncé',basis:'Les chiffres calculés portent sur le loyer de base : loyer annuel par SF × SF ÷ 12. Les loyers peuvent être annoncés sur des bases différentes (brut, brut modifié ou net) ; vérifiez ce qui est inclus avant de comparer.',remove:'Retirer',
 plate:'Photos sur demande',misplaced:'Emplacement exact à confirmer',more:function(n){return n+' espaces à cette adresse'},yourself:'Vos coordonnées',name:'Votre nom',email:'Votre e-mail',when:'Dates et heures qui vous conviennent',note:'Ce que César doit savoir (facultatif)',review:'Vérifier ma demande',edit:'Modifier',send:'Envoyer la demande',rv:'Merci de vérifier votre demande',sent:'Aperçu seulement : rien n’a été envoyé.',sent2:'Une fois ce design en ligne, César recevra cette demande dans Locus, liée à cette présentation et à ces espaces.',close:'Fermer',like:'On va en voir quelques-uns ?',like2:'Gardez ceux qui vous plaisent et j’organise les visites.',toc:'Sommaire',summary:'Résumé',locs:'Emplacements',approx:'env.',subl:'Sous-location',direct:'Bail direct',
 conds:{'Pre-built':'Aménagé','White box':'White box','Raw':'Brut','Turnkey':'Clé en main','Pre-existing':'Aménagement existant','2nd generation':'Seconde main','Under construction':'En travaux','Core and shell':'Brut de béton'},types:{Office:'Bureau',Retail:'Commerce',Warehouse:'Entrepôt',Medical:'Médical'}}}[LG];
var LOC=LG==='fr'?'fr-FR':'en-US',num=function(n){return Math.round(n).toLocaleString(LOC)},usd=function(n){return LG==='fr'?num(n)+' $':'$'+num(n)};
var fl=function(f){if(!f||LG!=='fr')return f||'';return f.replace(/Ground Floor/i,'Rez-de-chaussée').replace(/\b1st Floor/i,'1er étage').replace(/\b(\d+)(?:nd|rd|th) Floor/i,'$1e étage').replace(/Suite/i,'Local')};

/* ---------- data: tidy without changing facts, and note what a broker should check ---------- */
var flags=[],flag=function(s,m,k){flags.push({n:s.n,a:s.a,m:m,k:k||''})};
var MONEY=/\$\s?\d|\b\d[\d,.]*\s?(?:r?sf\b|rsf|sq\.?\s?f|square f)/i,PERSON=/\b(je sais que|vous recherch|vous cherch|je pense|que vous le consid|you also have|as (?:you requested|discussed)|we discussed|let me know|i (?:think|know|would)|your (?:budget|requirement|search)|call me|email me)/i,PHONE=/\(?\b\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b|\S+@\S+\.\w/;
var FR=/\b(le|la|les|des|une?|est|dans|pour|avec|sur|et|quartier|situ[ée]e?|emplacement|rue|très|à)\b/gi,isFr=function(x){return (x.match(FR)||[]).length>=2&&/[éèàêç’]|\b(les|des|une|dans|avec)\b/i.test(x)};
function points(s,x){
  var raw=(s.n0!=null?s.n0.split('\n'):(s.d||'').split(/\s*•\s*/)).map(function(t){return t.replace(/^[-–•\s]+/,'').trim()}).filter(Boolean),o=[],broken=0,hid=0,priv=0,fr=0;
  raw.forEach(function(t){var p=o.length&&o[o.length-1];if(p&&(/^[a-zà-ÿ]/.test(t)||/(?:,|\b(?:and|or|of|the|with|for|et|de|la|les))$/i.test(p))){o[o.length-1]=p+' '+t;broken++}else o.push(t)});
  o=o.filter(function(t){if(PERSON.test(t)||PHONE.test(t)){priv++;return false}if(s.n0==null&&MONEY.test(t)){hid++;return false}if(LG==='en'&&isFr(t)){fr++;return false}return true})
   .map(function(t){return t.charAt(0).toUpperCase()+t.slice(1).replace(/\.$/,'')});
  if(broken)flag(x,'Sentence split across bullets. Joined here; the saved text is unchanged.','text');
  if(priv)flag(x,'A personal note to someone (or contact details) is in the listing text. Hidden here, still in the listing.','private');
  if(fr)flag(x,'French text in an English presentation. Hidden here.','language');
  return o;
}
function tidy(d){
  var L=(d.spaces||[]).map(function(s,i){
    var x={n:i+1,id:s.id,a:String(s.a||'').replace(/\bave\b\.?$/i,'Ave').replace(/\bst\b\.?$/i,'St'),f:s.s||'',ar:s.ar||s.bo||'',bo:s.bo||'',sf:s.sf!=null?+s.sf:null,ty:s.ty||'',cd:s.cd||'',lt:s.lt||'',la:s.la,lo:s.lo};s.n0=s.n;
    var own=(s.p||[]).map(Tour.photo).filter(Boolean),g=own.concat((s.g||[]).map(function(p){var k=String(p[0]).match(/(\d+)\.jpg$/);return [k?+k[1]:0,p[1],p[2],p[3],p[4]]})),P=window.LOCUS_PLANS||{},key=function(p){return p[0]+'-'+p[1]};
    x.pl=g.filter(function(p){return P[key(p)]});var ph=g.filter(function(p){return !P[key(p)]}),sg=ph.filter(function(p){return MK.hide[key(p)]});
    if(sg.length)flag(x,'A photo shows a leasing sign or another broker’s phone number. Hidden here.','photo');
    ph=ph.filter(function(p){return !MK.hide[key(p)]});x.ph=ph.filter(function(p){return !MK.weak[key(p)]}).concat(ph.filter(function(p){return MK.weak[key(p)]}));x.weak=x.ph.length&&MK.weak[key(x.ph[0])];
    var r=s.r!=null?+s.r:null,mo=s.mo!=null?+s.mo:null;
    if(r!=null&&x.sf){var c=r*x.sf/12;x.r=r;if(mo!=null&&Math.abs(c-mo)/mo>0.06){x.mo=mo;x.mq=1;flag(x,'Rent per SF and monthly rent do not agree: '+usd(c)+' calculated, '+usd(mo)+' on file.','rent')}else x.mo=mo!=null?mo:c}
    else if(r!=null){x.r=r;if(mo!=null){x.mo=mo;x.mq=1}}else if(mo!=null){x.mo=mo;x.mq=1;if(x.sf){x.r=mo*12/x.sf;x.rc=1}}
    x.hi=points(s,x);
    if(x.sf==null&&x.mo==null&&x.r==null)flag(x,'No size and no rent.','missing');else if(x.sf==null)flag(x,'Size missing.','missing');else if(x.mo==null&&x.r==null)flag(x,'Rent missing.','missing');
    if(!x.ph.length)flag(x,'No usable photo.','missing');if(!x.f)flag(x,'Floor or suite missing.','missing');
    return x});
  L.forEach(function(a,i){L.slice(i+1).forEach(function(b){if(a.a===b.a&&((a.sf&&b.sf&&Math.abs(a.sf-b.sf)/a.sf<.03)||((!a.sf||!b.sf)&&a.mo&&b.mo&&Math.abs(a.mo-b.mo)/a.mo<.03)))flag(b,'Looks like the same space as number '+a.n+'. Both kept; please confirm.','duplicate')})});
  return L;
}
/* a pin far from its own neighborhood is not drawn */
var geoOK=null;
function geo(){return geoOK||(geoOK=fetch('hoods.json').then(function(r){return r.json()}).then(function(h){
  var H={};h.features.forEach(function(f){var c=[];(function w(a){typeof a[0]==='number'?c.push(a):a.forEach(w)})(f.geometry.coordinates);H[f.properties.n]=c});
  ALL.forEach(function(s){var c=H[s.ar];if(s.la==null){s.bad=1;return}if(!c)return;var d=Math.min.apply(null,c.map(function(p){return Math.hypot((p[0]-s.lo)*84.3,(p[1]-s.la)*111)}));if(d>1.6){s.bad=1;flag(s,'The map location is '+d.toFixed(1)+' km from '+s.ar+'. Not drawn on the map.','map')}});
 }).catch(function(){}))}

/* ---------- photos ---------- */
var CELL=480,src=function(p){return typeof p[0]==='string'?p[0]:'g/'+('00'+p[0]).slice(-3)+'.jpg'};
function px(p,cls,label,eager){return '<i class="px '+(cls||'')+'" role="img" aria-label="'+esc(label||'')+'" data-p="'+esc(p.join('|'))+'"'+(eager?' data-e':'')+'></i>'}
function put(el){var p=el.dataset.p.split('|'),u=isNaN(p[0])?p[0]:+p[0],W=el.clientWidth,H=el.clientHeight,w=+p[2],r=+p[1],s=+p[4];if(!W||!H)return;var k=el.classList.contains('fitin')?Math.min(W/w,H/CELL):Math.max(W/w,H/CELL);
  if(k*w>W-1||!el.classList.contains('fitin'))k=Math.max(k,W/w>k&&!el.classList.contains('fitin')?W/w:k);
  el.style.backgroundImage='url("'+src([u])+'")';el.style.backgroundSize=(s*k).toFixed(1)+'px auto';el.style.backgroundPosition=((W-w*k)/2).toFixed(1)+'px '+(-r*CELL*k+(H-CELL*k)/2).toFixed(1)+'px'}
var near=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){near.unobserve(e.target);e.target._on=1;put(e.target)}})},{rootMargin:'500px'}),sized=new ResizeObserver(function(es){es.forEach(function(e){if(e.target._on)put(e.target)})});
function shots(r){$$('.px',r).forEach(function(e){if(e._w)return;e._w=1;sized.observe(e);if(e.hasAttribute('data-e')){e._on=1;put(e)}else near.observe(e)})}
function plate(s){return '<span class="plate"><b>'+esc(s.a)+'</b><em>'+esc(s.ar)+'</em></span>'}
function lead(s,eager){return s.ph.length?px(s.ph[0],'',s.a,eager):plate(s)}

/* ---------- figures ---------- */
function size(s){return s.sf?num(s.sf)+' SF':T.ur}
function psf(s){return s.r!=null?(s.rc?'≈ ':'')+(LG==='fr'?num(s.r)+' $':'$'+num(s.r)):T.ur}
function mon(s){return s.mo!=null?usd(s.mo):T.ur}
function place(s){return [fl(s.f),s.ar].filter(Boolean).join(', ')}
function rng(k,f){var v=LIST.map(function(s){return s[k]}).filter(function(x){return x!=null});if(!v.length)return '';var a=Math.min.apply(null,v),b=Math.max.apply(null,v);return a===b?f(a):f(a)+(LG==='fr'?' à ':' to ')+f(b)}
function areas(){var c={};LIST.forEach(function(s){if(s.ar)c[s.ar]=(c[s.ar]||0)+1});return Object.keys(c).sort(function(a,b){return c[b]-c[a]})}
function where(){var a=areas(),b=uniq('bo');if(a.length<=2)return a.join(LG==='fr'?' et ':' and ');return b.length&&b.length<3?b.join(LG==='fr'?' et ':' and '):'New York'}
function who(){return String(META.company||META.client||'').trim()}
function heading(){var t=(C.title||'').trim();if(t)return t;t=(META.title||'').trim();return !t||/^\d+ areas?$/i.test(t)||/^available spaces$/i.test(t)||/^master list/i.test(t)?T.title:t}

/* ---------- the page ---------- */
var META={},ALL=[],LIST=[],CMP=[],V={view:DS==='b'?'list':'gallery',area:'',ty:'',cd:'',sf:'',mo:'',ps:'',so:'0',q:'',shown:24},by=function(id){return LIST.filter(function(s){return s.id===id})[0]};
var big=function(){return LIST.length>=6};
function coverPhoto(){
  if(C.cover==='none')return null;var f=function(t){for(var i=0;i<LIST.length;i++)for(var j=0;j<LIST[i].ph.length;j++)if(t(LIST[i].ph[j],LIST[i]))return {s:LIST[i],p:LIST[i].ph[j]};return null};
  return (C.cover&&f(function(p){return p[0]+'-'+p[1]===C.cover}))||f(function(p){return typeof p[0]==='string'})||MK.best.reduce(function(a,k){return a||f(function(p){return p[0]+'-'+p[1]===k})},null)||f(function(p,s){return !MK.weak[p[0]+'-'+p[1]]&&s.ty==='Office'})||f(function(p){return !MK.weak[p[0]+'-'+p[1]]});
}
function picks(){return C.picks.map(function(p){var s=by(p.id);return s&&{s:s,l:p.l,t:p.t}}).filter(Boolean)}
function acts(s,big){return '<span class="acts"><button type="button" class="sv'+(FB.saved[s.id]?' on':'')+'" data-sv="'+s.id+'" aria-pressed="'+!!FB.saved[s.id]+'">'+(FB.saved[s.id]?T.saved:T.save)+'</button>'+(LIST.length>1?'<button type="button" class="cp'+(CMP.indexOf(s.id)>=0?' on':'')+'" data-cp="'+s.id+'" aria-pressed="'+(CMP.indexOf(s.id)>=0)+'">'+(CMP.indexOf(s.id)>=0?T.comparing:T.compare)+'</button>':'')+'</span>'}
function navHTML(){
  var it=[['top',T.ov],picks().length&&['rec',T.re],LIST.length>1&&['col',T.pr],['map',T.map],LIST.length>1&&['cmp',T.cmp],['sav',T.sv]].filter(Boolean);
  return '<nav class="nav" aria-label="Sections"><a class="nm" href="#top" data-go="top">'+esc(AG.c)+'</a><div class="nl">'+it.map(function(x){return '<a href="#'+x[0]+'" data-go="'+x[0]+'">'+x[1]+(x[0]==='sav'?'<b class="ct"></b>':'')+'</a>'}).join('')+'</div><div class="nr"><button type="button" data-pdf>'+T.pdf+'</button><a href="mailto:'+AG.e+'">'+T.contact+'</a></div></nav>'+
   '<nav class="dock" aria-label="Main">'+[['top',T.ov],['col',T.pr],['map',T.map],['sav',T.sv]].map(function(x){return '<a href="#'+x[0]+'" data-go="'+x[0]+'">'+x[1]+(x[0]==='sav'?'<b class="ct"></b>':'')+'</a>'}).join('')+'<a href="tel:'+AG.p.replace(/\D/g,'')+'">César</a></nav>';
}
function coverHTML(){
  var c=coverPhoto(),w=who(),facts=[[T.pr,String(LIST.length)],[T.size,rng('sf',function(v){return num(v)})&&rng('sf',function(v){return num(v)})+' SF'],[T.month,rng('mo',usd)],[LG==='fr'?'Date':'Date',new Date().toLocaleDateString(LOC,{month:'long',year:'numeric'})]].filter(function(f){return f[1]});
  if(LIST.length===1){var s=LIST[0];facts=[[T.size,size(s)],[T.rent,s.r!=null?psf(s)+' '+T.psf:T.ur],[T.month,mon(s)]]}
  var lg=/^https:/.test(META.logo||'')||/^[a-z0-9-]{1,40}$/.test(META.logo||'')?'<img class="lg" alt="" src="'+esc(/^https:/.test(META.logo)?META.logo:'logos/'+META.logo+'.png')+'">':'';
  return '<header class="cv'+(c?'':' nophoto')+'" id="top"><div class="cvt">'+lg+'<p class="eb">'+T.eyebrow.join('<br>')+'</p><h1>'+esc(LIST.length===1&&!C.title?LIST[0].a:heading())+'</h1><p class="ld">'+esc(C.sub||T.lead(w))+'</p><p class="op">'+T.opp(LIST.length)+(LIST.length>1?T.across:LG==='fr'?', ':' in ')+esc(where())+'.</p>'+
   '<dl class="fx">'+facts.map(function(f){return '<div><dt>'+f[0]+'</dt><dd>'+esc(f[1])+'</dd></div>'}).join('')+'</dl><p class="pb">'+T.by+' <b>'+esc(AG.n)+'</b><br>'+esc(AG.c)+'</p><a class="go" href="#col" data-go="col">'+T.explore+'</a></div>'+
   (DS==='b'?'<div class="cvm" id="cvm" aria-label="'+T.map+'"></div>':c?'<figure class="cvp">'+px(c.p,'',c.s.a,true)+'<figcaption>'+esc(c.s.a)+', '+esc(c.s.ar)+'</figcaption></figure>':'')+'</header>';
}
function introHTML(){
  var n=C.needs||{},k=Object.keys(T.needk).filter(function(x){return (n[x]||'').trim()});if(!(C.intro||'').trim()&&!k.length)return '';
  return '<section class="intro">'+(C.intro?'<div class="letter">'+C.intro.trim().split(/\n+/).map(function(p){return '<p>'+esc(p)+'</p>'}).join('')+'<p class="sig">'+esc(AG.n)+'</p></div>':'')+(k.length?'<div class="needs"><h2>'+T.needs+'</h2><dl>'+k.map(function(x){return '<div><dt>'+T.needk[x]+'</dt><dd>'+esc(n[x])+'</dd></div>'}).join('')+'</dl></div>':'')+'</section>';
}
function recHTML(){
  var p=picks();if(!p.length)return '';
  return '<section class="rec" id="rec"><h2>'+T.myrec+'</h2>'+p.map(function(r,i){var s=r.s;return '<article class="rc" data-hov="'+s.id+'"><button type="button" class="ph" data-open="'+s.id+'" aria-label="'+esc(s.a+' '+s.ar)+'">'+lead(s,i===0)+'</button><div class="rt">'+(r.l&&T.labels[r.l]?'<p class="tag">'+esc(T.labels[r.l])+'</p>':'')+'<h3><button type="button" data-open="'+s.id+'">'+esc(s.a)+'</button></h3><p class="pl">'+esc(place(s))+'</p>'+(r.t?'<blockquote><span>'+T.from+'</span>'+esc(r.t)+'</blockquote>':'')+'<p class="fg">'+[s.sf&&size(s),s.mo!=null&&mon(s)+' '+T.mo].filter(Boolean).join('<i></i>')+'</p>'+acts(s)+'</div></article>'}).join('')+'</section>';
}
function result(){
  var q=V.q.toLowerCase().trim(),o=LIST.filter(function(s){return (!V.area||s.ar===V.area)&&(!V.ty||s.ty===V.ty)&&(!V.cd||s.cd===V.cd)&&(!V.sf||(s.sf&&s.sf<=+V.sf))&&(!V.mo||(s.mo!=null&&s.mo<=+V.mo))&&(!V.ps||(s.r!=null&&s.r<=+V.ps))&&(!q||(s.a+' '+s.ar+' '+s.f).toLowerCase().indexOf(q)>=0)});
  var k={1:'mo',2:'r',3:'sf'}[V.so];if(k)o=o.slice().sort(function(a,b){return (a[k]==null?1e12:a[k])-(b[k]==null?1e12:b[k])||a.n-b.n});else if(V.so==='4')o=o.slice().sort(function(a,b){return a.ar.localeCompare(b.ar)||a.n-b.n});return o;
}
function card(s,i){return '<article class="cd'+(s.ph.length?'':' np')+'" data-hov="'+s.id+'" data-id="'+s.id+'"><button type="button" class="ph" data-open="'+s.id+'" aria-label="'+esc(s.a+' '+s.ar)+'">'+lead(s)+'</button><div class="ct1"><span class="no">'+s.n+'</span><div class="ad"><h3><button type="button" data-open="'+s.id+'">'+esc(s.a)+'</button></h3><p>'+esc(place(s))+'</p></div><div class="mn"><b class="'+u(mon(s))+'">'+mon(s)+'</b>'+(s.mo!=null?'<span>'+T.mo+'</span>':'')+'</div></div><p class="sm"><span>'+(s.sf?size(s):T.size+': '+T.ur)+'</span>'+(s.r!=null?'<span>'+psf(s)+' '+T.psf+'</span>':'')+'</p>'+acts(s)+'</article>'}
function u(v){return v===T.ur?' ur':''}
function row(s){return '<div class="rw" data-hov="'+s.id+'" data-id="'+s.id+'"><span class="no">'+s.n+'</span><button type="button" class="th" data-open="'+s.id+'" tabindex="-1" aria-hidden="true">'+(s.ph.length?px(s.ph[0],'',''):'<span class="plate"></span>')+'</button><div class="ad"><button type="button" data-open="'+s.id+'">'+esc(s.a)+'</button><span>'+esc(s.ar)+'</span></div><span class="c f">'+esc(fl(s.f)||T.ur)+'</span><span class="c z'+u(size(s))+'">'+size(s)+'</span><span class="c p'+u(psf(s))+'">'+psf(s)+'</span><span class="c m'+u(mon(s))+'">'+mon(s)+'</span>'+acts(s)+'</div>'}
function opts(k,lab,vals,f){return '<label><span>'+lab+'</span><select data-f="'+k+'"><option value="">'+T.any+'</option>'+vals.map(function(v){return '<option value="'+esc(v)+'"'+(String(V[k])===String(v)?' selected':'')+'>'+esc(f?f(v):v)+'</option>'}).join('')+'</select></label>'}
function uniq(k){var o=[];LIST.forEach(function(s){if(s[k]&&o.indexOf(s[k])<0)o.push(s[k])});return o.sort()}
function bands(k,arr){var v=LIST.map(function(s){return s[k]}).filter(function(x){return x!=null});var mx=Math.max.apply(null,v),mn=Math.min.apply(null,v);return arr.filter(function(b){return b>mn&&b<mx})}
function colHTML(){
  if(LIST.length===1)return '';
  var u=function(k){var a=uniq(k);return a.length>1?a:null},fs=[u('ar')&&opts('area',T.area,u('ar')),u('ty')&&opts('ty',T.type,u('ty'),function(v){return T.types[v]||v}),bands('sf',[1000,2000,3000,5000,10000,20000]).length&&opts('sf',T.size,bands('sf',[1000,2000,3000,5000,10000,20000]),function(v){return T.upto+num(v)+' SF'}),bands('mo',[5000,10000,15000,20000,30000,50000,100000]).length&&opts('mo',T.month,bands('mo',[5000,10000,15000,20000,30000,50000,100000]),function(v){return T.upto+usd(v)}),bands('r',[40,60,80,100,150,200]).length&&opts('ps',T.s2,bands('r',[40,60,80,100,150,200]),function(v){return T.upto+usd(v)}),u('cd')&&opts('cd',T.cond,u('cd'),function(v){return T.conds[v]||v})].filter(Boolean);
  return '<section class="col" id="col"><div class="ch"><h2>'+T.coll+'</h2><div class="vw" role="group" aria-label="View">'+[['gallery',T.gal],['list',T.list],['map',T.map]].map(function(v){return '<button type="button" data-vw="'+v[0]+'">'+v[1]+'</button>'}).join('')+'</div>'+
   '<label class="so"><span>'+T.srt+'</span><select data-f="so">'+[T.s0,T.s1,T.s2,T.s3,T.s4].map(function(x,i){return '<option value="'+i+'">'+x+'</option>'}).join('')+'</select></label></div>'+
   (big()?'<details class="fl"'+(DS==='b'&&LIST.length>15&&innerWidth>900?' open':'')+'><summary>'+T.filters+'</summary><div class="fr">'+(LIST.length>15?'<label class="fq"><span>'+T.find+'</span><input type="search" data-f="q"></label>':'')+fs.join('')+'<button type="button" class="tx" data-clear>'+T.clear+'</button></div></details>':'')+'<p class="rn" aria-live="polite"></p><div id="res"></div></section>';
}
function results(){
  var el=$('#res');if(!el)return;var o=result();$$('[data-vw]').forEach(function(b){var on=b.dataset.vw===V.view;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  $('.rn').textContent=o.length===LIST.length?'':o.length+' / '+LIST.length;
  if(!o.length){el.className='';el.innerHTML='<p class="nil">'+T.none+' <button type="button" class="tx" data-clear>'+T.clear+'</button></p>';return}
  if(V.view==='map'){el.className='mv';el.innerHTML='<div class="ml">'+o.map(function(s){return '<button type="button" class="mr" data-pin="'+s.id+'" data-hov="'+s.id+'"><span class="no">'+s.n+'</span><span><b>'+esc(s.a)+'</b><em>'+esc(s.bad?T.misplaced:place(s))+'</em></span><span class="m">'+mon(s)+'</span></button>'}).join('')+'</div><div class="mb"><div id="mp"></div><div class="mc" hidden></div></div>';city('mp',o,true);return}
  var part=o.slice(0,V.shown);el.className=V.view==='list'?'lv':'gv';
  el.innerHTML=(V.view==='list'?'<div class="rw hd" aria-hidden="true"><span></span><span></span><span>'+T.addr+'</span><span class="c f">'+T.floor+'</span><span class="c z">'+T.size+'</span><span class="c p">'+T.psf+'</span><span class="c m">'+T.month+'</span><span></span></div>'+part.map(row).join(''):part.map(card).join(''))+(o.length>part.length?'<div class="more"></div>':'');shots(el);
  var m=$('.more',el);if(m)new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){ob.disconnect();V.shown+=24;grow(o)}},{rootMargin:'900px'}).observe(m);
}
function grow(o){var el=$('#res'),have=$$('[data-id]',el).length,next=o.slice(have,V.shown),m=$('.more',el);if(!m)return;m.insertAdjacentHTML('beforebegin',next.map(V.view==='list'?row:card).join(''));shots(el);if(V.shown<o.length)new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){ob.disconnect();V.shown+=24;grow(o)}},{rootMargin:'900px'}).observe(m);else m.remove()}

/* ---------- compare, shortlist ---------- */
function cmpTable(a){
  var R=[[T.area,function(s){return esc(s.ar)}],[T.floor,function(s){return esc(fl(s.f))||T.ur}],[T.size,size],[T.rent+' '+T.psf,function(s){return psf(s)+(s.r!=null?'<em>'+(s.rc?T.calc:T.quoted)+'</em>':'')}],[T.month,function(s){return mon(s)+(s.mo!=null?'<em>'+(s.mq?T.quoted:T.calc)+'</em>':'')}],[T.year,function(s){return s.mo!=null?usd(s.mo*12)+'<em>'+T.calc+'</em>':T.ur}],[T.lease,function(s){return s.lt?(s.lt==='Sublease'?T.subl:T.direct):T.ur}],[T.exp,function(){return T.ur}],[T.avail,function(){return T.ur}],[T.cond,function(s){return s.cd?esc(T.conds[s.cd]||s.cd):T.ur}],[T.term,function(){return T.ur}]];
  return '<div class="tw"><table class="ctb"><thead><tr><td></td>'+a.map(function(s){return '<th scope="col"><button type="button" class="ph" data-open="'+s.id+'" aria-label="'+esc(s.a)+'">'+lead(s)+'</button><b>'+esc(s.a)+'</b><button type="button" class="tx" data-cp="'+s.id+'">'+T.remove+'</button></th>'}).join('')+'</tr></thead><tbody>'+R.map(function(r){return '<tr><th scope="row">'+r[0]+'</th>'+a.map(function(s){var v=r[1](s);return '<td'+(v===T.ur?' class="ur"':'')+'>'+v+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div><p class="basis">'+T.basis+'</p>';
}
function cmpHTML(){var el=$('#cmp');if(!el)return;var a=CMP.map(by).filter(Boolean),sv=saved();
  el.innerHTML='<h2>'+T.cmph+'</h2>'+(a.length?cmpTable(a):'<p class="nil">'+T.cmpnone+'</p>')+'<div class="ca">'+(a.length<4?'<label><span>'+T.cmpadd+'</span><select data-addcmp><option value="">'+T.cmpadd+'</option>'+LIST.filter(function(s){return CMP.indexOf(s.id)<0}).map(function(s){return '<option value="'+s.id+'">'+s.n+'. '+esc(s.a)+(s.f?', '+esc(fl(s.f)):'')+'</option>'}).join('')+'</select></label>':'')+(sv.length>1?'<button type="button" class="tx" data-cmpsv>'+T.cmpsav+'</button>':'')+'</div>';shots(el)}
function saved(){return LIST.filter(function(s){return FB.saved[s.id]})}
function fbHTML(s){return '<div class="fb" data-fb="'+s.id+'"><div role="group" aria-label="'+T.sv+'">'+['yes','maybe','no'].map(function(k){return '<button type="button" data-st="'+k+'" aria-pressed="'+(FB.st[s.id]===k)+'" class="'+(FB.st[s.id]===k?'on':'')+'">'+T.st[k]+'</button>'}).join('')+'</div><textarea rows="1" data-co placeholder="'+T.cmt+'" aria-label="'+T.cmt+'">'+esc(FB.co[s.id]||'')+'</textarea></div>'}
function savHTML(){var el=$('#sav');if(!el)return;var a=saved();
  el.innerHTML='<h2>'+T.short+'</h2>'+(a.length?'<div class="sl">'+a.map(function(s){return '<article class="si"><button type="button" class="ph" data-open="'+s.id+'" aria-label="'+esc(s.a)+'">'+lead(s)+'</button><div><h3><button type="button" data-open="'+s.id+'">'+esc(s.a)+'</button></h3><p>'+esc(place(s))+'</p><p class="fg">'+[size(s),mon(s)+(s.mo!=null?' '+T.mo:'')].join('<i></i>')+'</p>'+fbHTML(s)+'</div><button type="button" class="tx" data-sv="'+s.id+'">'+T.remove+'</button></article>'}).join('')+'</div><div class="sa"><button type="button" class="go" data-tour="*">'+T.selq+'</button><button type="button" class="tx" data-pdf="sel">'+T.selpdf+'</button></div>':'<p class="nil">'+T.shortnone+'</p>');shots(el);
  $$('.ct').forEach(function(c){c.textContent=a.length||''});var b=$('.tray');b.classList.toggle('on',a.length>0);b.innerHTML='<a href="#sav" data-go="sav">'+a.length+' '+T.saved.toLowerCase()+'</a><button type="button" data-tour="*">'+T.selq+'</button>'}
function sync(id){$$('[data-sv="'+id+'"]').forEach(function(b){if(b.classList.contains('tx'))return;var on=!!FB.saved[id];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?T.saved:T.save});$$('[data-cp="'+id+'"]').forEach(function(b){if(b.classList.contains('tx'))return;var on=CMP.indexOf(id)>=0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);b.textContent=on?T.comparing:T.compare})}
function save(id,on){if(on===false||(on==null&&FB.saved[id]))delete FB.saved[id];else FB.saved[id]=1;mem(FK,FB);savHTML();cmpHTML();sync(id)}
function endHTML(){return '<footer class="end"><h2>'+T.like+'</h2><p>'+T.like2+'</p><address><b>'+esc(AG.n)+'</b><span>'+esc(AG.t)+', '+esc(AG.c)+'</span><a href="tel:'+AG.p.replace(/\D/g,'')+'">'+AG.p+'</a><a href="mailto:'+AG.e+'">'+AG.e+'</a></address></footer>'}

/* ---------- map ---------- */
var libs=null,PAL={a:{land:'#efece6',water:'#d5dad9',park:'#e0e4d8',road:'#fbfaf8',edge:'#e3dfd7',txt:'#857e75',bld:'#e7e3db'},b:{land:'#eef0f3',water:'#cfd9e4',park:'#dde6dc',road:'#ffffff',edge:'#dfe3e9',txt:'#5b6675',bld:'#e2e6eb'},c:{land:'#e9e9e7',water:'#d3d6d8',park:'#dcdfd9',road:'#f7f7f6',edge:'#dcdcd9',txt:'#6f6f6c',bld:'#dfdfdc'}}[DS];
function lib(){return libs||(libs=new Promise(function(ok,no){var l=document.createElement('link');l.rel='stylesheet';l.href='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css';document.head.appendChild(l);var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)}))}
function tint(m){Tour.tuneMap(m,true);var P=function(i,k,v){try{m.setPaintProperty(i,k,v)}catch(e){}};m.getStyle().layers.forEach(function(l){var s=l['source-layer'],i=l.id;if(l.type==='background')P(i,'background-color',PAL.land);else if(s==='water'&&l.type==='fill')P(i,'fill-color',PAL.water);else if(l.type==='fill'&&/park|grass|wood/.test(i))P(i,'fill-color',PAL.park);else if(s==='transportation'&&l.type==='line')P(i,'line-color',/casing/.test(i)?PAL.edge:PAL.road);else if(s==='building'&&l.type==='fill'){P(i,'fill-color',PAL.bld);P(i,'fill-outline-color',PAL.edge)}else if(l.type==='symbol')P(i,'text-color',PAL.txt)})}
var MAPS={};
function city(id,list,full){
  var el=document.getElementById(id);if(!el)return;var old=MAPS[id];if(old){try{old.m&&old.m.remove()}catch(e){}}var me=MAPS[id]={list:list,mk:[]};
  Promise.all([lib(),geo()]).then(function(){
    if(MAPS[id]!==me||!document.contains(el))return;var ok=list.filter(function(s){return !s.bad&&s.la!=null});if(!ok.length){el.innerHTML='<p class="nil">'+T.misplaced+'</p>';return}
    var b=new maplibregl.LngLatBounds();ok.forEach(function(s){b.extend([s.lo,s.la])});
    var m=me.m=new maplibregl.Map({container:el,style:Tour.city,bounds:b,fitBoundsOptions:{padding:full?70:60,maxZoom:15.4},bearing:ok.length>1?0:0,attributionControl:{compact:true},cooperativeGestures:!full||innerWidth<900,dragRotate:false,pitchWithRotate:false,preserveDrawingBuffer:true});
    m.touchZoomRotate.disableRotation();m.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');m.on('style.load',function(){tint(m)});
    var draw=function(){me.mk.forEach(function(x){x.k.remove()});me.mk=[];var g=[];ok.forEach(function(s){var p=m.project([s.lo,s.la]),h=g.filter(function(c){return Math.hypot(c.p.x-p.x,c.p.y-p.y)<34})[0];if(h)h.s.push(s);else g.push({p:p,s:[s]})});
      g.forEach(function(c){var e=document.createElement('button');e.type='button';e.className='pn'+(c.s.length>1?' gp':'')+(c.s.some(function(s){return FB.saved[s.id]})?' sv':'');e.textContent=c.s.length<4?c.s.map(function(s){return s.n}).join(', '):T.opp(c.s.length);e.setAttribute('aria-label',c.s.map(function(s){return s.a}).join(', '));e._ids=c.s.map(function(s){return s.id});
        e.addEventListener('click',function(ev){ev.stopPropagation();var one=c.s.every(function(s){return Math.abs(s.la-c.s[0].la)<2e-5&&Math.abs(s.lo-c.s[0].lo)<2e-5});if(!one&&m.getZoom()<16.5){var bb=new maplibregl.LngLatBounds();c.s.forEach(function(s){bb.extend([s.lo,s.la])});m.fitBounds(bb,{padding:110,maxZoom:17,duration:rm()?0:350})}else full?peek(c.s,e):open(c.s[0].id)});
        var lo=0,la=0;c.s.forEach(function(s){lo+=s.lo;la+=s.la});me.mk.push({e:e,k:new maplibregl.Marker({element:e}).setLngLat([lo/c.s.length,la/c.s.length]).addTo(m)})})};
    m.on('load',draw);m.on('zoomend',draw);m.on('click',function(){var c=$('.mc');if(c)c.hidden=true;$$('.pn.on').forEach(function(x){x.classList.remove('on')})});setTimeout(function(){if(!me.mk.length)draw()},1500);
  }).catch(function(){el.innerHTML='<p class="nil">'+T.gmaps+'</p>'});
}
function peek(a,e){$$('.pn.on').forEach(function(x){x.classList.remove('on')});if(e)e.classList.add('on');var c=$('.mc');c.hidden=false;c.innerHTML=(a.length>1?'<p class="mt">'+T.more(a.length)+'</p>':'')+a.map(function(s){return '<button type="button" class="mi" data-open="'+s.id+'"><span class="ph">'+lead(s,true)+'</span><span><b>'+esc(s.a)+'</b><em>'+esc(place(s))+'</em><em>'+[size(s),mon(s)+(s.mo!=null?' '+T.mo:'')].join(', ')+'</em></span></button>'}).join('');shots(c)}
function lit(id,on){Object.keys(MAPS).forEach(function(k){(MAPS[k].mk||[]).forEach(function(x){if(x.e._ids.indexOf(id)>=0)x.e.classList.toggle('hv',on)})})}
function rm(){return matchMedia('(prefers-reduced-motion:reduce)').matches}

/* ---------- one space ---------- */
var dt,ord=[];
function open(id,noHash){
  var s=by(id);if(!s)return;ord=result();if(ord.indexOf(s)<0)ord=LIST;var i=ord.indexOf(s),pv=ord[i-1],nx=ord[i+1],pk=picks().filter(function(p){return p.s===s})[0];
  var D=[[T.floor,fl(s.f)],[T.size,size(s)],[T.rent,s.r!=null?psf(s)+' '+T.psf:T.ur],[T.month,mon(s)+(s.mo!=null&&!s.mq?' <em>'+T.calc+'</em>':'')],[T.lease,s.lt?(s.lt==='Sublease'?T.subl:T.direct):''],[T.type,T.types[s.ty]||s.ty],[T.cond,T.conds[s.cd]||s.cd],[T.avail,T.ur],[T.term,T.ur]].filter(function(x){return x[1]});
  dt=dt||mk('dt');dt.setAttribute('aria-label',s.a);
  dt.innerHTML='<div class="db"><button type="button" class="tx" data-x>'+T.back+'</button><span>'+(pv?'<button type="button" class="tx" data-open="'+pv.id+'">'+T.prev+'</button>':'')+(nx?'<button type="button" class="tx" data-open="'+nx.id+'">'+T.next+'</button>':'')+'</span></div><div class="di n'+Math.min(4,s.ph.length)+'">'+
   '<div class="dg">'+(s.ph.length?s.ph.map(function(p,k){return '<button type="button" class="ph" data-lb="'+k+'" style="--r:'+(p[2]/CELL).toFixed(3)+'" aria-label="'+esc(s.a)+' '+(k+1)+'">'+px(p,'',s.a,k<2)+'</button>'}).join(''):plate(s))+'</div>'+
   '<div class="dh"><span class="no">'+s.n+'</span><h2>'+esc(s.a)+'</h2><p>'+esc(place(s))+'</p>'+acts(s)+'</div>'+
   (pk&&pk.t?'<blockquote><span>'+T.from+(pk.l&&T.labels[pk.l]?', '+esc(T.labels[pk.l]):'')+'</span>'+esc(pk.t)+'</blockquote>':'')+
   '<section class="ds"><h3>'+T.details+'</h3><dl>'+D.map(function(x){return '<div><dt>'+x[0]+'</dt><dd'+(x[1]===T.ur?' class="ur"':'')+'>'+(/<em>/.test(x[1])?x[1]:esc(x[1]))+'</dd></div>'}).join('')+'</dl></section>'+
   (s.hi.length?'<section class="dp"><h3>'+T.high+'</h3><ul>'+s.hi.map(function(h){return '<li'+(isFr(h)?' lang="fr"':LG==='fr'?' lang="en"':'')+'>'+esc(h)+'</li>'}).join('')+'</ul></section>':'')+
   (s.pl.length?'<section class="df"><h3>'+T.plan+'</h3>'+s.pl.map(function(p,k){return '<button type="button" data-lb="p'+k+'" style="--r:'+(p[2]/CELL).toFixed(3)+'">'+px(p,'fitin',T.plan)+'</button>'}).join('')+'</section>':'')+
   '<section class="dl"><h3>'+T.loc+'</h3>'+(s.bad?'<p>'+T.misplaced+'</p>':'<div class="dm" id="dm"></div>')+'<a class="tx" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.a+', '+(s.ar?s.ar+', ':'')+'New York, NY')+'">'+T.gmaps+'</a></section>'+
   '<section class="dc">'+fbHTML(s)+'</section></div><div class="dk"><button type="button" class="sv'+(FB.saved[s.id]?' on':'')+'" data-sv="'+s.id+'" aria-pressed="'+!!FB.saved[s.id]+'">'+(FB.saved[s.id]?T.saved:T.save)+'</button><button type="button" class="go" data-tour="'+s.id+'">'+T.tourq+'</button><a href="mailto:'+AG.e+'?subject='+encodeURIComponent(s.a+(s.f?', '+s.f:''))+'">'+'<span class="lo">'+T.ask+'</span><span class="sh2">'+T.asks+'</span></a></div>';
  dt._s=s;show(dt);dt.scrollTop=0;shots(dt);if(!noHash)history[/#space-/.test(location.hash)?'replaceState':'pushState'](null,'',location.pathname+location.search+'#space-'+s.n);
  geo().then(function(){if(s.bad&&$('#dm'))$('#dm').outerHTML='<p>'+T.misplaced+'</p>'});var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();city('dm',[s])}},{root:dt,rootMargin:'300px'});if($('#dm'))io.observe($('#dm'));
}
function mk(c){var d=document.createElement('dialog');d.className=c;document.body.appendChild(d);d.addEventListener('close',function(){if(!$('dialog[open]'))document.documentElement.classList.remove('lock');if(c==='dt'&&/#space-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)});d.addEventListener('click',function(e){if(e.target===d&&c!=='dt')d.close()});return d}
function show(d){if(!d.open)d.showModal();document.documentElement.classList.add('lock')}
var lb;
function light(s,k){
  var a=s.ph.map(function(p){return {p:p}}).concat(s.pl.map(function(p){return {p:p,f:1}})),i=/^p/.test(k)?s.ph.length+ +k.slice(1):+k;lb=lb||mk('lb');lb.setAttribute('aria-label',T.photos(a.length));
  lb.innerHTML='<div class="ls">'+a.map(function(x){return '<div class="lp'+(x.f?' fp':'')+'"><div class="lz">'+px(x.p,'fitin',x.f?T.plan:s.a)+'</div></div>'}).join('')+'</div><button type="button" class="lx" data-x>'+T.close+'</button><span class="lc"></span>'+(a.length>1?'<button type="button" class="la l" data-ln="-1" aria-label="'+T.prev+'"></button><button type="button" class="la r" data-ln="1" aria-label="'+T.next+'"></button>':'');
  show(lb);var st=$('.ls',lb);shots(lb);st.scrollTo({left:i*st.clientWidth,behavior:'instant'});var c=function(){$('.lc',lb).textContent=(Math.round(st.scrollLeft/st.clientWidth)+1)+' / '+a.length};c();st.addEventListener('scroll',c,{passive:true});
}
function step(d){var st=$('.ls',lb);st.scrollBy({left:d*st.clientWidth,behavior:rm()?'instant':'smooth'})}

/* ---------- tour request: fill, check, confirm ---------- */
var td,TR={};
function tour(ids){
  var a=ids==='*'?saved():[by(ids)];TR.a=a;td=td||mk('sh');var day=new Date(Date.now()+864e5).toISOString().slice(0,10);
  td.innerHTML='<form class="tf" method="dialog"><h2>'+(a.length>1?T.selq:T.tourq)+'</h2><ul class="tl">'+a.map(function(s){return '<li>'+esc(s.a)+'<span>'+esc(place(s))+'</span></li>'}).join('')+'</ul><fieldset><legend>'+T.when+'</legend>'+[0,1,2].map(function(i){return '<div class="dt2"><input type="date" name="d'+i+'" min="'+day+'" aria-label="'+T.when+' '+(i+1)+'"'+(i?'':' required')+'><input type="time" name="t'+i+'" step="900" aria-label="'+T.when+' '+(i+1)+'"></div>'}).join('')+'</fieldset><label>'+T.name+'<input name="nm" autocomplete="name" required></label><label>'+T.email+'<input name="em" type="email" autocomplete="email" required></label><label>'+T.note+'<textarea name="nt" rows="2"></textarea></label><div class="ta"><button class="go">'+T.review+'</button><button type="button" class="tx" data-x>'+T.close+'</button></div></form>';
  show(td);$('form',td).addEventListener('submit',function(e){e.preventDefault();var f=e.target,v=function(n){return f.elements[n].value.trim()},ds=[0,1,2].map(function(i){return v('d'+i)&&new Date(v('d'+i)+'T'+(v('t'+i)||'12:00')).toLocaleString(LOC,v('t'+i)?{weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}:{weekday:'long',month:'long',day:'numeric'})}).filter(Boolean),box=document.createElement('div');box.className='tf';
    box.innerHTML='<h2>'+T.rv+'</h2><ul class="tl">'+a.map(function(s){return '<li>'+esc(s.a)+'<span>'+esc(place(s))+'</span></li>'}).join('')+'</ul><dl class="tr"><div><dt>'+T.when+'</dt><dd>'+ds.map(esc).join('<br>')+'</dd></div><div><dt>'+T.yourself+'</dt><dd>'+esc(v('nm'))+'<br>'+esc(v('em'))+'</dd></div>'+(v('nt')?'<div><dt>'+T.note+'</dt><dd>'+esc(v('nt'))+'</dd></div>':'')+'</dl><div class="ta"><button type="button" class="go" data-send>'+T.send+'</button><button type="button" class="tx" data-ed>'+T.edit+'</button></div>';
    f.hidden=true;td.appendChild(box);$('[data-ed]',box).onclick=function(){box.remove();f.hidden=false};$('[data-send]',box).onclick=function(){box.innerHTML='<h2>'+T.sent+'</h2><p>'+T.sent2+'</p><div class="ta"><button type="button" class="go" data-x>'+T.close+'</button></div>'}});
}

/* ---------- PDF: its own pages, never cut across a photo or a table ---------- */
function pdf(sel){
  var L=sel==='sel'&&saved().length?saved():LIST,n=0,c=coverPhoto(),old=$('#pdf');if(old)old.remove();var P=[],pg=function(h,k){n++;P.push('<section class="pg '+(k||'')+'"><div class="in">'+h+'</div><footer><span>'+esc(AG.c)+'</span><span>'+n+'</span></footer></section>')};
  var per=20,sums=Math.ceil(L.length/per),toc=L.length>2,start=1+(toc?1:0)+sums+1;
  pg('<p class="eb">'+T.eyebrow.join('<br>')+'</p><h1>'+esc(heading())+'</h1><p class="ld">'+esc(C.sub||T.lead(who()))+'</p>'+(c?'<div class="phx">'+px(c.p,'','',true)+'</div>':'')+'<p class="pb">'+T.opp(L.length)+T.across+esc(where())+'<br>'+T.by+' <b>'+esc(AG.n)+'</b>, '+esc(AG.c)+'<br>'+new Date().toLocaleDateString(LOC,{month:'long',year:'numeric'})+'</p>','pc');
  if(toc)pg('<h2>'+T.toc+'</h2><ol class="toc'+(L.length>34?' two':'')+'"><li><span>'+T.summary+'</span><b>3</b></li><li><span>'+T.locs+'</span><b>'+(2+sums+1)+'</b></li>'+L.map(function(s,i){return '<li><span>'+s.n+'. '+esc(s.a)+'</span><b>'+(start+i+1)+'</b></li>'}).join('')+'</ol>');
  for(var i=0;i<L.length;i+=per)pg('<h2>'+T.summary+'</h2><table class="st"><thead><tr><th></th><th>'+T.addr+'</th><th>'+T.floor+'</th><th>'+T.size+'</th><th>'+T.psf+'</th><th>'+T.month+'</th></tr></thead><tbody>'+L.slice(i,i+per).map(function(s){return '<tr><td>'+s.n+'</td><td><b>'+esc(s.a)+'</b> '+esc(s.ar)+'</td><td>'+esc(fl(s.f)||T.ur)+'</td><td>'+size(s)+'</td><td>'+psf(s)+'</td><td>'+mon(s)+'</td></tr>'}).join('')+'</tbody></table>');
  pg('<h2>'+T.locs+'</h2><div class="pm" id="pm"></div><ol class="pk">'+L.map(function(s){return '<li><b>'+s.n+'</b> '+esc(s.a)+(s.bad?' <em>('+T.misplaced+')</em>':'')+'</li>'}).join('')+'</ol>');
  L.forEach(function(s){var pk=picks().filter(function(p){return p.s===s})[0];pg('<div class="pt"><span class="no">'+s.n+'</span><h2>'+esc(s.a)+'</h2><p>'+esc(place(s))+'</p></div>'+(s.ph.length?'<div class="pp n'+Math.min(3,s.ph.length)+(s.pl.length?'':' tall')+'">'+s.ph.slice(0,3).map(function(p){return px(p,'','',true)}).join('')+'</div>':'')+'<dl>'+[[T.size,size(s)],[T.rent,s.r!=null?psf(s)+' '+T.psf:T.ur],[T.month,mon(s)],[T.lease,s.lt?(s.lt==='Sublease'?T.subl:T.direct):T.ur],[T.cond,T.conds[s.cd]||s.cd||T.ur],[T.type,T.types[s.ty]||s.ty||T.ur]].map(function(x){return '<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>'}).join('')+'</dl>'+(pk&&pk.t?'<blockquote><span>'+T.from+'</span>'+esc(pk.t)+'</blockquote>':'')+(s.hi.length?'<ul>'+s.hi.slice(0,s.pl.length?4:8).map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul>':'')+(s.pl.length?'<div class="pf">'+px(s.pl[0],'fitin','',true)+'</div>':''))});
  var cm=(CMP.length>1?CMP.map(by):L.length>1&&L.length<=4?L:[]).filter(Boolean);if(cm.length>1)pg('<h2>'+T.cmph+'</h2>'+cmpTable(cm));
  pg('<h2>'+T.like+'</h2><p class="ld">'+T.like2+'</p><address><b>'+esc(AG.n)+'</b><br>'+esc(AG.t)+', '+esc(AG.c)+'<br>'+AG.p+'<br>'+AG.e+'</address>','pz');
  var d=document.createElement('div');d.id='pdf';d.innerHTML=P.join('');document.body.appendChild(d);document.documentElement.classList.add('printing');$$('.px',d).forEach(function(e){e.setAttribute('data-e','')});shots(d);
  var go=function(){Promise.all($$('.px',d).map(function(e){return new Promise(function(ok){var i=new Image();i.onload=i.onerror=ok;i.src=src([isNaN(e.dataset.p.split('|')[0])?e.dataset.p.split('|')[0]:+e.dataset.p.split('|')[0]])})})).then(function(){if(!window.LOCUS_NOPRINT)window.print()})};
  var wait=0,done=0,fin=function(){if(done++)return;go()};city('pm',L);var iv=setInterval(function(){var m=MAPS.pm&&MAPS.pm.m;if((m&&m.loaded()&&MAPS.pm.mk.length)||wait++>12){clearInterval(iv);fin()}},500);
}
addEventListener('afterprint',function(){document.documentElement.classList.remove('printing');var d=$('#pdf');if(d)d.remove()});

/* ---------- preview tools (never part of the client page) ---------- */
function barHTML(){if(clean)return '';var u=function(d){return '/preview/'+d+'/'+code+location.search},cn=+(qs.get('n')||0);
  return '<div class="pv"><b>Design preview</b><span>'+['a','b','c'].map(function(d){return '<a href="'+u(d)+'"'+(d===DS?' class="on"':'')+'>'+d.toUpperCase()+'</a>'}).join('')+'</span><label>Spaces <select data-n>'+[1,3,10,0].filter(function(x){return x<ALL.length}).map(function(x){return '<option value="'+x+'"'+(x===cn?' selected':'')+'>'+(x||'All '+ALL.length)+'</option>'}).join('')+'</select></label><button type="button" data-lang>'+(LG==='en'?'Français':'English')+'</button><button type="button" data-edit>Edit content</button><button type="button" data-rev>To review (<i class="fc"></i>)</button><button type="button" data-hide>Hide this bar</button></div>'}
function review(){geo().then(function(){var d=mk('sh'),g={};flags.forEach(function(f){(g[f.k]=g[f.k]||[]).push(f)});var H={private:'Private or contact text',photo:'Photos',map:'Map locations',rent:'Rent figures',duplicate:'Possible duplicates',language:'Mixed languages',text:'Broken text',missing:'Missing information'};
  d.innerHTML='<div class="tf"><h2>To review</h2><p>Only you see this. Nothing in the database was changed.</p>'+Object.keys(H).filter(function(k){return g[k]}).map(function(k){return '<h3>'+H[k]+'</h3><ul class="rv">'+g[k].map(function(f){return '<li><b>'+f.n+'. '+esc(f.a)+'</b> '+esc(f.m)+'</li>'}).join('')+'</ul>'}).join('')+'<div class="ta"><button type="button" class="go" data-x>Close</button></div></div>';show(d)})}
function editor(){var d=mk('sh'),n=C.needs||{},pk={};C.picks.forEach(function(p,i){pk[p.id]={i:i+1,l:p.l,t:p.t}});
  d.innerHTML='<form class="tf" method="dialog"><h2>Edit content</h2><p>For this preview. It is kept in this browser only.</p><label>Headline<input name="title" value="'+esc(C.title||'')+'" placeholder="'+esc(heading())+'"></label><label>Opening line<input name="sub" value="'+esc(C.sub||'')+'" placeholder="'+esc(T.lead(who()))+'"></label><label>Personal introduction<textarea name="intro" rows="4">'+esc(C.intro||'')+'</textarea></label><fieldset><legend>Client requirements (only what you fill in is shown)</legend>'+Object.keys(T.needk).map(function(k){return '<label>'+T.needk[k]+'<input name="n_'+k+'" value="'+esc(n[k]||'')+'"></label>'}).join('')+'</fieldset><fieldset><legend>Cover photo</legend><div class="cg"><label><input type="radio" name="cover" value=""'+(C.cover?'':' checked')+'><span>Choose for me</span></label><label><input type="radio" name="cover" value="none"'+(C.cover==='none'?' checked':'')+'><span>No photo</span></label>'+LIST.reduce(function(a,s){return a.concat(s.ph.map(function(p){var k=p[0]+'-'+p[1];return '<label><input type="radio" name="cover" value="'+esc(k)+'"'+(C.cover===k?' checked':'')+'>'+px(p,'',s.a)+'</label>'}))},[]).slice(0,80).join('')+'</div></fieldset><fieldset><legend>My recommendations</legend>'+LIST.map(function(s){var p=pk[s.id]||{};return '<div class="pr"><input type="number" min="1" max="99" name="o_'+s.id+'" value="'+(p.i||'')+'" aria-label="Order for '+esc(s.a)+'" placeholder="–"><span>'+s.n+'. '+esc(s.a)+'</span><select name="l_'+s.id+'" aria-label="Label"><option value="">No label</option>'+Object.keys(T.labels).map(function(k){return '<option value="'+k+'"'+(p.l===k?' selected':'')+'>'+esc(T.labels[k])+'</option>'}).join('')+'</select><input name="t_'+s.id+'" value="'+esc(p.t||'')+'" placeholder="Your comment for the client" aria-label="Comment"></div>'}).join('')+'</fieldset><div class="ta"><button class="go">Show it</button><button type="button" class="tx" data-samp>Fill with sample text</button><button type="button" class="tx" data-wipe>Clear everything</button><button type="button" class="tx" data-x>Close</button></div></form>';
  show(d);shots(d);var f=$('form',d);f.addEventListener('submit',function(e){e.preventDefault();var v=function(k){return f.elements[k].value.trim()};C.title=v('title');C.sub=v('sub');C.intro=v('intro');C.cover=v('cover');C.needs={};Object.keys(T.needk).forEach(function(k){C.needs[k]=v('n_'+k)});C.picks=LIST.filter(function(s){return v('o_'+s.id)}).sort(function(a,b){return v('o_'+a.id)-v('o_'+b.id)}).map(function(s){return {id:s.id,l:v('l_'+s.id),t:v('t_'+s.id)}});mem(CK,C);d.close();draw()});
  $('[data-samp]',d).onclick=function(){sample();d.close();draw()};$('[data-wipe]',d).onclick=function(){C={picks:[],needs:{}};mem(CK,C);d.close();draw()}}
function sample(){var a=LIST.filter(function(s){return s.ph.length&&!s.weak}).sort(function(x,y){return y.ph.length-x.ph.length||x.n-y.n}).slice(0,3),k=['pick','tour','alt'];C.intro='SAMPLE TEXT. Your personal introduction goes here: why you chose these spaces, what to look at first, and what you suggest as a next step.';C.picks=a.map(function(s,i){return {id:s.id,l:k[i],t:'SAMPLE TEXT. Your own comment about this space, in your words.'}});C.needs={};mem(CK,C)}

/* ---------- put it together ---------- */
function draw(){
  if(!CMP.length&&!draw.on){CMP=(picks().length>1?picks().map(function(p){return p.s}):LIST.length>1&&LIST.length<5?LIST:[]).slice(0,4).map(function(s){return s.id})}draw.on=1;V.shown=24;app.innerHTML=barHTML()+navHTML()+'<main>'+coverHTML()+introHTML()+recHTML()+(LIST.length===1?'<section class="solo" id="col"></section>':colHTML())+(LIST.length>1?'<section class="cmp" id="cmp"></section>':'<section class="onem" id="map"><h2>'+T.loc+'</h2><div id="mp1"></div></section>')+'<section class="sav" id="sav"></section>'+endHTML()+'</main><div class="tray"></div>';
  app.className='ready n'+(LIST.length===1?1:LIST.length<6?5:LIST.length<16?15:50);document.documentElement.lang=LG;document.title=heading()+' | '+AG.c;
  shots(app);results();cmpHTML();savHTML();if(DS==='b')city('cvm',LIST);if(LIST.length===1){solo();city('mp1',LIST)}var fc=$('.fc');if(fc){fc.textContent=flags.length;geo().then(function(){fc.textContent=flags.length})}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){$$('[data-go]').forEach(function(a){a.classList.toggle('cur',a.dataset.go===e.target.id)})}})},{rootMargin:'-45% 0px -50% 0px'});$$('#top,#rec,#col,#cmp,#sav').forEach(function(x){io.observe(x)});
}
function solo(){var s=LIST[0];$('.solo').innerHTML='<div class="so1">'+(s.ph.length>1?'<div class="sg">'+s.ph.slice(1,5).map(function(p,i){return '<button type="button" class="ph" data-lbs="'+(i+1)+'">'+px(p,'',s.a)+'</button>'}).join('')+'</div>':'')+(s.hi.length?'<div class="dp"><h2>'+T.high+'</h2><ul>'+s.hi.map(function(h){return '<li>'+esc(h)+'</li>'}).join('')+'</ul></div>':'')+(s.pl.length?'<div class="df"><h2>'+T.plan+'</h2><button type="button" data-lbs="p0" style="--r:'+(s.pl[0][2]/CELL).toFixed(3)+'">'+px(s.pl[0],'fitin',T.plan)+'</button></div>':'')+'<div class="ta"><button type="button" class="go" data-tour="'+s.id+'">'+T.tourq+'</button>'+acts(s)+'<button type="button" class="tx" data-open="'+s.id+'">'+T.details+'</button></div></div>';shots($('.solo'))}
function goTo(k){if(k!=='map'&&V.view==='map'&&innerWidth<761){V.view=DS==='b'?'list':'gallery';results()}if(k==='map'){if(LIST.length===1)k='map';else{if(V.view!=='map'){V.view='map';results()}k='col'}}var e=document.getElementById(k);if(e)e.scrollIntoView({behavior:rm()?'instant':'smooth',block:'start'})}
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-go],[data-open],[data-sv],[data-cp],[data-vw],[data-clear],[data-x],[data-lb],[data-lbs],[data-ln],[data-tour],[data-pdf],[data-st],[data-cmpsv],[data-pin],[data-lang],[data-edit],[data-rev],[data-hide],.lp.fp');if(!t)return;var d=t.dataset;
  if(d.go){e.preventDefault();goTo(d.go)}else if(d.open)open(d.open);else if(d.sv)save(d.sv);
  else if(d.cp){var i=CMP.indexOf(d.cp);if(i>=0)CMP.splice(i,1);else{if(CMP.length>3)CMP.shift();CMP.push(d.cp)}cmpHTML();LIST.forEach(function(s){sync(s.id)})}
  else if(d.vw){V.view=d.vw;V.shown=24;results()}else if('clear' in d){['area','ty','cd','sf','mo','ps','q'].forEach(function(k){V[k]=''});$$('[data-f]').forEach(function(x){if(x.dataset.f!=='so')x.value=''});results()}
  else if(d.lb!=null)light(dt._s,d.lb);else if(d.lbs!=null)light(LIST[0],d.lbs);else if(d.ln)step(+d.ln);else if(d.tour)tour(d.tour);else if('pdf' in d)pdf(d.pdf);
  else if(d.st){var id=t.closest('[data-fb]').dataset.fb;FB.st[id]=FB.st[id]===d.st?'':d.st;$$('[data-fb="'+id+'"] [data-st]').forEach(function(b){var on=FB.st[id]===b.dataset.st;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});mem(FK,FB);if(FB.st[id]==='yes'&&!FB.saved[id])save(id,true)}
  else if('cmpsv' in d){CMP=saved().slice(0,4).map(function(s){return s.id});cmpHTML();LIST.forEach(function(s){sync(s.id)})}
  else if(d.pin){var s=by(d.pin),m=MAPS.mp&&MAPS.mp.m;if(s.bad||!m){open(s.id);return}m.easeTo({center:[s.lo,s.la],zoom:Math.max(m.getZoom(),15.2),duration:rm()?0:350});peek([s]);setTimeout(function(){lit(s.id,true)},420)}
  else if('lang' in d){qs.set('lang',LG==='en'?'fr':'en');location.search=qs}else if('edit' in d)editor();else if('rev' in d)review();else if('hide' in d){qs.set('clean','1');location.search=qs}
  else if('x' in d)t.closest('dialog').close();else if(t.classList.contains('fp'))t.classList.toggle('zoom');
});
document.addEventListener('change',function(e){var d=e.target.dataset;if(d.f){V[d.f]=e.target.value;V.shown=24;results()}else if('addcmp' in d&&e.target.value){CMP.push(e.target.value);cmpHTML();sync(e.target.value)}else if('n' in d){+e.target.value?qs.set('n',e.target.value):qs.delete('n');location.search=qs}});
document.addEventListener('input',function(e){var d=e.target.dataset;if(d.f==='q'){V.q=e.target.value;V.shown=24;results()}else if('co' in d){FB.co[e.target.closest('[data-fb]').dataset.fb]=e.target.value;mem(FK,FB)}});
['mouseover','mouseout','focusin','focusout'].forEach(function(ev){document.addEventListener(ev,function(e){var h=e.target.closest&&e.target.closest('[data-hov]');if(h)lit(h.dataset.hov,ev==='mouseover'||ev==='focusin')})});
document.addEventListener('keydown',function(e){if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;var d=e.key==='ArrowRight'?1:-1;if(lb&&lb.open){e.preventDefault();step(d)}else if(dt&&dt.open&&!$('dialog.sh[open]')){var n=ord[ord.indexOf(dt._s)+d];if(n)open(n.id)}});
function hash(){var m=location.hash.match(/#space-(\d+)/);if(m){var s=LIST.filter(function(x){return x.n===+m[1]})[0];if(s)open(s.id,true)}else if(dt&&dt.open)dt.close()}
addEventListener('popstate',hash);
function fail(h,p){app.innerHTML='<div class="wait"><b>'+h+'</b><p>'+p+'</p></div>'}
if(!code){fail('This link is incomplete.','Please ask César to send it again.');return}
(window.LOCUS_DATA?Promise.resolve(window.LOCUS_DATA):fetch(API.url+'/rest/v1/rpc/get_presentation',{method:'POST',headers:{apikey:API.key,'Content-Type':'application/json'},body:JSON.stringify({p_slug:code})}).then(function(r){if(!r.ok)throw 0;return r.json()})).then(function(d){
  if(!d||!(d.spaces||[]).length){fail('This presentation is no longer available.','Please ask César for an updated link.');return}
  META=d;ALL=tidy(d);var n=+(qs.get('n')||0);LIST=n?ALL.slice(0,n):ALL;if(qs.get('sample')==='1'&&!C.picks.length)sample();draw();hash();
}).catch(function(e){if(window.console)console.error(e);fail('The presentation could not be opened.','Please refresh the page.')});
})();
