# Builds the hosted broker app in public/ from prototype/app: the same page, behind a sign-in, reading the inventory from Supabase.
# Run from the repository root:  python3 pipeline/build_site.py
import os, shutil
SRC, OUT = 'prototype/app', 'public'
SUPABASE_URL = 'https://vaslkzdwakuxofwtblnp.supabase.co'
SUPABASE_KEY = 'sb_publishable_B1XL6pWKNKFuhkV9tnULlQ_lHnk0_BK'   # publishable key: safe in the browser, row level security does the protecting

h = open(f'{SRC}/index.html').read()
def rep(a, b):
    global h
    assert a in h, a[:70]
    h = h.replace(a, b, 1)

# data comes from the database once signed in
rep("var get=function(n){return D?Promise.resolve(D[n]):fetch(n+'.json').then(function(r){return r.json()})};",
    "var R=window.LOCUS_REMOTE,get=function(n){return (R&&R[n])?R[n]():(D?Promise.resolve(D[n]):fetch(n+'.json').then(function(r){return r.json()}))};")
rep("if(window.claude&&claude.hot&&claude.hot.ready)claude.hot.ready(function(d){start(d&&d.f?d:null)});else start(null);",
    "if(window.LOCUS_GATE)window.LOCUS_GATE(function(){start(null)});else if(window.claude&&claude.hot&&claude.hot.ready)claude.hot.ready(function(d){start(d&&d.f?d:null)});else start(null);")
rep("<title>Locus</title>", "<title>Locus</title>\n<meta name=\"robots\" content=\"noindex\">")

