import React, { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';

const ScriptInjector: React.FC = () => {
    const [injected, setInjected] = useState(false);

    useEffect(() => {
        const fetchScripts = async () => {
            if (injected) return;
            try {
                const docRef = doc(db, 'settings', 'global');
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    const headScripts = data.headScripts || '';
                    const bodyScripts = data.bodyScripts || '';

                    if (headScripts) {
                        const range = document.createRange();
                        range.selectNode(document.head);
                        const fragment = range.createContextualFragment(headScripts);
                        document.head.appendChild(fragment);
                    }

                    if (bodyScripts) {
                        const range = document.createRange();
                        range.selectNode(document.body);
                        const fragment = range.createContextualFragment(bodyScripts);
                        document.body.appendChild(fragment);
                    }

                    setInjected(true);
                }
            } catch (error) {
                console.error("Error injecting scripts:", error);
            }
        };

        fetchScripts();
    }, [injected]);

    return null;
};

export default ScriptInjector;
