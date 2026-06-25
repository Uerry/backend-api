// Firestore REST API Service - Alternative when Admin SDK is not configured
// This allows webadmin to work directly with Firestore without backend dependency

import API_CONFIG from './api-config';

const FIRESTORE_API_URL = `https://firestore.googleapis.com/v1/projects/${API_CONFIG.FIRESTORE_PROJECT_ID}/databases/(default)/documents`;
const FIREBASE_WEB_API_KEY = API_CONFIG.FIRESTORE_API_KEY;

async function firestoreRequest(method, path, body = null) {
  try {
    const url = `${FIRESTORE_API_URL}${path}?key=${FIREBASE_WEB_API_KEY}`;
    
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    const response = await fetch(url, options);
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.error?.message || 'Firestore API Error');
    }
    
    return data;
  } catch (error) {
    console.error(`Firestore API Error [${method} ${path}]:`, error);
    throw error;
  }
}

// Convert Firestore Document to simple object
function docToObject(doc) {
  if (!doc.fields) return null;
  
  const obj = { id: doc.name.split('/').pop() };
  
  for (const [key, value] of Object.entries(doc.fields)) {
    if (value.stringValue) obj[key] = value.stringValue;
    else if (value.numberValue) obj[key] = Number(value.numberValue);
    else if (value.booleanValue) obj[key] = value.booleanValue;
    else if (value.arrayValue) obj[key] = value.arrayValue.values?.map(v => v.stringValue) || [];
    else if (value.timestampValue) obj[key] = value.timestampValue;
    else obj[key] = null;
  }
  
  return obj;
}

// Convert object to Firestore Document
function objToDoc(obj) {
  const fields = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (value === null) fields[key] = { nullValue: null };
    else if (typeof value === 'string') fields[key] = { stringValue: value };
    else if (typeof value === 'number') fields[key] = { numberValue: value.toString() };
    else if (typeof value === 'boolean') fields[key] = { booleanValue: value };
    else if (Array.isArray(value)) fields[key] = { arrayValue: { values: value.map(v => ({ stringValue: v })) } };
    else fields[key] = { stringValue: JSON.stringify(value) };
  }
  
  return { fields };
}

export const FirestoreRESTService = {
  // Handle generic requests
  handleRequest: async (endpoint, options = {}) => {
    // Parse endpoint to determine collection and operation
    const parts = endpoint.split('/').filter(Boolean);
    const collection = parts[0];
    const docId = parts[1];
    
    try {
      if (options.method === 'POST') {
        return await FirestoreRESTService.createDocument(collection, JSON.parse(options.body || '{}'));
      } else if (options.method === 'PUT') {
        return await FirestoreRESTService.updateDocument(collection, docId, JSON.parse(options.body || '{}'));
      } else if (options.method === 'DELETE') {
        await FirestoreRESTService.deleteDocument(collection, docId);
        return { message: 'Deleted successfully' };
      } else {
        // GET
        if (docId) {
          return await FirestoreRESTService.getDocument(collection, docId);
        } else {
          return await FirestoreRESTService.getDocuments(collection);
        }
      }
    } catch (error) {
      throw error;
    }
  },

  // Get all documents from collection
  getDocuments: async (collection) => {
    try {
      const response = await firestoreRequest('GET', `/${collection}`);
      return (response.documents || []).map(docToObject).filter(Boolean);
    } catch (error) {
      console.error('Get documents error:', error);
      return [];
    }
  },

  // Get single document
  getDocument: async (collection, docId) => {
    try {
      const response = await firestoreRequest('GET', `/${collection}/${docId}`);
      return docToObject(response);
    } catch (error) {
      console.error('Get document error:', error);
      throw error;
    }
  },

  // Create document
  createDocument: async (collection, data) => {
    try {
      const response = await firestoreRequest(
        'POST',
        `/${collection}`,
        objToDoc(data)
      );
      return { id: response.name.split('/').pop(), ...docToObject(response) };
    } catch (error) {
      console.error('Create document error:', error);
      throw error;
    }
  },

  // Update document
  updateDocument: async (collection, docId, data) => {
    try {
      const response = await firestoreRequest(
        'PATCH',
        `/${collection}/${docId}`,
        objToDoc(data)
      );
      return docToObject(response);
    } catch (error) {
      console.error('Update document error:', error);
      throw error;
    }
  },

  // Delete document
  deleteDocument: async (collection, docId) => {
    try {
      await firestoreRequest('DELETE', `/${collection}/${docId}`);
      return { success: true };
    } catch (error) {
      console.error('Delete document error:', error);
      throw error;
    }
  },

  // Products (legacy support)
  getProducts: async () => {
    return FirestoreRESTService.getDocuments('products');
  },

  createProduct: async (product) => {
    return FirestoreRESTService.createDocument('products', product);
  },

  updateProduct: async (id, product) => {
    return FirestoreRESTService.updateDocument('products', id, product);
  },

  deleteProduct: async (id) => {
    return FirestoreRESTService.deleteDocument('products', id);
  },
};
