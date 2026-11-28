SV LEATHER — магазин + админка

Файлы: index.html, style.css, app.js, admin.html, admin.css, admin.js, config.js, catalog.json, supabase.sql.

НАСТРОЙКА
1. Создай проект Supabase.
2. Project Settings → API: скопируй Project URL и anon/public key в config.js. Не используй service_role key.
3. SQL Editor: запусти supabase.sql.
4. Authentication → Users: вручную создай пользователя с email admin.sv@svleather.store и паролем sv2026sv. Если Supabase требует подтверждение email, отключи подтверждение для ручного создания или отметь email подтвержденным. Не включай публичную регистрацию.
5. Загрузи папку на GitHub в репозиторий и включи GitHub Pages.
6. Открой admin.html: логин admin.sv, пароль sv2026sv.
7. В админке → Товары → Импорт исходного каталога (27 товаров).

Защита: SQL-политики ограничивают управление товарами, заказами и загрузкой изображений указанным admin email. Покупатели видят опубликованные товары и могут создавать заказы.

Оплата пока вручную согласовывается с покупателем; онлайн-эквайринг не подключен.