GATE = r'''<style>
#gate{position:fixed;inset:0;z-index:200;background:var(--color-background-body);display:grid;place-items:center;padding:var(--spacing-5);font-family:var(--font-family-body);color:var(--color-text-primary)}
#gate[hidden]{display:none}
#gateBox{width:100%;max-width:380px;background:var(--color-background-surface);border:1px solid var(--color-border-emphasized);border-radius:var(--radius-container);padding:var(--spacing-7)}
#gateBox h1{font-size:var(--font-size-2xl);margin:0 0 var(--spacing-1);display:flex;align-items:center;gap:var(--spacing-2)}
#gateBox h1 svg{width:22px;height:22px}
#gateBox p{margin:0 0 var(--spacing-5);color:var(--color-text-secondary);font-size:var(--font-size-base)}
#gateField{display:grid;gap:var(--spacing-3)}
#gateField[hidden]{display:none}
#gateBox #gateLink{background:transparent;color:var(--color-text-primary);border:1px solid var(--color-border-control);font-weight:var(--font-weight-medium);margin-top:var(--spacing-2)}
#gateBox #gateShowWrap{flex-direction:row;align-items:center;gap:var(--spacing-2);font-size:var(--font-size-base);color:var(--color-text-primary)}
#gateBox #gateShow{width:16px;height:16px;padding:0;accent-color:var(--color-accent)}
#gateBox label{display:flex;flex-direction:column;gap:var(--spacing-1);font-size:var(--font-size-sm);color:var(--color-text-secondary)}
#gateBox input{height:40px;padding:0 var(--spacing-3);border:1px solid var(--color-border-control);border-radius:var(--radius-element);font:var(--font-size-md) var(--font-family-body);color:var(--color-text-primary);background:var(--color-background-surface)}
#gateBox input:focus{border-color:var(--color-accent);outline:0}
#gateBox button{margin-top:var(--spacing-4);width:100%;height:40px;border:0;border-radius:var(--radius-element);background:var(--color-accent);color:var(--color-on-accent);font:var(--font-weight-semibold) var(--font-size-md) var(--font-family-body);cursor:pointer}
#gateBox button[disabled]{background:var(--color-background-muted);color:var(--color-text-disabled);cursor:default}
#gateMsg{margin:var(--spacing-4) 0 0;min-height:1.5em;font-size:var(--font-size-base);color:var(--color-text-secondary)}
#signOut{margin-left:auto}
</style>
<div id="gate">
  <form id="gateBox" autocomplete="on">
    <h1><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M12 1.5a8 8 0 0 0-8 8c0 5.6 8 13 8 13s8-7.4 8-13a8 8 0 0 0-8-8zM9 13.6V9.4a3 3 0 0 1 6 0v4.2z"/></svg>Locus</h1>
    <p id="gateLead">Checking your sign-in.</p>
    <div id="gateField" hidden>
      <label>Email<input type="email" id="gateEmail" name="email" autocomplete="username" required></label>
      <label>Password<input type="password" id="gatePass" name="password" autocomplete="current-password"></label>
      <label id="gateShowWrap"><input type="checkbox" id="gateShow">Show password</label>
    </div>
    <button id="gateBtn" type="submit" hidden>Sign in</button>
    <button id="gateLink" type="button" hidden>Email me a sign-in link instead</button>
    <p id="gateMsg" role="status"></p>
  </form>
</div>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script>
/* Sign-in and data loading for the hosted app. Only emails in the brokers table get any rows back. */
(function(){
  var $=function(i){return document.getElementById(i)},go=null,started=false,sb=null;
  var say=function(t){$('gateMsg').textContent=t},lead=function(t){$('gateLead').textContent=t};
  function form(on){$('gateField').hidden=!on;$('gateBtn').hidden=!on;$('gateLink').hidden=!on}
  window.LOCUS_GATE=function(cb){go=cb;init()};
  function all(table,order){
    var out=[],size=1000;
    function page(from){return sb.from(table).select('*').order(order).range(from,from+size-1).then(function(r){if(r.error)throw r.error;out=out.concat(r.data);return r.data.length===size?page(from+size):out})}
    return page(0);
  }
  var data=null;
  function load(){
    if(!data)data=Promise.all([all('spaces','id'),all('space_decks','id'),all('space_photos','space_id')]).then(function(r){
      var titles=[],ti={},dk={},ph={};
      r[1].forEach(function(d){if(!(d.deck_title in ti)){ti[d.deck_title]=titles.length;titles.push(d.deck_title)}(dk[d.space_id]=dk[d.space_id]||[]).push(ti[d.deck_title])});
      r[2].sort(function(a,b){return a.position-b.position}).forEach(function(p){var m=/(\d+)\.jpg$/.exec(p.sheet_file||'');if(m)(ph[p.space_id]=ph[p.space_id]||[]).push([+m[1],p.row,p.width,p.rows_in_sheet,p.sheet_width])});
      var K={st:'status',a:'address',s:'floor',ar:'area',bo:'borough',sf:'size_sf',r:'asking_rent_psf',mo:'asking_monthly',ty:'type',cd:'condition',lt:'lease_type',tm:'lease_term',d:'notes',la:'lat',lo:'lng',br:'listing_broker',bc:'broker_company',rp:'broker_reply',em:'email_thread',np:'photo_count'};
      var spaces=r[0].filter(function(x){return x.lat!=null&&x.lng!=null}).map(function(x){
        var s={id:x.id};for(var k in K){var v=x[K[k]];if(v!=null&&v!=='')s[k]=v}
        if(+x.cold_campaign)s.cp=1;if(dk[x.id])s.dk=dk[x.id];if(ph[x.id])s.g=ph[x.id];return s});
      return {spaces:spaces,decks:titles};
    });
    return data;
  }
  window.LOCUS_REMOTE={spaces:function(){return load().then(function(d){return d.spaces})},decks:function(){return load().then(function(d){return d.decks})}};
  function enter(){
    if(started)return;form(false);lead('Loading the inventory.');say('');
    load().then(function(d){
      if(started)return;   /* sign-in reports itself more than once; set the page up only the first time */
      if(!d.spaces.length){data=null;lead('This email is not on the Locus access list.');say('Ask César to add you, or sign in with a different address.');form(true);sb.auth.signOut();return}
      started=true;$('gate').hidden=true;
      var b=document.createElement('button');b.type='button';b.className='btn small';b.id='signOut';b.textContent='Sign out';b.addEventListener('click',function(){sb.auth.signOut().then(function(){location.reload()})});
      var cc=document.createElement('button');cc.type='button';cc.className='btn small';cc.id='connectClaude';cc.textContent='Connect Claude';
      cc.addEventListener('click',function(){
        if(!window.confirm('This creates your personal Locus connector address for Claude. If you made one before, the old one stops working. Continue?'))return;
        sb.rpc('create_connector_key').then(function(r){
          if(r.error){window.alert('The address could not be created. '+r.error.message);return}
          window.prompt('Your personal Locus connector address. Copy it, then add it in Claude as a custom connector named Locus. Keep it private: it works like a password.','__URL__/functions/v1/locus-mcp?key='+r.data);
        });
      });
      var bar=document.getElementById('bar');if(bar){cc.style.marginLeft='auto';b.style.marginLeft='0';bar.insertBefore(cc,document.getElementById('askOut'));bar.insertBefore(b,document.getElementById('askOut'))}
      go();
    }).catch(function(e){data=null;lead('The inventory could not be loaded.');say((e&&e.message)||'Please reload the page.');form(true)});
  }
  function init(){
    if(!window.supabase){lead('The sign-in service could not be reached.');say('Check your connection and reload the page.');return}
    sb=window.supabase.createClient('__URL__','__KEY__');
    var me=function(){return sb.auth.getSession().then(function(r){var u=r.data&&r.data.session&&r.data.session.user;if(!u)throw new Error('You are signed out.');return u.email})};
    var chk=function(r){if(r.error)throw new Error(r.error.message);return r};
    window.LOCUS_SHARE=function(code,p){return me().then(function(email){
      return sb.from('presentations').insert({slug:code,title:p.title,client_name:p.client||null,client_company:p.company||null,logo_path:p.logo||null,card_path:p.card||null,created_by:email}).then(chk)
        .then(function(){return sb.from('presentation_spaces').insert(p.spaces.map(function(s,i){return {slug:code,position:i+1,space_id:s.id,bullets:s.n,photos:s.p||null}})).then(chk)})})};
    var put=function(blob,dir){var a=new Uint8Array(14),n='';crypto.getRandomValues(a);for(var i=0;i<a.length;i++)n+=(a[i]%36).toString(36);var path=dir+'/'+n+'.jpg';
      return sb.storage.from('space-photos').upload(path,blob,{contentType:'image/jpeg',cacheControl:'31536000'}).then(chk).then(function(){return '__URL__/storage/v1/object/public/space-photos/'+path})};
    window.LOCUS_UPLOAD_CARD=function(b){return put(b,'cards')};
    /* a broker's own photo: turned upright, kept to 2000 px, saved as a JPEG */
    window.LOCUS_UPLOAD_PHOTO=function(f){return new Promise(function(ok,no){
      var u=URL.createObjectURL(f),i=new Image();i.onerror=function(){URL.revokeObjectURL(u);no(new Error('this file could not be read as a picture. Save it as a JPEG or PNG and try again.'))};
      i.onload=function(){var k=Math.min(1,2000/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);
        c.toBlob(function(b){if(!b){no(new Error('this picture could not be prepared.'));return}put(b,'spaces').then(function(x){ok({u:x,w:c.width,h:c.height})},no)},'image/jpeg',0.86)};
      i.src=u})};
    window.LOCUS_UPLOAD_LOGO=function(f){var ext=({'image/png':'png','image/jpeg':'jpg','image/webp':'webp'})[f.type];if(!ext)return Promise.reject(new Error('Use a PNG, JPEG or WebP file.'));
      var a=new Uint8Array(12),n='';crypto.getRandomValues(a);for(var i=0;i<a.length;i++)n+=(a[i]%36).toString(36);var path=n+'.'+ext;
      return sb.storage.from('logos').upload(path,f,{contentType:f.type,cacheControl:'31536000'}).then(chk).then(function(){return '__URL__/storage/v1/object/public/logos/'+path})};
    sb.auth.getSession().then(function(r){if(r.data&&r.data.session)enter();else{lead('Sign in to see the inventory.');form(true)}});
    sb.auth.onAuthStateChange(function(ev,session){if(session&&(ev==='SIGNED_IN'||ev==='INITIAL_SESSION'))enter()});
    $('gateShow').addEventListener('change',function(){$('gatePass').type=this.checked?'text':'password'});
    var busy=function(on){$('gateBtn').disabled=on;$('gateLink').disabled=on};
    $('gateBox').addEventListener('submit',function(e){
      e.preventDefault();var em=$('gateEmail').value.trim(),pw=$('gatePass').value;if(!em)return;
      if(!pw){say('Type your password, or use the email link below.');$('gatePass').focus();return}
      busy(true);say('Signing in.');
      sb.auth.signInWithPassword({email:em,password:pw}).then(function(r){
        busy(false);
        if(r.error){say(/invalid/i.test(r.error.message)?'That email and password do not match. Tick Show password to check what was typed.':'That did not work: '+r.error.message);return}
        $('gatePass').value='';enter();
      });
    });
    $('gateLink').addEventListener('click',function(){
      var em=$('gateEmail').value.trim();if(!em){say('Type your email first.');$('gateEmail').focus();return}
      busy(true);say('Sending the link.');
      sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+'/',shouldCreateUser:false}}).then(function(r){
        busy(false);say(r.error?('That did not work: '+r.error.message):'Check '+em+' for the sign-in link, then open it in this browser.');
      });
    });
  }
})();
</script>
'''.replace('__URL__', SUPABASE_URL).replace('__KEY__', SUPABASE_KEY)
i = h.rindex('<script>')
h = h[:i] + GATE + h[i:]

