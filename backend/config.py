from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:postgres@localhost:5432/feedbacket_db"
    mock_ml: bool = True
    rubert_model: str = "cointegrated/rubert-base-cased-nli-threeway"
    rugpt_model: str = "ai-forever/rugpt3small_based_on_gpt2"
    app_host: str = "0.0.0.0"
    app_port: int = 8000
    debug: bool = True

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()