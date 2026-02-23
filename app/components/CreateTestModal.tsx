"use client";

import React, { useState } from 'react';
import { useJira, IssueType } from '../context/JiraContext';
import { X, HelpCircle, Microscope as FileText } from 'lucide-react';

interface CreateTestModalProps {
    onClose: () => void;
    parentIssueKey: string;
    initialLinkedSetKey?: string;
}

export default function CreateTestModal({ onClose, parentIssueKey, initialLinkedSetKey }: CreateTestModalProps) {
    const { addIssue, issues, users } = useJira();
    const [summary, setSummary] = useState('');
    const [description, setDescription] = useState('');
    const [linkedSetKey, setLinkedSetKey] = useState(initialLinkedSetKey || '');
    const [assignee, setAssignee] = useState(users[0] || 'Unassigned');
    const [sprint, setSprint] = useState('None');
    const [reporter, setReporter] = useState('Tester Principal');
    const [labels, setLabels] = useState<string[]>([]);
    const [createAnother, setCreateAnother] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!summary.trim()) return;

        addIssue({
            type: 'Test',
            title: summary,
            description: description,
            status: 'IN PROGRESS',
            priority: 'Medium',
            assignee: assignee,
            sprint: sprint,
            reporter: reporter,
            labels: labels,
            parentId: parentIssueKey,
            linkedSetKey: linkedSetKey || undefined
        });

        if (createAnother) {
            setSummary('');
            setDescription('');
            // Mantenemos assignee, sprint, reporter y labels por comodidad del usuario
        } else {
            onClose();
        }
    };

    const addLabel = () => {
        const label = prompt('Nueva etiqueta:');
        if (label && !labels.includes(label)) {
            setLabels([...labels, label]);
        }
    };

    const removeLabel = (labelToRemove: string) => {
        setLabels(labels.filter(l => l !== labelToRemove));
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 3000,
            backdropFilter: 'blur(2px)'
        }}>
            <div className="modal-content fade-in" style={{
                backgroundColor: 'white', width: '800px', maxWidth: '95vw',
                borderRadius: '8px', boxShadow: '0 20px 66px -20px rgba(9, 30, 66, 0.8)',
                display: 'flex', flexDirection: 'column', maxHeight: '90vh'
            }}>
                <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '500', color: '#172b4d' }}>Create issue</h2>
                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                        <span style={{ fontSize: '14px', color: '#6b778c', cursor: 'pointer' }}>Import issues</span>
                        <span style={{ fontSize: '14px', color: '#6b778c', cursor: 'pointer' }}>Configure fields <HelpCircle size={14} style={{ display: 'inline', marginBottom: '-2px' }} /></span>
                        <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-subtle)' }}>
                            <X size={24} />
                        </button>
                    </div>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '0 24px 24px', overflowY: 'auto' }}>
                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>
                            Issue Type<span style={{ color: '#de350b' }}>*</span>
                        </label>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', border: '1px solid #dfe1e6', borderRadius: '4px', backgroundColor: 'white', width: '250px' }}>
                            <div style={{ backgroundColor: '#4bbf73', padding: '2px', borderRadius: '2px' }}>
                                <FileText size={14} color="white" />
                            </div>
                            <span style={{ fontSize: '14px' }}>Test</span>
                            <HelpCircle size={14} color="#6b778c" style={{ marginLeft: 'auto' }} />
                        </div>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>
                            Summary<span style={{ color: '#de350b' }}>*</span>
                        </label>
                        <input
                            type="text"
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            style={{ width: '100%', padding: '8px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px' }}
                            required
                        />
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Description</label>
                        <div style={{ border: '1px solid #dfe1e6', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{ padding: '8px', borderBottom: '1px solid #dfe1e6', display: 'flex', gap: '16px', backgroundColor: '#f4f5f7' }}>
                                <span style={{ fontSize: '12px', fontWeight: 'bold' }}>Style</span>
                                <span style={{ fontWeight: 'bold' }}>B</span>
                                <span style={{ fontStyle: 'italic' }}>I</span>
                                <span style={{ textDecoration: 'underline' }}>U</span>
                            </div>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                rows={6}
                                style={{ width: '100%', padding: '12px', border: 'none', fontSize: '14px', outline: 'none', resize: 'vertical' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Labels</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', padding: '8px', border: '1px solid #dfe1e6', borderRadius: '4px', minHeight: '40px', alignItems: 'center' }}>
                                {labels.map(l => (
                                    <span key={l} style={{ backgroundColor: '#deebff', color: '#0747a6', padding: '2px 8px', borderRadius: '3px', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        {l}
                                        <span onClick={() => removeLabel(l)} style={{ cursor: 'pointer' }}>×</span>
                                    </span>
                                ))}
                                <button type="button" onClick={addLabel} style={{ border: 'none', background: 'none', color: '#0052cc', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>+ Add Label</button>
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Sprint</label>
                            <input
                                type="text"
                                value={sprint}
                                onChange={(e) => setSprint(e.target.value)}
                                placeholder="Jira Software sprint field"
                                style={{ width: '100%', padding: '10px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px' }}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Assignee</label>
                            <div style={{ position: 'relative' }}>
                                <select
                                    value={assignee}
                                    onChange={(e) => setAssignee(e.target.value)}
                                    style={{ width: '100%', padding: '10px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                                >
                                    {users.map(u => <option key={u} value={u}>{u}</option>)}
                                </select>
                                <button
                                    type="button"
                                    onClick={() => setAssignee('Tester Principal')}
                                    style={{ border: 'none', background: 'none', color: '#0052cc', fontSize: '12px', cursor: 'pointer', padding: '4px 0', display: 'block', marginTop: '4px' }}
                                >
                                    Assign to me
                                </button>
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>
                                Reporter<span style={{ color: '#de350b' }}>*</span>
                            </label>
                            <input
                                type="text"
                                value={reporter}
                                onChange={(e) => setReporter(e.target.value)}
                                style={{ width: '100%', padding: '10px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px' }}
                                required
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '24px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6b778c', marginBottom: '8px' }}>Link to Test Set</label>
                        <select
                            value={linkedSetKey}
                            onChange={(e) => setLinkedSetKey(e.target.value)}
                            style={{ width: '100%', padding: '10px', border: '1px solid #dfe1e6', borderRadius: '4px', fontSize: '14px', backgroundColor: 'white' }}
                        >
                            <option value="">None</option>
                            {issues.filter(i => i.type === 'Test Set').map(issue => (
                                <option key={issue.id} value={issue.key}>{issue.key}: {issue.title}</option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '16px', marginTop: '40px', borderTop: '1px solid #dfe1e6', paddingTop: '24px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: '#42526e', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={createAnother}
                                onChange={(e) => setCreateAnother(e.target.checked)}
                            />
                            Create another
                        </label>
                        <button type="submit" style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', fontWeight: '600', cursor: 'pointer' }}>Create</button>
                        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', color: '#42526e', cursor: 'pointer', fontWeight: '500' }}>Cancel</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
