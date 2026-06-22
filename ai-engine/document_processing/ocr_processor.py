"""
JanNyaya AI — OCR and Multi-format Document Processor
Handles images, scanned PDFs, and multilingual documents.
"""

import os
from typing import Optional
from pathlib import Path


def extract_text_with_ocr(file_path: str, language: str = "eng") -> str:
    """
    Extract text from image files using Tesseract OCR.
    Supports English (eng), Hindi (hin), Tamil (tam).
    """
    try:
        import pytesseract
        from PIL import Image, ImageEnhance, ImageFilter

        img = Image.open(file_path)

        # Pre-process image for better OCR
        img = img.convert('L')                         # grayscale
        img = ImageEnhance.Contrast(img).enhance(2.0)  # boost contrast
        img = img.filter(ImageFilter.SHARPEN)

        lang_map = {"en": "eng", "hi": "hin+eng", "ta": "tam+eng"}
        tesseract_lang = lang_map.get(language, "eng")

        text = pytesseract.image_to_string(img, lang=tesseract_lang)
        return text.strip()

    except ImportError:
        return "[OCR unavailable: pytesseract not installed]"
    except Exception as e:
        return f"[OCR error: {str(e)[:100]}]"


def detect_scanned_pdf(file_path: str) -> bool:
    """Check if a PDF is scanned (image-based) rather than text-based."""
    try:
        from pypdf import PdfReader
        reader = PdfReader(file_path)
        if not reader.pages:
            return False
        first_page_text = reader.pages[0].extract_text() or ""
        # If less than 50 chars extracted from first page, likely scanned
        return len(first_page_text.strip()) < 50
    except Exception:
        return False


def extract_pdf_with_ocr(file_path: str, language: str = "en") -> str:
    """
    For scanned PDFs: convert pages to images then run OCR.
    Requires poppler-utils (pdf2image) and tesseract.
    """
    try:
        from pdf2image import convert_from_path
        pages = convert_from_path(file_path, dpi=200)
        texts = []
        lang_map = {"en": "eng", "hi": "hin+eng", "ta": "tam+eng"}
        tesseract_lang = lang_map.get(language, "eng")

        import pytesseract
        for page in pages[:10]:  # limit to first 10 pages
            text = pytesseract.image_to_string(page, lang=tesseract_lang)
            if text.strip():
                texts.append(text.strip())

        return "\n\n".join(texts)
    except ImportError:
        return "[PDF OCR unavailable: pdf2image or pytesseract not installed]"
    except Exception as e:
        return f"[PDF OCR error: {str(e)[:100]}]"


def smart_extract(file_path: str, file_type: str, language: str = "en") -> str:
    """
    Smart extraction: try text extraction first, fall back to OCR if needed.
    """
    if file_type == "pdf":
        # Try text extraction first
        try:
            from pypdf import PdfReader
            reader = PdfReader(file_path)
            text = "".join(page.extract_text() or "" for page in reader.pages)
            if len(text.strip()) > 100:
                return text.strip()
        except Exception:
            pass
        # Fall back to OCR for scanned PDFs
        return extract_pdf_with_ocr(file_path, language)

    elif file_type in ("jpg", "jpeg", "png", "tiff", "bmp"):
        return extract_text_with_ocr(file_path, language)

    elif file_type in ("doc", "docx"):
        try:
            from docx import Document
            doc = Document(file_path)
            return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
        except Exception as e:
            return f"[DOCX extraction error: {str(e)[:100]}]"

    elif file_type == "txt":
        try:
            with open(file_path, encoding="utf-8", errors="ignore") as f:
                return f.read().strip()
        except Exception as e:
            return f"[Text read error: {str(e)[:100]}]"

    return "[Unsupported file type]"
