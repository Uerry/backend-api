import 'dart:convert';
import 'dart:io' show Platform;
import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:http/http.dart' as http;
import 'package:cloud_firestore/cloud_firestore.dart';

class ChatbotService {
  static final FirebaseFirestore _db = FirebaseFirestore.instance;

  static String get _baseUrl {
    if (kIsWeb) {
      return 'http://localhost:5000/api/chatbot';
    }
    if (Platform.isAndroid) {
      // Thay đổi thành IP LAN của máy tính để test trên máy tính thật (BVL AN16)
      return 'http://172.172.7.40:5000/api/chatbot';
    }
    return 'http://localhost:5000/api/chatbot';
  }

  /// Gửi câu hỏi tới AI Engine tự sinh trên backend
  static Future<String> sendMessage({
    required String message,
    required String userMode, // 'staff' | 'customer'
  }) async {
    try {
      final response = await http.post(
        Uri.parse(_baseUrl),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({'message': message, 'userMode': userMode}),
      ).timeout(const Duration(seconds: 10));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return data['reply'] ?? 'Không có phản hồi.';
      } else {
        return _fallbackResponse(message, userMode);
      }
    } catch (e) {
      // Khi mất kết nối backend → dùng fallback nội bộ
      return _fallbackResponse(message, userMode);
    }
  }

  /// Fallback offline khi backend không kết nối được
  static String _fallbackResponse(String message, String userMode) {
    final q = message.toLowerCase();

    if (q.contains('xin chao') || q.contains('hello') || q.contains('chào')) {
      return userMode == 'staff'
          ? '👋 Xin chào nhân viên! Đang ở chế độ offline. Vui lòng kết nối backend để có đầy đủ tính năng.'
          : '👋 Xin chào quý khách! Đang ở chế độ offline.';
    }
    if (q.contains('doanh thu') || q.contains('bán được')) {
      return '📊 Không thể lấy dữ liệu doanh thu. Vui lòng kiểm tra kết nối backend (port 5000).';
    }
    if (q.contains('sắp hết') || q.contains('tồn kho')) {
      return '📦 Không thể lấy dữ liệu tồn kho. Vui lòng kiểm tra kết nối backend.';
    }
    return '⚠️ Không thể kết nối tới AI Server. Kiểm tra backend tại http://localhost:5000.\n\nKhi kết nối được, tôi hỗ trợ 30+ loại câu hỏi về vận hành cửa hàng!';
  }

  /// Tương thích ngược với code cũ (staff)
  static Future<String> handleStaffQuery(String query) async {
    return sendMessage(message: query, userMode: 'staff');
  }

  /// Tương thích ngược với code cũ (customer)
  static Future<String> handleCustomerQuery(String query) async {
    return sendMessage(message: query, userMode: 'customer');
  }

  /// Lấy gợi ý câu hỏi từ backend
  static Future<List<String>> getSuggestions(String userMode) async {
    try {
      final response = await http.get(
        Uri.parse('$_baseUrl/suggestions?userMode=$userMode'),
      ).timeout(const Duration(seconds: 5));

      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        return List<String>.from(data['suggestions'] ?? []);
      }
    } catch (_) {}

    // Fallback suggestions
    if (userMode == 'staff') {
      return ['📊 Doanh thu hôm nay', '⚠️ Hàng sắp hết', '📦 Tồn kho', '🔝 Top bán chạy'];
    }
    return ['📋 Danh sách sản phẩm', '💰 Gợi ý sản phẩm', '🥤 Đồ uống có gì', '🍜 Đồ ăn nhanh'];
  }

  /// Lưu lịch sử chat
  static Future<void> saveMessage({
    required String message,
    required String response,
    required String userType,
  }) async {
    try {
      await _db.collection('chat_history').add({
        'message': message,
        'response': response,
        'userType': userType,
        'createdAt': FieldValue.serverTimestamp(),
      });
    } catch (e) {
      // ignore lỗi lưu chat
    }
  }

  /// Lấy lịch sử chat
  static Future<List<Map<String, dynamic>>> getChatHistory(String userType) async {
    try {
      final snapshot = await _db
          .collection('chat_history')
          .where('userType', isEqualTo: userType)
          .orderBy('createdAt', descending: true)
          .limit(50)
          .get();
      return snapshot.docs.map((doc) => doc.data()).toList();
    } catch (e) {
      return [];
    }
  }
}
