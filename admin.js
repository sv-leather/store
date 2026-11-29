(function(){const s=document.createElement('style');s.textContent=`body{background:#f6f3ed!important;color:#282722!important}.admin{max-width:1100px!important;margin:35px auto!important;padding:0 24px!important}#auth,#dashboard{background:#f8f5ef;border:1px solid #e2ddd4;padding:clamp(20px,4vw,36px);box-shadow:0 12px 40px #2928220a}#auth{max-width:460px;margin:50px auto!important}#login{display:grid;gap:12px;margin-top:22px}#login input,#product-form input:not([type=file]):not([type=checkbox]),#product-form textarea{padding:13px 14px!important;border:1px solid #d6cbbd!important;background:#fffdfa!important;font:14px Arial!important;min-height:44px}.admin button{box-sizing:border-box!important;min-height:42px;padding:11px 16px!important;font:10px Arial!important;letter-spacing:1.2px!important;text-transform:uppercase!important;border-radius:0!important;transition:.2s}.admin .dark-button{background:#282722!important;color:#f6f3ed!important;border:1px solid #282722!important}.admin .dark-button:hover{background:#6b4b36!important}.admin .outline,.admin-tabs button,.admin button[data-toggle],.admin button[data-delete],.order-delete{background:transparent!important;color:#282722!important;border:1px solid #d6cbbd!important}.admin-head{display:flex;align-items:center;justify-content:space-between;gap:14px}.admin-tabs{display:flex;gap:8px;margin:22px 0}.order-card,.admin-product{background:#fffdfa!important;border:1px solid #e2ddd4!important;padding:20px!important;margin:14px 0!important;display:flex;flex-direction:column;gap:12px}.order-card h3{font-size:23px;font-weight:400}.order-card p,.admin-product small{font-size:13px;line-height:1.6;color:#766e63}.order-card label{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px}.status-select{padding:10px;border:1px solid #d6cbbd;background:#f6f3ed;min-width:145px}.order-delete{align-self:flex-start!important;color:#8a4c40!important;border-color:#d8b8b0!important}.product-form{display:grid;gap:12px;margin:24px 0}.admin-product{flex-direction:row!important;justify-content:space-between;align-items:center;flex-wrap:wrap}.admin-product>div:last-child{display:flex;gap:8px;flex-wrap:wrap}@media(max-width:600px){.admin{padding:0 12px!important}.admin-product{flex-direction:column!important;align-items:flex-start}.order-card{padding:14px!important}}`;document.head.appendChild(s)})();
let sb=null,user=null;const cfg=window.SV_CONFIG;try{if(cfg?.supabaseUrl?.includes('supabase.co')&&!cfg.supabaseAnonKey.includes('YOUR_'))sb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey)}catch(e){}
const $=id=>document.getElementById(id);function say(s){$('authmsg').textContent=s}function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('login').onsubmit=async e=>{e.preventDefault();if(!sb){say('Сначала настрой config.js.');return}const f=new FormData(e.target);const username=f.get('username').trim();if(username!=='admin.sv'){say('Неверный логин или пароль.');return}const {data,error}=await sb.auth.signInWithPassword({email:'admin.sv@svleather.store',password:f.get('password')});if(error)say(error.message);else{user=data.user;showDash()}};
async function showDash(){$('auth').classList.add('hidden');$('dashboard').classList.remove('hidden');await loadOrders();await loadAdminProducts()};$('logout').onclick=async()=>{await sb.auth.signOut();$('dashboard').classList.add('hidden');$('auth').classList.remove('hidden')};
async function init(){if(!sb){say('Настрой Supabase URL и anon key в config.js, затем создай администратора.');return}const {data}=await sb.auth.getSession();if(data.session){user=data.session.user;showDash()}}
async function loadOrders(){const {data,error}=await sb.from('orders').select('*').order('created_at',{ascending:false});$('orders-list').innerHTML=error?'<p>Ошибка чтения заказов. Проверь SQL-политики.</p>':(data||[]).map(o=>`<article class="order-card"><h3>Заказ ${esc(o.id?.slice(0,8))} · ${o.total} BYN</h3><p><b>${esc(o.customer_name)}</b> · ${esc(o.phone)}</p><p>${esc(o.address||'')} ${esc(o.note||'')}</p><p>${esc(JSON.stringify(o.items||[]))}</p><label>Статус <select class="status-select" data-status="${o.id}"><option value="new" ${o.status==='new'?'selected':''}>Новый</option><option value="confirmed" ${o.status==='confirmed'?'selected':''}>Подтверждён</option><option value="sent" ${o.status==='sent'?'selected':''}>Отправлен</option><option value="completed" ${o.status==='completed'?'selected':''}>Выполнен</option><option value="cancelled" ${o.status==='cancelled'?'selected':''}>Отменён</option></select></label> <button type="button" class="order-delete" data-order-delete="${esc(o.id)}">Удалить заказ</button></article>`).join('')||'<p>Пока заказов нет.</p>';document.querySelectorAll('[data-status]').forEach(s=>s.onchange=async()=>{const {error}=await sb.from('orders').update({status:s.value}).eq('id',s.dataset.status);if(error)alert('Ошибка обновления: '+error.message);await loadOrders()});document.querySelectorAll('[data-order-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Удалить этот заказ без возможности восстановления?'))return;b.disabled=true;const {error}=await sb.from('orders').delete().eq('id',b.dataset.orderDelete);if(error){alert('Не удалось удалить заказ: '+error.message);b.disabled=false;}else await loadOrders();});}
async function loadAdminProducts(){const {data,error}=await sb.from('products').select('*').order('created_at',{ascending:false});$('admin-products').innerHTML=error?'Ошибка чтения товаров.':(data||[]).map(p=>`<article class="admin-product"><div><b>${esc(p.name)}</b> · ${p.price} BYN <small>${esc(p.category)}${p.subcategory?' / '+esc(p.subcategory):''}</small><p>${p.published?'Опубликован':'Скрыт'}</p></div><div><button data-toggle="${p.id}" data-pub="${p.published}">${p.published?'Скрыть':'Опубликовать'}</button> <button data-delete="${p.id}">Удалить</button></div></article>`).join('');document.querySelectorAll('[data-toggle]').forEach(b=>b.onclick=async()=>{await sb.from('products').update({published:b.dataset.pub!=='true'}).eq('id',b.dataset.toggle);loadAdminProducts()});document.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(confirm('Удалить товар?')){await sb.from('products').delete().eq('id',b.dataset.delete);loadAdminProducts()}})}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.classList.toggle('active',x===b));$('orders-pane').classList.toggle('hidden',b.dataset.tab!=='orders');$('products-pane').classList.toggle('hidden',b.dataset.tab!=='products')});
$('product-form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);let images=[];for(const file of f.getAll('image'))if(file&&file.size){const path=`${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name.replace(/[^a-zA-Z0-9._-]/g,'_')}`;const {error}=await sb.storage.from('product-images').upload(path,file,{upsert:false});if(error){alert('Ошибка загрузки фото: '+error.message);return}const {data}=sb.storage.from('product-images').getPublicUrl(path);images.push(data.publicUrl)}const row={name:f.get('name'),price:Number(f.get('price')),category:f.get('category'),subcategory:f.get('subcategory')||null,size:f.get('size')||null,description:f.get('description')||'',images,published:f.get('published')==='on'};const {error}=await sb.from('products').insert(row);if(error)alert(error.message);else{e.target.reset();loadAdminProducts()}};
$('seed').onclick=async()=>{if(!confirm('Импортировать исходные 27 товаров? Если названия уже существуют, они пропускаются.'))return;const products=await fetch('catalog.json').then(r=>r.json());const {data:existing}=await sb.from('products').select('name');const names=new Set((existing||[]).map(x=>x.name));let rows=[];for(const p of products.filter(p=>!names.has(p.name))){let srcs=p.images||(p.image?[p.image]:[]),urls=[];for(let j=0;j<srcs.length;j++){let src=srcs[j];if(src.startsWith('data:')){let [meta,b64]=src.split(',');let mime=(meta.match(/data:(.*?);/)||[])[1]||'image/jpeg';let bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));let blob=new Blob([bytes],{type:mime});let ext=mime.split('/')[1]||'jpg';let path=`seed-${Date.now()}-${Math.random().toString(36).slice(2)}-${j}.${ext}`;let up=await sb.storage.from('product-images').upload(path,blob,{upsert:false});if(up.error){alert('Не удалось загрузить исходное фото '+p.name+': '+up.error.message);return}src=sb.storage.from('product-images').getPublicUrl(path).data.publicUrl}urls.push(src)}rows.push({name:p.name,price:p.price,category:p.category,subcategory:p.subcategory||null,size:p.size||null,description:'',images:urls,published:true});}let inserted=0;for(let i=0;i<rows.length;i+=3){const {error}=await sb.from('products').insert(rows.slice(i,i+3));if(error){alert('Импорт прерван: '+error.message+'; импортировано записей до этого блока: '+inserted);loadAdminProducts();return}inserted+=rows.slice(i,i+3).length}alert(`Импорт завершён: ${inserted} товаров.`);loadAdminProducts()};init();
/* SV LEATHER — REVIEW MODERATION */
(function () {
const tabs = document.querySelector('.admin-tabs');
const dashboard = document.getElementById('dashboard');
if (!tabs || !dashboard) return;

const tab = document.createElement('button');
tab.className = 'filter';
tab.dataset.tab = 'reviews';
tab.textContent = 'Отзывы';
tabs.appendChild(tab);

const pane = document.createElement('section');
pane.id = 'reviews-pane';
pane.classList.add('hidden');
pane.innerHTML = '<h2>Отзывы</h2><div id="reviews-list-admin">Загрузка...</div>';
dashboard.appendChild(pane);

const list = pane.querySelector('#reviews-list-admin');

function esc(v) {
return String(v ?? '').replace(/[&<>"']/g, c => ({
'&':'&', '<':'<', '>':'>',
'"':'"', "'":'''
}[c]));
}

async function load() {
if (!sb || !user) {
list.innerHTML = 'Необходимо войти в админку.';
return;
}
list.innerHTML = 'Загрузка...';

const { data, error } = await sb.from('reviews')
  .select('*')
  .order('created_at', { ascending: false });

if (error) {
  list.innerHTML = 'Ошибка: ' + esc(error.message);
  return;
}

if (!data || !data.length) {
  list.innerHTML = 'Отзывов пока нет.';
  return;
}

list.innerHTML = data.map(r => `
  <article class="sv-admin-review" data-id="${esc(r.id)}">
    <h3>${esc(r.name)}</h3>
    <p class="sv-stars"> {'☆'.repeat(5 - Number(r.rating))}</p>
    <p>${esc(r.message).replace(/\n/g, '<br>')}</p>
    <p>Статус: <b>${esc(r.status)}</b></p>
    <small>${esc(r.created_at)}</small>
    <div class="sv-review-actions">
      ${r.status === 'published'
        ? '<button class="outline unpublish">Снять с публикации</button>'
        : '<button class="dark-button publish">Опубликовать</button>'}
      <button class="outline delete">Удалить</button>
    </div>
  </article>
`).join('');

list.querySelectorAll('.publish, .unpublish, .delete').forEach(btn => {
  btn.onclick = async () => {
    const card = btn.closest('.sv-admin-review');
    const id = card.dataset.id;

    if (btn.classList.contains('delete')) {
      if (!confirm('Удалить отзыв?')) return;

      const { error } = await sb.from('reviews').delete().eq('id', id);
      if (error) alert(error.message);
      else load();
      return;
    }

    const status = btn.classList.contains('publish')
      ? 'published' : 'pending';

    const { error } = await sb.from('reviews')
      .update({ status }).eq('id', id);

    if (error) alert(error.message);
    else load();
  };
});
}

tabs.addEventListener('click', async e => {
const clicked = e.target.closest('button[data-tab]');
if (!clicked) return;
e.stopImmediatePropagation();
e.preventDefault();

tabs.querySelectorAll('button').forEach(b => b.classList.remove('active'));
clicked.classList.add('active');

document.getElementById('orders-pane').classList.add('hidden');
document.getElementById('products-pane').classList.add('hidden');
pane.classList.add('hidden');

if (clicked.dataset.tab === 'reviews') {
  pane.classList.remove('hidden');
  await load();
} else {
  document.getElementById(clicked.dataset.tab + '-pane').classList.remove('hidden');
}
}, true);

const style = document.createElement('style');
style.textContent = .sv-admin-review { background:#f7f3ed; color:#29231e; border:1px solid #d8c8b5; border-radius:12px; padding:18px; margin:15px 0; } .sv-admin-review h3 { margin-top:0; } .sv-stars { color:#a67c42; letter-spacing:2px; } .sv-review-actions { display:flex; flex-wrap:wrap; gap:10px; margin-top:15px; };
document.head.appendChild(style);
})();
