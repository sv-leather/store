(() => {
if (document.getElementById('sv-support-button')) return;

const btn = document.createElement('button');
btn.id = 'sv-support-button';
btn.textContent = 'ЧАТ С ПОДДЕРЖКОЙ';

btn.style.cssText = position: fixed; bottom: 20px; right: 20px; z-index: 999999; padding: 16px 22px; background: #111; color: #fff; border: none; border-radius: 8px; font-size: 15px; cursor: pointer;;

document.body.appendChild(btn);
})();
