"use client";

import React, { useState } from 'react';
import { useJira } from '../context/JiraContext';
import { X, Plus, Trash2 } from 'lucide-react';

interface TestCaseModalProps {
    onClose: () => void;
}

export default function TestCaseModal({ onClose }: TestCaseModalProps) {
    const { addTestCase } = useJira();
    const [title, setTitle] = useState('');
    const [preconditions, setPreconditions] = useState('');
    const [steps, setSteps] = useState([{ action: '', expected: '' }]);
    const [status, setStatus] = useState<any>('Ready');

    const addStep = () => setSteps([...steps, { action: '', expected: '' }]);
    const removeStep = (index: number) => setSteps(steps.filter((_, i) => i !== index));
    const updateStep = (index: number, field: 'action' | 'expected', value: string) => {
        const newSteps = [...steps];
        newSteps[index][field] = value;
        setSteps(newSteps);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) return;

        addTestCase({
            title,
            preconditions,
            steps: steps.filter(s => s.action.trim()),
            status,
        });
        onClose();
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(2px)'
        }}>
            <div className="modal-content fade-in" style={{
                backgroundColor: 'white', width: '800px', maxWidth: '95vw',
                borderRadius: '8px', boxShadow: '0 20px 66px -20px rgba(9, 30, 66, 0.8)',
                display: 'flex', flexDirection: 'column', maxHeight: '90vh'
            }}>
                <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: '500' }}>Nuevo Caso de Prueba</h2>
                    <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-subtle)' }}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '24px', overflowY: 'auto' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>TÍTULO</label>
                            <input
                                type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                                placeholder="Ej: Verificar login con credenciales válidas" required
                                style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>ESTADO</label>
                            <select value={status} onChange={(e) => setStatus(e.target.value)} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}>
                                <option value="Draft">Borrador (Draft)</option>
                                <option value="Ready">Listo (Ready)</option>
                                <option value="Active">Activo (Active)</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)', marginBottom: '8px' }}>PRECONDICIONES</label>
                        <textarea
                            value={preconditions} onChange={(e) => setPreconditions(e.target.value)}
                            rows={2} style={{ width: '100%', padding: '8px', border: '1px solid var(--border)', borderRadius: '4px', resize: 'vertical' }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <label style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-subtle)' }}>PASOS DE PRUEBA</label>
                            <button type="button" onClick={addStep} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', fontWeight: '600' }}>
                                <Plus size={14} /> Añadir Paso
                            </button>
                        </div>
                        {steps.map((step, index) => (
                            <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' }}>
                                <span style={{ backgroundColor: '#f4f5f7', padding: '8px', borderRadius: '4px', fontSize: '12px', minWidth: '24px', textAlign: 'center' }}>{index + 1}</span>
                                <input
                                    placeholder="Acción" value={step.action} onChange={(e) => updateStep(index, 'action', e.target.value)}
                                    style={{ flex: 1, padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                />
                                <input
                                    placeholder="Resultado Esperado" value={step.expected} onChange={(e) => updateStep(index, 'expected', e.target.value)}
                                    style={{ flex: 1, padding: '8px', border: '1px solid var(--border)', borderRadius: '4px' }}
                                />
                                <button type="button" onClick={() => removeStep(index)} style={{ padding: '8px', color: 'var(--danger)', border: 'none', background: 'none', cursor: 'pointer' }}>
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px' }}>
                        <button type="button" onClick={onClose} style={{ border: 'none', background: 'none', padding: '8px 16px', cursor: 'pointer', fontWeight: '600' }}>Cancelar</button>
                        <button type="submit" style={{ backgroundColor: 'var(--primary)', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar Caso de Prueba</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
