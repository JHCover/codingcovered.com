// a video plays only when someone presses Play; Copy buttons copy the address
document.querySelectorAll('video').forEach(function(v){var d=document.createElement('div'),b=document.createElement('button');d.className='vid';v.parentNode.insertBefore(d,v);d.appendChild(v);d.appendChild(b);v.controls=false;b.type='button';
function l(){b.textContent=v.paused?'Play':'Pause';b.setAttribute('aria-label',(v.paused?'Play':'Pause')+' the video')}
b.onclick=function(){v.paused?v.play():v.pause()};v.onplay=v.onpause=l;l()});
document.querySelectorAll('.copy[data-copy]').forEach(function(b){b.hidden=false;b.onclick=function(){var t=b.dataset.copy,s=b.textContent;function say(x){b.textContent=x;setTimeout(function(){b.textContent=s},1800)}
if(!navigator.clipboard)return say(t);navigator.clipboard.writeText(t).then(function(){say('Copied')},function(){say(t)})}});
