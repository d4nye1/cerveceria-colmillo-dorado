from fastapi import APIRouter

router = APIRouter(tags=["Salud"])


@router.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "Cervecería Colmillo Dorado API"}