os.makedirs(OUT, exist_ok=True)
# Google sign-in client for "Email this space". A client ID is public by design; it only works from locus-brokerage.com.
GOOGLE_CLIENT_ID = '709279443717-501hb974kpgb7u31eou57cc48hfsecsh.apps.googleusercontent.com'
assert h.count('<body>') == 1
h = h.replace('<body>', '<body>\n<script>window.LOCUS_OPEN_MAP=1;window.LOCUS_GOOGLE_CLIENT_ID="' + GOOGLE_CLIENT_ID + '"</script>')
open(f'{OUT}/index.html', 'w').write(h)
for f in ('tokens.css', 'tour.css', 'tour.js', 'glyphs.js', 'logos.json', 'logo.svg', 'plans.js', 'font.css', 'OFL.txt', 'og.png'):
    shutil.copy(f'{SRC}/{f}', f'{OUT}/{f}')
os.makedirs('api', exist_ok=True)
os.makedirs(f'{OUT}/p', exist_ok=True)   # the client page: /p/<code> shows one saved presentation and nothing else
open(f'{OUT}/p/index.html', 'w').write(open('prototype/presentation/p.html').read().replace('__URL__', SUPABASE_URL).replace('__KEY__', SUPABASE_KEY))
for f in ('hoods.json', 'land.json', 'streets.json'):   # public map geometry only; the inventory never goes in public/
    shutil.copy(f'data/{f}', f'{OUT}/{f}')
print('built', OUT, len(h))
# the same client page, bundled with api/p.js, which writes 'Made for ...' into it before it is sent
import json
open('api/_page.js', 'w').write('module.exports=' + json.dumps({'html': open(f'{OUT}/p/index.html').read(), 'url': SUPABASE_URL, 'key': SUPABASE_KEY}) + ';\n')
# the three design previews: /preview/a|b|c/<code>. Separate from /p/, which clients use.
shutil.rmtree(f'{OUT}/preview', ignore_errors=True)
shutil.copytree('prototype/preview', f'{OUT}/preview')
for _f in ('index.html', 'next.html'):
    _x = open(f'{OUT}/preview/{_f}').read().replace('__URL__', SUPABASE_URL).replace('__KEY__', SUPABASE_KEY)
    open(f'{OUT}/preview/{_f}', 'w').write(_x)
