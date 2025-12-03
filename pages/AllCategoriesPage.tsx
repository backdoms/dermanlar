
import React from 'react';
import { Link } from 'react-router-dom';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import Layout from '../components/Layout';
import SEOHead from '../components/SEOHead';
import { useData } from '../contexts/DataContext';

interface PageProps {
  lang: Language;
}

const AllCategoriesPage: React.FC<PageProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];
  const { categories } = useData(lang);
  const catList = Object.values(categories);

  return (
    <Layout lang={lang}>
      <SEOHead title={t.allCategories} description="Browse all pharmaceutical categories on Dermanlar.Wiki" lang={lang} />
      
      <div className="bg-slate-50 py-12 border-b border-slate-200">
         <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{t.allCategories}</h1>
            <p className="text-slate-600 max-w-2xl mx-auto">
               {lang === 'az' ? "Bütün dərman kateqoriyalarını buradan tapa bilərsiniz." : "Здесь вы можете найти все категории лекарств."}
            </p>
         </div>
      </div>

      <div className="container mx-auto px-4 py-16">
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {catList.map(cat => (
               <Link 
                   key={cat.id} 
                   to={`/${lang}/category/${cat.slug}`}
                   className="flex items-start gap-4 p-6 bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-blue-200 transition group"
               >
                   <div className="w-16 h-16 rounded-xl bg-blue-50 flex items-center justify-center text-3xl shrink-0 group-hover:scale-110 transition">
                       {cat.icon}
                   </div>
                   <div>
                       <h3 className="font-bold text-lg text-slate-900 group-hover:text-blue-600 transition mb-1">{cat.name}</h3>
                       <p className="text-sm text-slate-500 line-clamp-2">{cat.description}</p>
                   </div>
               </Link>
            ))}
         </div>
      </div>
    </Layout>
  );
};

export default AllCategoriesPage;
