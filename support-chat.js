(() => {
if (document.getElementById('sv-support-button')) return;

const style = document.createElement('style');
style.textContent = #sv-support-button { position: fixed; right: 20px; bottom: 20px; z-index: 99999; background: #222; color: #fff; border: none; border-radius: 30px; padding: 15px 20px; font-size: 14px; cursor: pointer; } #sv-support-window { display: none; position: fixed; right: 20px; bottom: 85px; width: 320px; max-width: calc(100vw - 40px); height: 420px; max-height: 70vh; background: white; border: 1px solid #ccc; border-radius: 12px; z-index: 99999; flex-direction: column; overflow: hidden; box-shadow: 0 5px 25px #0003; font-family: Arial, sans-serif; } #sv-support-header { background: #222; color: white; padding: 15px; display: flex; justify-content: space-between; align-items: center; } #sv-support-messages { flex: 1; overflow-y: auto; padding: 12px; } #sv-support-form { display: flex; gap: 5px; padding: 10px; border-top: 1px solid #ddd; } #sv-support-input { flex: 1; min-width: 0; padding: 10px; border: 1px solid #ccc; border-radius: 8px; } #sv-support-send { background: #222; color: white; border: none; padding: 10px; border-radius: 8px; cursor: pointer; } .sv-support-msg { padding: 10px; margin: 8px 0; border-radius: 10px; background: #eee; overflow-wrap: anywhere; } .sv-support-own { background: #222; color: white; margin-left: 25px; } .sv-support-other { margin-right: 25px; };
document.head.appendChild(style);

const button = document.createElement('button');
button.id = 'sv-support-button';
button.textContent = 'ЧАТ С ПОДДЕРЖКОЙ';

const win = document.createElement('div');
win.id = 'sv-support-window';
win.innerHTML = <div id="sv-support-header"> <span>Поддержка SV LEATHER</span> <button id="sv-support-close" style="background:none;color:white;border:none;font-size:22px;cursor:pointer">×</button> </div> <div id="sv-support-messages"></div> <div id="sv-support-info" style="padding:5px 12px;font-size:12px;color:#666"></div> <form id="sv-support-form"> <input id="sv-support-input" placeholder="Ваше сообщение..." autocomplete="off"> <button id="sv-support-send" type="submit">➤</button> </form>;

document.body.appendChild(button);
document.body.appendChild(win);

const messages = document.getElementById('sv-support-messages');
const info = document.getElementById('sv-support-info');
const input = document.getElementById('sv-support-input');
const form = document.getElementById('sv-support-form');

let chatId = null;
let refreshTimer = null;

function getSession() {
try {
return typeof svSession !== 'undefined' ? svSession : null;
} catch (e) {
return null;
}
}

function showInfo(text) {
info.textContent = text;
}

async function getChat() {
const session = getSession();
if (!session) return null;

const db = window.svDb;
if (!db) {
  showInfo('Ошибка подключения к базе данных.');
  return null;
}

const { data, error } = await db
  .from('support_chats')
  .select('id')
  .eq('customer_id', session.user.id)
  .limit(1);

if (error) {
  showInfo('Не удалось загрузить чат.');
  return null;
}

if (data && data.length) return data[0].id;

const { data: created, error: createError } = await db
  .from('support_chats')
  .insert({ customer_id: session.user.id })
  .select('id')
  .single();

if (createError) {
  showInfo('Не удалось создать чат.');
  return null;
}

return created.id;
}

async function loadMessages() {
if (!chatId) return;

const db = window.svDb;
if (!db) return;

const { data, error } = await db
  .from('support_messages')
  .select('*')
  .eq('chat_id', chatId)
  .order('created_at', { ascending: true });

if (error) {
  showInfo('Ошибка загрузки сообщений.');
  return;
}

messages.innerHTML = '';

(data || []).forEach(msg => {
  const div = document.createElement('div');
  div.className = 'sv-support-msg';

  const session = getSession();
  div.classList.add(
    session && msg.sender_id === session.user.id
      ? 'sv-support-own'
      : 'sv-support-other'
  );

  div.textContent = msg.message;
  messages.appendChild(div);
});

messages.scrollTop = messages.scrollHeight;
}
button.onclick = async () => {
const opened = win.style.display === 'flex';
win.style.display = opened ? 'none' : 'flex';

if (opened) {
  clearInterval(refreshTimer);
  return;
}

const session = getSession();

if (!session) {
  showInfo('Войдите в аккаунт через кнопку «Войти / Регистрация» на сайте.');
  messages.innerHTML = '';
  return;
}

showInfo('Загружаем чат...');
chatId = await getChat();

if (chatId) {
  showInfo('');
  await loadMessages();
  clearInterval(refreshTimer);
  refreshTimer = setInterval(loadMessages, 5000);
}
};

document.getElementById('sv-support-close').onclick = () => {
win.style.display = 'none';
clearInterval(refreshTimer);
};

form.onsubmit = async e => {
e.preventDefault();

const session = getSession();
const message = input.value.trim();

if (!message || !chatId || !session) return;

const send = document.getElementById('sv-support-send');
send.disabled = true;

const { error } = await window.svDb
  .from('support_messages')
  .insert({
    chat_id: chatId,
    sender_id: session.user.id,
    message: message
  });

send.disabled = false;

if (error) {
  alert('Не удалось отправить сообщение.');
  return;
}

input.value = '';
await loadMessages();
};

window.svSupportRefresh = () => {
if (win.style.display === 'flex' && getSession()) {
loadMessages();
}
};

window.addEventListener('focus', window.svSupportRefresh);
})();
