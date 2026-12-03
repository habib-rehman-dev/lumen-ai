from functools import lru_cache
from typing import Literal

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Reads values from the .env file; ignores variables we don't declare
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "RAG Workspace API"

    # Required: app will refuse to start if these are missing
    database_url: str
    groq_api_key: str

    backend_jwt_secret: str  # used to sign JWTs for auth between Next.js and FastAPI

    # Where raw uploads and vectors live (local dev defaults)
    upload_dir: str = "./data/uploads"
    chroma_path: str = "./data/chroma"
    max_upload_mb: int = 25
    storage_backend: Literal["local", "s3"] = "local"
    s3_bucket_name: str | None = None
    aws_region: str = "ap-southeast-2"

    # Local embedding model (Groq has no embeddings)
    embedding_model: str = "BAAI/bge-small-en-v1.5"

    # Frontend origins allowed to call this API
    cors_origins: list[str] = ["http://localhost:3000"]

    TABLE_NAME: str = "document_vectors"

    supabase_db_host: str
    supabase_db_port: int
    supabase_db_name: str
    supabase_db_user: str
    supabase_db_password: str

    # How many chunks to fetch per question
    retrieval_top_k: int = 5

    # Chunks scoring below this are treated as "not relevant" (0 to 1, cosine).
    # 0.35 is a starting guess for bge-small; we tune it with real documents.
    retrieval_min_score: float = 0.15

    # Check the current model name in the Groq console; names change over time
    groq_model: str = "qwen/qwen3.8-27b"
    chat_history_messages: int = 10  # how many past messages the LLM sees
    llm_timeout_seconds: float = 60

    # Small, fast model used only to rewrite follow-up questions.
    # Verify the current name in the Groq console.
    groq_rewrite_model: str = "openai/gpt-oss-20b"

    internal_api_key: str

    # Maximum number of characters allowed in a question
    MAX_QUESTION_CHARS: int = 8000

    OPENROUTER_API_KEY: str 


    @model_validator(mode="after")
    def validate_storage_backend(self) -> "Settings":
        if self.storage_backend == "s3" and not self.s3_bucket_name:
            raise ValueError("S3_BUCKET_NAME is required when STORAGE_BACKEND=s3")
        return self


@lru_cache  # build Settings once, reuse everywhere
def get_settings() -> Settings:
    return Settings()  # type: ignore
