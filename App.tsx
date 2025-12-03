
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import HomePage from './pages/HomePage';
import DrugPage from './pages/DrugPage';
import CategoryPage from './pages/CategoryPage';
import AllCategoriesPage from './pages/AllCategoriesPage';
import AllBlogsPage from './pages/AllBlogsPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import BlogPage from './pages/BlogPage';
import SitemapPage from './pages/SitemapPage';
import { AboutPage, ContactPage, PrivacyPage, TermsPage, DisclaimerPage } from './pages/StaticPages';

import ScrollToTop from './components/ScrollToTop';
import ScriptInjector from './components/ScriptInjector';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <ScriptInjector />
        <Routes>
          <Route path="/" element={<Navigate to="/az" replace />} />

          <Route path="/admin" element={<AdminPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route path="/az" element={<HomePage lang="az" />} />
          <Route path="/az/categories" element={<AllCategoriesPage lang="az" />} />
          <Route path="/az/category/:slug" element={<CategoryPage lang="az" />} />
          <Route path="/az/blogs" element={<AllBlogsPage lang="az" />} />
          <Route path="/az/blog/:slug" element={<BlogPage lang="az" />} />
          <Route path="/az/:slug" element={<DrugPage lang="az" />} />
          <Route path="/az/about" element={<AboutPage lang="az" />} />
          <Route path="/az/contact" element={<ContactPage lang="az" />} />
          <Route path="/az/privacy" element={<PrivacyPage lang="az" />} />
          <Route path="/az/terms" element={<TermsPage lang="az" />} />
          <Route path="/az/disclaimer" element={<DisclaimerPage lang="az" />} />
          <Route path="/az/sitemap" element={<SitemapPage />} />

          <Route path="/ru" element={<HomePage lang="ru" />} />
          <Route path="/ru/categories" element={<AllCategoriesPage lang="ru" />} />
          <Route path="/ru/category/:slug" element={<CategoryPage lang="ru" />} />
          <Route path="/ru/blogs" element={<AllBlogsPage lang="ru" />} />
          <Route path="/ru/blog/:slug" element={<BlogPage lang="ru" />} />
          <Route path="/ru/:slug" element={<DrugPage lang="ru" />} />
          <Route path="/ru/about" element={<AboutPage lang="ru" />} />
          <Route path="/ru/contact" element={<ContactPage lang="ru" />} />
          <Route path="/ru/privacy" element={<PrivacyPage lang="ru" />} />
          <Route path="/ru/terms" element={<TermsPage lang="ru" />} />
          <Route path="/ru/disclaimer" element={<DisclaimerPage lang="ru" />} />
          <Route path="/ru/sitemap" element={<SitemapPage />} />

          <Route path="*" element={<Navigate to="/az" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
