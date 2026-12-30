
(function(){
  // Demo ribbon
  document.getElementById('hideDemo').addEventListener('click',function(){
    document.getElementById('demoBar').hidden = true;
  });

  // Estimator
  var kinds = {
    interior:{label:'Rooms to paint', min:1, max:8, val:3, low:450, high:700,
      note:'Includes paint, patching and two coats. Guide only — condition and access can move the price.'},
    exterior:{label:'House size (bedrooms)', min:1, max:5, val:3, low:1400, high:2100,
      note:'Single storey, includes wash-down, prep and premium exterior paint. Two-storey quoted on site.'},
    rental:{label:'Bedrooms', min:1, max:4, val:2, low:900, high:1250,
      note:'One colour throughout, walls and ceilings. Fast turnaround between tenants.'}
  };
  var current = 'interior';
  var range = document.getElementById('sizeRange');
  var sizeVal = document.getElementById('sizeVal');
  var sizeLabel = document.getElementById('sizeLabel');
  var amount = document.getElementById('estimateAmount');
  var note = document.getElementById('estimateNote');
  function money(n){ return '$' + n.toLocaleString('en-AU'); }
  function update(){
    var k = kinds[current], n = parseInt(range.value,10);
    sizeVal.textContent = n;
    amount.textContent = money(k.low*n) + ' – ' + money(k.high*n);
    note.textContent = k.note;
  }
  document.querySelectorAll('.seg button').forEach(function(btn){
    btn.addEventListener('click',function(){
      document.querySelectorAll('.seg button').forEach(function(b){ b.setAttribute('aria-pressed','false'); });
      btn.setAttribute('aria-pressed','true');
      current = btn.getAttribute('data-kind');
      var k = kinds[current];
      sizeLabel.textContent = k.label;
      range.min = k.min; range.max = k.max; range.value = k.val;
      update();
    });
  });
  range.addEventListener('input',update);
  update();

  // Quote form -> ready-to-send text message (no backend needed)
  var form = document.getElementById('quoteForm');
  var result = document.getElementById('formResult');
  var resultText = document.getElementById('formResultText');
  var smsLink = document.getElementById('smsLink');
  var copyBtn = document.getElementById('copyBtn');
  var lastMessage = '';
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var d = new FormData(form);
    lastMessage = 'Hi Nick and Sam, I’d like a free painting quote.\n' +
      'Name: ' + d.get('name') + '\n' +
      'Mobile: ' + d.get('phone') + '\n' +
      'Suburb: ' + d.get('suburb') + '\n' +
      'Job: ' + d.get('job') +
      (d.get('details') ? '\nDetails: ' + d.get('details') : '');
    resultText.textContent = 'Thanks, ' + String(d.get('name')).split(' ')[0] + '! Your request is ready — tap below to send it straight to Nick and Sam’s phone.';
    smsLink.href = 'sms:+61452434055?&body=' + encodeURIComponent(lastMessage);
    result.hidden = false;
    result.scrollIntoView({behavior:'smooth',block:'nearest'});
  });
  copyBtn.addEventListener('click',function(){
    if(navigator.clipboard && lastMessage){
      navigator.clipboard.writeText(lastMessage).then(function(){
        copyBtn.textContent = 'Copied ✓';
        setTimeout(function(){ copyBtn.textContent = 'Copy details'; },2000);
      });
    }
  });
})();


