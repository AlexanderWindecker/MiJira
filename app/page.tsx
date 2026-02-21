"use client";

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Sidebar from './components/Sidebar';
import KanbanBoard from './components/KanbanBoard';
import TestLab from './components/TestLab';

function HomeContent() {
    const [activeTab, setActiveTab] = useState<'board' | 'test-lab' | 'backlog'>('board');
    const searchParams = useSearchParams();
    const tabFromUrl = searchParams.get('tab');

    useEffect(() => {
        if (tabFromUrl === 'board' || tabFromUrl === 'test-lab' || tabFromUrl === 'backlog') {
            setActiveTab(tabFromUrl as any);
        }
    }, [tabFromUrl]);

    return (
        <>
            <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
            <main style={{ flex: 1, backgroundColor: 'var(--bg-main)', overflowY: 'auto' }}>
                {activeTab === 'board' && <KanbanBoard />}
                {activeTab === 'test-lab' && <TestLab />}
                {activeTab === 'backlog' && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-subtle)' }}>
                        <h2>Backlog</h2>
                        <p>Vista en desarrollo. Usa el Tablero Kanban para gestionar incidencias.</p>
                    </div>
                )}
            </main>
        </>
    );
}

export default function Home() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <HomeContent />
        </Suspense>
    );
}
