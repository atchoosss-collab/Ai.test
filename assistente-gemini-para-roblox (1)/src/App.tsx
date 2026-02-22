import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Code2, 
  Zap, 
  Copy, 
  Check, 
  Terminal, 
  Cpu, 
  BookOpen, 
  Settings, 
  Sparkles, 
  RefreshCw,
  MessageSquare,
  Info,
  ShieldCheck
} from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const PLUGIN_LUAU_CODE = `-- [[ ASSISTENTE GEMINI - MODO MANUAL ]]
-- Como o Google bloqueia conexões diretas do Roblox, 
-- use a aba "Assistente" no AI Studio para gerar o código
-- e cole-o nos seus scripts.

print("🚀 Assistente Gemini pronto! Use a interface web para gerar códigos.")
`;

export default function App() {
  const [prompt, setPrompt] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'assistant' | 'plugin'>('assistant');
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [{
          role: "user",
          parts: [{ text: `Você é um desenvolvedor especialista em Roblox Luau. 
          Gere um código Luau de alta qualidade para a seguinte solicitação: "${prompt}".
          
          REGRAS:
          1. Retorne APENAS o código Luau puro.
          2. Não use markdown (sem \`\`\`).
          3. Adicione comentários úteis em Português.
          4. Use as melhores práticas do Roblox Studio.` }]
        }],
      });

      const text = response.text;
      const cleanCode = text.replace(/```(?:lua|luau)?/g, "").replace(/```/g, "").trim();
      setGeneratedCode(cleanCode);
    } catch (err: any) {
      console.error('Geração falhou:', err);
      setError("Falha ao gerar: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#0F0F12] text-[#E6E6E6] font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-white/5 bg-[#151619] px-6 py-4 flex items-center justify-between sticky top-0 z-50 backdrop-blur-md bg-opacity-80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Cpu className="text-black w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">Roblox <span className="text-emerald-500">Gemini</span> AI</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-500 font-mono font-bold">Motor de Scripting Neural</p>
          </div>
        </div>
        <nav className="flex gap-1 bg-black/40 p-1 rounded-lg border border-white/5">
          <button 
            onClick={() => setActiveTab('assistant')}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'assistant' ? "bg-[#2A2B2F] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Zap size={14} /> Assistente
          </button>
          <button 
            onClick={() => setActiveTab('plugin')}
            className={cn(
              "px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2",
              activeTab === 'plugin' ? "bg-[#2A2B2F] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            <Terminal size={14} /> Plugin Studio
          </button>
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {activeTab === 'assistant' ? (
          <>
            {/* Left Column: Input */}
            <div className="lg:col-span-5 space-y-6">
              <section className="bg-[#151619] border border-white/5 rounded-2xl p-6 shadow-2xl">
                <div className="flex items-center gap-2 mb-4 text-emerald-500">
                  <MessageSquare size={18} />
                  <h2 className="text-sm font-bold uppercase tracking-wider">Interface de Prompt</h2>
                </div>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Ex: Crie um sistema de rodadas com um lobby e teletransporte para um mapa aleatório..."
                  className="w-full h-48 bg-black/40 border border-white/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none placeholder:text-zinc-700"
                />
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt}
                  className="w-full mt-4 bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 disabled:hover:bg-emerald-500 text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="animate-spin" size={18} />
                      Sintetizando...
                    </>
                  ) : (
                    <>
                      <Sparkles size={18} />
                      Gerar Script Luau
                    </>
                  )}
                </button>
              </section>

              <section className="bg-[#151619] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4 text-zinc-400">
                  <BookOpen size={18} />
                  <h2 className="text-sm font-bold uppercase tracking-wider">Dicas Rápidas</h2>
                </div>
                <ul className="space-y-3 text-sm text-zinc-500">
                  <li className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>Seja específico sobre os Serviços do Roblox (ex: "Use DataStoreService para salvar moedas").</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>Peça otimizações ou explicações se o código for complexo.</span>
                  </li>
                  <li className="flex gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <span>O assistente entende a sintaxe específica do Luau, como verificação de tipos.</span>
                  </li>
                </ul>
              </section>
            </div>

            {/* Right Column: Output */}
            <div className="lg:col-span-7">
              <div className="bg-[#151619] border border-white/5 rounded-2xl overflow-hidden shadow-2xl h-full flex flex-col min-h-[500px]">
                <div className="bg-black/40 px-6 py-3 border-b border-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <span className="ml-2 text-xs font-mono text-zinc-500">saida.lua</span>
                  </div>
                  {generatedCode && (
                    <button 
                      onClick={() => copyToClipboard(generatedCode)}
                      className="text-zinc-400 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-medium"
                    >
                      {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                      {copied ? 'Copiado!' : 'Copiar Código'}
                    </button>
                  )}
                </div>
                <div className="flex-1 overflow-auto bg-[#0F0F12] p-4 font-mono text-sm leading-relaxed custom-scrollbar">
                  {generatedCode ? (
                    <SyntaxHighlighter
                      language="lua"
                      style={vscDarkPlus}
                      customStyle={{ background: 'transparent', padding: 0 }}
                    >
                      {generatedCode}
                    </SyntaxHighlighter>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-700 space-y-4 py-20">
                      <Code2 size={48} strokeWidth={1} />
                      <p className="text-sm">O código gerado aparecerá aqui</p>
                    </div>
                  )}
                  {error && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs mt-4">
                      {error}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="lg:col-span-12 space-y-6">
            <div className="bg-[#151619] border border-white/5 rounded-3xl p-12 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
                <Settings size={200} />
              </div>

              <div className="relative z-10 max-w-3xl">
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white tracking-tight">Instalação do Plugin</h2>
                    <p className="text-zinc-500 text-sm">Siga os passos para integrar a IA ao seu Roblox Studio</p>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="flex gap-6">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-500 font-bold">1</div>
                    <div>
                      <h3 className="text-white font-bold mb-2">Configure a URL do Servidor</h3>
                      <p className="text-sm text-zinc-500 mb-4">
                        Para evitar bloqueios do Google, você deve usar a <strong>Shared URL</strong>. 
                        Copie o endereço abaixo e substitua no código do plugin se necessário:
                      </p>
                      <div className="bg-black/40 p-3 rounded-lg border border-emerald-500/30 font-mono text-xs text-emerald-400 mb-4 flex justify-between items-center">
                        <span>https://ais-pre-7ofht6ui7lnyrio5rkmafw-119496221705.us-east1.run.app</span>
                        <button 
                          onClick={() => copyToClipboard("https://ais-pre-7ofht6ui7lnyrio5rkmafw-119496221705.us-east1.run.app")}
                          className="hover:text-white transition-colors"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-6">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-500 font-bold">2</div>
                    <div>
                      <h3 className="text-white font-bold mb-2">Crie o Plugin</h3>
                      <p className="text-sm text-zinc-500 mb-4">Copie o código Luau abaixo e cole-o em um novo Script no Roblox Studio. Salve-o como um Plugin Local.</p>
                      <div className="relative group">
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => copyToClipboard(PLUGIN_LUAU_CODE)}
                            className="bg-emerald-500 text-black p-2 rounded-lg shadow-lg"
                          >
                            <Copy size={16} />
                          </button>
                        </div>
                        <div className="bg-black/60 rounded-xl p-4 border border-white/5 max-h-64 overflow-auto font-mono text-xs text-zinc-400 custom-scrollbar">
                          <SyntaxHighlighter
                            language="lua"
                            style={vscDarkPlus}
                            customStyle={{ background: 'transparent', padding: 0 }}
                          >
                            {PLUGIN_LUAU_CODE}
                          </SyntaxHighlighter>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-12 p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-start gap-4">
                  <Info size={20} className="text-emerald-500 shrink-0 mt-1" />
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    <strong>Nota:</strong> O plugin direto no Studio pode falhar devido às políticas de cookies do Google. Se isso acontecer, use o <strong>Assistente Web</strong> acima e cole o código manualmente.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-white/5 p-8 text-center">
        <p className="text-[10px] text-zinc-600 uppercase tracking-[0.3em]">Desenvolvido por Gemini 3.1 Pro • Criado para Desenvolvedores Roblox</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
}