/* Dynamic effects (2026-12-29): particle hero, reveals, tilt, magnetic buttons. */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* scroll progress + header shadow */
  var bar = document.createElement('div');
  bar.className = 'dyn-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var header = document.querySelector('header.site');
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + '%';
    if (header) header.classList.toggle('dyn-scrolled', scrollY > 24);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* cursor glow */
  if (fine && !reduce) {
    var glow = document.createElement('div');
    glow.className = 'dyn-cursor-glow';
    glow.setAttribute('aria-hidden', 'true');
    document.body.appendChild(glow);
    var gx = -600, gy = -600, tx = gx, ty = gy;
    addEventListener('pointermove', function (e) { tx = e.clientX; ty = e.clientY; }, { passive: true });
    (function follow() {
      gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
      glow.style.left = gx + 'px'; glow.style.top = gy + 'px';
      requestAnimationFrame(follow);
    })();
  }

  /* reveal on scroll + section markers for heading underlines */
  var targets = document.querySelectorAll(
    'section .eyebrow, section h2, section .lead, .svc-row, figure.job, .steps li,' +
    ' .estimator, .review, .areas li, details, .quote-grid > *, .reviews-note');
  targets.forEach(function (el, i) {
    el.classList.add('dyn-reveal');
    el.style.transitionDelay = ((i % 4) * 0.07) + 's';
  });
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('dyn-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    targets.forEach(function (el) { io.observe(el); });
    var sio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) en.target.classList.add('dyn-inview');
      });
    }, { threshold: 0.18 });
    document.querySelectorAll('section').forEach(function (s) { sio.observe(s); });
  } else {
    targets.forEach(function (el) { el.classList.add('dyn-in'); });
    document.querySelectorAll('section').forEach(function (s) { s.classList.add('dyn-inview'); });
  }

  /* hero particle network (paint colours), reacts to pointer */
  var hero = document.querySelector('.hero');
  if (hero && !reduce) {
    var canvas = document.createElement('canvas');
    canvas.className = 'dyn-hero-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext('2d');
    var COLORS = ['255,209,102','255,255,255','56,182,255','255,46,136','0,180,162'];
    var W = 0, H = 0, pts = [], mouse = { x: -9999, y: -9999 }, running = true, raf = 0;
    function resize() {
      var r = hero.getBoundingClientRect();
      var dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(18, Math.min(42, Math.round(W * H / 32000)));
      pts = [];
      for (var i = 0; i < count; i++) pts.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: 5 + Math.random() * 13, ph: Math.random() * 6.28, c: COLORS[i % COLORS.length]
      });
    }
    function step() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      var LINK = 150;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var mdx = p.x - mouse.x, mdy = p.y - mouse.y;
        var md = Math.sqrt(mdx * mdx + mdy * mdy);
        if (md < 150 && md > 0.1) { p.vx += (mdx / md) * 0.035; p.vy += (mdy / md) * 0.035; }
        p.vx *= 0.985; p.vy *= 0.985;
        if (Math.abs(p.vx) < 0.11) p.vx += (Math.random() - 0.5) * 0.02;
        if (Math.abs(p.vy) < 0.11) p.vy += (Math.random() - 0.5) * 0.02;
        p.x += p.vx; p.y += p.vy;
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
        p.ph += 0.02;
        var wob = 1 + Math.sin(p.ph) * 0.12, rr = p.r * wob;
        ctx.fillStyle = 'rgba(' + p.c + ',0.5)';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - rr * 1.5);
        ctx.bezierCurveTo(p.x + rr, p.y - rr * 0.2, p.x + rr * 0.85, p.y + rr, p.x, p.y + rr);
        ctx.bezierCurveTo(p.x - rr * 0.85, p.y + rr, p.x - rr, p.y - rr * 0.2, p.x, p.y - rr * 1.5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(p.x - rr * 0.32, p.y + rr * 0.05, Math.max(1.2, rr * 0.18), 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(step);
    }
    function start() { if (!running) { running = true; step(); } }
    function stop() { running = false; cancelAnimationFrame(raf); }
    resize(); step();
    var rt = 0;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(resize, 180); }, { passive: true });
    hero.addEventListener('pointermove', function (e) {
      var r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { mouse.x = -9999; mouse.y = -9999; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.isIntersecting ? start() : stop(); });
      }, { threshold: 0.02 }).observe(canvas);
    }
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  }

  if (!fine || reduce) return;

  /* gentle 3D tilt: hero photo + gallery (no skew) */
  document.querySelectorAll('.hero-photo, figure.job:not([data-ba])').forEach(function (card) {
    var inner = card.querySelector('img');
    if (!inner) return;
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      inner.style.transform = 'perspective(1000px) rotateX(' + ((0.5 - py) * 5).toFixed(2) +
        'deg) rotateY(' + ((px - 0.5) * 6).toFixed(2) + 'deg) scale(1.04)';
    });
    card.addEventListener('pointerleave', function () { inner.style.transform = ''; });
  });

  /* magnetic primary buttons */
  document.querySelectorAll('.btn-accent, .btn-call').forEach(function (btn) {
    btn.addEventListener('pointermove', function (e) {
      var r = btn.getBoundingClientRect();
      var dx = (e.clientX - r.left) / r.width - 0.5;
      var dy = (e.clientY - r.top) / r.height - 0.5;
      btn.style.translate = (dx * 7).toFixed(1) + 'px ' + (dy * 5).toFixed(1) + 'px';
    });
    btn.addEventListener('pointerleave', function () { btn.style.translate = '0 0'; });
  });

  /* estimator amount pops when it changes */
  var amount = document.querySelector('.estimate-out .amount');
  if (amount && 'MutationObserver' in window) {
    new MutationObserver(function () {
      amount.classList.remove('dyn-pop');
      void amount.offsetWidth;
      amount.classList.add('dyn-pop');
    }).observe(amount, { childList: true, characterData: true, subtree: true });
  }
})();

