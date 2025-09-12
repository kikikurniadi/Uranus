"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { NotebookTabs, Settings, PlusCircle, FileText, Sparkles, Send, Bot } from 'lucide-react';

// Type definitions
type Source = { id: string; name: string; content: string };
type ChatMessage = { sender: 'user' | 'assistant'; text: string };

interface SourcePanelProps {
    sources: Source[];
    activeSourceId: string | null;
    onSelectSource: (id: string) => void;
}

interface ContentPanelProps {
    activeSource: Source | null | undefined;
    onSummarize: () => void;
}

interface ChatPanelProps {
    messages: ChatMessage[];
    onSendMessage: (q: string) => void;
    onSuggestQuestions: () => void;
    isLoading: boolean;
}

// --- LANGKAH 2.1: DATA DUMMY UNTUK KONTEN PAJAK ---
const taxSources = [
    {
        id: 'pajak101',
        name: 'Pengantar Pajak Indonesia.pdf',
        content: `<h1>Pengertian dan Jenis Pajak di Indonesia</h1>
                  <p>Pajak adalah kontribusi wajib kepada negara yang terutang oleh orang pribadi atau badan yang bersifat memaksa berdasarkan Undang-Undang, dengan tidak mendapatkan imbalan secara langsung dan digunakan untuk keperluan negara bagi sebesar-besarnya kemakmuran rakyat.</p>
                  <h2>Jenis Pajak Pusat</h2>
                  <ul>
                    <li><strong>Pajak Penghasilan (PPh):</strong> Pajak yang dikenakan atas penghasilan yang diterima oleh wajib pajak. Contohnya PPh 21 untuk karyawan.</li>
                    <li><strong>Pajak Pertambahan Nilai (PPN):</strong> Pajak yang dikenakan atas konsumsi barang dan jasa di dalam Daerah Pabean.</li>
                    <li><strong>Pajak Penjualan atas Barang Mewah (PPnBM):</strong> Pajak tambahan selain PPN yang dikenakan pada barang-barang mewah.</li>
                  </ul>
                  <h2>Jenis Pajak Daerah</h2>
                   <ul>
                    <li><strong>Pajak Kendaraan Bermotor (PKB):</strong> Pajak atas kepemilikan dan/atau penguasaan kendaraan bermotor.</li>
                    <li><strong>Pajak Bumi dan Bangunan (PBB):</strong> Pajak atas kepemilikan hak atas bumi dan/atau bangunan.</li>
                  </ul>`
    },
    {
        id: 'pph21',
        name: 'Cara Hitung PPh 21.docx',
        content: `<h1>Cara Menghitung PPh 21 untuk Karyawan</h1>
                  <p>PPh 21 adalah pajak atas penghasilan berupa gaji, upah, honorarium, tunjangan, dan pembayaran lain yang diterima oleh pegawai.</p>
                  <h2>Langkah-langkah Perhitungan:</h2>
                  <ol>
                    <li><strong>Hitung Penghasilan Bruto:</strong> Jumlahkan gaji pokok dan semua tunjangan.</li>
                    <li><strong>Hitung Penghasilan Neto:</strong> Kurangi penghasilan bruto dengan biaya-biaya pengurang seperti biaya jabatan (5% dari bruto, maks. Rp 500.000/bulan) dan iuran pensiun.</li>
                    <li><strong>Hitung Penghasilan Kena Pajak (PKP):</strong> Kurangi penghasilan neto setahun dengan Penghasilan Tidak Kena Pajak (PTKP). PTKP untuk wajib pajak orang pribadi lajang (TK/0) adalah Rp 54.000.000 per tahun.</li>
                    <li><strong>Hitung PPh 21 Terutang:</strong> Kalikan PKP dengan tarif progresif sesuai Pasal 17 UU PPh.</li>
                  </ol>
                  <p><strong>Contoh Tarif Progresif:</strong><br> - 0-60 juta: 5%<br> - >60-250 juta: 15%<br> - dst.</p>`
    },
     {
        id: 'spt',
        name: 'Lapor SPT Tahunan.txt',
        content: `<h1>Lapor SPT Tahunan Orang Pribadi</h1>
                  <p>Surat Pemberitahuan (SPT) Tahunan adalah surat yang oleh Wajib Pajak digunakan untuk melaporkan penghitungan dan/atau pembayaran pajak, objek pajak dan/atau bukan objek pajak, dan/atau harta dan kewajiban sesuai dengan ketentuan peraturan perundang-undangan perpajakan.</p>
                  <h2>Yang Perlu Disiapkan:</h2>
                  <ul>
                    <li><strong>Bukti Potong 1721 A1/A2:</strong> Diberikan oleh pemberi kerja.</li>
                    <li><strong>EFIN (Electronic Filing Identification Number):</strong> Untuk login ke DJP Online.</li>
                    <li><strong>Daftar Harta dan Utang:</strong> Rincian harta (kas, tabungan, properti) dan utang pada akhir tahun pajak.</li>
                  </ul>
                   <p>Batas waktu pelaporan SPT Tahunan Orang Pribadi adalah 31 Maret setiap tahunnya. Pelaporan bisa dilakukan secara online melalui e-Filing di situs DJP Online.</p>`
    }
];

