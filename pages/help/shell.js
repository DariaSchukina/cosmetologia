(function () {
  const Layout = window.BeautyLabInfoPageLayout;

  function buildHelpPageMarkup() {
    if (!Layout) {
      return "";
    }

    return Layout.buildInfoPageLayout({
      secondaryHref: "./privacy.html",
      secondaryLabel: "Персональные данные",
      heroTag: "Руководство пользователя",
      heroTitle: "Как пользоваться сайтом клиники",
      heroText:
        "Здесь собраны подсказки для посетителей: как оформить запись, как публикуются отзывы и что происходит после отправки формы.",
      content: `
        <section class="section help-grid">
          <article class="glass-card help-card">
            <h2>Онлайн-запись</h2>
            <ol class="plain-steps">
              <li>Откройте кнопку «Онлайн-запись» или форму в первом экране.</li>
              <li>Выберите услугу, затем подходящего специалиста.</li>
              <li>Укажите дату и свободное время из доступных слотов.</li>
              <li>Заполните контактные данные и подтвердите согласие на обработку данных.</li>
              <li>Проверьте итоговую сводку и подтвердите запись.</li>
            </ol>
          </article>

          <article class="glass-card help-card">
            <h2>Быстрая запись</h2>
            <p>
              Блок «Быстрая запись» на главной странице открывает основной сценарий записи уже с предзаполненными
              полями, чтобы пользователь не дублировал ввод.
            </p>
          </article>

          <article class="glass-card help-card">
            <h2>Отзывы</h2>
            <p>
              Все новые отзывы попадают на модерацию. После проверки администратор может опубликовать или отклонить
              запись.
            </p>
          </article>

          <article class="glass-card help-card">
            <h2>Акции и каталог</h2>
            <p>
              Акции, преимущества, карточки услуг и специалистов обновляются через админ-панель. Если на сайте
              изменилась информация, перезагрузите страницу.
            </p>
          </article>

          <article class="glass-card help-card">
            <h2>Если что-то не работает</h2>
            <p>
              В демонстрационном режиме данные хранятся локально в браузере. Если вы очистите данные сайта или
              откроете проект в другом браузере, записи и изменения не перенесутся.
            </p>
          </article>
        </section>
      `,
    });
  }

  function mountHelpPage(target) {
    if (!target || target.childElementCount) {
      return;
    }

    target.innerHTML = buildHelpPageMarkup();
  }

  window.BeautyLabHelpPageShell = {
    buildHelpPageMarkup,
    mountHelpPage,
  };
})();
