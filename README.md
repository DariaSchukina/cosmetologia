# Beauty Lab Demo

Короткая шпаргалка по папкам: [QUICK_STRUCTURE.md](./QUICK_STRUCTURE.md)

Тестирование проекта: [TESTING.md](./TESTING.md)

Учебный сайт косметологической клиники «Лаборатория красоты», собранный на `HTML`, `CSS` и `vanilla JS` без сборщика и без `npm`.

Данные сайта теперь лежат в JSON-файлах:

- [data/site-data.json](./data/site-data.json) — услуги, специалисты, карточки портфолио, отзывы, акции, контакты и демо-данные интерфейса
- [data/appointments.json](./data/appointments.json) — записи клиентов

## Email-уведомления о новых записях

Проект умеет отправлять email при новой записи клиента, но только на стороне сервера через `serve.ps1`.
Так безопаснее, чем отправка из браузера: пароль от почты не хранится в `JS` и не попадает в репозиторий.

Как это работает:

- новая запись с сайта отправляется через `POST /api/appointments`
- сервер сохраняет запись в [data/appointments.json](./data/appointments.json)
- сервер пытается отправить письмо администратору
- если клиент оставил свой email, сервер отправит и письмо-подтверждение клиенту
- обычный `PUT /api/appointments` оставлен для синхронизации и редактирования без повторной рассылки

Для безопасной настройки:

1. Скопируй [email-settings.example.ps1](./email-settings.example.ps1) в локальный файл `email-settings.local.ps1`
2. Заполни реальные SMTP-значения
3. Файл `email-settings.local.ps1` уже добавлен в `.gitignore`, поэтому секреты не уедут в GitHub
4. В той же PowerShell-сессии запусти сначала `.\email-settings.local.ps1`, потом `.\serve.ps1`

Нужные переменные окружения:

- `BEAUTYLAB_NOTIFY_TO` — email администратора для уведомлений
- `BEAUTYLAB_SMTP_HOST` — SMTP-хост
- `BEAUTYLAB_SMTP_PORT` — SMTP-порт
- `BEAUTYLAB_SMTP_SSL` — использовать ли SSL (`true` / `false`)
- `BEAUTYLAB_SMTP_USER` — логин SMTP
- `BEAUTYLAB_SMTP_PASSWORD` — пароль приложения / SMTP-пароль
- `BEAUTYLAB_SMTP_FROM` — адрес отправителя

Для Mail.ru обычно используют:

- `smtp.mail.ru`
- порт `465`
- `SSL/TLS`
- специальный пароль для внешнего приложения, а не обычный пароль от ящика

## Что умеет проект

- Публичная часть с услугами, специалистами, портфолио, отзывами, акциями и контактами.
- Многошаговая онлайн-запись клиента.
- Админ-панель с локальной авторизацией, управлением контентом и просмотром записей.
- Локальное хранение через `localStorage`, чтобы показать поведение сайта даже без сервера.
- JSON-источник контента сайта в [data/site-data.json](./data/site-data.json).
- JSON-хранилище записей клиентов через локальный API в `serve.ps1`.

## Почему структура стала лучше

Раньше крупные куски логики и разметки лежали слишком плотно. Теперь структура разделена по ролям:

- `pages` отвечает за страницы.
- `features` отвечает за отдельные сценарии: запись, фильтры, модалки, toast-уведомления.
- `shared` хранит то, что используется в нескольких местах: данные, стили, store, утилиты.
- корневые `html` теперь работают как тонкие точки входа и почти не содержат бизнес-логики.

Это не магическое ускорение само по себе, но проект стал заметно проще читать, поддерживать и расширять.

## Демо-доступ в админку

- Логин: `admin`
- Пароль: `beauty-lab2026`

## Как запустить

1. Можно открыть [index.html](./index.html) прямо в браузере.
2. Если браузер плохо работает с `localStorage` при `file://`, запустите локальный сервер:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```

После этого откройте `http://localhost:8080`.

Важно:

