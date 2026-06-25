import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:connectivity_plus/connectivity_plus.dart';

class FirebaseConnectivityService {
  static final FirebaseAuth _auth = FirebaseAuth.instance;
  static final FirebaseFirestore _db = FirebaseFirestore.instance;
  static final Connectivity _connectivity = Connectivity();

  /// Kiểm tra kết nối mạng
  static Future<bool> checkNetworkConnectivity() async {
    try {
      final connectivityResult = await _connectivity.checkConnectivity();
      final hasConnection = connectivityResult != ConnectivityResult.none;

      if (hasConnection) {
        print('✅ Kết nối mạng: OK');
      } else {
        print('❌ Kết nối mạng: KHÔNG CÓ');
      }

      return hasConnection;
    } catch (e) {
      print('⚠️ Lỗi kiểm tra kết nối: $e');
      return false;
    }
  }

  /// Kiểm tra Firebase Authentication
  static Future<Map<String, dynamic>> checkFirebaseAuth() async {
    try {
      final currentUser = _auth.currentUser;

      if (currentUser != null) {
        print('✅ Firebase Auth: Có user đang đăng nhập (${currentUser.email})');
        return {
          'status': 'authenticated',
          'message': 'User: ${currentUser.email}',
          'uid': currentUser.uid,
        };
      } else {
        print('ℹ️ Firebase Auth: Chưa đăng nhập');
        return {
          'status': 'unauthenticated',
          'message': 'Không có user đăng nhập',
        };
      }
    } catch (e) {
      print('❌ Firebase Auth Error: $e');
      return {'status': 'error', 'message': 'Lỗi: $e'};
    }
  }

  /// Kiểm tra Firestore connectivity
  static Future<Map<String, dynamic>> checkFirestoreConnectivity() async {
    try {
      print('🔄 Kiểm tra kết nối Firestore...');

      // Thử đọc một document đơn giản
      final testDoc = await _db
          .collection('connectivity_test')
          .doc('test')
          .get(const GetOptions(source: Source.server))
          .timeout(
            const Duration(seconds: 5),
            onTimeout: () =>
                throw Exception('Timeout - Server Firestore không phản hồi'),
          );

      print('✅ Firestore Server: OK (Kết nối trực tiếp thành công)');
      return {
        'status': 'connected',
        'source': 'server',
        'message': 'Kết nối trực tiếp với Firestore thành công',
      };
    } on FirebaseException catch (e) {
      print('⚠️ Firestore Server Error: ${e.code} - ${e.message}');

      // Thử kết nối cache
      try {
        print('🔄 Thử kết nối với Firestore cache...');
        final cacheDoc = await _db
            .collection('connectivity_test')
            .doc('test')
            .get(const GetOptions(source: Source.cache))
            .timeout(const Duration(seconds: 2));

        print('⚠️ Firestore Cache: OK (Chỉ có dữ liệu cached)');
        return {
          'status': 'cached',
          'source': 'cache',
          'message': 'Chỉ có dữ liệu đã lưu cache, không kết nối được server',
          'server_error': '${e.code}: ${e.message}',
        };
      } catch (cacheError) {
        print('❌ Firestore Cache: KHÔNG CÓ DỮ LIỆU ($cacheError)');
        return {
          'status': 'disconnected',
          'source': 'none',
          'message':
              'Không kết nối được Firestore (server và cache đều không có)',
          'error': '${e.code}: ${e.message}',
        };
      }
    } catch (e) {
      print('❌ Firestore Connection Error: $e');
      return {'status': 'error', 'message': 'Lỗi kết nối: $e'};
    }
  }

  /// Kiểm tra Firebase Projects Collections
  static Future<Map<String, dynamic>> checkCollections() async {
    try {
      final collections = ['users', 'products', 'orders'];
      final results = <String, dynamic>{};

      for (final collection in collections) {
        try {
          final snapshot = await _db
              .collection(collection)
              .limit(1)
              .get(const GetOptions(source: Source.server))
              .timeout(const Duration(seconds: 3));

          results[collection] = {
            'status': 'ok',
            'document_count': 'Có dữ liệu',
          };
          print('✅ Collection "$collection": Có dữ liệu');
        } on FirebaseException catch (e) {
          results[collection] = {
            'status': 'error',
            'error_code': e.code,
            'message': e.message,
          };
          print('⚠️ Collection "$collection": ${e.code} - ${e.message}');
        }
      }

      return {'status': 'ok', 'collections': results};
    } catch (e) {
      print('❌ Lỗi kiểm tra collections: $e');
      return {'status': 'error', 'message': 'Lỗi: $e'};
    }
  }

  /// Kiểm tra Firebase Configuration
  static Map<String, dynamic> getFirebaseConfig() {
    return {
      'projectId': 'appez1',
      'authDomain': 'appez1.firebaseapp.com',
      'storageBucket': 'appez1.firebasestorage.app',
      'messagingSenderId': '430992576749',
      'appId': '1:430992576749:android:53f61c3e1b37d10c67fce4',
      'note': 'Sử dụng Firebase Project: appez1',
    };
  }

