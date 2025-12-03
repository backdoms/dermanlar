import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import SEOHead from '../components/SEOHead';
import { useData } from '../contexts/DataContext';

const SitemapPage: React.FC = () => {
  // Use AZ data as base, but this page could be localized
  const { drugs, categories, blogs } = useData('az');

  return (
    <Layout lang="az">
      <SEOHead title="Sitemap" description="Dermanlar.wiki HTML Sitemap" lang="az" />
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold mb-8">Sitemap</h1>
        
        <div className="grid md:grid-cols-3 gap-12">
            <div>
                <h2 className="font-bold text-xl mb-4 border-b pb-2">Pages</h2>
                <ul className="space-y-2">
                    <li><Link to="/az" className="text-blue-600 hover:underline">Home (AZ)</Link></li>
                    <li><Link to="/ru" className="text-blue-600 hover:underline">Home (RU)</Link></li>
                    <li><Link to="/az/about" className="text-blue-600 hover:underline">About Us</Link></li>
                    <li><Link to="/az/contact" className="text-blue-600 hover:underline">Contact</Link></li>
                    <li><Link to="/az/privacy" className="text-blue-600 hover:underline">Privacy Policy</Link></li>
                </ul>
            </div>

            <div>
                <h2 className="font-bold text-xl mb-4 border-b pb-2">Categories</h2>
                <ul className="space-y-2">
                    {Object.values(categories).map(cat => (
                        <li key={cat.id}>
                            <Link to={`/az/category/${cat.slug}`} className="text-blue-600 hover:underline">{cat.name}</Link>
                        </li>
                    ))}
                </ul>
            </div>

            <div>
                <h2 className="font-bold text-xl mb-4 border-b pb-2">Blogs</h2>
                <ul className="space-y-2">
                    {blogs.map(blog => (
                        <li key={blog.id}>
                            <Link to={`/az/blog/${blog.slug}`} className="text-blue-600 hover:underline">{blog.title}</Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>

        <div className="mt-12">
            <h2 className="font-bold text-xl mb-4 border-b pb-2">Drugs Index</h2>
            <div className="grid md:grid-cols-4 gap-4">
                {Object.values(drugs).map(drug => (
                    <Link key={drug.id} to={`/az/${drug.slug}`} className="text-sm text-slate-600 hover:text-blue-600 hover:underline block truncate">
                        {drug.name}
                    </Link>
                ))}
            </div>
        </div>
      </div>
    </Layout>
  );
};

export default SitemapPage;