- если открыть сайт просто через `file://`, записи будут жить только в браузере
- если открыть сайт через `serve.ps1`, записи клиентов будут сохраняться в [data/appointments.json](./data/appointments.json)
- базовые данные карточек и контента загружаются из [data/site-data.json](./data/site-data.json)

## Карта проекта

```text
beauty-lab-demo/
├─ index.html
├─ admin.html
├─ help.html
├─ privacy.html
├─ serve.ps1
├─ data/
│  ├─ site-data.json
│  └─ appointments.json
├─ assets/
│  └─ media/
├─ pages/
│  ├─ home/
│  │  ├─ page.css
│  │  ├─ shell.js
│  │  └─ page.js
│  ├─ admin/
│  │  ├─ page.css
│  │  ├─ shell.js
│  │  └─ page.js
│  ├─ help/
│  │  ├─ page.css
│  │  ├─ shell.js
│  │  └─ page.js
│  └─ privacy/
│     ├─ page.css
│     ├─ shell.js
│     └─ page.js
├─ shared/
│  ├─ data/
│  │  └─ site-data.js
│  ├─ layouts/
│  │  └─ info-page-shell.js
│  ├─ store/
│  │  └─ local-store.js
│  ├─ styles/
│  │  ├─ admin.css
│  │  └─ site.css
│  └─ utils/
│     └─ home-helpers.js
└─ features/
   ├─ booking/
   │  ├─ booking.css
   │  └─ booking.js
   ├─ home/
   │  ├─ details/
   │  │  └─ detail-modal.js
   │  ├─ filters/
   │  │  ├─ filter.css
   │  │  └─ filter.js
   │  └─ renderers/
   │     └─ content.js
   └─ ui/
      ├─ modal/
      │  ├─ modal.css
      │  └─ modal.js
      └─ toast/
         ├─ toast.css
         └─ toast.js
```

## Что хранится где

### Корневые HTML-файлы

- [index.html](./index.html)
  Точка входа публичной части.
  Внутри только контейнер `#siteShell`, подключение стилей и скриптов.

- [admin.html](./admin.html)
  Точка входа админ-панели.
  Внутри только контейнер `#adminShell` и подключения нужных файлов.

- [help.html](./help.html)
  Точка входа страницы помощи.

- [privacy.html](./privacy.html)
  Точка входа страницы политики персональных данных.

### Папка `pages`

Папка `pages` нужна для файлов конкретных страниц.

- [pages/home/shell.js](./pages/home/shell.js)
  Большая HTML-оболочка главной страницы.
  Здесь лежит именно структура страницы: header, hero, секции, footer, модалки.

- [pages/home/page.js](./pages/home/page.js)
  Координатор главной страницы.
  Он не рисует всё сам, а связывает `shared` и `features`.
  Здесь происходит инициализация страницы, сбор DOM-элементов, подписка на события.

- [pages/home/page.css](./pages/home/page.css)
  CSS-вход для главной страницы.
  Он подключает общие стили и feature-стили, которые нужны именно домашней странице.

- [pages/admin/shell.js](./pages/admin/shell.js)
  Разметка админ-панели.
  Здесь лежат sidebar, login-экран, панели управления, формы.

- [pages/admin/page.js](./pages/admin/page.js)
  Логика админки.
  Здесь авторизация, CRUD-операции, экспорт записей, работа с формами.

- [pages/admin/page.css](./pages/admin/page.css)
  CSS-вход для админки.

- [pages/help/shell.js](./pages/help/shell.js)
  Контент страницы помощи.

- [pages/help/page.js](./pages/help/page.js)
  Маленький стартовый файл, который монтирует страницу помощи.

- [pages/privacy/shell.js](./pages/privacy/shell.js)
  Контент страницы политики персональных данных.

- [pages/privacy/page.js](./pages/privacy/page.js)
  Маленький стартовый файл, который монтирует privacy-страницу.

### Папка `shared`

Папка `shared` нужна для общего кода, который не относится только к одной странице или одному feature.

