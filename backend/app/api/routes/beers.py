from fastapi import APIRouter
from app.models.schemas import Beer
from app.services.catalog_service import catalog_service

router = APIRouter(prefix="/beers", tags=["Catálogo de Cervezas"])


@router.get("", response_model=list[Beer])
def list_beers() -> list[Beer]:
    return catalog_service.get_all_beers()


@router.get("/{slug}", response_model=Beer)
def get_beer_detail(slug: str) -> Beer:
    return catalog_service.get_beer_by_slug(slug)