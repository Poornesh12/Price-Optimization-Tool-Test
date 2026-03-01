from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.product import Product


class PricingOptimizationService:
    """Service for calculating optimized prices"""
    
    @staticmethod
    def calculate_optimized_price(product: Product) -> float:
        """
        Calculate optimized price based on various factors
        Algorithm considers:
        - Cost price (must be above this)
        - Current selling price
        - Demand forecast
        - Customer rating
        - Stock levels
        """
        # Minimum price should cover costs with a margin
        min_price = product.cost_price * 1.1
        
        # Start with current selling price
        base_price = product.selling_price
        
        # Demand-based adjustment
        if product.demand_forecast > product.units_sold:
            # High demand - can increase price
            demand_factor = 1.05
        elif product.demand_forecast < product.units_sold * 0.5:
            # Low demand - should decrease price
            demand_factor = 0.90
        else:
            demand_factor = 1.0
        
        # Rating-based adjustment (higher rating = can charge more)
        rating_factor = 0.95 + (product.customer_rating / 10.0) if product.customer_rating > 0 else 0.95
        
        # Stock-based adjustment (excess stock = lower price)
        stock_factor = 1.0
        if product.stock_available > product.units_sold * 3:
            stock_factor = 0.85  # Reduce price to clear stock
        elif product.stock_available < product.units_sold * 0.2:
            stock_factor = 1.1  # Increase price due to scarcity
        
        # Calculate optimized price
        optimized = base_price * demand_factor * rating_factor * stock_factor
        
        # Ensure price is above minimum
        optimized = max(min_price, optimized)
        
        # Round to 2 decimal places
        return round(optimized, 2)
    
    @staticmethod
    async def update_all_optimized_prices(db: AsyncSession) -> int:
        """Update optimized prices for all products"""
        result = await db.execute(select(Product))
        products = result.scalars().all()
        count = 0
        
        for product in products:
            optimized_price = PricingOptimizationService.calculate_optimized_price(product)
            product.optimized_price = optimized_price
            count += 1
        
        await db.commit()
        return count
