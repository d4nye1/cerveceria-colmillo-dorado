from fastapi import status
from app.core.exceptions import DomainException
from app.data.beers_catalog import INITIAL_BEERS_CATALOG
from app.models.schemas import Beer


class CatalogService:
    def __init__(self) -> None:
        self._beers: list[Beer] = INITIAL_BEERS_CATALOG

    def get_all_beers(self) -> list[Beer]:
        return self._beers

    def get_beer_by_slug(self, slug: str) -> Beer:
        for beer in self._beers:
            if beer.slug == slug:
                return beer
        raise DomainException(
            message=f"La cerveza con identificador '{slug}' no fue encontrada en el catálogo.",
            status_code=status.HTTP_404_NOT_FOUND,
        )


catalog_service = CatalogService()