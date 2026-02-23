"use client";

import React, { useState } from 'react';
import { useJira, IssueType, IssueStatus } from '../context/JiraContext';
import { X, FlaskConical, Zap } from 'lucide-react';

interface IssueModalProps {
    onClose: () => void;
    initialType?: IssueType;
    initialTitle?: string;
    initialDescription?: string;
    initialLinkedIssueKey?: string;
    initialLinkedIssueKeys?: string[];
    initialLinkType?: string;
    initialExpected?: string;
    initialActual?: string;
    initialPostCondition?: string;
    onCreated?: (issue: any) => void;
}

export default function IssueModal({
    onClose,
    initialType = 'Story',
    initialTitle = '',
    initialDescription = '',
    initialLinkedIssueKey,
    initialLinkedIssueKeys = [],
    initialLinkType = 'relates to',
    initialExpected = 'None',
    initialActual = 'None',
    initialPostCondition = 'None',
    onCreated
}: IssueModalProps) {
    const { addIssue, users, issues, linkIssue } = useJira();
    const [type, setType] = useState<IssueType>(initialType);
    const [title, setTitle] = useState(initialTitle);
    const [description, setDescription] = useState(initialDescription);
    const [priority, setPriority] = useState<any>('Medium');
    const [assignee, setAssignee] = useState(users[0]);
    const [comment, setComment] = useState('');
    const [storyPoints, setStoryPoints] = useState<number | undefined>(undefined);
    const [linkType, setLinkType] = useState(initialLinkType);
    const [linkedIssueKeys, setLinkedIssueKeys] = useState<string[]>(() => {
        const keys = [...initialLinkedIssueKeys];
        if (initialLinkedIssueKey) keys.push(initialLinkedIssueKey);
        return Array.from(new Set(keys));
    });
    const [sprint, setSprint] = useState('None');
    const [labels, setLabels] = useState<string[]>([]);
    const [createAnother, setCreateAnother] = useState(false);

    const [reporter, setReporter] = useState(users[0]);

    // Bug specific fields
    const [bugType, setBugType] = useState('None');
    const [frequency, setFrequency] = useState('None');
    const [severity, setSeverity] = useState('None');
    const [expectedResultObserved, setExpectedResultObserved] = useState(initialExpected);
    const [actualResultObserved, setActualResultObserved] = useState(initialActual);
    const [postConditionsObserved, setPostConditionsObserved] = useState(initialPostCondition);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        const newIssue = addIssue({
            title,
            type,
            status: type === 'Bug' ? 'NEW' : (type === 'Test' ? 'IN PROGRESS' : 'To Do'),
            priority,
            description,
            assignee,
            reporter: 'Tester Principal',
            storyPoints: type === 'Story' ? storyPoints : undefined,
            sprint,
            labels,
            expectedResultObserved: type === 'Bug' ? expectedResultObserved : undefined,
            actualResultObserved: type === 'Bug' ? actualResultObserved : undefined,
            postConditionsObserved: type === 'Bug' ? postConditionsObserved : undefined,
            severity: type === 'Bug' ? severity : undefined,
            frequency: type === 'Bug' ? frequency : undefined,
            bugType: type === 'Bug' ? bugType : undefined,
        });

        // Corregir dirección de vínculos: Si es 'blocks', el Bug bloquea al target.
        linkedIssueKeys.forEach(key => {
            if (linkType === 'blocks') {
                // Bug (source) blocks Target (key)
                linkIssue(newIssue.id, key, 'blocks');

                // Buscar el target para añadir el vínculo inverso 'is blocked by'
                const target = issues.find(i => i.key === key);
                if (target) {
                    linkIssue(target.id, newIssue.key, 'is blocked by');
                }
            } else {
                linkIssue(newIssue.id, key, linkType);
            }
        });

        if (onCreated) onCreated(newIssue);

        if (createAnother) {
            setTitle('');
            setDescription('');
            setComment('');
            setStoryPoints(undefined);
            setLinkedIssueKeys([]);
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
            zIndex: 3000,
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
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>INFORMADOR (REPORTER)</label>
                            <select
                                value={reporter}
                                onChange={(e) => setReporter(e.target.value)}
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                            >
                                {users.map(user => (
                                    <option key={user} value={user}>{user}</option>
                                ))}
                            </select>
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
                            rows={6}
                            style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical', fontFamily: 'monospace' }}
                        />
                    </div>

                    {type === 'Bug' && (
                        <div style={{ marginBottom: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESULTADO ESPERADO</label>
                                <textarea
                                    value={expectedResultObserved}
                                    onChange={(e) => setExpectedResultObserved(e.target.value)}
                                    rows={3}
                                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                                />
                                <p style={{ fontSize: '11px', color: '#6b778c', marginTop: '4px' }}>Describir lo que DEBERÍA haber pasado al reproducir los pasos.</p>
                            </div>

                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESULTADO OBTENIDO (BUG)</label>
                                <textarea
                                    value={actualResultObserved}
                                    onChange={(e) => setActualResultObserved(e.target.value)}
                                    rows={3}
                                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                                />
                            </div>

                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>POST CONDICIÓN</label>
                                <textarea
                                    value={postConditionsObserved}
                                    onChange={(e) => setPostConditionsObserved(e.target.value)}
                                    rows={3}
                                    style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                                />
                            </div>

                            {/* Campos movidos debajo de Post Condición */}
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>SEVERIDAD</label>
                                <select value={severity} onChange={(e) => setSeverity(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                                    <option value="None">None</option>
                                    <option value="Crítica">Crítica</option>
                                    <option value="Alta">Alta</option>
                                    <option value="Medio">Medio</option>
                                    <option value="Bajo">Bajo</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>PRIORIDAD (BUG)</label>
                                <select value={priority} onChange={(e) => setPriority(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                                    <option value="1">1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>FRECUENCIA</label>
                                <select value={frequency} onChange={(e) => setFrequency(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                                    <option value="None">None</option>
                                    <option value="Siempre">Siempre</option>
                                    <option value="Ocasionalmente">Ocasionalmente</option>
                                    <option value="Raramente">Raramente</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>TIPO DE BUG</label>
                                <select value={bugType} onChange={(e) => setBugType(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                                    <option value="None">None</option>
                                    <option value="Visual">Visual</option>
                                    <option value="Funcional">Funcional</option>
                                    <option value="Performance">Performance</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {type !== 'Bug' && (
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
                    )}

                    {type === 'Bug' && (
                        <div style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESPONSABLE (ASSIGNEE)</label>
                            <select
                                value={assignee}
                                onChange={(e) => setAssignee(e.target.value)}
                                style={{ width: '50%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                            >
                                {users.map(user => (
                                    <option key={user} value={user}>{user}</option>
                                ))}
                            </select>
                        </div>
                    )}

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

                    {type !== 'Bug' && (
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
                    )}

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
                                    <option value="blocks">blocks</option>
                                    <option value="is blocked by">is blocked by</option>
                                    <option value="related">related</option>
                                    <option value="child">child</option>
                                    <option value="parent">parent</option>
                                    <option value="tests">tests</option>
                                    <option value="is tested by">is tested by</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', fontSize: '11px', color: 'var(--text-subtle)', marginBottom: '4px' }}>Issues</label>
                                <div style={{
                                    border: '1px solid var(--border)',
                                    borderRadius: '4px',
                                    maxHeight: '150px',
                                    overflowY: 'auto',
                                    padding: '8px',
                                    backgroundColor: '#fafbfc'
                                }}>
                                    {issues.length === 0 ? (
                                        <div style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>No issues found.</div>
                                    ) : (
                                        issues.map(i => (
                                            <label key={i.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 0', cursor: 'pointer', fontSize: '13px' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={linkedIssueKeys.includes(i.key)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setLinkedIssueKeys([...linkedIssueKeys, i.key]);
                                                        } else {
                                                            setLinkedIssueKeys(linkedIssueKeys.filter(k => k !== i.key));
                                                        }
                                                    }}
                                                />
                                                <span style={{ fontWeight: '500' }}>{i.key}</span>: {i.title}
                                            </label>
                                        ))
                                    )}
                                </div>
                                <div style={{ fontSize: '11px', color: '#6b778c', marginTop: '4px' }}>
                                    {linkedIssueKeys.length} seleccionadas
                                </div>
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
            </div >
        </div >
    );
}
