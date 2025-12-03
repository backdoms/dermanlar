import React, { createContext, useContext, useState, useEffect } from 'react';
import { Drug, Category, BlogPost, Review, Comment, StaticPageContent, AdSettings, GlobalSettings } from '../types';
import { DRUGS_AZ, DRUGS_RU, CATEGORIES_AZ, CATEGORIES_RU, BLOGS_AZ, BLOGS_RU } from '../constants';
import { db } from '../services/firebase';
import { collection, doc, setDoc, onSnapshot, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';

interface InternalContextType {
  drugsAZ: Record<string, Drug>;
  drugsRU: Record<string, Drug>;
  catsAZ: Record<string, Category>;
  catsRU: Record<string, Category>;
  blogsAZ: BlogPost[];
  blogsRU: BlogPost[];
  reviews: Review[];
  comments: Comment[];
  staticPages: Record<string, StaticPageContent>;
  adSettings: AdSettings;
  globalSettings: GlobalSettings;
  
  addDrug: (drug: Drug, lang: 'az' | 'ru') => Promise<void>;
  updateDrug: (drug: Drug, lang: 'az' | 'ru') => Promise<void>;
  deleteDrug: (slug: string, lang: 'az' | 'ru') => Promise<void>;

  addCategory: (category: Category, lang: 'az' | 'ru') => Promise<void>;
  updateCategory: (category: Category, lang: 'az' | 'ru') => Promise<void>;
  deleteCategory: (slug: string, lang: 'az' | 'ru') => Promise<void>;

  addBlog: (blog: BlogPost, lang: 'az' | 'ru') => Promise<void>;
  updateBlog: (blog: BlogPost, lang: 'az' | 'ru') => Promise<void>;
  deleteBlog: (slug: string, lang: 'az' | 'ru') => Promise<void>;

  addReview: (review: Omit<Review, 'id' | 'isApproved'>) => Promise<void>;
  approveReview: (id: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  addComment: (comment: Omit<Comment, 'id' | 'isApproved'>) => Promise<void>;
  approveComment: (id: string) => Promise<void>;
  deleteComment: (id: string) => Promise<void>;
  replyToComment: (id: string, reply: string) => Promise<void>;

  updateStaticPage: (id: string, content: StaticPageContent) => Promise<void>;
  toggleAd: (placement: keyof AdSettings) => Promise<void>;
  updateGlobalSettings: (settings: GlobalSettings) => Promise<void>;

  loading: boolean;
  isReadOnly: boolean;
  storageMode: 'cloud' | 'local';
}

export interface DataContextType {
  drugs: Record<string, Drug>;
  categories: Record<string, Category>;
  blogs: BlogPost[];
  
  reviews: Review[];
  comments: Comment[];
  staticPages: Record<string, StaticPageContent>;
  adSettings: AdSettings;
  globalSettings: GlobalSettings;
  
  addDrug: (drug: Drug) => Promise<void>;
  updateDrug: (drug: Drug) => Promise<void>;
  deleteDrug: (slug: string) => Promise<void>;

  addCategory: (category: Category) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (slug: string) => Promise<void>;

  addBlog: (blog: BlogPost) => Promise<void>;
  updateBlog: (blog: BlogPost) => Promise<void>;
  deleteBlog: (slug: string) => Promise<void>;

  addReview: (review: Omit<Review, 'id' | 'isApproved'>) => Promise<void>;
  approveReview: (id: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;

  addComment: (comment: Omit<Comment, 'id' | 'isApproved'>) => Promise<void>;
  approveComment: (id: string) => Promise<void>;
  deleteComment: (id: string) => Promise<void>;
  replyToComment: (id: string, reply: string) => Promise<void>;

  updateStaticPage: (id: string, content: StaticPageContent) => Promise<void>;
  toggleAd: (placement: keyof AdSettings) => Promise<void>;
  updateGlobalSettings: (settings: GlobalSettings) => Promise<void>;

  getAverageRating: (drugId: string) => number;

  loading: boolean;
  isReadOnly: boolean;
  storageMode: 'cloud' | 'local';
}

const InternalContext = createContext<InternalContextType | undefined>(undefined);

const saveToLocal = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) { console.error("Local save failed", e); }
};

const loadFromLocal = (key: string, defaultData: any) => {
    try {
        const item = localStorage.getItem(key);
        if (!item) return defaultData;
        const parsed = JSON.parse(item);
        // Robust Deep Merge to prevent missing keys
        if (typeof defaultData === 'object' && defaultData !== null && !Array.isArray(defaultData)) {
            return { ...defaultData, ...parsed };
        }
        return parsed;
    } catch { return defaultData; }
}

const DEFAULT_GLOBAL: GlobalSettings = {
    logoUrl: 'https://i.ibb.co/30ZkNyX/Dermanlar-wiki-Logo.png',
    siteName: 'Dermanlar.wiki',
    defaultSeoTitle: 'Dermanlar.wiki - Tibbi Ensiklopediya',
    defaultSeoDesc: 'Azərbaycanın ən geniş onlayn dərman ensiklopediyası.'
};

const DEFAULT_ADS: AdSettings = { home_top: true, home_middle: true, drug_sidebar: true };

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initialize state with safe defaults from LocalStorage
  const [drugsAZ, setDrugsAZ] = useState<Record<string, Drug>>(() => loadFromLocal('drugs_az', DRUGS_AZ));
  const [drugsRU, setDrugsRU] = useState<Record<string, Drug>>(() => loadFromLocal('drugs_ru', DRUGS_RU));
  const [catsAZ, setCatsAZ] = useState<Record<string, Category>>(() => loadFromLocal('cats_az', CATEGORIES_AZ));
  const [catsRU, setCatsRU] = useState<Record<string, Category>>(() => loadFromLocal('cats_ru', CATEGORIES_RU));
  const [blogsAZ, setBlogsAZ] = useState<BlogPost[]>(() => loadFromLocal('blogs_az', BLOGS_AZ));
  const [blogsRU, setBlogsRU] = useState<BlogPost[]>(() => loadFromLocal('blogs_ru', BLOGS_RU));
  const [reviews, setReviews] = useState<Review[]>(() => loadFromLocal('reviews', []));
  const [comments, setComments] = useState<Comment[]>(() => loadFromLocal('comments', []));
  const [staticPages, setStaticPages] = useState<Record<string, StaticPageContent>>(() => loadFromLocal('static_pages', {}));
  const [adSettings, setAdSettings] = useState<AdSettings>(() => loadFromLocal('ad_settings', DEFAULT_ADS));
  const [globalSettings, setGlobalSettings] = useState<GlobalSettings>(() => loadFromLocal('global_settings', DEFAULT_GLOBAL));
  
  const [loading, setLoading] = useState(false);
  const [storageMode, setStorageMode] = useState<'cloud' | 'local'>('local');
  const [isReadOnly, setIsReadOnly] = useState(false);

  // Firestore Sync
  useEffect(() => {
    let unsubs: (() => void)[] = [];

    const handleSnapshotError = (error: any) => {
        console.warn("Firestore unavailable, defaulting to local mode.", error.code);
        setStorageMode('local');
    };

    try {
        const setupListener = (col: string, callback: (snap: any) => void) => {
            unsubs.push(onSnapshot(collection(db, col), (snap) => {
                if(!snap.empty) {
                    setStorageMode('cloud');
                    callback(snap);
                }
            }, handleSnapshotError));
        };

        setupListener('drugs', (snap) => {
            const az: Record<string, Drug> = {};
            const ru: Record<string, Drug> = {};
            snap.docs.forEach((doc: any) => {
                const d = doc.data() as Drug & {lang: 'az'|'ru'};
                if(d.lang === 'az') az[d.slug] = d; else ru[d.slug] = d;
            });
            setDrugsAZ(az); saveToLocal('drugs_az', az);
            setDrugsRU(ru); saveToLocal('drugs_ru', ru);
        });

        setupListener('categories', (snap) => {
            const az: Record<string, Category> = {};
            const ru: Record<string, Category> = {};
            snap.docs.forEach((doc: any) => {
                const d = doc.data() as Category & {lang: 'az'|'ru'};
                if(d.lang === 'az') az[d.slug] = d; else ru[d.slug] = d;
            });
            setCatsAZ(az); saveToLocal('cats_az', az);
            setCatsRU(ru); saveToLocal('cats_ru', ru);
        });

        setupListener('blogs', (snap) => {
            const az: BlogPost[] = [];
            const ru: BlogPost[] = [];
            snap.docs.forEach((doc: any) => {
                const d = doc.data() as BlogPost & {lang: 'az'|'ru'};
                if(d.lang === 'az') az.push(d); else ru.push(d);
            });
            setBlogsAZ(az); saveToLocal('blogs_az', az);
            setBlogsRU(ru); saveToLocal('blogs_ru', ru);
        });

        setupListener('reviews', (snap) => {
            const loaded: Review[] = [];
            snap.docs.forEach((doc: any) => loaded.push({ ...doc.data(), id: doc.id }));
            setReviews(loaded); saveToLocal('reviews', loaded);
        });

        setupListener('comments', (snap) => {
            const loaded: Comment[] = [];
            snap.docs.forEach((doc: any) => loaded.push({ ...doc.data(), id: doc.id }));
            setComments(loaded); saveToLocal('comments', loaded);
        });

        setupListener('static_pages', (snap) => {
            const pages: Record<string, StaticPageContent> = {};
            snap.docs.forEach((doc: any) => { pages[doc.id] = doc.data(); });
            setStaticPages(pages); saveToLocal('static_pages', pages);
        });

        setupListener('settings', (snap) => {
            snap.docs.forEach((doc: any) => {
                if(doc.id === 'ads') {
                    const data = { ...DEFAULT_ADS, ...doc.data() };
                    setAdSettings(data); saveToLocal('ad_settings', data);
                }
                if(doc.id === 'global') {
                    const data = { ...DEFAULT_GLOBAL, ...doc.data() };
                    setGlobalSettings(data); saveToLocal('global_settings', data);
                }
            });
        });

    } catch (err) {
        console.warn("Firebase Init Error (Using Local):", err);
        setStorageMode('local');
    }

    return () => unsubs.forEach(u => u());
  }, []);

  // CRUD Helpers
  const persist = async (col: string, id: string, data: any) => {
      try { await setDoc(doc(db, col, id), data, { merge: true }); } catch (e) { console.warn("Cloud save failed", e); }
  };
  const remove = async (col: string, id: string) => {
      try { await deleteDoc(doc(db, col, id)); } catch (e) { console.warn("Cloud delete failed", e); }
  };

  const addDrug = async (drug: Drug, lang: 'az' | 'ru') => {
      const newDrug = { ...drug, id: drug.slug, createdAt: Date.now() };
      if (lang === 'az') setDrugsAZ(prev => { const n = { ...prev, [drug.slug]: newDrug }; saveToLocal('drugs_az', n); return n; });
      else setDrugsRU(prev => { const n = { ...prev, [drug.slug]: newDrug }; saveToLocal('drugs_ru', n); return n; });
      await persist('drugs', `${lang}_${drug.slug}`, { ...drug, lang, createdAt: Date.now() });
  };

  const updateDrug = async (drug: Drug, lang: 'az' | 'ru') => {
      if (lang === 'az') setDrugsAZ(prev => { const n = { ...prev, [drug.slug]: drug }; saveToLocal('drugs_az', n); return n; });
      else setDrugsRU(prev => { const n = { ...prev, [drug.slug]: drug }; saveToLocal('drugs_ru', n); return n; });
      await persist('drugs', `${lang}_${drug.slug}`, drug);
  };

  const deleteDrug = async (slug: string, lang: 'az' | 'ru') => {
      if (lang === 'az') setDrugsAZ(prev => { const n = {...prev}; delete n[slug]; saveToLocal('drugs_az', n); return n; });
      else setDrugsRU(prev => { const n = {...prev}; delete n[slug]; saveToLocal('drugs_ru', n); return n; });
      await remove('drugs', `${lang}_${slug}`);
  };

  const addCategory = async (cat: Category, lang: 'az' | 'ru') => {
      if (lang === 'az') setCatsAZ(prev => { const n = { ...prev, [cat.slug]: cat }; saveToLocal('cats_az', n); return n; });
      else setCatsRU(prev => { const n = { ...prev, [cat.slug]: cat }; saveToLocal('cats_ru', n); return n; });
      await persist('categories', `${lang}_${cat.slug}`, { ...cat, lang });
  };

  const updateCategory = async (cat: Category, lang: 'az' | 'ru') => {
      if (lang === 'az') setCatsAZ(prev => { const n = { ...prev, [cat.slug]: cat }; saveToLocal('cats_az', n); return n; });
      else setCatsRU(prev => { const n = { ...prev, [cat.slug]: cat }; saveToLocal('cats_ru', n); return n; });
      await persist('categories', `${lang}_${cat.slug}`, cat);
  };

  const deleteCategory = async (slug: string, lang: 'az' | 'ru') => {
      if (lang === 'az') setCatsAZ(prev => { const n = {...prev}; delete n[slug]; saveToLocal('cats_az', n); return n; });
      else setCatsRU(prev => { const n = {...prev}; delete n[slug]; saveToLocal('cats_ru', n); return n; });
      await remove('categories', `${lang}_${slug}`);
  };

  const addBlog = async (blog: BlogPost, lang: 'az' | 'ru') => {
      if (lang === 'az') setBlogsAZ(prev => { const n = [...prev, blog]; saveToLocal('blogs_az', n); return n; });
      else setBlogsRU(prev => { const n = [...prev, blog]; saveToLocal('blogs_ru', n); return n; });
      await persist('blogs', `${lang}_${blog.slug}`, { ...blog, lang });
  };

  const updateBlog = async (blog: BlogPost, lang: 'az' | 'ru') => {
      if (lang === 'az') setBlogsAZ(prev => { const n = prev.map(b => b.slug === blog.slug ? blog : b); saveToLocal('blogs_az', n); return n; });
      else setBlogsRU(prev => { const n = prev.map(b => b.slug === blog.slug ? blog : b); saveToLocal('blogs_ru', n); return n; });
      await persist('blogs', `${lang}_${blog.slug}`, blog);
  };

  const deleteBlog = async (slug: string, lang: 'az' | 'ru') => {
      if (lang === 'az') setBlogsAZ(prev => { const n = prev.filter(b => b.slug !== slug); saveToLocal('blogs_az', n); return n; });
      else setBlogsRU(prev => { const n = prev.filter(b => b.slug !== slug); saveToLocal('blogs_ru', n); return n; });
      await remove('blogs', `${lang}_${slug}`);
  };

  const addReview = async (reviewData: Omit<Review, 'id' | 'isApproved'>) => {
      const newReview = { ...reviewData, id: Math.random().toString(), isApproved: false };
      setReviews(prev => { const n = [...prev, newReview]; saveToLocal('reviews', n); return n; });
      try { await addDoc(collection(db, 'reviews'), { ...reviewData, isApproved: false }); } catch(e){}
  };

  const approveReview = async (id: string) => {
      setReviews(prev => { const n = prev.map(r => r.id === id ? { ...r, isApproved: true } : r); saveToLocal('reviews', n); return n; });
      await persist('reviews', id, { isApproved: true });
  };

  const deleteReview = async (id: string) => {
      setReviews(prev => { const n = prev.filter(r => r.id !== id); saveToLocal('reviews', n); return n; });
      await remove('reviews', id);
  };

  const addComment = async (commentData: Omit<Comment, 'id' | 'isApproved'>) => {
      const newComment = { ...commentData, id: Math.random().toString(), isApproved: false };
      setComments(prev => { const n = [...prev, newComment]; saveToLocal('comments', n); return n; });
      try { await addDoc(collection(db, 'comments'), { ...commentData, isApproved: false }); } catch(e){}
  };

  const approveComment = async (id: string) => {
      setComments(prev => { const n = prev.map(c => c.id === id ? { ...c, isApproved: true } : c); saveToLocal('comments', n); return n; });
      await persist('comments', id, { isApproved: true });
  };

  const deleteComment = async (id: string) => {
      setComments(prev => { const n = prev.filter(c => c.id !== id); saveToLocal('comments', n); return n; });
      await remove('comments', id);
  };

  const replyToComment = async (id: string, reply: string) => {
      setComments(prev => { const n = prev.map(c => c.id === id ? { ...c, adminReply: reply, isApproved: true } : c); saveToLocal('comments', n); return n; });
      await persist('comments', id, { adminReply: reply, isApproved: true });
  };

  const updateStaticPage = async (id: string, content: StaticPageContent) => {
      setStaticPages(prev => { const n = { ...prev, [id]: content }; saveToLocal('static_pages', n); return n; });
      await persist('static_pages', id, content);
  };

  const toggleAd = async (placement: keyof AdSettings) => {
      const newSettings = { ...adSettings, [placement]: !adSettings[placement] };
      setAdSettings(newSettings); saveToLocal('ad_settings', newSettings);
      await persist('settings', 'ads', newSettings);
  };

  const updateGlobalSettings = async (settings: GlobalSettings) => {
      setGlobalSettings(settings); saveToLocal('global_settings', settings);
      await persist('settings', 'global', settings);
  };
  
  return (
    <InternalDataProvider 
        drugsAZ={drugsAZ} drugsRU={drugsRU} 
        catsAZ={catsAZ} catsRU={catsRU}
        blogsAZ={blogsAZ} blogsRU={blogsRU}
        reviews={reviews} comments={comments}
        staticPages={staticPages} adSettings={adSettings} globalSettings={globalSettings}
        addDrug={addDrug} updateDrug={updateDrug} deleteDrug={deleteDrug}
        addCategory={addCategory} updateCategory={updateCategory} deleteCategory={deleteCategory}
        addBlog={addBlog} updateBlog={updateBlog} deleteBlog={deleteBlog}
        addReview={addReview} approveReview={approveReview} deleteReview={deleteReview}
        addComment={addComment} approveComment={approveComment} deleteComment={deleteComment} replyToComment={replyToComment}
        updateStaticPage={updateStaticPage} toggleAd={toggleAd} updateGlobalSettings={updateGlobalSettings}
        loading={loading} isReadOnly={isReadOnly} storageMode={storageMode}
    >
        {children}
    </InternalDataProvider>
  );
};

