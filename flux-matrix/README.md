# Flux Matrix - API Ecosystem Visualizer

Flux Matrix is a dynamic, interactive web application designed to visualize complex API ecosystems as a single unified canvas. It treats your infrastructure as a living data-flow matrix, providing deep insights into service dependencies, endpoint health, and traffic flow.

## 🚀 Key Features

- **Flux Matrix (Visual Canvas)**: Infinite zoomable/pannable canvas using Cytoscape.js.
  - Multiple layouts: Organic (Force-directed), Grid, Circle, and Tree (Hierarchical).
  - Color-coded nodes by type (REST, GraphQL, Database, MQ, Third-party, etc.).
  - Edge styling by HTTP method and health indicators.
- **The "Flux" Layer**: Real-time particle animations along edges to visualize data flow and request volume.
- **Auto-Discovery & Import**:
  - Import **OpenAPI** (Swagger) specs in JSON or YAML format.
  - Import **CSV/Excel** data for custom dependency mapping.
- **Specialized Matrix Views**:
  - **Endpoint Matrix**: Cross-reference services against HTTP methods in a heatmap style.
  - **Dependency Matrix**: Visualize service-to-service calls in a grid.
- **Evolution Timeline**: Slide through versions (v1.0, v1.1, v1.2) to see how your architecture evolved.
- **Environment Separation**: Easily switch between Development, Staging, and Production views.
- **Smart Filtering**: Filter by service domain, search for specific endpoints, and tag nodes.
- **Documentation & Export**:
  - Auto-generated **cURL** examples and Markdown documentation in the sidebar inspector.
  - Export diagrams as **SVG** or full graph data as **JSON**.

## 🛠 Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS 4.
- **Visualization**: Cytoscape.js with `cytoscape-canvas` and `cytoscape-svg` extensions.
- **Icons**: Lucide React.
- **Data Parsing**: `js-yaml` (OpenAPI), `papaparse` (CSV), and `xlsx` (Excel).

## 🏁 Getting Started

### Prerequisites

- Node.js (v18+)
- npm or yarn

### Installation

1. Navigate to the project directory:
   ```bash
   cd flux-matrix
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser to `http://localhost:5173`.

### Building for Production

```bash
npm run build
```

The production-ready assets will be in the `dist` directory.

## 📝 Demo Data

The app comes pre-loaded with a mock e-commerce API dataset including:
- **User Service** (Auth & Profiles)
- **Product Catalog** (Inventory Management)
- **Order Service** (Sales Processing)
- **Payment Gateway** (External Integration)
- **Notification Service** (WebSocket/Async events via RabbitMQ)