// --- LANGKAH 3: MEMBUAT KOMPONEN-KOMPONEN UI ---

const Header: React.FC = () => (
    <header className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
            <NotebookTabs className="text-blue-400" />
            <h1 className="text-xl font-bold text-white">Konsultan Pajak AI</h1>
        </div>
            <div className="flex items-center gap-4">
            <button className="p-2 rounded-full hover:bg-gray-700 transition-colors">
                <Settings />
            </button>
            <div className="w-8 h-8 relative">
              <Image src="https://placehold.co/32x32/3b82f6/ffffff?text=U" alt="User Avatar" fill sizes="32px" className="rounded-full object-cover" />
            </div>
        </div>
    </header>
);

const SourcePanel: React.FC<SourcePanelProps> = ({ sources, activeSourceId, onSelectSource }) => (
    <div className="md:col-span-3 bg-gray-800 rounded-lg p-4 flex flex-col overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Sumber Pengetahuan</h2>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md flex items-center gap-2 transition-colors">
                <PlusCircle className="w-4 h-4" />
                <span>Tambah</span>
            </button>
        </div>
        <ul className="space-y-2">
            {sources.map(source => (
                <li key={source.id}>
                    <button 
                        className={`w-full text-left flex items-center gap-3 p-3 rounded-md transition-colors ${activeSourceId === source.id ? 'bg-blue-600 text-white' : 'hover:bg-gray-700'}`}
                        onClick={() => onSelectSource(source.id)}
                    >
                        <FileText className="w-5 h-5 flex-shrink-0" />
                        <span className="truncate">{source.name}</span>
                    </button>
                </li>
            ))}
        </ul>
    </div>
);

const ContentPanel: React.FC<ContentPanelProps> = ({ activeSource, onSummarize }) => (
    <div className="md:col-span-5 bg-gray-800 rounded-lg p-4 flex flex-col overflow-y-auto">
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-700">
            <h3 className="text-xl font-bold truncate pr-4">{activeSource ? activeSource.name : 'Pilih dokumen untuk dilihat'}</h3>
            <button 
                onClick={onSummarize}
                disabled={!activeSource}
                className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1.5 rounded-md flex items-center gap-2 transition-colors text-sm disabled:bg-gray-500 disabled:cursor-not-allowed flex-shrink-0">
                <Sparkles className="w-4 h-4" />
                <span>Buat Ringkasan</span>
            </button>
        </div>
        <div 
            className="text-gray-300 leading-relaxed prose prose-invert max-w-none"
            dangerouslySetInnerHTML={{ __html: activeSource ? activeSource.content : '<p>Konten dari dokumen yang Anda pilih akan muncul di sini.</p>' }}
        />
    </div>
);

