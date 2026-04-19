(function () {
  const features = window.BeautyLabFeatures || (window.BeautyLabFeatures = {});

  features.toast = {
    show(target, message) {
      if (!target || !message) {
        return;
      }

      const toast = document.createElement("div");
      toast.className = "toast";
      toast.textContent = message;
      target.appendChild(toast);

      window.setTimeout(function () {
        toast.remove();
      }, 3400);
    },
  };
})();
