# 🔌 API Reference & Network Diagram

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                          PRESENTATION LAYER                                 │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │                                                                      │  │
│  │  ┌─────────────────┐              ┌──────────────────┐             │  │
│  │  │  Flutter Mobile │              │  React Web Admin │             │  │
│  │  │   (Port varies) │              │   (Port 5173)    │             │  │
│  │  │   - POS System  │              │  - Dashboard     │             │  │
│  │  │   - Inventory   │              │  - Products      │             │  │
│  │  │   - Orders      │              │  - Orders        │             │  │
│  │  │   - Reports     │              │  - Reports       │             │  │
│  │  └────────┬────────┘              └────────┬─────────┘             │  │
│  │           │                               │                       │  │
│  └───────────┼───────────────────────────────┼─────────────────────┘  │
│              │           HTTP REST           │                        │
│              └───────────────┬───────────────┘                        │
│                              │                                        │
├──────────────────────────────┼────────────────────────────────────────┤
│                    API LAYER (Port 5000)                              │
│  ┌────────────────────────────▼──────────────────────────────────┐   │
│  │                                                               │   │
│  │              Node.js + Express Server                        │   │
│  │                                                               │   │
│  │  ┌────────────────────────────────────────────────────────┐  │   │
│  │  │                   Routes                              │  │   │
│  │  ├────────────────────────────────────────────────────────┤  │   │
│  │  │  /api/products    → GET, POST, PUT, DELETE           │  │   │
│  │  │  /api/orders      → GET, POST                         │  │   │
│  │  │  /api/orders/daily → GET (with date filter)          │  │   │
│  │  │  /api/chatbot     → POST (AI responses)              │  │   │
│  │  │  /api/reports/*   → GET (analytics data)             │  │   │
│  │  │  /api/employees   → GET, POST, PUT, DELETE           │  │   │
│  │  └────────────────────────────────────────────────────────┘  │   │
│  │                           │                                   │   │
│  │  ┌────────────────────────▼─────────────────────────────┐   │   │
│  │  │            Controllers & Business Logic              │   │   │
│  │  ├────────────────────────────────────────────────────────┤   │   │
│  │  │  • productController.js                              │   │   │
│  │  │  • orderController.js                                │   │   │
│  │  │  • chatbotController.js                              │   │   │
│  │  │  • reportController.js                               │   │   │
│  │  │  • employeeController.js                             │   │   │
│  │  └────────────────────────────────────────────────────────┘   │   │
│  │                           │                                   │   │
│  └───────────────────────────┼───────────────────────────────────┘   │
│                              │                                       │
├──────────────────────────────┼───────────────────────────────────────┤
│                   DATABASE LAYER                                     │
│  ┌────────────────────────────▼──────────────────────────────────┐  │
│  │                                                               │  │
│  │         Firebase Admin SDK (Node.js)                         │  │
│  │                    ↓                                          │  │
│  │         Google Cloud Firestore                               │  │
│  │         Project: appez1                                      │  │
│  │                                                               │  │
│  │  Collections:                                                │  │
│  │  ├─ products          (Inventory)                            │  │
│  │  ├─ orders            (Transactions)                         │  │
│  │  ├─ employees         (Staff)                                │  │
│  │  ├─ reports           (Analytics)                            │  │
│  │  └─ ...other          (Future collections)                   │  │
│  │                                                               │  │
│  └───────────────────────────────────────────────────────────────┘  │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Request Flow Diagram

```
CLIENT REQUEST:
  User Action (Web/Mobile)
         ↓
  Frontend Service Layer
    (api.js / api_service.dart)
         ↓
  HTTP Request with Headers:
    {
      "Content-Type": "application/json",
      "Authorization": "..." (if needed),
      "body": { ... data ... }
    }
         ↓
EXPRESS ROUTER:
  Matches URL pattern: /api/products, /api/orders, etc.
         ↓
CONTROLLER FUNCTION:
  Receives request parameters
  Validates input data
         ↓
FIREBASE ADMIN SDK:
  Connect to Firestore
  Query/Update database
         ↓
RESPONSE:
  Format response: { data: [...], message: "..." }
  HTTP Status: 200, 201, 400, 500, etc.
         ↓
FRONTEND RECEIVES:
  JSON response
  Update UI
  Display to user
```

---

## API Endpoints Map

### 📦 Products Endpoint
```
Base URL: http://localhost:5000/api/products

GET /
  Description: Get all products
  Response: [{ id, name, price, quantity, category, cost_price, ... }]
  
POST /
  Description: Create new product
  Body: { name, price, quantity, category, cost_price, ... }
  Response: { id, message, product }
  
GET /:id
  Description: Get specific product
  URL Params: id (product ID)
  Response: { id, name, price, quantity, ... }
  
PUT /:id
  Description: Update product
  URL Params: id (product ID)
  Body: { name, price, quantity, ... } (partial update OK)
  Response: { message, ... }
  
DELETE /:id
  Description: Delete product
  URL Params: id (product ID)
  Response: { message: "Đã xóa sản phẩm" }
```

### 📋 Orders Endpoint
```
Base URL: http://localhost:5000/api/orders

GET /
  Description: Get all orders
  Query Params: (none)
  Response: [{ id, orderNumber, items, total, status, createdAt, ... }]
  
POST /
  Description: Create new order
  Body: {
    items: [
      { productId, productName, quantity, price, subtotal },
      ...
    ],
    total,
    paymentMethod,
    staffId,
    orderNumber (optional)
  }
  Response: { message, orderId, profit }
  
GET /daily
  Description: Get orders by date
  Query Params: date=YYYY-MM-DD
  Response: [{ id, orderNumber, items, total, ... }]
  
GET /search
  Description: Search orders (alias for daily)
  Query Params: date=YYYY-MM-DD
  Response: Same as GET /daily
```

### 💬 Chatbot Endpoint
```
Base URL: http://localhost:5000/api/chatbot

POST /
  Description: Ask AI chatbot question
  Body: { message: "Your question", chatMode: "staff" }
  Response: { reply: "AI generated answer" }
  
  Features:
  - Real-time inventory context
  - Revenue information
  - Product availability
  - Smart recommendations
```

### 📊 Reports Endpoint
```
Base URL: http://localhost:5000/api/reports

GET /summary
  Description: Dashboard summary
  Response: {
    date, revenue, profit, totalOrders,
    topProducts, orders
  }
  
GET /daily
  Query Params: date=YYYY-MM-DD
  Response: {
    date, revenue, profit, totalOrders,
    topProducts: [{ productId, productName, quantity, revenue }],
    orders: [...]
  }
  
GET /monthly
  Query Params: year=YYYY, month=MM
  Response: {
    year, month, revenue, profit,
    topProducts, weeklyBreakdown: [...]
  }
  
GET /top-products
  Query Params: limit=5, days=30
  Response: [{ productId, productName, quantity, revenue }]
  
GET /revenue-chart
  Query Params: days=7
  Response: [{ date, revenue, profit, orders }]
```

### 👥 Employees Endpoint
```
Base URL: http://localhost:5000/api/employees

GET /
  Description: Get all employees
  Response: [{ id, name, email, role, salary, ... }]
  
POST /
  Description: Create new employee
  Body: { name, email, role, salary, ... }
  Response: { id, message }
  
PUT /:id
  Description: Update employee
  URL Params: id (employee ID)
  Body: { name, role, salary, ... }
  Response: { message }
  
DELETE /:id
  Description: Delete employee
  URL Params: id (employee ID)
  Response: { message: "Đã xóa nhân viên" }
```

---

## Service Integration Map

```
┌─────────────────────────────────────────────────────────┐
│   FRONTEND SERVICES (Web & Mobile)                      │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Web Admin (React)              Mobile (Flutter)        │
│  ─────────────────              ────────────────         │
│                                                         │
│  api.js                         api_service.dart        │
│  ├─ ProductService              ├─ getProducts()        │
│  ├─ OrderService                ├─ createProduct()      │
│  ├─ ChatbotService              ├─ getOrders()          │
│  ├─ ReportService               ├─ createOrder()        │
│  └─ EmployeeService             ├─ askChatbot()         │
│                                 ├─ getDailyReport()     │
│  ↓  (HTTP Requests)             └─ getReportSummary()   │
│                                 ↓                       │
│  ┌──────────────────────────────────────────────────┐   │
│  │  Backend API (Express.js)                        │   │
│  │  http://localhost:5000                           │   │
│  │                                                  │   │
│  │  ├─ /api/products                                │   │
│  │  ├─ /api/orders                                  │   │
│  │  ├─ /api/orders/daily                            │   │
│  │  ├─ /api/chatbot                                 │   │
│  │  ├─ /api/reports/*                               │   │
│  │  └─ /api/employees                               │   │
│  │                                                  │   │
│  │  ↓  (Firebase Admin SDK)                         │   │
│  │                                                  │   │
│  │  ┌──────────────────────────────────────────┐    │   │
│  │  │  Firebase Firestore Database             │    │   │
│  │  │  Collections:                            │    │   │
│  │  │  ├─ products                             │    │   │
│  │  │  ├─ orders                               │    │   │
│  │  │  ├─ employees                            │    │   │
│  │  │  ├─ reports                              │    │   │
│  │  │  └─ ...                                  │    │   │
│  │  └──────────────────────────────────────────┘    │   │
│  │                                                  │   │
│  └──────────────────────────────────────────────────┘   │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## Data Model Relationships

```
┌──────────────┐
│  PRODUCTS    │
├──────────────┤
│ id (PK)      │
│ name         │
│ price        │
│ cost_price   │
│ quantity     │
│ category     │
│ description  │
│ image_url    │
└──────────────┘
       │
       │ (referenced in)
       │
┌──────────────┐                ┌──────────────┐
│  ORDERS      │────────────────│  EMPLOYEES   │
├──────────────┤                ├──────────────┤
│ id (PK)      │                │ id (PK)      │
│ orderNumber  │                │ name         │
│ items[]      │                │ email        │
│ total        │                │ role         │
│ profit       │                │ salary       │
│ status       │                │ department   │
│ paymentMethod│                │ hireDate     │
│ staffId (FK) │────────────────│ phone        │
│ createdAt    │                └──────────────┘
│ updatedAt    │
└──────────────┘
       │
       └─(aggregated in)──→ REPORTS
                          ┌──────────────┐
                          │  REPORTS     │
                          ├──────────────┤
                          │ date         │
                          │ revenue      │
                          │ profit       │
                          │ totalOrders  │
                          │ topProducts  │
                          │ avgOrderValue│
                          └──────────────┘
```

---

## Error Handling Flow

```
CLIENT REQUEST
     ↓
VALIDATION
  ├─ Missing required fields?
  │   └─ 400 Bad Request
  ├─ Invalid data format?
  │   └─ 400 Bad Request
  └─ Valid?
     ↓
FIREBASE CONNECTION CHECK
  ├─ Firebase not initialized?
  │   └─ 503 Service Unavailable
  └─ Connected?
     ↓
DATABASE OPERATION
  ├─ Document not found?
  │   └─ 404 Not Found
  ├─ Permission denied?
  │   └─ 403 Forbidden
  ├─ Database error?
  │   └─ 500 Internal Server Error
  └─ Success?
     ↓
RESPONSE
  ├─ 200 OK (GET, PUT)
  ├─ 201 Created (POST)
  └─ With data or success message
```

---

## Network Latency Expectations

| Operation | Typical Latency | Note |
|-----------|-----------------|------|
| GET products list | 100-500ms | Network + Firebase query |
| Create order | 200-800ms | Write + inventory update |
| Get daily report | 300-1000ms | Complex aggregation |
| Chatbot response | 1-3s | LLM API call + response |
| Update single product | 100-400ms | Single write |

---

## Security Considerations

```
FRONTEND
  └─ HTTP requests
     └─ CORS enabled
        └─ All origins allowed (dev only)

BACKEND (Express)
  └─ Request validation
  └─ CORS headers set
  └─ Error handling

FIREBASE
  ├─ Admin SDK (server-side only)
  └─ Service account key (.env)
  
NOT implemented yet (for production):
  ├─ Authentication middleware
  ├─ Rate limiting
  ├─ Request logging
  ├─ Security headers
  └─ Input sanitization
```

---

## Testing Endpoints with cURL

```bash
# Test Backend Running
curl http://localhost:5000

# Get All Products
curl http://localhost:5000/api/products

# Get Single Product
curl http://localhost:5000/api/products/PRODUCT_ID

# Create Product
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Coca Cola",
    "price": 10000,
    "quantity": 50,
    "category": "Drinks",
    "cost_price": 5000
  }'

# Update Product
curl -X PUT http://localhost:5000/api/products/PRODUCT_ID \
  -H "Content-Type: application/json" \
  -d '{"quantity": 30}'

# Delete Product
curl -X DELETE http://localhost:5000/api/products/PRODUCT_ID

# Create Order
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      {"productId": "1", "productName": "Coca", "quantity": 2, "price": 10000}
    ],
    "total": 20000,
    "paymentMethod": "cash",
    "staffId": "staff1"
  }'

# Get Orders by Date
curl http://localhost:5000/api/orders/daily?date=2024-12-01

# Ask Chatbot
curl -X POST http://localhost:5000/api/chatbot \
  -H "Content-Type: application/json" \
  -d '{"message": "Sản phẩm nào bán nhiều nhất?"}'

# Get Report Summary
curl http://localhost:5000/api/reports/summary
```

---

**Last Updated:** December 2024  
**Version:** 2.0
