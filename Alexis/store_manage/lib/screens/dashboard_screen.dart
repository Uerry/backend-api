import 'package:flutter/material.dart';
import '../services/firebase_api_service.dart';
import '../services/auth_service.dart';
import '../models/user.dart';
import '../models/product.dart';

class DashboardScreen extends StatefulWidget {
  final Function(int)? onNavigate; // callback để chuyển tab từ parent
  const DashboardScreen({super.key, this.onNavigate});

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  late Stream<Map<String, dynamic>> _statsStream;
  late Future<User?> _userFuture;
  late Stream<List<Product>> _lowStockStream;

  @override
  void initState() {
    super.initState();
    _statsStream = FirebaseApiService.getTodayStatsStream();
    _userFuture = _getCurrentUser();
    _lowStockStream = FirebaseApiService.getProductsStream().map(
      (products) => products.where((p) => p.isLowStock).toList()
    );
  }

  Future<User?> _getCurrentUser() async {
    final currentUser = AuthService.getCurrentUser();
    if (currentUser == null) return null;
    final userData = await AuthService.getUserData(currentUser.uid);
    if (userData == null) return null;
    return User.fromJson(userData);
  }

  String _formatCurrency(int amount) {
    if (amount >= 1000000) {
      return '${(amount / 1000000).toStringAsFixed(1)}M đ';
    } else if (amount >= 1000) {
      return '${(amount / 1000).toStringAsFixed(0)}K đ';
    }
    return '$amount đ';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: CustomScrollView(
          slivers: [
            // ── App Bar + Greeting ──
            SliverAppBar(
              expandedHeight: 160,
              floating: false,
              pinned: true,
              flexibleSpace: FlexibleSpaceBar(
                background: Container(
                  decoration: const BoxDecoration(
                    gradient: LinearGradient(
                      colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                  ),
                  child: SafeArea(
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(20, 8, 20, 16),
                      child: FutureBuilder<User?>(
                        future: _userFuture,
                        builder: (context, snapshot) {
                          final user = snapshot.data;
                          final name = user?.name ?? 'Nhân viên';
                          final role = user?.role == 'admin' ? 'Quản trị viên' : 'Nhân viên';
                          final now = DateTime.now();

                          return Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            mainAxisAlignment: MainAxisAlignment.end,
                            children: [
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'Xin chào, $name! 👋',
                                        style: const TextStyle(
                                          fontSize: 22,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Text(
                                        '$role • ${now.day}/${now.month}/${now.year}',
                                        style: const TextStyle(
                                          fontSize: 13,
                                          color: Colors.white70,
                                        ),
                                      ),
                                    ],
                                  ),
                                  Container(
                                    decoration: BoxDecoration(
                                      shape: BoxShape.circle,
                                      border: Border.all(color: Colors.white24, width: 2),
                                    ),
                                    child: CircleAvatar(
                                      radius: 26,
                                      backgroundColor: Colors.white24,
                                      child: Text(
                                        name.isNotEmpty ? name[0].toUpperCase() : 'U',
                                        style: const TextStyle(
                                          fontSize: 20,
                                          fontWeight: FontWeight.bold,
                                          color: Colors.white,
                                        ),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ],
                          );
                        },
                      ),
                    ),
                  ),
                ),
              ),
              title: const Text('Dashboard', style: TextStyle(color: Colors.white)),
              backgroundColor: const Color(0xFF6366F1),
              foregroundColor: Colors.white,
            ),

            // ── Nội dung ──
            SliverPadding(
              padding: const EdgeInsets.all(16),
              sliver: SliverList(
                delegate: SliverChildListDelegate([
                  // Stats Cards
                  StreamBuilder<Map<String, dynamic>>(
                    stream: _statsStream,
                    builder: (context, snapshot) {
                      if (snapshot.connectionState == ConnectionState.waiting) {
                        return const SizedBox(
                          height: 120,
                          child: Center(child: CircularProgressIndicator()),
                        );
                      }
                      final stats = snapshot.data ?? {};
                      final totalOrders = stats['totalOrders'] ?? 0;
                      final totalRevenue = stats['totalRevenue'] ?? 0;
                      final totalProfit = stats['totalProfit'] ?? 0;
                      final lowStockCount = stats['lowStockCount'] ?? 0;

                      return Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Thống kê hôm nay',
                            style: TextStyle(
                              fontSize: 17,
                              fontWeight: FontWeight.bold,
                              color: Color(0xFF1F2937),
                            ),
                          ),
                          const SizedBox(height: 12),
                          GridView.count(
                            crossAxisCount: 2,
                            crossAxisSpacing: 12,
                            mainAxisSpacing: 12,
                            shrinkWrap: true,
                            childAspectRatio: 1.4,
                            physics: const NeverScrollableScrollPhysics(),
                            children: [
                              _StatCard(
                                title: 'Đơn hàng',
                                value: totalOrders.toString(),
                                icon: Icons.shopping_cart_outlined,
                                color: const Color(0xFF3B82F6),
                              ),
                              _StatCard(
                                title: 'Doanh thu',
                                value: _formatCurrency(totalRevenue),
                                icon: Icons.attach_money_rounded,
                                color: const Color(0xFF10B981),
                              ),
                              _StatCard(
                                title: 'Lợi nhuận',
                                value: _formatCurrency(totalProfit),
                                icon: Icons.trending_up_rounded,
                                color: const Color(0xFFF59E0B),
                              ),
                              _StatCard(
                                title: 'Sắp hết hàng',
                                value: lowStockCount.toString(),
                                icon: Icons.warning_amber_rounded,
                                color: const Color(0xFFEF4444),
                              ),
                            ],
                          ),
                        ],
                      );
                    },
                  ),

                  const SizedBox(height: 24),

                  // Quick Actions
                  const Text(
                    'Thao tác nhanh',
                    style: TextStyle(
                      fontSize: 17,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF1F2937),
                    ),
                  ),
                  const SizedBox(height: 12),
                  GridView.count(
                    crossAxisCount: 4,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    shrinkWrap: true,
                    childAspectRatio: 0.8,
                    physics: const NeverScrollableScrollPhysics(),
                    children: [
                      _QuickActionCard(
                        title: 'Bán hàng',
                        icon: Icons.point_of_sale_rounded,
                        color: const Color(0xFF3B82F6),
                        onTap: () => widget.onNavigate?.call(2),
                      ),
                      _QuickActionCard(
                        title: 'Kho hàng',
                        icon: Icons.inventory_2_rounded,
                        color: const Color(0xFF10B981),
                        onTap: () => widget.onNavigate?.call(1),
                      ),
                      _QuickActionCard(
                        title: 'Lịch sử',
                        icon: Icons.receipt_long_rounded,
                        color: const Color(0xFFF59E0B),
                        onTap: () => widget.onNavigate?.call(3),
                      ),
                      _QuickActionCard(
                        title: 'SmartBot',
                        icon: Icons.smart_toy_rounded,
                        color: const Color(0xFF8B5CF6),
                        onTap: () => widget.onNavigate?.call(4),
                      ),
                    ],
                  ),

                  const SizedBox(height: 24),

                  // Sản phẩm sắp hết hàng
                  StreamBuilder<List<Product>>(
                    stream: _lowStockStream,
                    builder: (context, snapshot) {
                      if (snapshot.connectionState == ConnectionState.waiting) {
                        return const SizedBox.shrink();
                      }
                      final lowStock = snapshot.data ?? [];
                      if (lowStock.isEmpty) return const SizedBox.shrink();

                      return Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Row(
                            children: [
                              const Icon(
                                Icons.warning_amber_rounded,
                                color: Color(0xFFEF4444),
                                size: 20,
                              ),
                              const SizedBox(width: 8),
                              Text(
                                'Sắp hết hàng (${lowStock.length})',
                                style: const TextStyle(
                                  fontSize: 17,
                                  fontWeight: FontWeight.bold,
                                  color: Color(0xFF1F2937),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          Container(
                            decoration: BoxDecoration(
                              color: Colors.white,
                              borderRadius: BorderRadius.circular(16),
                              border: Border.all(
                                color: const Color(0xFFFEE2E2),
                              ),
                              boxShadow: [
                                BoxShadow(
                                  color: Colors.black.withOpacity(0.04),
                                  blurRadius: 8,
                                  offset: const Offset(0, 2),
                                ),
                              ],
                            ),
                            child: Column(
                              children: lowStock
                                  .take(5)
                                  .map(
                                    (p) => ListTile(
                                      leading: CircleAvatar(
                                        radius: 20,
                                        backgroundColor: p.isOutOfStock
                                            ? const Color(0xFFFEE2E2)
                                            : const Color(0xFFFEF3C7),
                                        child: Icon(
                                          Icons.inventory_2_rounded,
                                          size: 18,
                                          color: p.isOutOfStock
                                              ? const Color(0xFFEF4444)
                                              : const Color(0xFFF59E0B),
                                        ),
                                      ),
                                      title: Text(
                                        p.name,
                                        style: const TextStyle(
                                          fontWeight: FontWeight.w600,
                                          fontSize: 14,
                                        ),
                                      ),
                                      subtitle: Text(
                                        p.category,
                                        style: const TextStyle(fontSize: 12),
                                      ),
                                      trailing: Container(
                                        padding: const EdgeInsets.symmetric(
                                          horizontal: 10,
                                          vertical: 4,
                                        ),
                                        decoration: BoxDecoration(
                                          color: p.isOutOfStock
                                              ? const Color(0xFFFEE2E2)
                                              : const Color(0xFFFEF3C7),
                                          borderRadius: BorderRadius.circular(12),
                                        ),
                                        child: Text(
                                          p.isOutOfStock ? 'Hết hàng' : 'Còn ${p.quantity}',
                                          style: TextStyle(
                                            fontSize: 12,
                                            fontWeight: FontWeight.bold,
                                            color: p.isOutOfStock
                                                ? const Color(0xFFEF4444)
                                                : const Color(0xFFD97706),
                                          ),
                                        ),
                                      ),
                                    ),
                                  )
                                  .toList(),
                            ),
                          ),
                        ],
                      );
                    },
                  ),

                  const SizedBox(height: 24),
                ]),
              ),
            ),
          ],
        ),
    );
  }
}