  /// Chạy toàn bộ Firebase Health Check
  static Future<Map<String, dynamic>> runFullHealthCheck() async {
    print('\n');
    print('╔════════════════════════════════════════════════════════╗');
    print('║        🔍 FIREBASE CONNECTION HEALTH CHECK             ║');
    print('╚════════════════════════════════════════════════════════╝');
    print('');

    final results = <String, dynamic>{};

    // 1. Network Check
    print('1️⃣  KIỂM TRA KẾT NỐI MẠNG');
    print('─────────────────────────────');
    final networkOk = await checkNetworkConnectivity();
    results['network'] = {'status': networkOk ? 'ok' : 'failed'};
    print('');

    // 2. Firebase Auth Check
    print('2️⃣  KIỂM TRA FIREBASE AUTHENTICATION');
    print('─────────────────────────────────');
    final authStatus = await checkFirebaseAuth();
    results['auth'] = authStatus;
    print('');

    // 3. Firestore Connectivity
    print('3️⃣  KIỂM TRA FIRESTORE');
    print('─────────────────────');
    final firestoreStatus = await checkFirestoreConnectivity();
    results['firestore'] = firestoreStatus;
    print('');

    // 4. Collections Check
    print('4️⃣  KIỂM TRA COLLECTIONS');
    print('────────────────────────');
    final collectionsStatus = await checkCollections();
    results['collections'] = collectionsStatus;
    print('');

    // 5. Firebase Config
    print('5️⃣  FIREBASE CONFIGURATION');
    print('──────────────────────────');
    final config = getFirebaseConfig();
    config.forEach((key, value) {
      if (key != 'note') {
        print('   $key: $value');
      }
    });
    print('   ℹ️  ${config['note']}');
    print('');

    // Summary
    print('╔════════════════════════════════════════════════════════╗');
    print('║                      📊 TÓM TẮT                         ║');
    print('╠════════════════════════════════════════════════════════╣');

    if (networkOk && firestoreStatus['status'] == 'connected') {
      print('║ 🟢 TOÀN BỘ KẾT NỐI: HOẠT ĐỘNG BÌNH THƯỜNG              ║');
    } else if (networkOk && firestoreStatus['status'] == 'cached') {
      print('║ 🟡 TOÀN BỘ KẾT NỐI: CÓ VẤN ĐỀ (CHỈ CÓ CACHE)           ║');
    } else {
      print('║ 🔴 TOÀN BỘ KẾT NỐI: CÓ VẤN ĐỀ NGHIÊM TRỌNG             ║');
    }

    print('╚════════════════════════════════════════════════════════╝');
    print('');

    return {
      'timestamp': DateTime.now().toString(),
      'results': results,
      'summary': {
        'network': networkOk ? 'ok' : 'failed',
        'firestore': firestoreStatus['status'],
      },
    };
  }

  /// Troubleshooting Guide
  static String getTroubleshootingGuide(Map<String, dynamic> healthCheck) {
    final results = healthCheck['results'] as Map<String, dynamic>;
    final summary = healthCheck['summary'] as Map<String, dynamic>;

    final guide = StringBuffer();
    guide.writeln('\n');
    guide.writeln('═══════════════════════════════════════════════════════');
    guide.writeln('🔧 HƯỚNG DẪN KHẮC PHỤC SỰ CỐ');
    guide.writeln('═══════════════════════════════════════════════════════');

    if (summary['network'] == 'failed') {
      guide.writeln('\n❌ VẤN ĐỀ: Không có kết nối mạng');
      guide.writeln('✓ Kiểm tra Wi-Fi hoặc Mobile Data');
      guide.writeln('✓ Thử kết nối lại mạng');
      guide.writeln('✓ Khởi động lại thiết bị');
    }

    if (summary['firestore'] == 'disconnected') {
      guide.writeln('\n❌ VẤN ĐỀ: Không kết nối được Firestore');
      guide.writeln(
        '✓ Kiểm tra Firebase credentials trong firebase_options.dart',
      );
      guide.writeln('✓ Kiểm tra Security Rules của Firestore');
      guide.writeln('✓ Xác nhận project ID là chính xác (appez1)');
      guide.writeln('✓ Kiểm tra Firebase Console xem project còn active không');
    }

    if (summary['firestore'] == 'cached') {
      guide.writeln(
        '\n⚠️  VẤN ĐỀ: Chỉ có dữ liệu cache (server không phản hồi)',
      );
      guide.writeln('✓ Kiểm tra kết nối internet');
      guide.writeln('✓ Thử tắt/bật lại ứng dụng');
      guide.writeln('✓ Xóa cache app và thử lại');
    }

    guide.writeln(
      '\n═══════════════════════════════════════════════════════\n',
    );

    return guide.toString();
  }
}
