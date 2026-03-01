// User types
export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export interface RegisterData {
  email: string;
  username: string;
  password: string;
  full_name: string;
}

// Product types
export interface Product {
  id: number;
  name: string;
  description: string;
  cost_price: number;
  selling_price: number;
  category: string;
  stock_available: number;
  units_sold: number;
  customer_rating: number;
  demand_forecast: number;
  optimized_price: number;
  created_at: string;
  updated_at: string;
}

export interface ProductCreate {
  name: string;
  description: string;
  cost_price: number;
  selling_price: number;
  category: string;
  stock_available: number;
  units_sold: number;
  customer_rating: number;
}

export interface ProductUpdate {
  name?: string;
  description?: string;
  cost_price?: number;
  selling_price?: number;
  category?: string;
  stock_available?: number;
  units_sold?: number;
  customer_rating?: number;
}

export interface ProductListResponse {
  total: number;
  products: Product[];
}

// Demand Forecast types
export interface DemandForecast {
  product_id: number;
  product_name: string;
  category: string;
  cost_price: number;
  selling_price: number;
  stock_available: number;
  units_sold: number;
  demand_forecast: number;
}

// Pricing Optimization types
export interface PricingOptimization {
  product_id: number;
  product_name: string;
  category: string;
  description: string;
  cost_price: number;
  selling_price: number;
  optimized_price: number;
}

// Chart data types
export interface ChartDataPoint {
  x: number;
  y: number;
  label?: string;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    borderColor?: string;
    backgroundColor?: string;
    tension?: number;
  }[];
}