class _StatCard extends StatelessWidget {
  final String title;
  final String value;
  final IconData icon;
  final Color color;

  const _StatCard({
    required this.title,
    required this.value,
    required this.icon,
    required this.color,
  });

  @override
  Widget build(BuildContext context) {
    List<Color> gradientColors;
    if (color == const Color(0xFF3B82F6) || color == const Color(0xFF6366F1)) {
      gradientColors = const [Color(0xFF6366F1), Color(0xFF4F46E5)];
    } else if (color == const Color(0xFF10B981)) {
      gradientColors = const [Color(0xFF10B981), Color(0xFF059669)];
    } else if (color == const Color(0xFFF59E0B)) {
      gradientColors = const [Color(0xFFF59E0B), Color(0xFFD97706)];
    } else {
      gradientColors = const [Color(0xFFEF4444), Color(0xFFDC2626)];
    }

    return Container(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          colors: gradientColors,
          begin: Alignment.topLeft,
          end: Alignment.bottomRight,
        ),
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: gradientColors[0].withOpacity(0.18),
            blurRadius: 14,
            offset: const Offset(0, 6),
          ),
        ],
      ),
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: Colors.white.withOpacity(0.2),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Icon(icon, color: Colors.white, size: 20),
              ),
              Icon(Icons.arrow_forward_ios, color: Colors.white.withOpacity(0.4), size: 11),
            ],
          ),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                value,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 2),
              Text(
                title,
                style: const TextStyle(
                  fontSize: 11,
                  color: Colors.white70,
                  fontWeight: FontWeight.w500,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _QuickActionCard extends StatelessWidget {
  final String title;
  final IconData icon;
  final Color color;
  final VoidCallback onTap;

  const _QuickActionCard({
    required this.title,
    required this.icon,
    required this.color,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(20),
        boxShadow: [
          BoxShadow(
            color: const Color(0xFF6366F1).withOpacity(0.04),
            blurRadius: 10,
            offset: const Offset(0, 4),
          ),
        ],
        border: Border.all(color: Colors.grey.shade100, width: 1),
      ),
      child: Material(
        color: Colors.transparent,
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(20),
          child: Padding(
            padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 4),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Container(
                  padding: const EdgeInsets.all(8),
                  decoration: BoxDecoration(
                    color: color.withOpacity(0.08),
                    shape: BoxShape.circle,
                  ),
                  child: Icon(icon, color: color, size: 20),
                ),
                const SizedBox(height: 6),
                Flexible(
                  child: Text(
                    title,
                    textAlign: TextAlign.center,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.bold,
                      color: Color(0xFF374151),
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
