(function () {
  const features = window.BeautyLabFeatures || (window.BeautyLabFeatures = {});

  features.booking = {
    renderBookingProgress(context) {
      context.elements.bookingProgress.innerHTML = context.bookingLabels
        .map(function (label, index) {
          const step = index + 1;
          const className =
            step === context.booking.step
              ? "progress-step is-active"
              : step < context.booking.step
                ? "progress-step is-complete"
                : "progress-step";

          return (
            '<div class="' +
            className +
            '"><strong>0' +
            step +
            "</strong><div>" +
            context.Helpers.escapeHtml(label) +
            "</div></div>"
          );
        })
        .join("");
    },

    renderStage(context) {
      this.renderBookingProgress(context);
      context.elements.bookingBack.style.visibility = context.booking.step === 1 ? "hidden" : "visible";
      context.elements.bookingNext.textContent =
        context.booking.step === 5 ? "Подтвердить запись" : "Далее";

      if (context.booking.step === 1) {
        context.elements.bookingStage.innerHTML =
          '<div class="booking-stage"><h2>Выберите услугу</h2><div class="booking-select-grid">' +
          context.state.services
            .map(function (service) {
              return (
                '<button class="select-card' +
                (context.booking.serviceId === service.id ? " is-selected" : "") +
                '" type="button" data-select-service="' +
                context.Helpers.escapeHtml(service.id) +
                '"><span class="pill">' +
                context.Helpers.escapeHtml(context.Seed.formatMoney(service.price)) +
                "</span><h3>" +
                context.Helpers.escapeHtml(service.name) +
                "</h3><p>" +
                context.Helpers.escapeHtml(service.teaser) +
                "</p></button>"
              );
            })
            .join("") +
          "</div></div>";
        return;
      }

      if (context.booking.step === 2) {
        const specialists = context.getServiceSpecialists(context.booking.serviceId);
        context.elements.bookingStage.innerHTML =
          '<div class="booking-stage"><h2>Выберите специалиста</h2>' +
          (specialists.length
            ? '<div class="booking-select-grid">' +
              specialists
                .map(function (specialist) {
                  return (
                    '<button class="select-card' +
                    (context.booking.specialistId === specialist.id ? " is-selected" : "") +
                    '" type="button" data-select-specialist="' +
                    context.Helpers.escapeHtml(specialist.id) +
                    '"><span class="pill">' +
                    context.Helpers.escapeHtml(String(specialist.experience) + " лет") +
                    "</span><h3>" +
                    context.Helpers.escapeHtml(specialist.name) +
                    "</h3><p>" +
                    context.Helpers.escapeHtml(specialist.tagline) +
                    "</p></button>"
                  );
                })
                .join("") +
              "</div>"
            : context.Helpers.createEmptyState("Для этой услуги пока нет доступного специалиста.")) +
          "</div>";
        return;
      }

      if (context.booking.step === 3) {
        const dates = context.booking.specialistId
          ? context.getUpcomingDates(context.booking.specialistId)
          : [];
        const slots =
          context.booking.specialistId && context.booking.date
            ? context.getAvailableSlots(context.booking.specialistId, context.booking.date)
            : [];

        context.elements.bookingStage.innerHTML =
          '<div class="booking-stage"><h2>Выберите дату и время</h2><div class="booking-box"><strong>Даты</strong><div class="date-grid">' +
          dates
            .map(function (entry) {
              return (
                '<button class="date-chip' +
                (context.booking.date === entry.iso ? " is-selected" : "") +
                '" type="button" data-select-date="' +
                context.Helpers.escapeHtml(entry.iso) +
                '"' +
                (entry.enabled ? "" : " disabled") +
                ">" +
                context.Helpers.escapeHtml(context.Helpers.formatDate(entry.iso)) +
                "</button>"
              );
            })
            .join("") +
          '</div></div><div class="booking-box"><strong>Свободные слоты</strong><div class="slot-grid">' +
          (slots.length
            ? slots
                .map(function (slot) {
                  return (
                    '<button class="slot-chip' +
                    (context.booking.time === slot ? " is-selected" : "") +
                    '" type="button" data-select-time="' +
                    context.Helpers.escapeHtml(slot) +
                    '">' +
                    context.Helpers.escapeHtml(slot) +
                    "</button>"
                  );
                })
                .join("")
            : context.Helpers.createEmptyState("Сначала выберите доступную дату.")) +
          "</div></div></div>";
        return;
      }

      if (context.booking.step === 4) {
        context.elements.bookingStage.innerHTML =
          '<div class="booking-stage"><h2>Контактные данные</h2><label><span>ФИО</span><input type="text" name="fullName" value="' +
          context.Helpers.escapeHtml(context.booking.client.fullName) +
          '" /></label><label><span>Телефон</span><input type="tel" name="phone" value="' +
          context.Helpers.escapeHtml(context.booking.client.phone) +
          '" /></label><label><span>E-mail</span><input type="email" name="email" value="' +
          context.Helpers.escapeHtml(context.booking.client.email) +
          '" /></label><label><span>Комментарий</span><textarea name="comment" rows="4">' +
          context.Helpers.escapeHtml(context.booking.client.comment) +
          '</textarea></label><label class="checkbox"><input type="checkbox" name="consent" ' +
          (context.booking.client.consent ? "checked" : "") +
          ' /><span>Согласен на обработку персональных данных</span></label></div>';
        return;
      }

      const service = context.getService(context.booking.serviceId);
      const specialist = context.getSpecialist(context.booking.specialistId);
      context.elements.bookingStage.innerHTML =
        '<div class="booking-stage"><h2>Проверьте данные</h2><div class="summary-grid"><div class="booking-box"><strong>Услуга</strong><p>' +
        context.Helpers.escapeHtml(service ? service.name : "") +
        '</p></div><div class="booking-box"><strong>Специалист</strong><p>' +
        context.Helpers.escapeHtml(specialist ? specialist.name : "") +
        '</p></div><div class="booking-box"><strong>Дата</strong><p>' +
        context.Helpers.escapeHtml(context.Helpers.formatDate(context.booking.date)) +
        '</p></div><div class="booking-box"><strong>Время</strong><p>' +
        context.Helpers.escapeHtml(context.booking.time) +
        '</p></div><div class="booking-box"><strong>Контакты</strong><p>' +
        context.Helpers.escapeHtml(context.booking.client.fullName) +
        "<br />" +
        context.Helpers.escapeHtml(context.booking.client.phone) +
        '</p></div><div class="booking-box"><strong>Комментарий</strong><p>' +
        context.Helpers.escapeHtml(context.booking.client.comment || "Без комментария") +
        "</p></div></div></div>";
    },

    open(context, prefill) {
      context.closeModal(context.elements.detailModal);
      context.setBooking(context.createBookingState());

      if (prefill) {
        context.booking.serviceId = prefill.serviceId || "";
        context.booking.specialistId = prefill.specialistId || "";
        context.booking.client.fullName = prefill.fullName || "";
        context.booking.client.phone = prefill.phone || "";
        context.booking.client.email = prefill.email || "";
        context.booking.client.comment = prefill.comment || "";
        context.booking.client.consent = !!prefill.consent;

        if (context.booking.serviceId && context.booking.specialistId) {
          context.booking.step = 3;
        } else if (context.booking.serviceId) {
          context.booking.step = 2;
        }
      }

      this.renderStage(context);
      context.openModal(context.elements.bookingModal);
    },

    close(context) {
      context.closeModal(context.elements.bookingModal);
      context.setBooking(context.createBookingState());
    },

    validate(context) {
      if (context.booking.step === 1 && !context.booking.serviceId) {
        context.showToast("Сначала выбери услугу.");
        return false;
      }

      if (context.booking.step === 2 && !context.booking.specialistId) {
        context.showToast("Выбери специалиста.");
        return false;
      }

      if (context.booking.step === 3 && (!context.booking.date || !context.booking.time)) {
        context.showToast("Нужно выбрать дату и время.");
        return false;
      }

      if (context.booking.step === 4) {
        if (!context.booking.client.fullName.trim() || !context.booking.client.phone.trim()) {
          context.showToast("Заполни ФИО и телефон.");
          return false;
        }

        if (!context.booking.client.consent) {
          context.showToast("Подтверди согласие на обработку данных.");
          return false;
        }
      }

      return true;
    },

    async submit(context) {
      context.elements.bookingNext.disabled = true;
      context.elements.bookingBack.disabled = true;

      try {
        const service = context.getService(context.booking.serviceId);
        const specialist = context.getSpecialist(context.booking.specialistId);
        const result = await context.Store.createAppointment({
          id: context.Seed.createId("appointment"),
          serviceId: context.booking.serviceId,
          serviceName: service ? service.name : "",
          specialistId: context.booking.specialistId,
          specialistName: specialist ? specialist.name : "",
          date: context.booking.date,
          time: context.booking.time,
          fullName: context.booking.client.fullName.trim(),
          phone: context.booking.client.phone.trim(),
          email: context.booking.client.email.trim(),
          comment: context.booking.client.comment.trim(),
          status: "new",
          createdAt: new Date().toISOString(),
        });

        if (result && result.conflict) {
          context.showToast(result.message || "Этот слот уже занят. Выберите другое время.");
          context.refreshState();
          context.booking.step = 3;
          context.booking.time = "";
          this.renderStage(context);
          return;
        }

        context.refreshState();

        let message = result && result.synced
          ? "Запись сохранена в JSON-базу."
          : "Запись сохранена локально. Для JSON-файла и e-mail открой сайт через serve.ps1.";

        if (result && result.notifications) {
          if (result.notifications.admin.sent && result.notifications.client.sent) {
            message = "Запись сохранена. Письмо ушло администратору и клиенту.";
          } else if (result.notifications.admin.sent) {
            message = "Запись сохранена. Уведомление администратору отправлено на e-mail.";
          } else if (result.notifications.enabled) {
            message = "Запись сохранена, но почтовое уведомление не удалось отправить.";
          } else if (result.synced) {
            message = "Запись сохранена в JSON-базу. Почтовые уведомления пока не настроены.";
          }
        }

        context.showToast(message);
        this.close(context);
      } finally {
        context.elements.bookingNext.disabled = false;
        context.elements.bookingBack.disabled = false;
      }
    },

    async next(context) {
      if (context.booking.step === 5) {
        await this.submit(context);
        return;
      }

      if (!this.validate(context)) {
        return;
      }

      context.booking.step += 1;
      this.renderStage(context);
    },

    back(context) {
      if (context.booking.step > 1) {
        context.booking.step -= 1;
        this.renderStage(context);
      }
    },
  };
})();
