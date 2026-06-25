const { admin, db } = require('./config/firebase');

async function testFirestore() {
  try {
    const snapshot = await db.collection('users').get();
    if (snapshot.empty) {
      console.log('No matching documents in users collection.');
      return;
    }  

    snapshot.forEach(doc => {
      console.log(doc.id, '=>', doc.data());
    });
  } catch (err) {
    console.log('Error getting documents', err);
  }
}

testFirestore();
