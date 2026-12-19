import fitz  # PyMuPDF
from io import BytesIO
from typing import List, Any
class PDFParser:
    """
    A utility class for parsing PDF files and extracting content.
    Uses PyMuPDF (fitz) for fast and reliable text extraction.
    """

    @staticmethod
    def parse_pdf(file_content: bytes, filename: str) -> List[Any]:
        """
        Parses a PDF file from bytes and returns a list of LangChain Document objects.

        Args:
            file_content: the raw bytes of the PDF file.
            filename: the name of the file, used for metadata.

        Returns:
            A list of Document objects containing text and metadata per page.
        """
        from langchain_core.documents import Document
        documents = []

        # Open the PDF document from memory
        try:
            doc = fitz.open("pdf", file_content)
            
            # Iterate through each page to extract text
            for page_num in range(len(doc)):
                page = doc.load_page(page_num)
                text = page.get_text("text").strip()
                
                # Only add non-empty pages
                if text:
                    metadata = {
                        "source": filename,
                        "page": page_num + 1,
                    }
                    documents.append(Document(page_content=text, metadata=metadata))
                    
            return documents
        except Exception as e:
            # Re-raise the exception with context for the caller to handle
            raise RuntimeError(f"Failed to parse PDF {filename}: {str(e)}")
