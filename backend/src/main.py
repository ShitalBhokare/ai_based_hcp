from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from src.repository.routes.v1.routes import global_router


from src.configs.session import engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: verify PostgreSQL connectivity
    try:
        async with engine.connect() as conn:
            await conn.execute(text("SELECT 1"))
        print("✅ PostgreSQL connected successfully")
    except Exception as exc:
        print("❌ PostgreSQL connection failed")
        raise exc

    yield

    # Shutdown: release DB resources
    await engine.dispose()
    print("🛑 PostgreSQL engine disposed")


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(global_router)
