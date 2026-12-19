const URL_S='https://www.shopier.com/vintoraa',ADMIN_PIN='2026';
let cfg=JSON.parse(localStorage.getItem('v_cfg_v4')||JSON.stringify({ann:'VINTORA • 2.500 TL Üzeri Ücretsiz Kargo • Kupon: VINTORA10',wa:'905418280560',freeShip:2500,coupon:'VINTORA10',disc:10}));
const I18N={
  tr:{cart:'Sepet',explore:'Koleksiyonu Keşfet',shopier:'Shopier Mağazası',col:'Koleksiyon',all:'Tümü',search:'Ürün ara...',add:'Sepete Ekle',buy:'Satın Al',empty:'Sepetiniz şu an boş.',myCart:'Alışveriş Sepeti',total:'Toplam',noRes:'Aramanıza uygun ürün bulunamadı.',sortDef:'Önerilen',sortAsc:'Fiyat: Artan',sortDesc:'Fiyat: Azalan'},
  en:{cart:'Bag',explore:'Explore Collection',shopier:'Shopier Store',col:'Collection',all:'All',search:'Search...',add:'Add to Bag',buy:'Buy Now',empty:'Your bag is empty.',myCart:'Shopping Bag',total:'Total',noRes:'No pieces found.',sortDef:'Featured',sortAsc:'Price: Low to High',sortDesc:'Price: High to Low'},
  ku:{cart:'Selik',explore:'Koleksiyonê Bibîne',shopier:'Dikana Shopier',col:'Koleksiyon',all:'Hemû',search:'Lêgerîn...',add:'Bixe Selikê',buy:'Bikire',empty:'Selika te vala ye.',myCart:'Selika Min',total:'Giştî',noRes:'Berhem nehat dîtin.',sortDef:'Pêşniyarkirî',sortAsc:'Biha: Kêm bo Zêde',sortDesc:'Biha: Zêde bo Kêm'}
};
const DEMO=[
  {id:'1',name:'Atelier Vintage Trençkot',category:'Dış Giyim',description:'Avrupa vintage kesim, zamansız kruvaze form ve seçkin dokuma kumaş.',price:4250,image:'',checkoutUrl:URL_S,stock:1},
  {id:'2',name:'Heritage Yün Blazer',category:'Ceket',description:'Keskin omuz hattı ve sofistike astar detaylarıyla ikonik silüet.',price:3600,image:'',checkoutUrl:URL_S,stock:2},
  {id:'3',name:'Klasik İpek Gömlek',category:'Üst Giyim',description:'Akışkan doku, sade zarafet ve gün boyu konfor.',price:2150,image:'',checkoutUrl:URL_S,stock:4}
];
const LEGAL={
  mesafeli:{title:'Mesafeli Satış Sözleşmesi',body:'VINTORA üzerinden gerçekleştirilen tüm satışlar, 6502 sayılı Kanun kapsamında 256-bit SSL korumalı Shopier güvenli ödeme altyapısı ile tamamlanır.'},
  iade:{title:'İptal ve İade Koşulları',body:'Kullanılmamış, etiketi koparılmamış ve orijinal paketindeki ürünleri 14 gün içinde Shopier sipariş ekranından veya WhatsApp hattımızdan iade/değişim talebiyle gönderebilirsiniz.'},
  kvkk:{title:'KVKK ve Gizlilik Politikası',body:'Kişisel verileriniz yalnızca sipariş ve kargo süreçleri için işlenir. Kart bilgileriniz VINTORA tarafından saklanmaz.'}
};
let lang='tr',cat='ALL',onlyFav=false,prods=[],selSize='M',activeDisc=0;
let cart=JSON.parse(localStorage.getItem('v_cart')||'[]'),favs=JSON.parse(localStorage.getItem('v_favs')||'[]');
const tl=v=>new Intl.NumberFormat('tr-TR',{style:'currency',currency:'TRY',maximumFractionDigits:0}).format(v||0);
const waNum=()=>(cfg.wa||'905418280560').replace(/\D/g,'');

