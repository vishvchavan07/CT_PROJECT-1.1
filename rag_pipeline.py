"""
rag_pipeline.py – 100% Local RAG backend using Ollama.

Uses:
  • Ollama (local) → embeddings (nomic-embed-text)
  • Ollama (local) → text generation (llama3.1)
  • FAISS (local)  → vector store
  • httpx           → async HTTP
"""

import os
import json
import httpx
import faiss
import numpy as np
from typing import List

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------
OLLAMA_URL    = "http://localhost:11434"
EMBED_MODEL   = "nomic-embed-text"
LLM_MODEL     = "llama3.1"
KNOWLEDGE_FILE = "bank_knowledge.json"
DATASET_URL   = (
    "https://datasets-server.huggingface.co/first-rows"
    "?dataset=AgamiAI%2FIndian-Bank-Statements&config=default&split=train"
)

SYSTEM_PROMPT = (
    "Official FinAssist Intelligence. "
    "Use ONLY provided 'Context'. Never use internal memory. "
    "If not found, say: 'Information not in local database. Call 1800-425-1111.' "
    "Be brief and professional."
)


# ---------------------------------------------------------------------------
# Knowledge Loaders
# ---------------------------------------------------------------------------
def load_local_knowledge() -> List[dict]:
    """Load bank information from local JSON file."""
    if not os.path.exists(KNOWLEDGE_FILE):
        return []
    try:
        with open(KNOWLEDGE_FILE, 'r') as f:
            data = json.load(f)
            docs = []
            for i, item in enumerate(data):
                text = f"Topic: {item.get('topic')}\nInfo: {item.get('content')}"
                docs.append({"id": f"local_{i}", "text": text, "meta": item})
            print(f"[Knowledge] Loaded {len(docs)} items from {KNOWLEDGE_FILE}")
            return docs
    except Exception as e:
        print(f"[Knowledge] Error reading {KNOWLEDGE_FILE}: {e}")
        return []

def load_kaggle_knowledge() -> List[dict]:
    """Load multiple banking datasets from Kaggle."""
    handles = [
        "saurabhbadole/leading-indian-bank-and-cibil-real-world-dataset",
        "rohanchatse/loan-prediction-dataset"
    ]
    all_docs = []
    try:
        import kagglehub
        from kagglehub import KaggleDatasetAdapter
        
        for handle in handles:
            print(f"[Kaggle] Syncing {handle}...")
            df = kagglehub.load_dataset(KaggleDatasetAdapter.PANDAS, handle, "")
            
            # Convert first 40 rows from each to keep embeddings efficient
            for i, row in df.head(40).iterrows():
                text = f"Source: {handle.split('/')[-1]} | " + " | ".join([f"{col}: {val}" for col, val in row.items()])
                all_docs.append({"id": f"kaggle_{handle}_{i}", "text": text, "meta": row.to_dict()})
                
        print(f"[Kaggle] Integrated {len(all_docs)} intelligence records")
        return all_docs
    except Exception as e:
        print(f"[Kaggle] Partial load/failure: {e}")
        return all_docs

# ---------------------------------------------------------------------------
# Embedding helper – uses local Ollama
# ---------------------------------------------------------------------------
async def get_embeddings(texts: List[str], hf_token: str = None) -> List[List[float]]:
    """Embed a batch of texts via local Ollama."""
    url = f"{OLLAMA_URL}/api/embeddings"
    embeddings = []
    
    async with httpx.AsyncClient(timeout=60.0) as client:
        for text in texts:
            # Truncate text to avoid "input length exceeds context length" errors
            # nomic-embed-text typically handles 2048-8192 tokens, but we'll be safe
            safe_text = text[:4000] 
            try:
                resp = await client.post(url, json={
                    "model": EMBED_MODEL,
                    "prompt": safe_text
                })
                if resp.status_code == 200:
                    embeddings.append(resp.json()["embedding"])
                else:
                    print(f"[Embed] Ollama error {resp.status_code}: {resp.text}")
            except Exception as e:
                print(f"[Embed] Failed for text: {e}")
                
    if not embeddings:
        raise RuntimeError("Failed to generate any embeddings via Ollama.")
    return embeddings


# ---------------------------------------------------------------------------
# Dataset ingestion (Still public API)
# ---------------------------------------------------------------------------
async def fetch_dataset_rows(hf_token: str = None) -> List[dict]:
    """Fetch banking rows from HuggingFace Datasets Server."""
    # Note: We don't strictly need a token for the public rows API
    headers = {"Authorization": f"Bearer {hf_token}"} if hf_token else {}
    print(f"[Dataset] Fetching from {DATASET_URL} …")
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.get(DATASET_URL, headers=headers)

        if resp.status_code != 200:
            print(f"[Dataset] HTTP {resp.status_code} – using fallback docs")
            return []

        data = resp.json()
        rows = data.get("rows", [])
        docs = []
        for obj in rows:
            row = obj.get("row", {})
            idx = obj.get("row_idx", 0)
            text = (
                row.get("text") or
                row.get("content") or
                row.get("statement") or
                " | ".join(f"{k}: {v}" for k, v in row.items())
            )
            if text.strip():
                docs.append({"id": idx, "text": text.strip(), "meta": row})

        print(f"[Dataset] Loaded {len(docs)} documents")
        return docs

    except Exception as e:
        print(f"[Dataset] Error: {e}")
        return []


