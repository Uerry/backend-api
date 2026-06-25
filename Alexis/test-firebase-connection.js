#!/usr/bin/env node

/**
 * Firebase Connection Test Script
 * Usage: node test-firebase-connection.js
 * 
 * Kiểm tra kết nối Firebase từ Node.js
 */

const admin = require('firebase-admin');
require('dotenv').config();

console.log('\n');
console.log('╔════════════════════════════════════════════════════════╗');
console.log('║    🔍 FIREBASE CONNECTION TEST                         ║');
console.log('╚════════════════════════════════════════════════════════╝');
console.log('');

// Kiểm tra environment variables
console.log('1️⃣  CHECKING ENVIRONMENT VARIABLES');
console.log('─────────────────────────────────');

const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim();

if (!projectId) {
  console.log('❌ FIREBASE_PROJECT_ID: NOT SET');
} else {
  console.log(`✅ FIREBASE_PROJECT_ID: ${projectId}`);
}

if (!clientEmail) {
  console.log('❌ FIREBASE_CLIENT_EMAIL: NOT SET');
} else {
  console.log(`✅ FIREBASE_CLIENT_EMAIL: ${clientEmail.substring(0, 20)}...`);
}

if (!privateKey) {
  console.log('❌ FIREBASE_PRIVATE_KEY: NOT SET');
} else {
  console.log(`✅ FIREBASE_PRIVATE_KEY: ${privateKey.substring(0, 20)}...`);
}

console.log('');

// Kiểm tra Firebase Initialization
console.log('2️⃣  INITIALIZING FIREBASE ADMIN SDK');
console.log('───────────────────────────────────');

let db = null;

try {
  if (!projectId || !clientEmail || !privateKey) {
    console.log('❌ Missing credentials - skipping Firebase initialization');
    process.exit(1);
  }

  // Process private key
  let processedPrivateKey = privateKey;
  if (processedPrivateKey.startsWith('"') && processedPrivateKey.endsWith('"')) {
    processedPrivateKey = processedPrivateKey.slice(1, -1);
  }
  processedPrivateKey = processedPrivateKey.replace(/\\n/g, '\n');

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: processedPrivateKey,
    }),
  });

  db = admin.firestore();
  console.log('✅ Firebase Admin SDK initialized');
  console.log(`   Project: ${projectId}`);
} catch (e) {
  console.log(`❌ Firebase initialization failed: ${e.message}`);
  process.exit(1);
}

console.log('');

// Kiểm tra Firestore Connection
async function testFirestore() {
  console.log('3️⃣  TESTING FIRESTORE CONNECTION');
  console.log('────────────────────────────────');

  try {
    // Test read
    console.log('🔄 Testing Firestore read...');
    const testDoc = await db.collection('_health_check').limit(1).get();
    console.log(`✅ Firestore read: SUCCESS (${testDoc.size} documents)`);

    // Test collections
    console.log('');
    console.log('4️⃣  CHECKING COLLECTIONS');
    console.log('─────────────────────────');

    const collections = ['users', 'products', 'orders'];
    for (const collection of collections) {
      try {
        const snapshot = await db.collection(collection).limit(1).get();
        console.log(`✅ ${collection}: ${snapshot.size > 0 ? 'Has data' : 'Empty'}`);
      } catch (e) {
        console.log(`⚠️ ${collection}: ${e.message}`);
      }
    }

    console.log('');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║              ✅ ALL TESTS PASSED                       ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('Firebase connection is working correctly!');
    console.log('');

    process.exit(0);
  } catch (e) {
    console.log('');
    console.log('╔════════════════════════════════════════════════════════╗');
    console.log('║                  ❌ TESTS FAILED                       ║');
    console.log('╚════════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`Error: ${e.message}`);
    console.log('');
    console.log('🔧 TROUBLESHOOTING:');
    console.log('   • Check if .env file exists with correct credentials');
    console.log('   • Verify Firebase project ID is correct');
    console.log('   • Check Internet connection');
    console.log('   • Ensure Firebase credentials have Firestore access');
    console.log('');

    process.exit(1);
  }
}

// Run test
testFirestore().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