const InternalDataProvider: React.FC<any> = ({ children, ...props }) => <InternalContext.Provider value={props}>{children}</InternalContext.Provider>;

export const useData = (lang: 'az' | 'ru'): DataContextType => {
  const context = useContext(InternalContext);
  if (!context) throw new Error("useData error");

  const getAverageRating = (drugId: string) => {
      const valid = context.reviews.filter(r => r.drugId === drugId && r.isApproved);
      if (valid.length === 0) return 0;
      return parseFloat((valid.reduce((a, b) => a + b.rating, 0) / valid.length).toFixed(1));
  };

  return {
    drugs: lang === 'az' ? context.drugsAZ : context.drugsRU,
    categories: lang === 'az' ? context.catsAZ : context.catsRU,
    blogs: lang === 'az' ? context.blogsAZ : context.blogsRU,
    reviews: context.reviews,
    comments: context.comments,
    staticPages: context.staticPages,
    adSettings: context.adSettings,
    globalSettings: context.globalSettings,
    loading: context.loading,
    isReadOnly: context.isReadOnly,
    storageMode: context.storageMode,

    addDrug: (d: Drug) => context.addDrug(d, lang),
    updateDrug: (d: Drug) => context.updateDrug(d, lang),
    deleteDrug: (slug: string) => context.deleteDrug(slug, lang),
    addCategory: (c: Category) => context.addCategory(c, lang),
    updateCategory: (c: Category) => context.updateCategory(c, lang),
    deleteCategory: (slug: string) => context.deleteCategory(slug, lang),
    addBlog: (b: BlogPost) => context.addBlog(b, lang),
    updateBlog: (b: BlogPost) => context.updateBlog(b, lang),
    deleteBlog: (slug: string) => context.deleteBlog(slug, lang),
    
    addReview: context.addReview,
    approveReview: context.approveReview,
    deleteReview: context.deleteReview,
    addComment: context.addComment,
    approveComment: context.approveComment,
    deleteComment: context.deleteComment,
    replyToComment: context.replyToComment,
    updateStaticPage: context.updateStaticPage,
    toggleAd: context.toggleAd,
    updateGlobalSettings: context.updateGlobalSettings,

    getAverageRating
  };
};