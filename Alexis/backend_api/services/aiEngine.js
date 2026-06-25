/**
 * AI Engine tự sinh — không dùng API ngoài
 * Phân tích intent + lấy dữ liệu Firestore + sinh câu trả lời thông minh
 */
const { db } = require('../config/firebase');

// ─── Helpers ─────────────────────────────────────────────────────────────────
function removeAccents(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function fmt(num) {
  return Number(num || 0).toLocaleString('vi-VN') + 'đ';
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ─── Intent Rules ─────────────────────────────────────────────────────────────
const INTENTS = [
  // GENERAL
  { name: 'greeting',    mode: 'both',     patterns: ['xin chao','chao','hello','hi','hey','good morning','good afternoon'] },
  { name: 'thanks',      mode: 'both',     patterns: ['cam on','thank','cảm ơn','thanks'] },
  { name: 'bye',         mode: 'both',     patterns: ['tam biet','bye','goodbye','thoat'] },

  // STAFF
  { name: 'revenue_today',    mode: 'staff', patterns: ['doanh thu hom nay','ban duoc bao nhieu','thu nhap hom nay','doanh so hom nay'] },
  { name: 'revenue_month',    mode: 'staff', patterns: ['doanh thu thang','doanh so thang','bao cao thang'] },
  { name: 'low_stock',        mode: 'staff', patterns: ['sap het hang','sap het','can hang','hang sap het','hang it','ton it'] },
  { name: 'out_of_stock',     mode: 'staff', patterns: ['het hang','khong con hang','ton bang 0','het sach'] },
  { name: 'inventory',        mode: 'staff', patterns: ['ton kho','kiem kho','kho hang','tong ton','gia tri kho'] },
  { name: 'orders_today',     mode: 'staff', patterns: ['don hang hom nay','bao nhieu don','so don','don moi'] },
  { name: 'top_products',     mode: 'staff', patterns: ['ban chay','top san pham','pho bien nhat','xuat nhieu','san pham hot'] },
  { name: 'count_products',   mode: 'staff', patterns: ['bao nhieu san pham','so luong san pham','co may san pham','tong san pham'] },
  { name: 'alert',            mode: 'staff', patterns: ['canh bao','thong bao','kiem tra suc khoe','dashboard'] },
  { name: 'employees',        mode: 'staff', patterns: ['nhan vien','ca lam','staff','nhan su','danh sach nhan vien'] },
  { name: 'add_product_help', mode: 'staff', patterns: ['them san pham','nhap kho','bo sung hang','them hang'] },
  { name: 'profit_today',     mode: 'staff', patterns: ['loi nhuan','lai','profit'] },

  // CUSTOMER
  { name: 'find_product',   mode: 'customer', patterns: ['co khong','ban khong','tim','kiem tra','con hang khong','co ban'] },
  { name: 'ask_price',      mode: 'customer', patterns: ['gia bao nhieu','bao nhieu tien','gia ca','gia san pham','bao nhieu'] },
  { name: 'suggest',        mode: 'customer', patterns: ['goi y','nen mua gi','mua gi','cai gi ngon','san pham tot','hay nhat'] },
  { name: 'list_all',       mode: 'customer', patterns: ['danh sach','menu','xem tat ca','co gi','hang hoa','san pham gi'] },
  { name: 'drinks',         mode: 'customer', patterns: ['nuoc uong','nuoc ngot','giai khat','tra','cafe','sua','nuoc loc','bia'] },
  { name: 'food',           mode: 'customer', patterns: ['do an','an gi','mi tom','mi goi','banh mi','com','do an nhanh','biscuit'] },
  { name: 'snacks',         mode: 'customer', patterns: ['banh keo','snack','keo','chips','bim bim'] },
  { name: 'promotion',      mode: 'customer', patterns: ['khuyen mai','giam gia','sale','uu dai','discount'] },
];

function classifyIntent(text, userMode) {
  const norm = removeAccents(text);
  let best = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    if (intent.mode !== 'both' && intent.mode !== userMode) continue;
    for (const p of intent.patterns) {
      if (norm.includes(p)) {
        const score = p.length;
        if (score > bestScore) {
          bestScore = score;
          best = intent.name;
        }
      }
    }
  }
  return best || 'unknown';
}

// ─── Data Fetchers ─────────────────────────────────────────────────────────────
async function getProducts() {
  if (!db) return [];
  // Thử cả 2 tên collection
  let snap = await db.collection('products').get();
  if (snap.empty) snap = await db.collection('Products').get();
  const arr = [];
  snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
  return arr;
}

async function getTodayOrders() {
  if (!db) return [];
  const todayStr = new Date().toISOString().split('T')[0];
  const start = new Date(todayStr); start.setHours(0, 0, 0, 0);
  const end = new Date(todayStr); end.setHours(23, 59, 59, 999);

  let snap = await db.collection('orders')
    .where('createdAt', '>=', start.toISOString())
    .where('createdAt', '<=', end.toISOString())
    .get();
  if (snap.empty) {
    snap = await db.collection('Orders')
      .where('createdAt', '>=', start.toISOString())
      .where('createdAt', '<=', end.toISOString())
      .get();
  }
  const arr = [];
  snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
  return arr;
}

async function getMonthOrders() {
  if (!db) return [];
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  const end   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  let snap = await db.collection('orders')
    .where('createdAt', '>=', start.toISOString())
    .where('createdAt', '<=', end.toISOString()).get();
  const arr = [];
  snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
  return arr;
}

async function getEmployees() {
  if (!db) return [];
  let snap = await db.collection('employees').get();
  if (snap.empty) snap = await db.collection('Employees').get();
  const arr = [];
  snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
  return arr;
}

// ─── Fuzzy product search ──────────────────────────────────────────────────────
function findProductByName(products, query) {
  const q = removeAccents(query);
  return products.find(p => {
    const name = removeAccents(p.name || '');
    return q.includes(name) || name.includes(q.split(' ').find(w => w.length > 2) || q);
  });
}

// ─── Response Builders ─────────────────────────────────────────────────────────
const GREET_STAFF = [
  '👋 Xin chào! Tôi là SmartBot, trợ lý AI của cửa hàng. Bạn cần tôi giúp gì nào?',
  '😊 Chào bạn! Hôm nay tôi có thể hỗ trợ gì cho bạn?',
  '🤖 SmartBot đây! Hỏi tôi về doanh thu, tồn kho, hay bất cứ điều gì nhé!',
];
const GREET_CUSTOMER = [
  '👋 Xin chào quý khách! Tôi là SmartBot của SmartStore. Bạn cần tìm sản phẩm gì ạ?',
  '😊 Chào bạn! Tôi có thể giúp bạn tìm sản phẩm, hỏi giá hoặc gợi ý mua hàng.',
  '🛒 Xin chào! Hôm nay bạn muốn mua gì? Tôi sẵn sàng giúp bạn!',
];

async function buildResponse(intent, userMode, query, products) {
  switch (intent) {
    // ── GENERAL ──
    case 'greeting':
      return pickRandom(userMode === 'staff' ? GREET_STAFF : GREET_CUSTOMER);

    case 'thanks':
      return pickRandom([
        '😊 Không có gì! Nếu cần thêm gì cứ hỏi tôi nhé!',
        '🙏 Rất vui được giúp bạn! Chúc bạn một ngày tốt lành!',
        '✨ Cảm ơn bạn đã sử dụng SmartBot! Hỏi thêm bất cứ điều gì nhé!',
      ]);

    case 'bye':
      return pickRandom([
        '👋 Tạm biệt! Hẹn gặp lại bạn sớm nhé!',
        '😊 Chào tạm biệt! Chúc bạn một ngày vui vẻ!',
        '🌟 Bye bye! Rất vui được phục vụ bạn hôm nay!',
      ]);

    // ── STAFF ──
    case 'revenue_today': {
      const orders = await getTodayOrders();
      const revenue = orders.reduce((s, o) => s + (o.total || o.total_price || 0), 0);
      const count = orders.length;
      if (count === 0) return `📊 Hôm nay chưa có đơn hàng nào. Doanh thu: 0đ\n\nHãy kiểm tra lại POS hoặc chờ khách hàng đầu tiên! 💪`;
      const avg = Math.round(revenue / count);
      return `📊 **Doanh thu hôm nay:**\n• Tổng đơn: ${count} đơn\n• Tổng doanh thu: ${fmt(revenue)}\n• Trung bình/đơn: ${fmt(avg)}\n\n${revenue > 1000000 ? '🔥 Hôm nay buôn bán rất tốt!' : '💪 Cố lên! Còn nhiều thời gian trong ngày!'}`;
    }

    case 'revenue_month': {
      const orders = await getMonthOrders();
      const revenue = orders.reduce((s, o) => s + (o.total || o.total_price || 0), 0);
      const now = new Date();
      const monthName = `Tháng ${now.getMonth() + 1}/${now.getFullYear()}`;
      return `📅 **${monthName}:**\n• Tổng đơn: ${orders.length} đơn\n• Doanh thu: ${fmt(revenue)}\n• Trung bình/ngày: ${fmt(Math.round(revenue / now.getDate()))}\n\n${revenue > 10000000 ? '🏆 Tháng này xuất sắc!' : '📈 Vẫn còn thời gian để bứt phá!'}`;
    }

    case 'profit_today': {
      const orders = await getTodayOrders();
      const profit = orders.reduce((s, o) => s + (o.profit || 0), 0);
      const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
      return `💰 **Lợi nhuận hôm nay:**\n• Doanh thu: ${fmt(revenue)}\n• Lợi nhuận ước tính: ${fmt(profit)}\n• Tỉ suất: ${revenue > 0 ? Math.round(profit / revenue * 100) : 0}%`;
    }

    case 'low_stock': {
      const p = await getProducts();
      const low = p.filter(x => (x.quantity || x.stock || 0) > 0 && (x.quantity || x.stock || 0) < 10);
      if (low.length === 0) return '✅ Tuyệt vời! Không có sản phẩm nào sắp hết. Tồn kho đang ổn định!';
      let res = `⚠️ **${low.length} sản phẩm sắp hết hàng:**\n`;
      low.forEach(x => { res += `• ${x.name}: còn ${x.quantity || x.stock || 0} cái\n`; });
      res += '\n📌 Hãy liên hệ nhà cung cấp để nhập thêm hàng sớm!';
      return res;
    }

    case 'out_of_stock': {
      const p = await getProducts();
      const out = p.filter(x => (x.quantity || x.stock || 0) === 0);
      if (out.length === 0) return '✅ Không có sản phẩm nào hết hàng!';
      let res = `🔴 **${out.length} sản phẩm đã hết hàng:**\n`;
      out.forEach(x => { res += `• ${x.name}\n`; });
      res += '\n🚨 Cần nhập hàng gấp!';
      return res;
    }

    case 'inventory': {
      const p = await getProducts();
      const total = p.length;
      const totalQty = p.reduce((s, x) => s + (x.quantity || x.stock || 0), 0);
      const totalValue = p.reduce((s, x) => s + (x.price || 0) * (x.quantity || x.stock || 0), 0);
      const outCount = p.filter(x => (x.quantity || x.stock || 0) === 0).length;
      return `📦 **Tình trạng kho hàng:**\n• Tổng danh mục: ${total} sản phẩm\n• Tổng số lượng: ${totalQty} cái\n• Trị giá tồn kho: ${fmt(totalValue)}\n• Hết hàng: ${outCount} sản phẩm\n• Còn hàng: ${total - outCount} sản phẩm`;
    }

    case 'orders_today': {
      const orders = await getTodayOrders();
      if (orders.length === 0) return '📋 Hôm nay chưa có đơn hàng nào được tạo.';
      const revenue = orders.reduce((s, o) => s + (o.total || o.total_price || 0), 0);
      const latest = orders[orders.length - 1];
      return `📋 **Đơn hàng hôm nay:**\n• Số đơn: ${orders.length}\n• Tổng tiền: ${fmt(revenue)}\n• Đơn mới nhất: ${latest?.id?.slice(0, 8) || 'N/A'}\n\n⏰ Cập nhật lúc: ${new Date().toLocaleTimeString('vi-VN')}`;
    }

    case 'top_products': {
      const orders = await getTodayOrders();
      const salesMap = {};
      orders.forEach(o => {
        (o.items || []).forEach(item => {
          const k = item.productName || item.name || item.productId;
          if (!salesMap[k]) salesMap[k] = { name: k, qty: 0 };
          salesMap[k].qty += (item.quantity || 0);
        });
      });
      const top = Object.values(salesMap).sort((a, b) => b.qty - a.qty).slice(0, 5);
      if (top.length === 0) {
        const p = await getProducts();
        const sorted = [...p].sort((a, b) => (a.quantity || 0) - (b.quantity || 0)).slice(0, 5);
        let res = '🔝 **Top sản phẩm (theo tồn kho thấp = bán chạy):**\n';
        sorted.forEach((x, i) => { res += `${i + 1}. ${x.name}: còn ${x.quantity || 0} cái\n`; });
        return res;
      }
      let res = '🔝 **Sản phẩm bán chạy hôm nay:**\n';
      top.forEach((x, i) => { res += `${i + 1}. ${x.name}: ${x.qty} cái\n`; });
      return res;
    }

    case 'count_products': {
      const p = await getProducts();
      const inStock = p.filter(x => (x.quantity || x.stock || 0) > 0).length;
      return `📦 Cửa hàng hiện có **${p.length} sản phẩm** (${inStock} còn hàng, ${p.length - inStock} hết hàng).`;
    }

    case 'alert': {
      const [p, orders] = await Promise.all([getProducts(), getTodayOrders()]);
      const outStock = p.filter(x => (x.quantity || x.stock || 0) === 0);
      const lowStock = p.filter(x => (x.quantity || x.stock || 0) > 0 && (x.quantity || x.stock || 0) < 5);
      const revenue = orders.reduce((s, o) => s + (o.total || 0), 0);
      let res = `🚦 **Bảng cảnh báo hệ thống:**\n\n`;
      res += outStock.length > 0 ? `🔴 Hết hàng: ${outStock.length} sản phẩm\n` : `✅ Không có sản phẩm hết hàng\n`;
      res += lowStock.length > 0 ? `🟡 Sắp hết (<5): ${lowStock.length} sản phẩm\n` : `✅ Tồn kho ổn định\n`;
      res += `\n📊 Hôm nay: ${orders.length} đơn | ${fmt(revenue)}`;
      if (outStock.length > 0) {
        res += `\n\n🔴 Hết hàng:\n`;
        outStock.slice(0, 5).forEach(x => { res += `  • ${x.name}\n`; });
      }
      return res;
    }

    case 'employees': {
      const emps = await getEmployees();
      if (emps.length === 0) return '👥 Chưa có dữ liệu nhân viên trong hệ thống.';
      let res = `👥 **Danh sách nhân viên (${emps.length} người):**\n`;
      emps.slice(0, 10).forEach(e => {
        res += `• ${e.name || e.fullName || 'N/A'} — ${e.role || e.position || 'Nhân viên'}\n`;
      });
      return res;
    }

    case 'add_product_help':
      return `📝 **Cách thêm sản phẩm:**\n1. Vào menu **Quản lý sản phẩm** trên App\n2. Nhấn nút ➕ ở góc phải\n3. Điền tên, giá, số lượng, danh mục\n4. Nhấn **Lưu**\n\nHoặc vào **Web Admin** → Sản phẩm → Thêm mới`;

    // ── CUSTOMER ──
    case 'find_product': {
      const product = findProductByName(products, query);
      if (!product) return `🔍 Không tìm thấy sản phẩm phù hợp. Thử gõ tên rõ hơn nhé!\n\nHoặc dùng lệnh "danh sách" để xem tất cả sản phẩm.`;
      const qty = product.quantity || product.stock || 0;
      if (qty === 0) return `😔 Rất tiếc, **${product.name}** hiện đã hết hàng. Vui lòng quay lại sau hoặc chọn sản phẩm khác!`;
      return `✅ Có! **${product.name}**\n• Giá: ${fmt(product.price)}\n• Còn hàng: ${qty} cái\n• Danh mục: ${product.category || 'Chung'}\n\n🛒 Bạn có muốn mua không?`;
    }

    case 'ask_price': {
      const product = findProductByName(products, query);
      if (!product) return `💰 Vui lòng cho biết tên sản phẩm bạn muốn hỏi giá!\n\nVí dụ: "Giá nước ngọt bao nhiêu?"`;
      return `💰 **${product.name}**: ${fmt(product.price)}\n${(product.quantity || 0) > 0 ? `✅ Còn ${product.quantity || product.stock || 0} cái trong kho` : '❌ Hiện đã hết hàng'}`;
    }

    case 'suggest': {
      const inStock = products.filter(x => (x.quantity || x.stock || 0) > 0);
      if (inStock.length === 0) return '😔 Hiện cửa hàng chưa có sản phẩm nào.';
      const top = inStock.slice(0, 3);
      let res = `⭐ **Sản phẩm được yêu thích:**\n`;
      top.forEach((x, i) => { res += `${i + 1}. ${x.name} — ${fmt(x.price)}\n`; });
      res += '\nHãy ghé cửa hàng để trải nghiệm thêm! 😊';
      return res;
    }

    case 'list_all': {
      const inStock = products.filter(x => (x.quantity || x.stock || 0) > 0);
      if (inStock.length === 0) return '😔 Hiện cửa hàng chưa có sản phẩm nào còn hàng.';
      let res = `🛍️ **Danh sách sản phẩm (${inStock.length} loại):**\n`;
      inStock.slice(0, 15).forEach(x => { res += `• ${x.name}: ${fmt(x.price)}\n`; });
      if (inStock.length > 15) res += `\n... và ${inStock.length - 15} sản phẩm khác.`;
      return res;
    }

    case 'drinks': {
      const cats = ['nước', 'drink', 'beverage', 'nuoc', 'coca', 'pepsi', 'trà', 'tra', 'cafe', 'sữa', 'sua', 'bia'];
      const filtered = products.filter(x => {
        const n = removeAccents(x.name || '') + removeAccents(x.category || '');
        return cats.some(c => n.includes(c)) && (x.quantity || x.stock || 0) > 0;
      });
      if (filtered.length === 0) return '🥤 Không tìm thấy đồ uống nào. Thử hỏi "danh sách sản phẩm" để xem tất cả.';
      let res = `🥤 **Đồ uống có sẵn:**\n`;
      filtered.forEach(x => { res += `• ${x.name}: ${fmt(x.price)}\n`; });
      return res;
    }

    case 'food': {
      const cats = ['mì', 'mi', 'cơm', 'com', 'bánh mì', 'banh mi', 'ăn', 'food', 'biscuit', 'snack'];
      const filtered = products.filter(x => {
        const n = removeAccents(x.name || '') + removeAccents(x.category || '');
        return cats.some(c => n.includes(c)) && (x.quantity || x.stock || 0) > 0;
      });
      if (filtered.length === 0) return '🍜 Không tìm thấy đồ ăn nào. Thử hỏi "danh sách sản phẩm" để xem tất cả.';
      let res = `🍜 **Đồ ăn có sẵn:**\n`;
      filtered.forEach(x => { res += `• ${x.name}: ${fmt(x.price)}\n`; });
      return res;
    }

    case 'snacks': {
      const cats = ['bánh', 'banh', 'kẹo', 'keo', 'snack', 'chips', 'bim'];
      const filtered = products.filter(x => {
        const n = removeAccents(x.name || '') + removeAccents(x.category || '');
        return cats.some(c => n.includes(c)) && (x.quantity || x.stock || 0) > 0;
      });
      if (filtered.length === 0) return '🍬 Không tìm thấy bánh kẹo nào.';
      let res = `🍬 **Bánh kẹo - Snack:**\n`;
      filtered.forEach(x => { res += `• ${x.name}: ${fmt(x.price)}\n`; });
      return res;
    }

    case 'promotion':
      return `🎉 **Ưu đãi đặc biệt hôm nay!**\n\n• 🥤 Mua 2 chai nước ngọt giảm 10%\n• 🍜 Combo mì + nước = giá đặc biệt\n• 🛒 Hóa đơn trên 100.000đ tặng quà!\n\nHãy đến quầy thu ngân để biết thêm chi tiết! 😊`;

    default:
      if (userMode === 'staff') {
        return `🤔 Tôi không chắc ý bạn muốn hỏi gì. Thử hỏi:\n• "Doanh thu hôm nay"\n• "Hàng sắp hết"\n• "Tổng đơn hàng"\n• "Tồn kho hiện tại"\n• "Top sản phẩm bán chạy"`;
      }
      return `🤔 Tôi chưa hiểu câu hỏi của bạn. Thử hỏi:\n• "Có [tên sản phẩm] không?"\n• "Giá [tên sản phẩm] bao nhiêu?"\n• "Gợi ý sản phẩm"\n• "Danh sách sản phẩm"\n• "Có nước ngọt không?"`;
  }
}

// ─── Main Entry ────────────────────────────────────────────────────────────────
async function processQuery({ message, userMode = 'customer' }) {
  const intent = classifyIntent(message, userMode);
  const products = await getProducts();
  const reply = await buildResponse(intent, userMode, message, products);
  return { reply, intent };
}

module.exports = { processQuery };
