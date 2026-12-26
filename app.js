const categories=["Все изделия","Женские сумки","Мужские сумки","Кошельки","Кардхолдеры","Ремни","Аксессуары","Комплекты"];
let products=[];
let activeCategory="Все изделия";
let activeSize="Все";
let activeAccessorySubcategory="Все аксессуары";
const accessorySubcategories=["Все аксессуары","Ключницы","Обложки на паспорт","Часовой ремешок","Брелоки"];
let cart=[];
let svSession=null, svAuthMode='login';
const catBox=document.getElementById("categories");
categories.forEach(c=>{let b=document.createElement("button");b.className="category"+(c===activeCategory?" active":"");b.textContent=c.toUpperCase();b.onclick=()=>selectCategory(c);catBox.appendChild(b)});
function renderAccessorySubcategories(){const box=document.getElementById("accessorySubcategories");box.classList.toggle("show",activeCategory==="Аксессуары");box.innerHTML=activeCategory==="Аксессуары"?accessorySubcategories.map(c=>`<button class="accessory-subcategory ${c===activeAccessorySubcategory?'active':''}" onclick="selectAccessorySubcategory('${c}')">${c.toUpperCase()}</button>`).join(""):""}
function selectAccessorySubcategory(c){activeAccessorySubcategory=c;renderAccessorySubcategories();renderProducts()}
function selectCategory(c){activeCategory=c;activeSize="Все";if(c!=="Аксессуары")activeAccessorySubcategory="Все аксессуары";document.querySelectorAll(".category").forEach(b=>b.classList.toggle("active",b.textContent===c.toUpperCase()));document.getElementById("sizes").classList.toggle("show",c.includes("сумки"));document.querySelectorAll(".size").forEach(b=>b.classList.toggle("active",b.dataset.size==="Все"));renderAccessorySubcategories();renderProducts()}
document.querySelectorAll(".size").forEach(b=>b.onclick=()=>{activeSize=b.dataset.size;document.querySelectorAll(".size").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
function renderProducts(){let shown=products.filter(p=>(activeCategory==="Все изделия"||p.category===activeCategory)&&(!activeCategory.includes("сумки")||activeSize==="Все"||p.size===activeSize)&&(activeCategory!=="Аксессуары"||activeAccessorySubcategory==="Все аксессуары"||p.subcategory===activeAccessorySubcategory));document.getElementById("resultCount").textContent=shown.length+" ИЗДЕЛИЙ";document.getElementById("products").innerHTML=shown.length?shown.map(p=>{let i=products.indexOf(p);let pics=p.images&&p.images.length?p.images:[p.image];return `<article class="product"><div class="product-image"><img id="main-photo-${i}" loading="lazy" src="${pics[0]}" alt="${p.name}"></div>${pics.length>1?`<div class="gallery-thumbs">${pics.map((src,j)=>`<button class="gallery-thumb ${j===0?'active':''}" onclick="changePhoto(${i},${j},this)" aria-label="Фото ${j+1}"><img src="${src}" alt=""></button>`).join("")}</div>`:""}<div class="product-meta"><span class="product-name">${p.name}</span><span class="price">${p.price} BYN</span></div><div class="product-category">${p.category}</div>${p.size?`<span class="product-size">SIZE ${p.size}</span>`:""}<button class="add" onclick="addToCart(${i})">ДОБАВИТЬ В КОРЗИНУ</button></article>`}).join(""):`<div class="empty">В этой категории пока нет изделий.</div>`}
function changePhoto(productIndex,photoIndex,button){const product=products[productIndex];const gallery=product.images&&product.images.length?product.images:[product.image];document.getElementById("main-photo-"+productIndex).src=gallery[photoIndex];button.parentElement.querySelectorAll(".gallery-thumb").forEach(b=>b.classList.toggle("active",b===button))}
function addToCart(i){cart.push(products[i]);document.getElementById("cartCount").textContent=cart.length;renderCart()}
function removeFromCart(i){cart.splice(i,1);syncFreeCard();document.getElementById("cartCount").textContent=cart.length;renderCart()}
function openCart(){document.getElementById("overlay").style.display="block"}
function closeCart(){document.getElementById("overlay").style.display="none"}
function outsideClose(e){if(e.target.id==="overlay")closeCart()}
const DELIVERY_FEE = 10;
const FREE_DELIVERY_FROM = 250;
let promoApplied=false;
let freeCardApplied=false;
const PROMO_CODE="SV2026SKIDKA";
const FREECARD_CODE="FREECARD";
function bagCount(){return cart.filter(p=>!p.isGift&&String(p.category||"").toLowerCase().includes("сумк")).length}
function giftProduct(){return {id:"sv-freecard-gift",name:"???",price:0,category:"Кардхолдеры",isGift:true,images:[]}}
function removeGift(){cart=cart.filter(p=>!p.isGift);freeCardApplied=false;promoApplied=false;}
function syncFreeCard(){if(freeCardApplied&&bagCount()<2){removeGift();const m=document.getElementById("promoMessage");if(m){m.textContent="Промокод FREECARD отменён: для подарка нужны две сумки.";m.style.color="#a33";}}}
let svPromotionRows=[];
function openPromotionModal(index){
 const p=svPromotionRows[index]; if(!p)return;
 const modal=document.getElementById("promotion-modal"),content=document.getElementById("promotion-modal-content");
 if(!modal||!content)return;
 const image=p.image_url||"assets/promo-two-bags.jpeg",title=p.title||"Специальное предложение",description=p.description||"",code=p.promo_code||"";
 content.innerHTML=`<div class="promotion-modal-visual"><img src="${svEsc(image)}" alt="${svEsc(title)}"></div>
 <div class="promotion-modal-copy">
  <span class="promotion-modal-eyebrow">SV LEATHER · СПЕЦИАЛЬНОЕ ПРЕДЛОЖЕНИЕ</span>
  <h2 id="promotion-modal-title">${svEsc(title)}</h2>
  <div class="promotion-modal-divider"><span>✦</span></div>
  <p>${svEsc(description).replace(/\\n/g,"<br>")}</p>
  ${code?`<div class="promo-code-plaque promotion-modal-plaque"><span>ВАШ ПЕРСОНАЛЬНЫЙ ПРОМОКОД</span><strong>${svEsc(code)}</strong><small>Введите код в корзине при оформлении заказа</small></div>`:""}
 </div>`;
 modal.classList.add("is-open");modal.setAttribute("aria-hidden","false");document.body.classList.add("promotion-modal-open");
}
function closePromotionModal(){const modal=document.getElementById("promotion-modal");if(!modal)return;modal.classList.remove("is-open");modal.setAttribute("aria-hidden","true");document.body.classList.remove("promotion-modal-open");}
function renderPromotions(rows){
 const box=document.getElementById("promotions-list");if(!box)return;
 svPromotionRows=Array.isArray(rows)?rows:[];
 if(!svPromotionRows.length){box.innerHTML='<p class="promotions-empty">Сейчас активных акций нет.</p>';return;}
 box.innerHTML=svPromotionRows.map((p,i)=>`<button type="button" class="promotion-card" data-promotion-index="${i}" aria-label="Подробнее: ${svEsc(p.title||"Акция")}">
  <span class="promotion-card-image"><img src="${svEsc(p.image_url||"assets/promo-two-bags.jpeg")}" alt="${svEsc(p.title||"Акция")}"></span>
  <span class="promotion-card-copy"><span class="promotion-tag">ПРАЗДНИЧНОЕ ПРЕДЛОЖЕНИЕ</span><strong>${svEsc(p.title||"Акция")}</strong><span class="promotion-card-action">СМОТРЕТЬ ПРЕДЛОЖЕНИЕ <b>↗</b></span>
  ${p.promo_code?`<span class="promo-code-plaque"><span>ПРОМОКОД</span><strong>${svEsc(p.promo_code)}</strong></span>`:""}
  </span></button>`).join("");
 box.querySelectorAll("[data-promotion-index]").forEach(b=>b.addEventListener("click",()=>openPromotionModal(Number(b.dataset.promotionIndex))));
}
document.addEventListener("click",e=>{if(e.target.closest("[data-promotion-close]"))closePromotionModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closePromotionModal();});
const FREECARD_PROMOTION_FALLBACK={title:"Сумка + сумка = кардхолдер в подарок!",description:"Добавьте в корзину любые две сумки и примените промокод FREECARD. Подарок появится в корзине автоматически.",promo_code:"FREECARD",image_url:"assets/promo-two-bags.jpeg"};
renderPromotions([FREECARD_PROMOTION_FALLBACK]);
async function loadPromotions(){
 if(!window.svDb)return;
 const {data,error}=await window.svDb.from("promotions").select("*").eq("published",true).order("created_at",{ascending:false});
 if(error){console.error("Не удалось загрузить акции:",error.message);return;}
 const rows=Array.isArray(data)?data:[];
 // FREECARD остаётся отдельной акцией, даже если его запись ещё не была создана
 // в Supabase или была скрыта. Остальные акции не заменяют его.
 const hasFreecard=rows.some(p=>(p.promo_code||"").trim().toUpperCase()===FREECARD_CODE);
 const combined=hasFreecard?rows:[...rows,FREECARD_PROMOTION_FALLBACK];
 renderPromotions(combined);
}
function applyPromo(){const input=document.getElementById("promoCode");const msg=document.getElementById("promoMessage");const code=input.value.trim().toUpperCase();
if(code===FREECARD_CODE){if(bagCount()<2){freeCardApplied=false;promoApplied=false;msg.textContent="Для промокода FREECARD необходимо добавить в корзину две сумки.";msg.style.color="#a33";renderCart();return;}
if(!freeCardApplied){cart.push(giftProduct());freeCardApplied=true;}promoApplied=false;msg.textContent="Промокод FREECARD применён — подарок добавлен в корзину!";msg.style.color="#8a672b";renderCart();return;}
if(code===PROMO_CODE){promoApplied=true;freeCardApplied=false;cart=cart.filter(p=>!p.isGift);msg.textContent="Промокод применён: скидка 10%";msg.style.color="#387346";}
else{promoApplied=false;freeCardApplied=false;cart=cart.filter(p=>!p.isGift);msg.textContent="Промокод не найден";msg.style.color="#a33";}
renderCart();}
function renderCart(){syncFreeCard();document.getElementById("cartCount").textContent=cart.length;let el=document.getElementById("cartItems");el.innerHTML=cart.length?cart.map((p,i)=>p.isGift?`<div class="cart-row gift-cart-row"><div class="gift-cart-main"><span class="gift-cart-icon">?</span><span class="gift-cart-details"><b class="gift-cart-title">???</b><small>КАРДХОЛДЕРЫ · ПОДАРОК ОТ SV</small><strong>0 BYN</strong></span></div><span class="gift-label">✦ ПОДАРОК ✦</span></div>`:`<div class="cart-row"><span>${p.name} · ${p.price} BYN</span><button class="remove" onclick="removeFromCart(${i})">Удалить</button></div>`).join(""):"Корзина пока пуста";const subtotal=cart.reduce((s,p)=>s+Number(p.price||0),0);const delivery=subtotal===0||subtotal>=FREE_DELIVERY_FROM?0:DELIVERY_FEE;const discount=promoApplied?Math.round(subtotal*0.10*100)/100:0;const total=subtotal-discount+delivery;document.getElementById("total").innerHTML=cart.length?`<div class="summary-line"><span>Товары</span><span>${subtotal} BYN</span></div>${promoApplied?`<div class="summary-line"><span>Скидка 10%</span><span>−${discount.toFixed(2)} BYN</span></div>`:""}<div class="summary-line"><span>Доставка</span><span>${delivery===0?"Бесплатно":delivery+" BYN"}</span></div><div class="summary-line total-line"><span>Итого</span><span>${total.toFixed(2).replace(/\.00$/," ").trim()} BYN</span></div>`:"";const note=document.getElementById("deliveryNote");if(note)note.textContent=cart.length?(subtotal>=FREE_DELIVERY_FROM?"Доставка бесплатная: сумма заказа от 250 BYN.":`Доставка ${DELIVERY_FEE} BYN. При заказе от 250 BYN — бесплатно.`):"";}
// Auth and customer account UI is added dynamically, leaving the existing page markup untouched.
(function addCustomerUI(){const style=document.createElement('style');style.textContent=`
#sv-account-bar{margin:0;flex:0 0 auto;display:flex;align-items:center}
#sv-account-btn{border:1px solid #6b4b36;background:transparent;color:#282722;padding:11px 15px;font-size:10px;letter-spacing:1.2px;text-transform:uppercase;white-space:nowrap;transition:.25s}
#sv-account-btn:hover{background:#282722;color:#f6f3ed}
#sv-account-modal{display:none;position:fixed;inset:0;background:rgba(20,18,15,.64);backdrop-filter:blur(4px);z-index:10000;overflow:auto;padding:20px}
#sv-account-box{max-width:460px;margin:6vh auto;background:#f6f3ed;color:#282722;padding:clamp(22px,5vw,38px);box-sizing:border-box;box-shadow:0 24px 80px #0003;position:relative;border:1px solid #d6cbbd}
#sv-account-box h2{font-family:Georgia,'Times New Roman',serif;font-size:32px;font-weight:400;margin:8px 0 22px}
#sv-account-box input{width:100%;padding:14px 13px;margin:7px 0;box-sizing:border-box;border:1px solid #d6cbbd;background:#fffdfa;color:#282722;font:14px Arial;outline:none}
#sv-account-box input:focus{border-color:#9b7657}
#sv-account-box .sv-modal-close{position:absolute;right:18px;top:15px;background:transparent;color:#282722;border:0;font-size:26px;padding:4px}
#sv-account-box button{cursor:pointer;transition:.2s}
#sv-auth-submit,.sv-primary{width:100%;margin:12px 0 8px;padding:15px;border:1px solid #282722;background:#282722;color:#f6f3ed;font-size:10px;letter-spacing:1.5px;text-transform:uppercase}
#sv-auth-submit:hover,.sv-primary:hover{background:#6b4b36;border-color:#6b4b36}
#sv-auth-toggle{width:100%;padding:13px;border:1px solid #d6cbbd;background:transparent;color:#282722;font-size:10px;letter-spacing:1px;text-transform:uppercase}
#sv-auth-toggle:hover{border-color:#6b4b36;color:#6b4b36}
#sv-account-msg{white-space:pre-wrap;margin:12px 0;font-size:13px;line-height:1.6;color:#766e63}
#sv-orders-list article,#sv-orders-data article{border-top:1px solid #d6cbbd;padding:15px 0;font-size:13px;line-height:1.7}
#sv-orders-data{margin-top:14px}
#sv-account-box .sv-account-action{width:100%;padding:13px;margin:7px 0;border:1px solid #6b4b36;background:transparent;color:#6b4b36;font-size:10px;letter-spacing:1px;text-transform:uppercase}
#sv-account-box .sv-account-action:hover{background:#6b4b36;color:white}
@media(max-width:760px){header{gap:8px}#sv-account-bar{margin:0}#sv-account-btn{padding:9px 10px;font-size:9px;letter-spacing:.7px}}
@media(max-width:440px){header{gap:6px}#sv-account-btn{padding:8px 7px;font-size:8px;letter-spacing:.4px}}
`;document.head.appendChild(style);const header=document.querySelector('header');const bar=document.createElement('div');bar.id='sv-account-bar';bar.innerHTML='<button id="sv-account-btn">Войти / Регистрация</button>';if(header)header.appendChild(bar);else document.body.prepend(bar);const modal=document.createElement('div');modal.id='sv-account-modal';modal.innerHTML=`<div id="sv-account-box"><button class="sv-modal-close" onclick="svCloseAccount()">×</button><h2 id="sv-account-title">Вход</h2><div id="sv-auth-fields"><input id="sv-email" type="email" autocomplete="email" placeholder="Email"><input id="sv-password" type="password" autocomplete="current-password" placeholder="Пароль"></div><div id="sv-account-msg"></div><button id="sv-auth-submit">Войти</button><button id="sv-auth-toggle" style="background:transparent;color:#222">Создать аккаунт</button><div id="sv-orders-list"></div></div>`;document.body.appendChild(modal);document.getElementById('sv-account-btn').onclick=svOpenAccount;document.getElementById('sv-auth-submit').onclick=svAuthSubmit;document.getElementById('sv-auth-toggle').onclick=svToggleAuth;})();
function svOpenAccount(){document.getElementById('sv-account-modal').style.display='block';svUpdateAccountUI()}
function svCloseAccount(){document.getElementById('sv-account-modal').style.display='none'}
function svToggleAuth(){svAuthMode=svAuthMode==='login'?'signup':'login';svUpdateAccountUI()}
function svUpdateAccountUI(){const msg=document.getElementById('sv-account-msg');const title=document.getElementById('sv-account-title');const submit=document.getElementById('sv-auth-submit');const toggle=document.getElementById('sv-auth-toggle');const fields=document.getElementById('sv-auth-fields');const orders=document.getElementById('sv-orders-list');if(svSession){document.getElementById('sv-account-btn').textContent='Личный кабинет';title.textContent='Личный кабинет';fields.style.display='none';submit.style.display='none';toggle.style.display='none';msg.textContent='Вы вошли как '+svSession.user.email;orders.innerHTML='<button class="sv-account-action" onclick="svLoadOrders()">Мои заказы</button><button class="sv-account-action" onclick="svLogout()">Выйти из аккаунта</button><div id="sv-orders-data"></div>';return;}document.getElementById('sv-account-btn').textContent='Войти / Регистрация';fields.style.display='block';submit.style.display='block';toggle.style.display='block';orders.innerHTML='';title.textContent=svAuthMode==='login'?'Вход':'Регистрация';submit.textContent=svAuthMode==='login'?'Войти':'Зарегистрироваться';toggle.textContent=svAuthMode==='login'?'Создать аккаунт':'Уже есть аккаунт? Войти';msg.textContent='';document.getElementById('sv-password').autocomplete=svAuthMode==='login'?'current-password':'new-password';}
async function svAuthSubmit(){const msg=document.getElementById('sv-account-msg');if(!window.svDb){msg.textContent='Соединение с магазином недоступно.';return;}const email=document.getElementById('sv-email').value.trim(),password=document.getElementById('sv-password').value;if(!email||!password){msg.textContent='Введите email и пароль.';return;}msg.textContent='';const b=document.getElementById('sv-auth-submit');b.disabled=true;let result;if(svAuthMode==='login')result=await window.svDb.auth.signInWithPassword({email,password});else result=await window.svDb.auth.signUp({email,password});b.disabled=false;if(result.error){msg.textContent=result.error.message;return;}if(svAuthMode==='signup'&&!result.data.session){msg.textContent='Регистрация завершена. Проверьте почту и подтвердите email, затем войдите.';return;}svSession=result.data.session?{user:result.data.user}:null;svUpdateAccountUI();}
async function svLogout(){await window.svDb.auth.signOut();svSession=null;svUpdateAccountUI()}
async function svLoadOrders(){const holder=document.getElementById('sv-orders-data');if(!holder||!svSession)return;holder.textContent='Загружаем заказы…';const {data,error}=await window.svDb.from('orders').select('id,created_at,status,total,items,address,note').eq('user_id',svSession.user.id).order('created_at',{ascending:false});if(error){holder.textContent='Не удалось загрузить заказы: '+error.message;return;}holder.innerHTML=data.length?data.map(o=>`<article><b>Заказ ${String(o.id).slice(0,8)} · ${o.total} BYN</b><p>Статус: ${svEsc(o.status||'new')}</p><p>${svEsc(new Date(o.created_at).toLocaleString())}</p><p>${svEsc((o.items||[]).map(x=>x.name+' — '+x.price+' BYN').join(', '))}</p></article>`).join(''):'У вас пока нет заказов.'}
function svEsc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function checkout(event){event.preventDefault();if(!cart.length){alert('Добавьте товары в корзину');return;}if(!svSession){alert('Для оформления заказа необходимо войти или зарегистрироваться.');svOpenAccount();return;}const name=document.getElementById('customerName').value.trim(),contact=document.getElementById('customerContact').value.trim(),city=document.getElementById('customerCity').value.trim(),address=document.getElementById('customerAddress').value.trim(),note=document.getElementById('customerNote').value.trim();if(!name||!contact||!city||!address){alert('Заполните обязательные поля доставки.');return;}if(!window.svDb){alert('Не удалось подключиться к магазину. Попробуйте позже.');return;}const subtotal=cart.reduce((s,p)=>s+Number(p.price),0),delivery=subtotal>=FREE_DELIVERY_FROM?0:DELIVERY_FEE,discount=promoApplied?Math.round(subtotal*0.10*100)/100:0,total=subtotal-discount+delivery;const order={user_id:svSession.user.id,customer_name:name,phone:contact,address:city+', '+address,note:(note||'')+(discount?' | Промокод: '+PROMO_CODE+', скидка '+discount+' BYN':(freeCardApplied?' | Промокод: FREECARD, подарок-кардхолдер в комплекте':'')),items:cart.map(p=>({name:p.name,price:Number(p.price||0),category:p.category,size:p.size||null,is_gift:!!p.isGift})),total,status:'new'};const button=event.submitter;if(button){button.disabled=true;button.textContent='ОТПРАВЛЯЕМ…';}let result;try{result=await window.svDb.from('orders').insert(order);}catch(err){if(button){button.disabled=false;button.textContent='ОТПРАВИТЬ ЗАКАЗ';}console.error('SV order network error:',err);alert('Ошибка соединения при отправке заказа: '+(err?.message||String(err)));return;}if(button){button.disabled=false;button.textContent='ОТПРАВИТЬ ЗАКАЗ';}if(result.error){const err=result.error;console.error('SV order Supabase error:',err);alert('Supabase отклонил заказ:\n'+[err.message,err.details,err.hint,err.code].filter(Boolean).join('\n'));return;}alert('Заказ отправлен! Мы свяжемся с вами.');cart=[];promoApplied=false;freeCardApplied=false;document.getElementById('cartCount').textContent='0';renderCart();event.target.reset();closeCart();}
(async function initSVStore(){try{const cfg=window.SV_CONFIG;if(cfg&&cfg.supabaseUrl&&cfg.supabaseAnonKey&&window.supabase){window.svDb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);const {data,error}=await window.svDb.from('products').select('*').eq('published',true).order('created_at',{ascending:false});if(error)throw error;products=(data||[]).map(p=>({...p,price:Number(p.price),images:Array.isArray(p.images)?p.images:(p.image?[p.image]:[])}));const {data:sessionData}=await window.svDb.auth.getSession();svSession=sessionData.session?{user:sessionData.session.user}:null;window.svDb.auth.onAuthStateChange((_event,session)=>{svSession=session?{user:session.user}:null;svUpdateAccountUI();});svUpdateAccountUI();await loadPromotions();}}catch(e){console.error('SV catalog/auth load error:',e);}if(!products.length){try{const r=await fetch('catalog.json');if(r.ok){const local=await r.json();products=(local||[]).map(p=>({...p,price:Number(p.price),images:Array.isArray(p.images)?p.images:(p.image?[p.image]:[])}));}}catch(e){console.warn('Local catalog unavailable',e);}}renderAccessorySubcategories();renderProducts();renderCart();})();

// Store copy/contacts refinements requested by the owner.
(function svContentRefinements(){
 const hero=document.querySelector('.hero p');
 if(hero) hero.textContent='Исключительно ручная работа. Натуральная кожа и традиционный седельный шов — внимание к каждой детали, созданное вручную.';
 const contact=document.getElementById('customerContact');
 if(contact) contact.placeholder='+375 или Telegram';
 const footer=document.querySelector('footer');
 if(footer){const contactBlock=footer.querySelectorAll('div')[1];if(contactBlock){let mail=contactBlock.querySelector('a[href^="mailto:"]');if(!mail){mail=document.createElement('a');mail.href='mailto:sv.leather.zakaz@gmail.com';mail.textContent='sv.leather.zakaz@gmail.com';mail.style.display='block';mail.style.marginTop='8px';contactBlock.appendChild(mail);}}}
})();
