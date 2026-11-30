from typing import Literal
from pydantic import BaseModel, Field, field_validator

AvailabilityStatus = Literal["available", "out_of_stock", "coming_soon"]


class Beer(BaseModel):
    id: int
    slug: str
    name: str
    style: str
    description: str
    abv: float | None = None
    ibu: int | None = None
    presentation: str
    price_mxn: float = Field(..., ge=0)
    image_url: str | None = None
    availability: AvailabilityStatus
    tasting_notes: list[str] = Field(default_factory=list)


class CartItemInput(BaseModel):
    beer_slug: str = Field(..., min_length=1)
    quantity: int = Field(..., ge=1, description="Cantidad entera mínima de 1 (RN-003)")


class SimulatedCustomerData(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: str = Field(..., min_length=5, max_length=120)
    phone: str = Field(..., min_length=8, max_length=25)
    delivery_mode: str = Field(..., min_length=2, max_length=80)
    notes: str | None = Field(default=None, max_length=400)


class SimulatedOrderRequest(BaseModel):
    is_simulation: Literal[True] = Field(
        default=True,
        description="Debe ser explícitamente true (RN-002 / RNF-006)",
    )
    customer: SimulatedCustomerData
    items: list[CartItemInput] = Field(..., min_length=1)

    @field_validator("items")
    @classmethod
    def check_items_not_empty(cls, value: list[CartItemInput]) -> list[CartItemInput]:
        if not value:
            raise ValueError("El carrito no puede estar vacío para iniciar la compra simulada (RN-006).")
        return value


class SimulatedOrderItemDetail(BaseModel):
    beer_slug: str
    name: str
    quantity: int
    unit_price_mxn: float
    subtotal_mxn: float


class SimulatedOrderResponse(BaseModel):
    simulation_id: str
    simulated: Literal[True] = True
    message: str
    customer_name: str
    items: list[SimulatedOrderItemDetail]
    total_mxn: float
    created_at: str