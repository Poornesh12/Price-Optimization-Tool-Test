from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.product import Product
from app.models.user import User
from app.schemas.product import (
    ProductCreate,
    ProductUpdate,
    ProductResponse,
    ProductListResponse,
    DemandForecastResponse,
    PricingOptimizationResponse
)
from app.auth import get_current_active_user
from app.crud.product import product_crud
from app.services.demand_forecast import DemandForecastService
from app.services.pricing_optimization import PricingOptimizationService
from app.services.product import ProductService

router = APIRouter(prefix="/api/products", tags=["Products"])


@router.get("", response_model=ProductListResponse)
async def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    search: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all products with optional filtering and pagination"""
    products, total = await product_crud.get_all(
        db=db,
        skip=skip,
        limit=limit,
        search=search,
        category=category
    )
    
    return {"total": total, "products": products}


@router.get("/categories", response_model=List[str])
async def get_categories(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get all unique product categories"""
    return await ProductService.get_categories(db)


@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get a specific product by ID"""
    product = await product_crud.get_by_id(db, product_id)
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    return product


@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Create a new product"""
    # Create new product
    new_product = await product_crud.create(db, product_data)
    
    # Calculate initial demand forecast and optimized price
    new_product.demand_forecast = DemandForecastService.calculate_demand_forecast(new_product)
    new_product.optimized_price = PricingOptimizationService.calculate_optimized_price(new_product)
    
    await db.commit()
    await db.refresh(new_product)
    
    return new_product


@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: int,
    product_data: ProductUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Update an existing product"""
    product = await product_crud.update(db, product_id, product_data)
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Recalculate demand forecast and optimized price
    product.demand_forecast = DemandForecastService.calculate_demand_forecast(product)
    product.optimized_price = PricingOptimizationService.calculate_optimized_price(product)
    
    await db.commit()
    await db.refresh(product)
    
    return product


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Delete a product"""
    success = await product_crud.delete(db, product_id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    return None


@router.get("/demand-forecast/all", response_model=List[DemandForecastResponse])
async def get_demand_forecasts(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get demand forecasts for all products"""
    query = select(Product)
    
    if category:
        query = query.filter(Product.category == category)
    
    result = await db.execute(query)
    products = result.scalars().all()
    
    return [
        DemandForecastResponse(
            product_id=p.id,
            product_name=p.name,
            category=p.category or "",
            cost_price=p.cost_price,
            selling_price=p.selling_price,
            stock_available=p.stock_available,
            units_sold=p.units_sold,
            demand_forecast=p.demand_forecast
        )
        for p in products
    ]


@router.post("/demand-forecast/update")
async def update_demand_forecasts(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Recalculate demand forecasts for all products"""
    count = await DemandForecastService.update_all_forecasts(db)
    return {"message": f"Updated demand forecasts for {count} products"}


@router.get("/pricing-optimization/all", response_model=List[PricingOptimizationResponse])
async def get_pricing_optimizations(
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Get pricing optimizations for all products"""
    query = select(Product)
    
    if category:
        query = query.filter(Product.category == category)
    
    result = await db.execute(query)
    products = result.scalars().all()
    
    return [
        PricingOptimizationResponse(
            product_id=p.id,
            product_name=p.name,
            category=p.category or "",
            description=p.description,
            cost_price=p.cost_price,
            selling_price=p.selling_price,
            optimized_price=p.optimized_price or p.selling_price
        )
        for p in products
    ]


@router.post("/pricing-optimization/update")
async def update_pricing_optimizations(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """Recalculate optimized prices for all products"""
    count = await PricingOptimizationService.update_all_optimized_prices(db)
    return {"message": f"Updated optimized prices for {count} products"}
