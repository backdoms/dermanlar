import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { generateAdvancedContent, translateContent, generateBatchCategories, generateBatchDrugStubs, generateBatchBlogStubs } from '../services/gemini';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { Drug, Category, BlogPost, StaticPageContent, GlobalSettings } from '../types';
import CodeInjectionManager from '../components/admin/CodeInjectionManager';

// --- RICH TEXT EDITOR ---
const RichTextEditor: React.FC<{ value: string; onChange: (val: string) => void }> = ({ value, onChange }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const insertTag = (tag: string, closeTag: string = '') => {
        const ta = textareaRef.current;
        if (!ta) return;
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        const text = ta.value;
        const before = text.substring(0, start);
        const selected = text.substring(start, end);
        const after = text.substring(end);

        const newValue = `${before}${tag}${selected}${closeTag}${after}`;
        onChange(newValue);
        setTimeout(() => {
            ta.focus();
            ta.setSelectionRange(start + tag.length, end + tag.length);
        }, 0);
    };

    return (
        <div className="flex flex-col h-full border border-slate-300 rounded-xl overflow-hidden bg-white">
            <div className="bg-slate-100 p-2 border-b border-slate-300 flex flex-wrap gap-2">
                <button onClick={() => insertTag('<b>', '</b>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 font-bold text-xs">Bold</button>
                <button onClick={() => insertTag('<i>', '</i>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 italic text-xs">Italic</button>
                <button onClick={() => insertTag('<h2>', '</h2>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 font-bold text-xs">H2</button>
                <button onClick={() => insertTag('<h3>', '</h3>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 font-bold text-xs">H3</button>
                <button onClick={() => insertTag('<ul>\n  <li>', '</li>\n</ul>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 text-xs">List</button>
                <button onClick={() => insertTag('<p>', '</p>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 text-xs">Para</button>
                <button onClick={() => insertTag('<a href="#" class="text-blue-600 hover:underline">', '</a>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 text-blue-600 underline text-xs">Link</button>
                <button onClick={() => insertTag('<br/>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 text-xs">BR</button>
                <button onClick={() => insertTag('<img src="URL" alt="Desc" class="w-full rounded-lg my-4"/>')} className="px-2 py-1 bg-white border rounded hover:bg-blue-50 text-xs">Img</button>
            </div>
            <textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="flex-grow p-4 font-mono text-sm outline-none resize-none bg-white text-slate-800"
                placeholder="Write HTML content here..."
            />
        </div>
    );
};

// --- SEO EDITOR COMPONENT ---
const SeoEditor: React.FC<{ item: any; onChange: (item: any) => void }> = ({ item, onChange }) => {
    // Fallbacks to avoid white screen if item is null
    const [title, setTitle] = useState(item?.seo?.title || item?.name || item?.title || '');
    const [desc, setDesc] = useState(item?.seo?.description || item?.shortDescription || item?.excerpt || '');
    const [keywords, setKeywords] = useState(item?.seo?.keywords || '');
    const url = `dermanlar.wiki/az/${item?.slug || 'example-slug'}`;

    useEffect(() => {
        onChange({
            ...item,
            seo: { title, description: desc, keywords }
        });
    }, [title, desc, keywords]);

    return (
        <div className="flex gap-6 h-full p-6">
            <div className="w-1/2 space-y-4 overflow-y-auto">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">SEO Title</label>
                    <input className="w-full p-2 border rounded-lg" value={title} onChange={e => setTitle(e.target.value)} />
                    <div className="h-1 bg-slate-200 mt-1 rounded-full overflow-hidden">
                        <div className={`h-full ${title.length > 60 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, (title.length / 60) * 100)}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Recommended: 50-60 characters</p>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Meta Description</label>
                    <textarea className="w-full p-2 border rounded-lg h-24" value={desc} onChange={e => setDesc(e.target.value)} />
                    <div className="h-1 bg-slate-200 mt-1 rounded-full overflow-hidden">
                        <div className={`h-full ${desc.length > 160 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${Math.min(100, (desc.length / 160) * 100)}%` }}></div>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Recommended: 150-160 characters</p>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Keywords</label>
                    <input className="w-full p-2 border rounded-lg" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="medicine, health, pharmacy..." />
                </div>
            </div>

            <div className="w-1/2 bg-slate-50 p-6 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-700 mb-4">Google Search Preview</h4>
                <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-100 font-sans max-w-lg select-none pointer-events-none">
                    <div className="flex items-center gap-2 mb-1">
                        <div className="w-7 h-7 rounded-full bg-slate-100 p-1 border flex items-center justify-center text-[10px]">Logo</div>
                        <div className="flex flex-col leading-none">
                            <span className="text-sm text-[#202124]">Dermanlar.wiki</span>
                            <span className="text-xs text-[#5f6368]">{url}</span>
                        </div>
                    </div>
                    <div className="text-xl text-[#1a0dab] mb-1 font-medium truncate">
                        {title || 'Page Title'}
                    </div>
                    <div className="text-sm text-[#4d5156] line-clamp-2">
                        {desc || 'Page description will appear here...'}
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminPage: React.FC = () => {
    const { user, loading: authLoading, isAdmin } = useAuth();
    const navigate = useNavigate();

    // Views
    const [activeView, setActiveView] = useState<'dashboard' | 'architect' | 'drugs' | 'categories' | 'blogs' | 'moderation' | 'static' | 'ads' | 'global' | 'seo'>('dashboard');
    const [architectTab, setArchitectTab] = useState<'structure' | 'inventory' | 'content' | 'magic'>('structure');

    // Filtering
    const [magicTab, setMagicTab] = useState<'drugs' | 'blogs'>('drugs');
    const [inventoryFilter, setInventoryFilter] = useState<'all' | 'drafts' | 'untranslated'>('all');

    const [lang, setLang] = useState<'az' | 'ru'>('az');
    const [loading, setLoading] = useState(false);
    const [statusMsg, setStatusMsg] = useState('');
    const [notification, setNotification] = useState<{ msg: string, type: 'success' | 'error' } | null>(null);

    // Data Hooks
    const azData = useData('az');
    const ruData = useData('ru');
    const currentData = lang === 'az' ? azData : ruData;
    const targetData = lang === 'az' ? ruData : azData;

    const {
        drugs, categories, blogs, reviews, comments, staticPages, adSettings, storageMode, globalSettings,
        addCategory, addDrug, addBlog, updateCategory, updateDrug, updateBlog, deleteCategory, deleteDrug, deleteBlog,
        approveReview, deleteReview, approveComment, deleteComment, replyToComment, updateStaticPage, toggleAd, updateGlobalSettings
    } = currentData;

    // Edit State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'drug' | 'category' | 'blog' | null>(null);
    const [editItem, setEditItem] = useState<any>(null);
    const [editJson, setEditJson] = useState('');
    const [editTab, setEditTab] = useState<'content' | 'seo'>('content');
    const [blogForm, setBlogForm] = useState<Partial<BlogPost>>({});

    // Static Page Editor State
    const [selectedStaticPage, setSelectedStaticPage] = useState('about');
    const [staticContent, setStaticContent] = useState('');

    // Global Settings Form
    // Initialize with fallback to prevent undefined values causing "uncontrolled input" warning
    const [globalForm, setGlobalForm] = useState<GlobalSettings>({
        logoUrl: globalSettings?.logoUrl || 'https://i.ibb.co/30ZkNyX/Dermanlar-wiki-Logo.png',
        siteName: globalSettings?.siteName || 'Dermanlar.wiki',
        defaultSeoTitle: globalSettings?.defaultSeoTitle || 'Dermanlar.wiki',
        defaultSeoDesc: globalSettings?.defaultSeoDesc || 'Tibbi Ensiklopediya'
    });

    // Architect State
    const [selectedCatId, setSelectedCatId] = useState('');

    // Moderation State
    const [replyText, setReplyText] = useState('');
    const [replyingTo, setReplyingTo] = useState<string | null>(null);

    useEffect(() => {
        if (!authLoading && (!user || !isAdmin)) navigate('/login');
    }, [user, isAdmin, authLoading, navigate]);

    useEffect(() => {
        // Sync global settings when loaded from DB
        if (globalSettings && Object.keys(globalSettings).length > 0) {
            setGlobalForm(prev => ({ ...prev, ...globalSettings }));
        }
    }, [globalSettings]);

    useEffect(() => {
        if (activeView === 'static') {
            const pageId = `${selectedStaticPage}_${lang}`;
            setStaticContent(staticPages[pageId]?.content || '');
        }
    }, [activeView, selectedStaticPage, lang, staticPages]);

    const showNotify = (msg: string, type: 'success' | 'error') => {
        setNotification({ msg, type });
        setTimeout(() => setNotification(null), 3000);
    };

    // --- Logic for Filtering ---
    const getFilteredDrugs = () => {
        let list = Object.values(drugs);
        if (inventoryFilter === 'drafts') {
            list = list.filter(d => d.isStub);
        } else if (inventoryFilter === 'untranslated') {
            list = list.filter(d => !targetData.drugs[d.slug]);
        }
        return list;
    };

    // --- Actions ---
    const handleEdit = (item: any, type: 'drug' | 'category' | 'blog') => {
        setEditItem(item);
        setModalType(type);
        setEditTab('content');
        if (type === 'blog') {
            setBlogForm({ ...item });
        } else {
            setEditJson(JSON.stringify(item, null, 2));
        }
        setIsModalOpen(true);
    };

    const handleSave = async () => {
        if (!modalType) return;
        setLoading(true);
        try {
            if (modalType === 'blog') {
                if (!blogForm.title || !blogForm.slug || !blogForm.content) throw new Error("Missing fields");
                await updateBlog(blogForm as BlogPost);
            } else {
                if (modalType === 'drug') await updateDrug(editItem);
                if (modalType === 'category') await updateCategory(editItem);
            }
            showNotify("Saved successfully!", 'success');
            setIsModalOpen(false);
        } catch (e: any) { showNotify(e.message || "Save Failed", 'error'); }
        setLoading(false);
    };

    const handleGlobalSave = async () => {
        setLoading(true);
        await updateGlobalSettings(globalForm);
        showNotify("Global Settings Updated", 'success');
        setLoading(false);
    };

    const handleDelete = async (slug: string, type: 'drug' | 'category' | 'blog') => {
        if (!confirm("Are you sure?")) return;
        try {
            if (type === 'drug') await deleteDrug(slug);
            if (type === 'category') await deleteCategory(slug);
            if (type === 'blog') await deleteBlog(slug);
            showNotify("Deleted", 'success');
        } catch (e) { showNotify("Failed", 'error'); }
    };

    const handleTranslate = async (item: any, type: 'drug' | 'category' | 'blog') => {
        setLoading(true); setStatusMsg("Translating...");
        try {
            const transJson = await translateContent(item, lang === 'az' ? 'ru' : 'az', type);
            const parsed = JSON.parse(transJson);
            if (type === 'drug') await targetData.addDrug(parsed);
            if (type === 'category') await targetData.addCategory(parsed);
            if (type === 'blog') await targetData.addBlog(parsed);
            showNotify("Translated & Saved", 'success');
        } catch (e) { showNotify("Translation failed", 'error'); }
        setLoading(false); setStatusMsg('');
    };

    // --- Architect ---
    const handleBatchCategories = async () => {
        setLoading(true); setStatusMsg("Generating Categories...");
        try {
            const ids = Object.values(categories).map(c => c.id);
            const json = await generateBatchCategories(lang, ids);
            const cats: Category[] = JSON.parse(json);
            for (const c of cats) await addCategory(c);
            showNotify(`Added ${cats.length} categories`, 'success');
        } catch (e) { showNotify("Generation Failed", 'error'); }
        setLoading(false);
    };

    const handleBatchDrugs = async () => {
        if (!selectedCatId) return alert("Select category");
        setLoading(true); setStatusMsg("Scouting...");
        try {
            const cat = Object.values(categories).find(c => c.id === selectedCatId);
            if (!cat) throw new Error("Category not found");
            const json = await generateBatchDrugStubs(cat, lang, 10);
            const drugs: Drug[] = JSON.parse(json);
            for (const d of drugs) await addDrug(d);
            showNotify(`Scouted ${drugs.length} drugs`, 'success');
        } catch (e) { showNotify("Scouting Failed", 'error'); }
        setLoading(false);
    };

    const handleBatchBlogs = async () => {
        setLoading(true); setStatusMsg("Brainstorming...");
        try {
            const json = await generateBatchBlogStubs(lang, 5);
            const blogs: BlogPost[] = JSON.parse(json);
            for (const b of blogs) await addBlog(b);
            showNotify(`Added ${blogs.length} ideas`, 'success');
        } catch (e) { showNotify("Failed", 'error'); }
        setLoading(false);
    };

    const handleMagicFill = async (item: any, type: 'drug' | 'blog') => {
        setLoading(true); setStatusMsg(`Magic Fill: ${item.name || item.title}...`);
        try {
            const catCtx = Object.values(categories).map(c => ({ id: c.id, name: c.name }));
            const json = await generateAdvancedContent(type, JSON.stringify(item), lang, catCtx);
            const full = JSON.parse(json);
            full.isStub = false;
            if (type === 'drug') await updateDrug(full);
            else {
                full.author = "DeWiki Team";
                full.date = new Date().toISOString().split('T')[0];
                await updateBlog(full);
            }
            showNotify("Magic Fill Success!", 'success');
        } catch (e) { showNotify("Magic Fill Failed", 'error'); }
        setLoading(false);
    };

    // --- Static Page Handler ---
    const handleSaveStatic = async () => {
        setLoading(true);
        try {
            await updateStaticPage(`${selectedStaticPage}_${lang}`, {
                id: `${selectedStaticPage}_${lang}`,
                title: selectedStaticPage.charAt(0).toUpperCase() + selectedStaticPage.slice(1),
                content: staticContent
            });
            showNotify("Page Updated!", 'success');
        } catch (e) { showNotify("Save Failed", 'error'); }
        setLoading(false);
    };

    // --- Moderation Handlers ---
    const handleApproveReview = async (id: string) => { try { await approveReview(id); showNotify("Approved", 'success'); } catch (e) { showNotify("Failed", 'error'); } };
    const handleRejectReview = async (id: string) => { try { await deleteReview(id); showNotify("Rejected", 'success'); } catch (e) { showNotify("Failed", 'error'); } };
    const handleApproveComment = async (id: string) => { try { await approveComment(id); showNotify("Approved", 'success'); } catch (e) { showNotify("Failed", 'error'); } };
    const handleRejectComment = async (id: string) => { try { await deleteComment(id); showNotify("Rejected", 'success'); } catch (e) { showNotify("Failed", 'error'); } };
    const handleReplyComment = async (id: string) => {
        if (!replyText) return;
        try { await replyToComment(id, replyText); setReplyingTo(null); setReplyText(''); showNotify("Replied", 'success'); } catch (e) { showNotify("Failed", 'error'); }
    };

    if (authLoading || !isAdmin) return <div className="h-screen flex items-center justify-center">Loading...</div>;

    return (
        <Layout lang="az">
            {notification && <div className={`fixed top-4 right-4 z-[100] px-6 py-4 rounded-xl text-white font-bold animate-fade-in-down shadow-xl ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>{notification.msg}</div>}

            <div className={`text-white flex items-center justify-between px-8 py-1 font-bold z-[110] relative text-xs ${storageMode === 'local' ? 'bg-orange-500' : 'bg-green-600'}`}>
                <span>{storageMode === 'local' ? '⚡ Local Storage Mode (Offline Capable)' : '☁️ Cloud Connected'}</span>
                <span>v2.5 Production</span>
            </div>

            <div className="flex h-[calc(100vh-84px)] overflow-hidden bg-slate-50 relative">
                <aside className="w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col h-full z-20 shadow-xl">
                    <div className="p-6 border-b border-slate-800"><h1 className="text-xl font-bold text-white">DeWiki Admin</h1></div>
                    <nav className="flex-grow p-4 space-y-1 overflow-y-auto custom-scrollbar">
                        <MenuButton active={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} icon="📊" label="Dashboard" />
                        <MenuButton active={activeView === 'architect'} onClick={() => setActiveView('architect')} icon="🏗️" label="AI Architect" />
                        <div className="pt-6 pb-2 text-[10px] font-bold uppercase text-slate-500 px-4">Content</div>
                        <MenuButton active={activeView === 'drugs'} onClick={() => setActiveView('drugs')} icon="💊" label="Drugs" />
                        <MenuButton active={activeView === 'categories'} onClick={() => setActiveView('categories')} icon="📂" label="Categories" />
                        <MenuButton active={activeView === 'blogs'} onClick={() => setActiveView('blogs')} icon="📝" label="Blogs" />
                        <div className="pt-6 pb-2 text-[10px] font-bold uppercase text-slate-500 px-4">System</div>
                        <MenuButton active={activeView === 'moderation'} onClick={() => setActiveView('moderation')} icon="🛡️" label="Moderation" />
                        <MenuButton active={activeView === 'static'} onClick={() => setActiveView('static')} icon="📄" label="Static Pages" />
                        <MenuButton active={activeView === 'ads'} onClick={() => setActiveView('ads')} icon="📢" label="Ad Manager" />
                        <MenuButton active={activeView === 'global'} onClick={() => setActiveView('global')} icon="🌍" label="Global Settings" />
                        <MenuButton active={activeView === 'seo'} onClick={() => setActiveView('seo')} icon="🔍" label="SEO & Code" />
                    </nav>
                </aside>

                <main className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
                    <div className="h-16 bg-white border-b flex items-center justify-between px-8 shrink-0">
                        <h2 className="font-bold text-xl capitalize">{activeView}</h2>
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button onClick={() => setLang('az')} className={`px-4 py-1.5 rounded-md font-bold text-sm ${lang === 'az' ? 'bg-white text-blue-700 shadow' : 'text-slate-500'}`}>AZ</button>
                            <button onClick={() => setLang('ru')} className={`px-4 py-1.5 rounded-md font-bold text-sm ${lang === 'ru' ? 'bg-white text-blue-700 shadow' : 'text-slate-500'}`}>RU</button>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-8 pb-32">
                        {/* DASHBOARD */}
                        {activeView === 'dashboard' && (
                            <div className="grid grid-cols-3 gap-6">
                                <StatsCard title="Drugs" count={Object.keys(drugs).length} color="bg-blue-500" icon="💊" />
                                <StatsCard title="Blogs" count={blogs.length} color="bg-emerald-500" icon="📝" />
                                <StatsCard title="Pending" count={reviews.filter(r => !r.isApproved).length + comments.filter(c => !c.isApproved).length} color="bg-orange-500" icon="⏳" />
                            </div>
                        )}

                        {/* GLOBAL SETTINGS */}
                        {activeView === 'global' && (
                            <div className="max-w-2xl bg-white p-8 rounded-2xl shadow-sm border">
                                <h3 className="font-bold text-lg mb-6">Global Site Settings</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Logo URL</label>
                                        <input className="w-full p-2 border rounded" value={globalForm.logoUrl || ''} onChange={e => setGlobalForm({ ...globalForm, logoUrl: e.target.value })} />
                                        <div className="mt-2 p-2 bg-slate-100 border rounded flex justify-center">
                                            <img src={globalForm.logoUrl} className="h-12 object-contain" alt="Preview" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700 mb-1">Site Name</label>
                                        <input className="w-full p-2 border rounded" value={globalForm.siteName || ''} onChange={e => setGlobalForm({ ...globalForm, siteName: e.target.value })} />
                                    </div>
                                    <button onClick={handleGlobalSave} className="bg-blue-600 text-white px-6 py-2 rounded font-bold hover:bg-blue-700">Save Settings</button>
                                </div>
                            </div>
                        )}

                        {/* SEO & CODE */}
                        {activeView === 'seo' && (
                            <div className="space-y-8 max-w-4xl mx-auto">
                                <div className="bg-white p-8 rounded-2xl shadow-sm border">
                                    <h3 className="font-bold text-lg mb-4">Sitemap</h3>
                                    <p className="text-slate-600 mb-4">
                                        Your sitemap is automatically generated based on your content.
                                        Submit this URL to Google Search Console.
                                    </p>
                                    <div className="flex gap-4 items-center bg-slate-50 p-4 rounded-xl border">
                                        <code className="flex-grow font-mono text-sm text-slate-700">
                                            https://dermanlar.wiki/sitemap.xml
                                        </code>
                                        <a
                                            href="/sitemap.xml"
                                            target="_blank"
                                            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-blue-700"
                                        >
                                            View / Download
                                        </a>
                                    </div>
                                </div>

                                <CodeInjectionManager />
                            </div>
                        )}

                        {/* ARCHITECT */}
                        {activeView === 'architect' && (
                            <div className="space-y-6">
                                <div className="flex gap-2 border-b border-slate-200 pb-1">
                                    {['structure', 'inventory', 'content', 'magic'].map(tab => (
                                        <button key={tab} onClick={() => setArchitectTab(tab as any)} className={`px-6 py-2 rounded-t-lg font-bold capitalize ${architectTab === tab ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}>{tab}</button>
                                    ))}
                                </div>

                                {architectTab === 'structure' && (
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-xl">
                                        <h3 className="font-bold mb-4">Generate Categories</h3>
                                        <button onClick={handleBatchCategories} disabled={loading} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50">Auto-Generate Structure</button>
                                    </div>
                                )}

                                {architectTab === 'inventory' && (
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-xl">
                                        <h3 className="font-bold mb-4">Scout Drugs</h3>
                                        <select className="w-full p-3 border rounded-xl mb-4" value={selectedCatId} onChange={e => setSelectedCatId(e.target.value)}>
                                            <option value="">Select Category...</option>
                                            {Object.values(categories).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                        <button onClick={handleBatchDrugs} disabled={loading} className="w-full py-3 bg-pink-600 text-white rounded-xl font-bold hover:bg-pink-700 disabled:opacity-50">Scout</button>
                                    </div>
                                )}

                                {architectTab === 'content' && (
                                    <div className="bg-white p-6 rounded-2xl shadow-sm border max-w-xl">
                                        <h3 className="font-bold mb-4">Content Brainstorm</h3>
                                        <button onClick={handleBatchBlogs} disabled={loading} className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50">Generate Ideas</button>
                                    </div>
                                )}

                                {architectTab === 'magic' && (
                                    <div className="space-y-4">
                                        <div className="flex gap-4 p-1 bg-slate-200 rounded-lg w-fit">
                                            <button onClick={() => setMagicTab('drugs')} className={`px-4 py-1.5 rounded-md text-sm font-bold ${magicTab === 'drugs' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>Drugs</button>
                                            <button onClick={() => setMagicTab('blogs')} className={`px-4 py-1.5 rounded-md text-sm font-bold ${magicTab === 'blogs' ? 'bg-white shadow text-slate-800' : 'text-slate-500'}`}>Blogs</button>
                                        </div>

                                        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
                                            <table className="w-full text-sm text-left">
                                                <thead className="bg-slate-50 font-bold uppercase text-xs text-slate-500"><tr><th className="p-4">Name</th><th className="p-4 text-right">Action</th></tr></thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {magicTab === 'drugs' ? (
                                                        Object.values(drugs).filter(d => d.isStub).map(item => (
                                                            <tr key={item.id}>
                                                                <td className="p-4 font-bold">{item.name} <span className="text-[10px] bg-yellow-100 px-1 rounded">DRAFT</span></td>
                                                                <td className="p-4 text-right"><button onClick={() => handleMagicFill(item, 'drug')} className="text-indigo-600 font-bold hover:underline">Auto-Fill Drug</button></td>
                                                            </tr>
                                                        ))
                                                    ) : (
                                                        blogs.filter(b => (b as any).isStub).map(item => (
                                                            <tr key={item.id}>
                                                                <td className="p-4 font-bold">{item.title} <span className="text-[10px] bg-yellow-100 px-1 rounded">DRAFT</span></td>
                                                                <td className="p-4 text-right"><button onClick={() => handleMagicFill(item, 'blog')} className="text-emerald-600 font-bold hover:underline">Auto-Fill Blog</button></td>
                                                            </tr>
                                                        ))
                                                    )}

                                                    {((magicTab === 'drugs' && Object.values(drugs).filter(d => d.isStub).length === 0) ||
                                                        (magicTab === 'blogs' && blogs.filter(b => (b as any).isStub).length === 0)) && (
                                                            <tr><td colSpan={2} className="p-6 text-center text-slate-400 italic">No drafts found.</td></tr>
                                                        )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* DRUGS */}
                        {activeView === 'drugs' && (
                            <div className="space-y-4">
                                <div className="flex gap-2">
                                    <button onClick={() => setInventoryFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-bold border ${inventoryFilter === 'all' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}`}>All</button>
                                    <button onClick={() => setInventoryFilter('drafts')} className={`px-4 py-2 rounded-lg text-sm font-bold border ${inventoryFilter === 'drafts' ? 'bg-yellow-500 text-white border-yellow-500' : 'bg-white text-slate-600 border-slate-200'}`}>Drafts</button>
                                    <button onClick={() => setInventoryFilter('untranslated')} className={`px-4 py-2 rounded-lg text-sm font-bold border ${inventoryFilter === 'untranslated' ? 'bg-purple-500 text-white border-purple-500' : 'bg-white text-slate-600 border-slate-200'}`}>Missing Translation</button>
                                </div>
                                <ListView
                                    items={getFilteredDrugs()}
                                    onEdit={d => handleEdit(d, 'drug')}
                                    onDelete={d => handleDelete(d.slug, 'drug')}
                                    onTranslate={d => handleTranslate(d, 'drug')}
                                />
                            </div>
                        )}

                        {activeView === 'categories' && <ListView items={Object.values(categories)} onEdit={c => handleEdit(c, 'category')} onDelete={c => handleDelete(c.slug, 'category')} onTranslate={c => handleTranslate(c, 'category')} />}
                        {activeView === 'blogs' && <ListView items={blogs} onEdit={b => handleEdit(b, 'blog')} onDelete={b => handleDelete(b.slug, 'blog')} onTranslate={b => handleTranslate(b, 'blog')} isBlog />}

                        {/* MODERATION */}
                        {activeView === 'moderation' && (
                            <div className="space-y-8">
                                <div className="bg-white rounded-2xl shadow-sm border p-6">
                                    <h3 className="font-bold text-lg mb-4">Pending Reviews ({reviews.filter(r => !r.isApproved).length})</h3>
                                    <div className="space-y-4">
                                        {reviews.filter(r => !r.isApproved).map(r => (
                                            <div key={r.id} className="p-4 bg-slate-50 rounded-xl border flex justify-between items-start">
                                                <div><p className="font-bold">{r.userName} <span className="font-normal text-slate-500 text-sm">rated {r.rating}★</span></p><p className="text-sm text-slate-600">{r.comment}</p></div>
                                                <div className="flex gap-2">
                                                    <button onClick={() => handleApproveReview(r.id)} className="px-3 py-1 bg-green-100 text-green-700 rounded font-bold text-xs hover:bg-green-200">Approve</button>
                                                    <button onClick={() => handleRejectReview(r.id)} className="px-3 py-1 bg-red-100 text-red-700 rounded font-bold text-xs hover:bg-red-200">Reject</button>
                                                </div>
                                            </div>
                                        ))}
                                        {reviews.filter(r => !r.isApproved).length === 0 && <p className="text-slate-400 italic">No pending reviews.</p>}
                                    </div>
                                </div>
                                <div className="bg-white rounded-2xl shadow-sm border p-6">
                                    <h3 className="font-bold text-lg mb-4">Pending Comments ({comments.filter(c => !c.isApproved).length})</h3>
                                    <div className="space-y-4">
                                        {comments.filter(c => !c.isApproved).map(c => (
                                            <div key={c.id} className="p-4 bg-slate-50 rounded-xl border">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div><p className="font-bold">{c.userName}</p><p className="text-sm text-slate-600">{c.content}</p></div>
                                                    <div className="flex gap-2">
                                                        <button onClick={() => handleApproveComment(c.id)} className="px-3 py-1 bg-green-100 text-green-700 rounded font-bold text-xs hover:bg-green-200">Approve</button>
                                                        <button onClick={() => handleRejectComment(c.id)} className="px-3 py-1 bg-red-100 text-red-700 rounded font-bold text-xs hover:bg-red-200">Reject</button>
                                                        <button onClick={() => setReplyingTo(c.id)} className="px-3 py-1 bg-blue-100 text-blue-700 rounded font-bold text-xs hover:bg-blue-200">Reply</button>
                                                    </div>
                                                </div>
                                                {replyingTo === c.id && (
                                                    <div className="mt-2 flex gap-2">
                                                        <input type="text" value={replyText} onChange={e => setReplyText(e.target.value)} className="flex-grow p-2 border rounded text-sm" placeholder="Admin reply..." />
                                                        <button onClick={() => handleReplyComment(c.id)} className="bg-blue-600 text-white px-3 rounded font-bold text-xs">Send</button>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {comments.filter(c => !c.isApproved).length === 0 && <p className="text-slate-400 italic">No pending comments.</p>}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* STATIC PAGES */}
                        {activeView === 'static' && (
                            <div className="bg-white rounded-2xl shadow-sm border flex flex-col h-[700px]">
                                <div className="flex border-b">
                                    {['about', 'contact', 'privacy', 'terms', 'disclaimer'].map(p => (
                                        <button key={p} onClick={() => setSelectedStaticPage(p)} className={`px-6 py-4 font-bold capitalize ${selectedStaticPage === p ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-slate-500'}`}>{p}</button>
                                    ))}
                                </div>
                                <div className="flex-grow p-4 bg-slate-50">
                                    <RichTextEditor value={staticContent} onChange={setStaticContent} />
                                </div>
                                <div className="p-4 border-t flex justify-end">
                                    <button onClick={handleSaveStatic} className="bg-blue-600 text-white px-8 py-3 rounded-xl font-bold shadow hover:bg-blue-700 disabled:opacity-50">Save Page Content</button>
                                </div>
                            </div>
                        )}

                        {/* AD MANAGER */}
                        {activeView === 'ads' && (
                            <div className="bg-white p-8 rounded-2xl shadow-sm border max-w-xl mx-auto">
                                <h3 className="text-2xl font-bold mb-8 text-center">Ad Visibility</h3>
                                <div className="space-y-6">
                                    {Object.keys(adSettings).map(key => (
                                        <div key={key} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border">
                                            <span className="font-bold text-slate-700 capitalize">{key.replace('_', ' ')}</span>
                                            <button
                                                onClick={() => toggleAd(key as any)}
                                                className={`w-14 h-8 rounded-full transition-colors relative ${adSettings[key as keyof typeof adSettings] ? 'bg-green-500' : 'bg-slate-300'}`}
                                            >
                                                <div className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${adSettings[key as keyof typeof adSettings] ? 'translate-x-6' : ''}`}></div>
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {loading && (
                            <div className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center backdrop-blur-sm">
                                <div className="bg-white p-8 rounded-2xl flex flex-col items-center">
                                    <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-4"></div>
                                    <p className="font-bold">{statusMsg || "Processing..."}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>

            {/* EDIT MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white w-full max-w-6xl h-[90vh] rounded-2xl flex flex-col overflow-hidden shadow-2xl">
                        <div className="p-4 border-b flex justify-between items-center bg-slate-50">
                            <div className="flex gap-4">
                                <button onClick={() => setEditTab('content')} className={`px-4 py-2 rounded-lg font-bold ${editTab === 'content' ? 'bg-blue-600 text-white' : 'text-slate-500'}`}>Content</button>
                                <button onClick={() => setEditTab('seo')} className={`px-4 py-2 rounded-lg font-bold ${editTab === 'seo' ? 'bg-green-600 text-white' : 'text-slate-500'}`}>SEO (Yoast)</button>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="font-bold px-2">&times;</button>
                        </div>

                        <div className="flex-grow overflow-hidden p-0 relative">
                            {editTab === 'seo' ? (
                                <SeoEditor
                                    item={modalType === 'blog' ? blogForm : editItem}
                                    onChange={val => modalType === 'blog' ? setBlogForm(val) : setEditItem(val)}
                                />
                            ) : (
                                <div className="h-full p-6 overflow-y-auto">
                                    {modalType === 'drug' && editItem && (
                                        <div className="space-y-4">
                                            <div className="flex gap-4">
                                                <div className="w-1/2">
                                                    <label className="block text-xs font-bold uppercase mb-1">Name</label>
                                                    <input className="w-full p-2 border rounded" value={editItem.name || ''} onChange={e => setEditItem({ ...editItem, name: e.target.value })} />
                                                </div>
                                                <div className="w-1/2">
                                                    <label className="block text-xs font-bold uppercase mb-1">Image URL</label>
                                                    <input className="w-full p-2 border rounded" value={editItem.image || ''} onChange={e => setEditItem({ ...editItem, image: e.target.value })} />
                                                    {editItem.image && <img src={editItem.image} className="h-20 mt-2 object-contain" />}
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold uppercase mb-1">JSON Data (Advanced)</label>
                                                <textarea
                                                    className="w-full h-96 bg-slate-900 text-green-400 p-4 font-mono rounded-xl"
                                                    value={JSON.stringify(editItem, null, 2)}
                                                    onChange={e => { try { const parsed = JSON.parse(e.target.value); setEditItem(parsed); } catch (e) { } }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                    {modalType === 'category' && editItem && (
                                        <div className="space-y-4">
                                            <div className="flex gap-4">
                                                <div className="w-1/2">
                                                    <label className="block text-xs font-bold uppercase mb-1">Name</label>
                                                    <input className="w-full p-2 border rounded" value={editItem.name || ''} onChange={e => setEditItem({ ...editItem, name: e.target.value })} />
                                                </div>
                                                <div className="w-1/2">
                                                    <label className="block text-xs font-bold uppercase mb-1">Icon (Emoji)</label>
                                                    <input className="w-full p-2 border rounded" value={editItem.icon || ''} onChange={e => setEditItem({ ...editItem, icon: e.target.value })} />
                                                </div>
                                            </div>
                                            <textarea
                                                className="w-full h-40 bg-slate-50 border p-4 rounded-xl"
                                                value={editItem.description || ''}
                                                onChange={e => setEditItem({ ...editItem, description: e.target.value })}
                                            />
                                        </div>
                                    )}
                                    {modalType === 'blog' && (
                                        <div className="flex h-full gap-4">
                                            <div className="w-1/2 space-y-4 overflow-y-auto">
                                                <input className="w-full p-2 border rounded" placeholder="Title" value={blogForm.title || ''} onChange={e => setBlogForm({ ...blogForm, title: e.target.value })} />
                                                <input className="w-full p-2 border rounded" placeholder="Image URL" value={blogForm.image || ''} onChange={e => setBlogForm({ ...blogForm, image: e.target.value })} />
                                                <input className="w-full p-2 border rounded" placeholder="Slug" value={blogForm.slug || ''} onChange={e => setBlogForm({ ...blogForm, slug: e.target.value })} />
                                                <RichTextEditor value={blogForm.content || ''} onChange={v => setBlogForm({ ...blogForm, content: v })} />
                                            </div>
                                            <div className="w-1/2 bg-slate-50 p-6 overflow-y-auto rounded-xl">
                                                <h1 className="text-2xl font-bold mb-4">{blogForm.title}</h1>
                                                <div className="prose" dangerouslySetInnerHTML={{ __html: blogForm.content || '' }} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t flex justify-end gap-2 bg-white">
                            <button onClick={() => setIsModalOpen(false)} className="px-6 py-2 rounded text-slate-500 font-bold hover:bg-slate-100">Cancel</button>
                            <button onClick={handleSave} className="px-6 py-2 rounded bg-blue-600 text-white font-bold hover:bg-blue-700">Save Changes</button>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

const MenuButton = ({ active, onClick, icon, label }: any) => (
    <button onClick={onClick} className={`w-full text-left px-4 py-2.5 rounded-lg flex items-center gap-3 transition mb-1 text-sm font-medium ${active ? 'bg-blue-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}><span>{icon}</span><span>{label}</span></button>
);
const StatsCard = ({ title, count, color, icon }: any) => (
    <div className={`${color} text-white p-6 rounded-2xl shadow-lg relative overflow-hidden`}>
        <div className="absolute right-0 top-0 text-[80px] opacity-10">{icon}</div>
        <div className="relative z-10"><h3 className="text-3xl font-black">{count}</h3><p className="font-bold opacity-80 uppercase text-xs">{title}</p></div>
    </div>
);
const ListView = ({ items, onEdit, onDelete, onTranslate, isBlog }: any) => (
    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 font-bold uppercase text-xs text-slate-500"><tr><th className="p-4">Name</th><th className="p-4 text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
                {items.map((item: any) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                        <td className="p-4 font-bold">
                            {isBlog ? item.title : item.name}
                            {item.isStub && <span className="ml-2 bg-yellow-100 text-yellow-800 text-[10px] px-1 rounded uppercase">Draft</span>}
                        </td>
                        <td className="p-4 text-right flex justify-end gap-2">
                            {onTranslate && <button onClick={() => onTranslate(item)} className="px-3 py-1 border rounded hover:bg-purple-50 text-purple-600 text-xs font-bold">Translate</button>}
                            <button onClick={() => onEdit(item)} className="px-3 py-1 border rounded hover:bg-slate-100 text-xs font-bold">Edit</button>
                            <button onClick={() => onDelete(item)} className="px-3 py-1 border rounded text-red-600 hover:bg-red-50 text-xs font-bold">Delete</button>
                        </td>
                    </tr>
                ))}
                {items.length === 0 && <tr><td colSpan={2} className="p-8 text-center text-slate-400">No items found.</td></tr>}
            </tbody>
        </table>
    </div>
);

export default AdminPage;