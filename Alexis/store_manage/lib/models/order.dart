class Order {
  final String? id;
  final String orderNumber;
  final List<OrderItem> items;
  final int total;
  final String status; // completed, pending, cancelled
  final String paymentMethod; // cash, card
  final DateTime createdAt;
  final String? notes;

  Order({
    this.id,
    required this.orderNumber,
    required this.items,
    required this.total,
    required this.status,
    required this.paymentMethod,
    required this.createdAt,
    this.notes,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    return Order(
      id: json['id'],
      orderNumber: json['orderNumber'] ?? '',
      items: json['items'] != null
          ? (json['items'] as List).map((e) => OrderItem.fromJson(e)).toList()
          : [],
      total: json['total'] ?? 0,
      status: json['status'] ?? 'completed',
      paymentMethod: json['paymentMethod'] ?? 'cash',
      createdAt: json['createdAt'] is DateTime
          ? json['createdAt']
          : DateTime.parse(json['createdAt'] ?? DateTime.now().toString()),
      notes: json['notes'],
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'orderNumber': orderNumber,
      'items': items.map((e) => e.toJson()).toList(),
      'total': total,
      'status': status,
      'paymentMethod': paymentMethod,
      'createdAt': createdAt,
      'notes': notes,
    };
  }
}

class OrderItem {
  final String productId;
  final String productName;
  final int quantity;
  final int price;
  final int subtotal;

  OrderItem({
    required this.productId,
    required this.productName,
    required this.quantity,
    required this.price,
    required this.subtotal,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      productId: json['productId'] ?? '',
      productName: json['productName'] ?? '',
      quantity: json['quantity'] ?? 0,
      price: json['price'] ?? 0,
      subtotal: json['subtotal'] ?? 0,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'productId': productId,
      'productName': productName,
      'quantity': quantity,
      'price': price,
      'subtotal': subtotal,
    };
  }
}