const ChatPanel: React.FC<ChatPanelProps> = ({ messages, onSendMessage, onSuggestQuestions, isLoading }) => {
    const chatHistoryRef = useRef<HTMLDivElement | null>(null);
    const [query, setQuery] = useState<string>("");

    useEffect(() => {
        if (chatHistoryRef.current) {
            chatHistoryRef.current.scrollTop = chatHistoryRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSubmit = (e?: React.FormEvent) => {
        if (e && typeof (e as React.FormEvent).preventDefault === 'function') {
            (e as React.FormEvent).preventDefault();
        }
        if (query.trim()) {
            onSendMessage(query);
            setQuery("");
        }
    };
    
    return (
        <div className="md:col-span-4 bg-gray-800 rounded-lg flex flex-col">
            <div className="p-4 border-b border-gray-700">
                <h2 className="text-lg font-semibold">Asisten AI</h2>
                <p className="text-sm text-gray-400 mb-3">Ajukan pertanyaan tentang pajak</p>
                <button 
                    onClick={onSuggestQuestions}
                    disabled={isLoading}
                    className="w-full bg-gray-700 hover:bg-gray-600 text-white px-3 py-1.5 rounded-md flex items-center justify-center gap-2 transition-colors text-sm disabled:bg-gray-500 disabled:cursor-not-allowed">
                    <Sparkles className="w-4 h-4" />
                    <span>Sarankan Pertanyaan</span>
                </button>
            </div>

            <div ref={chatHistoryRef} className="flex-grow p-4 space-y-4 overflow-y-auto">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                        {msg.sender === 'assistant' && (
                            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                                <Bot className="w-5 h-5" />
                            </div>
                        )}
                        <div 
                            className={`p-3 rounded-lg max-w-xs md:max-w-md text-sm ${msg.sender === 'user' ? 'bg-blue-800' : 'bg-gray-700'}`}
                            dangerouslySetInnerHTML={{ __html: msg.text }}
                        />
                    </div>
                ))}
                {isLoading && (
                     <div className="flex gap-3">
                         <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0"><Bot className="w-5 h-5"/></div>
                         <div className="p-3 rounded-lg bg-gray-700">
                             <div className="flex items-center gap-2">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0s'}}></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></span>
                             </div>
                         </div>
                    </div>
                )}
            </div>

            <div className="p-4 border-t border-gray-700">
                <form onSubmit={handleSubmit} className="relative">
                    <textarea 
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                            }
                        }}
                        rows={1} 
                        className="w-full bg-gray-700 border border-gray-600 rounded-lg p-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
                        placeholder="Tulis pertanyaan Anda..."
                    />
                    <button type="submit" disabled={isLoading || !query.trim()} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-500 transition-colors">
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};


