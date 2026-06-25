import 'dart:async';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:cloud_firestore/cloud_firestore.dart';

class AuthService {
  static final FirebaseAuth _auth = FirebaseAuth.instance;
  static final FirebaseFirestore _db = FirebaseFirestore.instance;

  /// Chuyển đổi Firebase error codes thành thông báo người dùng
  static String _getLoginErrorMessage(FirebaseAuthException e) {
    switch (e.code) {
      case 'user-not-found':
        return 'Email này chưa được đăng ký. Vui lòng đăng ký tài khoản.';
      case 'wrong-password':
        return 'Mật khẩu không chính xác. Vui lòng thử lại.';
      case 'invalid-email':
        return 'Email không hợp lệ.';
      case 'user-disabled':
        return 'Tài khoản này đã bị vô hiệu hóa.';
      case 'too-many-requests':
        return 'Bạn đã nhập sai mật khẩu quá nhiều lần. Vui lòng thử lại sau.';
      case 'network-request-failed':
        return 'Lỗi kết nối mạng. Vui lòng kiểm tra internet của bạn.';
      case 'operation-not-allowed':
        return 'Đăng nhập hiện không được phép. Vui lòng liên hệ quản lý.';
      default:
        return 'Lỗi đăng nhập: ${e.message}';
    }
  }

  /// Đăng ký tài khoản
  static Future<Map<String, dynamic>> register({
    required String email,
    required String password,
    required String name,
    required String phone,
    String role = 'cashier',
  }) async {
    try {
      // Kiểm tra email đã tồn tại chưa
      try {
        await _auth.signInWithEmailAndPassword(email: email, password: 'dummy');
      } on FirebaseAuthException catch (e) {
        if (e.code != 'wrong-password' && e.code != 'user-not-found') {
          return {
            'success': false,
            'message': 'Lỗi kiểm tra email: ${e.message}',
          };
        }
      }

      // Tạo user trên Firebase Auth
      UserCredential userCredential = await _auth
          .createUserWithEmailAndPassword(email: email, password: password);

      final uid = userCredential.user?.uid;
      if (uid == null) {
        return {'success': false, 'message': 'Không thể tạo user ID'};
      }

      // Lưu thông tin user vào Firestore
      await _db.collection('users').doc(uid).set({
        'uid': uid,
        'email': email,
        'name': name,
        'phone': phone,
        'role': role,
        'createdAt': FieldValue.serverTimestamp(),
        'status': 'active',
      });

      return {'success': true, 'uid': uid, 'message': 'Đăng ký thành công'};
    } on FirebaseAuthException catch (e) {
      String message = 'Lỗi đăng ký: ';
      if (e.code == 'weak-password') {
        message += 'Mật khẩu quá yếu.';
      } else if (e.code == 'email-already-in-use') {
        message += 'Email đã được sử dụng.';
      } else if (e.code == 'invalid-email') {
        message += 'Email không hợp lệ.';
      } else if (e.code == 'network-request-failed') {
        message += 'Lỗi kết nối mạng.';
      } else {
        message += e.message ?? 'Lỗi không xác định';
      }
      return {'success': false, 'message': message};
    } catch (e) {
      return {'success': false, 'message': 'Lỗi không mong muốn: $e'};
    }
  }

  /// Đăng nhập với phản hồi chi tiết về lỗi
  static Future<Map<String, dynamic>?> login({
    required String email,
    required String password,
  }) async {
    try {
      // Kiểm tra email/password không trống
      if (email.isEmpty) {
        print('❌ Đăng nhập: Email trống');
        return null;
      }
      if (password.isEmpty) {
        print('❌ Đăng nhập: Mật khẩu trống');
        return null;
      }

      print('🔄 Đang đăng nhập: $email');

      UserCredential userCredential = await _auth.signInWithEmailAndPassword(
        email: email,
        password: password,
      );

      final uid = userCredential.user?.uid;
      if (uid == null) {
        print('❌ Đăng nhập: Không thể lấy uid');
        return null;
      }

      print('✅ Firebase Auth thành công, lấy dữ liệu từ Firestore...');

      // Lấy thông tin user từ Firestore
      DocumentSnapshot userDoc = await _db.collection('users').doc(uid).get();

      if (userDoc.exists) {
        final userData = {
          'uid': uid,
          'email': userCredential.user?.email,
          ...userDoc.data() as Map<String, dynamic>,
        };
        print(
          '✅ Đăng nhập thành công! Role: ${userData['role']}, Status: ${userData['status']}',
        );
        return userData;
      } else {
        print('⚠️ Đăng nhập: User không tồn tại trong Firestore');
        return null;
      }
    } on FirebaseAuthException catch (e) {
      final errorMsg = _getLoginErrorMessage(e);
      print('❌ Lỗi Firebase Auth (${e.code}): $errorMsg');
      return null;
    } catch (e) {
      print('❌ Lỗi đăng nhập không xác định: $e');
      return null;
    }
  }

  /// Đăng xuất
  static Future<void> logout() async {
    try {
      await _auth.signOut();
      print('✅ Đăng xuất thành công');
    } catch (e) {
      print('❌ Lỗi đăng xuất: $e');
    }
  }

  /// Lấy user hiện tại
  static User? getCurrentUser() {
    return _auth.currentUser;
  }

  /// Lấy thông tin user từ Firestore
  static Future<Map<String, dynamic>?> getUserData(String uid) async {
    if (uid.isEmpty) {
      print('⚠️ getUserData: uid trống');
      return null;
    }

    try {
      DocumentSnapshot doc = await _db.collection('users').doc(uid).get();
      if (doc.exists) {
        return doc.data() as Map<String, dynamic>;
      }
      print('⚠️ getUserData: User document không tồn tại');
      return null;
    } catch (e) {
      print('❌ Lỗi lấy thông tin user: $e');
      return null;
    }
  }

