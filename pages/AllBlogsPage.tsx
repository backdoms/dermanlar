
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

const AllBlogsPage: React.FC<PageProps> = ({ lang }) => {
  const t = TRANSLATIONS[lang];
  const { blogs } = useData(lang);

  return (
    <Layout lang={lang}>
      <SEOHead title={t.allBlogs} description="Read latest medical articles on Dermanlar.Wiki" lang={lang} />
      
      <div className="bg-slate-50 py-12 border-b border-slate-200">
         <div className="container mx-auto px-4 text-center">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">{t.allBlogs}</h1>
            <p className="text-slate-600 max-w-2xl mx-auto">
               {lang === 'az' ? "Ən son tibbi məqalələr və həkim məsləhətləri." : "Последние медицинские статьи и советы врачей."}
            </p>
         </div>
      </div>

      <div className="container mx-auto px-4 py-16">
         <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {blogs.map(blog => (
                 <Link key={blog.id} to={`/${lang}/blog/${blog.slug}`} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl transition group flex flex-col h-full">
                    <div className="h-48 overflow-hidden relative">
                        <img src={blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                        <div className="absolute top-4 left-4">
                            <span className="bg-white/90 backdrop-blur text-indigo-700 text-xs font-bold px-3 py-1 rounded-lg shadow-sm">
                                {blog.tags[0]}
                            </span>
                        </div>
                    </div>
                    <div className="p-8 flex flex-col flex-grow">
                        <div className="text-xs text-slate-400 mb-3 flex items-center gap-2">
                            <span>📅 {blog.date}</span>
                            <span>•</span>
                            <span>✍️ {blog.author}</span>
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-slate-900 group-hover:text-blue-600 transition leading-snug">{blog.title}</h3>
                        <p className="text-slate-600 text-sm mb-6 line-clamp-3 flex-grow">{blog.excerpt}</p>
                        <span className="text-blue-600 font-bold text-sm group-hover:underline self-start">{t.readMore} &rarr;</span>
                    </div>
                </Link>
            ))}
         </div>
      </div>
    </Layout>
  );
};

export default AllBlogsPage;
