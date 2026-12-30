// a video plays only when someone presses Play; Copy buttons copy the address
document.querySelectorAll('video').forEach(function(v){var d=document.createElement('div'),b=document.createElement('button');d.className='vid';v.parentNode.insertBefore(d,v);d.appendChild(v);d.appendChild(b);v.controls=false;b.type='button';
function l(){b.textContent=v.paused?'Lecture':'Pause';b.setAttribute('aria-label',(v.paused?'Lecture':'Pause')+' the video')}
b.onclick=function(){v.paused?v.play():v.pause()};v.onplay=v.onpause=l;l()});
document.querySelectorAll('.copy[data-copy]').forEach(function(b){b.hidden=false;b.onclick=function(){var t=b.dataset.copy,s=b.textContent;function say(x){b.textContent=x;setTimeout(function(){b.textContent=s},1800)}
if(!navigator.clipboard)return say(t);navigator.clipboard.writeText(t).then(function(){say('Copié')},function(){say(t)})}});
// help with the first message: builds an email from three answers. Nothing is sent or saved here.
document.querySelectorAll('.helper').forEach(function(f){f.hidden=false;var $=function(i){return document.getElementById(i)},to='sales@codingcovered.com',sub='Un projet pour Coding Covered';
function text(){var o=[],p=[['m-who','De'],['m-want','Ce que je veux faire créer ou réparer'],['m-now','Ce que j’utilise aujourd’hui'],['m-when','Date limite']];p.forEach(function(x){var v=$(x[0]).value.trim();if(v)o.push(x[1]+':\n'+v)});return o.join('\n\n')}
function set(){var b=encodeURIComponent(text()),s=encodeURIComponent(sub);$('m-mail').href='mailto:'+to+'?subject='+s+'&body='+b;$('m-gmail').href='https://mail.google.com/mail/?view=cm&fs=1&to='+encodeURIComponent(to)+'&su='+s+'&body='+b}
document.querySelectorAll('a[data-about]').forEach(function(a){a.addEventListener('click',function(){sub=a.dataset.about;var p=f.querySelector('.about-line');p.textContent='Concernant : '+sub;p.hidden=false;set()})});['m-gmail','m-mail'].forEach(function(i){$(i).addEventListener('click',function(){$('m-note').textContent='Votre messagerie devrait s’être ouverte, avec le message déjà rédigé. Cliquez sur Envoyer dans votre messagerie. Si rien ne s’est ouvert, utilisez Copier le message.'})});var d=document.body.dataset.about;if(d)(function(){sub=d;var p=f.querySelector('.about-line');p.textContent='Concernant : '+d;p.hidden=false})();f.oninput=set;f.onsubmit=function(e){e.preventDefault()};set();
$('m-copy').onclick=function(){var b=this,s=b.textContent,t='À : '+to+'\nObjet : '+sub+'\n\n'+text();function say(x){b.textContent=x;setTimeout(function(){b.textContent=s},1800)}
if(!navigator.clipboard)return say('Copie impossible');navigator.clipboard.writeText(t).then(function(){say('Copié')},function(){say('Copie impossible')})}});
// a link to a folded part opens it, with whatever it sits in
(function(){var old={'p-fix':'finish','p-review':'finish','p-finish':'finish','p-first':'prototype','p-care':'after'};
function o(){var h=location.hash.slice(1),d=h&&document.getElementById(h),e;if(!d){if(old[h]&&/(^|\/)(index\.html)?$/.test(location.pathname))location.replace('what-we-build.html#'+old[h]);return}
for(e=d.closest('details');e;e=e.parentElement&&e.parentElement.closest('details'))e.open=true;d.scrollIntoView()}
addEventListener('hashchange',o);document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash)setTimeout(o)});o();
addEventListener('beforeprint',function(){document.querySelectorAll('main details').forEach(function(d){d.open=true})})})();
