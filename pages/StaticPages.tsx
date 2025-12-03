
import React, { useEffect, useState } from 'react';
import { Language } from '../types';
import Layout from '../components/Layout';
import SEOHead from '../components/SEOHead';
import { TRANSLATIONS } from '../constants';
import { useData } from '../contexts/DataContext';

interface PageProps {
  lang: Language;
}

const GenericStaticPage: React.FC<{lang: Language, idPrefix: string, titleKey: keyof typeof TRANSLATIONS['az'], defaultContent: (lang: string) => string}> = ({ lang, idPrefix, titleKey, defaultContent }) => {
    const t = TRANSLATIONS[lang];
    const { staticPages } = useData(lang);
    const pageId = `${idPrefix}_${lang}`;
    
    // Use content from DB or fallback
    const content = staticPages[pageId]?.content || defaultContent(lang);
    const title = t[titleKey];

    return (
        <Layout lang={lang}>
            <SEOHead title={title} description={`${title} - Dermanlar.wiki`} lang={lang} />
            <div className="container mx-auto px-4 py-16 max-w-4xl">
                 <h1 className="text-4xl font-extrabold text-slate-900 mb-8">{title}</h1>
                 <div className="prose prose-lg prose-slate max-w-none text-slate-600" dangerouslySetInnerHTML={{ __html: content }} />
            </div>
        </Layout>
    );
};

// Default Contents moved inside to allow dynamic fallback

const getDefaultAbout = (lang: string) => lang === 'az' ? 
    `<p><strong>Dermanlar.Wiki</strong> – Azərbaycanın ən qabaqcıl və etibarlı onlayn dərman ensiklopediyasıdır...</p>` : 
    `<p><strong>Dermanlar.Wiki</strong> — самая передовая и надежная онлайн-энциклопедия лекарств...</p>`;

const getDefaultContact = (lang: string) => lang === 'az' ?
    `<p>Hər hansı bir sualınız varsa, bizimlə əlaqə saxlayın.</p><p>Email: info@dermanlar.wiki</p>` :
    `<p>Если у вас есть вопросы, свяжитесь с нами.</p><p>Email: info@dermanlar.wiki</p>`;

const getDefaultPrivacy = (lang: string) => `<p>${lang === 'az' ? "Məxfilik siyasəti..." : "Политика конфиденциальности..."}</p>`;
const getDefaultTerms = (lang: string) => `<p>${lang === 'az' ? "İstifadə şərtləri..." : "Условия использования..."}</p>`;
const getDefaultDisclaimer = (lang: string) => `<p><strong>${lang === 'az' ? "TİBBİ MƏSLƏHƏT DEYİL" : "НЕ ЯВЛЯЕТСЯ МЕДИЦИНСКОЙ КОНСУЛЬТАЦИЕЙ"}</strong></p>`;

export const AboutPage: React.FC<PageProps> = (props) => <GenericStaticPage {...props} idPrefix="about" titleKey="aboutUs" defaultContent={getDefaultAbout} />;
export const ContactPage: React.FC<PageProps> = (props) => <GenericStaticPage {...props} idPrefix="contact" titleKey="contactUs" defaultContent={getDefaultContact} />;
export const PrivacyPage: React.FC<PageProps> = (props) => <GenericStaticPage {...props} idPrefix="privacy" titleKey="privacyPolicy" defaultContent={getDefaultPrivacy} />;
export const TermsPage: React.FC<PageProps> = (props) => <GenericStaticPage {...props} idPrefix="terms" titleKey="termsOfService" defaultContent={getDefaultTerms} />;
export const DisclaimerPage: React.FC<PageProps> = (props) => <GenericStaticPage {...props} idPrefix="disclaimer" titleKey="legalDisclaimer" defaultContent={getDefaultDisclaimer} />;
