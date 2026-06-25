import API_CONFIG from './api-config';
import { FirestoreRESTService } from './firestore-rest';

const API_URL = API_CONFIG.BACKEND_URL;
let useFirestoreREST = API_CONFIG.MODE === 'firestore-rest';

async function fetchWrapper(endpoint, options = {}) {
  // If configured to use Firestore REST or backend fails, try Firestore REST
  if (useFirestoreREST) {
    return FirestoreRESTService.handleRequest(endpoint, options);
  }
  
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || data.error || 'Lỗi kết nối từ phía Server');
    }
    return data;
  } catch (error) {
    console.warn(`Backend API Error [${endpoint}]:`, error.message);
    console.warn('🔄 Switching to Firestore REST API...');
    
    // Fallback to Firestore REST
    useFirestoreREST = true;
    return FirestoreRESTService.handleRequest(endpoint, options);
  }
}

export const ProductService = {
  getProducts: () => fetchWrapper('/products'),
  createProduct: (product) => fetchWrapper('/products', { method: 'POST', body: JSON.stringify(product) }),
  updateProduct: (id, product) => fetchWrapper(`/products/${id}`, { method: 'PUT', body: JSON.stringify(product) }),
  deleteProduct: (id) => fetchWrapper(`/products/${id}`, { method: 'DELETE' }),
};

export const OrderService = {
  getOrders: () => fetchWrapper('/orders'),
  createOrder: (order) => fetchWrapper('/orders', { method: 'POST', body: JSON.stringify(order) }),
  getOrdersByDate: (date) => fetchWrapper(`/orders/daily?date=${date}`),
};

export const ChatbotService = {
  askChatbot: (message, chatMode = 'staff') =>
    fetchWrapper('/chatbot', { method: 'POST', body: JSON.stringify({ message, chatMode }) }),
};

export const ReportService = {
  getSummary: () => fetchWrapper('/reports/summary'),
  getDailyReport: (date) => fetchWrapper(`/reports/daily?date=${date}`),
  getMonthlyReport: (year, month) => fetchWrapper(`/reports/monthly?year=${year}&month=${month}`),
  getTopProducts: (limit = 5, days = 30) => fetchWrapper(`/reports/top-products?limit=${limit}&days=${days}`),
  getRevenueChart: (days = 7) => fetchWrapper(`/reports/revenue-chart?days=${days}`),
};

export const EmployeeService = {
  getEmployees: () => fetchWrapper('/employees'),
  createEmployee: (emp) => fetchWrapper('/employees', { method: 'POST', body: JSON.stringify(emp) }),
  updateEmployee: (id, data) => fetchWrapper(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteEmployee: (id) => fetchWrapper(`/employees/${id}`, { method: 'DELETE' }),
  resetPassword: (id) => fetchWrapper(`/employees/${id}/reset-password`, { method: 'PUT', body: JSON.stringify({}) }),
};