  /// Cập nhật profile
  static Future<bool> updateProfile({
    required String uid,
    required String name,
    required String phone,
  }) async {
    try {
      await _db.collection('users').doc(uid).update({
        'name': name,
        'phone': phone,
      });
      print('✅ Cập nhật profile thành công');
      return true;
    } catch (e) {
      print('❌ Lỗi cập nhật profile: $e');
      return false;
    }
  }

  /// Đổi mật khẩu
  static Future<bool> changePassword(String newPassword) async {
    try {
      final currentUser = _auth.currentUser;
      if (currentUser == null) {
        print('❌ changePassword: Không có user đang đăng nhập');
        return false;
      }

      await currentUser.updatePassword(newPassword);
      print('✅ Đổi mật khẩu thành công');
      return true;
    } on FirebaseAuthException catch (e) {
      print('❌ Lỗi đổi mật khẩu (${e.code}): ${e.message}');
      return false;
    } catch (e) {
      print('❌ Lỗi đổi mật khẩu: $e');
      return false;
    }
  }

  /// Gửi link reset password
  static Future<bool> sendPasswordResetEmail(String email) async {
    try {
      await _auth.sendPasswordResetEmail(email: email);
      print('✅ Gửi email reset mật khẩu thành công');
      return true;
    } catch (e) {
      print('❌ Lỗi gửi reset email: $e');
      return false;
    }
  }

  /// Kiểm tra xem user đã login chưa
  static Stream<User?> authStateChanges() {
    return _auth.authStateChanges();
  }

  /// Khởi tạo tài khoản demo - CÓ KIỂM TRA LỖI CHI TIẾT
  static Future<void> initializeDemoAccounts() async {
    try {
      print('🔄 Khởi tạo demo accounts...');

      // Kiểm tra xem demo account đã tồn tại chưa
      bool adminExists = false;
      try {
        await _auth.signInWithEmailAndPassword(
          email: 'admin@store.com',
          password: 'admin123456',
        );
        adminExists = true;
        await _auth.signOut();
        print('✅ Demo accounts đã tồn tại, bỏ qua khởi tạo');
        return;
      } on FirebaseAuthException catch (e) {
        if (e.code == 'user-not-found') {
          print('ℹ️ Admin account chưa tồn tại, sẽ tạo mới');
        } else {
          print('⚠️ Lỗi kiểm tra admin account: ${e.code}');
        }
      }

      print('🔄 Tạo tài khoản Admin...');
      var adminResult = await register(
        email: 'admin@store.com',
        password: 'admin123456',
        name: 'Quản trị viên',
        phone: '0123456789',
        role: 'admin',
      );
      if (!adminResult['success']) {
        print('❌ Lỗi tạo admin: ${adminResult['message']}');
      } else {
        print('✅ Admin account tạo thành công');
      }

      print('🔄 Tạo tài khoản Thu ngân...');
      var cashierResult = await register(
        email: 'cashier@store.com',
        password: 'cashier123456',
        name: 'Nhân viên bán hàng',
        phone: '0987654321',
        role: 'cashier',
      );
      if (!cashierResult['success']) {
        print('❌ Lỗi tạo cashier: ${cashierResult['message']}');
      } else {
        print('✅ Cashier account tạo thành công');
      }

      print('🔄 Tạo tài khoản Khách hàng...');
      var customerResult = await register(
        email: 'customer@store.com',
        password: 'customer123456',
        name: 'Khách hàng demo',
        phone: '0912345678',
        role: 'customer',
      );
      if (!customerResult['success']) {
        print('❌ Lỗi tạo customer: ${customerResult['message']}');
      } else {
        print('✅ Customer account tạo thành công');
      }

      print('✅ Demo accounts initialized: admin / cashier / customer');
    } catch (e) {
      print('❌ Lỗi khởi tạo demo accounts: $e');
    }
  }

  /// Kiểm tra Firebase Initialization Status
  static Future<Map<String, dynamic>> checkFirebaseStatus() async {
    try {
      print('\n🔍 KIỂM TRA TRẠNG THÁI FIREBASE:');

      // Check Firebase Auth
      try {
        final currentUser = _auth.currentUser;
        print(
          '  ✅ Firebase Auth: Khả dụng (${currentUser == null ? "Chưa đăng nhập" : "Đã đăng nhập"})',
        );
      } catch (e) {
        print('  ❌ Firebase Auth: Lỗi - $e');
        return {'status': 'error', 'auth': 'failed', 'error': e.toString()};
      }

      // Check Firestore
      try {
        await _db
            .collection('_health_check')
            .limit(1)
            .get()
            .timeout(const Duration(seconds: 3));
        print('  ✅ Firestore: Kết nối thành công');
        return {'status': 'ok', 'auth': 'ready', 'firestore': 'connected'};
      } on TimeoutException {
        print('  ⚠️ Firestore: Timeout (Server không phản hồi)');
        return {'status': 'warning', 'auth': 'ready', 'firestore': 'timeout'};
      } catch (e) {
        print('  ⚠️ Firestore: Lỗi - $e');
        return {
          'status': 'warning',
          'auth': 'ready',
          'firestore': 'error',
          'error': e.toString(),
        };
      }
    } catch (e) {
      print('❌ Lỗi kiểm tra Firebase: $e');
      return {'status': 'error', 'error': e.toString()};
    }
  }
}
