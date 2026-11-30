from typing import Sequence

from fastapi import HTTPException, status
from sqlmodel import select

from app.api.schemas.delivery_partner import DeliveryPartnerCreate
from app.database.models import DeliveryPartner, Location, Shipment

from .user import UserService


class DeliveryPartnerService(UserService):
    def __init__(self, session):
        super().__init__(DeliveryPartner, session)

    async def add(self, delivery_partner: DeliveryPartnerCreate):
        zip_codes = set(delivery_partner.serviceable_zip_codes)
        locations = (
            await self.session.scalars(
                select(Location).where(Location.zip_code.in_(zip_codes))
            )
        ).all()
        missing_zip_codes = sorted(
            zip_codes - {location.zip_code for location in locations}
        )

        if missing_zip_codes:
            missing = ", ".join(str(zip_code) for zip_code in missing_zip_codes)
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=f"Unsupported serviceable ZIP codes: {missing}",
            )

        data = delivery_partner.model_dump(exclude={"serviceable_zip_codes"})
        data["servicable_locations"] = list(locations)
        return await self._add_user(data, "partner")

    async def get_partner_by_zipcode(self, zipcode: int) -> Sequence[DeliveryPartner]:
        return (
            await self.session.scalars(
                select(DeliveryPartner)
                .join(DeliveryPartner.servicable_locations)
                .where(Location.zip_code == zipcode)
            )
        ).all()
    
    async def assign_shipment(self, shipment: Shipment):
        eligible_partners = await self.get_partner_by_zipcode(shipment.destination)
        
        for partner in eligible_partners:
            if partner.current_handling_capacity > 0:
                partner.shipments.append(shipment)
                return partner

        # If no eliglible partners found or
        # parters have reached max handling capacity
        raise HTTPException(
            status_code=status.HTTP_406_NOT_ACCEPTABLE,
            detail="No delivery partner available",
        )

    async def update(self, partner: DeliveryPartner):
        return await self._update(partner)

    async def token(self, email, password) -> str:
        return await self._generate_token(email, password, "partner")
