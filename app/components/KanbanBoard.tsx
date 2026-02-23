"use client";

import React, { useState } from 'react';
import { useJira, IssueStatus, IssueType, Issue } from '../context/JiraContext';
import { Plus, Bug, Zap, Bookmark, Copy, Crown, Star, Book, Microscope, Shield, FlaskConical } from 'lucide-react';
import IssueModal from './IssueModal';
import IssueDetailModal from './IssueDetailModal';

const COLUMNS: IssueStatus[] = ['To Do', 'Test to Automated', 'Open Bugs', 'Work in Progress', 'Ready', 'Done'];

const TYPE_ICONS: Record<IssueType, React.ReactNode> = {
    Epic: <Crown size={14} color="#6554c0" fill="#6554c0" />,
    Feature: <Star size={14} color="#36b37e" fill="#36b37e" />,
    Story: <Book size={14} color="#0052cc" fill="#0052cc" />,
    Bug: <Bug size={14} color="#ff5630" fill="#ff5630" />,
    Test: <Microscope size={14} color="#4bbf73" fill="#4bbf73" />,
    'Test Set': <FlaskConical size={14} color="#36b37e" fill="#36b37e" />,
    'Test Execution': <Zap size={14} color="#ffab00" fill="#ffab00" />,
    'Precondition': <Shield size={14} color="#42526e" fill="#42526e" />
};

export default function KanbanBoard() {
    const { issues, updateIssueStatus } = useJira();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);

    const [draggedIssueId, setDraggedIssueId] = useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

    const handleDragStart = (e: React.DragEvent, issueId: string) => {
        setDraggedIssueId(issueId);
        e.dataTransfer.setData('issueId', issueId);
        e.dataTransfer.effectAllowed = 'move';
        // Añadir una clase visual ligera al arrastrar si fuera necesario
    };

    const handleDragOver = (e: React.DragEvent, column: string) => {
        e.preventDefault();
        setDragOverColumn(column);
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent, column: IssueStatus) => {
        e.preventDefault();
        const id = e.dataTransfer.getData('issueId') || draggedIssueId;
        if (id) {
            updateIssueStatus(id, column);
        }
        setDraggedIssueId(null);
        setDragOverColumn(null);
    };

    return (
        <div style={{ padding: '24px', height: '100%', display: 'flex', flexDirection: 'column' }}>
            <header style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '4px' }}>Tablero Kanban</h1>
                    <p style={{ color: 'var(--text-subtle)', fontSize: '14px' }}>Proyecto: Jira Clone Tester Studio</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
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
                    <Plus size={18} /> Crear Incidencia
                </button>
            </header>

            <div style={{ display: 'flex', gap: '16px', flex: 1, minHeight: 0 }}>
                {COLUMNS.map(column => (
                    <div
                        key={column}
                        onDragOver={(e) => handleDragOver(e, column)}
                        onDragLeave={() => setDragOverColumn(null)}
                        onDrop={(e) => handleDrop(e, column)}
                        style={{
                            flex: 1,
                            backgroundColor: dragOverColumn === column ? '#ebecf0' : '#f4f5f7',
                            borderRadius: '6px',
                            display: 'flex',
                            flexDirection: 'column',
                            minWidth: '280px',
                            transition: 'background-color 0.2s ease',
                            border: dragOverColumn === column ? '2px dashed var(--primary)' : '2px solid transparent'
                        }}
                    >
                        <h3 style={{
                            padding: '12px 16px',
                            fontSize: '12px',
                            color: 'var(--text-subtle)',
                            textTransform: 'uppercase',
                            letterSpacing: '1px'
                        }}>
                            {column} {issues.filter(i => {
                                if (i.parentId) return false;
                                if (['Test Set', 'Test Execution', 'Precondition', 'Test'].includes(i.type)) return false;
                                if (column === 'To Do') return i.status === 'To Do' && i.type !== 'Bug';
                                if (column === 'Open Bugs') return i.status === 'Open Bugs' || (i.type === 'Bug' && (i.status === 'NEW' || i.status === 'To Do'));
                                return i.status === column;
                            }).length}
                        </h3>

                        <div style={{ padding: '8px', flex: 1, overflowY: 'auto' }}>
                            {issues.filter(i => {
                                if (i.parentId) return false;
                                if (['Test Set', 'Test Execution', 'Precondition', 'Test'].includes(i.type)) return false;
                                if (column === 'To Do') return i.status === 'To Do' && i.type !== 'Bug';
                                if (column === 'Open Bugs') return i.status === 'Open Bugs' || (i.type === 'Bug' && (i.status === 'NEW' || i.status === 'To Do'));
                                return i.status === column;
                            }).map(issue => (
                                <div
                                    key={issue.id}
                                    draggable
                                    onDragStart={(e) => handleDragStart(e, issue.id)}
                                    style={{
                                        backgroundColor: 'white',
                                        padding: '12px',
                                        borderRadius: '4px',
                                        boxShadow: 'var(--shadow)',
                                        marginBottom: '8px',
                                        cursor: 'grab',
                                        fontSize: '14px',
                                        border: '1px solid transparent',
                                        transition: 'all 0.2s',
                                        opacity: draggedIssueId === issue.id ? 0.5 : 1,
                                        transform: draggedIssueId === issue.id ? 'scale(0.98)' : 'scale(1)'
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.borderColor = 'var(--primary)')}
                                    onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'transparent')}
                                    onClick={() => setSelectedIssue(issue)}
                                >
                                    <p style={{ marginBottom: '12px', fontWeight: '500' }}>{issue.title}</p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            {TYPE_ICONS[issue.type]}
                                            <span style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>{issue.key}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <div
                                                title={`Asignado a: ${issue.assignee}`}
                                                style={{
                                                    width: '24px',
                                                    height: '24px',
                                                    borderRadius: '50%',
                                                    backgroundColor: issue.assignee === 'Unassigned' ? '#dfe1e6' : 'var(--primary)',
                                                    color: 'white',
                                                    fontSize: '10px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: 'bold',
                                                    cursor: 'default'
                                                }}
                                            >
                                                {issue.assignee.split(' ').map(n => n[0]).join('').substr(0, 2)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {isModalOpen && <IssueModal onClose={() => setIsModalOpen(false)} />}
            {selectedIssue && <IssueDetailModal issue={selectedIssue} onClose={() => setSelectedIssue(null)} />}
        </div>
    );
}
