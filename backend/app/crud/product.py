from typing import Optional, List, Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_, func
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate


class ProductCRUD:
    """CRUD operations for Product model"""
    
    async def get_by_id(self, db: AsyncSession, product_id: int) -> Optional[Product]:
        """Get product by ID"""
        result = await db.execute(select(Product).filter(Product.id == product_id))
        return result.scalar_one_or_none()
    
    async def get_all(
        self,
        db: AsyncSession,
        skip: int = 0,
        limit: int = 100,
        search: Optional[str] = None,
        category: Optional[str] = None
    ) -> Tuple[List[Product], int]:
        """Get all products with optional filtering"""
        query = select(Product)
        
        # Apply search filter
        if search:
            query = query.filter(
                or_(
                    Product.name.ilike(f"%{search}%"),
                    Product.description.ilike(f"%{search}%")
                )
            )
        
        # Apply category filter
        if category:
            query = query.filter(Product.category == category)
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        query = query.offset(skip).limit(limit)
        result = await db.execute(query)
        products = result.scalars().all()
        
        return list(products), total
    
    async def create(self, db: AsyncSession, product_data: ProductCreate) -> Product:
        """Create a new product"""
        db_product = Product(**product_data.model_dump())
        db.add(db_product)
        await db.commit()
        await db.refresh(db_product)
        return db_product
    
    async def update(
        self,
        db: AsyncSession,
        product_id: int,
        product_data: ProductUpdate
    ) -> Optional[Product]:
        """Update a product"""
        product = await self.get_by_id(db, product_id)
        if not product:
            return None
        
        update_data = product_data.model_dump(exclude_unset=True)
        for field, value in update_data.items():
            setattr(product, field, value)
        
        await db.commit()
        await db.refresh(product)
        return product
    
    async def delete(self, db: AsyncSession, product_id: int) -> bool:
        """Delete a product"""
        product = await self.get_by_id(db, product_id)
        if not product:
            return False
        
        await db.delete(product)
        await db.commit()
        return True
    
    async def get_categories(self, db: AsyncSession) -> List[str]:
        """Get all unique product categories"""
        result = await db.execute(select(Product.category).distinct())
        categories = result.scalars().all()
        return [cat for cat in categories if cat]
    
    async def get_by_category(self, db: AsyncSession, category: str) -> List[Product]:
        """Get all products in a category"""
        result = await db.execute(select(Product).filter(Product.category == category))
        return list(result.scalars().all())


# Create a singleton instance
product_crud = ProductCRUD()
