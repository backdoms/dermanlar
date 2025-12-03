
import React, { useState } from 'react';
import { TRANSLATIONS } from '../constants';
import { Language } from '../types';
import { useData } from '../contexts/DataContext';

interface ReviewSectionProps {
  drugId: string;
  lang: Language;
}

const ReviewSection: React.FC<ReviewSectionProps> = ({ drugId, lang }) => {
  const t = TRANSLATIONS[lang];
  const { reviews, addReview, isReadOnly } = useData(lang);
  
  const [userName, setUserName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success'>('idle');

  const drugReviews = reviews.filter(r => r.drugId === drugId && r.isApproved && r.lang === lang);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;
    await addReview({
        drugId,
        userName,
        rating,
        comment,
        date: new Date().toISOString().split('T')[0],
        lang
    });
    setSubmissionStatus('success');
    setUserName(''); setComment('');
  };

  const renderStars = (count: number, interactive = false, setFunc?: (n: number) => void) => {
      return (
          <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star} type="button" disabled={!interactive}
                    onClick={() => interactive && setFunc && setFunc(star)}
                    className={`${interactive ? 'hover:scale-110 transition' : ''} text-2xl leading-none`}
                  >
                      {star <= count ? <span className="text-yellow-400">★</span> : <span className="text-slate-200">★</span>}
                  </button>
              ))}
          </div>
      );
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 mt-10">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2">
            ⭐ {t.reviewsTitle} <span className="text-sm font-normal text-slate-500">({drugReviews.length})</span>
        </h2>
        
        <div className="space-y-6 mb-10">
            {drugReviews.length > 0 ? drugReviews.map((review) => (
                <div key={review.id} className="border-b border-slate-50 pb-6 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-slate-900">{review.userName}</h4>
                        <span className="text-xs text-slate-400">{review.date}</span>
                    </div>
                    <div className="mb-2">{renderStars(review.rating)}</div>
                    <p className="text-slate-600 text-sm">{review.comment}</p>
                </div>
            )) : (
                <p className="text-slate-500 italic text-center py-6 bg-slate-50 rounded-xl">No reviews yet.</p>
            )}
        </div>

        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
            <h3 className="font-bold text-slate-800 mb-4">{t.writeReview}</h3>
            {submissionStatus === 'success' ? (
                <div className="p-4 bg-green-100 text-green-700 rounded-lg text-sm font-bold">✅ {t.reviewPending}</div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" required value={userName} onChange={(e) => setUserName(e.target.value)} className="w-full p-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500" placeholder={t.yourName} />
                    <div><label className="text-xs font-bold text-slate-500 uppercase">Rating</label>{renderStars(rating, true, setRating)}</div>
                    <textarea required value={comment} onChange={(e) => setComment(e.target.value)} className="w-full p-3 rounded-xl border border-slate-300 outline-none focus:ring-2 focus:ring-blue-500 h-24" placeholder={t.yourReview}></textarea>
                    <button type="submit" disabled={isReadOnly} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition w-full">{t.submitReview}</button>
                </form>
            )}
        </div>
    </div>
  );
};

export default ReviewSection;
