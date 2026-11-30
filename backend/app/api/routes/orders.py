from fastapi import APIRouter, status
from app.models.schemas import SimulatedOrderRequest, SimulatedOrderResponse
from app.services.simulation_order_service import simulation_order_service

router = APIRouter(prefix="/simulated-orders", tags=["Compra Simulada"])


@router.post("", response_model=SimulatedOrderResponse, status_code=status.HTTP_201_CREATED)
def create_simulated_order(order_request: SimulatedOrderRequest) -> SimulatedOrderResponse:
    return simulation_order_service.process_simulated_order(order_request)