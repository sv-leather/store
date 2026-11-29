window.addEventListener('load', async function () {
const db = window.svDb;
const ADMIN_UID = '75b43e40-ef15-48f3-bb26-8938160923b4';

if (!db) return;

const { data: sessionData } = await db.auth.getSession();
const uid = sessionData.session?.user?.id;

if (uid !== ADMIN_UID) return;

const panel = document.createElement('section');
panel.id = 'reviews-moderation';
panel.style.cssText = 'padding:20px;margin:20px 0;border:1px solid #ccc;border-radius:12px;';

panel.innerHTML = <h2>Модерация отзывов</h2> <div id="reviews-admin-list">Загрузка...</div>;

document.body.appendChild(panel);

const list = panel.querySelector('#reviews-admin-list');

async function load() {
const { data, error } = await db
.from('reviews')
.select('*')
.order('created_at', { ascending: false });

list.replaceChildren();

if (error) {
  list.textContent = 'Ошибка загрузки отзывов.';
  return;
}

if (!data || !data.length) {
  list.textContent = 'Отзывов пока нет.';
  return;
}

data.forEach(review => {
  const card = document.createElement('div');
  card.style.cssText = 'padding:15px;margin:12px 0;border:1px solid #ddd;border-radius:10px;';

  const name = document.createElement('strong');
  name.textContent = review.name;

  const stars = document.createElement('div');
  stars.textContent = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  const message = document.createElement('p');
  message.textContent = review.message;

  const status = document.createElement('p');
  status.textContent = review.status === 'published'
    ? 'Опубликован'
    : 'Ожидает одобрения';

  card.append(name, stars, message, status);

  if (review.status === 'pending') {
    const approve = document.createElement('button');
    approve.textContent = 'Опубликовать';
    approve.onclick = async () => {
      const { error } = await db
        .from('reviews')
        .update({ status: 'published' })
        .eq('id', review.id);

      if (error) {
        alert('Не удалось опубликовать отзыв.');
        return;
      }

      load();
    };
    card.appendChild(approve);
  }

  const remove = document.createElement('button');
  remove.textContent = 'Удалить';
  remove.style.marginLeft = '10px';

  remove.onclick = async () => {
    if (!confirm('Удалить этот отзыв?')) return;

    const { error } = await db
      .from('reviews')
      .delete()
      .eq('id', review.id);

    if (error) {
      alert('Не удалось удалить отзыв.');
      return;
    }

    load();
  };

  card.appendChild(remove);
  list.appendChild(card);
});
}

load();
});
