import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:firebase_core/firebase_core.dart';
import 'firebase_options.dart';
import 'services/firebase_service.dart';
import 'services/auth_service.dart';

import 'screens/dashboard_screen.dart';
import 'screens/products_screen.dart';
import 'screens/pos_screen.dart';
import 'screens/history_screen.dart';
import 'screens/chatbot_screen.dart';
import 'screens/report_screen.dart';
import 'screens/login_screen.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  print('═══════════════════════════════════════════════════════');
  print('🚀 SMART STORE - KHỞI ĐỘNG ỨNG DỤNG');
  print('═══════════════════════════════════════════════════════');

  try {
    print('🔄 Bước 1: Khởi tạo Firebase...');
    await Firebase.initializeApp(
      options: DefaultFirebaseOptions.currentPlatform,
    );
    print('✅ Firebase khởi tạo thành công!');
    print('   Project: appez1');
    print('   Platform: ${DefaultFirebaseOptions.currentPlatform.projectId}');
  } catch (e) {
    print('❌ LỖI KHỞI TẠO FIREBASE: $e');
    print('   ⚠️ Ứng dụng có thể không kết nối được với Firebase!');
  }

  try {
    print('🔄 Bước 2: Khởi tạo dữ liệu mẫu...');
    await FirebaseService.initializeSampleData();
    print('✅ Dữ liệu mẫu sẵn sàng!');
  } catch (e) {
    print('⚠️ LỖI KHỞI TẠO DỮ LIỆU: $e');
  }

  try {
    print('🔄 Bước 3: Khởi tạo tài khoản demo...');
    await AuthService.initializeDemoAccounts();
    print('✅ Tài khoản demo sẵn sàng!');
  } catch (e) {
    print('⚠️ LỖI KHỞI TẠO TÀI KHOẢN: $e');
  }

  print('═══════════════════════════════════════════════════════');
  print('✅ ỨNG DỤNG KHỞI ĐỘNG HOÀN TẤT!');
  print('═══════════════════════════════════════════════════════');

  runApp(const SmartStoreApp());
}

class SmartStoreApp extends StatelessWidget {
  const SmartStoreApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Smart Convenience Store',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF6366F1),
          brightness: Brightness.light,
          primary: const Color(0xFF6366F1),
          secondary: const Color(0xFF10B981),
        ),
        textTheme: GoogleFonts.outfitTextTheme(Theme.of(context).textTheme),
        useMaterial3: true,
        appBarTheme: const AppBarTheme(
          backgroundColor: Color(0xFF6366F1),
          foregroundColor: Colors.white,
          elevation: 0,
        ),
      ),
      home: const LoginScreen(),
    );
  }
}

/// MainLayout dành cho Staff (admin + cashier)
class MainLayout extends StatefulWidget {
  final String userRole;
  final Map<String, dynamic> userData;

  const MainLayout({
    super.key,
    this.userRole = 'cashier',
    this.userData = const {},
  });

  @override
  State<MainLayout> createState() => _MainLayoutState();
}

class _MainLayoutState extends State<MainLayout> {
  int _currentIndex = 0;

  void _navigateTo(int index) {
    setState(() => _currentIndex = index);
  }

  /// Admin thấy tất cả tab, Cashier chỉ thấy một số tab
  bool get isAdmin => widget.userRole == 'admin';

  /// Danh sách screens cho Admin (6 tab)
  List<Widget> get _adminScreens => [
    DashboardScreen(onNavigate: _navigateTo),
    const ProductsScreen(),
    const PosScreen(),
    const HistoryScreen(),
    const ReportScreen(),
    const ChatbotScreen(),
  ];

  /// Danh sách screens cho Cashier (4 tab - không có Report)
  List<Widget> get _cashierScreens => [
    DashboardScreen(onNavigate: _navigateTo),
    const ProductsScreen(),
    const PosScreen(),
    const HistoryScreen(),
    const ChatbotScreen(),
  ];

  List<Widget> get _screens => isAdmin ? _adminScreens : _cashierScreens;

  List<NavigationDestination> get _adminDestinations => const [
    NavigationDestination(
      icon: Icon(Icons.dashboard_outlined),
      selectedIcon: Icon(Icons.dashboard),
      label: 'Dashboard',
    ),
    NavigationDestination(
      icon: Icon(Icons.inventory_2_outlined),
      selectedIcon: Icon(Icons.inventory_2),
      label: 'Kho',
    ),
    NavigationDestination(
      icon: Icon(Icons.point_of_sale_outlined),
      selectedIcon: Icon(Icons.point_of_sale),
      label: 'Bán hàng',
    ),
    NavigationDestination(
      icon: Icon(Icons.history_outlined),
      selectedIcon: Icon(Icons.history),
      label: 'Lịch sử',
    ),
    NavigationDestination(
      icon: Icon(Icons.bar_chart_outlined),
      selectedIcon: Icon(Icons.bar_chart),
      label: 'Báo cáo',
    ),
    NavigationDestination(
      icon: Icon(Icons.smart_toy_outlined),
      selectedIcon: Icon(Icons.smart_toy),
      label: 'Chatbot',
    ),
  ];

