import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Language } from '../types';
import { TRANSLATIONS } from '../constants';
import { useData } from '../contexts/DataContext';

interface LayoutProps {
  children: React.ReactNode;
  lang: Language;
}

const Layout: React.FC<LayoutProps> = ({ children, lang }) => {
  const t = TRANSLATIONS[lang];
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const { categories, globalSettings } = useData(lang);

  // Safeguard against missing settings during init
  const logoUrl = globalSettings?.logoUrl || 'https://i.ibb.co/30ZkNyX/Dermanlar-wiki-Logo.png';
  const siteName = globalSettings?.siteName || 'Dermanlar.wiki';

  const switchLanguage = (newLang: Language) => {
    const currentPath = location.pathname;
    const newPath = currentPath.replace(`/${lang}`, `/${newLang}`);
    if (!currentPath.includes(`/${lang}`)) {
        navigate(`/${newLang}`);
    } else {
        navigate(newPath);
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans text-slate-800 bg-slate-50">
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl shadow-sm border-b border-slate-100">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link to={`/${lang}`} className="flex items-center gap-3 group">
            <img 
              src={logoUrl} 
              alt={siteName}
              className="h-10 md:h-12 w-auto object-contain transition-transform duration-200 group-hover:scale-105"
            />
          </Link>

          <nav className="hidden lg:flex gap-8 items-center">
            <Link to={`/${lang}`} className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">
                {lang === 'az' ? 'Ana Səhifə' : 'Главная'}
            </Link>
            
            <div className="relative group">
                <button className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition py-4">
                    {t.categories}
                    <svg className="w-3.5 h-3.5 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" /></svg>
                </button>
                <div className="absolute top-full left-1/2 -translate-x-1/2 w-80 bg-white shadow-2xl rounded-2xl border border-slate-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 transform translate-y-4 group-hover:translate-y-0 overflow-hidden">
                    <div className="p-1 max-h-[400px] overflow-y-auto">
                        <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50">Popular</div>
                        {Object.values(categories).slice(0, 5).map(cat => (
                            <Link 
                                key={cat.id} 
                                to={`/${lang}/category/${cat.slug}`}
                                className="flex items-center gap-4 px-4 py-3 hover:bg-blue-50 transition border-b border-slate-50 last:border-0"
                            >
                                <span className="text-2xl w-8 text-center">{cat.icon}</span>
                                <div>
                                    <span className="block text-sm font-bold text-slate-800">{cat.name}</span>
                                    <span className="block text-xs text-slate-500 truncate w-48">{cat.description}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                    <div className="bg-slate-50 p-3 text-center border-t border-slate-100">
                         <Link to={`/${lang}/categories`} className="text-xs font-bold text-blue-600 hover:underline">{t.allCategories} &rarr;</Link>
                    </div>
                </div>
            </div>

            <Link to={`/${lang}/blogs`} className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">{t.blogTitle}</Link>
            <Link to={`/${lang}/about`} className="text-sm font-semibold text-slate-600 hover:text-blue-600 transition">{t.aboutUs}</Link>

            <Link to="/login" className="text-xs font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded hover:bg-slate-200 transition">
                Admin
            </Link>

             <div className="flex items-center bg-slate-100 rounded-lg p-1 ml-4">
                <button onClick={() => switchLanguage('az')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${lang === 'az' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>AZ</button>
                <button onClick={() => switchLanguage('ru')} className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${lang === 'ru' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>RU</button>
             </div>
          </nav>

          <button 
            className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
                 <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            ) : (
                 <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            )}
          </button>
        </div>

        {isMobileMenuOpen && (
            <div className="lg:hidden border-t border-slate-100 bg-white absolute w-full left-0 top-20 shadow-2xl z-50 max-h-[85vh] overflow-y-auto animate-fade-in-down">
                <div className="p-6 space-y-6">
                    <div className="flex justify-center gap-4 bg-slate-50 p-2 rounded-xl">
                        <button onClick={() => switchLanguage('az')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${lang === 'az' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Azərbaycan</button>
                        <button onClick={() => switchLanguage('ru')} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${lang === 'ru' ? 'bg-white shadow text-blue-700' : 'text-slate-500'}`}>Русский</button>
                    </div>
                    
                    <div className="space-y-2">
                        <Link to={`/${lang}`} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl bg-slate-50 font-bold text-slate-700">
                            {lang === 'az' ? 'Ana Səhifə' : 'Главная'}
                        </Link>
                        <Link to={`/${lang}/blogs`} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl hover:bg-slate-50 font-medium text-slate-600">
                            {t.blogTitle}
                        </Link>
                        <Link to={`/${lang}/about`} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl hover:bg-slate-50 font-medium text-slate-600">
                            {t.aboutUs}
                        </Link>
                         <Link to={`/${lang}/contact`} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl hover:bg-slate-50 font-medium text-slate-600">
                            {t.contactUs}
                        </Link>
                        <Link to="/login" onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 rounded-xl hover:bg-slate-50 font-bold text-slate-500">
                            Admin Login
                        </Link>
                    </div>
                </div>
            </div>
        )}
      </header>

      <main className="flex-grow">
        {children}
      </main>

      <footer className="bg-slate-900 text-slate-400 pt-20 pb-10 border-t border-slate-800 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="md:col-span-1">
              <Link to={`/${lang}`} className="flex items-center gap-2 mb-6 group">
                <img 
                    src={logoUrl} 
                    alt={siteName} 
                    className="h-10 w-auto object-contain brightness-0 invert opacity-80 group-hover:opacity-100 transition"
                />
              </Link>
              <p className="text-sm leading-relaxed mb-6 text-slate-400">
                {lang === 'az' ? "Azərbaycanın ən geniş onlayn dərman ensiklopediyası və sağlamlıq portalı." : "Самая большая онлайн-энциклопедия лекарств и портал здоровья в Азербайджане."}
              </p>
              <div className="flex gap-4">
                  <a href="#" className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-blue-600 hover:text-white transition shadow-lg">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </a>
                  <a href="#" className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-pink-600 hover:text-white transition shadow-lg">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  </a>
              </div>
            </div>

            <div>
               <h4 className="text-white font-bold mb-6 uppercase text-sm tracking-wider">{t.quickLinks}</h4>
               <ul className="space-y-3 text-sm font-medium">
                  <li><Link to={`/${lang}`} className="hover:text-white transition">{lang === 'az' ? 'Ana Səhifə' : 'Главная'}</Link></li>
                  <li><Link to={`/${lang}/about`} className="hover:text-white transition">{t.aboutUs}</Link></li>
                  <li><Link to={`/${lang}/blogs`} className="hover:text-white transition">{t.blogTitle}</Link></li>
                  <li><Link to={`/${lang}/contact`} className="hover:text-white transition">{t.contactUs}</Link></li>
                  <li><Link to={`/${lang}/sitemap`} className="hover:text-white transition">Sitemap</Link></li>
               </ul>
            </div>

            <div>
               <h4 className="text-white font-bold mb-6 uppercase text-sm tracking-wider">{t.legalDisclaimer}</h4>
               <ul className="space-y-3 text-sm font-medium">
                  <li><Link to={`/${lang}/privacy`} className="hover:text-white transition">{t.privacyPolicy}</Link></li>
                  <li><Link to={`/${lang}/terms`} className="hover:text-white transition">{t.termsOfService}</Link></li>
                  <li><Link to={`/${lang}/disclaimer`} className="hover:text-white transition">{t.legalDisclaimer}</Link></li>
               </ul>
            </div>

            <div>
               <h4 className="text-white font-bold mb-6 uppercase text-sm tracking-wider">{t.newsletter}</h4>
               <p className="text-xs mb-4 text-slate-500">{lang === 'az' ? "Ən son tibbi yeniliklərdən xəbərdar olun." : "Будьте в курсе последних медицинских новостей."}</p>
               <form className="flex flex-col gap-2" onSubmit={(e) => e.preventDefault()}>
                   <input type="email" placeholder={t.emailPlaceholder} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition" />
                   <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-sm transition shadow-lg shadow-blue-900/20">
                       {t.subscribe}
                   </button>
               </form>
            </div>
          </div>
          
          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between text-xs gap-4">
             <p className="opacity-60">&copy; {new Date().getFullYear()} {siteName}. All rights reserved.</p>
             <p className="opacity-40 max-w-xl text-center md:text-right">{t.medicalDisclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;