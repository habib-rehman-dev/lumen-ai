from functools import lru_cache
import os
# from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.vector_stores.postgres import PGVectorStore
from src.core.config import get_settings
from llama_index.embeddings.openai import OpenAIEmbedding
settings = get_settings()
COLLECTION_NAME = "documents"


TABLE_NAME = settings.TABLE_NAME  # for PGVectorStore


def get_embed_model() -> OpenAIEmbedding:
    """
    Use OpenRouter's NVIDIA Nemotron embedding model.
    Note: Vector dimension is 2048, not the previous 384.
    """
    return OpenAIEmbedding(
        model="nvidia/nemotron-3.5-embed-1b:free",
        api_key=os.getenv("OPENROUTER_API_KEY"), # Read from environment variable
        api_base="https://openrouter.ai/api/v1",
        # Nemotron 3.5 Embed 1B outputs 2048 dimensions [citation:1][citation:7]
        # Be sure to check whether your PGVectorStore configuration needs adjustment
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


def delete_document_vectors(document_id: str) -> None:
    """Delete all chunks belonging to a source document."""
    print(f"Deleting vectors for document {document_id}")
    # vectore_store = get_vector_store()
    # vectore_store.delete
    get_vector_store().delete(document_id)
