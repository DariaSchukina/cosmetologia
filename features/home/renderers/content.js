(function () {
  const features = window.BeautyLabFeatures || (window.BeautyLabFeatures = {});

  features.homeContent = {
    renderHero(context) {
      const hero = context.state.site.hero;
      const banner = context.state.site.banner;

      context.elements.heroEyebrow.textContent = hero.eyebrow;
      context.elements.heroTitle.textContent = hero.title;
      context.elements.heroText.textContent = hero.text;
      context.elements.bannerTitle.textContent = banner.title;
      context.elements.bannerText.textContent = banner.text;
      context.elements.bannerLinkLabel.textContent = banner.linkLabel;

      context.elements.heroMetrics.innerHTML = context.state.site.metrics
        .map(function (item) {
          return (
            '<article class="metric-card"><strong>' +
            context.Helpers.escapeHtml(item.value) +
            "</strong><span>" +
            context.Helpers.escapeHtml(item.label) +
            "</span></article>"
          );
        })
        .join("");

      context.elements.quickServiceSelect.innerHTML = context.state.services
        .map(function (service) {
          return (
            '<option value="' +
            context.Helpers.escapeHtml(service.id) +
            '">' +
            context.Helpers.escapeHtml(service.name) +
            "</option>"
          );
        })
        .join("");
    },

    renderAdvantages(context) {
      context.elements.advantageGrid.innerHTML = context.state.site.advantages
        .map(function (advantage, index) {
          return (
            '<article class="advantage-card glass-card"><strong>0' +
            (index + 1) +
            "</strong><h3>" +
            context.Helpers.escapeHtml(advantage.title) +
            "</h3><p>" +
            context.Helpers.escapeHtml(advantage.text) +
            "</p></article>"
          );
        })
        .join("");
    },

    renderServiceFilters(context) {
      const buttons = [
        '<button class="chip-button' +
          (context.serviceFilter === "all" ? " is-active" : "") +
          '" type="button" data-service-filter="all">Все услуги</button>',
      ];

      context.state.categories.forEach(function (category) {
        buttons.push(
          '<button class="chip-button' +
            (context.serviceFilter === category.id ? " is-active" : "") +
            '" type="button" data-service-filter="' +
            context.Helpers.escapeHtml(category.id) +
            '">' +
            context.Helpers.escapeHtml(category.name) +
            "</button>"
        );
      });

      context.elements.serviceFilters.innerHTML = buttons.join("");
    },

    renderServices(context) {
      this.renderServiceFilters(context);

      const collection = context.state.services.filter(function (service) {
        return context.serviceFilter === "all" || service.categoryId === context.serviceFilter;
      });

      if (!collection.length) {
        context.elements.serviceGrid.innerHTML = context.Helpers.createEmptyState(
          "В этой категории пока нет услуг."
        );
        return;
      }

      context.elements.serviceGrid.innerHTML = collection
        .map(function (service) {
          const category = context.getCategory(service.categoryId);

          return (
            '<article class="service-card"><div class="card-topline"><span class="pill">' +
            context.Helpers.escapeHtml(category ? category.name : "Категория") +
            '</span><span class="tagline-pill">' +
            context.Helpers.escapeHtml(service.accent) +
            "</span></div><h3>" +
            context.Helpers.escapeHtml(service.name) +
            "</h3><p>" +
            context.Helpers.escapeHtml(service.teaser) +
            '</p><div class="service-meta"><span>' +
            context.Helpers.escapeHtml(context.Seed.formatMoney(service.price)) +
            "</span><span>" +
            context.Helpers.escapeHtml(service.duration) +
            '</span></div><div class="card-actions"><button class="action-link" type="button" data-service-detail="' +
            context.Helpers.escapeHtml(service.id) +
            '">Подробнее</button><button class="button button-secondary" type="button" data-book-service="' +
            context.Helpers.escapeHtml(service.id) +
            '">Записаться</button></div></article>'
          );
        })
        .join("");
    },

    renderSpecialists(context) {
      context.elements.specialistGrid.innerHTML = context.state.specialists
        .map(function (specialist) {
          return (
            '<article class="specialist-card"><div class="specialist-portrait"><img src="' +
            context.Helpers.escapeHtml(specialist.image) +
            '" alt="' +
            context.Helpers.escapeHtml(specialist.name) +
            '" /></div><h3>' +
            context.Helpers.escapeHtml(specialist.name) +
            "</h3><p>" +
            context.Helpers.escapeHtml(specialist.role) +
            '</p><div class="specialist-meta"><span>' +
            context.Helpers.escapeHtml(String(specialist.experience) + " лет практики") +
            "</span><span>" +
            context.Helpers.escapeHtml(specialist.tagline) +
            '</span></div><div class="card-actions"><button class="action-link" type="button" data-specialist-detail="' +
            context.Helpers.escapeHtml(specialist.id) +
            '">Карточка специалиста</button><button class="button button-secondary" type="button" data-book-specialist="' +
            context.Helpers.escapeHtml(specialist.id) +
            '">Выбрать специалиста</button></div></article>'
          );
        })
        .join("");
    },

    renderPortfolioFilters(context) {
      const buttons = [
        '<button class="chip-button' +
          (context.portfolioFilter === "all" ? " is-active" : "") +
          '" type="button" data-portfolio-filter="all">Все направления</button>',
      ];

      context.state.categories.forEach(function (category) {
        buttons.push(
          '<button class="chip-button' +
            (context.portfolioFilter === category.id ? " is-active" : "") +
            '" type="button" data-portfolio-filter="' +
            context.Helpers.escapeHtml(category.id) +
            '">' +
            context.Helpers.escapeHtml(category.name) +
            "</button>"
        );
      });

      context.elements.portfolioFilters.innerHTML = buttons.join("");
    },

    renderPortfolio(context) {
      this.renderPortfolioFilters(context);

      const collection = context.state.portfolio.filter(function (item) {
        const service = context.getService(item.serviceId);
        return context.portfolioFilter === "all" || (service && service.categoryId === context.portfolioFilter);
      });

      if (!collection.length) {
        context.elements.portfolioGrid.innerHTML = context.Helpers.createEmptyState(
          "Нет работ для выбранного фильтра."
        );
        return;
      }

      context.elements.portfolioGrid.innerHTML = collection
        .map(function (item) {
          const service = context.getService(item.serviceId);
          const specialist = context.getSpecialist(item.specialistId);

          return (
            '<article class="portfolio-card"><div class="portfolio-visual"><img src="' +
            context.Helpers.escapeHtml(item.image) +
            '" alt="' +
            context.Helpers.escapeHtml(item.title) +
            '" /><div class="before-after-labels"><span>До</span><span>После</span></div></div><div><span class="pill">' +
            context.Helpers.escapeHtml(service ? service.name : "Процедура") +
            "</span><h3>" +
            context.Helpers.escapeHtml(item.title) +
            "</h3><p>" +
            context.Helpers.escapeHtml(item.summary) +
            '</p><div class="specialist-meta"><span>' +
            context.Helpers.escapeHtml(specialist ? specialist.name : "") +
            "</span></div></div></article>"
          );
        })
        .join("");
    },

    renderReviews(context) {
      const reviews = context.getApprovedReviews()
        .slice()
        .sort(function (left, right) {
          return right.date.localeCompare(left.date);
        });

      if (!reviews.length) {
        context.elements.reviewGrid.innerHTML = context.Helpers.createEmptyState(
          "Пока нет опубликованных отзывов."
        );
        return;
      }

      context.elements.reviewGrid.innerHTML = reviews
        .map(function (review) {
          return (
            '<article class="review-card"><div class="review-meta"><strong>' +
            context.Helpers.escapeHtml(review.name) +
            "</strong><span>" +
            context.Helpers.escapeHtml(context.Helpers.formatShortDate(review.date)) +
            '</span><span class="stars">' +
            context.Helpers.escapeHtml(context.Helpers.stars(review.rating)) +
            "</span></div><p>" +
            context.Helpers.escapeHtml(review.text) +
            "</p>" +
            (review.photoHint
              ? '<span class="pill">' + context.Helpers.escapeHtml(review.photoHint) + "</span>"
              : "") +
            "</article>"
          );
        })
        .join("");
    },

    renderPromotions(context) {
      context.elements.promotionGrid.innerHTML = context.state.promotions
        .map(function (promotion) {
          return (
            '<article class="promotion-card"><span class="tagline-pill">' +
            context.Helpers.escapeHtml(promotion.badge) +
            "</span><h3>" +
            context.Helpers.escapeHtml(promotion.title) +
            "</h3><p>" +
            context.Helpers.escapeHtml(promotion.description) +
            '</p><div class="service-meta"><span>До ' +
            context.Helpers.escapeHtml(context.Helpers.formatShortDate(promotion.validUntil)) +
            '</span></div><div class="card-actions"><button class="button button-secondary" type="button" data-open-booking>Использовать акцию</button></div></article>'
          );
        })
        .join("");
    },

    renderContacts(context) {
      const contacts = context.state.site.contacts;

      context.elements.contactAddress.textContent = contacts.address;
      context.elements.contactPhone.textContent = contacts.phone;
      context.elements.contactPhone.href = "tel:" + contacts.phone.replace(/[^\d+]/g, "");
      context.elements.contactEmail.textContent = contacts.email;
      context.elements.contactEmail.href = "mailto:" + contacts.email;
      context.elements.contactHours.textContent = contacts.hours;
    },
  };
})();
