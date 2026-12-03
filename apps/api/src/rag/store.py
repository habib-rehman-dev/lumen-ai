import os
from functools import lru_cache

# from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.vector_stores.postgres import PGVectorStore
from src.core.config import get_settings

settings = get_settings()
COLLECTION_NAME = "documents"


TABLE_NAME = settings.TABLE_NAME  # for PGVectorStore


from llama_index.embeddings.openai import OpenAIEmbedding


def get_embed_model() -> OpenAIEmbedding:
    return OpenAIEmbedding(
        model_name="nvidia/nemotron-3.5-embed-1b:free",  # Use model_name, NOT model
        api_key=os.getenv("OPENROUTER_API_KEY"),
        api_base="https://openrouter.ai/api/v1",
    )


@lru_cache
def get_vector_store() -> PGVectorStore:
    """Connects LlamaIndex to Supabase PostgreSQL."""

    return PGVectorStore.from_params(
        host=settings.supabase_db_host,
        port=str(settings.supabase_db_port),
        database=settings.supabase_db_name,
        user=settings.supabase_db_user,
        password=settings.supabase_db_password,
        table_name=TABLE_NAME,
        schema_name="public",
        embed_dim=2048,  # Replace with your actual model dimensions
        use_jsonb=True,
        hnsw_kwargs={
            "hnsw_dist_method": "vector_cosine_ops",
            "hnsw_m": 16,
            "hnsw_ef_construction": 64,
        },
    )

from sqlalchemy.exc import ProgrammingError

def delete_document_vectors(document_id: str) -> None:
    """Delete all chunks belonging to a source document."""
    print(f"Deleting vectors for document {document_id}")
    try:
        get_vector_store().delete(document_id)
    except ProgrammingError as e:
        # Catch table not found error and ignore it
        # This happens when the table hasn't been created yet (e.g., first upload)
        if "does not exist" in str(e).lower() or "undefinedtable" in str(e).lower():
            print(f"Table does not exist yet, skipping delete for {document_id}")
            return
        raise e  # If it's another database error, still throw it