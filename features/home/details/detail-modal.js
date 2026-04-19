(function () {
  const features = window.BeautyLabFeatures || (window.BeautyLabFeatures = {});

  features.detailModal = {
    renderService(context, service) {
      const category = context.getCategory(service.categoryId);
      const specialists = context.getServiceSpecialists(service.id);

      return (
        '<div class="detail-layout"><div class="detail-copy"><span class="pill">' +
        context.Helpers.escapeHtml(category ? category.name : "Услуга") +
        "</span><h2>" +
        context.Helpers.escapeHtml(service.name) +
        "</h2><p>" +
        context.Helpers.escapeHtml(service.description) +
        '</p><div class="service-meta"><span>' +
        context.Helpers.escapeHtml(context.Seed.formatMoney(service.price)) +
        "</span><span>" +
        context.Helpers.escapeHtml(service.duration) +
        '</span></div></div><div class="detail-grid"><div class="detail-box"><h3>Показания</h3><ul class="plain-list">' +
        service.indications
          .map(function (item) {
            return "<li>" + context.Helpers.escapeHtml(item) + "</li>";
          })
          .join("") +
        '</ul></div><div class="detail-box"><h3>Противопоказания</h3><ul class="plain-list">' +
        service.contraindications
          .map(function (item) {
            return "<li>" + context.Helpers.escapeHtml(item) + "</li>";
          })
          .join("") +
        '</ul></div></div><div class="detail-box"><h3>Специалисты</h3><div class="card-actions">' +
        specialists
          .map(function (specialist) {
            return '<span class="pill">' + context.Helpers.escapeHtml(specialist.name) + "</span>";
          })
          .join("") +
        '</div></div><div class="card-actions"><button class="button button-primary" type="button" data-book-service="' +
        context.Helpers.escapeHtml(service.id) +
        '">Перейти к записи</button></div></div>'
      );
    },

    renderSpecialist(context, specialist) {
      const services = context.state.services.filter(function (service) {
        return service.specialistIds.includes(specialist.id);
      });

      return (
        '<div class="detail-layout"><div class="detail-hero"><div class="detail-visual"><img src="' +
        context.Helpers.escapeHtml(specialist.image) +
        '" alt="' +
        context.Helpers.escapeHtml(specialist.name) +
        '" /></div><div class="detail-copy"><span class="pill">' +
        context.Helpers.escapeHtml(specialist.role) +
        "</span><h2>" +
        context.Helpers.escapeHtml(specialist.name) +
        "</h2><p>" +
        context.Helpers.escapeHtml(specialist.about) +
        '</p><div class="service-meta"><span>' +
        context.Helpers.escapeHtml(String(specialist.experience) + " лет практики") +
        '</span></div></div></div><div class="detail-grid"><div class="detail-box"><h3>Образование и сертификаты</h3><ul class="plain-list">' +
        specialist.education
          .map(function (item) {
            return "<li>" + context.Helpers.escapeHtml(item) + "</li>";
          })
          .join("") +
        '</ul></div><div class="detail-box"><h3>Направления работы</h3><ul class="plain-list">' +
        specialist.focus
          .map(function (item) {
            return "<li>" + context.Helpers.escapeHtml(item) + "</li>";
          })
          .join("") +
        '</ul></div></div><div class="detail-box"><h3>Услуги специалиста</h3><div class="card-actions">' +
        services
          .map(function (service) {
            return (
              '<button class="chip-button" type="button" data-book-service="' +
              context.Helpers.escapeHtml(service.id) +
              '">' +
              context.Helpers.escapeHtml(service.name) +
              "</button>"
            );
          })
          .join("") +
        '</div></div><div class="card-actions"><button class="button button-primary" type="button" data-book-specialist="' +
        context.Helpers.escapeHtml(specialist.id) +
        '">Выбрать специалиста</button></div></div>'
      );
    },

    open(context, type, id) {
      const item = type === "service" ? context.getService(id) : context.getSpecialist(id);

      if (!item) {
        return;
      }

      context.elements.detailContent.innerHTML =
        type === "service" ? this.renderService(context, item) : this.renderSpecialist(context, item);
      context.openModal(context.elements.detailModal);
    },
  };
})();