  List<NavigationDestination> get _cashierDestinations => const [
    NavigationDestination(
      icon: Icon(Icons.dashboard_outlined),
      selectedIcon: Icon(Icons.dashboard),
      label: 'Dashboard',
    ),
    NavigationDestination(
      icon: Icon(Icons.inventory_2_outlined),
      selectedIcon: Icon(Icons.inventory_2),
      label: 'Kho',
    ),
    NavigationDestination(
      icon: Icon(Icons.point_of_sale_outlined),
      selectedIcon: Icon(Icons.point_of_sale),
      label: 'Bán hàng',
    ),
    NavigationDestination(
      icon: Icon(Icons.history_outlined),
      selectedIcon: Icon(Icons.history),
      label: 'Lịch sử',
    ),
    NavigationDestination(
      icon: Icon(Icons.smart_toy_outlined),
      selectedIcon: Icon(Icons.smart_toy),
      label: 'Chatbot',
    ),
  ];

  Future<void> _handleLogout() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
        title: const Text('Đăng xuất'),
        content: Text(
          'Xin chào ${widget.userData['name'] ?? ''}!\nBạn có chắc muốn đăng xuất?',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Hủy'),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(ctx, true),
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.red,
              foregroundColor: Colors.white,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            child: const Text('Đăng xuất'),
          ),
        ],
      ),
    );
    if (confirm == true && mounted) {
      await AuthService.logout();
      Navigator.of(
        context,
      ).pushReplacement(MaterialPageRoute(builder: (_) => const LoginScreen()));
    }
  }

  @override
  Widget build(BuildContext context) {
    final name = widget.userData['name'] ?? 'Nhân viên';
    final roleLabel = isAdmin ? '🛡️ Admin' : '👤 Thu ngân';

    return Scaffold(
      drawer: Drawer(
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.only(
            topRight: Radius.circular(24),
            bottomRight: Radius.circular(24),
          ),
        ),
        child: Column(
          children: [
            UserAccountsDrawerHeader(
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              accountName: Text(
                name,
                style: const TextStyle(
                  fontWeight: FontWeight.bold,
                  fontSize: 17,
                ),
              ),
              accountEmail: Text(
                widget.userData['email'] ?? '',
                style: const TextStyle(color: Colors.white70),
              ),
              currentAccountPicture: Container(
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: Colors.white, width: 2),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withOpacity(0.1),
                      blurRadius: 8,
                    ),
                  ],
                ),
                child: CircleAvatar(
                  backgroundColor: Colors.white,
                  child: Text(
                    name.isNotEmpty ? name[0].toUpperCase() : 'U',
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 24,
                      color: Color(0xFF6366F1),
                    ),
                  ),
                ),
              ),
              otherAccountsPictures: [
                Container(
                  alignment: Alignment.center,
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: isAdmin ? Colors.amber.shade700 : Colors.blue.shade700,
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    isAdmin ? 'Admin' : 'Cashier',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 10,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
            ListTile(
              leading: const Icon(Icons.account_circle_outlined, color: Color(0xFF6366F1)),
              title: const Text('Thông tin tài khoản', style: TextStyle(fontWeight: FontWeight.w600)),
              subtitle: Text('Vai trò: $roleLabel'),
            ),
            const Divider(height: 1),
            ListTile(
              leading: const Icon(Icons.logout, color: Colors.red),
              title: const Text(
                'Đăng xuất',
                style: TextStyle(color: Colors.red, fontWeight: FontWeight.bold),
              ),
              onTap: _handleLogout,
            ),
          ],
        ),
      ),
      body: IndexedStack(index: _currentIndex, children: _screens),
      bottomNavigationBar: Container(
        margin: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        decoration: BoxDecoration(
          color: Colors.white.withOpacity(0.94),
          borderRadius: BorderRadius.circular(24),
          boxShadow: [
            BoxShadow(
              color: const Color(0xFF6366F1).withOpacity(0.08),
              blurRadius: 16,
              offset: const Offset(0, 8),
            ),
          ],
          border: Border.all(color: Colors.grey.shade200, width: 1),
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(24),
          child: NavigationBarTheme(
            data: NavigationBarThemeData(
              indicatorColor: const Color(0xFF6366F1).withOpacity(0.12),
              labelTextStyle: WidgetStateProperty.all(
                const TextStyle(fontSize: 11, fontWeight: FontWeight.w600, color: Color(0xFF1F2937)),
              ),
            ),
            child: NavigationBar(
              selectedIndex: _currentIndex,
              onDestinationSelected: (i) {
                if (i < _screens.length) {
                  setState(() => _currentIndex = i);
                }
              },
              backgroundColor: Colors.transparent,
              elevation: 0,
              height: 65,
              destinations: isAdmin ? _adminDestinations : _cashierDestinations,
            ),
          ),
        ),
      ),
    );
  }
}
