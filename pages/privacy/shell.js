(function () {
  const Layout = window.BeautyLabInfoPageLayout;

  function buildPrivacyPageMarkup() {
    if (!Layout) {
      return "";
    }

    return Layout.buildInfoPageLayout({
      secondaryHref: "./help.html",
      secondaryLabel: "Помощь",
      heroTag: "Персональные данные",
      heroTitle: "Краткая политика обработки персональных данных",
      heroText:
        "Эта версия сайта создана как учебный и демонстрационный проект. Ниже сформулирована базовая логика работы с персональными данными в формах.",
      content: `
        <section class="section policy-card glass-card">
          <h2>1. Какие данные собираются</h2>
          <p>Имя, телефон, e-mail, комментарий клиента, а также данные, оставленные в отзыве.</p>

          <h2>2. Для чего они используются</h2>
          <p>
            Данные используются для оформления записи, обратной связи, подтверждения визита и внутренней работы
            администратора клиники.
          </p>

          <h2>3. Где они хранятся</h2>
          <p>
            В демонстрационном режиме данные сохраняются локально в браузере через <code>localStorage</code>. В
            production-версии требуется перенос в защищённую серверную базу данных.
          </p>

          <h2>4. Согласие пользователя</h2>
          <p>
            Все формы, где запрашиваются контактные данные, содержат обязательное согласие на обработку персональных
            данных.
          </p>

          <h2>5. Удаление данных</h2>
          <p>
            В демонстрационной версии очистка данных возможна через сброс демо-данных в админке или очистку данных
            сайта в браузере.
          </p>
        </section>
      `,
    });
  }

  function mountPrivacyPage(target) {
    if (!target || target.childElementCount) {
      return;
    }

    target.innerHTML = buildPrivacyPageMarkup();
  }

  window.BeautyLabPrivacyPageShell = {
    buildPrivacyPageMarkup,
    mountPrivacyPage,
  };
})();
