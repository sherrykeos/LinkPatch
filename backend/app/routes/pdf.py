from fastapi import APIRouter, UploadFile, File, HTTPException, Form
from fastapi.responses import StreamingResponse

import json
from pydantic import ValidationError

from app.services.pdf_service import (
    extract_links,
    update_links
)
from app.schemas.pdf_schema import UpdatePayload

router = APIRouter(
    prefix="/pdf",
    tags=["PDF"]
)

# =====================================
# EXTRACT LINKS
# =====================================

@router.post("/extract-links")
async def extract_pdf_links(
    file: UploadFile = File(...)
):

    if not file.filename or not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    pdf_bytes = await file.read()

    links = extract_links(pdf_bytes)

    return {
        "filename": file.filename,
        "total_links": len(links),
        "links": links
    }
    
# =====================================
# UPDATE LINKS
# =====================================

@router.post("/update-links")
async def update_pdf_links(
    file: UploadFile = File(...),
    updates: str = Form(...)
):

    if not file.filename or not file.filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed"
        )

    pdf_bytes = await file.read()

    try:
        parsed_updates = json.loads(updates)
        if isinstance(parsed_updates, list):
            payload = UpdatePayload(updates=parsed_updates)
        else:
            payload = UpdatePayload(**parsed_updates)
            
        valid_updates_list = [{"xref": item.xref, "new_url": item.new_url} for item in payload.updates]
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid JSON format for updates")
    except ValidationError:
        raise HTTPException(status_code=422, detail="Invalid updates schema")

    updated_pdf_stream = update_links(
        pdf_bytes,
        valid_updates_list
    )

    return StreamingResponse(
        updated_pdf_stream,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "attachment; filename=updated.pdf"
        }
    )