- [shared/data/site-data.js](./shared/data/site-data.js)
  Загрузчик и нормализатор данных сайта.
  Он читает [data/site-data.json](./data/site-data.json), разворачивает относительные даты и отдаёт готовый seed для store.

- [shared/store/local-store.js](./shared/store/local-store.js)
  Слой хранения.
  Он читает и записывает данные в `localStorage`, обновляет коллекции, сбрасывает демо-данные и синхронизирует записи клиентов с JSON-файлом через локальный API.

- [shared/utils/home-helpers.js](./shared/utils/home-helpers.js)
  Вспомогательные функции для публичной части.
  Здесь форматирование дат, экранирование HTML, генерация пустых состояний и базовое состояние мастера записи.

- [shared/layouts/info-page-shell.js](./shared/layouts/info-page-shell.js)
  Общий layout для простых внутренних страниц.
  Благодаря ему `help` и `privacy` не дублируют одинаковую шапку и базовую структуру.

- [shared/styles/site.css](./shared/styles/site.css)
  Базовые стили публичной части.
  Здесь общие цвета, сетка, типографика, карточки, hero, секции, footer и адаптивность.

- [shared/styles/admin.css](./shared/styles/admin.css)
  Базовые стили админки.

### Папка `features`

Папка `features` нужна для отдельных сценариев, чтобы код не превращался в один огромный файл.

- [features/booking/booking.js](./features/booking/booking.js)
  Вся логика многошаговой записи:
  шаги, валидация, переходы, сохранение записи.

- [features/booking/booking.css](./features/booking/booking.css)
  Стили, которые относятся к сценарию записи.

- [features/home/filters/filter.js](./features/home/filters/filter.js)
  Переключение фильтров услуг и портфолио.

- [features/home/filters/filter.css](./features/home/filters/filter.css)
  Стили фильтров.

- [features/home/renderers/content.js](./features/home/renderers/content.js)
  Рендер основных блоков главной:
  hero, преимущества, услуги, специалисты, портфолио, отзывы, акции, контакты.

- [features/home/details/detail-modal.js](./features/home/details/detail-modal.js)
  Рендер карточек «Подробнее» для услуги и специалиста.

- [features/ui/modal/modal.js](./features/ui/modal/modal.js)
  Общая логика открытия и закрытия модалок.

- [features/ui/modal/modal.css](./features/ui/modal/modal.css)
  Стили модальных окон и карточек внутри них.

- [features/ui/toast/toast.js](./features/ui/toast/toast.js)
  Общая логика toast-уведомлений.

- [features/ui/toast/toast.css](./features/ui/toast/toast.css)
  Стили toast-уведомлений.

### Папка `assets`

- `assets/media`
  Медиа-файлы проекта: логотип, изображения специалистов, картинки для портфолио и другие визуальные ресурсы.

### Папка `data`

- [data/site-data.json](./data/site-data.json)
  Основной JSON-файл контента сайта.
  Здесь услуги, категории, специалисты, отзывы, акции, контакты, hero-контент, расписание и демо-данные интерфейса.

- [data/appointments.json](./data/appointments.json)
  Простая JSON-база записей клиентов.
  Когда сайт запущен через `serve.ps1`, новые записи сохраняются сюда.

## Как читать проект новичку

Если человек вообще только начинает, лучше идти вот в таком порядке:

1. Открой [index.html](./index.html), [admin.html](./admin.html), [help.html](./help.html), [privacy.html](./privacy.html).
   Это покажет, что HTML-файлы теперь очень лёгкие и работают как входные точки.

2. Открой [pages/home/shell.js](./pages/home/shell.js).
   Здесь проще всего понять, из каких блоков состоит главная страница.

3. Открой [pages/home/page.js](./pages/home/page.js).
   Здесь видно, как страница собирается из общих модулей и feature-файлов.

4. Открой [data/site-data.json](./data/site-data.json).
   Так ты поймёшь, откуда вообще берутся услуги, специалисты, отзывы и акции.

5. Потом открой [shared/data/site-data.js](./shared/data/site-data.js).
   Здесь видно, как JSON подготавливается для работы приложения.

