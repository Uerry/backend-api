import 'package:flutter/material.dart';
import '../services/chatbot_service.dart';
import '../services/auth_service.dart';

class ChatbotScreen extends StatefulWidget {
  const ChatbotScreen({super.key});

  @override
  State<ChatbotScreen> createState() => _ChatbotScreenState();
}

class _ChatbotScreenState extends State<ChatbotScreen>
    with TickerProviderStateMixin {
  final TextEditingController _msgController = TextEditingController();
  final List<Map<String, dynamic>> _messages = [];
  bool _isTyping = false;
  final ScrollController _scrollController = ScrollController();
  String _userType = 'staff';
  bool _modeDetected = false;
  List<String> _quickReplies = [];

  // Animation controller cho typing dots
  late AnimationController _dotController;

  @override
  void initState() {
    super.initState();
    _dotController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    )..repeat();
    _detectUserType();
  }

  Future<void> _detectUserType() async {
    final currentUser = AuthService.getCurrentUser();
    if (currentUser == null) {
      _userType = 'customer';
    } else {
      final userData = await AuthService.getUserData(currentUser.uid);
      if (userData != null) {
        final role = userData['role'] ?? 'cashier';
        _userType = (role == 'admin' || role == 'cashier') ? 'staff' : 'customer';
      }
    }

    // Load suggestions từ backend
    final suggestions = await ChatbotService.getSuggestions(_userType);

    if (mounted) {
      setState(() {
        _modeDetected = true;
        _quickReplies = suggestions;
      });
      _addWelcomeMessage();
    }
  }

  void _addWelcomeMessage() {
    final msg = _userType == 'staff'
        ? '👋 Xin chào nhân viên! Tôi là **SmartBot AI** — trợ lý vận hành cửa hàng.\n\nTôi có thể giúp bạn:\n• 📊 Báo cáo doanh thu thời gian thực\n• ⚠️ Cảnh báo hàng sắp hết\n• 📦 Kiểm tra tồn kho\n• 🔝 Xem sản phẩm bán chạy\n• 📋 Thống kê đơn hàng\n\nHãy chọn gợi ý bên dưới hoặc tự hỏi!'
        : '👋 Xin chào quý khách! Tôi là **SmartBot** của SmartStore.\n\nTôi có thể giúp bạn:\n• 🔍 Tìm kiếm sản phẩm\n• 💰 Hỏi giá hàng hóa\n• ⭐ Gợi ý sản phẩm phổ biến\n• 📋 Xem danh sách hàng\n• 🥤 Tìm đồ uống / đồ ăn nhanh\n\nHãy hỏi tôi bất cứ điều gì!';

    setState(() {
      _messages.insert(0, {
        'text': msg,
        'isUser': false,
        'timestamp': DateTime.now(),
      });
    });
  }

  Future<void> _sendMessage([String? quickReply]) async {
    final text = (quickReply ?? _msgController.text).trim();
    if (text.isEmpty) return;

    setState(() {
      _messages.insert(0, {
        'text': text,
        'isUser': true,
        'timestamp': DateTime.now(),
      });
      _isTyping = true;
    });

    if (quickReply == null) _msgController.clear();
    _scrollToTop();

    // Delay giả lập AI đang xử lý
    await Future.delayed(const Duration(milliseconds: 800));

    String response;
    try {
      response = await ChatbotService.sendMessage(
        message: text,
        userMode: _userType,
      );
    } catch (e) {
      response = '⚠️ Xin lỗi, có lỗi xảy ra. Vui lòng thử lại sau.';
    }

    // Lưu lịch sử
    ChatbotService.saveMessage(
      message: text,
      response: response,
      userType: _userType,
    );

    if (mounted) {
      setState(() {
        _messages.insert(0, {
          'text': response,
          'isUser': false,
          'timestamp': DateTime.now(),
        });
        _isTyping = false;
      });
      _scrollToTop();
    }
  }

  void _scrollToTop() {
    Future.delayed(const Duration(milliseconds: 100), () {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          0,
          duration: const Duration(milliseconds: 300),
          curve: Curves.easeOut,
        );
      }
    });
  }

  void _toggleMode() {
    setState(() {
      _userType = _userType == 'staff' ? 'customer' : 'staff';
      _messages.clear();
      _quickReplies = [];
    });
    ChatbotService.getSuggestions(_userType).then((s) {
      if (mounted) setState(() => _quickReplies = s);
    });
    _addWelcomeMessage();
  }

  void _clearChat() {
    setState(() => _messages.clear());
    _addWelcomeMessage();
  }

  @override
  void dispose() {
    _dotController.dispose();
    _msgController.dispose();
    _scrollController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: _buildAppBar(),
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [Color(0xFFEEF2FF), Color(0xFFF3F4F6)],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: Column(
          children: [
            // Status bar
            _buildStatusBar(),
            // Messages
            Expanded(
              child: _messages.isEmpty && !_modeDetected
                  ? const Center(child: CircularProgressIndicator())
                  : ListView.builder(
                      controller: _scrollController,
                      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
                      reverse: true,
                      itemCount: _messages.length + (_isTyping ? 1 : 0),
                      itemBuilder: (ctx, i) {
                        if (i == 0 && _isTyping) return _buildTypingIndicator();
                        final idx = _isTyping ? i - 1 : i;
                        final msg = _messages[idx];
                        return _buildBubble(
                          msg['text'] as String,
                          isUser: msg['isUser'] as bool,
                          timestamp: msg['timestamp'] as DateTime,
                        );
                      },
                    ),
            ),

            // Quick replies
            if (!_isTyping && _quickReplies.isNotEmpty) _buildQuickReplies(),

            // Input box
            _buildInputBox(),
          ],
        ),
      ),
    );
  }

  PreferredSizeWidget _buildAppBar() {
    return AppBar(
      title: Row(
        children: [
          Container(
            padding: const EdgeInsets.all(7),
            decoration: BoxDecoration(
              color: Colors.white.withOpacity(0.2),
              shape: BoxShape.circle,
            ),
            child: const Icon(Icons.smart_toy_rounded, color: Colors.white, size: 22),
          ),
          const SizedBox(width: 10),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(
                'SmartBot AI',
                style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16, color: Colors.white),
              ),
              Text(
                _userType == 'staff' ? '🟢 Chế độ Nhân viên' : '🟡 Chế độ Khách hàng',
                style: const TextStyle(fontSize: 11, color: Colors.white70),
              ),
            ],
          ),
        ],
      ),
      flexibleSpace: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
          ),
        ),
      ),
      foregroundColor: Colors.white,
      elevation: 0,
      actions: [
        IconButton(
          tooltip: 'Xoá lịch sử',
          icon: const Icon(Icons.delete_sweep_rounded, color: Colors.white),
          onPressed: _clearChat,
        ),
        Container(
          margin: const EdgeInsets.only(right: 8),
          child: TextButton.icon(
            onPressed: _toggleMode,
            icon: Icon(
              _userType == 'staff' ? Icons.person_rounded : Icons.badge_rounded,
              color: Colors.white,
              size: 16,
            ),
            label: Text(
              _userType == 'staff' ? 'Khách' : 'NV',
              style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold),
            ),
            style: TextButton.styleFrom(
              backgroundColor: Colors.white.withOpacity(0.2),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildStatusBar() {
    return Container(
      decoration: const BoxDecoration(
        color: Color(0xFFEEF2FF),
        border: Border(bottom: BorderSide(color: Color(0xFFE2E8F0), width: 1)),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
      child: Row(
        children: [
          const Icon(Icons.circle, color: Color(0xFF10B981), size: 8),
          const SizedBox(width: 6),
          Text(
            _userType == 'staff'
                ? 'AI đang kết nối dữ liệu cửa hàng thời gian thực'
                : 'AI đang sẵn sàng hỗ trợ mua sắm',
            style: const TextStyle(color: Color(0xFF4B5563), fontSize: 11, fontWeight: FontWeight.w500),
          ),
        ],
      ),
    );
  }

  Widget _buildQuickReplies() {
    return Container(
      color: Colors.transparent,
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        physics: const BouncingScrollPhysics(),
        child: Row(
          children: _quickReplies.map((reply) {
            return Padding(
              padding: const EdgeInsets.only(right: 8),
              child: ActionChip(
                label: Text(
                  reply, 
                  style: const TextStyle(
                    fontSize: 12, 
                    fontWeight: FontWeight.w600, 
                    color: Color(0xFF6366F1),
                  ),
                ),
                backgroundColor: const Color(0xFFEEF2FF),
                elevation: 0,
                shadowColor: Colors.transparent,
                side: const BorderSide(color: Color(0xFF818CF8), width: 1),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
                onPressed: () => _sendMessage(reply),
              ),
            );
          }).toList(),
        ),
      ),
    );
  }

  Widget _buildInputBox() {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white,
        boxShadow: [
          BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 10, offset: const Offset(0, -2)),
        ],
      ),
      child: SafeArea(
        child: Row(
          children: [
            Expanded(
              child: TextField(
                controller: _msgController,
                textInputAction: TextInputAction.send,
                onSubmitted: (_) => _sendMessage(),
                maxLines: null,
                decoration: InputDecoration(
                  hintText: _userType == 'staff'
                      ? 'Hỏi về doanh thu, tồn kho, nhân viên...'
                      : 'Tìm sản phẩm, hỏi giá, gợi ý...',
                  hintStyle: const TextStyle(fontSize: 14, color: Colors.grey),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(24),
                    borderSide: BorderSide.none,
                  ),
                  filled: true,
                  fillColor: const Color(0xFFF3F4F6),
                  contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
                  isDense: true,
                ),
              ),
            ),
            const SizedBox(width: 8),
            Material(
              color: const Color(0xFF6366F1),
              borderRadius: BorderRadius.circular(24),
              child: InkWell(
                onTap: () => _sendMessage(),
                borderRadius: BorderRadius.circular(24),
                child: const Padding(
                  padding: EdgeInsets.all(11),
                  child: Icon(Icons.send_rounded, color: Colors.white, size: 20),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildTypingIndicator() {
    return Align(
      alignment: Alignment.centerLeft,
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 14),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: const BorderRadius.only(
            topLeft: Radius.circular(20),
            topRight: Radius.circular(20),
            bottomRight: Radius.circular(20),
          ),
          boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 8)],
          border: Border.all(color: Colors.grey.shade100),
        ),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('SmartBot đang soạn tin ', style: TextStyle(fontSize: 12, color: Colors.grey)),
            ...List.generate(3, (i) => AnimatedBuilder(
              animation: _dotController,
              builder: (_, __) {
                final offset = ((_dotController.value * 3 - i) % 1.0);
                final opacity = offset < 0.5 ? offset * 2 : (1 - offset) * 2;
                return Container(
                  margin: const EdgeInsets.symmetric(horizontal: 2),
                  width: 6,
                  height: 6,
                  decoration: BoxDecoration(
                    color: Color.fromRGBO(99, 102, 241, opacity.clamp(0.2, 1.0)),
                    shape: BoxShape.circle,
                  ),
                );
              },
            )),
          ],
        ),
      ),
    );
  }

  Widget _buildBubble(String text, {required bool isUser, required DateTime timestamp}) {
    return Align(
      alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
      child: Column(
        crossAxisAlignment: isUser ? CrossAxisAlignment.end : CrossAxisAlignment.start,
        children: [
          if (!isUser)
            Padding(
              padding: const EdgeInsets.only(left: 4, bottom: 4),
              child: Row(
                children: [
                  Container(
                    width: 24,
                    height: 24,
                    decoration: const BoxDecoration(
                      gradient: LinearGradient(colors: [Color(0xFF6366F1), Color(0xFF4F46E5)]),
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(Icons.smart_toy_rounded, color: Colors.white, size: 14),
                  ),
                  const SizedBox(width: 6),
                  const Text('SmartBot', style: TextStyle(fontSize: 11, color: Colors.grey, fontWeight: FontWeight.bold)),
                ],
              ),
            ),
          Container(
            margin: const EdgeInsets.only(bottom: 4),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
            constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.80),
            decoration: BoxDecoration(
              gradient: isUser
                  ? const LinearGradient(
                      colors: [Color(0xFF6366F1), Color(0xFF4F46E5)],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    )
                  : null,
              color: isUser ? null : Colors.white,
              borderRadius: BorderRadius.only(
                topLeft: const Radius.circular(20),
                topRight: const Radius.circular(20),
                bottomLeft: Radius.circular(isUser ? 20 : 4),
                bottomRight: Radius.circular(isUser ? 4 : 20),
              ),
              boxShadow: [
                BoxShadow(
                  color: isUser
                      ? const Color(0xFF6366F1).withOpacity(0.12)
                      : Colors.black.withOpacity(0.04),
                  blurRadius: 10,
                  offset: const Offset(0, 3),
                ),
              ],
              border: isUser ? null : Border.all(color: Colors.grey.shade100, width: 1),
            ),
            child: Text(
              text,
              style: TextStyle(
                color: isUser ? Colors.white : const Color(0xFF1F2937),
                fontSize: 14.5,
                height: 1.5,
              ),
            ),
          ),
          Padding(
            padding: EdgeInsets.only(bottom: 12, left: isUser ? 0 : 8, right: isUser ? 8 : 0),
            child: Text(
              '${timestamp.hour.toString().padLeft(2, '0')}:${timestamp.minute.toString().padLeft(2, '0')}',
              style: const TextStyle(fontSize: 10, color: Colors.grey),
            ),
          ),
        ],
      ),
    );
  }
}
