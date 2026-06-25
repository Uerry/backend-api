import 'package:flutter/material.dart';
import 'dart:async';
import '../models/product.dart';
import '../services/firebase_api_service.dart';

class PosScreen extends StatefulWidget {
  const PosScreen({super.key});

  @override
  State<PosScreen> createState() => _PosScreenState();
}

class _PosScreenState extends State<PosScreen> {
  List<Product> _availableProducts = [];
  bool _isLoading = true;
  StreamSubscription<List<Product>>? _productsSub;
  final Map<String, int> _cart = {};
  String _paymentMethod = 'cash'; // 'cash' | 'transfer'
  String _searchText = '';

  @override
  void initState() {
    super.initState();
    _productsSub = FirebaseApiService.getProductsStream().listen((products) {
      if (mounted) {
        setState(() {
          _availableProducts = products;
          _isLoading = false;
        });
      }
    }, onError: (e) {
      if (mounted) setState(() => _isLoading = false);
    });
  }

  @override
  void dispose() {
    _productsSub?.cancel();
    super.dispose();
  }

  void _addToCart(Product product) {
    if (product.quantity <= 0) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('⚠️ Sản phẩm đã hết hàng!'), backgroundColor: Colors.orange),
      );
      return;
    }
    final currentQty = _cart[product.id] ?? 0;
    if (currentQty >= product.quantity) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('⚠️ Chỉ còn ${product.quantity} trong kho!'), backgroundColor: Colors.orange),
      );
      return;
    }
    setState(() => _cart[product.id] = currentQty + 1);
  }

  int get _totalPrice {
    int total = 0;
    _cart.forEach((id, qty) {
      final prod = _availableProducts.firstWhere((p) => p.id == id);
      total += prod.price * qty;
    });
    return total;
  }

  List<Product> get _filteredProducts {
    if (_searchText.isEmpty) return _availableProducts;
    return _availableProducts.where(
      (p) => p.name.toLowerCase().contains(_searchText.toLowerCase()) ||
             p.category.toLowerCase().contains(_searchText.toLowerCase()),
    ).toList();
  }

  Future<void> _showInvoiceDialog() async {
    if (_cart.isEmpty) return;
    final cartItems = _cart.entries.map((e) {
      final prod = _availableProducts.firstWhere((p) => p.id == e.key);
      return {'product': prod, 'qty': e.value};
    }).toList();

    final confirm = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
        backgroundColor: Colors.white,
        title: const Row(
          children: [
            Icon(Icons.receipt_long_rounded, color: Color(0xFF6366F1), size: 24),
            SizedBox(width: 8),
            Text(
              'Hóa Đơn Thanh Toán',
              style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18, color: Color(0xFF1F2937)),
            ),
          ],
        ),
        content: SizedBox(
          width: 320,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Text(
                '---------------------------------------------',
                style: TextStyle(color: Colors.grey, fontSize: 12),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              // Payment method selector
              Container(
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: const Color(0xFFF3F4F6),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Phương thức thanh toán:',
                      style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Colors.black87),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Expanded(
                          child: _PaymentOption(
                            label: '💵 Tiền mặt',
                            value: 'cash',
                            selected: _paymentMethod,
                            onTap: () => setState(() => _paymentMethod = 'cash'),
                          ),
                        ),
                        const SizedBox(width: 8),
                        Expanded(
                          child: _PaymentOption(
                            label: '💳 Chuyển khoản',
                            value: 'transfer',
                            selected: _paymentMethod,
                            onTap: () => setState(() => _paymentMethod = 'transfer'),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 16),
              const Text(
                'DANH SÁCH MÓN HÀNG:',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 12, color: Colors.black54),
              ),
              const SizedBox(height: 8),
              // Items list
              ...cartItems.map((item) {
                final prod = item['product'] as Product;
                final qty = item['qty'] as int;
                return Padding(
                  padding: const EdgeInsets.symmetric(vertical: 4),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          '${prod.name} x$qty',
                          overflow: TextOverflow.ellipsis,
                          style: const TextStyle(fontSize: 13, color: Color(0xFF374151)),
                        ),
                      ),
                      Text(
                        '${(prod.price * qty).toLocaleString()}đ',
                        style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF1F2937)),
                      ),
                    ],
                  ),
                );
              }),
              const SizedBox(height: 8),
              const Text(
                '---------------------------------------------',
                style: TextStyle(color: Colors.grey, fontSize: 12),
                textAlign: TextAlign.center,
              ),
              const SizedBox(height: 8),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'TỔNG CỘNG:',
                    style: TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: Color(0xFF1F2937)),
                  ),
                  Text(
                    '${_totalPrice.toLocaleString()}đ',
                    style: const TextStyle(
                      fontWeight: FontWeight.bold,
                      fontSize: 18,
                      color: Color(0xFF6366F1),
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
        actionsPadding: const EdgeInsets.fromLTRB(16, 0, 16, 16),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx, false),
            child: const Text('Hủy', style: TextStyle(color: Colors.grey, fontWeight: FontWeight.bold)),
          ),
          ElevatedButton.icon(
            icon: const Icon(Icons.check_circle, size: 16),
            label: const Text('Xác nhận'),
            style: ElevatedButton.styleFrom(
              backgroundColor: const Color(0xFF10B981),
              foregroundColor: Colors.white,
              elevation: 0,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
            ),
            onPressed: () => Navigator.pop(ctx, true),
          ),
        ],
      ),
    );

    if (confirm != true || !mounted) return;
    await _processCheckout();
  }

  Future<void> _processCheckout() async {
    List<Map<String, dynamic>> items = [];
    _cart.forEach((productId, quantity) {
      final product = _availableProducts.firstWhere((p) => p.id == productId);
      items.add({
        'productId': productId,
        'productName': product.name,
        'quantity': quantity,
        'price': product.price,
        'subtotal': product.price * quantity,
      });
    });

    final orderData = {
      'orderNumber': 'ORD-${DateTime.now().millisecondsSinceEpoch}',
      'items': items,
      'total': _totalPrice,
      'status': 'completed',
      'paymentMethod': _paymentMethod,
    };

    final success = await FirebaseApiService.createOrder(orderData);

    if (!mounted) return;
    if (success) {
      setState(() => _cart.clear());
      _showReceiptSnackBar();
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('✗ Lỗi khi tạo đơn hàng!'), backgroundColor: Colors.red),
      );
    }
  }

  void _showReceiptSnackBar() {
    final payLabel = _paymentMethod == 'transfer' ? 'chuyển khoản' : 'tiền mặt';
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Row(
          children: [
            const Icon(Icons.check_circle, color: Colors.white),
            const SizedBox(width: 8),
            Text('✓ Thanh toán ${_totalPrice.toLocaleString()}đ bằng $payLabel thành công!'),
          ],
        ),
        backgroundColor: Colors.green,
        duration: const Duration(seconds: 3),
        action: SnackBarAction(
          label: 'OK',
          textColor: Colors.white,
          onPressed: () {},
        ),
      ),
    );
  }

  Widget _buildProductGrid() {
    return Column(
      children: [
        // Search bar
        Padding(
          padding: const EdgeInsets.all(12),
          child: TextField(
            decoration: InputDecoration(
              hintText: 'Tìm sản phẩm...',
              hintStyle: const TextStyle(fontSize: 14, color: Colors.grey),
              prefixIcon: const Icon(Icons.search, color: Color(0xFF6366F1)),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(16),
                borderSide: BorderSide.none,
              ),
              filled: true,
              fillColor: const Color(0xFFF3F4F6),
              contentPadding: const EdgeInsets.symmetric(vertical: 8, horizontal: 16),
            ),
            onChanged: (v) => setState(() => _searchText = v),
          ),
        ),
        Expanded(
          child: _isLoading
              ? const Center(child: CircularProgressIndicator())
              : _filteredProducts.isEmpty
                  ? const Center(child: Text('Không tìm thấy sản phẩm'))
                  : GridView.builder(
                      padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
                      gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
                        maxCrossAxisExtent: 200,
                        childAspectRatio: 0.85,
                        crossAxisSpacing: 12,
                        mainAxisSpacing: 12,
                      ),
                      itemCount: _filteredProducts.length,
                      itemBuilder: (context, index) {
                        final prod = _filteredProducts[index];
                        final inCart = _cart[prod.id] ?? 0;
                        final isOutOfStock = prod.quantity <= 0;
                        final isLowStock = prod.quantity <= prod.lowStockThreshold;
                        Color statusColor = Colors.green;
                        if (isOutOfStock) {
                          statusColor = Colors.red;
                        } else if (isLowStock) {
                          statusColor = Colors.orange;
                        }
                        return Container(
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(
                              color: inCart > 0 
                                  ? const Color(0xFF6366F1).withOpacity(0.5) 
                                  : Colors.grey.shade100,
                              width: inCart > 0 ? 2 : 1,
                            ),
                            boxShadow: [
                              BoxShadow(
                                color: inCart > 0 
                                    ? const Color(0xFF6366F1).withOpacity(0.06) 
                                    : Colors.black.withOpacity(0.03),
                                blurRadius: 10,
                                offset: const Offset(0, 4),
                              ),
                            ],
                          ),
                          child: InkWell(
                            onTap: isOutOfStock ? null : () => _addToCart(prod),
                            borderRadius: BorderRadius.circular(16),
                            child: Padding(
                              padding: const EdgeInsets.all(12),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Row(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Container(
                                        padding: const EdgeInsets.all(6),
                                        decoration: BoxDecoration(
                                          color: isOutOfStock 
                                              ? Colors.grey.shade100 
                                              : const Color(0xFF6366F1).withOpacity(0.08),
                                          borderRadius: BorderRadius.circular(10),
                                        ),
                                        child: Icon(
                                          Icons.fastfood_rounded,
                                          size: 16,
                                          color: isOutOfStock ? Colors.grey : const Color(0xFF6366F1),
                                        ),
                                      ),
                                      const SizedBox(width: 6),
                                      Expanded(
                                        child: Text(
                                          prod.name,
                                          maxLines: 2,
                                          overflow: TextOverflow.ellipsis,
                                          style: TextStyle(
                                            fontSize: 12.5,
                                            fontWeight: FontWeight.bold,
                                            color: isOutOfStock ? Colors.grey : const Color(0xFF1F2937),
                                          ),
                                        ),
                                      ),
                                    ],
                                  ),
                                  Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Row(
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          Text(
                                            '${prod.price.toLocaleString()}đ',
                                            style: TextStyle(
                                              fontSize: 14.5,
                                              fontWeight: FontWeight.bold,
                                              color: isOutOfStock ? Colors.grey : const Color(0xFF6366F1),
                                            ),
                                          ),
                                          if (inCart > 0)
                                            Container(
                                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                                              decoration: BoxDecoration(
                                                color: const Color(0xFF6366F1),
                                                borderRadius: BorderRadius.circular(10),
                                              ),
                                              child: Text(
                                                'x$inCart',
                                                style: const TextStyle(
                                                  color: Colors.white,
                                                  fontSize: 10,
                                                  fontWeight: FontWeight.bold,
                                                ),
                                              ),
                                            ),
                                        ],
                                      ),
                                      const SizedBox(height: 4),
                                      Row(
                                        children: [
                                          Container(
                                            width: 6,
                                            height: 6,
                                            decoration: BoxDecoration(
                                              shape: BoxShape.circle,
                                              color: statusColor,
                                            ),
                                          ),
                                          const SizedBox(width: 4),
                                          Text(
                                            isOutOfStock ? 'Hết hàng' : 'Kho: ${prod.quantity}',
                                            style: TextStyle(
                                              fontSize: 10.5,
                                              color: isOutOfStock ? Colors.red : Colors.grey.shade600,
                                              fontWeight: FontWeight.w500,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ),
                        );
                      },
                    ),
        ),
      ],
    );
  }

  Widget _buildCartPanel(bool isMobile) {
    return Container(
      width: isMobile ? double.infinity : 300,
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: isMobile ? [] : [const BoxShadow(color: Colors.black12, blurRadius: 10)],
      ),
      child: Column(
        children: [
          // Cart header (only desktop)
          if (!isMobile)
            Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
              ),
              width: double.infinity,
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('🛒 Giỏ hàng',
                    style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                  if (_cart.isNotEmpty)
                    GestureDetector(
                      onTap: () => setState(() => _cart.clear()),
                      child: const Text('Xóa tất cả',
                        style: TextStyle(color: Colors.white70, fontSize: 12, decoration: TextDecoration.underline)),
                    ),
                ],
              ),
            ),

          // Payment method toggle
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
            color: const Color(0xFFEEF2FF),
            child: Row(
              children: [
                const Text('Thanh toán:', style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: Color(0xFF4B5563))),
                const SizedBox(width: 8),
                Expanded(
                  child: SegmentedButton<String>(
                    segments: const [
                      ButtonSegment(value: 'cash', label: Text('Tiền mặt', style: TextStyle(fontSize: 11))),
                      ButtonSegment(value: 'transfer', label: Text('C/Khoản', style: TextStyle(fontSize: 11))),
                    ],
                    selected: {_paymentMethod},
                    onSelectionChanged: (v) => setState(() => _paymentMethod = v.first),
                    style: ButtonStyle(
                      textStyle: WidgetStateProperty.all(const TextStyle(fontSize: 11)),
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Cart items
          Expanded(
            child: _cart.isEmpty
                ? const Center(
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.shopping_cart_outlined, size: 48, color: Colors.grey),
                        const SizedBox(height: 8),
                        Text('Giỏ hàng trống', style: TextStyle(color: Colors.grey)),
                      ],
                    ),
                  )
                : ListView(
                    children: _cart.entries.map((entry) {
                      final prod = _availableProducts.firstWhere((p) => p.id == entry.key);
                      return ListTile(
                        dense: true,
                        title: Text(prod.name, style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600), overflow: TextOverflow.ellipsis),
                        subtitle: Text('${prod.price.toLocaleString()}đ × ${entry.value} = ${(prod.price * entry.value).toLocaleString()}đ',
                          style: const TextStyle(fontSize: 11)),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            IconButton(
                              icon: const Icon(Icons.remove_circle_outline, size: 18),
                              padding: EdgeInsets.zero,
                              constraints: const BoxConstraints(minWidth: 28, minHeight: 28),
                              onPressed: () => setState(() {
                                if (_cart[prod.id]! > 1) {
                                  _cart[prod.id] = _cart[prod.id]! - 1;
                                } else {
                                  _cart.remove(prod.id);
                                }
                              }),
                            ),
                            Text('${entry.value}', style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 13)),
                            IconButton(
                              icon: const Icon(Icons.add_circle_outline, size: 18),
                              padding: EdgeInsets.zero,
                              constraints: const BoxConstraints(minWidth: 28, minHeight: 28),
                              onPressed: () => _addToCart(prod),
                            ),
                          ],
                        ),
                      );
                    }).toList(),
                  ),
          ),

          // Total + Checkout
          Container(
            padding: const EdgeInsets.all(16),
            decoration: const BoxDecoration(
              border: Border(top: BorderSide(color: Colors.grey, width: 0.5)),
            ),
            child: Column(
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Text('TỔNG TIỀN', style: TextStyle(fontSize: 14, fontWeight: FontWeight.bold)),
                    Expanded(
                      child: Text('${_totalPrice.toLocaleString()}đ',
                        textAlign: TextAlign.right,
                        style: const TextStyle(fontSize: 20, color: Color(0xFF6366F1), fontWeight: FontWeight.bold),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  height: 48,
                  child: ElevatedButton.icon(
                    icon: const Icon(Icons.payment),
                    label: const Text('THANH TOÁN', style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold)),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF10B981),
                      foregroundColor: Colors.white,
                      elevation: 0,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                    onPressed: _cart.isEmpty ? null : () {
                      if (isMobile) Navigator.pop(context); // close bottom sheet
                      _showInvoiceDialog();
                    },
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showMobileCartSheet() {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        height: MediaQuery.of(context).size.height * 0.85,
        decoration: const BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Column(
          children: [
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: const BoxDecoration(
                gradient: LinearGradient(
                  colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
                borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text('🛒 Giỏ hàng của bạn', style: TextStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.bold)),
                  Row(
                    children: [
                      if (_cart.isNotEmpty)
                        TextButton(
                          onPressed: () {
                            setState(() => _cart.clear());
                            Navigator.pop(context);
                          },
                          child: const Text('Xóa tất cả', style: TextStyle(color: Colors.white70, fontSize: 12)),
                        ),
                      IconButton(
                        icon: const Icon(Icons.close, color: Colors.white),
                        onPressed: () => Navigator.pop(context),
                      ),
                    ],
                  )
                ],
              ),
            ),
            Expanded(child: _buildCartPanel(true)),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isMobile = MediaQuery.of(context).size.width < 800;

    return Scaffold(
      appBar: AppBar(
        title: const Text('🛒 Bán Hàng (POS)', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18)),
        actions: [
          if (_cart.isNotEmpty && !isMobile)
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
              child: Badge(
                label: Text('${_cart.length}'),
                backgroundColor: const Color(0xFF10B981),
                child: const Icon(Icons.shopping_cart),
              ),
            ),
        ],
        flexibleSpace: Container(
          decoration: const BoxDecoration(
            gradient: LinearGradient(
              colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
            ),
          ),
        ),
      ),
      body: isMobile
          ? _buildProductGrid()
          : Row(
              children: [
                Expanded(flex: 2, child: _buildProductGrid()),
                _buildCartPanel(false),
              ],
            ),
      bottomNavigationBar: isMobile && _cart.isNotEmpty
          ? SafeArea(
              child: Container(
                padding: const EdgeInsets.all(16),
                decoration: const BoxDecoration(
                  color: Colors.white,
                  boxShadow: [BoxShadow(color: Colors.black12, blurRadius: 10, offset: Offset(0, -2))],
                ),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Tổng (${_cart.length} món)', style: const TextStyle(fontSize: 13, color: Colors.grey)),
                          Text('${_totalPrice.toLocaleString()}đ', 
                            style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFF6366F1)),
                            overflow: TextOverflow.ellipsis,
                            maxLines: 1,
                          ),
                        ],
                      ),
                    ),
                    ElevatedButton.icon(
                      icon: const Icon(Icons.shopping_cart_checkout),
                      label: const Text('XEM GIỎ'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: const Color(0xFF6366F1),
                        foregroundColor: Colors.white,
                        elevation: 0,
                        padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                      ),
                      onPressed: _showMobileCartSheet,
                    ),
                  ],
                ),
              ),
            )
          : null,
    );
  }
}

// Extension để format số
extension IntFormat on int {
  String toLocaleString() {
    final s = toString();
    final result = StringBuffer();
    for (int i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 == 0) result.write('.');
      result.write(s[i]);
    }
    return result.toString();
  }
}

class _PaymentOption extends StatelessWidget {
  final String label, value, selected;
  final VoidCallback onTap;
  const _PaymentOption({required this.label, required this.value, required this.selected, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final isSelected = value == selected;
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFF6366F1) : Colors.white,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: isSelected ? const Color(0xFF6366F1) : Colors.grey.shade300, width: 1.5),
        ),
        child: Text(label,
          textAlign: TextAlign.center,
          style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: isSelected ? Colors.white : Colors.grey.shade700)),
      ),
    );
  }
}
