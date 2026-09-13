import { useEffect, useRef, type FC } from 'react';
import mermaid from 'mermaid';
import { HiSparkles } from 'react-icons/hi';

// ============================================================================
// Types
// ============================================================================

interface ResearchNotesProps {
  /** HTML content of the research notes */
  content: string;
  /** Optional CSS class */
  className?: string;
}

// ============================================================================
// Component
// ============================================================================

/**
 * Component for rendering rich AI-generated research notes.
 * Handles Mermaid diagrams, interactive elements, and styling.
 */
const ResearchNotes: FC<ResearchNotesProps> = ({ content, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initialize mermaid
    mermaid.initialize({
      startOnLoad: false,
      theme: 'neutral',
      securityLevel: 'loose',
      suppressErrorRendering: true,
      logLevel: 5, // fatal only
      themeVariables: {
        primaryColor: '#f3f4f6',
        primaryTextColor: '#111827',
        primaryBorderColor: '#d1d5db',
        lineColor: '#6b7280',
        secondaryColor: '#f9fafb',
        tertiaryColor: '#f3f4f6',
        background: '#ffffff',
        mainBkg: '#f9fafb',
        nodeBorder: '#d1d5db',
        clusterBkg: '#f3f4f6',
        clusterBorder: '#d1d5db',
        titleColor: '#111827',
        edgeLabelBackground: '#f9fafb',
      },
      flowchart: { curve: 'basis', padding: 20 },
    });
  }, []);

  useEffect(() => {
    const showFallback = (element: HTMLElement, rawCode: string) => {
      element.innerHTML = `
        <div class="bg-neutral-100 p-5 rounded-xl border border-neutral-200 shadow-sm">
          <div class="flex items-center gap-2 mb-3 text-neutral-600">
            <span class="text-lg">📊</span>
            <span class="font-semibold text-sm">Diagram Code</span>
          </div>
          <pre class="text-neutral-700 text-xs overflow-auto bg-white p-3 rounded-lg border border-neutral-200 font-mono leading-relaxed max-h-64 whitespace-pre-wrap">${rawCode.substring(0, 800)}${rawCode.length > 800 ? '\n...' : ''}</pre>
        </div>
      `;
      element.setAttribute('data-processed', 'fallback');
    };

    const renderMermaidDiagrams = async () => {
      if (!containerRef.current) return;

      const mermaidElements = containerRef.current.querySelectorAll('.mermaid');
      
      for (let i = 0; i < mermaidElements.length; i++) {
        const element = mermaidElements[i] as HTMLElement;
        
        // Skip if already processed
        if (element.getAttribute('data-processed')) continue;

        const rawCode = element.textContent?.trim() || '';
        
        // If no code, mark as empty
        if (!rawCode) {
          element.setAttribute('data-processed', 'empty');
          continue;
        }

        // Sanitize diagram code 
        let finalCode = rawCode;

        // 1. Remove "mermaid" prefix if AI included it
        const lines = finalCode.split('\n');
        if (lines[0].trim().toLowerCase() === 'mermaid') {
          finalCode = lines.slice(1).join('\n').trim();
        }

        // 2. Fix common shorthand/typo keywords
        const firstLine = finalCode.split('\n')[0].trim().toLowerCase();
        
        // sequence → sequenceDiagram
        if (firstLine === 'sequence' || firstLine.startsWith('sequence ') || 
            (firstLine.startsWith('sequence') && !firstLine.startsWith('sequencediagram'))) {
          const rest = finalCode.replace(/^sequence\s*/i, '').trim();
          finalCode = 'sequenceDiagram\n' + rest;
        }
        
        // flow → flowchart TD
        if (firstLine === 'flow' || (firstLine.startsWith('flow ') && !firstLine.startsWith('flowchart'))) {
          const rest = finalCode.replace(/^flow\s*/i, '').trim();
          finalCode = 'flowchart TD\n' + rest;
        }
        
        // class → classDiagram
        if (firstLine === 'class' || (firstLine.startsWith('class ') && !firstLine.startsWith('classdiagram'))) {
          const rest = finalCode.replace(/^class\s*/i, '').trim();
          finalCode = 'classDiagram\n' + rest;
        }
        
        // state → stateDiagram-v2
        if (firstLine === 'state' || (firstLine.startsWith('state ') && !firstLine.startsWith('statediagram'))) {
          const rest = finalCode.replace(/^state\s*/i, '').trim();
          finalCode = 'stateDiagram-v2\n' + rest;
        }

        // 3. Special handling for mindmaps
        if (finalCode.toLowerCase().startsWith('mindmap')) {
          // Clean up mindmap-specific issues
          const mmLines = finalCode.split('\n');
          const cleanLines: string[] = [];
          
          for (const line of mmLines) {
            let cleanLine = line;
            
            // Remove any markdown artifacts
            cleanLine = cleanLine.replace(/\*\*/g, '');
            cleanLine = cleanLine.replace(/`/g, '');
            
            // Fix common AI mistakes in labels
            if (!line.includes('root((') && !line.trim().match(/^mindmap$/i)) {
              // Remove any stray parentheses/brackets from non-root lines
              const indent = line.length - line.trimStart().length;
              let label = line.trim().replace(/[\[\]\(\)\{\}]/g, '');
              // Remove quotes
              label = label.replace(/['"]/g, '');
              if (label) {
                cleanLine = ' '.repeat(indent) + label;
              }
            }
            
            if (cleanLine.trim()) {
              cleanLines.push(cleanLine);
            }
          }
          
          finalCode = cleanLines.join('\n');
        }

        // 4. Auto-detect missing diagram type
        const validTypes = ['graph ', 'flowchart ', 'pie', 'sequencediagram', 'classdiagram', 
          'statediagram', 'erdiagram', 'gantt', 'journey', 'gitgraph', 'mindmap', 'timeline', 'xychart', 'block'];
        const hasValidType = validTypes.some(t => finalCode.toLowerCase().startsWith(t.toLowerCase()));
        
        if (!hasValidType) {
          // Check if it looks like a sequence diagram (has participant, ->>)
          if (finalCode.includes('participant') || finalCode.includes('->>' ) || finalCode.includes('-->>')) {
            finalCode = 'sequenceDiagram\n' + finalCode;
          } else if (finalCode.includes('-->') || finalCode.includes('---') || finalCode.includes('==>')) {
            finalCode = 'flowchart TD\n' + finalCode;
          } else {
            // Can't determine type, show fallback
            showFallback(element, rawCode);
            continue;
          }
        }
        
        try {
          const id = `mermaid-${Date.now()}-${Math.random().toString(36).substring(2, 7)}-${i}`;
          const { svg } = await mermaid.render(id, finalCode);
          
          if (svg && svg.includes('<svg')) {
            element.innerHTML = svg;
            element.setAttribute('data-processed', 'true');
            
            // Make SVG responsive
            const svgElement = element.querySelector('svg');
            if (svgElement) {
              svgElement.style.maxWidth = '100%';
              svgElement.style.height = 'auto';
              svgElement.style.display = 'block';
              svgElement.style.margin = '0 auto';
            }
          } else {
            throw new Error('Invalid SVG output');
          }
        } catch (error) {
          console.error('[ResearchNotes] Mermaid render failed:', error, '\nCode:', finalCode.substring(0, 200));
          showFallback(element, rawCode);
        }
      }

      // Final pass: ensure no empty .mermaid boxes remain
      const allMermaid = containerRef.current.querySelectorAll('.mermaid');
      allMermaid.forEach((el, idx) => {
        const htmlEl = el as HTMLElement;
        if (!htmlEl.getAttribute('data-processed') || htmlEl.innerHTML.trim() === '') {
          const code = htmlEl.textContent?.trim() || `[Diagram ${idx + 1}]`;
          showFallback(htmlEl, code);
        }
      });
    };

    // Delay to ensure DOM is ready
    const timer = setTimeout(renderMermaidDiagrams, 150);
    return () => clearTimeout(timer);
  }, [content]);

  if (!content) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-20 h-20 bg-neutral-100 rounded-full flex items-center justify-center mb-4 border border-neutral-200">
          <HiSparkles className="text-4xl text-neutral-500" />
        </div>
        <h3 className="text-xl font-bold text-neutral-900 mb-2">No Research Notes Yet</h3>
        <p className="text-neutral-600 text-sm">
          Click "Assist AI" to generate comprehensive research content.
        </p>
      </div>
    );
  }

  return (
    <div className={`research-notes-container ${className}`}>
      {/* Custom Styles for Research Notes */}
      <style>{`
        .research-notes-container {
          color: #374151;
          font-size: 1rem;
          line-height: 1.75;
        }
        
        .research-notes-container article {
          max-width: 100%;
        }
        
        .research-notes-container h1 {
          font-size: 2rem;
          font-weight: 700;
          color: #111827;
          margin-bottom: 1rem;
          border-bottom: 2px solid #e5e7eb;
          padding-bottom: 0.75rem;
        }
        
        .research-notes-container h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: #111827;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }
        
        .research-notes-container h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #374151;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }
        
        .research-notes-container p {
          margin-bottom: 1rem;
          color: #4b5563;
        }
        
        .research-notes-container ul, 
        .research-notes-container ol {
          margin-bottom: 1rem;
          padding-left: 1.5rem;
        }
        
        .research-notes-container li {
          margin-bottom: 0.5rem;
          color: #4b5563;
        }
        
        .research-notes-container strong {
          color: #111827;
          font-weight: 600;
        }
        
        .research-notes-container code {
          background: #f3f4f6;
          color: #374151;
          padding: 0.125rem 0.375rem;
          border-radius: 0.25rem;
          font-size: 0.875em;
          border: 1px solid #e5e7eb;
        }
        
        .research-notes-container pre {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.5rem;
          padding: 1rem;
          overflow-x: auto;
          margin-bottom: 1rem;
        }
        
        .research-notes-container table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          margin-bottom: 1.25rem;
          font-size: 0.9375rem;
          border-radius: 0.75rem;
          overflow: hidden;
          border: 1px solid #e5e7eb;
        }
        
        .research-notes-container th {
          background: #f3f4f6;
          color: #111827;
          font-weight: 600;
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .research-notes-container td {
          padding: 1rem;
          border-bottom: 1px solid #e5e7eb;
          color: #4b5563;
          vertical-align: top;
        }
        
        .research-notes-container tr:last-child td {
          border-bottom: none;
        }
        
        .research-notes-container tr:nth-child(even) {
          background: #f9fafb;
        }
        
        .research-notes-container details {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 1rem;
          margin-bottom: 1rem;
        }
        
        .research-notes-container summary {
          cursor: pointer;
          font-weight: 600;
          color: #111827;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .research-notes-container details[open] summary {
          margin-bottom: 0.75rem;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 0.75rem;
        }
        
        .research-notes-container .mermaid {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 1rem;
          margin: 1rem 0;
          overflow-x: auto;
        }
        
        .research-notes-container section {
          margin-bottom: 1rem;
          padding: 1rem;
          background: #ffffff;
          border-radius: 1rem;
          border: 1px solid #e5e7eb;
        }
        
        .research-notes-container .research-header {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          padding: 1rem;
          margin-bottom: 1rem;
        }
        
        .research-notes-container .executive-summary {
          background: #f9fafb;
          border-radius: 0.75rem;
          padding: 1rem;
          margin-top: 1rem;
          border: 1px solid #e5e7eb;
        }
        
        .research-notes-container .key-insights ul {
          display: grid;
          gap: 0.5rem;
          list-style: none;
          padding: 0;
        }
        
        .research-notes-container .key-insights li {
          display: flex;
          align-items: flex-start;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 0.5rem;
        }
        
        .research-notes-container .key-insights li::before {
          content: "✓";
          color: #16a34a;
          font-weight: bold;
        }
        
        .research-notes-container .research-footer {
          background: #f9fafb;
          border: 1px solid #e5e7eb;
          border-radius: 1rem;
          padding: 1.5rem;
          margin-top: 1.5rem;
        }
        
        .research-notes-container .fit-together,
        .research-notes-container .why-matters,
        .research-notes-container .quick-summary {
          border-left: 4px solid #d1d5db;
          background: #f9fafb;
          padding: 1.25rem !important;
          margin-bottom: 1.5rem;
          border-radius: 0 1rem 1rem 0;
          border: 1px solid #e5e7eb;
        }
        
        .research-notes-container .why-matters {
          border-left-color: #f59e0b;
        }
        
        .research-notes-container .quick-summary {
          border-left-color: #22c55e;
        }

        /* Dark mode: high contrast for notes content */
        .dark .research-notes-container {
          color: #e2e8f0;
        }
        .dark .research-notes-container h1 {
          color: #f1f5f9;
          border-bottom-color: #475569;
        }
        .dark .research-notes-container h2,
        .dark .research-notes-container h3 {
          color: #f1f5f9;
        }
        .dark .research-notes-container p,
        .dark .research-notes-container li {
          color: #cbd5e1;
        }
        .dark .research-notes-container strong {
          color: #f8fafc;
        }
        .dark .research-notes-container code {
          background: #334155;
          color: #e2e8f0;
          border-color: #475569;
        }
        .dark .research-notes-container pre {
          background: #1e293b;
          border-color: #475569;
        }
        .dark .research-notes-container table {
          border-color: #475569;
        }
        .dark .research-notes-container th {
          background: #334155;
          color: #f1f5f9;
          border-bottom-color: #475569;
        }
        .dark .research-notes-container td {
          color: #cbd5e1;
          border-bottom-color: #334155;
        }
        .dark .research-notes-container tr:nth-child(even) {
          background: rgba(255,255,255,0.03);
        }
        .dark .research-notes-container details {
          background: #1e293b;
          border-color: #475569;
        }
        .dark .research-notes-container summary {
          color: #f1f5f9;
        }
        .dark .research-notes-container details[open] summary {
          border-bottom-color: #475569;
        }
        .dark .research-notes-container .mermaid {
          background: #1e293b;
          border-color: #475569;
        }
        .dark .research-notes-container section {
          background: #1e293b;
          border-color: #475569;
        }
        .dark .research-notes-container .research-header {
          background: #1e293b;
          border-color: #475569;
        }
        .dark .research-notes-container .executive-summary {
          background: #334155;
          border-color: #475569;
        }
        .dark .research-notes-container .key-insights li {
          background: rgba(34, 197, 94, 0.15);
          border-color: #166534;
        }
        .dark .research-notes-container .key-insights li::before {
          color: #4ade80;
        }
        .dark .research-notes-container .research-footer {
          background: #1e293b;
          border-color: #475569;
        }
        .dark .research-notes-container .fit-together,
        .dark .research-notes-container .why-matters,
        .dark .research-notes-container .quick-summary {
          background: #334155;
          border-color: #475569;
          border-left-color: #64748b;
        }
        .dark .research-notes-container .why-matters {
          border-left-color: #f59e0b;
        }
        .dark .research-notes-container .quick-summary {
          border-left-color: #22c55e;
        }

        /* Suppress Mermaid global error UI that appends to body */
        #mermaid-error-svg, 
        .mermaid-error,
        [id^="dmermaid-"] {
          display: none !important;
          visibility: hidden !important;
          height: 0 !important;
          width: 0 !important;
          position: absolute !important;
          pointer-events: none !important;
        }
      `}</style>
      
      {/* Render the HTML content */}
      <div 
        ref={containerRef}
        dangerouslySetInnerHTML={{ __html: content }} 
      />
    </div>
  );
};

export default ResearchNotes;
