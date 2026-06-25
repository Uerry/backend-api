import 'package:cloud_firestore/cloud_firestore.dart';
import '../models/product.dart';

class FirebaseApiService {
  static final FirebaseFirestore _db = FirebaseFirestore.instance;

  // ─────────────────────── PRODUCTS ───────────────────────

  /// Lấy danh sách sản phẩm từ Firestore
  static Future<List<Product>> getProducts() async {
    try {
      final snapshot = await _db.collection('products').get();
      return snapshot.docs.map((doc) {
        final data = doc.data();
        data['id'] = doc.id;
        return Product.fromJson(data);
      }).toList();
    } catch (e) {
      print('Lỗi lấy sản phẩm từ Firestore: $e');
      return _getMockProducts();
    }
  }

  /// Lấy sản phẩm real-time stream
  static Stream<List<Product>> getProductsStream() {
    return _db.collection('products').snapshots().map((snapshot) {
      return snapshot.docs.map((doc) {
        final data = doc.data();
        data['id'] = doc.id;
        return Product.fromJson(data);
      }).toList();
    });
  }

  /// Lấy sản phẩm theo category
  static Future<List<Product>> getProductsByCategory(String category) async {
    try {
      final snapshot = await _db
          .collection('products')
          .where('category', isEqualTo: category)
          .get();
      return snapshot.docs.map((doc) {
        final data = doc.data();
        data['id'] = doc.id;
        return Product.fromJson(data);
      }).toList();
    } catch (e) {
      print('Lỗi lấy sản phẩm theo category: $e');
      return [];
    }
  }

  /// Tạo sản phẩm mới
  static Future<bool> createProduct(Product product) async {
    try {
      await _db.collection('products').add({
        ...product.toJson(),
        'createdAt': FieldValue.serverTimestamp(),
      });
      return true;
    } catch (e) {
      print('Lỗi tạo sản phẩm: $e');
      return false;
    }
  }

