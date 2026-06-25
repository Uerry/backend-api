#!/usr/bin/env node

/**
 * Firebase Setup Helper
 * Hỗ trợ convert Firebase Service Account JSON → .env format
 * 
 * Cách dùng:
 *   node setup-firebase.js <path-to-firebase-json>
 *   
 * Ví dụ:
 *   node setup-firebase.js ./serviceAccountKey.json
 */

const fs = require('fs');
const path = require('path');

function setupFirebase() {
  console.log('\n🔧 Firebase Admin SDK Setup Helper\n');
  
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    printInstructions();
    return;
  }
  
  const jsonFilePath = args[0];
  
  // Kiểm tra file tồn tại
  if (!fs.existsSync(jsonFilePath)) {
    console.error(`❌ File không tồn tại: ${jsonFilePath}\n`);
    process.exit(1);
  }
  
  try {
    // Đọc file JSON
    const serviceAccount = JSON.parse(fs.readFileSync(jsonFilePath, 'utf8'));
    
    // Validate JSON có đủ field
    if (!serviceAccount.project_id || !serviceAccount.client_email || !serviceAccount.private_key) {
      console.error('❌ File JSON không có đủ thông tin Firebase Service Account\n');
      console.error('Required fields: project_id, client_email, private_key\n');
      process.exit(1);
    }
    
    // Tạo nội dung .env
    const envContent = `PORT=5000

# Firebase Admin SDK Configuration
# Generated from: ${path.basename(jsonFilePath)}
# Generated at: ${new Date().toISOString()}

FIREBASE_PROJECT_ID=${serviceAccount.project_id}
FIREBASE_CLIENT_EMAIL=${serviceAccount.client_email}
FIREBASE_PRIVATE_KEY=${JSON.stringify(serviceAccount.private_key)}

# Optional
GEMINI_API_KEY=your_gemini_api_key
`;

    // Ghi vào file .env
    const envFilePath = path.join(__dirname, '.env');
    
    if (fs.existsSync(envFilePath)) {
      console.warn(`⚠️  File .env đã tồn tại: ${envFilePath}`);
      console.log('   Thay thế? (y/n): ');
      
      // Non-interactive mode - backup cũ
      const backupPath = envFilePath + '.backup.' + Date.now();
      fs.copyFileSync(envFilePath, backupPath);
      console.log(`✅ Backup lưu tại: ${backupPath}`);
    }
    
    fs.writeFileSync(envFilePath, envContent);
    console.log('✅ File .env đã được tạo thành công!\n');
    console.log(`📍 Location: ${envFilePath}\n`);
    
    // Hiển thị thông tin
    console.log('📊 Thông tin Firebase được cấu hình:');
    console.log(`   Project ID: ${serviceAccount.project_id}`);
    console.log(`   Client Email: ${serviceAccount.client_email}`);
    console.log(`   Private Key: ${serviceAccount.private_key.substring(0, 50)}...\n`);
    
    console.log('🚀 Tiếp theo:');
    console.log('   1. Chạy: node server.js');
    console.log('   2. Kiểm tra log có "✅ Firebase Admin SDK đã được khởi tạo"');
    console.log('   3. Web Admin có thể thêm sản phẩm bình thường\n');
    
  } catch (error) {
    console.error(`❌ Lỗi: ${error.message}\n`);
    process.exit(1);
  }
}

function printInstructions() {
  console.log('📖 Firebase Setup Helper\n');
  console.log('Hướng dẫn lấy Firebase Service Account Key:\n');
  
  console.log('1️⃣  Mở: https://console.firebase.google.com');
  console.log('2️⃣  Chọn project: appez1');
  console.log('3️⃣  Vào: Project Settings (⚙️ icon) → Service Accounts');
  console.log('4️⃣  Click: "Generate New Private Key"');
  console.log('5️⃣  File JSON sẽ tự động tải xuống\n');
  
  console.log('Sau đó, chạy script này:');
  console.log('   node setup-firebase.js <đường-dẫn-đến-file.json>\n');
  
  console.log('Ví dụ:');
  console.log('   node setup-firebase.js ./Downloads/appez1-firebase-adminsdk-xxxxx-yyyyyyy.json');
  console.log('   node setup-firebase.js C:\\Users\\YourName\\Downloads\\serviceAccountKey.json\n');
  
  console.log('✅ Script sẽ tự động tạo file .env từ file JSON này\n');
}

// Chạy
setupFirebase();
