window.addEventListener('load', async function () {
const db = window.svDb;
const list = document.getElementById('reviews-list');
const form = document.getElementById('review-form');
const wrap = document.getElementById('review-form-wrap');
const openBtn = document.getElementById('review-open-btn');
const cancelBtn = document.getElementById('review-cancel-btn');
const status = document.getElementById('review-status');

if (!db || !list || !form) return;

openBtn.onclick = () => {
wrap.style.display = 'block';
openBtn.style.display = 'none';
};

cancelBtn.onclick = () => {
wrap.style.display = 'none';
openBtn.style.display = 'inline-block';
};

async function loadReviews() {
const { data, error } = await db
.from('reviews')
.select('*')
.eq('status', 'published')
.order('created_at', { ascending: false });

list.replaceChildren();

if (error) {
  list.textContent = 'Не удалось загрузить отзывы.';
  return;
}

if (!data || !data.length) {
  list.textContent = 'Пока нет опубликованных отзывов.';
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
  message.style.whiteSpace = 'pre-wrap';

  card.append(name, stars, message);
  list.appendChild(card);
});
}

form.onsubmit = async function (e) {
e.preventDefault();
status.textContent = 'Отправляем отзыв...';

const name = document.getElementById('review-name').value.trim();
const rating = Number(document.getElementById('review-rating').value);
const message = document.getElementById('review-message').value.trim();

if (!name || !message) {
  status.textContent = 'Заполните все поля.';
  return;
}

const { error } = await db.from('reviews').insert({
  name,
  rating,
  message,
  status: 'pending'
});

if (error) {
  status.textContent = 'Не удалось отправить отзыв. Попробуйте позже.';
  return;
}

form.reset();
wrap.style.display = 'none';
openBtn.style.display = 'inline-block';
status.textContent = 'Спасибо! Отзыв отправлен на модерацию.';
};

await loadReviews();
});
