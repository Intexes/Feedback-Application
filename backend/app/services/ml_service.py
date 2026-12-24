import random
from typing import Dict, Any
from config import settings

class MLFacade:
    def __init__(self):
        self._analyzer = None
        self._generator = None

    def _get_real_models(self):
        if self._analyzer is None:
            from ml.rubert_analyzer import get_analyzer
            self._analyzer = get_analyzer()
        if self._generator is None:
            from ml.rugpt_generator import get_generator
            self._generator = get_generator()
        return self._analyzer, self._generator

    def analyze_review(self, text: str, rating: int) -> Dict[str, Any]:
        if settings.mock_ml:
            t = text.lower()
            if rating >= 4:
                sentiment, score = "positive", round(random.uniform(0.86, 0.98), 2)
            elif rating <= 2:
                sentiment, score = "negative", round(random.uniform(0.85, 0.97), 2)
            else:
                sentiment, score = "neutral", round(random.uniform(0.75, 0.90), 2)

            topics = []
            if any(w in t for w in ["уборк", "гряз", "чист", "пыль"]):
                topics.append("cleanliness")
            if any(w in t for w in ["завтрак", "еда", "ресторан", "кухн"]):
                topics.append("food")
            if any(w in t for w in ["персонал", "администратор", "ресепшн", "засел"]):
                topics.append("staff")
            if any(w in t for w in ["номер", "кровать", "вид", "море"]):
                topics.append("room")
            if not topics:
                topics.append("service")

            return {"sentiment": sentiment, "score": score, "topics": topics}

        analyzer, _ = self._get_real_models()
        res = analyzer.analyze(text)
        return {
            "sentiment": res["sentiment"].value,
            "score": res["confidence"],
            "topics": [c.value for c in res["classes"]]
        }

    def generate_response(
        self,
        review_text: str,
        author_name: str,
        sentiment: str,
        rating: int,
        tone: str = "business",
        length: str = "medium"
    ) -> str:
        if settings.mock_ml:
            first_name = author_name.split()[0] if author_name else "Гость"
            if sentiment == "negative":
                base = (
                    f"Здравствуйте, {first_name}! Искренне сожалеем, что ваш отдых в Сити Парк Отель Сочи "
                    f"омрачили описанные недочеты. Мы уже передали информацию руководителям службы приема и хаускипинга "
                    f"для проведения проверки."
                )
                extra = " Будем признательны за возможность исправить впечатление при вашем следующем визите — подготовим для вас комплимент от отеля."
            elif sentiment == "positive":
                base = (
                    f"Уважаемый(ая) {first_name}, благодарим вас за высокую оценку ({rating}/5) и теплые слова! "
                    f"Команда Сити Парк Отель Сочи рада, что вам понравились сервис и расположение у моря."
                )
                extra = " С нетерпением ждем новой встречи в Сочи!"
            else:
                base = (
                    f"Здравствуйте, {first_name}! Спасибо, что поделились впечатлениями о проживании в Сити Парк Отель Сочи. "
                    f"Ваши замечания помогают нам становиться лучше каждый день."
                )
                extra = " Будем рады видеть вас снова!"

            if length == "short":
                return base
            return base + extra

        _, generator = self._get_real_models()
        return generator.generate_response(
            review_text=review_text,
            sentiment=sentiment,
            rating=rating,
            tone=tone,
            length=length
        )

ml_service = MLFacade()