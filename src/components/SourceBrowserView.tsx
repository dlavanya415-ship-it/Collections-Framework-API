import React, { useState } from 'react';
import { Check, Copy, FileCode } from 'lucide-react';
import { JAVA_PROJECT_FILES } from '../data/javaProjectFiles';

export const SourceBrowserView: React.FC = () => {
  const [activeId, setActiveId] = useState(JAVA_PROJECT_FILES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeFile =
    JAVA_PROJECT_FILES.find((file) => file.id === activeId) ?? JAVA_PROJECT_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedId(activeFile.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* File Tree Navigation */}
      <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50">
          <h2 className="text-sm font-semibold text-slate-900">Java 17 &amp; JUnit 5 Files</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Run <span className="font-mono">mvn test</span> or{' '}
            <span className="font-mono">mvn compile exec:java</span>
          </p>
        </div>
        <div className="divide-y divide-slate-100">
          {JAVA_PROJECT_FILES.map((file) => {
            const isActive = file.id === activeFile.id;
            return (
              <button
                key={file.id}
                type="button"
                onClick={() => setActiveId(file.id)}
                className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                  isActive ? 'bg-blue-50 text-blue-900' : 'hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileCode
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  />
                  <span className="font-mono text-xs font-medium truncate">{file.label}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500 pl-6">{file.role}</p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Code Viewer */}
      <section className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h3 className="font-mono text-xs font-semibold text-slate-900 truncate">
              {activeFile.path}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{activeFile.role}</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedId === activeFile.id ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Source
              </>
            )}
          </button>
        </div>

        <div className="bg-slate-950 text-slate-100 p-4 overflow-x-auto max-h-[680px]">
          <pre className="font-mono text-xs leading-relaxed">
            <code>{activeFile.content}</code>
          </pre>
        </div>
      </section>
    </div>
  );
};
