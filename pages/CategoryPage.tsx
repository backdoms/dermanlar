
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import Layout from '../components/Layout';
import SEOHead from '../components/SEOHead';
import { useData } from '../contexts/DataContext';

interface CategoryPageProps {
  lang: Language;
}

const CategoryPage: React.FC<CategoryPageProps> = ({ lang }) => {
  const { slug } = useParams<{ slug: string }>();
  const t = TRANSLATIONS[lang];
  const { drugs, categories, getAverageRating } = useData(lang);

  const category = Object.values(categories).find(c => c.slug === slug);

  if (!category) {
    return <Layout lang={lang}><div className="p-10 text-center">Kateqoriya tapılmadı</div></Layout>;
  }

  const categoryDrugs = Object.values(drugs).filter(d => d.categoryId === category.id);

  return (
    <Layout lang={lang}>
      <SEOHead 
        title={`${category.name} - ${t.homeTitle}`} 
        description={category.description} 
        lang={lang}
        customSeo={category.seo}
      />

      <div className="bg-gradient-to-br from-indigo-50 to-white py-12 border-b border-indigo-100">
        <div className="container mx-auto px-4 text-center">
            <div className="text-6xl mb-4">{category.icon}</div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{category.name}</h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">{category.description}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
          <nav className="flex text-sm text-slate-500 mb-8" aria-label="Breadcrumb">
            <ol className="inline-flex items-center space-x-1 md:space-x-3">
              <li className="inline-flex items-center">
                <Link to={`/${lang}`} className="hover:text-blue-600">
                  {lang === 'az' ? "Ana Səhifə" : "Главная"}
                </Link>
              </li>
              <li>
                <div className="flex items-center">
                  <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                    <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                  </svg>
                  <span className="ml-1 md:ml-2 font-medium text-slate-700">{category.name}</span>
                </div>
              </li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {categoryDrugs.length > 0 ? categoryDrugs.map(drug => {
                const rating = getAverageRating(drug.id);
                return (
                <Link key={drug.id} to={`/${lang}/${drug.slug}`} className="group bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 transition duration-300 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-6">
                         <div className="w-16 h-16 rounded-xl bg-slate-50 flex items-center justify-center p-2">
                           <img src={drug.image} alt={drug.name} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                        </div>
                        <div className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-full">
                            <span className="text-yellow-400 text-xs">★</span>
                            <span className="text-xs font-bold text-slate-700">{rating > 0 ? rating : '-'}</span>
                        </div>
                    </div>
                    
                    <div className="flex-grow">
                        <h3 className="font-bold text-xl text-slate-900 group-hover:text-blue-600 transition mb-1">{drug.name}</h3>
                        <p className="text-xs text-slate-500 uppercase tracking-wide mb-3">{drug.inn}</p>
                        <p className="text-slate-600 text-sm line-clamp-3">
                        {drug.shortDescription}
                        </p>
                    </div>

                    <div className="pt-4 border-t border-slate-50 flex items-center justify-between mt-4">
                       <span className="text-xs font-semibold px-2 py-1 bg-blue-50 text-blue-700 rounded">
                          {drug.targetAudience.includes('infant') ? '👶 Baby Safe' : '💊 General'}
                       </span>
                       <span className="text-blue-600 text-sm font-semibold group-hover:underline">{t.readMore} &rarr;</span>
                    </div>
                </Link>
             )}) : (
                 <p className="text-slate-500 col-span-full text-center py-10">
                    {lang === 'az' ? "Bu kateqoriyada hələ dərman yoxdur." : "В этой категории пока нет лекарств."}
                 </p>
             )}
          </div>
      </div>
    </Layout>
  );
};

export default CategoryPage;
