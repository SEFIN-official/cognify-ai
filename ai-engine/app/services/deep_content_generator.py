# Deep Content Generator
import json
import re
from typing import Dict, Any, List, Optional
from app.providers.base import LLMMessage
from app.providers.factory import get_llm_provider


class DeepContentGenerator:
    """
    Industrial-grade content generation with multi-stage processing.
    
    Pipeline:
    1. Content Analysis → Extract themes, entities, relationships
    2. Structure Generation → Create hierarchical outline
    3. Deep Research → Generate comprehensive explanations
    4. Visual Generation → Create Mermaid diagrams/flowcharts
    5. Interactive Elements → Generate embedded quizzes
    """
    
    def __init__(self, llm_provider: str = None, llm_model: str = None):
        self.llm = get_llm_provider(provider=llm_provider, model=llm_model)
    
    def _parse_json_response(self, response: str) -> Dict[str, Any]:
        """Extract and parse JSON from LLM response with repair capabilities."""
        # Try to find JSON in markdown code block
        json_match = re.search(r"```json\s*(.*?)\s*```", response, re.DOTALL)
        if json_match:
            json_str = json_match.group(1)
        else:
            # Try to find raw JSON
            json_match = re.search(r"\{.*\}", response, re.DOTALL)
            if json_match:
                json_str = json_match.group(0)
            else:
                json_str = response
        
        # Clean control characters
        json_str = re.sub(r"[\x00-\x1F\x7F]", "", json_str)
        
        # Try direct parse first
        try:
            return json.loads(json_str)
        except json.JSONDecodeError as e:
            # Attempt to repair common issues
            repaired = self._repair_json(json_str, str(e))
            if repaired:
                try:
                    return json.loads(repaired)
                except json.JSONDecodeError:
                    pass
            # Re-raise original error if repair fails
            raise e
    
    def _repair_json(self, json_str: str, error_msg: str) -> Optional[str]:
        """Attempt to repair common JSON issues from LLM responses."""
        # Handle unterminated string (truncated response)
        if "Unterminated string" in error_msg:
            # Find the position of the error
            match = re.search(r"char (\d+)", error_msg)
            if match:
                pos = int(match.group(1))
                # Truncate before the broken string and close properly
                # Find the last complete object/array
                truncated = json_str[:pos]
                
                # Try to find a clean cut point (last complete item)
                # Look for }, or }] patterns
                last_complete = max(
                    truncated.rfind('},'),
                    truncated.rfind('}]'),
                    truncated.rfind('"}')
                )
                
                if last_complete > 0:
                    truncated = truncated[:last_complete + 1]
                    # Count and close open braces/brackets
                    open_braces = truncated.count('{') - truncated.count('}')
                    open_brackets = truncated.count('[') - truncated.count(']')
                    
                    # Close arrays first, then objects
                    truncated += ']' * open_brackets
                    truncated += '}' * open_braces
                    
                    return truncated
        
        # Handle trailing comma before closing brace/bracket
        json_str = re.sub(r',\s*([}\]])', r'\1', json_str)
        
        # Handle missing closing braces/brackets
        open_braces = json_str.count('{') - json_str.count('}')
        open_brackets = json_str.count('[') - json_str.count(']')
        
        if open_braces > 0 or open_brackets > 0:
            json_str += ']' * open_brackets
            json_str += '}' * open_braces
            return json_str
        
        return None
    
    def _estimate_complexity(self, text: str) -> str:
        """
        Estimate content complexity using information density metrics.
        
        Uses:
        - Vocabulary richness (type-token ratio)
        - Technical term density (abbreviations, numbers, camelCase)
        - Average word length
        
        This allows a 500-word research paper to be rated as more complex
        than a 2000-word blog post based on actual content density.
        """
        words = text.lower().split()
        word_count = len(words)
        
        if word_count < 50:
            return "brief"
        
        unique_words = set(words)
        
        # 1. Vocabulary Richness (Type-Token Ratio)
        # Higher TTR = more unique vocabulary = more complex
        ttr = len(unique_words) / word_count if word_count else 0
        
        # 2. Technical Term Density (per 100 words)
        # Matches: ACRONYMS, camelCase, numbers/percentages, technical patterns
        technical_patterns = [
            r'\b[A-Z]{2,}\b',           # ACRONYMS like API, HTTP
            r'\b[a-z]+[A-Z][a-z]*\b',   # camelCase like userId
            r'\b\d+\.?\d*%?\b',          # Numbers and percentages
            r'\b[A-Z][a-z]+[A-Z]',       # PascalCase
        ]
        
        technical_count = 0
        for pattern in technical_patterns:
            technical_count += len(re.findall(pattern, text))
        
        technical_density = (technical_count / word_count) * 100 if word_count else 0
        
        # 3. Average Word Length (longer words often = more technical)
        avg_word_length = sum(len(word) for word in words) / word_count if word_count else 0
        word_length_score = min((avg_word_length - 4) / 3, 1)  # Normalize: 4-7 chars
        
        # Calculate composite complexity score (0-1)
        # Weights: TTR (30%), Technical density (40%), Word length (30%)
        complexity_score = (
            (ttr * 0.3) + 
            (min(technical_density / 15, 1) * 0.4) + 
            (max(word_length_score, 0) * 0.3)
        )
        
        # Map score to complexity level
        if complexity_score > 0.5:
            return "comprehensive"  # High density = complex research content
        elif complexity_score > 0.35:
            return "detailed"       # Moderate density
        elif complexity_score > 0.2:
            return "moderate"       # Average content
        else:
            return "brief"          # Simple content
    
    async def _analyze_content(self, text: str) -> Dict[str, Any]:
        """Stage 1: Analyze content structure and extract key elements."""
        prompt = f"""Analyze this document and extract its structural elements.

Document:
{text[:30000]}

Respond with JSON:
```json
{{
    "main_topic": "Primary subject of the document",
    "themes": ["theme1", "theme2", "theme3"],
    "key_entities": ["entity1", "entity2"],
    "relationships": [
        {{"from": "entity1", "to": "entity2", "type": "relationship type"}}
    ],
    "complexity": "simple|moderate|complex",
    "content_type": "technical|conceptual|procedural|mixed"
}}
```"""

        messages = [
            LLMMessage(role="system", content="You are an expert content analyst. Extract structure and relationships from documents. Always respond with valid JSON."),
            LLMMessage(role="user", content=prompt)
        ]
        
        response = await self.llm.generate(messages, max_tokens=2000)
        return self._parse_json_response(response.content)
    
    async def _generate_outline(self, analysis: Dict[str, Any], text: str) -> Dict[str, Any]:
        """Stage 2: Generate hierarchical research outline."""
        prompt = f"""Based on this content analysis, create a detailed research outline.

Analysis:
{json.dumps(analysis, indent=2)}

Original Content Preview:
{text[:10000]}

Generate a hierarchical outline in JSON:
```json
{{
    "title": "Research title with emoji",
    "executive_summary": "2-3 sentence overview",
    "sections": [
        {{
            "title": "Section title",
            "key_points": ["point1", "point2"],
            "requires_diagram": true/false,
            "diagram_type": "flowchart|mindmap|sequence|none"
        }}
    ],
    "key_takeaways": ["takeaway1", "takeaway2", "takeaway3"]
}}
```"""

        messages = [
            LLMMessage(role="system", content="You are an expert at structuring educational content. Create clear, logical outlines."),
            LLMMessage(role="user", content=prompt)
        ]
        
        response = await self.llm.generate(messages, max_tokens=3000)
        return self._parse_json_response(response.content)
    
    async def _generate_deep_section(self, section: Dict, text: str, language: str = "en") -> str:
        """Generate comprehensive content for a single section."""
        diagram_instruction = ""
        if section.get("requires_diagram"):
            dtype = section.get("diagram_type", "flowchart")
            diagram_instruction = f"""
If appropriate, include a Mermaid {dtype} diagram wrapped in:
<div class="mermaid">
{dtype}
    ... diagram content ...
</div>
"""

        prompt = f"""Based on the source material below, write clear and engaging content about: {section.get('title')}

Key points to address: {json.dumps(section.get('key_points', []))}

SOURCE MATERIAL:
{text[:25000]}

INSTRUCTIONS:
- Write naturally in {language}, as if explaining to an interested learner
- Focus ONLY on what's actually in the source material - don't make up information
- Be clear and thorough, but don't pad with fluff
- Use examples from the actual content when possible
- Format with HTML: use <h3> for subsections, <ul>/<ol> for lists, <strong> for emphasis
- Add a brief knowledge check at the end:
  <details class="quiz-check">
  <summary>💡 Quick Check: [Question from this section]</summary>
  <p>[Answer]</p>
  </details>
{diagram_instruction}

Write the section content directly - no preamble or meta-commentary."""

        messages = [
            LLMMessage(role="system", content="You are an expert educator. Write clear, informative content based strictly on the provided source material. Be natural, not formulaic."),
            LLMMessage(role="user", content=prompt)
        ]
        
        response = await self.llm.generate(messages, max_tokens=4000, temperature=0.7)
        return response.content
    
    async def _generate_concept_map(self, analysis: Dict[str, Any]) -> str:
        """Generate a Mermaid mindmap for the overall concepts."""
        entities = analysis.get("key_entities", [])[:5]  # Limit entities more strictly
        main_topic = analysis.get("main_topic", "Main Topic")
        themes = analysis.get("themes", [])[:4]
        
        # Clean the topic for Mermaid syntax - very strict
        clean_topic = re.sub(r'[^a-zA-Z0-9 ]', '', main_topic)[:25].strip()
        if not clean_topic:
            clean_topic = "Main Topic"
        
        # Clean entities too
        clean_entities = [re.sub(r'[^a-zA-Z0-9 ]', '', e)[:20].strip() for e in entities if e]
        clean_themes = [re.sub(r'[^a-zA-Z0-9 ]', '', t)[:20].strip() for t in themes if t]
        
        prompt = f"""Create a Mermaid mindmap for: {clean_topic}

Key Concepts: {clean_entities}
Themes: {clean_themes}

STRICT RULES - MUST FOLLOW EXACTLY:
1. Start with exactly: mindmap
2. Second line: root(({clean_topic}))
3. Use 2-space indentation for each level
4. ONLY use letters, numbers, spaces in labels
5. NO quotes, NO parentheses in labels (only root has double parens)
6. Maximum 3 branches, 2 sub-items each
7. Keep labels under 4 words

EXACT FORMAT EXAMPLE:
mindmap
  root((Topic Name))
    First Branch
      Detail One
      Detail Two
    Second Branch
      Detail Three

Output ONLY the mindmap code, no markdown fences, no explanation:"""

        messages = [
            LLMMessage(role="system", content="Output only valid Mermaid mindmap code. No explanations. No markdown."),
            LLMMessage(role="user", content=prompt)
        ]
        
        try:
            response = await self.llm.generate(messages, max_tokens=500, temperature=0.3)
            content = response.content.strip()
            
            # Remove markdown code fences if present
            content = re.sub(r'^```(?:mermaid)?\s*', '', content)
            content = re.sub(r'\s*```$', '', content)
            content = content.strip()
            
            # Validate structure
            if not content.startswith('mindmap'):
                print(f"[DeepGenerator] Invalid mindmap - doesn't start with 'mindmap'")
                return self._create_fallback_mindmap(clean_topic, clean_entities[:3])
            
            # Check for root
            if 'root((' not in content:
                print(f"[DeepGenerator] Invalid mindmap - missing root")
                return self._create_fallback_mindmap(clean_topic, clean_entities[:3])
            
            # Clean problematic characters that slip through
            lines = content.split('\n')
            clean_lines = []
            for line in lines:
                # Only allow mindmap, root, and properly indented items
                stripped = line.strip()
                if stripped == 'mindmap' or stripped.startswith('root((') or stripped == '':
                    clean_lines.append(line)
                else:
                    # Clean the label - remove any special chars except spaces
                    indent = len(line) - len(line.lstrip())
                    cleaned = re.sub(r'[^a-zA-Z0-9 ]', '', stripped)[:25]
                    if cleaned:
                        clean_lines.append(' ' * indent + cleaned)
            
            content = '\n'.join(clean_lines)
            
            print(f"[DeepGenerator] Concept map generated: {len(content)} chars")
            return content
            
        except Exception as e:
            print(f"[DeepGenerator] Concept map error: {e}")
            return self._create_fallback_mindmap(clean_topic, clean_entities[:3])
    
    def _create_fallback_mindmap(self, topic: str, concepts: list) -> str:
        """Create a simple fallback mindmap."""
        if not concepts:
            concepts = ["Key Idea", "Important Point", "Main Concept"]
        
        lines = ["mindmap", f"  root(({topic}))"]
        for concept in concepts[:3]:
            if concept:
                lines.append(f"    {concept}")
        
        return '\n'.join(lines)
    
    async def _generate_process_flowchart(self, text: str, analysis: Dict[str, Any]) -> str:
        """Generate a flowchart if the content describes a process."""
        content_type = analysis.get("content_type", "mixed")
        if content_type not in ["procedural", "technical", "mixed"]:
            return ""
        
        prompt = f"""If this content describes a clear process or workflow, create a simple Mermaid flowchart.
If there's no clear process, respond with exactly: NO_FLOWCHART

Content summary:
{text[:5000]}

IMPORTANT RULES:
1. Use ONLY alphanumeric characters in node labels
2. NO special characters like parentheses or quotes in labels
3. Use short labels (max 5 words)
4. Maximum 6 nodes
5. Use --> for arrows

Example of CORRECT syntax:
flowchart TD
    A[Start Process] --> B[Step One]
    B --> C[Step Two]
    C --> D[End Process]

Generate ONLY the flowchart code or NO_FLOWCHART:"""

        messages = [
            LLMMessage(role="system", content="Generate valid Mermaid flowchart syntax or respond NO_FLOWCHART. Keep it simple."),
            LLMMessage(role="user", content=prompt)
        ]
        
        try:
            response = await self.llm.generate(messages, max_tokens=600)
            content = response.content.strip()
            
            if "NO_FLOWCHART" in content.upper():
                return ""
            
            # Extract from code block if present
            if "```" in content:
                match = re.search(r"```(?:mermaid)?\s*(.*?)```", content, re.DOTALL)
                if match:
                    content = match.group(1).strip()
            
            # Validate it starts with flowchart
            if not content.startswith('flowchart'):
                return ""
            
            return content
        except Exception as e:
            print(f"[DeepGenerator] Flowchart error: {e}")
            return ""
    
    async def _generate_flashcards(self, text: str, count: int = 12) -> List[Dict[str, str]]:
        """Generate study flashcards with key terms and explanations."""
        prompt = f"""Extract the {count} most important KEY TERMS, CONCEPTS, or KEYWORDS from this content.

For each term, provide a clear, memorable explanation.

Content:
{text[:20000]}

Generate JSON:
```json
{{
    "flashcards": [
        {{"front": "Key Term or Concept", "back": "Clear explanation of what it means and why it's important"}}
    ]
}}
```

IMPORTANT:
- Front should be a KEYWORD, TERM, or SHORT PHRASE (not a question)
- Back should be an EXPLANATION or DEFINITION (not just an answer)
- Focus on terminology, concepts, and important ideas
- Make explanations memorable and clear"""

        messages = [
            LLMMessage(role="system", content="Extract key terms and concepts with clear explanations. Focus on vocabulary and important ideas, not questions."),
            LLMMessage(role="user", content=prompt)
        ]
        
        response = await self.llm.generate(messages, max_tokens=3500)

        result = self._parse_json_response(response.content)
        return result.get("flashcards", [])
    
    async def _generate_quizzes(self, text: str, count: int = 5) -> List[Dict[str, Any]]:
        """
        Generate MCQ assessment questions with distractor explanations.
        
        Each quiz includes explanations for why wrong answers are tempting,
        significantly increasing the pedagogical value of the questions.
        
        Includes retry logic for handling truncated responses.
        """
        # Try with full count first, then reduce if truncation occurs
        attempts = [(count, 5000), (max(3, count // 2), 4000), (3, 3000)]
        
        for attempt_count, max_tokens in attempts:
            try:
                prompt = f"""Create {attempt_count} challenging multiple-choice questions from this content:

{text[:18000]}

Generate COMPACT JSON (keep explanations brief):
```json
{{
    "quizzes": [
        {{
            "question": "Question testing understanding",
            "options": ["A) Option", "B) Option", "C) Option", "D) Option"],
            "correct_answer": "A",
            "explanation": "Brief explanation",
            "distractor_explanations": {{
                "B": "Why wrong",
                "C": "Why wrong", 
                "D": "Why wrong"
            }}
        }}
    ]
}}
```

REQUIREMENTS:
1. Keep ALL text concise - no long explanations
2. Questions should test understanding, not memorization
3. Make distractors plausible
4. IMPORTANT: Complete the JSON properly - do not truncate"""

                messages = [
                    LLMMessage(role="system", content="""You are an expert assessment designer. 
Create concise questions. Keep explanations brief (1 sentence max).
CRITICAL: Always complete the JSON structure properly."""),
                    LLMMessage(role="user", content=prompt)
                ]
                
                response = await self.llm.generate(messages, max_tokens=max_tokens)
                result = self._parse_json_response(response.content)
                quizzes = result.get("quizzes", [])
                
                if quizzes:
                    print(f"[DeepGenerator] Generated {len(quizzes)} quizzes (attempt with {attempt_count})")
                    return quizzes
                    
            except Exception as e:
                print(f"[DeepGenerator] Quiz attempt ({attempt_count} questions) failed: {e}")
                if attempt_count == 3:
                    raise  # Re-raise on final attempt
                continue
        
        return []
    
    async def generate_research_content(
        self,
        text: str,
        title: Optional[str] = None,
        language: str = "en",
        progress_callback: Optional[Any] = None
    ) -> Dict[str, Any]:
        """
        Main entry point: Generate comprehensive research content.
        
        Args:
            text: Source text to analyze
            title: Optional title override
            language: Target language
            progress_callback: Optional async callback(stage, percent, message)
        
        Returns:
            Dict with title, summary, notes (rich HTML), flashcards, quizzes,
            recommendations, and key_concepts
        """
        
        async def emit_progress(stage: str, pct: int, msg: str):
            if progress_callback:
                try:
                    await progress_callback(stage, pct, msg)
                except Exception:
                    pass  # Don't fail on progress errors
        
        print(f"[DeepGenerator] Starting analysis... (text length: {len(text)})")
        
        # Stage 1: Analyze content
        await emit_progress("notes", 35, "Analyzing content structure...")
        try:
            analysis = await self._analyze_content(text)
            print(f"[DeepGenerator] Analysis complete: {analysis.get('main_topic')}")
        except Exception as e:
            print(f"[DeepGenerator] Analysis failed: {e}")
            analysis = {"main_topic": title or "Document", "themes": [], "key_entities": [], "relationships": [], "complexity": "moderate", "content_type": "mixed"}
        
        # Stage 2: Generate outline
        await emit_progress("notes", 40, "Creating content structure...")
        try:
            outline = await self._generate_outline(analysis, text)
            print(f"[DeepGenerator] Outline complete: {len(outline.get('sections', []))} sections")
        except Exception as e:
            print(f"[DeepGenerator] Outline failed: {e}")
            outline = {
                "title": f"📚 {analysis.get('main_topic', 'Study Guide')}",
                "executive_summary": "Comprehensive study materials.",
                "sections": [{"title": "Overview", "key_points": analysis.get("themes", []), "requires_diagram": False}],
                "key_takeaways": []
            }
        
        # Stage 3: Generate deep content for each section
        await emit_progress("notes", 45, "Writing detailed sections...")
        import asyncio
        sections_html = []
        for i, section in enumerate(outline.get("sections", [])[:5]):  # Limit to 5 sections
            try:
                if i > 0: await asyncio.sleep(1.5) # Space out section calls
                print(f"[DeepGenerator] Generating section {i+1}: {section.get('title')}")
                section_content = await self._generate_deep_section(section, text, language)
                sections_html.append(f"""
                <section class="research-section" id="section-{i}">
                    <h2>📌 {section.get('title')}</h2>
                    {section_content}
                </section>
                """)
            except Exception as e:
                print(f"[DeepGenerator] Section {i+1} failed: {e}")
        
        # Stage 4: Generate visual elements
        concept_map = ""
        flowchart = ""
        try:
            await asyncio.sleep(2) # Delay before visuals
            concept_map = await self._generate_concept_map(analysis)
            print("[DeepGenerator] Concept map generated")
        except Exception as e:
            print(f"[DeepGenerator] Concept map failed: {e}")
        
        try:
            await asyncio.sleep(1) # Small delay between visuals
            flowchart = await self._generate_process_flowchart(text, analysis)
            if flowchart:
                print("[DeepGenerator] Flowchart generated")
        except Exception as e:
            print(f"[DeepGenerator] Flowchart failed: {e}")
        
        # Stage 5: Generate study materials
        # Calculate dynamic counts based on content length and complexity
        word_count = len(text.split())
        complexity = self._estimate_complexity(text)
        
        # Flashcards: 12-20 based on content
        if complexity in ["comprehensive", "detailed"] or word_count > 3000:
            flashcard_count = 20
        elif complexity == "moderate" or word_count > 1500:
            flashcard_count = 16
        else:
            flashcard_count = 12
        
        # Quizzes: 5-10 based on content
        if complexity in ["comprehensive", "detailed"] or word_count > 3000:
            quiz_count = 10
        elif complexity == "moderate" or word_count > 1500:
            quiz_count = 8
        else:
            quiz_count = 5
        
        print(f"[DeepGenerator] Content: {word_count} words, complexity: {complexity} -> {flashcard_count} flashcards, {quiz_count} quizzes")
        
        await emit_progress("flashcards", 70, f"Creating {flashcard_count} flashcards...")
        flashcards = []
        quizzes = []
        try:
            await asyncio.sleep(2) # Delay before materials
            flashcards = await self._generate_flashcards(text, count=flashcard_count)
            print(f"[DeepGenerator] Generated {len(flashcards)} flashcards")
        except Exception as e:
            print(f"[DeepGenerator] Flashcards failed: {e}")
        
        await emit_progress("quizzes", 80, f"Generating {quiz_count} quiz questions...")
        try:
            await asyncio.sleep(1) # Delay before quizzes
            quizzes = await self._generate_quizzes(text, count=quiz_count)
            print(f"[DeepGenerator] Generated {len(quizzes)} quizzes")
        except Exception as e:
            print(f"[DeepGenerator] Quizzes failed: {e}")

        # Stage 6: Synthesis & "How the Pieces Fit Together"
        await emit_progress("recommendations", 88, "Creating synthesis & summary...")
        synthesis_content = ""
        try:
            print(f"[DeepGenerator] Generating Synthesis...")
            prompt = f"""Based on the following analysis and generated sections, create a synthesis that explains how everything fits together.
            
            Analysis:
            {json.dumps(analysis, indent=2)}
            
            Outline:
            {json.dumps(outline, indent=2)}
            
            Generate three special sections in HTML:
            1. <div class="fit-together"><h3>🤝 How the Pieces Fit Together</h3>...content...</div>
            2. <div class="why-matters"><h3>🎯 Why This Might Matter</h3>...content...</div>
            3. <div class="quick-summary"><h3>✨ Quick Reference Summary</h3>...content...</div>
            
            Use HTML tables in the summary if appropriate. 
            """
            
            messages = [
                LLMMessage(role="system", content="You are an expert at synthesizing complex information. Use semantic HTML."),
                LLMMessage(role="user", content=prompt)
            ]
            
            response = await self.llm.generate(messages, max_tokens=3000)
            synthesis_content = response.content
        except Exception as e:
            print(f"[DeepGenerator] Synthesis failed: {e}")
        
        # Compile final document
        notes_html = f"""
<article class="research-notes">
    <header class="research-header">
        <h1>{outline.get('title', '📚 Research Notes')}</h1>
        <div class="executive-summary">
            <p><strong>📋 Executive Summary:</strong> {outline.get('executive_summary', '')}</p>
        </div>
        <div class="key-insights">
            <h3>🎯 Key Takeaways</h3>
            <ul>
                {''.join(f'<li>{t}</li>' for t in outline.get('key_takeaways', [])[:5])}
            </ul>
        </div>
    </header>

    {"".join(sections_html)}

    {synthesis_content}

    {f'''
    <section class="visual-summary">
        <h2>🗺️ Concept Map</h2>
        <div class="mermaid">
{concept_map}
        </div>
    </section>
    ''' if concept_map else ''}

    {f'''
    <section class="process-flow">
        <h2>📊 Process Flow</h2>
        <div class="mermaid">
{flowchart}
        </div>
    </section>
    ''' if flowchart else ''}

    <footer class="research-footer">
        <h2>🚀 Recommendations</h2>
        <p>Based on this content, here are your next steps for deeper understanding:</p>
        <ul>
            <li>Review the concept map to understand relationships</li>
            <li>Test yourself with the flashcards and quizzes</li>
            <li>Use the AI Tutor to ask specific questions about difficult concepts</li>
        </ul>
    </footer>
</article>
"""
        # Stage 6: Generate YouTube and resource recommendations
        youtube_links = []
        website_links = []
        try:
            search_topics = analysis.get('themes', [])[:4]
            main_topic = analysis.get('main_topic', '')
            content_type = analysis.get('content_type', 'mixed')
            
            # Generate better YouTube search links with varied query types
            youtube_queries = [
                (main_topic, "full course tutorial"),
                (search_topics[0] if search_topics else main_topic, "explained simply"),
                (search_topics[1] if len(search_topics) > 1 else main_topic, "crash course"),
            ]
            
            for topic, query_type in youtube_queries:
                if topic:
                    search_query = f"{topic} {query_type}".replace(' ', '+')
                    youtube_links.append({
                        "title": f"📺 {topic.title()} - {query_type.title()}",
                        "url": f"https://www.youtube.com/results?search_query={search_query}",
                        "description": f"Video tutorials about {topic}"
                    })
            
            # Generate website links based on content type
            encoded_topic = main_topic.replace(' ', '+')
            wiki_topic = main_topic.replace(' ', '_')
            
            # Core resources for all topics
            website_links.append({
                "title": f"📖 Wikipedia: {main_topic}",
                "url": f"https://en.wikipedia.org/wiki/{wiki_topic}",
                "description": "Comprehensive encyclopedia article"
            })
            
            website_links.append({
                "title": f"🎓 Khan Academy",
                "url": f"https://www.khanacademy.org/search?referer=%2F&page_search_query={encoded_topic}",
                "description": "Free educational courses and lessons"
            })
            
            # Add Coursera for deeper learning
            website_links.append({
                "title": f"🎓 Coursera Courses",
                "url": f"https://www.coursera.org/search?query={encoded_topic}",
                "description": "Professional online courses"
            })
            
            # Add content-type specific resources
            if content_type in ["technical", "procedural"]:
                website_links.append({
                    "title": f"💻 Stack Overflow",
                    "url": f"https://stackoverflow.com/search?q={encoded_topic}",
                    "description": "Technical Q&A and solutions"
                })
                website_links.append({
                    "title": f"📚 MDN Web Docs",
                    "url": f"https://developer.mozilla.org/en-US/search?q={encoded_topic}",
                    "description": "Web development documentation"
                })
            elif content_type == "conceptual":
                website_links.append({
                    "title": f"📰 Medium Articles",
                    "url": f"https://medium.com/search?q={encoded_topic}",
                    "description": "In-depth articles and explanations"
                })
            
            # Add Google Scholar for research
            website_links.append({
                "title": f"🔬 Google Scholar",
                "url": f"https://scholar.google.com/scholar?q={encoded_topic}",
                "description": "Academic papers and research"
            })
            
            print(f"[DeepGenerator] Generated {len(youtube_links)} YouTube and {len(website_links)} web links")
        except Exception as e:
            print(f"[DeepGenerator] Resource links failed: {e}")
        
        # Generate dynamic study recommendations based on content
        # Use outline sections for focus areas (more reliable than themes)
        section_titles = [s.get('title', '') for s in outline.get('sections', []) if s.get('title')][:5]
        if section_titles:
            focus_areas_html = ''.join(f'<li><strong>{title}</strong> - Master this key concept</li>' for title in section_titles)
        else:
            # Fallback to themes if no sections
            key_themes = analysis.get('themes', [])[:5]
            focus_areas_html = ''.join(f'<li><strong>{theme}</strong> - Master this key concept</li>' for theme in key_themes)
        
        # Use flashcard fronts as important terms (they contain actual key concepts)
        key_terms = [fc.get('front', '') for fc in flashcards[:6] if fc.get('front')]
        if key_terms:
            terms_html = ', '.join(f'<code>{term}</code>' for term in key_terms)
        else:
            # Fallback to entities
            key_entities = analysis.get('key_entities', [])[:6]
            terms_html = ', '.join(f'<code>{entity}</code>' for entity in key_entities) if key_entities else 'Review the flashcards for key terms'
        
        # Get key takeaways for additional context
        key_takeaways = outline.get('key_takeaways', [])[:3]
        takeaways_html = ''
        if key_takeaways:
            takeaways_html = f'''
    <h4>📌 Key Takeaways</h4>
    <ul>
        {''.join(f'<li>{t}</li>' for t in key_takeaways)}
    </ul>
'''
        
        recommendations_html = f"""
<div class="recommendations-content">
    <h4>🎯 Key Focus Areas</h4>
    <p>Based on your content, prioritize understanding these topics:</p>
    <ul>
        {focus_areas_html if focus_areas_html else '<li>Review all sections systematically</li>'}
    </ul>
    
    <h4>📝 Important Terms to Master</h4>
    <p>{terms_html}</p>
    {takeaways_html}
    <h4>🚀 Recommended Study Path</h4>
    <ol>
        <li><strong>Quick Review</strong> - Read the concept map to see how ideas connect</li>
        <li><strong>Active Recall</strong> - Test yourself with the {len(flashcards)} flashcards</li>
        <li><strong>Self-Assessment</strong> - Complete the {len(quizzes)} quiz questions</li>
        <li><strong>Deep Dive</strong> - Use the AI Tutor to clarify any confusing concepts</li>
        <li><strong>External Resources</strong> - Watch the recommended YouTube videos for visual explanations</li>
    </ol>
    
    <h4>💡 Pro Tips</h4>
    <ul>
        <li>Space out your study sessions over multiple days for better retention</li>
        <li>Try explaining concepts out loud - teaching reinforces learning</li>
        <li>Focus on understanding relationships between concepts, not just memorizing facts</li>
        <li>If a concept is unclear, ask the AI Tutor specific questions about it</li>
    </ul>
</div>
"""
        
        return {
            "title": outline.get("title", "📚 Research Notes"),
            "summary": outline.get("executive_summary", ""),
            "content": notes_html,
            "notes": notes_html,  # Alias for compatibility
            "flashcards": flashcards,
            "quizzes": quizzes,
            "key_concepts": analysis.get("key_entities", []),
            "recommendations": recommendations_html,
            "youtube_links": youtube_links,
            "website_links": website_links,
            "diagrams": {
                "concept_map": concept_map,
                "flowchart": flowchart
            }
        }


# Default instance
deep_content_generator = DeepContentGenerator()
