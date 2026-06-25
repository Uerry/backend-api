class Analytics {
  final int totalOrders;
  final int totalRevenue;
  final int averageOrder;
  final int topProductCount;
  final DateTime date;

  Analytics({
    required this.totalOrders,
    required this.totalRevenue,
    required this.averageOrder,
    required this.topProductCount,
    required this.date,
  });

  factory Analytics.fromJson(Map<String, dynamic> json) {
    return Analytics(
      totalOrders: json['totalOrders'] ?? 0,
      totalRevenue: json['totalRevenue'] ?? 0,
      averageOrder: json['averageOrder'] ?? 0,
      topProductCount: json['topProductCount'] ?? 0,
      date: json['date'] is DateTime
          ? json['date']
          : DateTime.parse(json['date'] ?? DateTime.now().toString()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'totalOrders': totalOrders,
      'totalRevenue': totalRevenue,
      'averageOrder': averageOrder,
      'topProductCount': topProductCount,
      'date': date,
    };
  }
}

class DailySale {
  final DateTime date;
  final int revenue;
  final int orders;

  DailySale({required this.date, required this.revenue, required this.orders});
}
