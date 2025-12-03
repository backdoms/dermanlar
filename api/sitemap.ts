import { initializeApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

// Reuse config (safe to duplicate here for serverless isolation)
const firebaseConfig = {
    apiKey: "AIzaSyCiezDEsuUMg-Osq__8ae_c2BExzOdFBBc",
    authDomain: "dermanlar-4cf47.firebaseapp.com",
    projectId: "dermanlar-4cf47",
    storageBucket: "dermanlar-4cf47.firebasestorage.app",
    messagingSenderId: "726064696406",
    appId: "1:726064696406:web:d18cb81ace8350cc74bff7",
    measurementId: "G-6GQ2YV7NZK"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const BASE_URL = 'https://dermanlar.wiki'; // Or process.env.VERCEL_URL

export default async function handler(req, res) {
    try {
        const [drugsSnap, categoriesSnap, blogsSnap] = await Promise.all([
            getDocs(collection(db, "drugs")),
            getDocs(collection(db, "categories")),
            getDocs(collection(db, "blogs"))
        ]);

        const staticPages = [
            '', '/about', '/contact', '/privacy', '/terms', '/disclaimer', '/categories', '/blogs'
        ];

        const languages = ['az', 'ru'];

        let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

        // Static Pages
        languages.forEach(lang => {
            staticPages.forEach(page => {
                xml += `
  <url>
    <loc>${BASE_URL}/${lang}${page}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
            });
        });

        // Categories
        categoriesSnap.forEach(doc => {
            const data = doc.data();
            if (data.slug) {
                languages.forEach(lang => {
                    // Assuming slug might be localized or shared. 
                    // If slug is shared, we use it. If localized, we might need logic.
                    // For now, assuming simple slug structure.
                    xml += `
  <url>
    <loc>${BASE_URL}/${lang}/category/${data.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
                });
            }
        });

        // Drugs
        drugsSnap.forEach(doc => {
            const data = doc.data();
            if (data.slug) {
                languages.forEach(lang => {
                    xml += `
  <url>
    <loc>${BASE_URL}/${lang}/${data.slug}</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>`;
                });
            }
        });

        // Blogs
        blogsSnap.forEach(doc => {
            const data = doc.data();
            if (data.slug) {
                languages.forEach(lang => {
                    xml += `
  <url>
    <loc>${BASE_URL}/${lang}/blog/${data.slug}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`;
                });
            }
        });

        xml += `
</urlset>`;

        res.setHeader('Content-Type', 'application/xml');
        res.status(200).send(xml);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to generate sitemap' });
    }
}
