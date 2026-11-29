(async function () {
const cfg = window.SV_CONFIG;
let db = window.svDb;

if (!db && cfg && window.supabase) {
db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
}

if (!db) return;

const section = document.getElementById('reviews-section');
if (!section) return;

const list = document.getElementById('reviews-list');
const form = document.getElementById('review-form');
const wrap = document.getElementById('review-form-wrap');
const openBtn = document.getElementById('review-open-btn');
const cancelBtn = document.getElementById('review-cancel-btn');
const status = document.getElementById('review-status');

const style = document.createElement('style');
style.textContent = `
#reviews-section {
background: #f3eee6;
color: #29251f;
padding: 80px 7%;
margin-top: 40px;
border-top: 1px solid #d6c6b3;
font-family: inherit;
}

#reviews-section h2 {
  font-family: Georgia, serif;
  font-size: clamp(32px, 5vw, 48px);
  font-weight: normal;
  letter-spacing: -1px;
  text-align: center;
  margin-bottom: 12px;
  color: #29251f;
}

#reviews-section::before {
  content: "SV LEATHER";
  display: block;
  text-align: center;
  font-size: 10px;
  letter-spacing: 4px;
  color: #927253;
  margin-bottom: 18px;
}

#reviews-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin: 35px 0;
}

.sv-review-card {
  background: #faf8f4;
  border: 1px solid #dfd3c4;
  padding: 30px;
  transition: transform .25s, border-color .25s;
}

.sv-review-card:hover {
  transform: translateY(-3px);
  border-color: #9c7956;
}

.sv-review-name {
  font-family: Georgia, serif;
  font-size: 23px;
  color: #29251f;
}

.sv-review-stars {
  color: #9b7650;
  font-size: 17px;
  letter-spacing: 4px;
  margin: 16px 0;
}

.sv-review-text {
  color: #756a5e;
  font-size: 14px;
  line-height: 1.9;
  white-space: pre-wrap;
  margin: 0;
}

#review-open-btn {
  display: block;
  margin: 30px auto 0;
  padding: 17px 35px;
  background: #29251f;
  color: #f3eee6;
  border: 1px solid #29251f;
  font-size: 11px;
  letter-spacing: 2px;
  text-transform: uppercase;
  cursor: pointer;
  transition: .25s;
}

#review-open-btn:hover {
  background: #8a6748;
  border-color: #8a6748;
}

#review-form-wrap {
  max-width: 600px;
  margin: 35px auto 0;
  padding: 35px;
  background: #faf8f4;
  border: 1px solid #dfd3c4;
}

#review-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

#review-form input,
#review-form select,
#review-form textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 17px;
  background: #f3eee6;
  border: 1px solid #dfd3c4;
  color: #29251f;
  font-family: inherit;
  font-size: 14px;
  border-radius: 0;
  outline: none;
  transition: border-color .2s;
}

#review-form input:focus,
#review-form select:focus,
#review-form textarea:focus {
  border-color: #8a6748;
}

#review-form textarea {
  min-height: 150px;
  resize: vertical;
}

#review-form button {
  padding: 17px;
  background: #29251f;
  color: #f3eee6;
  border: 1px solid #29251f;
  font-size: 11px;
  letter-spacing: 2px;
  text-transform: uppercase;
  cursor: pointer;
  transition: .25s;
}

#review-form button:hover {
  background: #8a6748;
  border-color: #8a6748;
}

#review-form button[type="button"] {
  background: transparent;
  color: #29251f;
  border-color: #dfd3c4;
}

#review-form button[type="button"]:hover {
  background: #e8dfd3;
}

#review-status {
  text-align: center;
  color: #8a6748;
  font-size: 13px;
  line-height: 1.8;
  margin-top: 20px;
}

@media(max-width:600px) {
  #reviews-section {
    padding: 55px 5%;
  }

  #reviews-list {
    grid-template-columns: 1fr;
  }

  .sv-review-card {
    padding: 24px;
  }

  #review-form-wrap {
    padding: 20px;
  }
}
`;

document.head.appendChild(style);

openBtn.onclick = () => {
wrap.style.display = 'block';
openBtn.style.display = 'none';
};

cancelBtn.onclick = () => {
wrap.style.display = 'none';
openBtn.style.display = 'block';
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
  const card = document.createElement('article');
  card.className = 'sv-review-card';

  const name = document.createElement('div');
  name.className = 'sv-review-name';
  name.textContent = review.name;

  const stars = document.createElement('div');
  stars.className = 'sv-review-stars';
  stars.textContent = '★'.repeat(review.rating) +
    '☆'.repeat(5 - review.rating);

  const message = document.createElement('p');
  message.className = 'sv-review-text';
  message.textContent = review.message;

  card.append(name, stars, message);
  list.appendChild(card);
});
}

form.onsubmit = async function (e) {
e.preventDefault();

const name = document.getElementById('review-name').value.trim();
const rating = Number(document.getElementById('review-rating').value);
const message = document.getElementById('review-message').value.trim();

if (!name || !message) {
  status.textContent = 'Заполните все поля.';
  return;
}

const submit = form.querySelector('button[type="submit"]');
submit.disabled = true;
status.textContent = 'Отправляем отзыв...';

const { error } = await db.from('reviews').insert({
  name,
  rating,
  message,
  status: 'pending'
});

submit.disabled = false;

if (error) {
  status.textContent = 'Не удалось отправить отзыв. Попробуйте позже.';
  return;
}

form.reset();
wrap.style.display = 'none';
openBtn.style.display = 'block';
status.textContent = 'Спасибо! Отзыв отправлен на модерацию.';
};

await loadReviews();
})();
