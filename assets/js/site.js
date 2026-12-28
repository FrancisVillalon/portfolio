(function(){
'use strict';
var B=document.body,D=B.dataset,doc=document.documentElement,$=function(id){return document.getElementById(id);};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var phone=matchMedia('(max-width:640px)'),calm=matchMedia('(prefers-reduced-motion: reduce)');
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var day=function(d){return d?+d.slice(8)+' '+MON[d.slice(5,7)-1]+' '+d.slice(0,4):'';};
var two=function(n){return String(n).padStart(2,'0');},uniq=function(a){return a.filter(function(x,i){return x&&a.indexOf(x)===i;});};
var home=D.home,url=function(p,q){return home+p+(q?'?'+new URLSearchParams(q):'');};
// newest first; pages without a date follow, CTF series before the lab, each in its own order
var rank=function(x){return x.lab?(x.n?0:2):1;};
var ALL=window.IDX.slice().sort(function(a,b){return a.d&&b.d?(a.d<b.d?1:a.d>b.d?-1:a.t.localeCompare(b.t)):a.d?-1:b.d?1:rank(a)-rank(b)||(b.t==='Lab architecture')-(a.t==='Lab architecture')||a.o-b.o||a.t.localeCompare(b.t);});
ALL.forEach(function(x){x.k=x.k.filter(Boolean);x.g=x.g.filter(Boolean);});
var inTab=function(x,t){return !t||(t==='lab'?!!x.lab:!x.lab);};

/* ---- light and dark */
$('theme').onclick=function(){var l=doc.className!=='light';doc.className=l?'light':'dark';try{localStorage.setItem('theme',doc.className);}catch(e){}if(window.redraw)window.redraw();};

/* ---- tabs */
document.querySelectorAll('.tab').forEach(function(a){a.querySelector('.n').textContent=ALL.filter(function(x){return inTab(x,a.dataset.t);}).length;});
var markTab=function(t){document.querySelectorAll('.tab').forEach(function(a){if(t!==null&&a.dataset.t===t)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});};
var ownTab=D.kind==='about'||D.kind==='missing'?null:D.tab||'';
markTab(ownTab);

/* ---- lists, filters and search */
var P=new URLSearchParams(location.search),listy=D.kind==='list'||D.kind==='lab';
var S={q:P.get('q')||'',plat:listy&&P.get('platform')||D.platform||null,topic:listy&&P.get('topic')||D.topic||null,tool:listy&&P.get('tool')||null,lim:20,more:false,open:false};
var box=$('q'),out=$('results'),pageEl=$('page'),hello=$('hello'),related=$('related');
if(phone.matches)box.placeholder='Tool, malware or technique';
var bodies=null,loading=null;
var load=function(){return loading||(loading=fetch(D.search).then(function(r){return r.json();}).then(function(j){for(var k in j)j[k]=j[k].replace(/^(#[^\s#]\S*\s+)+/,'');bodies=j;}).catch(function(){loading=null;}));};
var full=function(x){if(!bodies)return '';return (x.p?x.p.map(function(p){return bodies[p.u]||'';}).join(' '):bodies[x.u]||'');};
var head=function(x){return [x.n?'incident-'+two(x.n):'',x.t,x.s,x.b,x.f,x.m,x.tg,x.tc,x.k.join(' '),x.g.join(' ')].join(' ');};
var text=function(x){if(bodies){if(!x._b)x._b=(head(x)+' '+full(x)).toLowerCase();return x._b;}return x._h||(x._h=head(x).toLowerCase());};
var snip=function(x){var q=S.q.trim().toLowerCase();if(!q)return esc(x.m);
  var src=x.m,i=src.toLowerCase().indexOf(q);if(i<0){src=full(x);i=src.toLowerCase().indexOf(q);}if(i<0)return esc(x.m);
  var a=Math.max(0,i-60),z=Math.min(src.length,i+q.length+80);
  return (a?'…':'')+esc(src.slice(a,i))+'<mark>'+esc(src.slice(i,i+q.length))+'</mark>'+esc(src.slice(i+q.length,z))+(z<src.length?'…':'');};
// the lists show three tools, then how many more; a tool picked in the filter is always one of the three
var few=function(k){if(k.length<4)return esc(k.join(', '));var v=k.slice(0,3);if(S.tool&&k.indexOf(S.tool)>2)v[2]=S.tool;
  var rest=k.filter(function(t){return v.indexOf(t)<0;});
  return esc(v.join(', '))+' <span class="mt" title="'+esc(rest.join(', '))+'"><span aria-hidden="true">+'+rest.length+'</span><span class="hide">and '+rest.length+' more</span></span>';};
var row=function(x){return '<a class="r" href="'+esc(x.u)+'"><span class="ti"><span class="t">'+esc(x.t)+'</span><span class="s">'+snip(x)+'</span></span><span class="tl">'+few(x.k)+'</span><span class="pl">'+esc(x.b||x.s)+'<span class="from">'+esc(x.b?x.s:'')+'</span></span><span class="dt">'+day(x.d)+'</span></a>';};
var group=function(n,h){return '<section class="grp"><h2 class="bar">'+esc(n)+'</h2>'+h+'</section>';};
function draw(){
  var w=S.q.toLowerCase().split(/\s+/).filter(Boolean),searching=w.length>0,tab=listy?ownTab:'';
  markTab(searching&&!listy?'':ownTab);
  var show=searching||listy;
  out.hidden=!show;pageEl.hidden=show;if(hello)hello.hidden=searching||!!S.tool;related.classList.toggle('off',searching);related.hidden=searching||!related.innerHTML;
  if(!show)return;
  if(D.kind==='lab'&&!searching&&!S.tool){out.innerHTML=lab();return;}
  var base=ALL.filter(function(x){return inTab(x,tab);});
  var r=base.filter(function(x){return (!S.plat||x.s===S.plat)&&(!S.topic||x.b===S.topic)&&(!S.tool||x.k.indexOf(S.tool)>=0);});
  if(searching){var m=r.filter(function(x){var t=text(x);return w.every(function(v){return t.indexOf(v)>=0;});}),h=function(x){var t=x.t.toLowerCase();return w.every(function(v){return t.indexOf(v)>=0;});};r=m.filter(h).concat(m.filter(function(x){return !h(x);}));}
  // filters
  var F=[],opt=function(k,v,n){return '<button type="button" class="pill" data-k="'+k+'" data-v="'+esc(v||'')+'" aria-pressed="'+(S[k]===v)+'"><span>'+esc(n)+'</span></button>';};
  if(tab==='ctf'){var ps=uniq(['CyberDefenders','MemLabs'].concat(base.map(function(x){return x.s;}))).filter(function(p){return base.some(function(x){return x.s===p;});});
    F.push(['Platform',opt('plat',null,'All')+ps.map(function(p){return opt('plat',p,p);}).join('')]);
    var ts=uniq(base.filter(function(x){return !S.plat||x.s===S.plat;}).map(function(x){return x.b;})).sort();
    if(ts.length>1)F.push(['Topic',opt('topic',null,'All')+ts.map(function(t){return opt('topic',t,t);}).join('')]);}
  var c={};base.forEach(function(x){x.k.forEach(function(t){c[t]=(c[t]||0)+1;});});
  var tl=Object.keys(c).sort(function(a,b){return c[b]-c[a]||a.localeCompare(b);});
  if(tl.length){var vis=S.more?tl.slice().sort(function(a,b){return a.localeCompare(b);}):tl.slice(0,5);if(S.tool&&vis.indexOf(S.tool)<0)vis.push(S.tool);
    F.push(['Tool',opt('tool',null,'All')+vis.map(function(t){return opt('tool',t,t);}).join('')+(tl.length>5?'<button type="button" class="pill more" data-more="1"><span>'+(S.more?'Fewer':'More tools')+'</span></button>':'')]);}
  var html='',picked=[S.plat,S.topic,S.tool].filter(Boolean);
  if(phone.matches&&F.length)html+='<button type="button" class="filbtn" data-open="1" aria-expanded="'+S.open+'"><span>'+esc(picked.length?'Showing '+picked.join(', '):'Filter by '+F.map(function(f){return f[0].toLowerCase();}).join(', ').replace(/, (\w+)$/,' or $1'))+'</span><span>'+(S.open?'Close':'Change')+'</span></button>';
  if(!phone.matches||S.open)html+=F.map(function(f){return '<div class="fil" role="group" aria-label="'+f[0]+'"><span>'+f[0]+'</span><div>'+f[1]+'</div></div>';}).join('');
  html+='<div class="gap"></div>';
  var total=r.length;
  if(!tab&&!searching&&!S.tool){var pin=window.PINNED.map(function(t){return ALL.find(function(x){return x.t===t;});}).filter(Boolean),rest=r.filter(function(x){return pin.indexOf(x)<0;});total=rest.length;
    if(pin.length)html+=group('Pinned',pin.map(row).join(''));html+=group('Latest',rest.slice(0,S.lim).map(row).join(''));}
  else if(r.length)html+=group(searching||picked.length?r.length+(r.length===1?' result':' results'):'Latest',r.slice(0,S.lim).map(row).join(''));
  else html+='<p class="none">Nothing matches. Try a tool, a malware family or a technique.</p>';
  if(total>S.lim)html+='<button type="button" class="btn" data-lim="1">Show more ('+(total-S.lim)+' left)</button>';
  out.innerHTML=html;
}
function lab(){
  var inc=ALL.filter(function(x){return x.n;}).sort(function(a,b){return b.n-a.n;}),mach=ALL.filter(function(x){return x.lab&&!x.n;}).sort(function(a,b){return (b.t==='Lab architecture')-(a.t==='Lab architecture')||a.t.localeCompare(b.t);});
  return '<p class="lead">'+esc(document.querySelector('meta[name=description]').content)+'</p>'+
  (inc.length?group('Incidents',inc.map(function(x){return '<a class="r inc" href="'+esc(x.u)+'"><span class="num">incident-'+two(x.n)+'</span><span class="it"><span class="t">'+esc(x.t)+'</span><span class="s">'+esc(x.tc)+'</span></span><span class="c3">Target<b>'+esc(x.tg)+'</b></span><span class="c4">'+day(x.d)+'<b>'+esc(x.st)+'</b></span></a>';}).join('')):'')+
  group('Infrastructure','<div class="boxes">'+mach.map(function(x){return '<a class="r" href="'+esc(x.u)+'"><span class="t">'+esc(x.t)+'</span><span class="s">'+esc(x.m)+'</span></a>';}).join('')+'</div>');
}
// keep the address in step, so a filtered list can be shared and Back works
function keep(){var q={};if(S.q.trim())q.q=S.q.trim();if(listy){if(S.plat&&S.plat!==D.platform)q.platform=S.plat;if(S.topic&&S.topic!==D.topic)q.topic=S.topic;if(S.tool)q.tool=S.tool;}
  var s=new URLSearchParams(q).toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+(S.q.trim()?'':location.hash));}
out.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset,sel=null;
  if(d.k){S[d.k]=d.v||null;S.lim=20;if(d.k==='plat'&&S.plat&&S.topic&&!ALL.some(function(x){return x.s===S.plat&&x.b===S.topic;}))S.topic=null;sel='[data-k="'+d.k+'"][data-v="'+CSS.escape(d.v)+'"]';}else if(d.more){S.more=!S.more;sel='[data-more]';}else if(d.open){S.open=!S.open;sel='[data-open]';}else if(d.lim)S.lim+=20;
  draw();keep();var f=sel&&out.querySelector(sel);if(f)f.focus({preventScroll:true});});
box.value=S.q;
box.addEventListener('focus',load);
box.addEventListener('input',function(){var was=!!S.q.trim();S.q=box.value;S.lim=20;if(S.q.trim()){if(!was){S.tool=null;scrollTo(0,0);}if(!bodies)load().then(function(){if(S.q.trim())draw();});}draw();keep();});
phone.addEventListener('change',draw);

/* ---- about: every tool is already on the page; the ones with work behind them become links */
if($('alltools'))$('alltools').querySelectorAll('span').forEach(function(s){var t=s.textContent;if(!ALL.some(function(x){return x.k.indexOf(t)>=0;}))return;var a=document.createElement('a');a.href=url('',{tool:t});a.textContent=t;s.replaceWith(a);});

/* ---- a writeup, machine or incident */
if(D.kind==='post')post();
draw();
if(S.q.trim())load().then(draw);

function post(){
  var body=document.querySelector('.body'),cur=ALL.find(function(x){return x.u===D.entry;});
  // question numbers
  body.querySelectorAll('h2,h3').forEach(function(h){var n=h.firstChild,m=n&&n.nodeType===3&&n.data.match(/^\s*(Q\d+)\s*[—–:-]\s*/);if(m){n.data=n.data.slice(m[0].length);var s=document.createElement('span');s.className='qn';s.textContent=m[1];h.prepend(s);}});
  // "**Answer:** ..." becomes its own box
  body.querySelectorAll('p>strong:first-child').forEach(function(b){var p=b.parentNode;if(p.firstChild!==b||!/^Answers?:?$/.test(b.textContent.trim()))return;
    var d=document.createElement('div'),s=document.createElement('span'),l=document.createElement('b');d.className='ans';l.textContent='Answer';b.remove();while(p.firstChild)s.append(p.firstChild);if(s.firstChild&&s.firstChild.nodeType===3)s.firstChild.data=s.firstChild.data.replace(/^\s*:?\s*/,'');d.append(l,s);p.replaceWith(d);});
  // "[!NOTE]" markers
  body.querySelectorAll('blockquote>p:first-child').forEach(function(p){var n=p.firstChild;if(n&&n.nodeType===3&&/^\s*\[![A-Za-z]+\][+-]?/.test(n.data)){n.data=n.data.replace(/^\s*\[![A-Za-z]+\][+-]?\s*/,'');if(p.firstChild.nextSibling&&!n.data&&p.firstChild.nextSibling.nodeName==='BR')p.firstChild.nextSibling.remove();if(!p.textContent.trim()&&!p.children.length)p.remove();}});
  // screenshots open in a pop-up; an italic line below one is its caption
  var firstShot=true;
  body.querySelectorAll('img').forEach(function(im){var b=document.createElement('button'),f=document.createElement('figure'),p=im.parentNode,alone=p.nodeName==='P'&&!p.textContent.trim()&&p.querySelectorAll('img').length===1;
    b.type='button';b.className='shot';im.loading='lazy';if(!im.alt)im.alt='Screenshot';b.setAttribute('aria-label','Enlarge screenshot'+(im.alt==='Screenshot'?'':': '+im.alt));b.onclick=function(){zoom(im,b);};
    if(!alone){im.replaceWith(b);b.append(im);return;}
    var nx=p.nextElementSibling;p.replaceWith(f);b.append(im);f.append(b);
    if(firstShot){f.className='first';firstShot=false;var t=document.createElement('button');t.type='button';t.className='tte';t.tabIndex=-1;t.setAttribute('aria-hidden','true');t.innerHTML='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/></svg>Tap to enlarge';t.onclick=b.onclick;f.append(t);}
    if(nx&&nx.nodeName==='P'&&nx.children.length===1&&nx.firstElementChild.nodeName==='EM'&&nx.textContent.trim()===nx.firstElementChild.textContent.trim()){var c=document.createElement('figcaption');c.innerHTML=nx.firstElementChild.innerHTML;im.alt=c.textContent;b.setAttribute('aria-label','Enlarge screenshot: '+c.textContent);f.append(c);nx.remove();}});
  body.querySelectorAll('table').forEach(function(t){if(t.closest('.highlight'))return;var d=document.createElement('div');d.className='scroll';d.tabIndex=0;t.replaceWith(d);d.append(t);});
  body.querySelectorAll('pre').forEach(function(p){p.tabIndex=0;});
  body.querySelectorAll('a[href^="http"]').forEach(function(a){a.target='_blank';a.rel='noopener';});
  // completion links are plain text in the notes; nothing else is made clickable
  body.querySelectorAll('p').forEach(function(p){[].slice.call(p.childNodes).forEach(function(n){var m=n.nodeType===3&&n.data.match(/https:\/\/cyberdefenders\.org\/blueteam-ctf-challenges\/achievements\/[\w./-]+/);if(m){var r=n.splitText(m.index),a=document.createElement('a');r.data=r.data.slice(m[0].length);a.href=a.textContent=m[0];a.target='_blank';a.rel='noopener';r.before(a);}});});
  colour(body);diagrams(body);contents(body);end(cur);
}

/* ---- colours for code blocks that do not name a language */
function colour(body){
  var Q=/("[^"\n]*"|'[^'\n]*')|(&&|\|\||\||==|!=|<=|>=|\b(?:and|or|not|contains|in|by|as|AND|OR|NOT|BY|AS|stats|count|sort|cut|table|dedup|uniq|search|where|eval|head|tail|rex|metadata|top|rename|fields)\b)|(\b\d{1,3}(?:\.\d{1,3}){3}\b|\b0x[0-9a-fA-F]+\b|\b\d+\b)|(\b[A-Za-z_][\w.]*(?=\s*(?:==|=|!=|<=|>=|contains\b|in\b)))/g;
  var C=/("[^"\n]*"|'[^'\n]*')|(&&|\|\||\|)|(\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d+)?\b)|((?:^|(?<=[|;]\s*|&&\s*|sudo\s))[a-z~.\/][\w.~\/-]*(?=\s|$))/gm;
  var paint=function(t,re){var o='',i=0;t.replace(re,function(m,s,k,n,f,at){o+=esc(t.slice(i,at))+'<span class="x-'+(s?'s':k?'k':n?'n':'f')+'">'+esc(m)+'</span>';i=at+m.length;return m;});return o+esc(t.slice(i));};
  body.querySelectorAll('.language-plaintext pre code,pre>code:not([class])').forEach(function(c){var t=c.textContent,s=t.trim();if(c.children.length)return;
    if(/\bindex=|sourcetype|_path\s*==|\b(ip|tcp|udp|http|dns|frame|smb2?|id)\.\w+(\.\w+)*\s*(==|<=|>=|contains|in\b)/.test(s))c.innerHTML=paint(t,Q);
    else if(/^(\S*\/)?(grep|echo|sha256sum|md5sum|xxd|objdump|strings|cat|php|python3?|vol2?|vol3|volatility|file|base64|curl|wget|sudo|apt|cd|ls|nmap|unzip|7z|olevba|oledump|capa|floss)\b(\.py)?(\s|$)/.test(s.split('\n')[0]))c.innerHTML=paint(t,C);});
}

/* ---- diagrams, only fetched by the pages that draw one */
function diagrams(body){
  var bs=[].slice.call(body.querySelectorAll('.language-mermaid'));if(!bs.length)return;
  var ds=bs.filter(function(b){return !b.parentNode.closest('.language-mermaid');}).map(function(b){var d=document.createElement('div');d.className='mermaid';d.dataset.src=b.textContent;d.textContent=b.textContent;(b.closest('pre')||b).replaceWith(d);return d;});
  var run=function(){window.mermaid.initialize({startOnLoad:false,theme:doc.className==='light'?'neutral':'dark'});window.mermaid.run({nodes:ds});};
  window.redraw=function(){if(!window.mermaid)return;ds.forEach(function(d){d.removeAttribute('data-processed');d.textContent=d.dataset.src;});run();};
  // pinned to an exact version, and the browser refuses it if a single byte differs
  var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/mermaid@10.9.3/dist/mermaid.min.js';s.integrity='sha384-R63zfMfSwJF4xCR11wXii+QUsbiBIdiDzDbtxia72oGWfkT7WHJfmD/I/eeHPJyT';s.crossOrigin='anonymous';s.onload=run;document.head.append(s);
}

/* ---- contents list, and the bar that replaces it on small screens */
function contents(body){
  var hs=[].slice.call(body.querySelectorAll('h2,h3,h4,h5')).filter(function(h){return h.id;});if(hs.length<3)return;
  var side=$('side'),bar=$('bar'),cols=side.parentNode,chain=[],p1=null,p2=null;
  hs.forEach(function(h){var l=+h.tagName[1]-1;if(l===1){p1=h;p2=null;}else if(l===2)p2=h;var q=h.querySelector('.qn');chain.push({h:h,l:l,p1:l===1?null:p1,p2:l>2?p2:null,n:q?q.textContent+' '+h.textContent.slice(q.textContent.length):h.textContent});});
  var ch=function(d){return '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';};
  var links=function(){return chain.map(function(x,i){return '<a class="l'+x.l+'" data-i="'+i+'" href="#'+esc(encodeURIComponent(x.h.id))+'">'+esc(x.n)+'</a>';}).join('');};
  side.innerHTML='<nav class="toc" aria-label="On this page"><div class="toch"><span>On this page</span><button type="button" class="fold" aria-label="Collapse the contents list" title="Collapse">'+ch('M14.5 5.5L8 12l6.5 6.5')+'</button></div>'+links()+'<a class="up" href="#main">Back to top</a></nav><button type="button" class="fold" aria-label="Show the contents list" title="On this page">'+ch('M9.5 5.5L16 12l-6.5 6.5')+'</button>';
  bar.innerHTML='<button type="button" aria-expanded="false"><span>On this page <b></b></span><span>Show all</span></button><div class="menu" hidden>'+links()+'</div>';
  side.hidden=bar.hidden=false;
  try{if(localStorage.getItem('contents')==='shut')cols.classList.add('shut');}catch(e){}
  var toc=side.querySelector('.toc'),menu=bar.querySelector('.menu'),btn=bar.querySelector('button'),A=[].slice.call(toc.querySelectorAll('[data-i]')),M=[].slice.call(menu.querySelectorAll('[data-i]')),act=-1;
  var openMenu=function(on){menu.hidden=!on;btn.setAttribute('aria-expanded',on);btn.lastChild.textContent=on?'Close':'Show all';if(on){var a=menu.querySelector('[aria-current]');if(a)menu.scrollTop=Math.max(0,a.offsetTop-menu.offsetTop-80);}};
  function set(i){if(i===act)return;act=i;var c=chain[i],a1=c.p1||c.h,a2=c.p2||c.h,all=chain.length<=14;
    chain.forEach(function(x,j){var vis=all||x.l===1||(x.l===2&&x.p1===a1)||(x.l>2&&x.p1===a1&&x.p2===a2);A[j].hidden=!vis;[A[j],M[j]].forEach(function(a){if(j===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});});
    btn.querySelector('b').textContent=c.n;
    var t=toc.getBoundingClientRect(),y=A[i].getBoundingClientRect();if(y.top<t.top+40)toc.scrollTop-=t.top+40-y.top;else if(y.bottom>t.bottom-40)toc.scrollTop+=y.bottom-t.bottom+40;}
  var tick=0;function spy(){tick=0;var i=0,lim=parseFloat(getComputedStyle(hs[0]).scrollMarginTop)+40;for(var j=0;j<hs.length;j++){if(hs[j].getBoundingClientRect().top>lim)break;i=j;}set(i);}
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(spy);},{passive:true});addEventListener('resize',spy);
  btn.onclick=function(){openMenu(menu.hidden);};
  menu.addEventListener('click',function(e){if(e.target.closest('a'))openMenu(false);});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){openMenu(false);btn.focus();}});
  document.addEventListener('click',function(e){var a=e.target.closest('.toc [data-i],.menu [data-i]');if(!a||calm.matches)return;var h=chain[a.dataset.i].h;h.animate([{color:'var(--ac)'},{color:'var(--ac)',offset:.4},{color:'var(--ink)'}],{duration:700,easing:'ease-out'});});
  toc.querySelector('.up').onclick=function(e){e.preventDefault();history.replaceState(null,'',location.pathname);scrollTo(0,0);};
  side.querySelectorAll('.fold').forEach(function(f){f.onclick=function(){
    var el=[].slice.call(body.children).find(function(e){return e.getBoundingClientRect().bottom>0;}),y=el?el.getBoundingClientRect().top:0,shut=cols.classList.toggle('shut');
    try{localStorage.setItem('contents',shut?'shut':'open');}catch(e){}
    if(el&&scrollY>0)scrollBy(0,el.getBoundingClientRect().top-y);side.querySelector(shut?':scope>.fold':'.toc .fold').focus({preventScroll:true});};});
  spy();
}

/* ---- previous, next and related pages */
function end(c){
  if(!c)return;
  var st=[],nm=function(x){return (x.n?two(x.n)+': ':'')+x.t;},line=c.n?ALL.filter(function(x){return x.n;}).sort(function(a,b){return a.n-b.n;}):c.ser?ALL.filter(function(x){return x.s===c.s;}).sort(function(a,b){return a.o-b.o;}):[],i=line.indexOf(c),kind=c.n?'incident':'lab',pt=c.p||[],k=pt.findIndex(function(p){return p.u===D.url;});
  if(k>0)st.push(['Previous',pt[k-1].n,pt[k-1].u,'']);else if(i>0)st.push(['Previous '+kind,nm(line[i-1]),line[i-1].u,'']);
  if(k>=0&&pt[k+1])st.push(['Next',pt[k+1].n,pt[k+1].u,' next']);else if(i>=0&&line[i+1])st.push(['Next '+kind,nm(line[i+1]),line[i+1].u,' next']);
  if(st.length){$('steps').innerHTML=st.map(function(s){return '<a class="card'+s[3]+'" href="'+esc(s[2])+'"><span>'+esc(s[0])+'</span><span class="t">'+esc(s[1])+'</span></a>';}).join('');$('steps').hidden=false;}
  var ref=c.ref||[],hits=ALL.filter(function(x){return x.tg&&x.tg===c.t;}),links=ALL.filter(function(x){return x!==c&&hits.indexOf(x)<0&&(ref.indexOf(x.u)>=0||(x.p||[]).some(function(p){return ref.indexOf(p.u)>=0;}));});
  var peers=ALL.filter(function(x){return x.b===c.b&&(x.s===c.s||(!x.lab&&!c.lab));}),share=function(x){return x.k.filter(function(t){return c.k.indexOf(t)>=0;}).length;};
  var near=peers.filter(function(x){return x!==c&&links.indexOf(x)<0&&hits.indexOf(x)<0;}).map(function(x,j){return [share(x),j,x];}).sort(function(a,b){return b[0]-a[0]||a[1]-b[1];}).slice(0,4).map(function(a){return a[2];});
  var card=function(x){return '<a class="card" href="'+esc(x.u)+'"><span class="t">'+esc((x.n?'incident-'+two(x.n)+': ':'')+x.t)+'</span><span class="s">'+esc(x.m)+'</span><span class="f">'+esc([x.f,x.k.join(', ')].filter(Boolean).join(', '))+'</span></a>';};
  var h=[['Incidents on this machine',hits],['Pages that link here',links],[c.n?'Other incidents':c.lab?'Other machines':'More in '+(c.b||c.s),near,peers.length>5?'See all '+peers.length:'']].filter(function(g){return g[1].length;}).map(function(g){return '<section><div class="relh"><h2>'+esc(g[0])+'</h2>'+(g[2]?'<a href="'+esc(c.lab?url('home-lab/'):url('ctf-writeups/',{topic:c.b}))+'">'+esc(g[2])+'</a>':'')+'</div><div class="cards">'+g[1].map(card).join('')+'</div></section>';}).join('');
  if(h)related.innerHTML='<div>'+h+'</div>';
}

/* ---- screenshot pop-up */
function zoom(im,from){
  var z=document.createElement('div');z.id='zoom';z.setAttribute('role','dialog');z.setAttribute('aria-modal','true');z.setAttribute('aria-label','Screenshot');
  z.innerHTML='<div class="pop"><button type="button" id="zx" aria-label="Close"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button><img></div>';
  var i=z.querySelector('img');i.src=im.currentSrc||im.src;i.alt=im.alt;if((+im.getAttribute('height')||im.naturalHeight)>(+im.getAttribute('width')||im.naturalWidth)*1.3)i.className='tall';
  var key=function(e){if(e.key==='Escape')shut();else if(e.key==='Tab')e.preventDefault();},shut=function(){document.removeEventListener('keydown',key);z.remove();from.focus({preventScroll:true});};
  z.onclick=shut;document.addEventListener('keydown',key);B.append(z);$('zx').focus({preventScroll:true});
}
})();
