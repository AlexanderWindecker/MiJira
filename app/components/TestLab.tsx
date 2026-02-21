"use client";

import React, { useState } from 'react';
import { useJira, TestCase, TestExecution } from '../context/JiraContext';
import { Plus, Play, CheckCircle2, XCircle, AlertCircle, History } from 'lucide-react';
import TestCaseModal from './TestCaseModal';
import TestExecutionModal from './TestExecutionModal';

export default function TestLab() {
    const { testCases, executions } = useJira();
    const [isTCModalOpen, setIsTCModalOpen] = useState(false);
    const [executingTC, setExecutingTC] = useState<TestCase | null>(null);

    const getLatestResult = (tcId: string) => {
        const tcExecs = executions.filter(e => e.testCaseId === tcId);
        if (tcExecs.length === 0) return null;
        return tcExecs[tcExecs.length - 1].status;
    };

    const getStatusIcon = (status: string | null) => {
        switch (status) {
            case 'Pass': return <CheckCircle2 size={18} color="var(--success)" />;
            case 'Fail': return <XCircle size={18} color="var(--danger)" />;
            case 'Blocked': return <AlertCircle size={18} color="var(--warning)" />;
            default: return <AlertCircle size={18} color="#c1c7d0" />;
        }
    };

    return (
        <div style={{ padding: '24px' }}>
            <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '4px' }}>Laboratorio de Pruebas</h1>
                    <p style={{ color: 'var(--text-subtle)', fontSize: '14px' }}>Gestiona tus casos de prueba y ejecuciones.</p>
                </div>
                <button
                    onClick={() => setIsTCModalOpen(true)}
                    style={{
                        backgroundColor: 'var(--primary)',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontWeight: '600'
                    }}
                >
                    <Plus size={18} /> Nuevo Caso de Prueba
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                {testCases.map(tc => (
                    <div key={tc.id} style={{
                        backgroundColor: 'white',
                        borderRadius: '8px',
                        border: '1px solid var(--border)',
                        padding: '20px',
                        boxShadow: 'var(--shadow)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div>
                                <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--text-subtle)', display: 'block', marginBottom: '4px' }}>{tc.key}</span>
                                <h3 style={{ fontSize: '16px', fontWeight: '600' }}>{tc.title}</h3>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{
                                    fontSize: '10px',
                                    padding: '2px 6px',
                                    borderRadius: '10px',
                                    backgroundColor: '#ebf2ff',
                                    color: 'var(--primary)',
                                    fontWeight: 'bold'
                                }}>{tc.status}</span>
                                {getStatusIcon(getLatestResult(tc.id))}
                            </div>
                        </div>

                        <p style={{ fontSize: '13px', color: 'var(--text-subtle)', lineClamp: 2, overflow: 'hidden', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2 }}>
                            <strong>Precondiciones:</strong> {tc.preconditions || 'N/A'}
                        </p>

                        <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid #f4f5f7', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', gap: '12px', color: 'var(--text-subtle)', fontSize: '12px' }}>
                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <History size={14} /> {executions.filter(e => e.testCaseId === tc.id).length} Ejecuciones
                                </span>
                            </div>
                            <button
                                onClick={() => setExecutingTC(tc)}
                                style={{
                                    backgroundColor: '#ebf2ff',
                                    color: 'var(--primary)',
                                    border: 'none',
                                    padding: '6px 12px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    fontSize: '13px',
                                    fontWeight: '600'
                                }}
                            >
                                <Play size={14} /> Ejecutar
                            </button>
                        </div>
                    </div>
                ))}

                {testCases.length === 0 && (
                    <div style={{ gridColumn: '1 / -1', padding: '60px', textAlign: 'center', border: '2px dashed var(--border)', borderRadius: '8px' }}>
                        <AlertCircle size={40} color="var(--text-subtle)" style={{ marginBottom: '16px' }} />
                        <h3 style={{ color: 'var(--text-main)' }}>No hay casos de prueba</h3>
                        <p style={{ color: 'var(--text-subtle)', fontSize: '14px' }}>Comienza creando tu primer caso de prueba para poner a prueba el sistema.</p>
                    </div>
                )}
            </div>

            {isTCModalOpen && <TestCaseModal onClose={() => setIsTCModalOpen(false)} />}
            {executingTC && <TestExecutionModal testCase={executingTC} onClose={() => setExecutingTC(null)} />}
        </div>
    );
}
