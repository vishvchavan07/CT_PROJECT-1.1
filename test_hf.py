import asyncio
from rag_pipeline import fetch_dataset_rows
async def main():
    rows = await fetch_dataset_rows()
    print("Fetched", len(rows), "rows")
    if rows: print("First row content:", rows[0].page_content)
asyncio.run(main())
