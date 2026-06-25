const { admin, db } = require('./config/firebase');

async function syncUsers() {
  try {
    const listUsersResult = await admin.auth().listUsers(1000);
    console.log(`Found ${listUsersResult.users.length} users in Firebase Auth.`);
    
    for (const userRecord of listUsersResult.users) {
      const uid = userRecord.uid;
      const email = userRecord.email;
      
      console.log(`Processing user: ${email} (${uid})`);
      
      const docRef = db.collection('users').doc(uid);
      const docSnapshot = await docRef.get();
      
      if (!docSnapshot.exists) {
        console.log(`- Document not found for ${uid}, creating...`);
        await docRef.set({
          uid: uid,
          email: email,
          name: userRecord.displayName || 'Demo User',
          phone: userRecord.phoneNumber || '0123456789',
          role: 'admin', // assigning admin or cashier for demo
          status: 'active',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        console.log(`- Created in Firestore`);
      } else {
        const data = docSnapshot.data();
        // check if data is messed up (like the 'Field: ...' keys)
        if (Object.keys(data).some(k => k.startsWith('Field:'))) {
           console.log(`- Found messy data for ${uid}, fixing...`);
           await docRef.set({
             uid: uid,
             email: email,
             name: 'Admin',
             phone: '0123456789',
             role: 'admin',
             status: 'active',
             createdAt: admin.firestore.FieldValue.serverTimestamp(),
           });
        } else {
           console.log(`- Document exists for ${uid} and looks OK.`);
        }
      }
    }
    
    console.log('Sync complete.');
  } catch (err) {
    console.error('Error syncing users:', err);
  }
}

syncUsers();
