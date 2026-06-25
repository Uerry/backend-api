import 'package:flutter/material.dart';
import '../services/firebase_api_service.dart';

class ReportScreen extends StatefulWidget {
  const ReportScreen({super.key});

  @override
  State<ReportScreen> createState() => _ReportScreenState();
}

class _ReportScreenState extends State<ReportScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  bool _isLoading = true;

  // Today stats
  Map<String, dynamic> _todayStats = {};

  // Weekly data
  List<Map<String, dynamic>> _weeklyData = [];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 2, vsync: this);
    _loadData();
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  Future<void> _loadData() async {
    setState(() => _isLoading = true);
    try {
      final results = await Future.wait([
        FirebaseApiService.getTodayStats(),
        FirebaseApiService.getWeeklyRevenue(),
      ]);
      setState(() {
        _todayStats = results[0] as Map<String, dynamic>;
        _weeklyData = results[1] as List<Map<String, dynamic>>;
        _isLoading = false;
      });
    } catch (e) {
      setState(() => _isLoading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    return Scaffold(
      appBar: AppBar(
        title: const Text('📊 Báo Cáo'),
        bottom: TabBar(
          controller: _tabController,
          labelColor: Colors.white,
          unselectedLabelColor: Colors.white70,
          indicatorColor: Colors.white,
          tabs: const [
            Tab(text: 'Hôm nay'),
            Tab(text: '7 Ngày'),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            tooltip: 'Làm mới',
            onPressed: _loadData,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : TabBarView(
              controller: _tabController,
              children: [
                _buildTodayTab(),
                _buildWeeklyTab(),
              ],
            ),
    );
  }

  Widget _buildTodayTab() {
    final revenue = (_todayStats['totalRevenue'] ?? 0) as int;
    final profit = (_todayStats['totalProfit'] ?? 0) as int;
    final orders = (_todayStats['totalOrders'] ?? 0) as int;
    final avgOrder = (_todayStats['avgOrder'] ?? 0) as int;
    final lowStock = (_todayStats['lowStockCount'] ?? 0) as int;
    final total = (_todayStats['totalProducts'] ?? 0) as int;

    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Header
          Text(
            'Thống kê ${_formatDate(DateTime.now())}',
            style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Colors.grey),
          ),
          const SizedBox(height: 16),

          // Stat Cards Grid
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            crossAxisSpacing: 12,
            mainAxisSpacing: 12,
            childAspectRatio: 1.6,
            children: [
              _StatCard(label: 'Doanh Thu', value: '${_fmt(revenue)}đ', icon: Icons.attach_money, color: Colors.green),
              _StatCard(label: 'Lợi Nhuận', value: '${_fmt(profit)}đ', icon: Icons.trending_up, color: Colors.blue),
              _StatCard(label: 'Đơn Hàng', value: '$orders đơn', icon: Icons.receipt_long, color: Colors.purple),
              _StatCard(label: 'TB / Đơn', value: '${_fmt(avgOrder)}đ', icon: Icons.calculate, color: Colors.orange),
            ],
          ),

          const SizedBox(height: 20),

          // Inventory Status
          _SectionTitle(title: 'Tình trạng kho hàng', icon: Icons.inventory_2),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(child: _InfoCard(label: 'Tổng mặt hàng', value: '$total', icon: Icons.store, color: Colors.teal)),
              const SizedBox(width: 12),
              Expanded(child: _InfoCard(
                label: 'Sắp hết hàng',
                value: '$lowStock',
                icon: Icons.warning_amber,
                color: lowStock > 0 ? Colors.red : Colors.green,
              )),
            ],
          ),

          const SizedBox(height: 20),

          // Tips
          if (lowStock > 0)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                color: Colors.orange.shade50,
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: Colors.orange.shade200),
              ),
              child: Row(
                children: [
                  const Icon(Icons.tips_and_updates, color: Colors.orange),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Text(
                      'Có $lowStock sản phẩm sắp hết hàng. Hãy kiểm tra và nhập thêm trong mục Kho.',
                      style: const TextStyle(color: Colors.orange, fontSize: 13),
                    ),
                  ),
                ],
              ),
            ),

          const SizedBox(height: 20),

          // Revenue info
          if (revenue > 0)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(
                gradient: LinearGradient(
                  colors: [Colors.blue.shade600, Colors.blue.shade800],
                  begin: Alignment.topLeft, end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('💡 Phân tích hôm nay', style: TextStyle(color: Colors.white70, fontSize: 13)),
                  const SizedBox(height: 8),
                  Text(
                    revenue > 0
                        ? 'Tỷ lệ lợi nhuận: ${profit > 0 ? ((profit / revenue) * 100).toStringAsFixed(1) : 0}%'
                        : 'Chưa có doanh thu hôm nay',
                    style: const TextStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.bold),
                  ),
                  if (orders > 0)
                    Text('$orders đơn hàng được xử lý hôm nay',
                      style: const TextStyle(color: Colors.white70, fontSize: 13)),
                ],
              ),
            ),
        ],
      ),
    );
  }

  Widget _buildWeeklyTab() {
    if (_weeklyData.isEmpty) {
      return const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.bar_chart, size: 64, color: Colors.grey),
            SizedBox(height: 12),
            Text('Chưa có dữ liệu 7 ngày qua', style: TextStyle(color: Colors.grey)),
          ],
        ),
      );
    }

    final maxRevenue = _weeklyData.map((d) => (d['revenue'] as int)).reduce((a, b) => a > b ? a : b);
    final totalWeekRevenue = _weeklyData.fold(0, (sum, d) => sum + (d['revenue'] as int));
    final totalWeekOrders = _weeklyData.fold(0, (sum, d) => sum + (d['orders'] as int));

    return RefreshIndicator(
      onRefresh: _loadData,
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          // Summary
          Row(
            children: [
              Expanded(child: _InfoCard(label: 'Tổng 7 ngày', value: '${_fmt(totalWeekRevenue)}đ', icon: Icons.show_chart, color: Colors.blue)),
              const SizedBox(width: 12),
              Expanded(child: _InfoCard(label: 'Tổng đơn', value: '$totalWeekOrders đơn', icon: Icons.receipt, color: Colors.purple)),
            ],
          ),
          const SizedBox(height: 20),

          // Bar Chart (custom, không cần thư viện)
          _SectionTitle(title: 'Doanh Thu 7 Ngày', icon: Icons.bar_chart),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16),
              boxShadow: [BoxShadow(color: Colors.blue.shade50, blurRadius: 10, offset: const Offset(0, 4))],
            ),
            child: Column(
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                  children: _weeklyData.map((day) {
                    final rev = day['revenue'] as int;
                    final barHeight = maxRevenue > 0 ? (rev / maxRevenue) * 150 : 10.0;
                    final isToday = _weeklyData.last == day;
                    return Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        Text(_fmt(rev) + 'đ',
                          style: TextStyle(fontSize: 9, color: Colors.grey.shade600),
                          textAlign: TextAlign.center,
                        ),
                        const SizedBox(height: 4),
                        AnimatedContainer(
                          duration: const Duration(milliseconds: 600),
                          width: 32,
                          height: barHeight.toDouble().clamp(8, 150),
                          decoration: BoxDecoration(
                            gradient: LinearGradient(
                              colors: isToday
                                  ? [Colors.blue.shade400, Colors.blue.shade700]
                                  : [Colors.blue.shade100, Colors.blue.shade300],
                              begin: Alignment.topCenter,
                              end: Alignment.bottomCenter,
                            ),
                            borderRadius: BorderRadius.circular(6),
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(day['date'] as String,
                          style: TextStyle(fontSize: 11, fontWeight: isToday ? FontWeight.bold : FontWeight.normal, color: isToday ? Colors.blue : Colors.grey)),
                      ],
                    );
                  }).toList(),
                ),
                const SizedBox(height: 8),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Container(width: 12, height: 12, decoration: BoxDecoration(color: Colors.blue.shade400, borderRadius: BorderRadius.circular(2))),
                    const SizedBox(width: 4),
                    const Text('Doanh thu (đ)', style: TextStyle(fontSize: 12, color: Colors.grey)),
                  ],
                ),
              ],
            ),
          ),

          const SizedBox(height: 20),

          // Detail Table
          _SectionTitle(title: 'Chi tiết từng ngày', icon: Icons.table_chart),
          const SizedBox(height: 12),
          Container(
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(12),
              boxShadow: [BoxShadow(color: Colors.blue.shade50, blurRadius: 8)],
            ),
            child: Column(
              children: _weeklyData.asMap().entries.map((entry) {
                final i = entry.key;
                final day = entry.value;
                final isToday = i == _weeklyData.length - 1;
                return Container(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    color: isToday ? Colors.blue.shade50 : null,
                    borderRadius: i == 0
                        ? const BorderRadius.vertical(top: Radius.circular(12))
                        : i == _weeklyData.length - 1
                            ? const BorderRadius.vertical(bottom: Radius.circular(12))
                            : null,
                    border: i < _weeklyData.length - 1
                        ? Border(bottom: BorderSide(color: Colors.grey.shade100))
                        : null,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Row(
                        children: [
                          if (isToday) const Icon(Icons.star, color: Colors.blue, size: 16),
                          if (isToday) const SizedBox(width: 4),
                          Text(
                            isToday ? 'Hôm nay (${day['date']})' : day['date'] as String,
                            style: TextStyle(
                              fontWeight: isToday ? FontWeight.bold : FontWeight.normal,
                              color: isToday ? Colors.blue.shade700 : null,
                            ),
                          ),
                        ],
                      ),
                      Row(
                        children: [
                          Text(
                            '${day['orders']} đơn',
                            style: TextStyle(color: Colors.grey.shade600, fontSize: 13),
                          ),
                          const SizedBox(width: 16),
                          Text(
                            '${_fmt(day['revenue'] as int)}đ',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              color: isToday ? Colors.blue.shade700 : Colors.green.shade700,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              }).toList(),
            ),
          ),
        ],
      ),
    );
  }

  String _fmt(int value) {
    final s = value.toString();
    final result = StringBuffer();
    for (int i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 == 0) result.write('.');
      result.write(s[i]);
    }
    return result.toString();
  }

  String _formatDate(DateTime dt) {
    const weekdays = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
    return '${weekdays[dt.weekday - 1]}, ${dt.day}/${dt.month}/${dt.year}';
  }
}

