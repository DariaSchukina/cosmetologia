(function () {
  const features = window.BeautyLabFeatures || (window.BeautyLabFeatures = {});

  features.filters = {
    setServiceFilter(context, value) {
      context.setServiceFilter(value);
      context.renderServices();
    },

    setPortfolioFilter(context, value) {
      context.setPortfolioFilter(value);
      context.renderPortfolio();
    },
  };
})();
