
import React, { useState } from 'react';
import { TRANSLATIONS } from '../constants';
import { Language, Comment } from '../types';
import { useData } from '../contexts/DataContext';

interface BlogCommentSectionProps {
  postId: string;
  lang: Language;
}

const BlogCommentSection: React.FC<BlogCommentSectionProps> = ({ postId, lang }) => {
  const t = TRANSLATIONS[lang];
  const { comments, addComment, isReadOnly } = useData(lang);
  
  const [userName, setUserName] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'idle' | 'success'>('idle');

  // Filter approved comments for this post
  const postComments = comments.filter(c => c.postId === postId && c.isApproved);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    
    await addComment({
        postId,
        userName,
        content,
        date: new Date().toISOString().split('T')[0],
    });
    setStatus('success');
    setUserName('');
    setContent('');
  };

  return (
    <div className="mt-16 bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
      <h3 className="text-2xl font-bold text-slate-900 mb-8">{t.commentsTitle} ({postComments.length})</h3>

      <div className="space-y-8 mb-12">
        {postComments.length > 0 ? postComments.map(comment => (
            <div key={comment.id} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 font-bold shrink-0">
                    {comment.userName.charAt(0)}
                </div>
                <div className="flex-grow">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-slate-900">{comment.userName}</span>
                        <span className="text-xs text-slate-400">• {comment.date}</span>
                    </div>
                    <p className="text-slate-600 text-sm leading-relaxed">{comment.content}</p>
                    
                    {comment.adminReply && (
                        <div className="mt-3 ml-2 p-3 bg-blue-50 border-l-2 border-blue-400 rounded-r-lg">
                            <p className="text-xs font-bold text-blue-700 mb-1">{t.adminReply}</p>
                            <p className="text-sm text-blue-800">{comment.adminReply}</p>
                        </div>
                    )}
                </div>
            </div>
        )) : (
            <p className="text-center text-slate-400 italic py-4">No comments yet. Be the first!</p>
        )}
      </div>

      <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-4">{t.writeComment}</h4>
          {status === 'success' ? (
              <div className="bg-green-100 text-green-700 p-4 rounded-xl text-sm font-bold">
                  ✅ {t.commentPending}
              </div>
          ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                  <input 
                    type="text" 
                    placeholder={t.yourName} 
                    required 
                    value={userName}
                    onChange={e => setUserName(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                  <textarea 
                    placeholder="Comment..." 
                    required 
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none h-24"
                  />
                  <button type="submit" disabled={isReadOnly} className="bg-blue-600 text-white font-bold py-2 px-6 rounded-xl hover:bg-blue-700 transition">
                      {lang === 'az' ? 'Göndər' : 'Отправить'}
                  </button>
              </form>
          )}
      </div>
    </div>
  );
};

export default BlogCommentSection;
