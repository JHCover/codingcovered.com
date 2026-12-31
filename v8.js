// v8: the picture follows the line you point at; the menu closes like a menu; old addresses inside Home lead on
(function(){var d=document;
d.querySelectorAll('.k-folder').forEach(function(f){var L=f.querySelectorAll('.k-list li>a'),P=f.querySelectorAll('.k-show figure');function on(i){P.forEach(function(p,j){p.classList.toggle('on',i==j)})}
L.forEach(function(a,i){a.addEventListener('mouseenter',function(){on(i)});a.addEventListener('focus',function(){on(i)})})});
var M=d.querySelectorAll('.k-menu,.k-lang');function shut(x){M.forEach(function(m){if(m!=x)m.open=false})}
d.addEventListener('click',function(e){shut(e.target.closest('.k-menu,.k-lang'));if(e.target.closest('.k-tree a'))shut()});
d.addEventListener('keydown',function(e){if(e.key=='Escape')M.forEach(function(m){if(m.open){m.open=false;m.querySelector('summary').focus()}})});
if(d.body.classList.contains('k-home')&&/^#(steps|pricing|questions|see|q-\w+)$/.test(location.hash))location.replace('how-it-works.html'+location.hash);
var O={'p-fix':'finish','p-review':'finish','p-finish':'finish','p-first':'prototype','p-care':'after'}[location.hash.slice(1)];if(O&&d.body.classList.contains('k-home'))location.replace('what-we-build.html#'+O);
var a=/[?&]about=([^&]{1,90})/.exec(location.search);if(a&&d.querySelector('.helper'))try{d.body.dataset.about=decodeURIComponent(a[1].replace(/\+/g,' '))}catch(e){}
})();
