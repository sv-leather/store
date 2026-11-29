(function(){
const tabs=document.querySelector('.admin-tabs');
const dash=document.getElementById('dashboard');
const tab=document.createElement('button');
tab.className='filter';
tab.dataset.tab='support';
tab.textContent='Поддержка';
tabs.appendChild(tab);
const pane=document.createElement('section');
pane.id='support-pane';
pane.classList.add('hidden');
pane.innerHTML='<h2>Чаты с покупателями</h2><div id="support-list"></div><div id="support-messages"></div><form id="support-reply-form" style="display:none;gap:8px;margin-top:15px"><input id="support-reply" placeholder="Ответ покупателю..." style="flex:1;padding:12px"><button class="dark-button">Отправить</button></form>';
dash.appendChild(pane);
let selectedChat=null;
let timer=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&','<':'<','>':'>','"':'"',"'":'''}[c]));
async function loadChats(){
const {data,error}=await sb.from('support_chats').select('*').order('created_at',{ascending:false});
('support-list').innerHTML=error?'Ошибка загрузки чатов.':(data||[]).map(c=>`<button class="outline" data-chat="{c.id}" style="display:block;width:100%;margin:8px 0;text-align:left">Покупатель · ${esc(c.id.slice(0,8))}</button>`).join('')||'<p>Чатов пока нет.</p>';
document.querySelectorAll('[data-chat]').forEach(b=>b.onclick=()=>openChat(b.dataset.chat));
}
async function openChat(id){
selectedChat=id;
$('support-reply-form').style.display='flex';
await loadMessages();
}
async function loadMessages(){
if(!selectedChat)return;
const {data,error}=await sb.from('support_messages').select('*').eq('chat_id',selectedChat).order('created_at',{ascending:true});
('support-messages').innerHTML=error?'Ошибка загрузки сообщений.':(data||[]).map(m=>`<div style="background:#fffdfa;border:1px solid #e2ddd4;padding:12px;margin:8px 0"><b>{m.sender_id===user.id?'Администратор':'Покупатель'}</b><p style="white-space:pre-wrap">{esc(m.message)}</p><small>{new Date(m.created_at).toLocaleString('ru-RU')}</small></div>`).join('');
}
$('support-reply-form').onsubmit=async e=>{
e.preventDefault();
const message=$('support-reply').value.trim();
if(!message||!selectedChat)return;
const {error}=await sb.from('support_messages').insert({chat_id:selectedChat,sender_id:user.id,message});
if(error){alert('Ошибка отправки: '+error.message);return;}
$('support-reply').value='';
await loadMessages();
};
tab.onclick=async()=>{
document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b===tab));
$('orders-pane').classList.add('hidden');
$('products-pane').classList.add('hidden');
pane.classList.remove('hidden');
await loadChats();
clearInterval(timer);
timer=setInterval(loadMessages,5000);
};
document.querySelectorAll('[data-tab="orders"],[data-tab="products"]').forEach(b=>b.addEventListener('click',()=>{
pane.classList.add('hidden');
clearInterval(timer);
}));
})();
