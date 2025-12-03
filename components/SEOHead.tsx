
import React, { useEffect } from 'react';
import { Drug, SEOConfig } from '../types';

interface SEOHeadProps {
  title: string;
  description: string;
  drugData?: Drug;
  lang: string;
  customSeo?: SEOConfig;
}

const SEOHead: React.FC<SEOHeadProps> = ({ title, description, drugData, lang, customSeo }) => {
  useEffect(() => {
    // Priority: Custom SEO -> Props -> Default
    const finalTitle = customSeo?.title || title;
    const finalDesc = customSeo?.description || description;
    const finalKeywords = customSeo?.keywords || "";

    document.title = `${finalTitle} | Dermanlar.Wiki`;

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.setAttribute('name', 'description');
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute('content', finalDesc);

    let metaKeywords = document.querySelector('meta[name="keywords"]');
    if (!metaKeywords && finalKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.setAttribute('name', 'keywords');
        document.head.appendChild(metaKeywords);
    }
    if (metaKeywords) metaKeywords.setAttribute('content', finalKeywords);

    // Canonical without Hash
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
        canonical = document.createElement('link');
        canonical.setAttribute('rel', 'canonical');
        document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', window.location.href);
    
    // Schema Logic
    const scriptId = 'json-ld-data';
    let scriptTag = document.getElementById(scriptId) as HTMLScriptElement;
    if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = scriptId;
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
    }

    const schemas = [];

    // Breadcrumb
    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": `https://dermanlar.wiki/${lang}` },
        ...(drugData ? [
            { "@type": "ListItem", "position": 2, "name": "Category", "item": `https://dermanlar.wiki/${lang}/category/${drugData.categoryId}` },
            { "@type": "ListItem", "position": 3, "name": drugData.name }
        ] : [])
      ]
    };
    schemas.push(breadcrumbSchema);

    if (drugData) {
        const drugSchema = {
            "@context": "https://schema.org",
            "@type": ["MedicalWebPage"],
            "name": finalTitle,
            "description": finalDesc,
            "lastReviewed": new Date().toISOString().split('T')[0],
            "mainEntity": {
                "@type": "Drug",
                "name": drugData.name,
                "nonProprietaryName": drugData.inn,
                "description": drugData.humanDescription,
                "activeIngredient": drugData.details.composition,
                "manufacturer": { "@type": "Organization", "name": drugData.details.manufacturer },
                "warning": drugData.warnings.map(w => w.title),
                "isProprietary": true
            }
        };
        schemas.push(drugSchema);

        if (drugData.faqs && drugData.faqs.length > 0) {
            const faqSchema = {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": drugData.faqs.map(faq => ({
                    "@type": "Question",
                    "name": faq.question,
                    "acceptedAnswer": {
                        "@type": "Answer",
                        "text": faq.answer
                    }
                }))
            };
            schemas.push(faqSchema);
        }
    }

    scriptTag.text = JSON.stringify(schemas);

  }, [title, description, drugData, lang, customSeo]);

  return null;
};

export default SEOHead;
