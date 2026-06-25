const admin = require('firebase-admin');
require('dotenv').config();

let db = null;
let isAdminSDKInitialized = false;

try {
  // Lấy thông tin từ .env
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  let privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();
  
  // Xử lý private key format
  if (privateKey) {
    // Nếu private key là chuỗi literal có dấu ngoặc kép, loại bỏ
    if (privateKey.startsWith('"') && privateKey.endsWith('"')) {
      privateKey = privateKey.slice(1, -1);
    }
    
    // Replace `\n` string (2 ký tự) thành newline thực tế
    privateKey = privateKey.replace(/\\n/g, '\n');
  }

  // Kiểm tra xem đã có đủ field hay chưa
  if (projectId && clientEmail && privateKey && privateKey.includes('PRIVATE KEY')) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId,
          clientEmail,
          privateKey
        })
      });
      db = admin.firestore();
      isAdminSDKInitialized = true;
      console.log('✅ Firebase Admin SDK đã được khởi tạo thành công.');
      console.log(`   Project: ${projectId}`);
      console.log(`   Email: ${clientEmail}`);
    } catch (initError) {
      console.error('❌ Lỗi khi khởi tạo Firebase:', initError.message);
      console.warn('\n💡 Gợi ý khắc phục:');
      console.warn('   1. Kiểm tra FIREBASE_PRIVATE_KEY có format đúng?');
      console.warn('   2. Private key phải bắt đầu với -----BEGIN PRIVATE KEY-----');
      console.warn('   3. Phải kết thúc với -----END PRIVATE KEY-----');
      console.warn('   4. Tất cả \\n phải là ký tự newline thực tế, không phải chuỗi "\\n"');
    }
  } else {
    console.warn('\n⚠️ CẢNH BÁO: THIẾU HOẶC SAI FIREBASE CREDENTIALS');
    console.warn('\n📝 Hướng dẫn lấy Firebase Service Account Key:\n');
    console.warn('1️⃣  Mở: https://console.firebase.google.com');
    console.warn('2️⃣  Chọn project: appez1');
    console.warn('3️⃣  Vào: Project Settings (⚙️ icon) → Service Accounts');
    console.warn('4️⃣  Click: Generate New Private Key (tải file JSON)');
    console.warn('\n5️⃣  Mở file JSON và copy các giá trị vào .env:\n');
    console.warn('   FIREBASE_PROJECT_ID = project_id');
    console.warn('   FIREBASE_CLIENT_EMAIL = client_email');
    console.warn('   FIREBASE_PRIVATE_KEY = private_key (nguyên bản từ JSON)\n');
    console.warn('📌 LƯU Ý QUAN TRỌNG:');
    console.warn('   - Copy nguyên bản private_key từ JSON file');
    console.warn('   - Không sửa đổi bất cứ gì');
    console.warn('   - Chuỗi sẽ chứa "\\n" (2 ký tự backslash-n)');
    console.warn('   - Các newline sẽ tự động được xử lý\n');
  }

} catch (error) {
  console.error('❌ Lỗi khi khởi tạo Firebase:', error.message);
}

const getDb = () => db;
const isInitialized = () => isAdminSDKInitialized;

module.exports = { 
  admin, 
  db,
  getDb,
  isInitialized,
  isAdminSDKInitialized 
};
