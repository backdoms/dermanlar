
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import SEOHead from '../components/SEOHead';
import { useData } from '../contexts/DataContext';
import AdBanner from '../components/AdBanner';

interface HomePageProps {
    lang: Language;
}

const HomePage: React.FC<HomePageProps> = ({ lang }) => {
    const t = TRANSLATIONS[lang];
    const { drugs, blogs, categories, getAverageRating } = useData(lang);
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState<{ id: string, name: string, type: 'drug' | 'category', slug: string, sub?: string }[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const drugCount = Object.keys(drugs).length;
    const userCount = 1200 + drugCount * 5;

    const newArrivals = Object.values(drugs)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, 4);

    const mostSearched = Object.values(drugs)
        .filter(d => !d.isStub)
        .sort(() => 0.5 - Math.random())
        .slice(0, 4);

    const healthTipsAZ = [
        "Gündə ən azı 2 litr su içmək maddələr mübadiləsini sürətləndirir.",
        "Yuxusuzluq immuniteti zəiflədir. Gündə 7-8 saat yatmağa çalışın.",
        "Meyvə və tərəvəzləri mövsümündə istehlak etmək daha faydalıdır."
    ];
    const healthTipsRU = [
        "Употребление не менее 2 литров воды в день ускоряет обмен веществ.",
        "Недостаток сна ослабляет иммунитет. Старайтесь спать 7-8 часов.",
        "Полезнее употреблять фрукты и овощи в их сезон."
    ];
    const [dailyTip, setDailyTip] = useState("");

    useEffect(() => {
        const tips = lang === 'az' ? healthTipsAZ : healthTipsRU;
        setDailyTip(tips[Math.floor(Math.random() * tips.length)]);
    }, [lang]);

    useEffect(() => {
        if (searchQuery.length < 2) {
            setSuggestions([]);
            return;
        }
        const query = searchQuery.toLowerCase();
        const results: typeof suggestions = [];

        Object.values(categories).forEach(cat => {
            if (cat.name.toLowerCase().includes(query)) {
                results.push({ id: cat.id, name: cat.name, type: 'category', slug: cat.slug, sub: lang === 'az' ? 'Kateqoriya' : 'Категория' });
            }
        });

        Object.values(drugs).forEach(drug => {
            if (drug.name.toLowerCase().includes(query) || drug.inn.toLowerCase().includes(query)) {
                results.push({ id: drug.id, name: drug.name, type: 'drug', slug: drug.slug, sub: drug.inn });
            }
        });
        setSuggestions(results.slice(0, 6));
    }, [searchQuery, drugs, categories, lang]);

    const handleSearchSubmit = (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (suggestions.length > 0) {
            const first = suggestions[0];
            if (first.type === 'category') navigate(`/${lang}/category/${first.slug}`);
            else navigate(`/${lang}/${first.slug}`);
        }
    };

    const DrugCard = ({ drug, label, color }: any) => {
        const rating = getAverageRating(drug.id);
        return (
            <Link to={`/${lang}/${drug.slug}`} className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 border border-slate-100 group flex flex-col h-full">
                <div className={`rounded-xl h-48 mb-4 overflow-hidden p-6 relative flex items-center justify-center ${color === 'blue' ? 'bg-blue-50' : 'bg-slate-50'}`}>
                    {label && <span className={`absolute top-3 left-3 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm z-10 ${color === 'blue' ? 'bg-indigo-500' : 'bg-green-500'}`}>{label}</span>}
                    <div className="absolute top-3 right-3 flex items-center gap-1 bg-white/80 backdrop-blur px-2 py-1 rounded-full shadow-sm z-10">
                        <span className="text-yellow-400 text-xs">★</span>
                        <span className="text-xs font-bold text-slate-700">{rating > 0 ? rating : '-'}</span>
                    </div>
                    <img src={drug.image} alt={drug.name} className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-110 transition duration-500" />
                </div>
                <div className="flex-grow">
                    <h3 className="font-bold text-lg text-slate-800 mb-1 leading-tight group-hover:text-blue-600 transition">{drug.name}</h3>
                    <p className="text-xs text-slate-500 mb-2 font-medium uppercase tracking-wide">{drug.inn}</p>
                    <p className="text-xs text-slate-400 line-clamp-2 mb-3">{drug.shortDescription}</p>
                </div>
                <div className="pt-3 border-t border-slate-50 flex items-center justify-between mt-auto">
                    <span className="text-xs text-slate-400 font-medium">
                        {drug.targetAudience?.includes('infant') ? '👶 Baby Safe' : '💊 General Use'}
                    </span>
                    <div className="flex items-center text-blue-600 text-xs font-bold uppercase tracking-wide group-hover:underline">
                        {t.readMore} &rarr;
                    </div>
                </div>
            </Link>
        );
    }

    return (
        <Layout lang={lang}>
            <SEOHead title={t.homeTitle} description={t.homeSubtitle} lang={lang} />

            <section className="relative overflow-hidden pb-16 pt-28 lg:pt-36 bg-slate-50">
                <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[600px] h-[600px] bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
                <div className="absolute top-0 left-0 -ml-20 -mt-20 w-[600px] h-[600px] bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

                <div className="container mx-auto px-4 relative z-10 text-center max-w-5xl">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/60 border border-white/50 shadow-sm backdrop-blur-md mb-8 animate-fade-in-down">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Dermanlar.Wiki</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-black text-slate-800 mb-8 tracking-tight leading-[1.1] drop-shadow-sm">
                        {lang === 'az' ? 'Sağlamlığınız üçün' : 'Ваше здоровье'} <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
                            {lang === 'az' ? 'Düzgün Seçim' : 'Правильный Выбор'}
                        </span>
                    </h1>
                    <p className="text-xl md:text-2xl text-slate-500 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
                        {t.homeSubtitle}
                    </p>

                    <div className="relative max-w-2xl mx-auto mb-16 z-30">
                        <form onSubmit={handleSearchSubmit} className="relative group">
                            <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                                onFocus={() => setShowSuggestions(true)}
                                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                placeholder={t.searchPlaceholder}
                                className="relative w-full p-5 pl-8 pr-16 rounded-full bg-white/90 backdrop-blur border border-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-lg text-slate-700 focus:outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-blue-100 transition-all"
                            />
                            <button type="submit" className="absolute right-3 top-2.5 bg-gradient-to-br from-blue-600 to-indigo-600 text-white p-3 rounded-full hover:scale-105 active:scale-95 transition shadow-lg shadow-blue-500/30">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                            </button>
                        </form>

                        {showSuggestions && suggestions.length > 0 && (
                            <div className="absolute top-full left-4 right-4 mt-4 bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/50 overflow-hidden text-left animate-fade-in-up">
                                <ul>
                                    {suggestions.map((item) => (
                                        <li key={item.id}>
                                            <Link
                                                to={item.type === 'category' ? `/${lang}/category/${item.slug}` : `/${lang}/${item.slug}`}
                                                className="block px-6 py-4 hover:bg-blue-50/50 transition border-b border-slate-50 last:border-0 group"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="font-bold text-slate-800 group-hover:text-blue-600 transition">{item.name}</span>
                                                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded-md ${item.type === 'category' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                                                        {item.type === 'category' ? (lang === 'az' ? 'Kateqoriya' : 'Категория') : (lang === 'az' ? 'Dərman' : 'Лекарство')}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </section>

            <div className="container mx-auto px-4 mb-16">
                <AdBanner lang={lang} orientation="horizontal" placement="home_top" />
            </div>

            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 py-3 text-white text-center shadow-inner">
                <div className="container mx-auto px-4 flex items-center justify-center gap-2 animate-pulse">
                    <span className="text-xl">🍏</span>
                    <span className="font-bold uppercase tracking-wide text-xs opacity-80">{t.healthTips}:</span>
                    <span className="font-medium text-sm">{dailyTip}</span>
                </div>
            </div>

            <section className="py-20 bg-white">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-slate-800 mb-10 text-center">{t.featuredCategories}</h2>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {Object.values(categories).slice(0, 8).map(cat => (
                            <Link key={cat.id} to={`/${lang}/category/${cat.slug}`} className="group relative bg-slate-50 rounded-3xl p-6 hover:bg-blue-600 transition duration-300 overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150"></div>
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <span className="text-4xl mb-4 group-hover:scale-110 transition duration-300">{cat.icon}</span>
                                    <h3 className="font-bold text-slate-800 group-hover:text-white transition">{cat.name}</h3>
                                    <p className="text-xs text-slate-500 mt-2 group-hover:text-blue-100 transition line-clamp-2">{cat.description}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <div className="container mx-auto px-4 py-8">
                <AdBanner lang={lang} orientation="horizontal" placement="home_middle" />
            </div>

            <section className="py-20 bg-slate-50 border-t border-slate-200">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-slate-800 mb-10 flex items-center gap-2">
                        🔥 {t.mostSearched}
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {mostSearched.map(drug => (
                            <DrugCard key={drug.id} drug={drug} label="HOT" color="blue" />
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 bg-white border-t border-slate-200">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-slate-800 mb-10">{t.newArrivals}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {newArrivals.map(drug => (
                            <DrugCard key={drug.id} drug={drug} label="NEW" color="green" />
                        ))}
                    </div>
                </div>
            </section>

            <div className="bg-slate-900 py-16 text-white overflow-hidden relative">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
                <div className="container mx-auto px-4 relative z-10">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        <div className="p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10">
                            <div className="text-4xl font-black text-blue-400 mb-1">{drugCount}+</div>
                            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{t.statsDrugs}</div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10">
                            <div className="text-4xl font-black text-purple-400 mb-1">{Object.keys(categories).length}</div>
                            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{t.categories}</div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10">
                            <div className="text-4xl font-black text-pink-400 mb-1">{userCount}</div>
                            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">{t.statsUsers}</div>
                        </div>
                        <div className="p-4 bg-white/5 rounded-2xl backdrop-blur-sm border border-white/10">
                            <div className="text-4xl font-black text-emerald-400 mb-1">24/7</div>
                            <div className="text-xs text-slate-400 font-bold uppercase tracking-widest">AI Support</div>
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default HomePage;