6. Открой [shared/store/local-store.js](./shared/store/local-store.js).
   Так ты увидишь, где проект хранит изменения.

7. Потом смотри feature-файлы по задаче:
   если нужна запись, иди в `features/booking`;
   если нужны фильтры, иди в `features/home/filters`;
   если нужны модалки, иди в `features/ui/modal`.

8. В конце уже смотри стили:
   сначала `shared/styles/site.css`,
   потом feature CSS,
   потом `pages/.../page.css`.

## Куда идти, если нужно что-то изменить

### Если нужно поменять тексты, цены, услуги, отзывы или акции

- Иди в [data/site-data.json](./data/site-data.json)

### Если нужно поменять загрузку или подготовку JSON-данных

- Иди в [shared/data/site-data.js](./shared/data/site-data.js)

### Если нужно поменять структуру главной страницы

- Иди в [pages/home/shell.js](./pages/home/shell.js)

### Если нужно поменять логику главной страницы

- Сначала смотри [pages/home/page.js](./pages/home/page.js)
- Потом уже нужный feature:
  `features/booking`, `features/home/filters`, `features/home/renderers`, `features/home/details`

### Если нужно поменять запись клиента

- Логика: [features/booking/booking.js](./features/booking/booking.js)
- Стили: [features/booking/booking.css](./features/booking/booking.css)

### Если нужно поменять фильтр услуг или портфолио

- Логика: [features/home/filters/filter.js](./features/home/filters/filter.js)
- Стили: [features/home/filters/filter.css](./features/home/filters/filter.css)

### Если нужно поменять модалки

- Логика: [features/ui/modal/modal.js](./features/ui/modal/modal.js)
- Стили: [features/ui/modal/modal.css](./features/ui/modal/modal.css)
- Контент модалок главной: [features/home/details/detail-modal.js](./features/home/details/detail-modal.js)

### Если нужно поменять уведомления

- Логика: [features/ui/toast/toast.js](./features/ui/toast/toast.js)
- Стили: [features/ui/toast/toast.css](./features/ui/toast/toast.css)

### Если нужно поменять админку

- Разметка: [pages/admin/shell.js](./pages/admin/shell.js)
- Логика: [pages/admin/page.js](./pages/admin/page.js)
- Стили: [pages/admin/page.css](./pages/admin/page.css) и [shared/styles/admin.css](./shared/styles/admin.css)

### Если нужно поменять простые информационные страницы

- Общий layout: [shared/layouts/info-page-shell.js](./shared/layouts/info-page-shell.js)
- Помощь: [pages/help/shell.js](./pages/help/shell.js)
- Политика данных: [pages/privacy/shell.js](./pages/privacy/shell.js)

## Как добавить новый блок или новый сценарий

Если появится новая большая функция, лучше сразу добавлять её по новой схеме:

1. Если это новая страница, создай папку в `pages`.
2. Если это новая функция внутри страницы, создай папку в `features`.
3. Если код нужен сразу в нескольких местах, положи его в `shared`.
4. Если это просто данные, а не логика, положи их в `shared/data`.
5. Если это стили только для конкретного сценария, положи CSS рядом с этим feature.

Пример:

- нужен новый калькулятор стоимости на главной:
  можно создать `features/pricing-calculator/pricing-calculator.js` и `features/pricing-calculator/pricing-calculator.css`

- нужна новая страница «О клинике»:
  можно создать `pages/about/page.js`, `pages/about/shell.js`, `pages/about/page.css` и добавить тонкий `about.html`

## Важное техническое допущение

По ТЗ может предполагаться сервер и настоящая БД, но в текущем проекте всё работает как чистый фронтенд-демо вариант.

То есть:

- вместо полноценной БД используется связка `localStorage` + JSON-файл для записей клиентов
- вместо серверной авторизации используется локальная демо-сессия
- записи клиентов сохраняются в `data/appointments.json`
- демонстрационные данные интерфейса берутся из `data/site-data.json`

Плюс новой структуры в том, что позже можно заменить `shared/store/local-store.js` на API-слой, не переписывая весь проект заново.
