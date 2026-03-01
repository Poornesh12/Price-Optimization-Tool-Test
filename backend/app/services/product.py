from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from app.crud.product import product_crud


class ProductService:
    """Service for product-related business logic"""
    
    @staticmethod
    async def get_categories(db: AsyncSession) -> List[str]:
        """Get all unique product categories"""
        return await product_crud.get_categories(db)
