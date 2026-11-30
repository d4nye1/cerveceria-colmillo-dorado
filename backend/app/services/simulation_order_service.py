from datetime import datetime, timezone
import uuid
from fastapi import status
from app.core.exceptions import DomainException
from app.models.schemas import (
    SimulatedOrderItemDetail,
    SimulatedOrderRequest,
    SimulatedOrderResponse,
)
from app.services.catalog_service import catalog_service


class SimulationOrderService:
    def process_simulated_order(self, payload: SimulatedOrderRequest) -> SimulatedOrderResponse:
        if not payload.items:
            raise DomainException(
                message="No es posible procesar una compra simulada con el carrito vacío (RN-006).",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        calculated_items: list[SimulatedOrderItemDetail] = []
        total_mxn = 0.0

        # Agrupar cantidades si llegara un slug repetido
        aggregated_quantities: dict[str, int] = {}
        for item in payload.items:
            aggregated_quantities[item.beer_slug] = (
                aggregated_quantities.get(item.beer_slug, 0) + item.quantity
            )

        for slug, qty in aggregated_quantities.items():
            beer = catalog_service.get_beer_by_slug(slug)

            # Validar disponibilidad (RN-004)
            if beer.availability != "available":
                raise DomainException(
                    message=f"El producto '{beer.name}' no está disponible actualmente (estado: {beer.availability}).",
                    status_code=status.HTTP_400_BAD_REQUEST,
                )

            line_subtotal = round(beer.price_mxn * qty, 2)
            total_mxn = round(total_mxn + line_subtotal, 2)

            calculated_items.append(
                SimulatedOrderItemDetail(
                    beer_slug=beer.slug,
                    name=beer.name,
                    quantity=qty,
                    unit_price_mxn=beer.price_mxn,
                    subtotal_mxn=line_subtotal,
                )
            )

        folio = f"SIM-{uuid.uuid4().hex[:6].upper()}"
        timestamp = datetime.now(timezone.utc).isoformat()

        return SimulatedOrderResponse(
            simulation_id=folio,
            simulated=True,
            message=(
                "Compra simulada registrada con éxito. Este comprobante no representa una transacción "
                "financiera real ni genera cobros (RN-002)."
            ),
            customer_name=payload.customer.full_name.strip(),
            items=calculated_items,
            total_mxn=total_mxn,
            created_at=timestamp,
        )


simulation_order_service = SimulationOrderService()