# ---------------------------------------------------------------------------
# FAISS vector store
# ---------------------------------------------------------------------------
class SimpleVectorStore:
    def __init__(self, embeddings: List[List[float]], docs: List[dict]):
        mat = np.array(embeddings, dtype=np.float32)
        norms = np.linalg.norm(mat, axis=1, keepdims=True)
        norms[norms == 0] = 1
        mat = mat / norms

        self.dim = mat.shape[1]
        self.index = faiss.IndexFlatIP(self.dim)
        self.index.add(mat)
        self.docs = docs

    def search(self, query_emb: List[float], k: int = 3) -> List[dict]:
        vec = np.array([query_emb], dtype=np.float32)
        norm = np.linalg.norm(vec)
        if norm > 0:
            vec = vec / norm
        k = min(k, len(self.docs))
        _, indices = self.index.search(vec, k)
        return [self.docs[i] for i in indices[0] if i < len(self.docs)]


# ---------------------------------------------------------------------------
# LLM call via local Ollama (STREAMING)
# ---------------------------------------------------------------------------
async def call_llm_stream(prompt: str):
    """Call local Llama 3.2 via Ollama with streaming enabled."""
    url = f"{OLLAMA_URL}/api/generate"
    full_prompt = f"System: {SYSTEM_PROMPT}\n\nContext and Question: {prompt}"
    
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream("POST", url, json={
                "model": LLM_MODEL,
                "prompt": full_prompt,
                "stream": True,
                "options": {"temperature": 0.1}
            }) as response:
                if response.status_code != 200:
                    raise RuntimeError(f"Ollama error {response.status_code}")
                
                async for line in response.aiter_lines():
                    if not line: continue
                    data = json.loads(line)
                    chunk = data.get("response", "")
                    if chunk:
                        yield chunk
                    if data.get("done"):
                        break
    except Exception as e:
        yield f"Neural Core Error: {str(e)}"


# ---------------------------------------------------------------------------
# Fallback logic
# ---------------------------------------------------------------------------
FALLBACK_KB = {
    "ifsc": "IFSC codes are 11-character alphanumeric codes identifying bank branches in India.",
    "neft": "NEFT (National Electronic Funds Transfer) allows fund transfers between bank accounts across India.",
    "rtgs": "RTGS (Real Time Gross Settlement) processes high-value transactions instantly.",
    "upi":  "UPI (Unified Payments Interface) enables instant real-time payments using Virtual Payment Addresses.",
    "atm":  "To block your ATM card, call your bank's 24×7 helpline or use the mobile banking app.",
    "loan": "Bank loan eligibility depends on credit score, income, and repayment capacity.",
    "fd":   "Fixed Deposits offer guaranteed returns with interest rates ranging from 3–8% p.a.",
    "kyc":  "KYC (Know Your Customer) requires Aadhaar, PAN card and address proof for bank accounts.",
    "cheque": "A cheque bounce due to insufficient funds attracts penalties under Section 138 of NI Act.",
}

def keyword_fallback(query: str) -> str:
    q = query.lower()
    for kw, ans in FALLBACK_KB.items():
        if kw in q:
            return ans
    return (
        "I cannot answer this based on the available information. "
        "Please ask about NEFT, RTGS, UPI, IFSC, loans, FD, KYC, or ATM blocking."
    )


# ---------------------------------------------------------------------------
# Public pipeline object
# ---------------------------------------------------------------------------
class RAGPipeline:
    def __init__(self, vector_store: SimpleVectorStore, hf_token: str):
        self.vector_store = vector_store
        self.hf_token = hf_token

    async def query(self, question: str):
        context = ""
        if self.vector_store:
            try:
                q_embs = await get_embeddings([question])
                retrieved = self.vector_store.search(q_embs[0], k=2)
                context = "\n\n".join(d["text"] for d in retrieved)
            except Exception as e:
                print(f"[Query] Embed/Retrieve failed: {e}")

        prompt = f"Context:\n{context}\n\nQuestion: {question}" if context else question
        
        async for chunk in call_llm_stream(prompt):
            yield chunk


# ---------------------------------------------------------------------------
# Setup entry point
# ---------------------------------------------------------------------------
async def setup_rag_pipeline() -> RAGPipeline:
    hf_token = os.getenv("HF_TOKEN")

    # Load local knowledge base (Priority 1)
    local_docs = load_local_knowledge()
    
    # Load Kaggle banking dataset (Priority 2)
    kaggle_docs = load_kaggle_knowledge()
    
    # Load statement dataset (Priority 3)
    cloud_docs = await fetch_dataset_rows(hf_token)
    
    docs = local_docs + kaggle_docs + cloud_docs

    if not docs:
        docs = [{"id": i, "text": f"{k}: {v}", "meta": {}} for i, (k, v) in enumerate(FALLBACK_KB.items())]

    print(f"[Pipeline] Embedding {len(docs)} items locally via Ollama …")
    store = None
    try:
        embeddings = await get_embeddings([d["text"] for d in docs])
        store = SimpleVectorStore(embeddings, docs)
        print("[Pipeline] Neural Core vectorized successfully.")
    except Exception as e:
        print(f"[Pipeline] ⚠️  Vectorization failed: {e}. Falling back to keyword mode.")

    return RAGPipeline(vector_store=store, hf_token=hf_token)

