/* The review bar of the test version. It runs only where it was switched on, and what you answer stays in this browser. */
(function(){
if(window.devReview)return;window.devReview=1;
var base=new URL('..',document.currentScript.src).href,real=new URL('..',base).href;
(function(R){if(!R)return;
var C=R.changes,K='dev-review-'+R.review,S,wide=matchMedia('(min-width:1000px)'),inDemo=/\/demos\/.+/.test(location.pathname.replace(/index\.html$/,''));
function load(){var d;try{d=JSON.parse(localStorage.getItem(K))}catch(e){}S=Object.assign({cur:0,place:0,hide:false,list:null,seen:[],a:{},note:'',go:false},d||{})}
var kept=true;function save(){try{localStorage.setItem(K,JSON.stringify(S));kept=true}catch(e){kept=false}}
load();
var $=function(i){return root.getElementById(i)},ch=function(n){return C.find(function(c){return c.n===n})},idx=function(){return C.findIndex(function(c){return c.n===S.cur})};
var A=function(n){return Object.assign({keep:true,choice:'',note:''},S.a[n])},set=function(n,f){S.a[n]=Object.assign(A(n),f);save();paint()};
var norm=function(p){return p.replace(/(^|\/)index(\.html)?$/,'$1').replace(/\.html$/,'').replace(/\/$/,'')},here=norm(location.href.split(/[?#]/)[0].slice(base.length));
var place=function(){return ch(S.cur).places[S.place]||ch(S.cur).places[0]},onPage=function(){return S.cur&&norm(place().new.at)===here};
var pageName=function(at){return R.pages[norm(at)]||'another page'};

/* find a spot, open its folds, mark it. Used here and in the real page beside it */
function spot(doc,x){(x.open||[]).forEach(function(q){doc.querySelectorAll(q).forEach(function(d){d.open=true})});
 var box=(x.box||[]).reduce(function(l,q){return l.concat([].slice.call(doc.querySelectorAll(q)))},[]),hit=[];
 (x.ring||[]).forEach(function(t){box.some(function(b){var w=doc.createTreeWalker(b,4),n;while(n=w.nextNode())if(n.data.indexOf(t)>-1){var p=n.parentElement;while(p!==b&&doc.defaultView.getComputedStyle(p).display==='inline')p=p.parentElement;hit.push(p);return true}})});
 return hit.length?hit:box}
function style(doc){if(doc.devReviewSheet)return;doc.devReviewSheet=1;var s=new doc.defaultView.CSSStyleSheet();s.replaceSync('.dev-review-mark{outline:3px solid #d3321f!important;outline-offset:5px;border-radius:9px 14px 8px 12px}.dev-review-mark.other{outline-width:2px!important;outline-style:dashed!important}@media print{.dev-review-mark{outline:0!important}}');doc.adoptedStyleSheets=doc.adoptedStyleSheets.concat(s)}
function unmark(){document.querySelectorAll('.dev-review-mark').forEach(function(e){e.classList.remove('dev-review-mark','other')})}
function mark(){unmark();if(!onPage()||S.hide)return[];style(document);ch(S.cur).places.forEach(function(p,i){if(i!==S.place&&norm(p.new.at)===here)spot(document,Object.assign({},p.new,{open:[]})).forEach(function(e){e.classList.add('dev-review-mark','other')})});
 var l=spot(document,place().new);l.forEach(function(e){e.classList.remove('other');e.classList.add('dev-review-mark')});return l}
function top_(l){return Math.min.apply(0,l.map(function(e){return e.getBoundingClientRect().top}))}
var moved=false;['wheel','touchmove','keydown'].forEach(function(t){addEventListener(t,function(e){if(e.target!==host)moved=true},{passive:true})});
/* on a computer it stands over the side menu, or on the right where a page has none */
function side(l){if(!wide.matches||!l.length){$('w').classList.remove('right');return}$('w').classList.toggle('right',Math.min.apply(0,l.map(function(e){return e.getBoundingClientRect().left}))<366)}
var later=[];function jump(){moved=false;later.forEach(clearTimeout);var l=mark();function s(){if(l.length&&!moved)scrollTo({top:top_(l)+scrollY-(wide.matches?90:(place().new.ring||[]).length?130:28),behavior:'instant'});side(l)}s();later=[150,500,1200].map(function(t){return setTimeout(s,t)})}
function go(n,p){S.cur=n;S.place=p||0;if(S.seen.indexOf(n)<0)S.seen.push(n);if(!wide.matches)S.list=false;S.hide=false;
 if(onPage()){S.go=false;save();paint();jump()}else{S.go=true;save();var at=place().new.at;location.href=base+at+(/\/$/.test(at)?'':'.html')}}

/* the bar, kept apart from the page's own styles */
var host=document.createElement('div'),root=host.attachShadow({mode:'open'});host.id='dev-review';
var css=
':host{all:initial;font-family:"Libre Franklin","Segoe UI",Roboto,Arial,sans-serif}#keept{white-space:nowrap}*{box-sizing:border-box;margin:0}[hidden]{display:none!important}'+
'#w{position:fixed;z-index:99990;left:0;right:0;bottom:0;max-height:88vh;max-height:88dvh;display:flex;flex-direction:column;background:rgba(27,27,26,.9);color:#fff;font:400 16px/1.4 "Libre Franklin","Segoe UI",Roboto,Arial,sans-serif;padding:9px 14px calc(10px + env(safe-area-inset-bottom));border-radius:15px 11px 0 0}'+
'button,a.b{font:600 15px/1.15 inherit;font-family:inherit;color:#fff;background:none;border:1.5px solid rgba(255,255,255,.55);border-radius:9px;min-height:44px;padding:6px 13px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}'+
'button:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #ffc42e;outline-offset:2px}button:disabled{opacity:.35}'+
'.go{background:#ffc42e;border-color:#ffc42e;color:#1b1b1a}.q{border-color:transparent;text-decoration:underline;text-underline-offset:.16em;padding-inline:7px;font-weight:400}'+
'.r{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.e{margin-left:auto}h2{font-size:19px;line-height:1.2;font-weight:700;flex:1;min-width:0}#line{font-size:15px;line-height:1.35;margin:1px 0 8px;color:#e9e6de}#away{font-size:15px;margin:0 0 8px}'+
'label{display:inline-flex;align-items:center;gap:9px;min-height:44px;font-weight:600;cursor:pointer;padding-right:5px}input{appearance:none;width:25px;height:25px;margin:0;border:2px solid #fff;border-radius:5px 6px 4px 6px;display:grid;place-items:center;cursor:pointer;flex:none}input:checked{background:#fff}input:checked:after{content:"";width:7px;height:13px;border:solid #1b1b1a;border-width:0 3px 3px 0;transform:translateY(-2px) rotate(42deg)}'+
'#pick{margin:0 0 8px}#pick button{flex:1}[aria-pressed=true]{background:#fff;color:#1b1b1a;border-color:#fff}textarea{display:block;width:100%;height:74px;font:400 16px/1.4 inherit;font-family:inherit;padding:8px 10px;border:0;border-radius:4px 10px 5px 9px;background:#fff;color:#1b1b1a;margin:0 0 8px;resize:vertical}'+
'.m{margin-top:10px}#out{height:130px}#r2{margin-top:8px;flex-wrap:nowrap}#r2 button{padding-inline:11px}#places{gap:5px;flex-wrap:nowrap}#r2 #places button{min-width:35px;padding:6px 2px}#see{white-space:nowrap}#r1{flex-wrap:nowrap}#L{overflow-y:auto;overscroll-behavior:contain;margin:4px -6px 8px;padding:0 6px;min-height:0;flex:1 1 auto}ol{list-style:none;padding:0;margin:8px 0}li{display:flex;align-items:center;gap:10px;border-top:1px solid rgba(255,255,255,.22);padding:0 4px}li.on{background:rgba(255,196,46,.24);border-radius:0 9px 9px 0}li button{flex:1;display:block;text-align:left;border:0;border-radius:0;font-weight:600;font-size:16px;padding:8px 0;min-height:48px}li small{display:block;font-weight:400;font-size:14px;color:#d9d5cb;margin-top:2px}li small.c{color:#ffd569}li i{font-style:normal;font-size:19px;width:20px;text-align:center}'+
'p.s{font-size:15px;color:#e9e6de;margin:0 0 8px}#pill{position:fixed;z-index:99990;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));background:rgba(27,27,26,.85);border-color:#ffc42e;border-radius:22px 20px 23px 19px}'+
'#live{position:fixed;inset:0;z-index:99995;background:#1b1b1a;color:#fff;display:flex;flex-direction:column;font:400 16px/1.35 "Libre Franklin","Segoe UI",Roboto,Arial,sans-serif}#live .r{padding:7px 12px;flex-wrap:nowrap}#live p{flex:1}#live iframe{flex:1;border:0;background:#fff;width:100%}'+
'@media(min-width:1000px){#w{left:14px;right:auto;bottom:14px;width:348px;border-radius:15px 11px 14px 10px;padding:12px 14px;max-height:calc(100vh - 70px)}#w.right{left:auto;right:14px}#pill{right:auto;left:14px}#r1,#r2{gap:6px}#r1 button{padding-inline:9px;font-size:14px}#r2 button{padding-inline:9px;font-size:14px}#r2 #places button{min-width:30px}#places{gap:4px!important}li button{min-height:0;padding:6px 0 7px;font-size:15px}li small{display:inline;margin-left:7px;font-size:13px}}@media print{#w,#pill,#live{display:none}}'+
'';root.innerHTML='<div id="w" role="region" aria-label="Review of the new version"><div class="r"><h2 id="name"></h2><button class="q" id="hide" type="button">Hide</button></div>'+
'<p id="line"></p><p id="away"></p><div id="pick" class="r" hidden><button type="button" id="pout">Take it out</button><button type="button" id="pchange">Change it</button></div><textarea id="note" aria-label="Notes" maxlength="3000" hidden></textarea>'+
'<div id="L" hidden><div class="r"><button type="button" id="ca">Check all</button><button type="button" id="ua">Uncheck all</button><button type="button" class="q" id="undo" hidden>Undo</button></div><ol id="ol"></ol><p class="s" id="count"></p><div class="r"><button type="button" class="go" id="done">I\u2019m done</button><button type="button" class="q" id="off">Switch the bar off</button></div>'+
'<div id="end" hidden><p class="s m">Your answers are only in this browser. Copy them and paste them in the chat.</p><textarea id="gen" aria-label="Anything else?" placeholder="Anything else?" maxlength="3000"></textarea><textarea id="out" aria-label="Your answers as text" readonly></textarea><div class="r"><button type="button" class="go" id="copy">Copy my answers</button><button type="button" id="share" hidden>Share</button><span id="said" role="status"></span></div></div></div>'+
'<div class="r" id="r1"><label><input type="checkbox" id="keep"><span id="keept">Keep</span></label><button type="button" id="nb">Note</button><button type="button" id="see" class="e">See the live one</button></div>'+
'<div class="r" id="r2"><button type="button" id="all">List</button><span class="r" id="places"></span><button type="button" class="e" id="back">Back</button><button type="button" class="go" id="next">Next</button></div></div>'+
'<button type="button" id="pill"></button><div id="live" role="dialog" aria-label="The live page" hidden><div class="r"><p id="livep"></p><button type="button" id="x" class="go">Close</button></div></div>';
function sheet(t,w){var s=new (w||window).CSSStyleSheet();s.replaceSync(t);return s}root.adoptedStyleSheets=[sheet(css)];document.body.append(host);

var noteOpen=false,undo=null,ended=false,word=function(a){return a.keep?'keep':a.choice==='out'?'out':a.choice==='change'?'change':'open'};
function tally(){var t={keep:0,out:0,change:0,open:0};C.forEach(function(c){t[word(A(c.n))]++});return t}
function sum(){var t=tally(),left=C.length-S.seen.length;return[t.keep+' to keep',t.out&&t.out+' to take out',t.change&&t.change+' to change',t.open&&t.open+' to decide'].filter(Boolean).join(', ')+'.'+(left?' '+left+' not looked at yet.':'')}
function text(){var by=function(w){return C.filter(function(c){return word(A(c.n))===w})},nums=function(l){return l.map(function(c){return c.n}).join(', ')},row=function(c){return c.n+' '+c.name+(A(c.n).note?': '+A(c.n).note.trim():'')};
 var unseen=C.filter(function(c){return S.seen.indexOf(c.n)<0}),o=['My website review ('+R.review+')'],k=by('keep');
 if(k.length)o.push('Keep: '+nums(k));if(by('out').length)o.push('Take out:\n'+by('out').map(row).join('\n'));if(by('change').length)o.push('Change:\n'+by('change').map(row).join('\n'));if(by('open').length)o.push('Unchecked, not decided yet:\n'+by('open').map(row).join('\n'));
 var kn=k.filter(function(c){return A(c.n).note.trim()});if(kn.length)o.push('Notes on what I keep:\n'+kn.map(row).join('\n'));if(unseen.length)o.push('Not looked at: '+nums(unseen));if(S.note.trim())o.push('Anything else: '+S.note.trim());return o.join('\n')}
function t(i,s){if($(i).textContent!==s)$(i).textContent=s}
var rows=C.map(function(c){var li=document.createElement('li');li.innerHTML='<input type="checkbox"><button type="button"><span></span> <small></small></button><i aria-hidden="true"></i>';var i=li.children[0],b=li.children[1];i.setAttribute('aria-label','Keep '+c.name);i.onchange=function(){set(c.n,{keep:i.checked})};b.children[0].textContent=c.n+'. '+c.name;b.onclick=function(){go(c.n)};$('ol').append(li);return li});
function paint(){var list=S.list===null?wide.matches&&!!S.cur:S.list,c=S.cur&&ch(S.cur),a=c&&A(S.cur),hide=S.hide||(inDemo&&!S.demo);
 $('w').hidden=hide;$('pill').hidden=!hide;t('pill',c?'Review, '+(idx()+1)+' of '+C.length:'Review');
 t('name',c?c.n+'. '+c.name:C.length+' changes to look at');t('line',c?c.line:'Press Start, and it takes you to each one. Your answers stay in this browser until you send them.');
 var away=c&&!onPage();$('away').hidden=!away;if(away){$('away').textContent='This one is on '+pageName(place().new.at)+'. ';var b=document.createElement('button');b.type='button';b.className='q';b.textContent='Take me there';b.onclick=function(){go(S.cur,S.place)};$('away').append(b)}
 $('L').hidden=!list;$('all').setAttribute('aria-pressed',!!list);$('r1').hidden=!c;$('line').hidden=!!(c&&list&&!wide.matches);
 $('pick').hidden=!c||a.keep;if(c){$('keep').checked=a.keep;t('keept',a.keep?'Keep':'Not keeping');$('pout').setAttribute('aria-pressed',a.choice==='out');$('pchange').setAttribute('aria-pressed',a.choice==='change');
  $('note').hidden=!(noteOpen||a.note||(!a.keep&&a.choice==='change'));$('note').placeholder=!a.keep&&a.choice==='change'?'What should change?':'Your note';if(root.activeElement!==$('note'))$('note').value=a.note;$('nb').hidden=!$('note').hidden}else $('note').hidden=true;
 var many=c&&c.places.length>1;$('places').hidden=!many;if(many)$('places').replaceChildren.apply($('places'),c.places.map(function(p,i){var b=document.createElement('button');b.type='button';b.textContent=i+1;b.setAttribute('aria-label','Place '+(i+1)+' of '+c.places.length+', on '+pageName(p.new.at));b.setAttribute('aria-pressed',i===S.place);b.onclick=function(){go(S.cur,i)};return b}));
 $('back').hidden=!c;$('back').disabled=c&&idx()===0;t('next',!c?'Start':idx()===C.length-1?'Finish':'Next');
 rows.forEach(function(li,i){var n=C[i].n,x=A(n),s=li.querySelector('small'),w=word(x);li.className=n===S.cur?'on':'';li.children[0].checked=x.keep;s.textContent=w==='keep'?(x.note?'with a note':''):w==='out'?'take it out':w==='change'?'change it':'take it out or change it?';s.className=w==='keep'?'':'c';li.lastChild.textContent=S.seen.indexOf(n)>-1&&n!==S.cur?'\u2713':'';li.children[1].setAttribute('aria-label',C[i].n+'. '+C[i].name+(s.textContent?', '+s.textContent:'')+(li.lastChild.textContent?', looked at':''))});
 t('count',sum());$('undo').hidden=!undo;$('end').hidden=!ended;if(ended){if(root.activeElement!==$('gen'))$('gen').value=S.note;$('out').value=text()}
 if(!kept)t('said','This browser doesn\u2019t keep answers. Copy them before you leave.');
 document.documentElement.style.scrollPaddingBottom='';requestAnimationFrame(function(){document.body.style.paddingBottom=hide||wide.matches||inDemo?'':$('w').offsetHeight+'px'})}
$('keep').onchange=function(e){set(S.cur,{keep:e.target.checked})};$('pout').onclick=function(){set(S.cur,{choice:'out'})};$('pchange').onclick=function(){set(S.cur,{choice:'change'});$('note').focus()};
$('nb').onclick=function(){noteOpen=true;paint();$('note').focus()};$('note').oninput=function(e){S.a[S.cur]=Object.assign(A(S.cur),{note:e.target.value});save();if(ended)$('out').value=text()};$('note').onblur=paint;
$('gen').oninput=function(e){S.note=e.target.value;save();$('out').value=text()};
$('next').onclick=function(){noteOpen=false;var i=S.cur?idx()+1:0;if(i<C.length)go(C[i].n);else finish()};$('back').onclick=function(){noteOpen=false;go(C[Math.max(0,idx()-1)].n)};
$('all').onclick=function(){S.list=$('L').hidden;ended=false;save();paint();var on=root.querySelector('li.on');if(S.list&&on)$('L').scrollTop=on.offsetTop-$('L').offsetTop-60};
function finish(){ended=true;S.list=true;save();paint();$('L').scrollTop=$('L').scrollHeight}$('done').onclick=finish;
function all(k){undo=C.map(function(c){return A(c.n).keep});C.forEach(function(c){S.a[c.n]=Object.assign(A(c.n),{keep:k})});save();paint()}$('ca').onclick=function(){all(true)};$('ua').onclick=function(){all(false)};$('undo').onclick=function(){var u=undo;undo=null;C.forEach(function(c,i){S.a[c.n]=Object.assign(A(c.n),{keep:u[i]})});save();paint()};
$('hide').onclick=function(){if(inDemo)S.demo=false;else S.hide=true;save();mark();paint()};$('pill').onclick=function(){S.hide=false;if(inDemo)S.demo=true;save();mark();paint()};
$('off').onclick=function(){try{localStorage.removeItem('dev-review')}catch(e){}unmark();host.remove();document.body.style.paddingBottom=''};
$('copy').onclick=function(){var s=text(),ok=function(){t('said','Copied. Paste it in the chat.')},old=function(){$('out').focus();$('out').select();var y=false;try{y=document.execCommand('copy')}catch(e){}y?ok():t('said','Hold the text above to copy it.')};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s).then(ok,old):old()};
if(navigator.share){$('share').hidden=false;$('share').onclick=function(){navigator.share({text:text()}).then(function(){},function(){})}}
$('see').onclick=function(){var x=place().live,at=x.at||ch(S.cur).livePage,f=document.createElement('iframe');f.title='The live page';t('livep',x.at?'Live now, '+pageName(at):'Nothing like this on the live site yet. This is its page, '+pageName(at)+'.');
 f.onload=function(){try{var d=f.contentDocument;if(!x.at)return;style(d);var l=spot(d,x);l.forEach(function(e){e.classList.add('dev-review-mark')});var s=function(){if(l.length)f.contentWindow.scrollTo({top:top_(l)+f.contentWindow.scrollY-40,behavior:'instant'})};s();setTimeout(s,400)}catch(e){}};
 f.src=real+at+(/\/$/.test(at)?'':'.html');$('live').append(f);$('live').hidden=false;$('x').focus()};
$('x').onclick=function(){$('live').hidden=true;$('live').querySelector('iframe').remove();$('see').focus()};
root.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('live').hidden)$('x').click();e.stopPropagation()});
addEventListener('storage',function(e){if(e.key===K){load();mark();paint()}});addEventListener('pageshow',function(e){if(e.persisted){load();mark();paint()}});wide.addEventListener('change',paint);
var first=S.go;S.go=false;if(first)save();paint();if(first&&onPage())jump();else side(mark());
})(window.devReviewList);
})();
