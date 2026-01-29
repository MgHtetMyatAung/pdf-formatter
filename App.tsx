
import React, { useState, useCallback, useEffect } from 'react';
import { Layout } from './components/Layout';
import { extractJsonFromPdf } from './services/geminiService';
import { AppState } from './types';

const PROCESSING_MESSAGES = [
  "Reading document structure...",
  "Analyzing text content...",
  "Identifying key-value pairs...",
  "Formatting structured JSON...",
  "Optimizing results...",
];

export default function App() {
  const [state, setState] = useState<AppState>({
    file: null,
    status: 'idle',
    result: null,
    error: null,
  });

  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    let interval: any;
    if (state.status === 'processing') {
      interval = setInterval(() => {
        setCurrentMessageIndex((prev) => (prev + 1) % PROCESSING_MESSAGES.length);
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [state.status]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setState(prev => ({ ...prev, file, error: null, result: null, status: 'idle' }));
    } else if (file) {
      setState(prev => ({ ...prev, error: "Please upload a valid PDF file." }));
    }
  };

  const processFile = async () => {
    if (!state.file) return;

    setState(prev => ({ ...prev, status: 'processing', error: null }));
    try {
      const jsonData = await extractJsonFromPdf(state.file);
      setState(prev => ({
        ...prev,
        status: 'success',
        result: { json: jsonData, rawResponse: JSON.stringify(jsonData, null, 2) },
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        status: 'error',
        error: err.message || "An error occurred while processing the PDF.",
      }));
    }
  };

  const copyToClipboard = () => {
    if (state.result?.rawResponse) {
      navigator.clipboard.writeText(state.result.rawResponse);
      alert("JSON copied to clipboard!");
    }
  };

  const downloadJson = () => {
    if (!state.result?.rawResponse) return;
    const blob = new Blob([state.result.rawResponse], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.file?.name.replace('.pdf', '') || 'data'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Layout>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Section: Upload and Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-2">Upload PDF</h2>
            <p className="text-slate-500 mb-8">
              Transform invoices, reports, or lists into structured JSON data in seconds.
            </p>

            <div className="space-y-4">
              <label className="block">
                <div className={`
                  relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer text-center
                  ${state.file ? 'border-indigo-400 bg-indigo-50/30' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
                `}>
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={handleFileChange} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-3">
                    <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div className="text-sm font-medium text-slate-700">
                      {state.file ? state.file.name : "Click to browse or drag PDF"}
                    </div>
                    {!state.file && <p className="text-xs text-slate-400">PDF up to 10MB</p>}
                  </div>
                </div>
              </label>

              {state.error && (
                <div className="p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg flex items-start gap-2">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {state.error}
                </div>
              )}

              <button
                onClick={processFile}
                disabled={!state.file || state.status === 'processing'}
                className={`
                  w-full py-3.5 px-4 rounded-xl font-semibold text-white transition-all shadow-md active:scale-[0.98]
                  flex items-center justify-center gap-2
                  ${!state.file || state.status === 'processing' 
                    ? 'bg-slate-300 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200'}
                `}
              >
                {state.status === 'processing' ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Processing...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Convert to JSON
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="bg-indigo-900 rounded-2xl p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2">How it works</h3>
              <ul className="space-y-3 text-sm text-indigo-100">
                <li className="flex gap-2">
                  <span className="text-indigo-400 font-bold">01.</span>
                  Upload any PDF file regardless of complexity.
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-400 font-bold">02.</span>
                  Our AI vision model analyzes text and spatial relationships.
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-400 font-bold">03.</span>
                  Get clean, validated JSON with relevant keys and hierarchies.
                </li>
              </ul>
            </div>
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-indigo-500 rounded-full opacity-20 blur-2xl"></div>
          </div>
        </div>

        {/* Right Section: Results Display */}
        <div className="lg:col-span-7">
          <div className="bg-slate-900 rounded-2xl shadow-xl border border-slate-800 flex flex-col h-[600px] overflow-hidden">
            <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <span className="ml-4 text-xs font-mono text-slate-400 uppercase tracking-widest">output.json</span>
              </div>
              
              {state.status === 'success' && (
                <div className="flex gap-2">
                  <button 
                    onClick={copyToClipboard}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
                    title="Copy to clipboard"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  </button>
                  <button 
                    onClick={downloadJson}
                    className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
                    title="Download JSON"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-auto p-6 font-mono text-sm">
              {state.status === 'idle' && (
                <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center px-4">
                  <div className="mb-4 text-slate-700 opacity-20">
                    <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <p className="max-w-xs">Upload a file and click "Convert to JSON" to see extracted data here.</p>
                </div>
              )}

              {state.status === 'processing' && (
                <div className="h-full flex flex-col items-center justify-center space-y-4">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '200ms' }}></div>
                    <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '400ms' }}></div>
                  </div>
                  <p className="text-indigo-400 font-medium animate-pulse">
                    {PROCESSING_MESSAGES[currentMessageIndex]}
                  </p>
                </div>
              )}

              {state.status === 'success' && state.result && (
                <pre className="text-indigo-300">
                  {state.result.rawResponse}
                </pre>
              )}

              {state.status === 'error' && (
                <div className="text-red-400">
                  <span className="font-bold">// Error:</span>
                  <p className="mt-2 text-red-300 opacity-80">{state.error}</p>
                  <p className="mt-4 text-slate-500 italic">Suggestion: Ensure the PDF is not password protected and contains legible text or clear scans.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