class _StatCard extends StatelessWidget {
  final String label, value;
  final IconData icon;
  final Color color;
  const _StatCard({required this.label, required this.value, required this.icon, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(14),
      decoration: BoxDecoration(
        color: color.withOpacity(0.1),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: color.withOpacity(0.3)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 20),
              const SizedBox(width: 6),
              Expanded(child: Text(label, style: TextStyle(color: color, fontSize: 12, fontWeight: FontWeight.w600), overflow: TextOverflow.ellipsis)),
            ],
          ),
          Text(value, style: TextStyle(color: color, fontSize: 18, fontWeight: FontWeight.bold), overflow: TextOverflow.ellipsis),
        ],
      ),
    );
  }
}

class _InfoCard extends StatelessWidget {
  final String label, value;
  final IconData icon;
  final Color color;
  const _InfoCard({required this.label, required this.value, required this.icon, required this.color});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12),
        boxShadow: [BoxShadow(color: color.withOpacity(0.1), blurRadius: 8)],
      ),
      child: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(8),
            decoration: BoxDecoration(color: color.withOpacity(0.1), borderRadius: BorderRadius.circular(8)),
            child: Icon(icon, color: color, size: 20),
          ),
          const SizedBox(width: 12),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(label, style: const TextStyle(fontSize: 11, color: Colors.grey)),
              Text(value, style: TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: color)),
            ],
          ),
        ],
      ),
    );
  }
}

class _SectionTitle extends StatelessWidget {
  final String title;
  final IconData icon;
  const _SectionTitle({required this.title, required this.icon});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 18, color: const Color(0xFF1D4ED8)),
        const SizedBox(width: 8),
        Text(title, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold)),
      ],
    );
  }
}
