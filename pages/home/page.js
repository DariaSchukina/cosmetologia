(async function () {
  const Seed = window.BeautyLabSeed;
  const Store = window.BeautyLabStore;
  const Shell = window.BeautyLabHomeShell;
  const Helpers = window.BeautyLabHomeHelpers;
  const Features = window.BeautyLabFeatures || {};

  if (Shell) {
    Shell.mountHomePage(document.getElementById("siteShell"));
  }

  const page = document.getElementById("serviceGrid");

  if (
    !Seed ||
    !Store ||
    !page ||
    !Helpers ||
    !Features.booking ||
    !Features.filters ||
    !Features.homeContent ||
    !Features.detailModal ||
    !Features.modal ||
    !Features.toast
  ) {
    return;
  }

  await Store.init();

  let state = Store.getState();
  let serviceFilter = "all";
  let portfolioFilter = "all";
  let booking = Helpers.createBookingState();

  const elements = {
    heroEyebrow: document.getElementById("heroEyebrow"),
    heroTitle: document.getElementById("heroTitle"),
    heroText: document.getElementById("heroText"),
    heroMetrics: document.getElementById("heroMetrics"),
    bannerTitle: document.getElementById("bannerTitle"),
    bannerText: document.getElementById("bannerText"),
    bannerLinkLabel: document.getElementById("bannerLinkLabel"),
    advantageGrid: document.getElementById("advantageGrid"),
    quickServiceSelect: document.getElementById("quickServiceSelect"),
    serviceFilters: document.getElementById("serviceFilters"),
    serviceGrid: document.getElementById("serviceGrid"),
    specialistGrid: document.getElementById("specialistGrid"),
    portfolioFilters: document.getElementById("portfolioFilters"),
    portfolioGrid: document.getElementById("portfolioGrid"),
    reviewGrid: document.getElementById("reviewGrid"),
    promotionGrid: document.getElementById("promotionGrid"),
    contactAddress: document.getElementById("contactAddress"),
    contactPhone: document.getElementById("contactPhone"),
    contactEmail: document.getElementById("contactEmail"),
    contactHours: document.getElementById("contactHours"),
    detailModal: document.getElementById("detailModal"),
    detailContent: document.getElementById("detailContent"),
    bookingModal: document.getElementById("bookingModal"),
    bookingProgress: document.getElementById("bookingProgress"),
    bookingStage: document.getElementById("bookingStage"),
    bookingBack: document.getElementById("bookingBack"),
    bookingNext: document.getElementById("bookingNext"),
    toastArea: document.getElementById("toastArea"),
    quickBookingForm: document.getElementById("quickBookingForm"),
    reviewForm: document.getElementById("reviewForm"),
    navToggle: document.querySelector(".nav-toggle"),
    siteNav: document.getElementById("siteNav"),
  };

  const bookingLabels = ["Услуга", "Специалист", "Дата и время", "Контакты", "Подтверждение"];

  function refreshState() {
    state = Store.getState();
  }

  function setBooking(nextBooking) {
    booking = nextBooking;
  }

  function setServiceFilter(value) {
    serviceFilter = value;
  }

  function setPortfolioFilter(value) {
    portfolioFilter = value;
  }

  function getCategory(id) {
    return state.categories.find(function (item) {
      return item.id === id;
    });
  }

  function getService(id) {
    return state.services.find(function (item) {
      return item.id === id;
    });
  }

  function getSpecialist(id) {
    return state.specialists.find(function (item) {
      return item.id === id;
    });
  }

  function getSchedule(specialistId) {
    return state.schedules.find(function (item) {
      return item.specialistId === specialistId;
    });
  }

  function getServiceSpecialists(serviceId) {
    const service = getService(serviceId);

    if (!service) {
      return [];
    }

    return state.specialists.filter(function (specialist) {
      return service.specialistIds.includes(specialist.id);
    });
  }

  function getApprovedReviews() {
    return state.reviews.filter(function (review) {
      return review.status === "approved";
    });
  }

  function getAvailableSlots(specialistId, isoDate) {
    const schedule = getSchedule(specialistId);

    if (!schedule || !isoDate) {
      return [];
    }

    const date = new Date(isoDate + "T12:00:00");
    const weekDay = date.getDay();

    if (!schedule.workingDays.includes(weekDay) || schedule.blockedDates.includes(isoDate)) {
      return [];
    }

    const busySlots = state.appointments
      .filter(function (appointment) {
        return (
          appointment.specialistId === specialistId &&
          appointment.date === isoDate &&
          appointment.status !== "cancelled"
        );
      })
      .map(function (appointment) {
        return appointment.time;
      });

    return schedule.slots.filter(function (slot) {
      return !busySlots.includes(slot);
    });
  }

  function getUpcomingDates(specialistId) {
    const dates = [];

    for (let index = 0; index < 12; index += 1) {
      const iso = Seed.daysFromNow(index);
      dates.push({
        iso: iso,
        enabled: getAvailableSlots(specialistId, iso).length > 0,
      });
    }

    return dates;
  }

  function showToast(message) {
    Features.toast.show(elements.toastArea, message);
  }

  function openModal(modal) {
    Features.modal.open(modal);
  }

  function closeModal(modal) {
    Features.modal.close(modal);
  }

  function createFeatureContext() {
    return {
      Seed: Seed,
      Store: Store,
      Helpers: Helpers,
      elements: elements,
      bookingLabels: bookingLabels,
      get state() {
        return state;
      },
      get booking() {
        return booking;
      },
      get serviceFilter() {
        return serviceFilter;
      },
      get portfolioFilter() {
        return portfolioFilter;
      },
      createBookingState: Helpers.createBookingState,
      setBooking: setBooking,
      setServiceFilter: setServiceFilter,
      setPortfolioFilter: setPortfolioFilter,
      refreshState: refreshState,
      showToast: showToast,
      openModal: openModal,
      closeModal: closeModal,
      getCategory: getCategory,
      getService: getService,
      getSpecialist: getSpecialist,
      getSchedule: getSchedule,
      getServiceSpecialists: getServiceSpecialists,
      getApprovedReviews: getApprovedReviews,
      getAvailableSlots: getAvailableSlots,
      getUpcomingDates: getUpcomingDates,
      renderServices: renderServices,
      renderPortfolio: renderPortfolio,
    };
  }

  function renderHero() {
    Features.homeContent.renderHero(createFeatureContext());
  }

  function renderAdvantages() {
    Features.homeContent.renderAdvantages(createFeatureContext());
  }

  function renderServices() {
    Features.homeContent.renderServices(createFeatureContext());
  }

  function renderSpecialists() {
    Features.homeContent.renderSpecialists(createFeatureContext());
  }

  function renderPortfolio() {
    Features.homeContent.renderPortfolio(createFeatureContext());
  }

  function renderReviews() {
    Features.homeContent.renderReviews(createFeatureContext());
  }

  function renderPromotions() {
    Features.homeContent.renderPromotions(createFeatureContext());
  }

  function renderContacts() {
    Features.homeContent.renderContacts(createFeatureContext());
  }

  function openDetail(type, id) {
    Features.detailModal.open(createFeatureContext(), type, id);
  }

  function renderBookingStage() {
    Features.booking.renderStage(createFeatureContext());
  }

  function openBooking(prefill) {
    Features.booking.open(createFeatureContext(), prefill);
  }

  function closeBooking() {
    Features.booking.close(createFeatureContext());
  }

  function handleBookingNext() {
    Features.booking.next(createFeatureContext());
  }

  function handleBookingBack() {
    Features.booking.back(createFeatureContext());
  }

  function renderAll() {
    refreshState();
    renderHero();
    renderAdvantages();
    renderServices();
    renderSpecialists();
    renderPortfolio();
    renderReviews();
    renderPromotions();
    renderContacts();
    renderBookingStage();
  }

  function bindGlobalEvents() {
    document.addEventListener("click", function (event) {
      const target = event.target;
      const serviceDetailButton = target.closest("[data-service-detail]");
      const specialistDetailButton = target.closest("[data-specialist-detail]");
      const bookServiceButton = target.closest("[data-book-service]");
      const bookSpecialistButton = target.closest("[data-book-specialist]");
      const openBookingButton = target.closest("[data-open-booking]");
      const closeDetailButton = target.closest("[data-close-modal]");
      const closeBookingButton = target.closest("[data-close-booking]");
      const serviceFilterButton = target.closest("[data-service-filter]");
      const portfolioFilterButton = target.closest("[data-portfolio-filter]");
      const selectServiceButton = target.closest("[data-select-service]");
      const selectSpecialistButton = target.closest("[data-select-specialist]");
      const selectDateButton = target.closest("[data-select-date]");
      const selectTimeButton = target.closest("[data-select-time]");

      if (serviceDetailButton) {
        openDetail("service", serviceDetailButton.getAttribute("data-service-detail"));
      }

      if (specialistDetailButton) {
        openDetail("specialist", specialistDetailButton.getAttribute("data-specialist-detail"));
      }

      if (bookServiceButton) {
        openBooking({
          serviceId: bookServiceButton.getAttribute("data-book-service"),
        });
      }

      if (bookSpecialistButton) {
        openBooking({
          specialistId: bookSpecialistButton.getAttribute("data-book-specialist"),
        });
      }

      if (openBookingButton) {
        openBooking();
      }

      if (closeDetailButton) {
        closeModal(elements.detailModal);
      }

      if (closeBookingButton) {
        closeBooking();
      }

      if (serviceFilterButton) {
        Features.filters.setServiceFilter(
          createFeatureContext(),
          serviceFilterButton.getAttribute("data-service-filter")
        );
      }

      if (portfolioFilterButton) {
        Features.filters.setPortfolioFilter(
          createFeatureContext(),
          portfolioFilterButton.getAttribute("data-portfolio-filter")
        );
      }

      if (selectServiceButton) {
        booking.serviceId = selectServiceButton.getAttribute("data-select-service");

        if (
          !getServiceSpecialists(booking.serviceId).some(function (item) {
            return item.id === booking.specialistId;
          })
        ) {
          booking.specialistId = "";
        }

        booking.date = "";
        booking.time = "";
        renderBookingStage();
      }

      if (selectSpecialistButton) {
        booking.specialistId = selectSpecialistButton.getAttribute("data-select-specialist");
        booking.date = "";
        booking.time = "";
        renderBookingStage();
      }

      if (selectDateButton && !selectDateButton.disabled) {
        booking.date = selectDateButton.getAttribute("data-select-date");
        booking.time = "";
        renderBookingStage();
      }

      if (selectTimeButton) {
        booking.time = selectTimeButton.getAttribute("data-select-time");
        renderBookingStage();
      }
    });

    elements.bookingBack.addEventListener("click", handleBookingBack);
    elements.bookingNext.addEventListener("click", handleBookingNext);

    elements.quickBookingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const form = new FormData(event.currentTarget);

      openBooking({
        serviceId: String(form.get("serviceId") || ""),
        fullName: String(form.get("name") || ""),
        phone: String(form.get("phone") || ""),
        consent: form.get("consent") === "on",
      });
    });

    elements.reviewForm.addEventListener("submit", function (event) {
      event.preventDefault();
      const form = new FormData(event.currentTarget);

      Store.upsert("reviews", {
        id: Seed.createId("review"),
        name: String(form.get("name") || "").trim(),
        rating: Number(form.get("rating") || 5),
        text: String(form.get("text") || "").trim(),
        photoHint: String(form.get("photoHint") || "").trim(),
        date: Seed.toIsoDate(new Date()),
        status: "pending",
      });

      event.currentTarget.reset();
      refreshState();
      renderReviews();
      showToast("Спасибо. Отзыв отправлен на модерацию.");
    });

    elements.bookingStage.addEventListener("input", function (event) {
      const target = event.target;

      if (!target.name) {
        return;
      }

      if (target.name === "consent") {
        booking.client.consent = target.checked;
        return;
      }

      booking.client[target.name] = target.value;
    });

    if (elements.navToggle && elements.siteNav) {
      elements.navToggle.addEventListener("click", function () {
        const expanded = elements.navToggle.getAttribute("aria-expanded") === "true";
        elements.navToggle.setAttribute("aria-expanded", String(!expanded));
        elements.siteNav.classList.toggle("is-open");
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeModal(elements.detailModal);
        closeBooking();
      }
    });
  }

  renderAll();
  bindGlobalEvents();
})();
