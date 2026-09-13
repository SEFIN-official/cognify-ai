# URL Scraper Service with API Documentation Crawler
import httpx
from bs4 import BeautifulSoup
from typing import List, Dict, Any, Optional, Set
from urllib.parse import urljoin, urlparse
import re
from app.config import settings
from app.services.document_processor import chunk_text


class URLScraper:
    """
    Service for scraping URL content with special handling for API documentation.
    Detects documentation sites and crawls child pages.
    """
    
    # Patterns that indicate API documentation
    DOC_PATTERNS = [
        r'/docs',
        r'/api',
        r'/reference',
        r'/documentation',
        r'swagger',
        r'redoc',
        r'openapi',
        r'readme\.io',
        r'gitbook',
        r'/guide',
        r'/tutorial'
    ]
    
    def __init__(self, vector_store=None):
        from app.core.vector_store import vector_store as default_store
        self.vector_store = vector_store or default_store
    
    def is_api_documentation(self, url: str, html: str) -> bool:
        """Detect if URL is an API documentation page."""
        url_lower = url.lower()
        
        # Check URL patterns
        for pattern in self.DOC_PATTERNS:
            if re.search(pattern, url_lower):
                return True
        
        # Check page content
        soup = BeautifulSoup(html, 'html.parser')
        
        # Look for common doc site indicators
        indicators = [
            soup.find('div', class_=re.compile(r'(swagger|redoc|api-doc)', re.I)),
            soup.find('nav', class_=re.compile(r'(sidebar|toc|nav-docs)', re.I)),
            soup.find('code', class_=re.compile(r'(endpoint|method|route)', re.I)),
        ]
        
        return any(indicators)
    
    async def fetch_url(self, url: str) -> str:
        """Fetch HTML content from URL."""
        async with httpx.AsyncClient(follow_redirects=True) as client:
            response = await client.get(
                url,
                headers={
                    "User-Agent": "Mozilla/5.0 (compatible; MindRAG/1.0)"
                },
                timeout=30.0
            )
            response.raise_for_status()
            return response.text
    
    def extract_text_from_html(self, html: str) -> str:
        """Extract clean text from HTML."""
        soup = BeautifulSoup(html, 'html.parser')
        
        # Remove script and style elements
        for element in soup(['script', 'style', 'nav', 'header', 'footer', 'aside']):
            element.decompose()
        
        # Get text
        text = soup.get_text(separator='\n', strip=True)
        
        # Clean up whitespace
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        return '\n'.join(lines)
    
    def extract_links(self, url: str, html: str) -> List[str]:
        """Extract links from HTML that are part of the same documentation."""
        soup = BeautifulSoup(html, 'html.parser')
        parsed_base = urlparse(url)
        base_domain = f"{parsed_base.scheme}://{parsed_base.netloc}"
        
        links = set()
        
        for a in soup.find_all('a', href=True):
            href = a['href']
            
            # Convert relative URLs to absolute
            if href.startswith('/'):
                full_url = urljoin(base_domain, href)
            elif href.startswith('http'):
                full_url = href
            else:
                full_url = urljoin(url, href)
            
            # Only include same-domain links
            parsed_link = urlparse(full_url)
            if parsed_link.netloc == parsed_base.netloc:
                # Clean URL (remove fragments)
                clean_url = f"{parsed_link.scheme}://{parsed_link.netloc}{parsed_link.path}"
                links.add(clean_url)
        
        return list(links)
    
    async def crawl_documentation(
        self,
        start_url: str,
        max_depth: int = None,
        max_pages: int = None
    ) -> List[Dict[str, str]]:
        """
        Crawl an API documentation site.
        
        Args:
            start_url: Starting URL
            max_depth: Maximum crawl depth
            max_pages: Maximum number of pages to crawl
            
        Returns:
            List of dicts with url and text content
        """
        max_depth = max_depth or settings.MAX_CRAWL_DEPTH
        max_pages = max_pages or settings.MAX_PAGES_PER_SITE
        
        visited: Set[str] = set()
        to_visit = [(start_url, 0)]  # (url, depth)
        pages = []
        
        while to_visit and len(pages) < max_pages:
            url, depth = to_visit.pop(0)
            
            if url in visited:
                continue
            
            visited.add(url)
            
            try:
                html = await self.fetch_url(url)
                text = self.extract_text_from_html(html)
                
                if text:
                    pages.append({
                        "url": url,
                        "text": text
                    })
                
                # Extract more links if under max depth
                if depth < max_depth:
                    links = self.extract_links(url, html)
                    for link in links:
                        if link not in visited:
                            to_visit.append((link, depth + 1))
                            
            except Exception as e:
                print(f"Error crawling {url}: {e}")
                continue
        
        return pages
    
    async def process_url(
        self,
        url: str,
        doc_id: str,
        crawl_if_docs: bool = True
    ) -> Dict[str, Any]:
        """
        Process a URL: fetch content, detect if docs, optionally crawl.
        
        Args:
            url: URL to process
            doc_id: Document identifier
            crawl_if_docs: Whether to crawl child pages if API docs detected
            
        Returns:
            Processing result with content and metadata
        """
        html = await self.fetch_url(url)
        is_docs = self.is_api_documentation(url, html)
        
        all_texts = []
        pages_processed = 0
        
        if is_docs and crawl_if_docs:
            # Crawl the documentation site
            pages = await self.crawl_documentation(url)
            for page in pages:
                all_texts.append(f"## {page['url']}\n\n{page['text']}")
            pages_processed = len(pages)
        else:
            # Just process single page
            text = self.extract_text_from_html(html)
            all_texts.append(text)
            pages_processed = 1
        
        combined_text = "\n\n---\n\n".join(all_texts)
        chunks = chunk_text(combined_text)
        
        # Store in vector DB
        self.vector_store.add_documents(
            doc_id=doc_id,
            chunks=chunks,
            metadatas=[{"source": url, "type": "url", "is_docs": is_docs} for _ in chunks]
        )
        
        return {
            "doc_id": doc_id,
            "url": url,
            "is_api_docs": is_docs,
            "pages_crawled": pages_processed,
            "total_chunks": len(chunks),
            "text_length": len(combined_text),
            "raw_text": combined_text
        }


# Default scraper instance
url_scraper = URLScraper()
