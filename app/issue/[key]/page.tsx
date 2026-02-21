"use client";

import React, { useState } from 'react';
import { useJira } from '../../context/JiraContext';
import IssueDetailModal from '../../components/IssueDetailModal';
import Sidebar from '../../components/Sidebar';
import { useRouter } from 'next/navigation';

export default function IssuePage({ params }: { params: Promise<{ key: string }> }) {
    const { issues } = useJira();
    const router = useRouter();
    const resolvedParams = React.use(params);
    const [activeTab, setActiveTab] = useState<'board' | 'test-lab' | 'backlog'>('test-lab');
    const issue = issues.find(i => i.key === resolvedParams.key);

    if (!issue) {
        return (
            <div style={{ padding: '40px', textAlign: 'center' }}>
                <h2>Issue not found</h2>
                <button onClick={() => router.push('/')} style={{ marginTop: '16px', color: 'var(--primary)', cursor: 'pointer' }}>
                    Go back to Board
                </button>
            </div>
        );
    }

    const handleNavigation = (tab: 'board' | 'test-lab' | 'backlog') => {
        router.push(`/?tab=${tab}`);
    };

    return (
        <>
            <Sidebar activeTab={activeTab} setActiveTab={handleNavigation} />
            <main style={{ flex: 1, backgroundColor: 'var(--bg-main)', overflowY: 'hidden' }}>
                <IssueDetailModal issue={issue} onClose={() => router.push('/')} isFullPage={true} />
            </main>
        </>
    );
}