function bump(id){const el=document.getElementById(id);if(!el)return;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');}
let tTimer;
function toast(msg){const el=document.getElementById('toast');el.textContent=msg;el.classList.add('on');clearTimeout(tTimer);tTimer=setTimeout(()=>el.classList.remove('on'),2200);}
function applyCfg(){
  document.getElementById('annBar').textContent=cfg.ann;
  const u=`https://wa.me/${waNum()}?text=${encodeURIComponent('Merhaba VINTORA, koleksiyonunuz hakkında bilgi almak istiyorum.')}`;
  document.getElementById('waFloat').href=u;document.getElementById('waLink').href=u;
}
function setLang(l){
  lang=l;['tr','en','ku'].forEach(x=>document.getElementById('l-'+x).classList.toggle('on',x===l));
  const t=I18N[l];
  document.getElementById('tCartBtn').textContent=t.cart;document.getElementById('tExplore').textContent=t.explore;
  document.getElementById('tShopier').textContent=t.shopier;document.getElementById('tCol').textContent=t.col;
  document.getElementById('q').placeholder=t.search;document.getElementById('tMyCart').textContent=t.myCart;document.getElementById('tTotal').textContent=t.total;
  const s=document.getElementById('sort');s.options[0].text=t.sortDef;s.options[1].text=t.sortAsc;s.options[2].text=t.sortDesc;
  renderCats();render();rCart();
}
function showSkel(){
  document.getElementById('grid').innerHTML=[1,2,3].map(()=>`<div class="card" style="opacity:1;animation:none"><div class="img skel"></div><div class="cb"><div class="skel" style="height:18px;margin-bottom:10px"></div><div class="skel" style="height:16px;width:55%"></div></div></div>`).join('');
}
async function init(){
  showSkel();
  const st=document.getElementById('st'),as=document.getElementById('admStat');
  try{
    const r=await fetch('/api/products'),d=await r.json();
    if(r.ok&&d.products&&d.products.length){prods=d.products;st.textContent=`Shopier Canlı (${prods.length} ürün)`;as.textContent=`Bağlı: ${prods.length} canlı Shopier ürünü aktif`;}
    else{prods=DEMO;st.textContent='Vitrin Modu';as.textContent='Vitrin Modu (Shopier ürünü eklendiğinde otomatik geçer)';}
  }catch{prods=DEMO;st.textContent='Vitrin Modu';as.textContent='API bağlantısı alınamadı';}
  document.getElementById('favCount').textContent=favs.length;renderCats();render();
}
function renderCats(){
  const cs=['ALL',...new Set(prods.map(p=>p.category||'Koleksiyon'))];
  document.getElementById('catBar').innerHTML=cs.map(c=>`<button class="ui ${cat===c?'on':''}" onclick="cat='${c}';renderCats();render()">${c==='ALL'?I18N[lang].all:c}</button>`).join('');
}
function toggleFav(id,ev){
  if(ev)ev.stopPropagation();const s=String(id);const has=favs.includes(s);
  favs=has?favs.filter(x=>x!==s):[...favs,s];
  localStorage.setItem('v_favs',JSON.stringify(favs));
  document.getElementById('favCount').textContent=favs.length;
  bump('favToggle');toast(has?'Favorilerden çıkarıldı':'Favorilere eklendi');render();
}
function toggleFavFilter(){onlyFav=!onlyFav;document.getElementById('favToggle').classList.toggle('on',onlyFav);render();}
function bindTilt(){
  if(matchMedia('(hover:none)').matches)return;
  document.querySelectorAll('.card').forEach(c=>{
    c.addEventListener('mousemove',e=>{
      const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform=`translateY(-4px) rotateX(${(-y*6).toFixed(2)}deg) rotateY(${(x*6).toFixed(2)}deg)`;
    });
    c.addEventListener('mouseleave',()=>{c.style.transform='';});
  });
}
function render(){
  const q=(document.getElementById('q').value||'').toLowerCase(),sort=document.getElementById('sort').value,t=I18N[lang];
  let list=prods.filter(p=>(cat==='ALL'||(p.category||'Koleksiyon')===cat)&&(!onlyFav||favs.includes(String(p.id)))&&(p.name.toLowerCase().includes(q)||(p.description||'').toLowerCase().includes(q)));
  if(sort==='asc')list.sort((a,b)=>a.price-b.price);if(sort==='desc')list.sort((a,b)=>b.price-a.price);
  const grid=document.getElementById('grid');
  if(!list.length){grid.innerHTML=`<p style="grid-column:1/-1;text-align:center;padding:40px 0;color:var(--espresso)">${t.noRes}</p>`;return;}
  grid.innerHTML=list.map((p,i)=>{
    const isF=favs.includes(String(p.id)),b=p.stock===1?'<span class="badge ui">Son 1 Adet</span>':'';
    return `<article class="card" style="--d:${Math.min(i*70,350)}ms"><button class="fav-btn ${isF?'on':''}" onclick="toggleFav('${p.id}',event)">${isF?'♥':'♡'}</button>
      <div class="img" onclick="openQV('${p.id}')">${b}${p.image?`<img src="${p.image}" alt="${p.name}" loading="lazy">`:'VINTORA'}</div>
      <div class="cb"><span class="cat ui">${p.category||'Koleksiyon'}</span><h3 style="margin:5px 0;cursor:pointer" onclick="openQV('${p.id}')">${p.name}</h3>
      <div class="price">${tl(p.price)}</div><div class="acts"><button class="btn-o ui" onclick="add('${p.id}')">${t.add}</button><a class="btn ui" href="${p.checkoutUrl||URL_S}" target="_blank" rel="noopener">${t.buy}</a></div></div></article>`;
  }).join('');
  bindTilt();
}
function pickSize(s){selSize=s;document.querySelectorAll('#szBtns button').forEach(b=>b.classList.toggle('on',b.textContent===s));}
function shareProd(id){
  const p=prods.find(x=>String(x.id)===String(id));if(!p)return;
  const txt=`VINTORA — ${p.name} (${tl(p.price)}) ${location.href}`;
  if(navigator.share)navigator.share({title:p.name,text:txt,url:location.href}).catch(()=>{});
  else if(navigator.clipboard){navigator.clipboard.writeText(txt);toast('Ürün bağlantısı kopyalandı');}
}
function openQV(id){
  const p=prods.find(x=>String(x.id)===String(id)),t=I18N[lang];if(!p)return;selSize='M';
  const wa=`https://wa.me/${waNum()}?text=${encodeURIComponent(`Merhaba VINTORA, "${p.name}" (${tl(p.price)}) ürünü hakkında bilgi alabilir miyim?`)}`;
  document.getElementById('qvBox').innerHTML=`
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h3>${p.name}</h3><button onclick="cMod('qv')" style="background:none;border:none;font-size:26px">&times;</button></div>
    ${p.image?`<img src="${p.image}" style="width:100%;max-height:340px;object-fit:cover;margin-bottom:12px">`:''}
    <span class="cat ui">${p.category||'Koleksiyon'} ${p.stock?`• Stok: ${p.stock}`:''}</span>
    <p style="margin:8px 0">${p.description||''}</p>
    <div class="price">${tl(p.price)}</div>
    <div class="ui" style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--espresso)">Beden Seçimi</div>
    <div class="sizes ui" id="szBtns">${['S','M','L','XL'].map(s=>`<button class="${s==='M'?'on':''}" onclick="pickSize('${s}')">${s}</button>`).join('')}</div>
    <div style="display:grid;gap:8px;margin-top:14px">
      <a class="btn ui" href="${p.checkoutUrl||URL_S}" target="_blank" rel="noopener">${t.buy} (Shopier)</a>
      <button class="btn-o ui" onclick="add('${p.id}',selSize);cMod('qv')">${t.add}</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        <a class="btn-o ui" href="${wa}" target="_blank" rel="noopener">WhatsApp</a>
        <button class="btn-o ui" onclick="shareProd('${p.id}')">Paylaş</button>
      </div>
    </div>`;
  document.getElementById('qv').classList.add('on');
}
function add(id,sz='Standart'){
  const p=prods.find(x=>String(x.id)===String(id));if(!p)return;
  const key=`${p.id}_${sz}`,e=cart.find(x=>x.key===key);
  e?e.q++:cart.push({...p,key,sz,q:1});
  save();bump('cartBtn');toast(`${p.name} (${sz}) sepete eklendi`);tCart(1);
}
function qty(key,d){const e=cart.find(x=>x.key===key);if(!e)return;e.q+=d;if(e.q<=0)cart=cart.filter(x=>x.key!==key);save();}
function save(){localStorage.setItem('v_cart',JSON.stringify(cart));rCart();}
function applyCoupon(){
  const code=(document.getElementById('coupIn').value||'').trim().toUpperCase();
  if(code&&code===(cfg.coupon||'VINTORA10').toUpperCase()){activeDisc=Number(cfg.disc)||10;toast(`%${activeDisc} indirim uygulandı!`);}
  else{activeDisc=0;toast('Geçersiz kupon kodu');}
  rCart();
}
function rCart(){
  const tq=cart.reduce((s,i)=>s+i.q,0),sub=cart.reduce((s,i)=>s+i.price*i.q,0);
  const discAmt=activeDisc?Math.round(sub*activeDisc/100):0,tot=Math.max(0,sub-discAmt);
  document.getElementById('cc').textContent=tq;
  document.getElementById('ct').textContent=activeDisc?`${tl(tot)} (-%${activeDisc})`:tl(tot);
  document.getElementById('coupMsg').textContent=activeDisc?`Kupon aktif: ${tl(discAmt)} indirim`:'';
  const lim=Number(cfg.freeShip)||2500,rem=Math.max(0,lim-tot);
  document.getElementById('shipFill').style.width=Math.min(100,(tot/lim)*100)+'%';
  document.getElementById('shipMsg').textContent=rem===0?'Tebrikler! Ücretsiz kargo kazandınız.':`Ücretsiz kargo için ${tl(rem)} daha ekleyin.`;
  document.getElementById('pay').href=cart.length===1&&cart[0].checkoutUrl?cart[0].checkoutUrl:URL_S;
  const wt=cart.length?'Merhaba VINTORA, siparişim:\n'+cart.map(i=>`- ${i.name} [${i.sz||'Standart'}] (${i.q} adet) - ${tl(i.price*i.q)}`).join('\n')+(activeDisc?`\nKupon (${cfg.coupon}): -${tl(discAmt)}`:'')+`\nToplam: ${tl(tot)}`:'Merhaba VINTORA, bilgi almak istiyorum.';
  document.getElementById('waOrder').href=`https://wa.me/${waNum()}?text=${encodeURIComponent(wt)}`;
  document.getElementById('ci').innerHTML=cart.length?cart.map(i=>`<div class="row"><div><b class="serif">${i.name}</b> <small class="ui" style="color:var(--gold)">[${i.sz||'Standart'}]</small><br><small class="ui" style="color:var(--espresso)">${tl(i.price)}</small><div class="qctrl"><button onclick="qty('${i.key}',-1)">−</button><span class="ui" style="font-size:13px">${i.q}</span><button onclick="qty('${i.key}',1)">+</button></div></div><b class="serif">${tl(i.price*i.q)}</b></div>`).join(''):`<p style="margin-top:36px;text-align:center;color:var(--espresso)">${I18N[lang].empty}</p>`;
}
function joinVip(e){
  e.preventDefault();const v=(document.getElementById('vipIn').value||'').trim();if(!v)return;
  window.open(`https://wa.me/${waNum()}?text=${encodeURIComponent('Merhaba VINTORA, yeni koleksiyonlardan ilk haberdar olmak için VIP listeye katılmak istiyorum: '+v)}`,'_blank');
  document.getElementById('vipIn').value='';toast('VIP listesine yönlendiriliyor...');
}
function tCart(s){document.getElementById('cd').classList.toggle('on',!!s);}
function cMod(id){document.getElementById(id).classList.remove('on');}
function openLegal(k){const i=LEGAL[k];if(!i)return;document.getElementById('legTitle').textContent=i.title;document.getElementById('legBody').textContent=i.body;document.getElementById('leg').classList.add('on');}
function openAdmin(){document.getElementById('adm').classList.add('on');document.getElementById('eAnn').value=cfg.ann;document.getElementById('eWa').value=cfg.wa;document.getElementById('eShip').value=cfg.freeShip||2500;document.getElementById('eCoup').value=cfg.coupon||'VINTORA10';document.getElementById('eDisc').value=cfg.disc||10;}
function checkPin(){if(document.getElementById('pinIn').value===ADMIN_PIN){document.getElementById('admAuth').style.display='none';document.getElementById('admBody').style.display='block';}else toast('Hatalı PIN');}
function saveCfg(){cfg.ann=document.getElementById('eAnn').value;cfg.wa=document.getElementById('eWa').value;cfg.freeShip=Number(document.getElementById('eShip').value)||2500;cfg.coupon=(document.getElementById('eCoup').value||'VINTORA10').toUpperCase();cfg.disc=Number(document.getElementById('eDisc').value)||10;localStorage.setItem('v_cfg_v4',JSON.stringify(cfg));applyCfg();rCart();cMod('adm');toast('Ayarlar kaydedildi');}

const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
window.addEventListener('scroll',()=>{
  const max=document.documentElement.scrollHeight-innerHeight;
  document.getElementById('scrollLine').style.width=(max>0?(scrollY/max)*100:0)+'%';
  document.getElementById('topBtn').classList.toggle('on',scrollY>350);
},{passive:true});

applyCfg();rCart();init();
