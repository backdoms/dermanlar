import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';

const CodeInjectionManager: React.FC = () => {
    const [headScripts, setHeadScripts] = useState('');
    const [bodyScripts, setBodyScripts] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const docRef = doc(db, 'settings', 'global');
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    const data = docSnap.data();
                    setHeadScripts(data.headScripts || '');
                    setBodyScripts(data.bodyScripts || '');
                }
            } catch (error) {
                console.error("Error fetching settings:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSettings();
    }, []);

    const handleSave = async () => {
        setSaving(true);
        setMessage('');
        try {
            const docRef = doc(db, 'settings', 'global');
            await setDoc(docRef, {
                headScripts,
                bodyScripts
            }, { merge: true });
            setMessage('Settings saved successfully! Refresh the page to see changes.');
        } catch (error) {
            console.error("Error saving settings:", error);
            setMessage('Error saving settings.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div>Loading settings...</div>;

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h2 className="text-xl font-bold mb-4">Code Injection</h2>
            <p className="text-gray-600 mb-4 text-sm">
                Add custom HTML/JS code here.
                <strong>Head Code</strong> is injected at the end of &lt;head&gt;.
                <strong>Body Code</strong> is injected at the end of &lt;body&gt;.
                <br />
                <span className="text-red-500">Warning: Invalid code can break the site.</span>
            </p>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Head Code (Styles, Meta, Analytics)</label>
                <textarea
                    value={headScripts}
                    onChange={(e) => setHeadScripts(e.target.value)}
                    className="w-full h-32 p-2 border rounded font-mono text-xs"
                    placeholder="<script>...</script>"
                />
            </div>

            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Body Code (Pixels, Chat Widgets)</label>
                <textarea
                    value={bodyScripts}
                    onChange={(e) => setBodyScripts(e.target.value)}
                    className="w-full h-32 p-2 border rounded font-mono text-xs"
                    placeholder="<script>...</script>"
                />
            </div>

            <div className="flex items-center gap-4">
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
                {message && <span className={message.includes('Error') ? 'text-red-600' : 'text-green-600'}>{message}</span>}
            </div>
        </div>
    );
};

export default CodeInjectionManager;
