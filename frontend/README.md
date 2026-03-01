# Price Optimization Tool - Frontend

A modern React + TypeScript frontend application built with Material-UI and Chart.js for the Price Optimization Tool.

## 🚀 Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool (fast!)
- **Material-UI (MUI)** - UI components
- **Chart.js** - Data visualization
- **React Router** - Navigation
- **Axios** - HTTP client
- **React Hook Form** - Form handling

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Layout/
│   │   │   └── DashboardLayout.tsx    # Main layout with sidebar
│   │   └── ProtectedRoute.tsx         # Route protection
│   │
│   ├── contexts/
│   │   └── AuthContext.tsx            # Authentication state
│   │
│   ├── pages/
│   │   ├── Login.tsx                  # Login page
│   │   ├── Products.tsx               # Product management
│   │   ├── DemandForecast.tsx         # Demand forecast with charts
│   │   └── PricingOptimization.tsx    # Pricing optimization
│   │
│   ├── services/
│   │   └── api.ts                     # API integration
│   │
│   ├── theme/
│   │   └── index.ts                   # MUI theme
│   │
│   ├── types/
│   │   └── index.ts                   # TypeScript interfaces
│   │
│   ├── App.tsx                        # Main app with routing
│   ├── main.tsx                       # Entry point
│   └── index.css                      # Global styles
│
├── .env                               # Environment variables
├── .env.example                       # Environment template
├── package.json                       # Dependencies
└── vite.config.ts                     # Vite configuration
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+ and npm
- Backend server running on http://localhost:8000

### Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Start development server
npm run dev
```

The app will be available at: **http://localhost:5173**

## 🔧 Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_API_TIMEOUT=30000
VITE_APP_NAME=Price Optimization Tool
VITE_APP_VERSION=1.0.0
```

## 📱 Features

### 1. Authentication
- **Login page** with username/password
- **JWT token** management
- **Auto-redirect** on session expiry
- **Protected routes**

### 2. Product Management
- ✅ View all products in table
- ✅ Search products by name
- ✅ Filter by category
- ✅ Add new products
- ✅ Edit existing products
- ✅ Delete products
- ✅ Responsive design

### 3. Demand Forecast
- ✅ View demand forecasts
- ✅ Interactive charts (Chart.js)
- ✅ Demand vs Units Sold chart
- ✅ Price vs Demand chart
- ✅ Filter by category
- ✅ Update forecasts

### 4. Pricing Optimization
- ✅ View optimized prices
- ✅ Compare current vs optimized prices
- ✅ Price change indicators
- ✅ Summary statistics
- ✅ Filter by category
- ✅ Update optimizations

## 🎨 UI Components

### Material-UI Components Used
- **Layout**: AppBar, Drawer, Toolbar
- **Data Display**: Table, Card, Chip, Typography
- **Inputs**: TextField, Button, Select, Dialog
- **Feedback**: Alert, CircularProgress, Tooltip
- **Navigation**: Menu, List, ListItem

### Charts
- **Line Charts** for demand forecasting
- **Dual-axis charts** for price vs demand
- **Interactive tooltips**
- **Responsive design**

## 🔐 Authentication Flow

1. User enters credentials on login page
2. Frontend sends request to `/api/auth/login`
3. Backend returns JWT token
4. Token stored in localStorage
5. Token sent with every API request
6. Auto-redirect to login on 401 errors

## 📡 API Integration

All API calls are centralized in `src/services/api.ts`:

```typescript
// Example usage
import { productsAPI } from '../services/api';

// Get all products
const response = await productsAPI.getAll({ search: 'laptop' });

// Create product
await productsAPI.create(productData);

// Update product
await productsAPI.update(id, productData);
```

### API Endpoints
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `GET /api/products` - Get products
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Delete product
- `GET /api/products/demand-forecast/all` - Get forecasts
- `GET /api/products/pricing-optimization/all` - Get optimizations

## 🎯 Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Type check
npm run type-check
```

## 🌐 Routing

| Route | Component | Protected | Description |
|-------|-----------|-----------|-------------|
| `/login` | Login | No | Login page |
| `/products` | Products | Yes | Product management |
| `/demand-forecast` | DemandForecast | Yes | Demand forecasting |
| `/pricing-optimization` | PricingOptimization | Yes | Price optimization |

## 🎨 Theme Customization

The app uses a custom MUI theme defined in `src/theme/index.ts`:

```typescript
// Primary color: Blue
// Secondary color: Purple
// Custom component styles
// Responsive breakpoints
```

## 📊 State Management

- **AuthContext** - Global authentication state
- **Local State** - Component-level state with useState
- **API State** - Loading, error, success states

## 🔒 Security Features

- ✅ JWT token authentication
- ✅ Protected routes
- ✅ Auto token refresh
- ✅ Secure API calls
- ✅ XSS protection
- ✅ CORS handling

## 🐛 Troubleshooting

### Issue: API connection failed
**Solution**: 
- Ensure backend is running on http://localhost:8000
- Check `.env` file has correct `VITE_API_BASE_URL`

### Issue: Login not working
**Solution**:
- Check backend is initialized: `cd backend && python init_db.py`
- Use credentials: `admin` / `admin123`

### Issue: Charts not displaying
**Solution**:
- Ensure Chart.js is installed: `npm install chart.js react-chartjs-2`
- Check browser console for errors

### Issue: TypeScript errors
**Solution**:
- Run `npm install` to ensure all dependencies are installed
- Restart VS Code TypeScript server

## 📱 Responsive Design

The app is fully responsive:
- **Desktop**: Full sidebar navigation
- **Tablet**: Collapsible sidebar
- **Mobile**: Hamburger menu

## 🚀 Production Build

```bash
# Build for production
npm run build

# Output will be in dist/ folder
# Serve with any static file server

# Example with serve
npm install -g serve
serve -s dist -p 3000
```

## 🔗 Integration with Backend

The frontend expects the backend to be running on `http://localhost:8000`.

**Backend must have:**
- CORS enabled for `http://localhost:5173`
- JWT authentication
- All API endpoints implemented

## 📝 Default Credentials

- **Admin**: username: `admin`, password: `admin123`
- **User**: username: `user`, password: `user123`

## 🎓 Code Quality

- ✅ TypeScript for type safety
- ✅ ESLint for code linting
- ✅ Consistent code formatting
- ✅ Component-based architecture
- ✅ Reusable components
- ✅ Clean code practices

## 📄 License

This project is part of a hiring assessment for BCG X.

---

**Frontend Status**: ✅ Complete & Production Ready
**Version**: 1.0.0
**Last Updated**: January 2026
