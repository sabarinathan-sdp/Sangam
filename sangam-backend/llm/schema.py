"""Pydantic schemas for the SANGAM backend."""

from typing import Literal, Optional

from pydantic import BaseModel, Field


class ComplaintCreate(BaseModel):
    raw_text: str = Field(..., min_length=1, description="Raw citizen complaint text")
    source: str = "citizen"
    lat: Optional[float] = None
    lon: Optional[float] = None
    timestamp: Optional[str] = None
    ward_id: Optional[str] = None
    ward_name: Optional[str] = None


class Complaint(BaseModel):
    id: str
    raw_text: str
    source: str
    status: str = "pending"
    created_at: str
    # filled after LLM extraction
    department: Optional[str] = None
    category: Optional[str] = None
    location: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class OfficerLogin(BaseModel):
    token: str


class IncidentUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    notes: Optional[str] = None


Priority = Literal["critical", "high", "medium", "low"]
