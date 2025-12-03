
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Drug, Language, SideEffectInfo, WarningInfo } from '../types';
import { TRANSLATIONS } from '../constants';
import Layout from '../components/Layout';
import SEOHead from '../components/SEOHead';
import PriceChart from '../components/PriceChart';
import ReviewSection from '../components/ReviewSection';
import AdBanner from '../components/AdBanner';
import { askMedicalAssistant } from '../services/gemini';
import { useData } from '../contexts/DataContext';

interface DrugPageProps {
  lang: Language;
}

const DrugPage: React.FC<DrugPageProps> = ({ lang }) => {
  const { slug } = useParams<{ slug: string }>();
  const [drug, setDrug] = useState<Drug | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'professional' | 'dosage'>('overview');
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  const { drugs, categories, reviews } = useData(lang);
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    if (slug && drugs[slug]) {
      setDrug(drugs[slug]);
    }
  }, [slug, lang, drugs]);

  const handleAskAI = async () => {
    if (!aiQuery.trim() || !drug) return;
    setIsAiLoading(true); setAiResponse('');
    const context = `Drug Name: ${drug.name}, INN: ${drug.inn}, Description: ${drug.humanDescription}, Pharmacology: ${drug.details.pharmacology || ''}`;
    const result = await askMedicalAssistant(aiQuery, context, lang);
    setAiResponse(result); setIsAiLoading(false);
  };

  const getFrequencyColor = (freq: SideEffectInfo['frequency']) => {
    switch (freq) {
      case 'common': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'rare': return 'bg-yellow-50 text-yellow-800 border-yellow-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getWarningIcon = (category: WarningInfo['category']) => {
      const icons: Record<string, string> = {
          pregnancy: '🤰',
          allergy: '🤧',
          condition: '🩺',
          usage: '💊',
          general: '⚠️'
      };
      return <div className="w-10 h-10 rounded-full bg-red-50 text-xl flex items-center justify-center shrink-0 border border-red-100">{icons[category] || '⚠️'}</div>;
  }

  if (!drug) return <Layout lang={lang}><div className="p-10 text-center">{t.loading}</div></Layout>;
  const category = Object.values(categories).find(c => c.id === drug.categoryId);
  const dynamicAlternatives = Object.values(drugs).filter(d => d.id !== drug.id && (d.inn === drug.inn || d.categoryId === drug.categoryId)).slice(0, 5);

  const validReviews = reviews.filter(r => r.drugId === drug.id && r.isApproved);
  const avgRating = validReviews.length > 0 ? (validReviews.reduce((a,b) => a + b.rating, 0) / validReviews.length).toFixed(1) : "N/A";

  const renderOverview = () => (
      <div className="space-y-8 animate-fade-in">
          <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
             <h2 className="text-2xl font-bold text-slate-800 mb-6">{lang === 'az' ? "Ətraflı İzah" : "Подробное описание"}</h2>
             <p className="text-lg leading-loose text-slate-700 whitespace-pre-wrap">{drug.humanDescription}</p>
          </section>

          <section className="grid gap-6">
              <h2 className="text-2xl font-bold text-slate-800">{t.sideEffectsTitle}</h2>
              <div className="grid md:grid-cols-2 gap-4">
                  {drug.sideEffects.map((se, idx) => (
                      <div key={idx} className={`p-4 rounded-2xl border ${getFrequencyColor(se.frequency)}`}>
                          <div className="text-xs font-bold uppercase tracking-wider mb-1 opacity-70">
                             {t[('freq' + se.frequency.charAt(0).toUpperCase() + se.frequency.slice(1).replace('_','')) as keyof typeof t] || se.frequency}
                          </div>
                          <p className="font-medium">{se.description}</p>
                      </div>
                  ))}
              </div>
          </section>

          <section>
              <h2 className="text-2xl font-bold text-slate-800 mb-6">{t.contraindicationsTitle}</h2>
              <div className="space-y-4">
                  {drug.warnings.map((warn, idx) => (
                      <div key={idx} className="flex gap-4 p-5 rounded-2xl bg-red-50/50 border border-red-100">
                          {getWarningIcon(warn.category)}
                          <div>
                              <h4 className="font-bold text-slate-900 mb-1">{warn.title}</h4>
                              <p className="text-sm text-slate-600 leading-relaxed">{warn.description}</p>
                          </div>
                      </div>
                  ))}
              </div>
          </section>
      </div>
  );

  const renderProfessional = () => (
      <div className="space-y-8 animate-fade-in">
           {drug.details.pharmacology && (
               <section className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                   <h3 className="font-bold text-xl text-slate-900 mb-4">{t.pharmacology}</h3>
                   <div className="prose prose-slate max-w-none text-sm whitespace-pre-wrap">{drug.details.pharmacology}</div>
               </section>
           )}
           
           <section className="grid md:grid-cols-2 gap-6">
               <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                   <h4 className="font-bold text-slate-800 mb-2">{lang === 'az' ? 'Tərkibi' : 'Состав'}</h4>
                   <p className="text-sm text-slate-600">{drug.details.composition}</p>
               </div>
               <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                   <h4 className="font-bold text-slate-800 mb-2">{lang === 'az' ? 'İstehsalçı' : 'Производитель'}</h4>
                   <p className="text-sm text-slate-600">{drug.details.manufacturer}</p>
               </div>
           </section>

           {drug.details.specialPopulations && (
               <section className="bg-yellow-50 p-6 rounded-2xl border border-yellow-100">
                   <h3 className="font-bold text-xl text-yellow-900 mb-4">{t.specialPopulations}</h3>
                   <div className="prose prose-yellow max-w-none text-sm whitespace-pre-wrap">{drug.details.specialPopulations}</div>
               </section>
           )}
      </div>
  );

  const renderDosage = () => (
      <div className="space-y-8 animate-fade-in">
           <section className="bg-blue-50 p-8 rounded-2xl border border-blue-100">
               <h3 className="font-bold text-xl text-blue-900 mb-4">{t.dosageRegimen}</h3>
               <div className="prose prose-blue max-w-none whitespace-pre-wrap leading-relaxed">{drug.details.dosage}</div>
           </section>

           {drug.details.overdose && (
               <section className="bg-red-50 p-8 rounded-2xl border border-red-100">
                   <h3 className="font-bold text-xl text-red-900 mb-4">🚑 {t.overdose}</h3>
                   <div className="prose prose-red max-w-none text-sm whitespace-pre-wrap">{drug.details.overdose}</div>
               </section>
           )}

           <section className="bg-white p-6 rounded-2xl border border-slate-200">
               <h4 className="font-bold text-slate-800 mb-2">{lang === 'az' ? 'Saxlanma Şəraiti' : 'Условия хранения'}</h4>
               <p className="text-sm text-slate-600">{drug.details.storage}</p>
           </section>
      </div>
  );

  return (
    <Layout lang={lang}>
      <SEOHead title={`${drug.name}`} description={drug.humanDescription} drugData={drug} lang={lang} />
      
      {/* Header with Glassmorphism */}
      <div className="relative overflow-hidden bg-slate-50 border-b border-slate-200 pb-16 pt-10">
        <div className="absolute inset-0 bg-white/40 backdrop-blur-3xl z-0"></div>
        <div className="container mx-auto px-4 relative z-10">
            {/* Breadcrumb */}
            <nav className="text-sm text-slate-500 mb-8 font-medium">
                <Link to={`/${lang}`} className="hover:text-blue-600">{lang === 'az' ? 'Ana Səhifə' : 'Главная'}</Link>
                <span className="mx-2 text-slate-300">/</span>
                <Link to={`/${lang}/category/${category?.slug || '#'}`} className="hover:text-blue-600">{category?.name}</Link>
                <span className="mx-2 text-slate-300">/</span>
                <span className="text-slate-800">{drug.name}</span>
            </nav>

          <div className="flex flex-col md:flex-row gap-10 items-start">
            <div className="w-full md:w-1/3 max-w-sm mx-auto">
              <div className="aspect-square bg-white rounded-3xl shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)] p-8 flex items-center justify-center border border-white/50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 opacity-50"></div>
                <img src={drug.image} alt={drug.name} className="max-h-full object-contain relative z-10" />
              </div>
            </div>
            <div className="w-full md:w-2/3 space-y-6">
              <div className="flex justify-between items-start">
                  <div className="inline-flex items-center px-4 py-1.5 bg-blue-100 text-blue-700 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">{drug.inn}</div>
                  <div className="flex items-center gap-1.5 bg-yellow-400 text-white px-3 py-1 rounded-full font-bold shadow-sm">
                      <span className="text-sm">★</span><span>{avgRating}</span>
                  </div>
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">{drug.name}</h1>
              <p className="text-lg md:text-xl text-slate-600 font-light leading-relaxed max-w-3xl">{drug.shortDescription}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          
          {/* Tabs */}
          <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl overflow-x-auto shadow-inner">
              <button onClick={() => setActiveTab('overview')} className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition whitespace-nowrap ${activeTab === 'overview' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}>
                  {lang === 'az' ? 'Ümumi Məlumat' : 'Общая информация'}
              </button>
              <button onClick={() => setActiveTab('dosage')} className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition whitespace-nowrap ${activeTab === 'dosage' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}>
                  {lang === 'az' ? 'Dozalanma' : 'Дозировка'}
              </button>
              <button onClick={() => setActiveTab('professional')} className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold transition whitespace-nowrap ${activeTab === 'professional' ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:text-slate-700'}`}>
                  {lang === 'az' ? 'Mütəxəssislər üçün' : 'Для специалистов'}
              </button>
          </div>

          {activeTab === 'overview' && renderOverview()}
          {activeTab === 'dosage' && renderDosage()}
          {activeTab === 'professional' && renderProfessional()}

          {/* DeWiki AI Assistant Section */}
          <section className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-1 shadow-lg shadow-indigo-200 mt-10">
             <div className="bg-white/95 backdrop-blur rounded-[22px] p-6 md:p-8">
                   <div className="flex items-center gap-3 mb-6">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-md">AI</div>
                      <div>
                         <h3 className="text-lg font-bold text-slate-900">DeWiki AI Beta</h3>
                         <p className="text-xs text-slate-500 font-medium">Powered by Gemini</p>
                      </div>
                   </div>
                   {aiResponse && (
                       <div className="mb-6 animate-fade-in bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
                             <p className="text-sm font-bold text-indigo-900 mb-2">{t.aiResponse}</p>
                             <div className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">{aiResponse}</div>
                       </div>
                   )}
                   <div className="flex gap-2">
                      <input type="text" value={aiQuery} onChange={(e) => setAiQuery(e.target.value)} placeholder={lang === 'az' ? "Sual ver..." : "Задайте вопрос..."} className="flex-grow p-4 bg-slate-50 rounded-xl border-0 focus:ring-2 focus:ring-indigo-500" />
                      <button onClick={handleAskAI} disabled={isAiLoading} className="bg-indigo-600 text-white px-6 py-4 rounded-xl font-bold hover:bg-indigo-700 transition">
                         {isAiLoading ? "..." : "Ask"}
                      </button>
                   </div>
             </div>
          </section>

           <ReviewSection drugId={drug.id} lang={lang} />
        </div>

        <div className="space-y-8">
            <PriceChart data={drug.priceHistory} label={t.priceHistory} />
            <AdBanner lang={lang} orientation="square" placement="drug_sidebar" />
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
               <h3 className="font-bold text-slate-800 mb-4">{t.alternatives}</h3>
               <ul className="space-y-3">
                  {dynamicAlternatives.map(alt => (
                      <li key={alt.id}>
                        <Link to={`/${lang}/${alt.slug}`} className="block p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition font-medium text-sm">
                           💊 {alt.name}
                        </Link>
                      </li>
                  ))}
               </ul>
            </div>
            {/* References */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
               <h3 className="font-bold text-slate-700 mb-4 text-sm uppercase">{t.referencesTitle}</h3>
               <ul className="space-y-2 text-xs text-blue-600">
                  {drug.references.map((ref, i) => (
                      <li key={i}>
                          <a href={ref.url} target="_blank" rel="nofollow noopener" className="hover:underline flex items-center gap-1">
                              📄 {ref.sourceName}
                          </a>
                      </li>
                  ))}
               </ul>
            </div>
        </div>
      </div>
    </Layout>
  );
};

export default DrugPage;
