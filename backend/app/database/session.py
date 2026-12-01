from uuid import NAMESPACE_URL, uuid5

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.orm import sessionmaker
from sqlmodel import SQLModel

from app.config import db_settings

# Create a database engine to connect with database
engine = create_async_engine(
    # database type/dialect and file name
    url=db_settings.POSTGRES_URL,
    # Log sql queries
    # echo=True,
)


async def create_db_tables():
    async with engine.begin() as connection:
        from app.database.models import Tag, TagName
        await connection.run_sync(SQLModel.metadata.create_all)
        configured = set((await connection.scalars(select(Tag.name))).all())
        for name in TagName:
            if name not in configured:
                await connection.execute(insert(Tag).values(
                    id=uuid5(NAMESPACE_URL, f"fastship:tag:{name.value}"),
                    name=name, instruction=name.value.replace("_", " ").title(),
                ).on_conflict_do_nothing())



async def get_session():
    async_session = sessionmaker(
        bind=engine, class_=AsyncSession, expire_on_commit=False,
    )

    async with async_session() as session:
        yield session


