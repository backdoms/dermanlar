
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Language } from '../types';
import Layout from '../components/Layout';
import SEOHead from '../components/SEOHead';
import { useData } from '../contexts/DataContext';
import BlogCommentSection from '../components/BlogCommentSection';

interface BlogPageProps {
  lang: Language;
}

const BlogPage: React.FC<BlogPageProps> = ({ lang }) => {
  const { slug } = useParams<{ slug: string }>();
  const { blogs } = useData(lang);
  
  const blog = blogs.find(b => b.slug === slug);

  if (!blog) return <Layout lang={lang}><div className="p-10 text-center">Blog post not found</div></Layout>;

  return (
    <Layout lang={lang}>
      <SEOHead title={blog.title} description={blog.excerpt} lang={lang} />

      <article className="max-w-3xl mx-auto px-4 py-16">
          <div className="mb-8 text-center">
             <div className="flex items-center justify-center gap-2 mb-4 text-sm text-slate-500 uppercase tracking-wide font-medium">
                <span>{blog.date}</span>
                <span>•</span>
                <span className="text-indigo-600 font-bold bg-indigo-50 px-2 py-1 rounded">{blog.tags[0]}</span>
             </div>
             <h1 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">{blog.title}</h1>
             <p className="text-xl text-slate-600 leading-relaxed font-light">{blog.excerpt}</p>
          </div>

          <div className="w-full h-64 md:h-96 bg-slate-100 rounded-3xl overflow-hidden mb-12 shadow-lg shadow-slate-200">
             <img src={blog.image} alt={blog.title} className="w-full h-full object-cover" />
          </div>

          <div className="prose prose-lg prose-slate mx-auto prose-headings:font-bold prose-a:text-blue-600" dangerouslySetInnerHTML={{ __html: blog.content }} />

          {/* Comments Section */}
          <BlogCommentSection postId={blog.id} lang={lang} />

          <div className="mt-12 pt-8 border-t border-slate-200">
             <Link to={`/${lang}`} className="text-blue-600 font-bold hover:underline">&larr; Back to Home</Link>
          </div>
      </article>
    </Layout>
  );
};

export default BlogPage;
