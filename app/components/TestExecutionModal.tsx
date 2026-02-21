"use client";

import React, { useState } from 'react';
import { useJira, TestCase } from '../context/JiraContext';
import { X, CheckSquare, AlertTriangle, Clock, User } from 'lucide-react';

interface TestExecutionModalProps {
    testCase: TestCase;
    onClose: () => void;
}

export default function TestExecutionModal({ testCase, onClose }: TestExecutionModalProps) {
    const { recordExecution } = useJira();
    const [status, setStatus] = useState<'Pass' | 'Fail' | 'Blocked' | 'N/A'>('Pass');
    const [notes, setNotes] = useState('');
    const [executor, setExecutor] = useState('Tester Principal');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        recordExecution({
            testCaseId: testCase.id,
            status,
            notes,
            executor,
        });
        onClose();
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(9, 30, 66, 0.7)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="modal-content fade-in" style={{
                backgroundColor: 'white', width: '700px', maxWidth: '90vw',
                borderRadius: '8px', boxShadow: '0 20px 66px -20px rgba(9, 30, 66, 0.9)',
                display: 'flex', flexDirection: 'column', maxHeight: '95vh'
            }}>
                <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', backgroundColor: '#fcfcfc' }}>
                    <div>
                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-subtle)' }}>EJECUTANDO: {testCase.key}</span>
                        <h2 style={{ fontSize: '18px', fontWeight: '600' }}>{testCase.title}</h2>
                    </div>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-subtle)' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto' }}>
                    <div style={{ backgroundColor: '#f4f5f7', padding: '16px', borderRadius: '6px', marginBottom: '24px' }}>
                        <h4 style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-subtle)', marginBottom: '12px', letterSpacing: '0.5px' }}>PASOS A SEGUIR</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            {testCase.steps.map((step, i) => (
                                <div key={i} style={{ display: 'flex', gap: '12px', backgroundColor: 'white', padding: '8px', borderRadius: '4px', fontSize: '13px' }}>
                                    <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{i + 1}.</span>
                                    <div style={{ flex: 1 }}>
                                        <p><strong>Acción:</strong> {step.action}</p>
                                        <p style={{ color: 'var(--text-subtle)', marginTop: '4px' }}><strong>Esperado:</strong> {step.expected}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESULTADO DE LA EJECUCIÓN</label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {(['Pass', 'Fail', 'Blocked'] as const).map(s => (
                                    <button
                                        key={s}
                                        type="button"
                                        onClick={() => setStatus(s)}
                                        style={{
                                            flex: 1,
                                            padding: '10px',
                                            borderRadius: '4px',
                                            border: '2px solid',
                                            borderColor: status === s ? (s === 'Pass' ? 'var(--success)' : s === 'Fail' ? 'var(--danger)' : 'var(--warning)') : 'var(--border)',
                                            backgroundColor: status === s ? (s === 'Pass' ? '#e3fcef' : s === 'Fail' ? '#ffebe6' : '#fff0b3') : 'white',
                                            cursor: 'pointer',
                                            fontWeight: 'bold',
                                            fontSize: '12px',
                                            color: status === s ? (s === 'Pass' ? '#006644' : s === 'Fail' ? '#bf2600' : '#827000') : 'var(--text-subtle)',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        {s === 'Pass' && <CheckSquare size={14} style={{ marginRight: '4px' }} />}
                                        {s === 'Fail' && <AlertTriangle size={14} style={{ marginRight: '4px' }} />}
                                        {s === 'Blocked' && <Clock size={14} style={{ marginRight: '4px' }} />}
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>EJECUTOR</label>
                            <div style={{ position: 'relative' }}>
                                <User size={14} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-subtle)' }} />
                                <input
                                    type="text" value={executor} onChange={(e) => setExecutor(e.target.value)}
                                    style={{ width: '100%', padding: '8px 8px 8px 32px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                />
                            </div>
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>NOTAS / EVIDENCIA</label>
                        <textarea
                            value={notes} onChange={(e) => setNotes(e.target.value)}
                            placeholder="Añade comentarios o detalles del resultado..."
                            rows={3} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
                        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', padding: '8px 16px', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
                        <button type="submit" style={{ backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '10px 24px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>Finalizar Ejecución</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
