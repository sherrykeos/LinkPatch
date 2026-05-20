from pydantic import BaseModel
from typing import List


class LinkUpdate(BaseModel):
    xref: int
    new_url: str


class UpdatePayload(BaseModel):
    updates: List[LinkUpdate]