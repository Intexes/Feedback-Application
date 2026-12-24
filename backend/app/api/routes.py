from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from datetime import datetime, timezone

from app.core.database import get_db
from app.models.domain import Review, UserSettings
from app.schemas.api_schemas import (
    ReviewOut, ResponseSubmit, RegenerateRequest,
    SettingsSchema, ChatRequest, ChatResponse
)
from app.services.ml_service import ml_service

router = APIRouter(prefix="/api", tags=["Feedbacket API"])


@router.get("/statistics")
def get_statistics(db: Session = Depends(get_db)):
    total = db.query(Review).count()
    pos = db.query(Review).filter(Review.sentiment == "positive").count()
    neu = db.query(Review).filter(Review.sentiment == "neutral").count()
    neg = db.query(Review).filter(Review.sentiment == "negative").count()
    pending = db.query(Review).filter(Review.status == "pending").count()
    answered = total - pending
    avg_rating = db.query(func.avg(Review.rating)).scalar() or 4.8

    pos_pct = round((pos / total) * 100) if total else 75
    neu_pct = round((neu / total) * 100) if total else 20
    neg_pct = max(0, 100 - pos_pct - neu_pct) if total else 5

    return {
        "total_reviews": total,
        "pending_reviews": pending,
        "answered_reviews": answered,
        "average_rating": round(float(avg_rating), 2),
        "sentiment": {
            "positive": pos,
            "neutral": neu,
            "negative": neg,
            "positive_pct": pos_pct,
            "neutral_pct": neu_pct,
            "negative_pct": neg_pct
        }
    }


@router.get("/reviews", response_model=List[ReviewOut])
def get_reviews(status: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(Review)
    if status:
        query = query.filter(Review.status == status)
    return query.order_by(Review.review_date.desc()).all()


@router.get("/reviews/pending", response_model=List[ReviewOut])
def get_pending_reviews(db: Session = Depends(get_db)):
    return (
        db.query(Review)
        .filter(Review.status == "pending")
        .order_by(Review.review_date.desc())
        .all()
    )


@router.post("/reviews/{review_id}/response", response_model=ReviewOut)
def submit_review_response(review_id: int, payload: ResponseSubmit, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Отзыв не найден")

    review.final_response = payload.response_text
    review.status = "manual_edited" if payload.is_edited else "approved"
    review.responded_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(review)
    return review


@router.post("/reviews/{review_id}/regenerate")
def regenerate_review_response(review_id: int, payload: RegenerateRequest, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=404, detail="Отзыв не найден")

    new_text = ml_service.generate_response(
        review_text=review.review_text,
        author_name=review.author_name,
        sentiment=review.sentiment,
        rating=review.rating,
        tone=payload.tone or "business",
        length=payload.length or "medium"
    )
    review.ai_response = new_text
    db.commit()
    return {"id": review.id, "ai_response": new_text}


@router.get("/settings/{user_id}", response_model=SettingsSchema)
def get_user_settings(user_id: int, db: Session = Depends(get_db)):
    user_settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    if not user_settings:
        raise HTTPException(status_code=404, detail="Настройки не найдены")
    return user_settings


@router.post("/settings/{user_id}", response_model=SettingsSchema)
def update_user_settings(user_id: int, payload: SettingsSchema, db: Session = Depends(get_db)):
    user_settings = db.query(UserSettings).filter(UserSettings.user_id == user_id).first()
    if not user_settings:
        user_settings = UserSettings(user_id=user_id)
        db.add(user_settings)

    for key, value in payload.model_dump().items():
        setattr(user_settings, key, value)

    db.commit()
    db.refresh(user_settings)
    return user_settings


@router.post("/pipeline/run")
def run_pipeline_demo(db: Session = Depends(get_db)):
    """Имитация/запуск сбора и анализа нового отзыва"""
    sample_text = "Прекрасный вид на море из панорамного окна, но завтрак показался немного однообразным."
    analysis = ml_service.analyze_review(sample_text, rating=4)
    ai_reply = ml_service.generate_response(
        review_text=sample_text,
        author_name="Алексей Новиков",
        sentiment=analysis["sentiment"],
        rating=4
    )
    new_rev = Review(
        platform="Tripadvisor",
        author_name="Алексей Новиков",
        rating=4,
        review_text=sample_text,
        sentiment=analysis["sentiment"],
        sentiment_score=analysis["score"],
        topics=analysis["topics"],
        status="pending",
        ai_response=ai_reply
    )
    db.add(new_rev)
    db.commit()
    return {"status": "completed", "new_review_id": new_rev.id}


@router.post("/chat", response_model=ChatResponse)
def chat_with_assistant(payload: ChatRequest, db: Session = Depends(get_db)):
    """Живой AI-ассистент с доступом к базе PostgreSQL"""
    q = payload.message.lower()
    is_en = payload.lang.lower() == "en"

    total = db.query(Review).count()
    pending = db.query(Review).filter(Review.status == "pending").count()
    neg_reviews = db.query(Review).filter(Review.sentiment == "negative").all()

    if any(w in q for w in ["сводк", "статистик", "итог", "summary", "stats"]):
        reply = (
            f"Database summary for City Park Hotel Sochi: {total} total reviews, "
            f"{pending} waiting in your approval queue, {len(neg_reviews)} negative reviews detected."
            if is_en else
            f"Актуальная сводка из PostgreSQL по Сити Парк Отель Сочи: всего в базе {total} отзывов, "
            f"ожидают вашего ответа в очереди — {pending}, критических (негативных) отзывов — {len(neg_reviews)}."
        )
    elif any(w in q for w in ["жалоб", "негатив", "проблем", "уборк", "complaint", "clean", "issue"]):
        if neg_reviews:
            examples = "; ".join([f"{r.author_name} ({r.platform}, {r.rating}/5)" for r in neg_reviews[:3]])
            reply = (
                f"Found {len(neg_reviews)} negative reviews: {examples}. Recommend prioritizing them in Workspace."
                if is_en else
                f"Найдено {len(neg_reviews)} негативных отзывов в базе: {examples}. Рекомендую обработать их в первую очередь в Рабочей зоне."
            )
        else:
            reply = "Негативных отзывов в базе не обнаружено — все гости довольны!"
    else:
        reply = (
            f"Connected to PostgreSQL! There are currently {pending} reviews awaiting moderation. Ask me for a summary or complaints."
            if is_en else
            f"Я подключен к базе PostgreSQL! Сейчас в очереди на модерацию {pending} отзывов. Спросите меня о сводке по отелю или главных жалобах."
        )

    return ChatResponse(reply=reply)