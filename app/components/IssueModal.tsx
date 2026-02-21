"use client";

import React, { useState } from 'react';
import { useJira, IssueType, IssueStatus } from '../context/JiraContext';
import { X, FlaskConical, Zap } from 'lucide-react';

interface IssueModalProps {
    onClose: () => void;
    initialType?: IssueType;
    initialLinkedIssueKey?: string;
    onIssueCreated?: (issue: any) => void;
}

export default function IssueModal({ onClose, initialType = 'Story', initialLinkedIssueKey, onIssueCreated }: IssueModalProps) {
    const { addIssue, users, issues, linkIssue } = useJira();
    const [type, setType] = useState<IssueType>(initialType);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<any>('Medium');
    const [assignee, setAssignee] = useState(users[0]);
    const [comment, setComment] = useState('');
    const [storyPoints, setStoryPoints] = useState<number | undefined>(undefined);
    const [linkType, setLinkType] = useState('relates to');
    const [linkedIssueKey, setLinkedIssueKey] = useState(initialLinkedIssueKey || '');
    const [sprint, setSprint] = useState('None');
    const [createAnother, setCreateAnother] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        const newIssue = addIssue({
            type,
            title,
            description,
            status: type === 'Precondition' ? 'Ready' : 'To Do',
            priority,
            assignee,
            comment,
            storyPoints,
            sprint,
        });

        if (linkedIssueKey) {
            linkIssue(newIssue.id, linkedIssueKey, linkType);
        }

        if (onIssueCreated) onIssueCreated(newIssue);

        if (createAnother) {
            setTitle('');
            setDescription('');
            setComment('');
            setStoryPoints(undefined);
            setLinkedIssueKey('');
            // Mantenemos type, priority, assignee y sprint
        } else {
            onClose();
        }
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(9, 30, 66, 0.54)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(2px)'
        }}>
            <div className="modal-content fade-in" style={{
                backgroundColor: 'white',
                width: '600px',
                maxWidth: '90vw',
                borderRadius: '8px',
                boxShadow: '0 20px 66px -20px rgba(9, 30, 66, 0.8)',
                display: 'flex',
                flexDirection: 'column',
                maxHeight: '90vh'
            }}>
                <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '500' }}>Crear Incidencia</h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-subtle)' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '24px', overflowY: 'auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>TIPO DE INCIDENCIA</label>
                            <select
                                value={type}
                                onChange={(e) => setType(e.target.value as IssueType)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                            >
                                <option value="Epic">👑 Epic</option>
                                <option value="Feature">⭐ Feature</option>
                                <option value="Story">📖 Story (HU)</option>
                                <option value="Bug">🐞 Bug</option>
                                <option value="Precondition">🛡️ Precondition</option>
                                <option value="Test">🔬 Test Case</option>
                                <option value="Test Set">🧪 Test Set</option>
                                <option value="Test Execution">⚡ Test Execution</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>INFORMADOR</label>
                            <input type="text" value="Tú" disabled style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', backgroundColor: '#f4f5f7' }} />
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESUMEN</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="¿Qué necesita hacerse?"
                            required
                            style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>DESCRIPCIÓN</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>PRIORIDAD</label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                            >
                                <option value="Highest">Highest</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                                <option value="Lowest">Lowest</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESPONSABLE (ASSIGNEE)</label>
                            <select
                                value={assignee}
                                onChange={(e) => setAssignee(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                            >
                                {users.map(user => (
                                    <option key={user} value={user}>{user}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>SPRINT</label>
                        <input
                            type="text"
                            value={sprint}
                            onChange={(e) => setSprint(e.target.value)}
                            placeholder="Jira Software sprint field"
                            style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px', width: '50%' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>STORY POINTS</label>
                        <input
                            type="number"
                            min="0"
                            value={storyPoints === undefined ? '' : storyPoints}
                            onChange={(e) => {
                                const val = e.target.value;
                                setStoryPoints(val === '' ? undefined : parseInt(val));
                            }}
                            placeholder="0"
                            style={{
                                width: '100px',
                                padding: '8px',
                                border: '1px solid var(--border)',
                                borderRadius: '4px',
                                fontSize: '14px',
                                backgroundColor: 'white'
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px', borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '16px' }}>LINKED ISSUES</label>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-subtle)', marginBottom: '4px' }}>Link type</label>
                                <select
                                    value={linkType}
                                    onChange={(e) => setLinkType(e.target.value)}
                                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                >
                                    <option value="relates to">relates to</option>
                                    <option value="related">related</option>
                                    <option value="child">child</option>
                                    <option value="parent">parent</option>
                                    <option value="tests">tests</option>
                                    <option value="is tested by">is tested by</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-subtle)', marginBottom: '4px' }}>Issue</label>
                                <select
                                    value={linkedIssueKey}
                                    onChange={(e) => setLinkedIssueKey(e.target.value)}
                                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                >
                                    <option value="">None</option>
                                    {issues.map(i => (
                                        <option key={i.id} value={i.key}>{i.key}: {i.title}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: '12px', marginTop: '32px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', color: 'var(--text-subtle)', cursor: 'pointer', marginRight: 'auto' }}>
                            <input
                                type="checkbox"
                                checked={createAnother}
                                onChange={(e) => setCreateAnother(e.target.checked)}
                            />
                            Crear otra
                        </label>
                        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', padding: '8px 16px', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
                        <button type="submit" style={{ backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Crear</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
