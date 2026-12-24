from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models.domain import User, UserSettings, Review

def seed_initial_data(db: Session):
    # 1. Создаем пользователя по умолчанию (id=1)
    user = db.query(User).filter(User.id == 1).first()
    if not user:
        user = User(
            id=1,
            username="artem_simakov",
            full_name="Артём Симаков",
            role="Старший менеджер по работе с лояльностью",
            hotel_name="СИТИ ПАРК ОТЕЛЬ СОЧИ"
        )
        db.add(user)
        db.flush()

        user_settings = UserSettings(user_id=user.id)
        db.add(user_settings)

    # 2. Если отзывов еще нет — добавляем стартовый набор
    if db.query(Review).count() == 0:
        now = datetime.now(timezone.utc)
        initial_reviews = [
            Review(
                platform="Яндекс.Карты",
                author_name="Мария Ковалева",
                rating=2,
                review_text="Очень долгая уборка в номере 412, горничная пришла только после второго звонка на ресепшн. Сам отель красивый, вид на парк отличный, но сервис хромает.",
                review_date=now - timedelta(hours=1),
                sentiment="negative",
                sentiment_score=0.94,
                topics=["cleanliness", "staff"],
                status="pending",
                ai_response="Здравствуйте, Мария! Приносим искренние извинения за задержку уборки в номере 412. Мы уже провели работу со службой хаускипинга, чтобы подобное не повторялось. Будем рады предложить вам комплимент от отеля при следующем визите!"
            ),
            Review(
                platform="Google.Карты",
                author_name="Иван Петров",
                rating=5,
                review_text="Шикарное расположение прямо у набережной и Морпорта! Завтраки по системе шведский стол превзошли ожидания, особенно свежая выпечка и кофе. Обязательно вернемся.",
                review_date=now - timedelta(hours=3),
                sentiment="positive",
                sentiment_score=0.97,
                topics=["location", "food"],
                status="pending",
                ai_response="Уважаемый Иван, благодарим за отзыв и оценку 5/5! Очень рады, что вы оценили наше расположение у набережной Сочи и завтраки. Ждем вас снова в Сити Парк Отель!"
            ),
            Review(
                platform="Tripadvisor",
                author_name="Ольга Смирнова",
                rating=3,
                review_text="В целом неплохо на пару ночей по работе. Wi-Fi в номере периодически пропадал вечером, но администратор быстро помогла переподключиться к другой точке.",
                review_date=now - timedelta(hours=5),
                sentiment="neutral",
                sentiment_score=0.82,
                topics=["amenities", "staff"],
                status="pending",
                ai_response="Здравствуйте, Ольга! Спасибо за обратную связь. Мы передали информацию в IT-отдел для проверки сигнала Wi-Fi на этаже. Рады, что администратор оперативно помогла решить вопрос!"
            ),
            Review(
                platform="Booking.com",
                author_name="Дмитрий Волков",
                rating=5,
                review_text="Отдыхали с семьей неделю. Чистые просторные номера, вежливый персонал, до моря 3 минуты пешком. Отдельное спасибо консьержу за помощь с экскурсиями.",
                review_date=now - timedelta(days=1),
                sentiment="positive",
                sentiment_score=0.96,
                topics=["room", "staff", "location"],
                status="approved",
                ai_response="Уважаемый Дмитрий, спасибо за теплые слова! Обязательно передадим вашу благодарность консьержу и всей команде отеля.",
                final_response="Уважаемый Дмитрий, спасибо за теплые слова! Обязательно передадим вашу благодарность консьержу и всей команде Сити Парк Отель Сочи.",
                responded_at=now - timedelta(hours=20)
            ),
            Review(
                platform="Яндекс.Карты",
                author_name="Елена Соколова",
                rating=4,
                review_text="Хороший отель в самом центре Сочи. Немного шумно по вечерам со стороны набережной, если открыть балкон, но с закрытыми окнами тишина.",
                review_date=now - timedelta(days=1, hours=4),
                sentiment="positive",
                sentiment_score=0.81,
                topics=["location", "room"],
                status="auto_sent",
                ai_response="Здравствуйте, Елена! Благодарим за отзыв и высокую оценку. Рады, что шумоизоляция окон обеспечила вам комфортный отдых в центре курорта.",
                final_response="Здравствуйте, Елена! Благодарим за отзыв и высокую оценку. Рады, что шумоизоляция окон обеспечила вам комфортный отдых в центре курорта.",
                responded_at=now - timedelta(days=1, hours=3)
            ),
            Review(
                platform="Google.Карты",
                author_name="Сергей Морозов",
                rating=2,
                review_text="При заселении в 15:00 пришлось ждать 25 минут, так как номер еще не был готов. На ресепшн образовалась очередь.",
                review_date=now - timedelta(days=2),
                sentiment="negative",
                sentiment_score=0.91,
                topics=["staff", "service"],
                status="manual_edited",
                ai_response="Здравствуйте, Сергей! Приносим извинения за ожидание при заселении.",
                final_response="Здравствуйте, Сергей! Искренне сожалеем, что вам пришлось ожидать заселения. Мы усилили смену администраторов в пиковые часы заезда. Будем рады видеть вас снова!",
                responded_at=now - timedelta(days=1, hours=18)
            )
        ]
        db.add_all(initial_reviews)

    db.commit()