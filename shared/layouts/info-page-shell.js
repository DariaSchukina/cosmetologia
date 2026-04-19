(function () {
  function buildInfoPageLayout(config) {
    return `
      <div class="page-noise" aria-hidden="true"></div>

      <header class="site-header compact-header">
        <a class="brand" href="./index.html">
          <img src="./assets/media/logo.svg" alt="" />
          <span>
            <strong>Лаборатория</strong>
            <em>красоты</em>
          </span>
        </a>
        <nav class="site-nav compact-nav">
          <a href="./index.html">На сайт</a>
          <a href="${config.secondaryHref}">${config.secondaryLabel}</a>
          <a href="./admin.html">Админка</a>
        </nav>
      </header>

      <main class="inner-main">
        <section class="inner-hero">
          <div class="section-tag">${config.heroTag}</div>
          <h1>${config.heroTitle}</h1>
          <p>${config.heroText}</p>
        </section>

        ${config.content}
      </main>
    `;
  }

  window.BeautyLabInfoPageLayout = {
    buildInfoPageLayout,
  };
})();
