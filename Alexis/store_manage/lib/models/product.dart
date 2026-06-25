class Product {
  final String id;
  final String name;
  final int price;
  final int costPrice; // Giá vốn để tính lợi nhuận
  final int quantity;
  final String category;
  final int lowStockThreshold; // Ngưỡng cảnh báo sắp hết hàng

  Product({
    required this.id,
    required this.name,
    required this.price,
    this.costPrice = 0,
    required this.quantity,
    required this.category,
    this.lowStockThreshold = 10,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      price: (json['price'] ?? 0).toInt(),
      costPrice: (json['cost_price'] ?? 0).toInt(),
      quantity: (json['quantity'] ?? 0).toInt(),
      category: json['category'] ?? '',
      lowStockThreshold: (json['low_stock_threshold'] ?? 10).toInt(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'name': name,
      'price': price,
      'cost_price': costPrice,
      'quantity': quantity,
      'category': category,
      'low_stock_threshold': lowStockThreshold,
    };
  }

  bool get isLowStock => quantity <= lowStockThreshold;
  bool get isOutOfStock => quantity == 0;

  int get profitPerUnit => price - costPrice;
}
