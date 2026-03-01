from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.product import Product


class DemandForecastService:
    """Service for calculating demand forecasts"""
    
    @staticmethod
    def calculate_demand_forecast(product: Product) -> int:
        """
        Calculate demand forecast based on historical data
        Simple algorithm: forecast = units_sold * (1 + growth_rate)
        Growth rate is influenced by customer rating and stock availability
        """
        if product.units_sold == 0:
            return 0
        
        # Base forecast on units sold
        base_forecast = product.units_sold
        
        # Adjust based on customer rating (higher rating = higher demand)
        rating_factor = product.customer_rating / 5.0 if product.customer_rating > 0 else 0.5
        
        # Adjust based on stock availability (low stock might indicate high demand)
        stock_factor = 1.0
        if product.stock_available < product.units_sold * 0.1:
            stock_factor = 1.2  # High demand indicator
        elif product.stock_available > product.units_sold * 2:
            stock_factor = 0.8  # Low demand indicator
        
        # Calculate forecast
        forecast = int(base_forecast * rating_factor * stock_factor)
        
        return max(0, forecast)
    
    @staticmethod
    async def update_all_forecasts(db: AsyncSession) -> int:
        """Update demand forecasts for all products"""
        result = await db.execute(select(Product))
        products = result.scalars().all()
        count = 0
        
        for product in products:
            forecast = DemandForecastService.calculate_demand_forecast(product)
            product.demand_forecast = forecast
            count += 1
        
        await db.commit()
        return count
