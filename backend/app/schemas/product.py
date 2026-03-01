from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class ProductBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    cost_price: float = Field(..., gt=0)
    selling_price: float = Field(..., gt=0)
    category: Optional[str] = None
    stock_available: int = Field(default=0, ge=0)
    units_sold: int = Field(default=0, ge=0)
    customer_rating: float = Field(default=0.0, ge=0, le=5)


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    cost_price: Optional[float] = Field(None, gt=0)
    selling_price: Optional[float] = Field(None, gt=0)
    category: Optional[str] = None
    stock_available: Optional[int] = Field(None, ge=0)
    units_sold: Optional[int] = Field(None, ge=0)
    customer_rating: Optional[float] = Field(None, ge=0, le=5)


class ProductResponse(ProductBase):
    id: int
    demand_forecast: int
    optimized_price: Optional[float] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True


class ProductListResponse(BaseModel):
    total: int
    products: list[ProductResponse]


class DemandForecastResponse(BaseModel):
    product_id: int
    product_name: str
    category: str
    cost_price: float
    selling_price: float
    stock_available: int
    units_sold: int
    demand_forecast: int
    
    class Config:
        from_attributes = True


class PricingOptimizationResponse(BaseModel):
    product_id: int
    product_name: str
    category: str
    description: Optional[str]
    cost_price: float
    selling_price: float
    optimized_price: float
    
    class Config:
        from_attributes = True