  /// Cập nhật sản phẩm
  static Future<bool> updateProduct(String productId, Product product) async {
    try {
      await _db.collection('products').doc(productId).update({
        ...product.toJson(),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      return true;
    } catch (e) {
      print('Lỗi cập nhật sản phẩm: $e');
      return false;
    }
  }

  /// Xóa sản phẩm
  static Future<bool> deleteProduct(String productId) async {
    try {
      await _db.collection('products').doc(productId).delete();
      return true;
    } catch (e) {
      print('Lỗi xóa sản phẩm: $e');
      return false;
    }
  }

  /// Nhập thêm hàng (tăng số lượng tồn kho)
  static Future<bool> restockProduct(String productId, int addQuantity) async {
    try {
      await _db.collection('products').doc(productId).update({
        'quantity': FieldValue.increment(addQuantity),
        'updatedAt': FieldValue.serverTimestamp(),
      });
      return true;
    } catch (e) {
      print('Lỗi nhập hàng: $e');
      return false;
    }
  }

  // ─────────────────────── ORDERS ───────────────────────

  /// Tạo đơn hàng và trừ tồn kho
  static Future<bool> createOrder(Map<String, dynamic> orderData) async {
    try {
      final batch = _db.batch();

      // 1. Tạo document order
      final orderRef = _db.collection('orders').doc();
      batch.set(orderRef, {
        ...orderData,
        'createdAt': FieldValue.serverTimestamp(),
        'status': 'completed',
      });

      // 2. Trừ số lượng tồn kho cho từng sản phẩm
      final items = orderData['items'] as List<dynamic>? ?? [];
      for (final item in items) {
        final productId = item['productId'] as String?;
        final quantity = (item['quantity'] as num?)?.toInt() ?? 0;
        if (productId != null && quantity > 0) {
          final productRef = _db.collection('products').doc(productId);
          batch.update(productRef, {
            'quantity': FieldValue.increment(-quantity),
          });
        }
      }

      await batch.commit();
      return true;
    } catch (e) {
      print('Lỗi tạo đơn hàng: $e');
      return false;
    }
  }

  /// Lấy lịch sử đơn hàng
  static Future<List<Map<String, dynamic>>> getOrderHistory() async {
    try {
      final snapshot = await _db
          .collection('orders')
          .orderBy('createdAt', descending: true)
          .limit(100)
          .get();
      return snapshot.docs.map((doc) => {'id': doc.id, ...doc.data()}).toList();
    } catch (e) {
      print('Lỗi lấy lịch sử đơn hàng: $e');
      return [];
    }
  }

  /// Lấy lịch sử đơn hàng (Real-time Stream)
  static Stream<List<Map<String, dynamic>>> getOrderHistoryStream() {
    return _db
        .collection('orders')
        .orderBy('createdAt', descending: true)
        .limit(100)
        .snapshots()
        .map((snapshot) => snapshot.docs.map((doc) => {'id': doc.id, ...doc.data()}).toList());
  }

  // ─────────────────────── STATS ───────────────────────

  /// Lấy thống kê hôm nay
  static Future<Map<String, dynamic>> getTodayStats() async {
    try {
      final now = DateTime.now();
      final startOfDay = DateTime(now.year, now.month, now.day);
      final endOfDay = DateTime(now.year, now.month, now.day, 23, 59, 59);

      final ordersSnapshot = await _db
          .collection('orders')
          .where(
            'createdAt',
            isGreaterThanOrEqualTo: Timestamp.fromDate(startOfDay),
          )
          .where('createdAt', isLessThanOrEqualTo: Timestamp.fromDate(endOfDay))
          .get();

      int totalRevenue = 0;
      int totalProfit = 0;
      int totalOrders = ordersSnapshot.docs.length;

      for (var doc in ordersSnapshot.docs) {
        totalRevenue += ((doc.data()['total'] ?? 0) as num).toInt();
        totalProfit += ((doc.data()['profit'] ?? 0) as num).toInt();
      }

      // Sản phẩm sắp hết
      final productsSnapshot = await _db.collection('products').get();
      int lowStockCount = 0;
      int totalProducts = productsSnapshot.docs.length;

      for (var doc in productsSnapshot.docs) {
        final qty = (doc.data()['quantity'] ?? 0) as int;
        final threshold = (doc.data()['low_stock_threshold'] ?? 10) as int;
        if (qty <= threshold) lowStockCount++;
      }

      return {
        'totalOrders': totalOrders,
        'totalRevenue': totalRevenue,
        'totalProfit': totalProfit,
        'avgOrder': totalOrders > 0 ? totalRevenue ~/ totalOrders : 0,
        'lowStockCount': lowStockCount,
        'totalProducts': totalProducts,
      };
    } catch (e) {
      print('Lỗi lấy thống kê: $e');
      return {
        'totalOrders': 0,
        'totalRevenue': 0,
        'totalProfit': 0,
        'avgOrder': 0,
        'lowStockCount': 0,
        'totalProducts': 0,
      };
    }
  }

  /// Lấy thống kê hôm nay (Real-time Stream)
  static Stream<Map<String, dynamic>> getTodayStatsStream() {
    final now = DateTime.now();
    final startOfDay = DateTime(now.year, now.month, now.day);
    final endOfDay = DateTime(now.year, now.month, now.day, 23, 59, 59);

    // Dùng asyncMap để query thêm products mỗi khi có order mới,
    // hoặc đơn giản là trả về Stream thống kê (chủ yếu là revenue thay đổi theo đơn hàng)
    return _db
        .collection('orders')
        .where('createdAt', isGreaterThanOrEqualTo: Timestamp.fromDate(startOfDay))
        .where('createdAt', isLessThanOrEqualTo: Timestamp.fromDate(endOfDay))
        .snapshots()
        .asyncMap((ordersSnapshot) async {
      int totalRevenue = 0;
      int totalProfit = 0;
      int totalOrders = ordersSnapshot.docs.length;

      for (var doc in ordersSnapshot.docs) {
        totalRevenue += ((doc.data()['total'] ?? 0) as num).toInt();
        totalProfit += ((doc.data()['profit'] ?? 0) as num).toInt();
      }

      // Lấy products để đếm số lượng sắp hết
      final productsSnapshot = await _db.collection('products').get();
      int lowStockCount = 0;
      int totalProducts = productsSnapshot.docs.length;

      for (var doc in productsSnapshot.docs) {
        final qty = (doc.data()['quantity'] ?? 0) as int;
        final threshold = (doc.data()['low_stock_threshold'] ?? 10) as int;
        if (qty <= threshold) lowStockCount++;
      }

      return {
        'totalOrders': totalOrders,
        'totalRevenue': totalRevenue,
        'totalProfit': totalProfit,
        'avgOrder': totalOrders > 0 ? totalRevenue ~/ totalOrders : 0,
        'lowStockCount': lowStockCount,
        'totalProducts': totalProducts,
      };
    });
  }

  /// Lấy thống kê 7 ngày gần nhất (cho biểu đồ)
  static Future<List<Map<String, dynamic>>> getWeeklyRevenue() async {
    try {
      final List<Map<String, dynamic>> result = [];
      final now = DateTime.now();

      for (int i = 6; i >= 0; i--) {
        final day = now.subtract(Duration(days: i));
        final startOfDay = DateTime(day.year, day.month, day.day);
        final endOfDay = DateTime(day.year, day.month, day.day, 23, 59, 59);

        final snapshot = await _db
            .collection('orders')
            .where(
              'createdAt',
              isGreaterThanOrEqualTo: Timestamp.fromDate(startOfDay),
            )
            .where(
              'createdAt',
              isLessThanOrEqualTo: Timestamp.fromDate(endOfDay),
            )
            .get();

        int revenue = 0;
        for (var doc in snapshot.docs) {
          revenue += ((doc.data()['total'] ?? 0) as num).toInt();
        }

        result.add({
          'date': '${day.day}/${day.month}',
          'revenue': revenue,
          'orders': snapshot.docs.length,
        });
      }
      return result;
    } catch (e) {
      print('Lỗi lấy doanh thu tuần: $e');
      return [];
    }
  }

  // ─────────────────────── MOCK DATA ───────────────────────

  static List<Product> _getMockProducts() {
    return [
      Product(
        id: 'mock1',
        name: 'Coca Cola',
        price: 10000,
        costPrice: 7000,
        quantity: 20,
        category: 'Nước uống',
      ),
      Product(
        id: 'mock2',
        name: 'Mì Hảo Hảo',
        price: 5000,
        costPrice: 3500,
        quantity: 50,
        category: 'Đồ ăn nhanh',
      ),
      Product(
        id: 'mock3',
        name: 'Bánh mì thịt',
        price: 15000,
        costPrice: 10000,
        quantity: 8,
        category: 'Thức ăn sáng',
      ),
    ];
  }
}
