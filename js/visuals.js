window.GLOMERA_VISUALS = {
  getFallbackImage(product) {
    if (product.isBox || product.collection === 'boxes') return 'assets/images/cat-box.jpg';
    if (product.collection === 'diamond') return 'assets/images/cat-diamond.jpg';
    if (product.collection === 'tobacco') return 'assets/images/cat-tobacco.jpg';
    if (product.collection === 'musk' || product.gender === 'women') return 'assets/images/cat-musk.jpg';
    return 'assets/images/cat-assaf-men.jpg';
  },
  getProductImage(product) {
    return product.image || this.getFallbackImage(product);
  }
};
