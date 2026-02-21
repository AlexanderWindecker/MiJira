"use client";

import React, { useState } from 'react';
import { useJira, Issue } from '../context/JiraContext';
import { X, User, Zap, ChevronDown } from 'lucide-react';

interface CreateExecutionModalProps {
    onClose: () => void;
    parentIssue: Issue;
    isSubExecution?: boolean;
}

export default function CreateExecutionModal({ onClose, parentIssue, isSubExecution = false }: CreateExecutionModalProps) {
    const { addIssue, users, linkIssue, issues } = useJira();

    // Extract number from parent key (e.g., HU-29 -> 29)
    const parentNumber = parseInt(parentIssue.key.split('-')[1]);

    const [summary, setSummary] = useState(`(${parentIssue.key}) TX - ${parentIssue.title}`);
    const [assignee, setAssignee] = useState(users[0] || 'Unassigned');
    const [environment, setEnvironment] = useState('QA-uTest');
    const [goToExecution, setGoToExecution] = useState(true);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!summary.trim()) return;

        // Create the Test Execution with the SAME number as the HU
        const newTX = addIssue({
            type: 'Test Execution',
            title: summary,
            description: `Ejecución de pruebas para la historia ${parentIssue.key}`,
            status: 'To Do',
            priority: 'Medium',
            assignee: assignee,
            labels: [environment],
            parentId: parentIssue.key
        }, parentNumber);

        // 1. TX relates to HU
        linkIssue(newTX.id, parentIssue.key, 'relates to');

        // 2. TX relates to TS (if TS exists for this HU)
        const relevantTS = issues.find(i =>
            i.type === 'Test Set' &&
            (i.key === `TS-${parentNumber}` || i.links?.some(l => l.targetKey === parentIssue.key))
        );
        if (relevantTS) {
            linkIssue(newTX.id, relevantTS.key, 'relates to');
        }

        if (goToExecution) {
            // Navigate to the new issue
            window.location.href = `/issue/${newTX.key}`;
        } else {
            onClose();
        }
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1100,
            backdropFilter: 'blur(2px)'
        }}>
            <div className="modal-content fade-in" style={{
                backgroundColor: 'white', width: '600px', maxWidth: '95vw',
                borderRadius: '8px', boxShadow: '0 20px 66px -20px rgba(9, 30, 66, 0.8)',
                display: 'flex', flexDirection: 'column', padding: '32px'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#172b4d' }}>
                        Create Test Execution
                        {isSubExecution && <span style={{ fontSize: '14px', color: '#6b778c', marginLeft: '12px', fontWeight: '400' }}>(Sub-Task)</span>}
                    </h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#42526e' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>
                            Summary<span style={{ color: '#de350b' }}>*</span>
                        </label>
                        <input
                            type="text"
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            style={{ width: '100%', padding: '10px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px', color: '#172b4d' }}
                            required
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Assignee</label>
                        <div style={{ position: 'relative' }}>
                            <select
                                value={assignee}
                                onChange={(e) => setAssignee(e.target.value)}
                                style={{ width: '100%', padding: '10px 12px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white', appearance: 'none', color: '#172b4d' }}
                            >
                                {users.map(u => <option key={u} value={u}>{u}</option>)}
                            </select>
                            <ChevronDown size={16} color="#6b778c" style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                        </div>
                        <p style={{ fontSize: '11px', color: '#6b778c', marginTop: '4px' }}>Choose a user to assign the Test Execution</p>
                    </div>

                    <div>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Test Environment</label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 12px', border: '1px solid #dfe1e6', borderRadius: '4px', width: 'fit-content', backgroundColor: '#f4f5f7' }}>
                            <span style={{ fontSize: '13px', color: '#172b4d' }}>{environment}</span>
                            <button type="button" style={{ border: 'none', background: 'none', cursor: 'pointer', display: 'flex' }} onClick={() => setEnvironment('')}>
                                <X size={14} color="#6b778c" />
                            </button>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                        <div
                            onClick={() => setGoToExecution(!goToExecution)}
                            style={{
                                width: '40px',
                                height: '20px',
                                backgroundColor: goToExecution ? '#36b37e' : '#dfe1e6',
                                borderRadius: '10px',
                                position: 'relative',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s'
                            }}
                        >
                            <div style={{
                                width: '16px',
                                height: '16px',
                                backgroundColor: 'white',
                                borderRadius: '50%',
                                position: 'absolute',
                                top: '2px',
                                left: goToExecution ? '22px' : '2px',
                                transition: 'left 0.2s'
                            }} />
                        </div>
                        <span style={{ fontSize: '14px', color: '#42526e' }}>Go to Test Execution</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '40px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            style={{ border: 'none', background: 'none', color: '#0052cc', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '4px', fontWeight: '600', cursor: 'pointer', fontSize: '14px' }}
                        >
                            Create
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
