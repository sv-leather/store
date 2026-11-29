[29.11.2026 18:07] fuckkkk: (function () {
const dashboard = document.getElementById('dashboard');
const tabs = document.querySelector('.admin-tabs');

if (!dashboard  !tabs  !window.supabase) return;

const reviewTab = document.createElement('button');
reviewTab.className = 'filter';
reviewTab.dataset.tab = 'reviews';
reviewTab.textContent = 'Отзывы';
tabs.appendChild(reviewTab);

const pane = document.createElement('section');
pane.id = 'reviews-pane';
pane.classList.add('hidden');
pane.innerHTML = <h2>Отзывы</h2> <div id="admin-reviews-list">Загрузка...</div>;

document.getElementById('orders-pane').parentNode
.insertBefore(pane, document.getElementById('products-pane').nextSibling);

const list = pane.querySelector('#admin-reviews-list');

function escapeHTML(value) {
return String(value ?? '').replace(/[&<>"']/g, function (c) {
return {
'&': '&',
'<': '<',
'>': '>',
'"': '"',
"'": '''
}[c];
});
}

async function loadReviews() {
if (!sb || !user) {
list.innerHTML = 'Войдите в админ-панель.';
return;
}
list.innerHTML = 'Загрузка отзывов...';

const { data, error } = await sb
  .from('reviews')
  .select('*')
  .order('created_at', { ascending: false });

if (error) {
  list.innerHTML = 'Ошибка загрузки: ' + escapeHTML(error.message);
  return;
}

if (!data || !data.length) {
  list.innerHTML = '<p>Отзывов пока нет.</p>';
  return;
}

list.innerHTML = data.map(function (r) {
  return `
    <article class="admin-review" data-id="${escapeHTML(r.id)}">
      <h3>${escapeHTML(r.name)}</h3>
      <p class="review-stars">￼{'☆'.repeat(5 - Number(r.rating))}</p>
      <p>${escapeHTML(r.message).replace(/\n/g, '<br>')}</p>
      <small>${escapeHTML(r.created_at)}</small>
      <p>Статус: ${escapeHTML(r.status)}</p>
      <div class="admin-review-actions">
        ${r.status === 'pending'
          ? '<button class="dark-button approve">Опубликовать</button>'
          : '<button class="outline hide-review">Снять с публикации</button>'}
        <button class="outline delete-review">Удалить</button>
      </div>
    </article>
  `;
}).join('');

list.querySelectorAll('.approve').forEach(function (btn) {
  btn.onclick = async function () {
    const id = btn.closest('.admin-review').dataset.id;
    const { error } = await sb.from('reviews')
      .update({ status: 'published' })
      .eq('id', id);

    if (error) alert(error.message);
    else loadReviews();
  };
});

list.querySelectorAll('.hide-review').forEach(function (btn) {
  btn.onclick = async function () {
    const id = btn.closest('.admin-review').dataset.id;
    const { error } = await sb.from('reviews')
      .update({ status: 'pending' })
      .eq('id', id);

    if (error) alert(error.message);
    else loadReviews();
  };
});

list.querySelectorAll('.delete-review').forEach(function (btn) {
  btn.onclick = async function () {
    if (!confirm('Удалить этот отзыв?')) return;

    const id = btn.closest('.admin-review').dataset.id;
    const { error } = await sb.from('reviews')
      .delete()
      .eq('id', id);

    if (error) alert(error.message);
    else loadReviews();
  };
});
}

reviewTab.onclick = function () {
document.querySelectorAll('.admin-tabs .filter')
.forEach(function (b) { b.classList.remove('active'); });
reviewTab.classList.add('active');
document.getElementById('orders-pane').classList.add('hidden');
document.getElementById('products-pane').classList.add('hidden');
pane.classList.remove('hidden');

loadReviews();
};

document.querySelectorAll('.admin-tabs .filter').forEach(function (btn) {
if (btn === reviewTab) return;
btn.addEventListener('click', function () {
  pane.classList.add('hidden');
});
});

const observer = new MutationObserver(function () {
if (!dashboard.classList.contains('hidden')) {
if (sb && user) loadReviews();
}
});

observer.observe(dashboard, {
attributes: true,
attributeFilter: ['class']
});

const style = document.createElement('style');
style.textContent = .admin-review { border: 1px solid #d8c8b5; border-radius: 12px; padding: 18px; margin: 15px 0; background: #f7f3ed; color: #29231e; } .admin-review h3 { margin: 0 0 8px; } .
admin-review-actions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 15px; } .review-stars { color: #a67c42; letter-spacing: 2px; };
document.head.appendChild(style);
})();
}

load();
});
