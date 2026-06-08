export const demoData = {
  nodes: [
    { data: { id: 'frontend', label: 'Web Frontend', type: 'client', domain: 'UI', version: 0 } },
    { data: { id: 'user-service', label: 'User Service', type: 'rest', domain: 'Identity', version: 0 } },
    { data: { id: 'product-service', label: 'Product Catalog', type: 'rest', domain: 'Inventory', version: 0 } },
    { data: { id: 'order-service', label: 'Order Service', type: 'rest', domain: 'Sales', version: 0 } },
    { data: { id: 'payment-gateway', label: 'Payment Gateway', type: 'third-party', domain: 'Finance', version: 2 } },
    { data: { id: 'notification-service', label: 'Notification Service', type: 'websocket', domain: 'Communication', version: 1 } },
    { data: { id: 'user-db', label: 'User DB', type: 'database', domain: 'Identity', version: 0 } },
    { data: { id: 'product-db', label: 'Product DB', type: 'database', domain: 'Inventory', version: 0 } },
    { data: { id: 'order-db', label: 'Order DB', type: 'database', domain: 'Sales', version: 0 } },
    { data: { id: 'message-queue', label: 'RabbitMQ', type: 'mq', domain: 'Infrastructure', version: 1 } },
  ],
  edges: [
    { data: { id: 'f-u-1', source: 'frontend', target: 'user-service', label: 'POST /auth/login', method: 'POST', latency: 45, status: 200, version: 0 } },
    { data: { id: 'f-p-1', source: 'frontend', target: 'product-service', label: 'GET /products', method: 'GET', latency: 120, status: 200, version: 0 } },
    { data: { id: 'f-o-1', source: 'frontend', target: 'order-service', label: 'POST /orders', method: 'POST', latency: 250, status: 201, version: 0 } },
    { data: { id: 'o-u-1', source: 'order-service', target: 'user-service', label: 'GET /users/:id', method: 'GET', latency: 15, status: 200, version: 0 } },
    { data: { id: 'o-p-1', source: 'order-service', target: 'product-service', label: 'GET /products/:id', method: 'GET', latency: 12, status: 200, version: 0 } },
    { data: { id: 'o-pay-1', source: 'order-service', target: 'payment-gateway', label: 'POST /v1/charge', method: 'POST', latency: 850, status: 200, version: 2 } },
    { data: { id: 'pay-o-1', source: 'payment-gateway', target: 'order-service', label: 'POST /webhooks/stripe', method: 'POST', latency: 100, status: 200, version: 2 } },
    { data: { id: 'o-mq-1', source: 'order-service', target: 'message-queue', label: 'Publish order.created', method: 'PUB', latency: 5, status: 0, version: 1 } },
    { data: { id: 'mq-n-1', source: 'message-queue', target: 'notification-service', label: 'Consume order.created', method: 'SUB', latency: 2, status: 0, version: 1 } },
    { data: { id: 'n-f-1', source: 'notification-service', target: 'frontend', label: 'WS: order_status', method: 'WS', latency: 10, status: 0, version: 1 } },
    { data: { id: 'u-db-1', source: 'user-service', target: 'user-db', label: 'SQL', method: 'DB', latency: 5, status: 0, version: 0 } },
    { data: { id: 'p-db-1', source: 'product-service', target: 'product-db', label: 'SQL', method: 'DB', latency: 8, status: 0, version: 0 } },
    { data: { id: 'o-db-1', source: 'order-service', target: 'order-db', label: 'SQL', method: 'DB', latency: 6, status: 0, version: 0 } },
  ]
};
