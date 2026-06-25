import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/product.dart';
import 'dart:io' show Platform;
import 'package:flutter/foundation.dart' show kIsWeb;

class ApiService {
  static String get _baseUrl {
    if (kIsWeb) {
      return 'http://localhost:5000/api';
    }
    if (Platform.isAndroid) {
      // Thay đổi thành IP LAN của máy tính để test trên máy tính thật (BVL AN16)
      return 'http://172.172.7.40:5000/api';
    }
    return 'http://localhost:5000/api';
  }

  // ==== SẢN PHẨM ====

  static Future<List<Product>> getProducts() async {
    try {
      final response = await http.get(Uri.parse('$_baseUrl/products'));
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.map((json) => Product.fromJson(json)).toList();
      } else {
        throw Exception('Lỗi load danh sách: ${response.statusCode}');
      }
    } catch (e) {
      // Trong trường hợp lỗi kết nối (Backend chưa chạy), trả về dữ liệu mẫu (Mock data)
      print("Lỗi API mạng: $e. Trả về mock data cho UI test.");
      return [
        Product(
          id: '1',
          name: 'Coca Cola',
          price: 10000,
          quantity: 20,
          category: 'Nước uống',
        ),
        Product(
          id: '2',
          name: 'Mì Hảo Hảo',
          price: 5000,
          quantity: 50,
          category: 'Đồ ăn nhanh',
        ),
        Product(
          id: '3',
          name: 'Bánh mì thịt',
          price: 15000,
          quantity: 10,
          category: 'Thức ăn sáng',
        ),
      ];
    }
  }

  static Future<bool> createProduct(Product product) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/products'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode(product.toJson()),
      );
      return response.statusCode == 201;
    } catch (e) {
      print(e);
      return false;
    }
  }

  // ==== AI CHATBOT ====
  static Future<String> askChatbot(String message) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/chatbot'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({'message': message}),
      );
      if (response.statusCode == 200) {
        final data = json.decode(response.body);
        return data['reply'];
      }
      return "Xin lỗi, chatbot đang gặp sự cố kết nối Server.";
    } catch (e) {
      return "Lỗi mạng: Không thể kết nối tới tủy sống AI của hệ thống. Vui lòng bật NodeJS server.";
    }
  }

  // ==== ĐƠN HÀNG ====
  static Future<List<dynamic>> getOrders() async {
    try {
      final response = await http.get(Uri.parse('$_baseUrl/orders'));
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data;
      } else {
        throw Exception('Lỗi load đơn hàng: ${response.statusCode}');
      }
    } catch (e) {
      print("Lỗi khi tải đơn hàng: $e");
      return [];
    }
  }

  static Future<bool> createOrder(Map<String, dynamic> order) async {
    try {
      final response = await http.post(
        Uri.parse('$_baseUrl/orders'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode(order),
      );
      return response.statusCode == 201;
    } catch (e) {
      print("Lỗi tạo đơn hàng: $e");
      return false;
    }
  }

  // ==== BÁO CÁO ====
  static Future<Map<String, dynamic>> getDailyReport(String date) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/reports/daily?date=$date'),
      );
      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Lỗi tải báo cáo: ${response.statusCode}');
      }
    } catch (e) {
      print("Lỗi khi tải báo cáo: $e");
      return {};
    }
  }

  static Future<Map<String, dynamic>> getReportSummary() async {
    try {
      final response = await http.get(Uri.parse('$_baseUrl/reports/summary'));
      if (response.statusCode == 200) {
        return json.decode(response.body);
      } else {
        throw Exception('Lỗi tải tóm tắt: ${response.statusCode}');
      }
    } catch (e) {
      print("Lỗi khi tải tóm tắt: $e");
      return {};
    }
  }
}
