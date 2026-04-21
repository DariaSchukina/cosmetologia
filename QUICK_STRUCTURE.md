# Quick Structure

Короткая шпаргалка по проекту: что делает каждая папка и куда идти, если нужно что-то поменять.

## Что делает каждая папка

### `pages`

Здесь лежат файлы конкретных страниц.

- `pages/home`
  Главная страница сайта.
- `pages/admin`
  Админ-панель.
- `pages/help`
  Страница помощи.
- `pages/privacy`
  Страница политики персональных данных.

Обычно внутри каждой папки:

- `shell.js` - большая разметка страницы
- `page.js` - логика страницы
- `page.css` - CSS-вход страницы

### `features`

Здесь лежат отдельные функции сайта, чтобы всё не было в одном огромном файле.

- `features/booking`
  Онлайн-запись клиента.
- `features/home/filters`
  Фильтры услуг и портфолио.
- `features/home/renderers`
  Отрисовка блоков главной страницы.
- `features/home/details`
  Модалка "Подробнее" для услуги и специалиста.
- `features/ui/modal`
  Общая логика открытия и закрытия модалок.
- `features/ui/toast`
  Небольшие всплывающие уведомления.

### `shared`

Здесь общий код, который используется в нескольких местах.

- `shared/data`
  Загрузчик и подготовка JSON-данных сайта.
- `shared/store`
  Работа с `localStorage`.
- `shared/utils`
  Вспомогательные функции.
- `shared/styles`
  Общие стили сайта и админки.
- `shared/layouts`
  Общие шаблоны для простых страниц.

### `data`

Здесь лежит простая JSON-база проекта.

- `data/site-data.json`
  Услуги, специалисты, карточки, отзывы, акции, контакты и остальные данные интерфейса.

- `data/appointments.json`
  Все записи клиентов, если сайт запущен через `serve.ps1`.

### `assets`

Здесь лежат медиа-файлы.

- `assets/media`
  Логотип, картинки, SVG, изображения специалистов и портфолио.

### `tests`

Здесь лежат материалы для проверки проекта.

- `tests/automated`
  Автоматические smoke-тесты.
- `tests/load`
  Нагрузочные тесты.
- `tests/user`
  Пользовательский чек-лист.

## Куда идти, если хочешь что-то поменять

### Если нужно поменять тексты, цены, услуги, акции, специалистов

Иди в [data/site-data.json](./data/site-data.json)

### Если нужно поменять загрузку JSON-данных

Иди в [shared/data/site-data.js](./shared/data/site-data.js)

### Если нужно поменять, как сохраняются данные

Иди в [shared/store/local-store.js](./shared/store/local-store.js)

### Если нужно посмотреть JSON-базу записей клиентов

Иди в [data/appointments.json](./data/appointments.json)

### Если нужно прогнать автоматическую проверку

Иди в:

- [tests/automated/run-smoke.ps1](./tests/automated/run-smoke.ps1)

### Если нужно прогнать нагрузочный тест

Иди в:

- [tests/load/run-load.ps1](./tests/load/run-load.ps1)

### Если нужно показать пользовательское тестирование

Иди в:

- [tests/user/UAT_CHECKLIST.md](./tests/user/UAT_CHECKLIST.md)

### Если нужно поменять структуру главной страницы

Иди в [pages/home/shell.js](./pages/home/shell.js)

### Если нужно поменять общую логику главной страницы

Иди в [pages/home/page.js](./pages/home/page.js)

### Если нужно поменять фильтры

Иди в:

- [features/home/filters/filter.js](./features/home/filters/filter.js)
- [features/home/filters/filter.css](./features/home/filters/filter.css)

### Если нужно поменять онлайн-запись

Иди в:

- [features/booking/booking.js](./features/booking/booking.js)
- [features/booking/booking.css](./features/booking/booking.css)

### Если нужно поменять модалки

Иди в:

- [features/ui/modal/modal.js](./features/ui/modal/modal.js)
- [features/ui/modal/modal.css](./features/ui/modal/modal.css)
- [features/home/details/detail-modal.js](./features/home/details/detail-modal.js)

### Если нужно поменять уведомления

Иди в:

- [features/ui/toast/toast.js](./features/ui/toast/toast.js)
- [features/ui/toast/toast.css](./features/ui/toast/toast.css)

### Если нужно поменять, как рендерятся блоки главной

Иди в [features/home/renderers/content.js](./features/home/renderers/content.js)

### Если нужно поменять админку

Иди в:

- [pages/admin/shell.js](./pages/admin/shell.js) - разметка
- [pages/admin/page.js](./pages/admin/page.js) - логика
- [pages/admin/page.css](./pages/admin/page.css) - CSS-вход
- [shared/styles/admin.css](./shared/styles/admin.css) - базовые стили админки

### Если нужно поменять help/privacy страницы

Иди в:

- [pages/help/shell.js](./pages/help/shell.js)
- [pages/privacy/shell.js](./pages/privacy/shell.js)
- [shared/layouts/info-page-shell.js](./shared/layouts/info-page-shell.js)

### Если нужно поменять только стили сайта

Смотри:

- [shared/styles/site.css](./shared/styles/site.css)
- `page.css` внутри нужной страницы
- CSS внутри нужного `feature`

## Как быстро ориентироваться

- Хочешь поменять страницу целиком - смотри `pages`
- Хочешь поменять отдельную функцию - смотри `features`
- Хочешь поменять общие данные или общую логику - смотри `shared`
- Хочешь поменять картинки или логотип - смотри `assets/media`