(function(){var lb=document.createElement('div');lb.className='lb';lb.innerHTML='<button aria-label="Close">×</button><img alt="">';document.body.appendChild(lb);var im=lb.querySelector('img');document.querySelectorAll('figure.job:not([data-ba])').forEach(function(f){f.addEventListener('click',function(){var i=f.querySelector('img');if(!i)return;im.src=i.src;lb.classList.add('open')})});lb.addEventListener('click',function(){lb.classList.remove('open')});document.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('open')})})();

(function(){var ov=document.getElementById('baOverlay'),bf=document.getElementById('baBefore'),af=document.getElementById('baAfter'),ln=document.getElementById('baLine'),rg=document.getElementById('baRange');
var vert=false;function set(v){if(vert){bf.style.clipPath='inset(0 0 '+(100-v)+'% 0)';ln.style.top=v+'%';ln.style.left='0';}else{bf.style.clipPath='inset(0 '+(100-v)+'% 0 0)';ln.style.left=v+'%';ln.style.top='0';}}
rg.addEventListener('input',function(){set(+rg.value);});
document.querySelectorAll('.gallery .job').forEach(function(f){f.addEventListener('click',function(){var img=f.querySelector('img');if(!img)return;
vert=!!f.dataset.vert;ov.classList.toggle('vert',vert);if(f.dataset.ba){bf.style.backgroundImage='url('+img.src+')';af.style.backgroundImage='url('+img.src+')';if(f.dataset.ba==='side'){bf.style.backgroundSize='200% 100%';af.style.backgroundSize='200% 100%';bf.style.backgroundPosition='left center';af.style.backgroundPosition='right center';}else{var sm=parseFloat(f.dataset.seam||'50');bf.style.backgroundSize='100% '+(10000/sm)+'%';af.style.backgroundSize='100% '+(10000/(100-sm))+'%';var rv=f.classList.contains('rev');bf.style.backgroundPosition=rv?'center bottom':'center top';af.style.backgroundPosition=rv?'center top':'center bottom';}rg.style.display='';document.querySelectorAll('.ba-tag').forEach(function(t){t.style.display='';});ln.style.display='';document.querySelector('.ba-cap').style.display='';document.querySelector('.ba-cap').textContent=vert?'Drag the slider up and down — before above, after below.':'Drag the slider — before on the left, after on the right.';}
else{bf.style.backgroundImage='none';af.style.backgroundImage='url('+img.src+')';af.style.backgroundSize='cover';af.style.backgroundPosition='center';rg.style.display='none';document.querySelectorAll('.ba-tag').forEach(function(t){t.style.display='none';});ln.style.display='none';document.querySelector('.ba-cap').style.display='none';set(0);}
rg.value=50;if(f.dataset.ba)set(50);ov.classList.add('open');});});
function close(){ov.classList.remove('open');}
document.getElementById('baClose').addEventListener('click',close);
ov.addEventListener('click',function(e){if(e.target===ov)close();});
document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
var stage=document.getElementById('baStage'),drag=false;
function move(e){var r=stage.getBoundingClientRect(),x=(e.touches?e.touches[0].clientX:e.clientX);var v=Math.max(0,Math.min(100,(x-r.left)/r.width*100));rg.value=v;set(v);}
stage.addEventListener('pointerdown',function(e){drag=true;move(e);});
window.addEventListener('pointermove',function(e){if(drag)move(e);});
window.addEventListener('pointerup',function(){drag=false;});
})();

document.querySelectorAll('figure.job[data-ba]').forEach(f=>{var img=f.querySelector('img');['before','after'].forEach(k=>{var d=document.createElement('div');d.className='ba-thumb '+k;d.style.backgroundImage='url("'+img.src+'")';var sm=parseFloat(f.dataset.seam||'50');if(f.dataset.ba==='1'){d.style.backgroundSize='200% '+(k==='before'?10000/sm:10000/(100-sm))+'%';d.style.backgroundPosition=k==='before'?'50% 0':'50% 100%';}f.insertBefore(d,f.firstChild)});});
new MutationObserver(()=>{document.body.classList.toggle('ba-open',document.querySelector('.ba-overlay.open')!=null)}).observe(document.querySelector('.ba-overlay'),{attributes:true,attributeFilter:['class']});