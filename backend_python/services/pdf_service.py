"""PDF Processing Service for text extraction and audiobook creation"""

import io
from typing import Dict, Any, List, Optional
import PyPDF2
import re

class PDFService:
    """Service for extracting and processing text from PDF files"""
    
    def __init__(self):
        self.max_pages = 500  # Maximum pages to process
        self.max_chars_per_chunk = 5000  # Max characters per audio chunk
    
    async def extract_text_from_pdf(self, pdf_bytes: bytes) -> Dict[str, Any]:
        """
        Extract text from a PDF file
        
        Args:
            pdf_bytes: PDF file content as bytes
            
        Returns:
            Dictionary containing extracted text and metadata
        """
        try:
            # Create a PDF reader object
            pdf_file = io.BytesIO(pdf_bytes)
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            
            # Get PDF metadata
            num_pages = len(pdf_reader.pages)
            metadata = {
                "title": self._get_pdf_metadata(pdf_reader, "title"),
                "author": self._get_pdf_metadata(pdf_reader, "author"),
                "subject": self._get_pdf_metadata(pdf_reader, "subject"),
                "pages": num_pages
            }
            
            # Check if PDF is too large
            if num_pages > self.max_pages:
                raise ValueError(f"PDF has {num_pages} pages, maximum allowed is {self.max_pages}")
            
            # Extract text from all pages
            full_text = ""
            page_texts = []
            
            for page_num in range(num_pages):
                page = pdf_reader.pages[page_num]
                page_text = page.extract_text()
                
                # Clean up the text
                page_text = self._clean_text(page_text)
                
                page_texts.append({
                    "page": page_num + 1,
                    "text": page_text,
                    "char_count": len(page_text)
                })
                
                full_text += page_text + "\n\n"
            
            # Create chapters/chunks for better audiobook experience
            chunks = self._create_chunks(full_text)
            
            return {
                "success": True,
                "metadata": metadata,
                "full_text": full_text.strip(),
                "page_texts": page_texts,
                "chunks": chunks,
                "total_characters": len(full_text),
                "estimated_audio_duration": self._estimate_duration(full_text)
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to extract text from PDF: {str(e)}"
            }
    
    async def extract_pages(
        self, 
        pdf_bytes: bytes, 
        start_page: int = 1, 
        end_page: Optional[int] = None
    ) -> Dict[str, Any]:
        """
        Extract text from specific pages of a PDF
        
        Args:
            pdf_bytes: PDF file content as bytes
            start_page: Starting page number (1-indexed)
            end_page: Ending page number (inclusive)
            
        Returns:
            Dictionary containing extracted text from specified pages
        """
        try:
            pdf_file = io.BytesIO(pdf_bytes)
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            
            num_pages = len(pdf_reader.pages)
            
            # Validate page numbers
            if start_page < 1 or start_page > num_pages:
                raise ValueError(f"Invalid start page: {start_page}")
            
            if end_page is None:
                end_page = num_pages
            elif end_page > num_pages:
                end_page = num_pages
            
            if start_page > end_page:
                raise ValueError("Start page must be less than or equal to end page")
            
            # Extract text from specified pages
            text = ""
            for page_num in range(start_page - 1, end_page):
                page = pdf_reader.pages[page_num]
                page_text = page.extract_text()
                text += self._clean_text(page_text) + "\n\n"
            
            return {
                "success": True,
                "text": text.strip(),
                "pages_extracted": f"{start_page}-{end_page}",
                "total_pages": num_pages,
                "character_count": len(text)
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": f"Failed to extract pages: {str(e)}"
            }
    
    def _clean_text(self, text: str) -> str:
        """
        Clean and format extracted text
        
        Args:
            text: Raw text from PDF
            
        Returns:
            Cleaned text
        """
        # Remove excessive whitespace
        text = re.sub(r'\s+', ' ', text)
        
        # Fix common PDF extraction issues
        text = text.replace('-\n', '')  # Remove hyphenation at line breaks
        text = text.replace('\n', ' ')  # Replace line breaks with spaces
        
        # Remove page numbers (common patterns)
        text = re.sub(r'\b\d{1,3}\b\s*$', '', text, flags=re.MULTILINE)
        
        # Fix spacing around punctuation
        text = re.sub(r'\s+([.,!?;:])', r'\1', text)
        text = re.sub(r'([.,!?;:])\s*', r'\1 ', text)
        
        # Remove multiple spaces
        text = re.sub(r' +', ' ', text)
        
        return text.strip()
    
    def _create_chunks(self, text: str) -> List[Dict[str, Any]]:
        """
        Split text into manageable chunks for audio generation
        
        Args:
            text: Full text to split
            
        Returns:
            List of text chunks with metadata
        """
        chunks = []
        
        # Split by paragraphs first
        paragraphs = text.split('\n\n')
        
        current_chunk = ""
        chunk_number = 1
        
        for paragraph in paragraphs:
            # If adding this paragraph would exceed the limit, save current chunk
            if len(current_chunk) + len(paragraph) > self.max_chars_per_chunk:
                if current_chunk:
                    chunks.append({
                        "number": chunk_number,
                        "text": current_chunk.strip(),
                        "char_count": len(current_chunk),
                        "estimated_duration": self._estimate_duration(current_chunk)
                    })
                    chunk_number += 1
                    current_chunk = paragraph
            else:
                current_chunk += "\n\n" + paragraph if current_chunk else paragraph
        
        # Add the last chunk
        if current_chunk:
            chunks.append({
                "number": chunk_number,
                "text": current_chunk.strip(),
                "char_count": len(current_chunk),
                "estimated_duration": self._estimate_duration(current_chunk)
            })
        
        return chunks
    
    def _estimate_duration(self, text: str) -> str:
        """
        Estimate audio duration based on text length
        
        Args:
            text: Text to estimate duration for
            
        Returns:
            Estimated duration as string
        """
        # Average speaking rate: 150 words per minute
        # Average word length: 5 characters
        words = len(text) / 5
        minutes = words / 150
        
        if minutes < 1:
            return f"{int(minutes * 60)} seconds"
        else:
            return f"{minutes:.1f} minutes"
    
    def _get_pdf_metadata(self, pdf_reader: PyPDF2.PdfReader, field: str) -> str:
        """
        Safely get metadata from PDF
        
        Args:
            pdf_reader: PyPDF2 reader object
            field: Metadata field name
            
        Returns:
            Metadata value or empty string
        """
        try:
            if pdf_reader.metadata:
                value = getattr(pdf_reader.metadata, field, None)
                if value:
                    return str(value)
        except:
            pass
        return ""
    
    async def get_table_of_contents(self, pdf_bytes: bytes) -> List[Dict[str, Any]]:
        """
        Extract table of contents/bookmarks from PDF if available
        
        Args:
            pdf_bytes: PDF file content as bytes
            
        Returns:
            List of bookmarks/chapters
        """
        try:
            pdf_file = io.BytesIO(pdf_bytes)
            pdf_reader = PyPDF2.PdfReader(pdf_file)
            
            bookmarks = []
            
            # Try to extract bookmarks/outlines
            if pdf_reader.outline:
                for item in pdf_reader.outline:
                    if isinstance(item, dict):
                        bookmarks.append({
                            "title": item.get('/Title', 'Unknown'),
                            "page": item.get('/Page', 1)
                        })
            
            return bookmarks
            
        except:
            return []
