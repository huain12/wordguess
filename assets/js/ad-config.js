/* Adsterra ONLY banner+Social, adult OFF. Labelled, away from board/keyboard, reserved space. */
window.WG_ADS={enabled:true,placements:{
header:`<script>atOptions={'key':'6755d3ffc65410494851128eed08e20b','format':'iframe','height':90,'width':728,'params':{}};<\/script><script src="https://www.highperformanceformat.com/6755d3ffc65410494851128eed08e20b/invoke.js"><\/script>`,
belowBoard:`<script>atOptions={'key':'d90710f9bdbdefa067ce5533aef09953','format':'iframe','height':50,'width':320,'params':{}};<\/script><script src="https://www.highperformanceformat.com/d90710f9bdbdefa067ce5533aef09953/invoke.js"><\/script>`,
belowInstructions:`<script>atOptions={'key':'be7ffe4332e1e87ba5976d1004d75a06','format':'iframe','height':250,'width':300,'params':{}};<\/script><script src="https://www.highperformanceformat.com/be7ffe4332e1e87ba5976d1004d75a06/invoke.js"><\/script>`,
sidebar:`<script>atOptions={'key':'be7ffe4332e1e87ba5976d1004d75a06','format':'iframe','height':250,'width':300,'params':{}};<\/script><script src="https://www.highperformanceformat.com/be7ffe4332e1e87ba5976d1004d75a06/invoke.js"><\/script>`,
side160:`<script>atOptions={'key':'3e3b26fb7e9cc0a75297592d825a96c0','format':'iframe','height':600,'width':160,'params':{}};<\/script><script src="https://www.highperformanceformat.com/3e3b26fb7e9cc0a75297592d825a96c0/invoke.js"><\/script>`,
footer:`<script>atOptions={'key':'d90710f9bdbdefa067ce5533aef09953','format':'iframe','height':50,'width':320,'params':{}};<\/script><script src="https://www.highperformanceformat.com/d90710f9bdbdefa067ce5533aef09953/invoke.js"><\/script>`,
socialBar:`<script src="https://www.highperformanceformat.com/88e8881042755d8248bdf68f71172ccb/invoke.js"><\/script>`}};
document.addEventListener('DOMContentLoaded',function(){setTimeout(function(){try{var P=window.WG_ADS.placements;function slot(code,w,h){var d=document.createElement('div');d.className='ad-slot wg-extra-ad';d.setAttribute('aria-label','Advertisement');d.style.cssText='text-align:center;margin:24px auto;max-width:100%;overflow:hidden;min-height:'+(h+18)+'px';d.innerHTML='<div style="font-size:11px;letter-spacing:.15em;text-transform:uppercase;opacity:.6;margin-bottom:6px">Advertisement</div>';var m=code.match(/'key':'([a-f0-9]+)'/);if(m){(window.__wgQ=window.__wgQ||[]).push([d,m[1],w,h]);if(!window.__wgBusy){window.__wgBusy=1;setTimeout(function next(){var it=window.__wgQ.shift();if(!it){window.__wgBusy=0;return}window.atOptions={'key':it[1],'format':'iframe','height':it[3],'width':it[2],'params':{}};var sc=document.createElement('script');sc.src='https://www.highperformanceformat.com/'+it[1]+'/invoke.js';sc.onload=sc.onerror=function(){setTimeout(next,400)};it[0].appendChild(sc)},50)}}return d}var path=location.pathname;var isHome=/\/wordguess\/(index\.html)?$/.test(path);var isGame=/\/(daily|unlimited|four-letter|six-letter|hard-mode|timed)\//.test(path);if(isHome){var codes=[P.belowInstructions,P.header,P.belowBoard,P.sidebar,P.footer];var sizes=[[300,250],[728,90],[320,50],[300,250],[320,50]];var hs=document.querySelectorAll('main h2');for(var i=0;i<5;i++){var s=slot(codes[i],sizes[i][0],sizes[i][1]);if(hs[i]&&hs[i].parentNode){hs[i].parentNode.insertBefore(s,hs[i])}else{document.querySelector('main').appendChild(s)}}}if(isGame){var st=document.createElement('style');st.textContent='.wg-rail{position:fixed;top:0;height:100vh;width:172px;z-index:5;display:none;pointer-events:none}.wg-rail .wg-extra-ad{position:sticky;top:90px;width:160px;margin:0 auto;pointer-events:auto}@media(min-width:1500px){.wg-rail{display:block}}.wg-rail-l{left:8px}.wg-rail-r{right:8px}';document.head.appendChild(st);['r'].forEach(function(side){var rail=document.createElement('div');rail.className='wg-rail wg-rail-'+side;var d=slot(P.side160,160,600);d.style.margin='0 auto';rail.appendChild(d);document.body.appendChild(rail)})}var ss=document.createElement('script');ss.src='https://www.highperformanceformat.com/88e8881042755d8248bdf68f71172ccb/invoke.js';document.body.appendChild(ss);}catch(e){}},600)});
/* Collapse empty ad slots: filled ads keep full height, no-fill slots stop leaving a blank gap.
   Space stays reserved while a slot's invoke script loads (low layout shift). If no creative
   (iframe/img/etc. at least 20px tall) appears within 6s of that script being added, the slot
   collapses completely; a late fill re-expands it. Sequential ad loading is unchanged. */
(function () {
  var GRACE_MS = 6000;      // after a slot's invoke script is added
  var NO_SCRIPT_MS = 25000; // slot queued/stalled with no invoke script at all
  var seen = new WeakMap();
  function hasCreative(el) {
    var nodes = el.querySelectorAll('iframe,img,video,canvas,object,embed,a');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i], r = n.getBoundingClientRect();
      var declared = parseInt(n.getAttribute('height') || (n.style && n.style.height) || '0', 10);
      if ((r.height >= 20 && r.width >= 20) || declared >= 20) return true;
    }
    return false;
  }
  function setState(el, state) {
    if (el.getAttribute('data-ad-state') === state) return;
    el.setAttribute('data-ad-state', state);
    if (state === 'filled') {
      el.classList.remove('ad-empty');
      el.style.minHeight = '0px'; // height = label + creative, no extra reserved gap
    } else if (state === 'empty') {
      el.classList.add('ad-empty');
    } else {
      el.classList.remove('ad-empty');
    }
  }
  var last = 0, pending = null;
  function tick() {
    var now = Date.now();
    if (now - last < 400) {
      if (!pending) pending = setTimeout(function () { pending = null; tick(); }, 400);
      return;
    }
    last = now;
    document.querySelectorAll('.ad-slot').forEach(function (el) {
      if (hasCreative(el)) { setState(el, 'filled'); return; }
      if (el.getAttribute('data-ad-state') === 'filled') return;
      var rec = seen.get(el);
      if (!rec) { rec = { slotAt: now, scriptAt: 0 }; seen.set(el, rec); }
      if (!rec.scriptAt && el.querySelector('script')) {
        rec.scriptAt = now;
        if (el.getAttribute('data-ad-state') === 'empty') setState(el, 'loading');
      }
      var waited = rec.scriptAt ? now - rec.scriptAt : now - rec.slotAt;
      var limit = rec.scriptAt ? GRACE_MS : NO_SCRIPT_MS;
      if (waited >= limit) setState(el, 'empty');
    });
  }
  function start() {
    var st = document.createElement('style');
    st.textContent = '.ad-slot.ad-empty{display:none!important}';
    document.head.appendChild(st);
    tick();
    var iv = setInterval(tick, 500);
    var mo = new MutationObserver(tick);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'height', 'width'] });
    setTimeout(function () { clearInterval(iv); mo.disconnect(); tick(); }, 90000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