// --- LANGKAH 2.2, 4 & 5: KOMPONEN UTAMA, STATE, & LOGIKA API ---
export default function TaxAssistantPage() {
    const [sources] = useState<Source[]>(taxSources);
    const [activeSourceId, setActiveSourceId] = useState<string | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([
        { sender: 'assistant', text: 'Halo! Saya adalah asisten pajak AI Anda. Pilih sebuah dokumen dan ajukan pertanyaan untuk memulai.' }
    ]);
    const [isLoading, setIsLoading] = useState(false);

    const activeSource = sources.find(s => s.id === activeSourceId);

    // Otomatis pilih dokumen pertama saat aplikasi dimuat
    useEffect(() => {
        if (sources.length > 0) {
            setActiveSourceId(sources[0].id);
        }
    }, [sources]);

    const addMessage = (sender: ChatMessage['sender'], text: string) => {
        setMessages(prev => [...prev, { sender, text }]);
    };
    
    const callGeminiAPI = async (prompt: string) => {
        setIsLoading(true);
        try {
            const res = await fetch('/api/gemini', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt })
            });

            if (!res.ok) {
                const txt = await res.text();
                throw new Error(`Server error: ${txt}`);
            }

            const json = await res.json();
            const text: string | null = json.text ?? null;

            if (text) {
                addMessage('assistant', text.replace(/\n/g, '<br>'));
            } else if (json.error) {
                addMessage('assistant', `Terjadi kesalahan: ${json.error}`);
            } else {
                addMessage('assistant', 'Maaf, saya tidak menerima respons yang valid. Coba lagi.');
            }
        } catch (error: unknown) {
            console.error("Error calling local Gemini API:", error);
            const message = error instanceof Error ? error.message : String(error);
            addMessage('assistant', `Terjadi kesalahan: ${message}. Silakan coba lagi nanti.`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendMessage = (query: string) => {
        if (!activeSource) {
            addMessage('assistant', 'Silakan pilih dokumen terlebih dahulu.');
            return;
        }

    const currentMessages: ChatMessage[] = [...messages, { sender: 'user', text: query }];
        addMessage('user', query);
        
        // Format riwayat obrolan untuk dikirim sebagai konteks
        const formattedHistory = currentMessages
            .map(msg => {
                // Mengubah format untuk AI: menghapus HTML dan memberi label peran
                const role = msg.sender === 'user' ? 'PENGGUNA' : 'ASISTEN';
                const text = msg.text.replace(/<br>/g, '\n').replace(/<[^>]*>/g, ''); // Hapus semua tag HTML
                return `${role}: ${text}`;
            })
            .join('\n');

        const prompt = `Anda adalah asisten pajak ahli. Anda sedang dalam percakapan. Jawab pertanyaan PENGGUNA TERAKHIR berdasarkan konteks dari DOKUMEN dan RIWAYAT OBROLAN. Jawab hanya berdasarkan informasi dari dokumen. Jika jawabannya tidak ada di dalam dokumen, katakan Anda tidak dapat menemukannya di sumber yang diberikan.

DOKUMEN:
---
${activeSource.content}
---

RIWAYAT OBROLAN:
---
${formattedHistory}
---
`;
        callGeminiAPI(prompt);
    };

    const handleSummarize = () => {
        if (!activeSource) return;
        addMessage('user', `✨ Tolong ringkas dokumen "${activeSource.name}"`);
        const prompt = `Ringkaslah DOKUMEN berikut menjadi satu paragraf yang padat dan informatif mengenai perpajakan.\n\nDOKUMEN:\n---\n${activeSource.content}`;
        callGeminiAPI(prompt);
    };

    const handleSuggestQuestions = () => {
        if (!activeSource) {
             addMessage('assistant', 'Pilih dokumen untuk mendapatkan saran pertanyaan.');
             return;
        }
        addMessage('user', `✨ Berikan beberapa saran pertanyaan untuk dokumen "${activeSource.name}"`);
        const prompt = `Baca DOKUMEN berikut tentang pajak, dan buat 3 pertanyaan relevan yang mungkin diajukan oleh seorang pemula. Format sebagai daftar bernomor.\n\nDOKUMEN:\n---\n${activeSource.content}`;
        callGeminiAPI(prompt);
    };

    return (
        <div className="bg-gray-900 text-gray-200 h-screen overflow-hidden flex flex-col font-sans">
            <style>{`
              body { font-family: 'Inter', sans-serif; }
              .prose ul { list-style-type: disc; margin-left: 1.5rem; }
              .prose ol { list-style-type: decimal; margin-left: 1.5rem; }
              .prose p { margin-bottom: 1rem; }
              .prose h1, .prose h2, .prose h3 { margin-bottom: 1rem; font-weight: 600; }
            `}</style>
            <Header />
            <main className="flex-grow grid grid-cols-1 md:grid-cols-12 gap-4 p-4 overflow-hidden">
                <SourcePanel sources={sources} activeSourceId={activeSourceId} onSelectSource={setActiveSourceId} />
                <ContentPanel activeSource={activeSource} onSummarize={handleSummarize} />
                <ChatPanel messages={messages} onSendMessage={handleSendMessage} onSuggestQuestions={handleSuggestQuestions} isLoading={isLoading} />
            </main>
        </div>
    );
}

