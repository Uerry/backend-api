import 'package:cloud_firestore/cloud_firestore.dart';

class FirebaseService {
  static final FirebaseFirestore _db = FirebaseFirestore.instance;

  /// Khởi tạo dữ liệu mẫu cho ứng dụng
  static Future<void> initializeSampleData() async {
    try {
      // Kiểm tra xem dữ liệu đã tồn tại chưa
      final productsSnapshot = await _db.collection('products').limit(1).get();

      if (productsSnapshot.docs.isNotEmpty) {
        print('Dữ liệu mẫu đã tồn tại, bỏ qua khởi tạo.');
        return;
      }

      // Thêm sản phẩm mẫu
      await _addSampleProducts();

      // Thêm người dùng mẫu
      await _addSampleUsers();

      // Thêm đơn hàng mẫu
      await _addSampleOrders();

      print('✓ Dữ liệu mẫu đã được khởi tạo thành công!');
    } catch (e) {
      print('Lỗi khởi tạo dữ liệu: $e');
    }
  }

  /// Thêm sản phẩm mẫu
  static Future<void> _addSampleProducts() async {
    final products = [
      {
        'name': 'Coca Cola',
        'price': 10000,
        'quantity': 20,
        'category': 'Nước uống',
        'image': 'https://via.placeholder.com/200?text=Coca+Cola',
        'description': 'Nước ngọt Coca Cola 330ml',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Sprite',
        'price': 10000,
        'quantity': 15,
        'category': 'Nước uống',
        'image': 'https://via.placeholder.com/200?text=Sprite',
        'description': 'Nước ngọt Sprite 330ml',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Mì Hảo Hảo',
        'price': 5000,
        'quantity': 50,
        'category': 'Đồ ăn nhanh',
        'image': 'https://via.placeholder.com/200?text=Mi+Hao+Hao',
        'description': 'Mì tôm Hảo Hảo gói',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Bánh mì thịt',
        'price': 15000,
        'quantity': 10,
        'category': 'Thức ăn sáng',
        'image': 'https://via.placeholder.com/200?text=Banh+Mi',
        'description': 'Bánh mì nóng với thịt',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Cafe Đen Đá',
        'price': 12000,
        'quantity': 25,
        'category': 'Nước uống',
        'image': 'https://via.placeholder.com/200?text=Cafe+Den+Da',
        'description': 'Cà phê đen đá đậm đà',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Bánh quy',
        'price': 8000,
        'quantity': 40,
        'category': 'Bánh kẹo',
        'image': 'https://via.placeholder.com/200?text=Banh+Quy',
        'description': 'Bánh quy thơm ngon',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Sữa đặc Ông Thọ',
        'price': 20000,
        'quantity': 18,
        'category': 'Nước uống',
        'image': 'https://via.placeholder.com/200?text=Sua+Dac',
        'description': 'Sữa đặc Ông Thọ 397g',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'name': 'Nước lọc Aquafina',
        'price': 5000,
        'quantity': 60,
        'category': 'Nước uống',
        'image': 'https://via.placeholder.com/200?text=Aquafina',
        'description': 'Nước lọc Aquafina 500ml',
        'createdAt': FieldValue.serverTimestamp(),
      },
    ];

    for (var product in products) {
      await _db.collection('products').add(product);
    }
    print('✓ Đã thêm ${products.length} sản phẩm mẫu');
  }

  /// Thêm người dùng mẫu
  static Future<void> _addSampleUsers() async {
    final users = [
      {
        'email': 'admin@store.com',
        'name': 'Admin Store',
        'phone': '0123456789',
        'role': 'admin',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'email': 'cashier@store.com',
        'name': 'Nhân viên bán hàng',
        'phone': '0123456780',
        'role': 'cashier',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'email': 'customer1@example.com',
        'name': 'Khách hàng 1',
        'phone': '0987654321',
        'role': 'customer',
        'createdAt': FieldValue.serverTimestamp(),
      },
    ];

    for (var user in users) {
      try {
        await _db.collection('users').add(user);
      } catch (e) {
        print('Lỗi thêm người dùng: $e');
      }
    }
    print('✓ Đã thêm ${users.length} người dùng mẫu');
  }

  /// Thêm đơn hàng mẫu
  static Future<void> _addSampleOrders() async {
    final productsSnapshot = await _db.collection('products').limit(3).get();

    if (productsSnapshot.docs.isEmpty) return;

    final orders = [
      {
        'orderNumber': 'ORD-001',
        'items': [
          {
            'productId': productsSnapshot.docs[0].id,
            'quantity': 2,
            'price': 10000,
          },
        ],
        'total': 20000,
        'status': 'completed',
        'paymentMethod': 'cash',
        'createdAt': FieldValue.serverTimestamp(),
      },
      {
        'orderNumber': 'ORD-002',
        'items': [
          {
            'productId': productsSnapshot.docs[1].id,
            'quantity': 1,
            'price': 5000,
          },
          {
            'productId': productsSnapshot.docs[2].id,
            'quantity': 1,
            'price': 15000,
          },
        ],
        'total': 20000,
        'status': 'completed',
        'paymentMethod': 'card',
        'createdAt': FieldValue.serverTimestamp(),
      },
    ];

    for (var order in orders) {
      await _db.collection('orders').add(order);
    }
    print('✓ Đã thêm ${orders.length} đơn hàng mẫu');
  }

  /// Lấy tất cả sản phẩm
  static Future<List<Map<String, dynamic>>> getProducts() async {
    try {
      final snapshot = await _db.collection('products').get();
      return snapshot.docs.map((doc) => {'id': doc.id, ...doc.data()}).toList();
    } catch (e) {
      print('Lỗi lấy sản phẩm: $e');
      return [];
    }
  }

  /// Thêm sản phẩm mới
  static Future<bool> addProduct(Map<String, dynamic> product) async {
    try {
      product['createdAt'] = FieldValue.serverTimestamp();
      await _db.collection('products').add(product);
      return true;
    } catch (e) {
      print('Lỗi thêm sản phẩm: $e');
      return false;
    }
  }

  /// Cập nhật sản phẩm
  static Future<bool> updateProduct(
    String productId,
    Map<String, dynamic> data,
  ) async {
    try {
      await _db.collection('products').doc(productId).update(data);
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

  /// Tạo đơn hàng
  static Future<bool> createOrder(Map<String, dynamic> order) async {
    try {
      order['createdAt'] = FieldValue.serverTimestamp();
      await _db.collection('orders').add(order);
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
          .get();
      return snapshot.docs.map((doc) => {'id': doc.id, ...doc.data()}).toList();
    } catch (e) {
      print('Lỗi lấy lịch sử: $e');
      return [];
    }
  }
}
