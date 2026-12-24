from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ReviewOut(BaseModel):
    id: int
    platform: str
    author_name: str
    rating: int
    review_text: str
    review_date: datetime
    sentiment: str
    sentiment_score: float
    topics: List[str] = []
    status: str
    ai_response: Optional[str] = None
    final_response: Optional[str] = None
    responded_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ResponseSubmit(BaseModel):
    response_text: str
    is_edited: bool = False

class RegenerateRequest(BaseModel):
    tone: Optional[str] = "business"
    length: Optional[str] = "medium"

class SettingsSchema(BaseModel):
    operation_mode: str = "manual"
    response_length: str = "medium"
    tone_of_voice: str = "business"
    parse_interval: str = "30m"
    alert_email: str = "alert@hotel-corp.ru"
    alert_telegram_id: str = "@hotel_ops_bot"

    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    message: str
    lang: str = "ru"

class ChatResponse(BaseModel):
    reply: str