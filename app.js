
const categories=["Все изделия","Женские сумки","Мужские сумки","Кошельки","Кардхолдеры","Ремни","Аксессуары","Комплекты"];
let products=[];
let activeCategory="Все изделия";
let activeSize="Все";
let activeAccessorySubcategory="Все аксессуары";
const accessorySubcategories=["Все аксессуары","Ключницы","Обложки на паспорт","Часовой ремешок","Брелоки"];
let cart=[];
const catBox=document.getElementById("categories");
categories.forEach(c=>{let b=document.createElement("button");b.className="category"+(c===activeCategory?" active":"");b.textContent=c.toUpperCase();b.onclick=()=>selectCategory(c);catBox.appendChild(b)});
function renderAccessorySubcategories(){const box=document.getElementById("accessorySubcategories");box.classList.toggle("show",activeCategory==="Аксессуары");box.innerHTML=activeCategory==="Аксессуары"?accessorySubcategories.map(c=>`<button class="accessory-subcategory ${c===activeAccessorySubcategory?'active':''}" onclick="selectAccessorySubcategory('${c}')">${c.toUpperCase()}</button>`).join(""):""}
function selectAccessorySubcategory(c){activeAccessorySubcategory=c;renderAccessorySubcategories();renderProducts()}
function selectCategory(c){activeCategory=c;activeSize="Все";if(c!=="Аксессуары")activeAccessorySubcategory="Все аксессуары";document.querySelectorAll(".category").forEach(b=>b.classList.toggle("active",b.textContent===c.toUpperCase()));document.getElementById("sizes").classList.toggle("show",c.includes("сумки"));document.querySelectorAll(".size").forEach(b=>b.classList.toggle("active",b.dataset.size==="Все"));renderAccessorySubcategories();renderProducts()}
document.querySelectorAll(".size").forEach(b=>b.onclick=()=>{activeSize=b.dataset.size;document.querySelectorAll(".size").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
function renderProducts(){let shown=products.filter(p=>(activeCategory==="Все изделия"||p.category===activeCategory)&&(!activeCategory.includes("сумки")||activeSize==="Все"||p.size===activeSize)&&(activeCategory!=="Аксессуары"||activeAccessorySubcategory==="Все аксессуары"||p.subcategory===activeAccessorySubcategory));document.getElementById("resultCount").textContent=shown.length+" ИЗДЕЛИЙ";document.getElementById("products").innerHTML=shown.length?shown.map(p=>{let i=products.indexOf(p);let pics=p.images&&p.images.length?p.images:[p.image];return `<article class="product"><div class="product-image"><img id="main-photo-${i}" loading="lazy" src="${pics[0]}" alt="${p.name}"></div>${pics.length>1?`<div class="gallery-thumbs">${pics.map((src,j)=>`<button class="gallery-thumb ${j===0?'active':''}" onclick="changePhoto(${i},${j},this)" aria-label="Фото ${j+1}"><img src="${src}" alt=""></button>`).join("")}</div>`:""}<div class="product-meta"><span class="product-name">${p.name}</span><span class="price">${p.price} BYN</span></div><div class="product-category">${p.category}</div>${p.size?`<span class="product-size">SIZE ${p.size}</span>`:""}<button class="add" onclick="addToCart(${i})">ДОБАВИТЬ В КОРЗИНУ</button></article>`}).join(""):`<div class="empty">В этой категории пока нет изделий.</div>`}
function changePhoto(productIndex,photoIndex,button){const product=products[productIndex];const gallery=product.images&&product.images.length?product.images:[product.image];document.getElementById("main-photo-"+productIndex).src=gallery[photoIndex];button.parentElement.querySelectorAll(".gallery-thumb").forEach(b=>b.classList.toggle("active",b===button))}
function addToCart(i){cart.push(products[i]);document.getElementById("cartCount").textContent=cart.length;renderCart()}
function removeFromCart(i){cart.splice(i,1);document.getElementById("cartCount").textContent=cart.length;renderCart()}

function openCart(){document.getElementById("overlay").style.display="block"}
function closeCart(){document.getElementById("overlay").style.display="none"}
function outsideClose(e){if(e.target.id==="overlay")closeCart()}
const DELIVERY_FEE = 10; // BYN: стоимость доставки, если сумма товаров меньше 250 BYN
const FREE_DELIVERY_FROM = 250;

let promoApplied=false;
const PROMO_CODE="SV2026SKIDKA";
function applyPromo(){const input=document.getElementById("promoCode");const msg=document.getElementById("promoMessage");if(input.value.trim().toUpperCase()===PROMO_CODE){promoApplied=true;msg.textContent="Промокод применён: скидка 10%";msg.style.color="#387346";}else{promoApplied=false;msg.textContent="Промокод не найден";msg.style.color="#a33";}renderCart();}
function renderCart(){
  let el=document.getElementById("cartItems");
  el.innerHTML=cart.length?cart.map((p,i)=>`<div class="cart-row"><span>${p.name} · ${p.price} BYN</span><button class="remove" onclick="removeFromCart(${i})">Удалить</button></div>`).join(""):"Корзина пока пуста";
  const subtotal=cart.reduce((s,p)=>s+p.price,0);
  const delivery=subtotal===0||subtotal>=FREE_DELIVERY_FROM?0:DELIVERY_FEE;
  const discount=promoApplied?Math.round(subtotal*0.10*100)/100:0;
  const total=subtotal-discount+delivery;
  document.getElementById("total").innerHTML=cart.length?`<div class="summary-line"><span>Товары</span><span>${subtotal} BYN</span></div>${promoApplied?`<div class="summary-line"><span>Скидка 10%</span><span>−${discount.toFixed(2)} BYN</span></div>`:""}<div class="summary-line"><span>Доставка</span><span>${delivery===0?"Бесплатно":delivery+" BYN"}</span></div><div class="summary-line total-line"><span>Итого</span><span>${total.toFixed(2).replace(/\.00$/," ").trim()} BYN</span></div>`:"";
  const note=document.getElementById("deliveryNote");
  if(note) note.textContent=cart.length?(subtotal>=FREE_DELIVERY_FROM?"Доставка бесплатная: сумма заказа от 250 BYN.":`Доставка ${DELIVERY_FEE} BYN. При заказе от 250 BYN — бесплатно.`):"";
}
async function checkout(event){
  event.preventDefault();
  if(!cart.length){alert("Добавьте товары в корзину");return;}
  const name=document.getElementById("customerName").value.trim();
  const contact=document.getElementById("customerContact").value.trim();
  const city=document.getElementById("customerCity").value.trim();
  const address=document.getElementById("customerAddress").value.trim();
  const note=document.getElementById("customerNote").value.trim();
  if(!name||!contact||!city||!address){alert("Заполните обязательные поля доставки.");return;}
  if(!window.svDb){alert("Не удалось подключиться к магазину. Попробуйте позже.");return;}
  const subtotal=cart.reduce((s,p)=>s+Number(p.price),0);
  const delivery=subtotal>=FREE_DELIVERY_FROM?0:DELIVERY_FEE;
  const discount=promoApplied?Math.round(subtotal*0.10*100)/100:0;
  const total=subtotal-discount+delivery;
  const order={customer_name:name,phone:contact,address:city+", "+address,note:(note||"")+(discount?" | Промокод: "+PROMO_CODE+", скидка "+discount+" BYN":""),items:cart.map(p=>({name:p.name,price:p.price,category:p.category,size:p.size||null})),total,status:"new"};
  const button=event.submitter; if(button){button.disabled=true;button.textContent="ОТПРАВЛЯЕМ…";}
  let result;
  try {
    result=await window.svDb.from("orders").insert(order);
  } catch(err) {
    if(button){button.disabled=false;button.textContent="ОТПРАВИТЬ ЗАКАЗ";}
    console.error("SV order network error:",err);
    alert("Ошибка соединения при отправке заказа: "+(err?.message||String(err)));
    return;
  }
  if(button){button.disabled=false;button.textContent="ОТПРАВИТЬ ЗАКАЗ";}
  if(result.error){
    const err=result.error;
    console.error("SV order Supabase error:",err);
    const details=[err.message,err.details,err.hint,err.code].filter(Boolean).join("\n");
    alert("Supabase отклонил заказ:\n"+(details||"Неизвестная ошибка. Подробности в консоли браузера."));
    return;
  }
  alert("Заказ отправлен! Мы свяжемся с вами.");
  cart=[];promoApplied=false;document.getElementById("cartCount").textContent="0";renderCart();event.target.reset();closeCart();
}


// SV Leather: load the catalog imported from the admin panel.
(async function initSVStore(){
  try {
    const cfg=window.SV_CONFIG;
    if(cfg && cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase){
      window.svDb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);
      const {data,error}=await window.svDb.from('products').select('*').eq('published',true).order('created_at',{ascending:false});
      if(error) throw error;
      products=(data||[]).map(p=>({...p,price:Number(p.price),images:Array.isArray(p.images)?p.images:(p.image?[p.image]:[])}));
    }
  } catch(e) { console.error('SV catalog load error:',e); }
  if(!products.length){
    try { const r=await fetch('catalog.json'); if(r.ok){const local=await r.json();products=(local||[]).map(p=>({...p,price:Number(p.price),images:Array.isArray(p.images)?p.images:(p.image?[p.image]:[])}));} } catch(e){console.warn('Local catalog unavailable',e);}
  }
  renderAccessorySubcategories();renderProducts();renderCart();
})();
