(function () {
  const features = window.BeautyLabFeatures || (window.BeautyLabFeatures = {});

  features.modal = {
    open(modal) {
      if (!modal) {
        return;
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    },

    close(modal) {
      if (!modal) {
        return;
      }

      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");

      if (!document.querySelector(".modal.is-open")) {
        document.body.style.overflow = "";
      }
    },
  };
})();
