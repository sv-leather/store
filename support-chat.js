const opened=win.style.display==='flex';
win.style.display=opened?'none':'flex';
if(opened){clearInterval(refreshTimer);return;}
if(!window.svSession){
info('Войдите в аккаунт через кнопку «Войти / Регистрация» на сайте.');
return;
}
info('Загружаем чат...');
chatId=await getChat();
if(chatId){
await loadMessages();
clearInterval(refreshTimer);
refreshTimer=setInterval(loadMessages,5000);
}
};

document.getElementById('sv-support-close').onclick=()=>{
win.style.display='none';
clearInterval(refreshTimer);
};

form.onsubmit=async e=>{
e.preventDefault();
const message=input.value.trim();
if(!message||!chatId||!window.svSession)return;
const send=document.getElementById('sv-support-send');
send.disabled=true;
const {error}=await window.svDb.from('support_messages').insert({
chat_id:chatId,
sender_id:window.svSession.user.id,
message:message
});
send.disabled=false;
if(error){alert('Не удалось отправить сообщение.');return;}
input.value='';
await loadMessages();
};

window.svSupportRefresh=()=>{
if(win.style.display==='flex'&&window.svSession)loadMessages();
};

window.addEventListener('focus',window.svSupportRefresh);
})();
