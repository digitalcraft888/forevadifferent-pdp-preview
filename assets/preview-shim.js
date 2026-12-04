/* Preview-only shim: fakes Shopify's cart API, Dawn's <product-form> and <cart-drawer>. Not part of the theme. */
(function(){
  var L=window.PV, locale=L.lang==='nl'?'nl-NL':'en-IE';
  var money=function(c){return new Intl.NumberFormat(locale,{style:'currency',currency:'EUR'}).format(c/100)};
  var CAT={1000:['S'],1001:['M'],1002:['L'],1003:['XL'],1004:['XXL']};
  var NAMES={nl:{main:'Foreva Different Layered Longsleeve – Washed Black',beanie:'Foreva Broken Heart Beanie',tote:'Foreva Label Tote'},en:{main:'Foreva Different Layered Long Sleeve – Washed Black',beanie:'Foreva Broken Heart Beanie',tote:'Foreva Label Tote'}}[L.lang];
  function info(id){id=+id;var base=(document.querySelector('script[src*="preview-shim"]').getAttribute('src')).replace('preview-shim.js','img/');
    if(id>=1000&&id<1100)return{title:NAMES.main,price:6995,size:CAT[id][0],img:base+'fd-front.jpg'};
    if(id===2000)return{title:NAMES.beanie,price:2995,size:'',img:base+'fd-x-beanie.jpg'};
    return{title:NAMES.tote,price:2495,size:'',img:base+'fd-x-tote.jpg'};}
  var KEY='fd_preview_cart';
  function load(){try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}}
  function save(c){localStorage.setItem(KEY,JSON.stringify(c))}
  function totals(c){var sub=c.reduce(function(s,i){return s+info(i.id).price*i.q},0);
    var bundle=c.some(function(i){return+i.id<1100})&&c.some(function(i){return+i.id>=2000});
    var disc=bundle?Math.round(sub*.1):0;return{sub:sub,disc:disc,total:sub-disc}}
  window.routes={cart_url:'/cart',cart_add_url:'/cart/add'};
  var realFetch=window.fetch.bind(window);
  window.fetch=function(u,o){
    var url=String(u);
    if(/\/cart\.js/.test(url)){var t=totals(load());return Promise.resolve(new Response(JSON.stringify({items_subtotal_price:t.total,total_price:t.total,items:load()}),{headers:{'Content-Type':'application/json'}}))}
    if(/\/cart\/add/.test(url)){var cart=load(),ids=[];
      if(o&&o.body instanceof FormData){ids=[{id:o.body.get('id'),quantity:1}]}
      else if(o&&o.body){ids=JSON.parse(o.body).items}
      ids.forEach(function(it){var f=cart.filter(function(c){return c.id==it.id})[0];if(f)f.q+=it.quantity;else cart.push({id:it.id,q:it.quantity})});
      save(cart);return Promise.resolve(new Response(JSON.stringify({items:ids,sections:{}}),{headers:{'Content-Type':'application/json'}}))}
    return realFetch(u,o)};
  function count(){var n=load().reduce(function(s,i){return s+i.q},0),el=document.getElementById('pv-count');el.textContent=n;el.hidden=!n}
  function render(flash){
    var c=load(),t=totals(c),h='';
    if(flash)h+='<div class="pv-added">'+L.added+'</div>';
    if(!c.length)h+='<p>'+L.empty+'</p>';
    c.forEach(function(i){var d=info(i.id);h+='<div class="pv-line"><img src="'+d.img+'" alt=""><div><b>'+d.title+'</b><small>'+(d.size?d.size+' · ':'')+'× '+i.q+'</small></div><div>'+money(d.price*i.q)+'</div></div>'});
    document.getElementById('pv-items').innerHTML=h;
    var rem=Math.max(0,10000-t.total),p=Math.min(100,Math.round(t.total/100));
    var f='<div class="pv-ship'+(rem?'':' is-done')+'">'+(rem?L.freeship_progress.replace('{{ amount }}',money(rem)):L.freeship_done)+'<div><i style="width:'+p+'%"></i></div></div>';
    f+='<div class="pv-sum"><span>'+L.subtotal+'</span><span>'+money(t.sub)+'</span></div>';
    if(t.disc)f+='<div class="pv-sum"><span>'+L.bundle_save+'</span><span>−'+money(t.disc)+'</span></div>';
    f+='<div class="pv-sum t"><span>Total</span><span>'+money(t.total)+'</span></div><a class="pv-checkout" href="#">'+L.checkout+'</a>';
    document.getElementById('pv-foot').innerHTML=f;count();
  }
  function open(flash){render(flash);document.getElementById('pv-drawer').classList.add('is-on');document.getElementById('pv-ov').classList.add('is-on')}
  function close(){document.getElementById('pv-drawer').classList.remove('is-on');document.getElementById('pv-ov').classList.remove('is-on')}
  document.addEventListener('click',function(e){if(e.target.closest('#pv-cart-btn'))open(false);if(e.target.closest('#pv-close')||e.target.id==='pv-ov')close()});
  customElements.define('cart-drawer',class extends HTMLElement{getSectionsToRender(){return[{id:'cart-drawer'}]}setActiveElement(){}renderContents(){open(true)}});
  document.body.appendChild(document.createElement('cart-drawer'));
  customElements.define('product-form',class extends HTMLElement{connectedCallback(){var f=this.querySelector('form'),b=f.querySelector('[type=submit]');
    f.addEventListener('submit',function(e){e.preventDefault();if(b.getAttribute('aria-disabled')==='true')return;
      b.setAttribute('aria-disabled','true');var fd=new FormData(f);
      fetch('/cart/add.js',{method:'POST',body:fd}).then(function(r){return r.json()}).then(function(){document.querySelector('cart-drawer').renderContents({});document.dispatchEvent(new Event('fd:cart-updated'));var l=b.querySelector('[data-fd-atc-label]');b.classList.add('is-added');setTimeout(function(){b.classList.remove('is-added')},1600)}).finally(function(){b.removeAttribute('aria-disabled')})})}});
  // rotating announcement
  var a=0,el=document.getElementById('pv-ann');setInterval(function(){a=(a+1)%L.ann.length;el.textContent=L.ann[a]},4000);
  count();
})();
// mimic Dawn's "sticky on scroll up" header
(function(){var y=scrollY,h=document.querySelector('.pv-head');addEventListener('scroll',function(){var n=scrollY;h.classList.toggle('is-hidden',n>y&&n>300);y=n},{passive:true})})();
