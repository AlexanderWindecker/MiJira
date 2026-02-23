"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useJira, Issue, IssueStatus, IssueType } from '../context/JiraContext';
import { X, Crown, Star, Book, Bug, Calendar, User, AlignLeft, BarChart2, Shield, ChevronDown, Plus, Microscope, Bookmark, Zap, FlaskConical, Trash2, MoreHorizontal, HelpCircle, Play, ArrowUp, Paperclip, MessageSquare, Pencil, PlusCircle, Equal, ChevronsUp, ChevronsDown } from 'lucide-react';
import CreateTestModal from './CreateTestModal';
import CreateExecutionModal from './CreateExecutionModal';
import IssueModal from './IssueModal';
import WorkflowDiagram from './WorkflowDiagram';

interface IssueDetailModalProps {
    issue: Issue;
    onClose: () => void;
    isFullPage?: boolean;
}

const LadybugIcon = ({ size = 16, color = "#ff5630" }: { size?: number, color?: string }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="14" r="8" fill={color} />
        <path d="M12 6V22" stroke="black" strokeWidth="0.5" />
        <circle cx="9" cy="11" r="1.2" fill="black" />
        <circle cx="15" cy="11" r="1.2" fill="black" />
        <circle cx="8" cy="16" r="1.2" fill="black" />
        <circle cx="16" cy="16" r="1.2" fill="black" />
        <circle cx="12" cy="19" r="1.2" fill="black" />
        <path d="M12 7C14.2091 7 16 5.20914 16 3C16 0.79086 14.2091 -1 12 -1C9.79086 -1 8 0.79086 8 3C8 5.20914 9.79086 7 12 7Z" fill="black" />
    </svg>
);

const TYPE_ICONS: Record<IssueType, React.ReactNode> = {
    Epic: <Crown size={16} color="#6554c0" fill="#6554c0" />,
    Feature: <Star size={16} color="#36b37e" fill="#36b37e" />,
    Story: <Book size={16} color="#0052cc" />,
    Bug: <LadybugIcon size={16} />,
    Test: <Microscope size={16} color="#4bbf73" fill="#4bbf73" />,
    'Test Set': <Bookmark size={16} color="#6554c0" fill="#6554c0" />,
    'Test Execution': <Zap size={16} color="#ffab00" fill="#ffab00" />,
    'Precondition': <Shield size={16} color="#42526e" fill="#42526e" />
};

const PRIORITY_OPTIONS = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

const PRIORITY_ICONS: Record<string, React.ReactNode> = {
    'Highest': <ChevronsUp size={14} color="#ff5630" />,
    'High': <ArrowUp size={14} color="#ff5630" />,
    'Medium': <Equal size={14} color="#ffab00" />,
    'Low': <ArrowUp size={14} color="#4c9aff" style={{ transform: 'rotate(180deg)' }} />,
    'Lowest': <ChevronsDown size={14} color="#4c9aff" />
};

// Workflow Transitions Configuration
const WORKFLOW_TRANSITIONS: Record<string, { label: string, to: IssueStatus }[]> = {
    'BACKLOG': [{ label: 'refine', to: 'REFINEMENT' }],
    'REFINEMENT': [{ label: 'ready', to: 'TAREAS POR HACER' }, { label: 'back', to: 'BACKLOG' }],
    'TAREAS POR HACER': [{ label: 'Implement', to: 'EN CURSO' }, { label: 'back', to: 'REFINEMENT' }],
    'EN CURSO': [{ label: 'deployed', to: 'READY FOR QA' }, { label: 'back', to: 'TAREAS POR HACER' }],
    'READY FOR QA': [{ label: 'under test', to: 'IN TEST' }, { label: 'back', to: 'EN CURSO' }],
    'IN TEST': [{ label: 'tests passed', to: 'QA APPROVED' }, { label: 'back', to: 'READY FOR QA' }],
    'QA APPROVED': [{ label: 'released', to: 'FINALIZADA' }, { label: 'back', to: 'IN TEST' }],
    'FINALIZADA': [{ label: 'back', to: 'QA APPROVED' }],
    // Default transitions for other statuses or if status not in map
    'To Do': [{ label: 'Start Progress', to: 'In Progress' }, { label: 'Set Ready', to: 'Ready' }],
    'In Progress': [{ label: 'Resolve', to: 'Resolved' }, { label: 'Stop Progress', to: 'To Do' }, { label: 'Mark Ready', to: 'Ready' }],
    'Ready': [{ label: 'Execute', to: 'In Progress' }, { label: 'Back to Todo', to: 'To Do' }],
    'Resolved': [{ label: 'Verify', to: 'Verified' }, { label: 'Reopen', to: 'In Progress' }],
    'Verified': [{ label: 'Close', to: 'Closed' }, { label: 'Reopen', to: 'In Progress' }],
    'Closed': [{ label: 'Reopen', to: 'In Progress' }],
    'IN PROGRESS': [{ label: 'Executed', to: 'ALL DONE' }, { label: 'Done', to: 'READY' }],
    'ALL DONE': [{ label: 'Re-open', to: 'IN PROGRESS' }],
    'READY': [{ label: 'Re-open', to: 'IN PROGRESS' }]
};

const getStatusColor = (status: string) => {
    switch (status) {
        case 'BACKLOG': return '#42526e';
        case 'REFINEMENT': return '#42526e';
        case 'TAREAS POR HACER': return '#dfe1e6';
        case 'EN CURSO': return '#4c9aff';
        case 'READY FOR QA': return '#4c9aff';
        case 'IN TEST': return '#4c9aff';
        case 'QA APPROVED': return '#36b37e';
        case 'FINALIZADA': return '#36b37e';
        case 'To Do': return '#dfe1e6';
        case 'In Progress': return '#0052cc';
        case 'Done': return '#36b37e';
        case 'NEW': return '#dfe1e6';
        case 'IN PROGRESS': return '#0052cc';
        case 'ALL DONE': return '#36b37e';
        case 'READY': return '#36b37e';
        default: return '#dfe1e6';
    }
};

const getStatusTextColor = (status: string) => {
    switch (status) {
        case 'TAREAS POR HACER':
        case 'To Do':
        case 'NEW':
        case 'EN CURSO':
        case 'READY FOR QA':
        case 'IN TEST':
            return '#172b4d';
        case 'IN PROGRESS':
        case 'ALL DONE':
        case 'READY':
            return 'white';
        default:
            return 'white';
    }
};

const renderJiraText = (text: string) => {
    if (!text) return null;

    const lines = text.split('\n');
    const result: React.ReactNode[] = [];
    let currentTable: string[][] = [];
    let inTable = false;

    lines.forEach((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('||') || trimmed.startsWith('|')) {
            inTable = true;
            const isHeaderRow = trimmed.startsWith('||');
            const row = trimmed.split(isHeaderRow ? '||' : '|').filter(cell => cell.trim() !== '' || line.includes('| |'));
            currentTable.push(row);
        } else {
            if (inTable && currentTable.length > 0) {
                result.push(
                    <div key={`table-${idx}`} style={{ overflowX: 'auto', marginBottom: '16px', marginTop: '8px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #dfe1e6', fontSize: '13px' }}>
                            <tbody>
                                {currentTable.map((row, ridx) => (
                                    <tr key={ridx} style={{ borderBottom: '1px solid #dfe1e6' }}>
                                        {row.map((cell, cidx) => (
                                            <td key={cidx} style={{
                                                padding: '8px 12px',
                                                borderRight: '1px solid #dfe1e6',
                                                backgroundColor: ridx === 0 ? '#f4f5f7' : 'white',
                                                fontWeight: ridx === 0 ? '700' : 'normal',
                                                color: ridx === 0 ? '#6b778c' : '#172b4d'
                                            }}>
                                                {cell}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
                currentTable = [];
                inTable = false;
            }
            if (trimmed !== '') {
                result.push(<div key={idx} style={{ marginBottom: '8px' }}>{line}</div>);
            }
        }
    });

    if (inTable && currentTable.length > 0) {
        result.push(
            <div key="last-table" style={{ overflowX: 'auto', marginBottom: '16px', marginTop: '8px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #dfe1e6', fontSize: '13px' }}>
                    <tbody>
                        {currentTable.map((row, ridx) => (
                            <tr key={ridx} style={{ borderBottom: '1px solid #dfe1e6' }}>
                                {row.map((cell, cidx) => (
                                    <td key={cidx} style={{
                                        padding: '8px 12px',
                                        borderRight: '1px solid #dfe1e6',
                                        backgroundColor: ridx === 0 ? '#f4f5f7' : 'white',
                                        fontWeight: ridx === 0 ? '700' : 'normal',
                                        color: ridx === 0 ? '#6b778c' : '#172b4d'
                                    }}>
                                        {cell}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        );
    }

    return result;
};

export default function IssueDetailModal({ issue, onClose, isFullPage = false }: IssueDetailModalProps) {
    const { updateIssue, users, issues, linkIssue, unlinkIssue, deleteIssue, addIssue, executions, recordExecution, updateTestResult } = useJira();
    const [showTestDropdown, setShowTestDropdown] = useState(false);
    const [linkSearchTerm, setLinkSearchTerm] = useState('');
    const [showLinkSuggestions, setShowLinkSuggestions] = useState(false);
    const [showCreateTestModal, setShowCreateTestModal] = useState(false);
    const [showTestCoverageMenu, setShowTestCoverageMenu] = useState(false);
    const [showExecuteMenu, setShowExecuteMenu] = useState(false);
    const [showCreateExecutionModal, setShowCreateExecutionModal] = useState<{ open: boolean, sub: boolean }>({ open: false, sub: false });
    const [showCreateTestSetModal, setShowCreateTestSetModal] = useState(false);
    const [activeIssueTab, setActiveIssueTab] = useState<'details' | 'preconditions' | 'sets' | 'plans' | 'runs'>('details');

    // State for editing test steps
    const [isEditingSteps, setIsEditingSteps] = useState(false);
    const [tempSteps, setTempSteps] = useState<{ action: string; expected: string }[]>(issue.testSteps || []);

    // State for editing preconditions
    const [isEditingPreconditions, setIsEditingPreconditions] = useState(false);
    const [tempPreconditions, setTempPreconditions] = useState<string>(issue.preconditions || '');

    // State for test execution
    const [isExecuting, setIsExecuting] = useState(false);
    const [executingTestKey, setExecutingTestKey] = useState<string | null>(null);
    const [executionTimer, setExecutionTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [executionStartedOn, setExecutionStartedOn] = useState<string | null>(null);
    const [executionFinishedOn, setExecutionFinishedOn] = useState<string | null>(null);
    const [currentRunResults, setCurrentRunResults] = useState<{ status: 'Pass' | 'Fail' | 'Blocked' | 'N/A' | 'TODO'; comment?: string; actualResult?: string; evidence?: string[]; defects?: string[] }[]>([]);
    const [expandedStepTabs, setExpandedStepTabs] = useState<Record<number, 'actual' | 'comment' | 'defects' | 'evidence' | null>>({});
    const [activeDefectDropdownIdx, setActiveDefectDropdownIdx] = useState<number | null>(null);
    const [issueModalConfig, setIssueModalConfig] = useState<{
        open: boolean;
        initialType: IssueType;
        initialTitle: string;
        initialDescription: string;
        initialLinkedIssueKeys?: string[];
        initialLinkType?: string;
        stepIdx?: number;
        initialExpected?: string;
        initialActual?: string;
        initialPostCondition?: string;
    }>({
        open: false,
        initialType: 'Story',
        initialTitle: '',
        initialDescription: '',
        initialLinkedIssueKeys: []
    });

    // State for generic field editing
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [tempTitle, setTempTitle] = useState(issue.title);
    const [isEditingDescription, setIsEditingDescription] = useState(false);
    const [tempDescription, setTempDescription] = useState(issue.description || '');
    const [isEditingEstimation, setIsEditingEstimation] = useState(false);
    const [tempEstimation, setTempEstimation] = useState(issue.estimation || '');
    const [isEditingValidations, setIsEditingValidations] = useState(false);
    const [tempValidations, setTempValidations] = useState(issue.validations || '');

    // State for Bug field editing
    const [isEditingExpected, setIsEditingExpected] = useState(false);
    const [tempExpected, setTempExpected] = useState(issue.expectedResultObserved || '');
    const [isEditingActual, setIsEditingActual] = useState(false);
    const [tempActual, setTempActual] = useState(issue.actualResultObserved || '');
    const [isEditingPostCondition, setIsEditingPostCondition] = useState(false);
    const [tempPostCondition, setTempPostCondition] = useState(issue.postConditionsObserved || '');

    // Timer Logic
    React.useEffect(() => {
        let interval: any;
        if (isTimerRunning) {
            interval = setInterval(() => {
                setExecutionTimer((prev) => prev + 1);
            }, 1000);
        } else {
            clearInterval(interval);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning]);

    // Auto-migrate Test issues from To Do to IN PROGRESS
    React.useEffect(() => {
        if (issue.type === 'Test' && issue.status === 'To Do') {
            updateIssue(issue.id, { status: 'IN PROGRESS' });
        }
    }, [issue.id, issue.type, issue.status, updateIssue]);

    const formatTime = (seconds: number) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };



    // Workflow State
    const [showStatusDropdown, setShowStatusDropdown] = useState(false);
    const [showWorkflowModal, setShowWorkflowModal] = useState(false);

    // Filter issues related to this issue (for coverage)

    // Helper to get latest execution status for a test case
    const getLatestExecution = (testId: string) => {
        const testExecutions = executions
            .filter(e => e.testCaseId === testId)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        return testExecutions.length > 0 ? testExecutions[0].status : null;
    };

    const getStatusBadge = (status: string | null) => {
        const s = status ? status.toUpperCase() : 'NO RUN';
        switch (s) {
            case 'PASS': return { bg: '#e3fcef', color: '#006644', label: 'PASS' };
            case 'FAIL': return { bg: '#ffebe6', color: '#de350b', label: 'FAIL' };
            case 'BLOCKED': return { bg: '#fffae6', color: '#ff991f', label: 'BLOCKED' };
            default: return { bg: '#dfe1e6', color: '#42526e', label: 'NO RUN' };
        }
    };
    const coverageTests = issues.filter(i => {
        if (i.type !== 'Test') return false;

        // Direct parent relation
        if (i.parentId === issue.key) return true;

        // Relation via linked Test Sets
        const linkedTSKeys = (issue.links || [])
            .filter(l => l.targetKey.startsWith('TS-'))
            .map(l => l.targetKey);
        const autoTSKey = `TS-${issue.key.split('-')[1]}`;
        const allTSKeys = Array.from(new Set([...linkedTSKeys, autoTSKey]));

        return allTSKeys.includes(i.linkedSetKey || '');
    });

    const linkedTests = coverageTests; // Alias for backward compatibility if used elsewhere

    const issueExecutions = executions.filter(e => e.testCaseId === issue.id);

    return (
        <div className={isFullPage ? "" : "modal-overlay"} style={isFullPage ? { height: '100%', width: '100%' } : {
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(2px)'
        }}>
            <div className={isFullPage ? "" : "modal-content fade-in"} style={{
                backgroundColor: 'white',
                width: isFullPage ? '100%' : '900px',
                maxWidth: isFullPage ? 'none' : '95vw',
                borderRadius: isFullPage ? '0' : '8px',
                boxShadow: isFullPage ? 'none' : '0 20px 66px -20px rgba(9, 30, 66, 0.8)',
                display: 'flex', flexDirection: 'column',
                height: isFullPage ? '100%' : '80vh'
            }}>
                {/* Header */}
                <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {TYPE_ICONS[issue.type]}
                        <Link
                            href={`/issue/${issue.key}`}
                            style={{ fontSize: '14px', color: '#0052cc', fontWeight: '600', textDecoration: 'none' }}
                            onClick={() => !isFullPage && onClose()}
                        >
                            {issue.key}
                        </Link>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        {issue.type === 'Story' && (
                            <div style={{ position: 'relative' }}>
                                <button
                                    onClick={() => setShowTestCoverageMenu(!showTestCoverageMenu)}
                                    style={{
                                        backgroundColor: '#f4f5f7',
                                        border: '1px solid #dfe1e6',
                                        padding: '6px 12px',
                                        borderRadius: '3px',
                                        cursor: 'pointer',
                                        fontSize: '12px',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    <span>Test Coverage</span>
                                    <ChevronDown size={14} />
                                </button>

                                {showTestCoverageMenu && (
                                    <div style={{
                                        position: 'absolute',
                                        top: '100%',
                                        left: 0,
                                        backgroundColor: 'white',
                                        boxShadow: '0 4px 8px rgba(9, 30, 66, 0.25)',
                                        borderRadius: '4px',
                                        padding: '4px 0',
                                        zIndex: 10,
                                        minWidth: '150px',
                                        marginTop: '4px'
                                    }}>
                                        <div
                                            onClick={() => {
                                                setShowCreateTestSetModal(true);
                                                setShowTestCoverageMenu(false);
                                            }}
                                            style={{
                                                padding: '8px 16px',
                                                cursor: 'pointer',
                                                fontSize: '13px',
                                                color: 'var(--text-main)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px'
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                        >
                                            <Plus size={14} /> Add Test
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                        <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-subtle)' }}>
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
                    {/* Main Body */}
                    <div style={{ flex: 1.6, padding: '24px', overflowY: 'auto', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>

                        {/* Title and Test Type Header */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {issue.type === 'Test' && (
                                    <div style={{ marginBottom: '16px' }}>
                                        <label style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', display: 'block', marginBottom: '4px' }}>Test Type</label>
                                        <select
                                            value={issue.testType || 'Manual'}
                                            onChange={(e) => updateIssue(issue.id, { testType: e.target.value as any })}
                                            style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '2px', color: 'var(--text-main)' }}
                                        >
                                            <option value="Manual">Manual</option>
                                            <option value="Automated">Automated</option>
                                            <option value="Gherkin">Gherkin</option>
                                        </select>
                                    </div>
                                )}
                                {isEditingTitle ? (
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <input
                                            value={tempTitle}
                                            onChange={(e) => setTempTitle(e.target.value)}
                                            style={{ fontSize: '24px', fontWeight: '500', border: '1px solid var(--border)', borderRadius: '4px', padding: '4px 8px', width: '100%' }}
                                        />
                                        <button onClick={() => { updateIssue(issue.id, { title: tempTitle }); setIsEditingTitle(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Guardar</button>
                                        <button onClick={() => { setTempTitle(issue.title); setIsEditingTitle(false); }} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>X</button>
                                    </div>
                                ) : (
                                    <h1
                                        onClick={() => setIsEditingTitle(true)}
                                        style={{ fontSize: '24px', fontWeight: '500', color: 'var(--text-main)', cursor: 'pointer', border: '1px solid transparent', padding: '4px 0' }}
                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                    >
                                        {issue.title}
                                    </h1>
                                )}
                            </div>
                            {issue.type === 'Test' && activeIssueTab === 'details' && (
                                <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '4px', border: '1px solid var(--border)', background: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: '500' }}>
                                    <BarChart2 size={16} /> Dataset
                                </button>
                            )}
                        </div>

                        {/* Description Section */}
                        <div style={{ marginBottom: '32px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                <AlignLeft size={18} color="var(--text-subtle)" />
                                <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Descripción</h3>
                            </div>
                            {isEditingDescription ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <textarea
                                        value={tempDescription}
                                        onChange={(e) => setTempDescription(e.target.value)}
                                        style={{ width: '100%', minHeight: '120px', padding: '12px', borderRadius: '4px', border: '2px solid #0052cc', fontSize: '14px' }}
                                    />
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => { updateIssue(issue.id, { description: tempDescription }); setIsEditingDescription(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar</button>
                                        <button onClick={() => setIsEditingDescription(false)} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>Cancelar</button>
                                    </div>
                                </div>
                            ) : (
                                <div
                                    onClick={() => setIsEditingDescription(true)}
                                    style={{
                                        padding: '12px',
                                        backgroundColor: '#f4f5f7',
                                        borderRadius: '4px',
                                        minHeight: '120px',
                                        whiteSpace: 'pre-wrap',
                                        fontSize: '14px',
                                        lineHeight: '1.6',
                                        cursor: 'pointer'
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ebecf0')}
                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                >
                                    {issue.description ? renderJiraText(issue.description) : <span style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>Sin descripción...</span>}
                                </div>
                            )}
                        </div>

                        {issue.type === 'Bug' && (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginBottom: '32px' }}>
                                <div>
                                    <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>RESULTADO ESPERADO</h4>
                                    {isEditingExpected ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <textarea
                                                value={tempExpected}
                                                onChange={(e) => setTempExpected(e.target.value)}
                                                style={{ width: '100%', minHeight: '80px', padding: '12px', borderRadius: '4px', border: '2px solid #0052cc', fontSize: '14px' }}
                                            />
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => { updateIssue(issue.id, { expectedResultObserved: tempExpected }); setIsEditingExpected(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar</button>
                                                <button onClick={() => setIsEditingExpected(false)} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => { setTempExpected(issue.expectedResultObserved || ''); setIsEditingExpected(true); }}
                                            style={{ padding: '12px', backgroundColor: '#f4f5f7', borderRadius: '4px', minHeight: '40px', cursor: 'pointer', fontSize: '14px' }}
                                        >
                                            {issue.expectedResultObserved || <span style={{ color: '#6b778c', fontStyle: 'italic' }}>Click para añadir...</span>}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>RESULTADO OBTENIDO (BUG)</h4>
                                    {isEditingActual ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <textarea
                                                value={tempActual}
                                                onChange={(e) => setTempActual(e.target.value)}
                                                style={{ width: '100%', minHeight: '80px', padding: '12px', borderRadius: '4px', border: '2px solid #0052cc', fontSize: '14px' }}
                                            />
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => { updateIssue(issue.id, { actualResultObserved: tempActual }); setIsEditingActual(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar</button>
                                                <button onClick={() => setIsEditingActual(false)} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => { setTempActual(issue.actualResultObserved || ''); setIsEditingActual(true); }}
                                            style={{ padding: '12px', backgroundColor: '#f4f5f7', borderRadius: '4px', minHeight: '40px', cursor: 'pointer', fontSize: '14px' }}
                                        >
                                            {issue.actualResultObserved || <span style={{ color: '#6b778c', fontStyle: 'italic' }}>Click para añadir...</span>}
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>POST-CONDICIONES</h4>
                                    {isEditingPostCondition ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <textarea
                                                value={tempPostCondition}
                                                onChange={(e) => setTempPostCondition(e.target.value)}
                                                style={{ width: '100%', minHeight: '80px', padding: '12px', borderRadius: '4px', border: '2px solid #0052cc', fontSize: '14px' }}
                                            />
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => { updateIssue(issue.id, { postConditionsObserved: tempPostCondition }); setIsEditingPostCondition(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar</button>
                                                <button onClick={() => setIsEditingPostCondition(false)} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => { setTempPostCondition(issue.postConditionsObserved || ''); setIsEditingPostCondition(true); }}
                                            style={{ padding: '12px', backgroundColor: '#f4f5f7', borderRadius: '4px', minHeight: '40px', cursor: 'pointer', fontSize: '14px' }}
                                        >
                                            {issue.postConditionsObserved || <span style={{ color: '#6b778c', fontStyle: 'italic' }}>Click para añadir...</span>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Test Set Specific Sections (Estimation & Validations) */}
                        {issue.type === 'Test Set' && (
                            <>
                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                        <BarChart2 size={18} color="var(--text-subtle)" />
                                        <h3 style={{ fontSize: '16px', fontWeight: '600' }}>ESTIMACIÓN (Automation/Regresion)</h3>
                                    </div>
                                    {isEditingEstimation ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <textarea
                                                value={tempEstimation}
                                                onChange={(e) => setTempEstimation(e.target.value)}
                                                placeholder="COSTO: 1-5 ...&#10;VALOR: 1-5 ...&#10;RIESGO: 1-5 ..."
                                                style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '4px', border: '2px solid #0052cc', fontSize: '14px' }}
                                            />
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => { updateIssue(issue.id, { estimation: tempEstimation }); setIsEditingEstimation(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar</button>
                                                <button onClick={() => setIsEditingEstimation(false)} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => setIsEditingEstimation(true)}
                                            style={{
                                                padding: '12px',
                                                backgroundColor: '#f4f5f7',
                                                borderRadius: '4px',
                                                minHeight: '80px',
                                                whiteSpace: 'pre-wrap',
                                                fontSize: '14px',
                                                lineHeight: '1.6',
                                                cursor: 'pointer'
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ebecf0')}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                        >
                                            {issue.estimation || <span style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>Sin estimación...</span>}
                                        </div>
                                    )}
                                </div>

                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                        <Shield size={18} color="var(--text-subtle)" />
                                        <h3 style={{ fontSize: '16px', fontWeight: '600' }}>VALIDACIONES</h3>
                                    </div>
                                    {isEditingValidations ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <textarea
                                                value={tempValidations}
                                                onChange={(e) => setTempValidations(e.target.value)}
                                                placeholder="1. Validar..."
                                                style={{ width: '100%', minHeight: '120px', padding: '12px', borderRadius: '4px', border: '2px solid #0052cc', fontSize: '14px' }}
                                            />
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button onClick={() => { updateIssue(issue.id, { validations: tempValidations }); setIsEditingValidations(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}>Guardar</button>
                                                <button onClick={() => setIsEditingValidations(false)} style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer' }}>Cancelar</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div
                                            onClick={() => setIsEditingValidations(true)}
                                            style={{
                                                padding: '12px',
                                                backgroundColor: '#f4f5f7',
                                                borderRadius: '4px',
                                                minHeight: '100px',
                                                whiteSpace: 'pre-wrap',
                                                fontSize: '14px',
                                                lineHeight: '1.6',
                                                cursor: 'pointer'
                                            }}
                                            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#ebecf0')}
                                            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                        >
                                            {issue.validations || <span style={{ color: 'var(--text-subtle)', fontStyle: 'italic' }}>Sin validaciones...</span>}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}

                        {/* TABS SUB-NAVIGATION for Test and Precondition types */}
                        {(issue.type === 'Test' || issue.type === 'Precondition') && (
                            <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid var(--border)', marginBottom: '24px', paddingBottom: '2px' }}>
                                {[
                                    { id: 'details', label: 'Test details', icon: <AlignLeft size={16} /> },
                                    { id: 'preconditions', label: 'Preconditions', icon: <Shield size={16} /> },
                                    { id: 'sets', label: 'Test Sets', icon: <FlaskConical size={16} /> },
                                    { id: 'plans', label: 'Test Plans', icon: <BarChart2 size={16} /> },
                                    { id: 'runs', label: 'Test Runs', icon: <Zap size={16} /> }
                                ].map(tab => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveIssueTab(tab.id as any)}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '8px 4px',
                                            border: 'none',
                                            background: 'none',
                                            cursor: 'pointer',
                                            fontSize: '14px',
                                            color: activeIssueTab === tab.id ? '#0052cc' : '#6b778c',
                                            fontWeight: activeIssueTab === tab.id ? '600' : 'normal',
                                            borderBottom: activeIssueTab === tab.id ? '2px solid #0052cc' : '2px solid transparent',
                                            marginBottom: '-2px'
                                        }}
                                    >
                                        {tab.id === 'details' && <div style={{ backgroundColor: activeIssueTab === 'details' ? '#0052cc' : 'transparent', color: activeIssueTab === 'details' ? 'white' : 'inherit', padding: '2px 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}><AlignLeft size={14} /> {tab.label}</div>}
                                        {tab.id !== 'details' && <>{tab.icon} {tab.label}</>}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* CONTENT AREA */}
                        {(issue.type === 'Test' || issue.type === 'Precondition') ? (
                            // Test Specific Content based on Tab
                            <div>
                                {activeIssueTab === 'details' && (
                                    <div style={{ marginTop: '0px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                            <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Test Steps</h3>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                {!isEditingSteps ? (
                                                    <button
                                                        onClick={() => {
                                                            setTempSteps(issue.testSteps || []);
                                                            setIsEditingSteps(true);
                                                        }}
                                                        style={{ backgroundColor: '#f4f5f7', border: 'none', padding: '6px 12px', borderRadius: '3px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', gap: '4px', alignItems: 'center' }}
                                                    >
                                                        <AlignLeft size={14} /> Edit Steps
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={() => {
                                                            setTempSteps([...tempSteps, { action: '', expected: '' }]);
                                                        }}
                                                        style={{ backgroundColor: '#deebff', color: '#0052cc', border: 'none', padding: '6px 12px', borderRadius: '3px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', gap: '4px', alignItems: 'center' }}
                                                    >
                                                        <Plus size={14} /> Add Step
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Summarized Preconditions Link/View */}
                                        {((issue.linkedPreconditionKeys && issue.linkedPreconditionKeys.length > 0) || issue.linkedPreconditionKey || issue.preconditions) && !isEditingSteps && (
                                            <div style={{ marginBottom: '24px', padding: '12px', backgroundColor: '#ebf2ff', borderLeft: '4px solid #0052cc', borderRadius: '4px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                                                            <Shield size={16} color="#0052cc" />
                                                            <span style={{ fontSize: '13px', fontWeight: '700', color: '#0052cc' }}>Precondiciones</span>
                                                        </div>
                                                        <div style={{ fontSize: '13px', color: '#172b4d', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>
                                                            {(() => {
                                                                const keys = [...(issue.linkedPreconditionKeys || [])];
                                                                if (issue.linkedPreconditionKey && !keys.includes(issue.linkedPreconditionKey)) {
                                                                    keys.unshift(issue.linkedPreconditionKey);
                                                                }

                                                                if (keys.length > 0) {
                                                                    return keys.map(k => {
                                                                        const pre = issues.find(i => i.key === k);
                                                                        return pre ? `${pre.key}: ${pre.title}` : k;
                                                                    }).join('\n');
                                                                }
                                                                return issue.preconditions || '';
                                                            })()}
                                                        </div>
                                                        <button
                                                            onClick={() => setActiveIssueTab('preconditions')}
                                                            style={{ border: 'none', background: 'none', color: '#0052cc', fontSize: '12px', fontWeight: '600', cursor: 'pointer', marginTop: '8px', padding: 0 }}
                                                        >
                                                            Ver o administrar precondiciones
                                                        </button>
                                                    </div>
                                                    {!issue.linkedPreconditionKey && (!issue.linkedPreconditionKeys || issue.linkedPreconditionKeys.length === 0) && issue.preconditions && (
                                                        <button
                                                            onClick={() => updateIssue(issue.id, { preconditions: '' })}
                                                            style={{ border: 'none', background: 'none', color: '#ff5630', fontSize: '12px', fontWeight: '600', cursor: 'pointer', padding: '4px' }}
                                                            title="Borrar precondiciones manuales"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                        {/* Test Steps Table */}
                                        <div style={{ border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#f4f5f7', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                                        <th style={{ padding: '10px 16px', fontWeight: '600', color: '#6b778c', width: '50px' }}>#</th>
                                                        <th style={{ padding: '10px 16px', fontWeight: '600', color: '#6b778c' }}>Action</th>
                                                        <th style={{ padding: '10px 16px', fontWeight: '600', color: '#6b778c' }}>Expected Result</th>
                                                        {isEditingSteps && <th style={{ padding: '10px 16px', width: '40px' }}></th>}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {((isEditingSteps ? tempSteps : issue.testSteps) || []).length === 0 ? (
                                                        <tr>
                                                            <td colSpan={isEditingSteps ? 4 : 3} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-subtle)', fontStyle: 'italic' }}>No steps defined yet.</td>
                                                        </tr>
                                                    ) : (
                                                        (isEditingSteps ? tempSteps : issue.testSteps)!.map((step, idx) => (
                                                            <tr key={idx} style={{ borderBottom: idx === (isEditingSteps ? tempSteps : issue.testSteps)!.length - 1 ? 'none' : '1px solid var(--border)' }}>
                                                                <td style={{ padding: '10px 16px', color: 'var(--text-subtle)', verticalAlign: 'top' }}>{idx + 1}</td>
                                                                <td style={{ padding: '10px 16px' }}>
                                                                    {isEditingSteps ? (
                                                                        <textarea
                                                                            value={step.action}
                                                                            onChange={(e) => {
                                                                                const steps = [...tempSteps];
                                                                                steps[idx].action = e.target.value;
                                                                                setTempSteps(steps);
                                                                            }}
                                                                            placeholder="Enter test action..."
                                                                            style={{ width: '100%', border: '1px solid #dfe1e6', backgroundColor: 'white', resize: 'vertical', minHeight: '60px', fontSize: '13px', padding: '8px', borderRadius: '3px', outline: 'none' }}
                                                                        />
                                                                    ) : (
                                                                        <div style={{ padding: '4px', fontSize: '13px', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{step.action}</div>
                                                                    )}
                                                                </td>
                                                                <td style={{ padding: '10px 16px' }}>
                                                                    {isEditingSteps ? (
                                                                        <textarea
                                                                            value={step.expected}
                                                                            onChange={(e) => {
                                                                                const steps = [...tempSteps];
                                                                                steps[idx].expected = e.target.value;
                                                                                setTempSteps(steps);
                                                                            }}
                                                                            placeholder="Enter expected result..."
                                                                            style={{ width: '100%', border: '1px solid #dfe1e6', backgroundColor: 'white', resize: 'vertical', minHeight: '60px', fontSize: '13px', padding: '8px', borderRadius: '3px', outline: 'none' }}
                                                                        />
                                                                    ) : (
                                                                        <div style={{ padding: '4px', fontSize: '13px', whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>{step.expected}</div>
                                                                    )}
                                                                </td>
                                                                {isEditingSteps && (
                                                                    <td style={{ padding: '10px 12px', textAlign: 'center', verticalAlign: 'top' }}>
                                                                        <button
                                                                            onClick={() => {
                                                                                const steps = tempSteps.filter((_, i) => i !== idx);
                                                                                setTempSteps(steps);
                                                                            }}
                                                                            style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ff5630', padding: '4px' }}
                                                                        >
                                                                            <X size={14} />
                                                                        </button>
                                                                    </td>
                                                                )}
                                                            </tr>
                                                        ))
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>

                                        {isEditingSteps && (
                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                                                <button
                                                    onClick={() => setIsEditingSteps(false)}
                                                    style={{ backgroundColor: 'transparent', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '500', color: '#42526E' }}
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        updateIssue(issue.id, { testSteps: tempSteps });
                                                        setIsEditingSteps(false);
                                                    }}
                                                    style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '600' }}
                                                >
                                                    Save
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeIssueTab === 'preconditions' && (
                                    <div style={{ padding: '0px' }}>
                                        {issue.type === 'Precondition' ? (
                                            // View for the Precondition issue itself
                                            <div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                                    <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Contenido de la Precondición</h3>
                                                    {!isEditingPreconditions && (
                                                        <button
                                                            onClick={() => {
                                                                setTempPreconditions(issue.description || '');
                                                                setIsEditingPreconditions(true);
                                                            }}
                                                            style={{ backgroundColor: '#f4f5f7', border: 'none', padding: '6px 12px', borderRadius: '3px', cursor: 'pointer', fontSize: '12px', fontWeight: '600' }}
                                                        >
                                                            Editar Contenido
                                                        </button>
                                                    )}
                                                </div>
                                                {isEditingPreconditions ? (
                                                    <>
                                                        <textarea
                                                            value={tempPreconditions}
                                                            onChange={(e) => setTempPreconditions(e.target.value)}
                                                            style={{ width: '100%', minHeight: '200px', padding: '12px', borderRadius: '4px', border: '1px solid #0052cc', fontSize: '14px', outline: 'none' }}
                                                        />
                                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                                                            <button onClick={() => setIsEditingPreconditions(false)} style={{ background: 'none', border: 'none', padding: '8px 16px', cursor: 'pointer', color: '#42526E' }}>Cancelar</button>
                                                            <button onClick={() => { updateIssue(issue.id, { description: tempPreconditions }); setIsEditingPreconditions(false); }} style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer' }}>Guardar</button>
                                                        </div>
                                                    </>
                                                ) : (
                                                    <div style={{ padding: '16px', backgroundColor: '#f4f5f7', borderRadius: '4px', fontSize: '14px', whiteSpace: 'pre-wrap', minHeight: '150px' }}>
                                                        {issue.description || "Sin contenido..."}
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            // View for other issues (linking/viewing Preconditions)
                                            <div>
                                                <div style={{ marginBottom: '24px' }}>
                                                    <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px' }}>Precondiciones Vinculadas</h3>

                                                    {(() => {
                                                        const keys = [...(issue.linkedPreconditionKeys || [])];
                                                        if (issue.linkedPreconditionKey && !keys.includes(issue.linkedPreconditionKey)) {
                                                            keys.unshift(issue.linkedPreconditionKey);
                                                        }

                                                        if (keys.length === 0) {
                                                            return (
                                                                <div style={{ textAlign: 'center', padding: '24px', backgroundColor: '#f4f5f7', borderRadius: '8px', border: '1px dashed #dfe1e6', marginBottom: '24px' }}>
                                                                    <Shield size={32} color="#dfe1e6" style={{ marginBottom: '8px' }} />
                                                                    <p style={{ color: '#6b778c', fontSize: '14px' }}>No hay precondiciones vinculadas aún.</p>
                                                                </div>
                                                            );
                                                        }

                                                        return (
                                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                                                                {keys.map(key => {
                                                                    const preIssue = issues.find(i => i.key === key);
                                                                    return preIssue ? (
                                                                        <div key={key} style={{ border: '1px solid #deebff', borderRadius: '6px', overflow: 'hidden' }}>
                                                                            <div style={{ backgroundColor: '#deebff', padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                                    <Shield size={14} color="#0747a6" />
                                                                                    <span style={{ fontWeight: '700', color: '#0747a6', fontSize: '13px' }}>{preIssue.key} - {preIssue.title}</span>
                                                                                </div>
                                                                                <button
                                                                                    onClick={() => {
                                                                                        const nextKeys = keys.filter(k => k !== key);
                                                                                        updateIssue(issue.id, {
                                                                                            linkedPreconditionKeys: nextKeys,
                                                                                            linkedPreconditionKey: issue.linkedPreconditionKey === key ? undefined : issue.linkedPreconditionKey
                                                                                        });
                                                                                    }}
                                                                                    title="Eliminar vínculo"
                                                                                    style={{ border: 'none', background: 'none', color: '#de350b', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                                                                                >
                                                                                    <X size={14} />
                                                                                </button>
                                                                            </div>
                                                                            <div style={{ padding: '12px', backgroundColor: 'white', fontSize: '13px', lineHeight: '1.4', whiteSpace: 'pre-wrap' }}>
                                                                                {preIssue.description || "Sin descripción..."}
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div key={key} style={{ padding: '12px', border: '1px solid #ffebe6', backgroundColor: '#fff5f5', borderRadius: '4px', color: '#bf2600', fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                                                                            <span>Precondición {key} no encontrada.</span>
                                                                            <button onClick={() => {
                                                                                const nextKeys = keys.filter(k => k !== key);
                                                                                updateIssue(issue.id, {
                                                                                    linkedPreconditionKeys: nextKeys,
                                                                                    linkedPreconditionKey: issue.linkedPreconditionKey === key ? undefined : issue.linkedPreconditionKey
                                                                                });
                                                                            }} style={{ border: 'none', background: 'none', textDecoration: 'underline', cursor: 'pointer', fontSize: '11px' }}>Limpiar</button>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        );
                                                    })()}
                                                </div>

                                                <div style={{ padding: '24px', backgroundColor: '#f4f5f7', borderRadius: '8px', border: '1px solid #dfe1e6' }}>
                                                    <h4 style={{ fontSize: '14px', fontWeight: '600', marginBottom: '16px', textAlign: 'center' }}>Agregar Precondiciones</h4>
                                                    <div style={{ maxWidth: '400px', margin: '0 auto' }}>
                                                        <select
                                                            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #dfe1e6', marginBottom: '16px' }}
                                                            onChange={(e) => {
                                                                if (e.target.value) {
                                                                    const currentKeys = issue.linkedPreconditionKeys || [];
                                                                    if (!currentKeys.includes(e.target.value)) {
                                                                        updateIssue(issue.id, { linkedPreconditionKeys: [...currentKeys, e.target.value] });
                                                                    }
                                                                }
                                                            }}
                                                            value=""
                                                        >
                                                            <option value="">-- Vincular Precondición Existente --</option>
                                                            {issues.filter(i => i.type === 'Precondition' && !(issue.linkedPreconditionKeys || []).includes(i.key) && issue.linkedPreconditionKey !== i.key).map(pre => (
                                                                <option key={pre.id} value={pre.key}>{pre.key}: {pre.title}</option>
                                                            ))}
                                                        </select>

                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                                                            <div style={{ flex: 1, height: '1px', backgroundColor: '#dfe1e6' }}></div>
                                                            <span style={{ fontSize: '12px', color: '#6b778c' }}>O</span>
                                                            <div style={{ flex: 1, height: '1px', backgroundColor: '#dfe1e6' }}></div>
                                                        </div>

                                                        <button
                                                            onClick={() => setIssueModalConfig({
                                                                open: true,
                                                                initialType: 'Precondition',
                                                                initialTitle: '',
                                                                initialDescription: ''
                                                            })}
                                                            style={{ width: '100%', padding: '10px', backgroundColor: '#0052cc', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}
                                                        >
                                                            + Crear Nueva Precondición
                                                        </button>

                                                        {issue.preconditions && (
                                                            <div style={{ marginTop: '24px', textAlign: 'left', padding: '16px', backgroundColor: '#ebf2ff', borderRadius: '4px', borderLeft: '4px solid #0052cc' }}>
                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                                    <span style={{ fontSize: '12px', fontWeight: '700', color: '#0052cc' }}>Texto manual detectado:</span>
                                                                    <button
                                                                        onClick={() => updateIssue(issue.id, { preconditions: '' })}
                                                                        style={{ border: 'none', background: 'none', color: '#ff5630', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                                                                    >
                                                                        BORRAR TEXTO
                                                                    </button>
                                                                </div>
                                                                <div style={{ fontSize: '13px', fontStyle: 'italic' }}>"{issue.preconditions}"</div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeIssueTab === 'runs' && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        {!isExecuting ? (
                                            <>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <div style={{ position: 'relative' }}>
                                                            <button
                                                                style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', display: 'flex', gap: '8px', alignItems: 'center' }}
                                                            >
                                                                Execute in <ChevronDown size={14} />
                                                            </button>
                                                        </div>
                                                        <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b778c', display: 'flex', alignItems: 'center' }}>
                                                            <MoreHorizontal size={20} />
                                                        </button>
                                                    </div>

                                                    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b778c', fontSize: '14px' }}>
                                                            <Plus size={16} /> Filters <ChevronDown size={14} />
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b778c', fontSize: '14px' }}>
                                                            10 <ChevronDown size={14} />
                                                        </div>
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#6b778c', fontSize: '14px' }}>
                                                            Columns <ChevronDown size={14} />
                                                        </div>
                                                    </div>
                                                </div>

                                                <div style={{ border: '1px solid #dfe1e6', borderRadius: '4px', overflow: 'hidden' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                                        <thead>
                                                            <tr style={{ borderBottom: '1px solid #dfe1e6', backgroundColor: 'white' }}>
                                                                <th style={{ padding: '12px', width: '40px' }}><input type="checkbox" /></th>
                                                                <th style={{ padding: '12px', fontSize: '12px', fontWeight: '600', color: '#6b778c' }}>Key</th>
                                                                <th style={{ padding: '12px', fontSize: '12px', fontWeight: '600', color: '#6b778c' }}>Summary</th>
                                                                <th style={{ padding: '12px', fontSize: '12px', fontWeight: '600', color: '#6b778c' }}>Fix versions</th>
                                                                <th style={{ padding: '12px', fontSize: '12px', fontWeight: '600', color: '#6b778c' }}>Xray Revision</th>
                                                                <th style={{ padding: '12px', fontSize: '12px', fontWeight: '600', color: '#6b778c', textAlign: 'center' }}>Status</th>
                                                                <th style={{ padding: '12px', fontSize: '12px', fontWeight: '600', color: '#6b778c', textAlign: 'right' }}>Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {(() => {
                                                                const linkedExecutions = issues.filter(i =>
                                                                    i.type === 'Test Execution' &&
                                                                    (issue.links || []).some(l => l.targetKey === i.key)
                                                                );

                                                                if (linkedExecutions.length === 0) {
                                                                    return (
                                                                        <tr>
                                                                            <td colSpan={7} style={{ padding: '40px', textAlign: 'center', backgroundColor: 'white' }}>
                                                                                <Zap size={32} style={{ color: '#dfe1e6', marginBottom: '8px' }} />
                                                                                <p style={{ fontSize: '14px', fontStyle: 'italic', color: 'var(--text-subtle)' }}>No vinculaste este test a ninguna Test Execution todavía.</p>
                                                                            </td>
                                                                        </tr>
                                                                    );
                                                                }

                                                                return linkedExecutions.map(tx => (
                                                                    <tr key={tx.id} style={{ borderBottom: '1px solid #dfe1e6', backgroundColor: 'white' }}>
                                                                        <td style={{ padding: '12px' }}><input type="checkbox" /></td>
                                                                        <td style={{ padding: '12px', fontSize: '14px', fontWeight: '600', color: '#0052cc' }}>{tx.key}</td>
                                                                        <td style={{ padding: '12px', fontSize: '14px' }}>{tx.title}</td>
                                                                        <td style={{ padding: '12px', fontSize: '14px' }}></td>
                                                                        <td style={{ padding: '12px', fontSize: '14px' }}></td>
                                                                        <td style={{ padding: '12px', textAlign: 'center' }}>
                                                                            <span style={{
                                                                                backgroundColor: '#dfe1e6',
                                                                                color: '#42526e',
                                                                                padding: '2px 8px',
                                                                                borderRadius: '3px',
                                                                                fontSize: '11px',
                                                                                fontWeight: '700',
                                                                                display: 'inline-flex',
                                                                                alignItems: 'center',
                                                                                gap: '4px'
                                                                            }}>
                                                                                <div style={{ width: '12px', height: '12px', backgroundColor: '#a5adba', borderRadius: '2px' }}></div>
                                                                                {tx.status.toUpperCase()}
                                                                            </span>
                                                                        </td>
                                                                        <td style={{ padding: '12px', textAlign: 'right' }}>
                                                                            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', alignItems: 'center' }}>
                                                                                <button
                                                                                    onClick={() => {
                                                                                        if (issue.status !== 'Ready') {
                                                                                            alert("El test debe estar en estado 'Ready' para ejecutarse.");
                                                                                            return;
                                                                                        }
                                                                                        setCurrentRunResults((issue.testSteps || []).map(() => ({ status: 'N/A' })));
                                                                                        setIsExecuting(true);
                                                                                    }}
                                                                                    style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                                                                >
                                                                                    <Play size={20} fill="#42526e" color="#42526e" />
                                                                                </button>
                                                                                <MoreHorizontal size={18} color="#6b778c" style={{ cursor: 'pointer' }} />
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                ));
                                                            })()}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', fontSize: '12px', color: '#6b778c' }}>
                                                    <div>Prev <strong>1</strong> Next</div>
                                                    <div>Total {issues.filter(i => i.type === 'Test Execution' && (issue.links || []).some(l => l.targetKey === i.key)).length} issues</div>
                                                </div>

                                                {issue.status !== 'Ready' && (
                                                    <div style={{ padding: '12px', backgroundColor: '#fffbe6', border: '1px solid #ffe58f', borderRadius: '4px', marginBottom: '16px', fontSize: '14px', color: '#856404', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <HelpCircle size={16} /> Para ejecutar este caso de prueba, debe cambiar su estado a <strong>Ready</strong>.
                                                    </div>
                                                )}
                                            </>
                                        ) : (
                                            <div style={{ backgroundColor: '#fff', border: '1px solid #0052cc', borderRadius: '8px', overflow: 'hidden' }}>
                                                <div style={{ backgroundColor: '#deebff', padding: '16px', borderBottom: '1px solid #0052cc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                    <h3 style={{ fontSize: '16px', fontWeight: '700', color: '#0747a6' }}>Active Test Run</h3>
                                                    <div style={{ fontSize: '13px', fontWeight: '500', color: '#0747a6' }}>Executing as: <span style={{ fontWeight: '700' }}>Tester Principal</span></div>
                                                </div>

                                                <div style={{ padding: '0' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                                                        <thead>
                                                            <tr style={{ backgroundColor: '#f4f5f7', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>
                                                                <th style={{ padding: '12px 16px', fontWeight: '600', width: '50px' }}>#</th>
                                                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Step Action</th>
                                                                <th style={{ padding: '12px 16px', fontWeight: '600' }}>Expected</th>
                                                                <th style={{ padding: '12px 16px', fontWeight: '600', width: '200px' }}>Result</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {(issue.testSteps || []).map((step, idx) => (
                                                                <tr key={idx} style={{ borderBottom: '1px solid var(--border)' }}>
                                                                    <td style={{ padding: '12px 16px', verticalAlign: 'top' }}>{idx + 1}</td>
                                                                    <td style={{ padding: '12px 16px', verticalAlign: 'top' }}>{step.action}</td>
                                                                    <td style={{ padding: '12px 16px', verticalAlign: 'top' }}>{step.expected}</td>
                                                                    <td style={{ padding: '12px 16px', verticalAlign: 'top' }}>
                                                                        <div style={{ display: 'flex', gap: '4px' }}>
                                                                            {['Pass', 'Fail', 'Blocked', 'N/A'].map(status => (
                                                                                <button
                                                                                    key={status}
                                                                                    onClick={() => {
                                                                                        const results = [...currentRunResults];
                                                                                        results[idx] = { ...results[idx], status: status as any };
                                                                                        setCurrentRunResults(results);
                                                                                    }}
                                                                                    style={{
                                                                                        padding: '4px 8px',
                                                                                        borderRadius: '3px',
                                                                                        fontSize: '11px',
                                                                                        fontWeight: '700',
                                                                                        cursor: 'pointer',
                                                                                        border: '1px solid',
                                                                                        backgroundColor: currentRunResults[idx]?.status === status
                                                                                            ? (status === 'Pass' ? '#36b37e' : (status === 'Fail' ? '#ff5630' : (status === 'Blocked' ? '#ffab00' : '#42526e')))
                                                                                            : 'white',
                                                                                        color: currentRunResults[idx]?.status === status ? 'white' : '#42526e',
                                                                                        borderColor: status === 'Pass' ? '#36b37e' : (status === 'Fail' ? '#ff5630' : (status === 'Blocked' ? '#ffab00' : '#dfe1e6'))
                                                                                    }}
                                                                                >
                                                                                    {status}
                                                                                </button>
                                                                            ))}
                                                                        </div>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>

                                                <div style={{ padding: '20px', backgroundColor: '#f4f5f7', borderTop: '1px solid var(--border)' }}>
                                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>EXECUTION NOTES</label>
                                                    <textarea
                                                        placeholder="Add any overall findings or evidence notes..."
                                                        style={{ width: '100%', minHeight: '80px', padding: '12px', borderRadius: '4px', border: '1px solid var(--border)', fontSize: '13px', outline: 'none', resize: 'vertical' }}
                                                        id="exec-notes"
                                                    />

                                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
                                                        <button
                                                            onClick={() => setIsExecuting(false)}
                                                            style={{ backgroundColor: 'transparent', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '500', color: '#42526E' }}
                                                        >
                                                            Cancel Run
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                const notes = (document.getElementById('exec-notes') as HTMLTextAreaElement).value;
                                                                // Simple logic to determine overall status: 
                                                                // If any Fail -> Fail. Else if any Blocked -> Blocked. Else if all Pass -> Pass. Else N/A.
                                                                let finalStatus: 'Pass' | 'Fail' | 'Blocked' | 'N/A' | 'TODO' = 'Pass';
                                                                if (currentRunResults.some(r => r.status === 'Fail')) finalStatus = 'Fail';
                                                                else if (currentRunResults.some(r => r.status === 'Blocked')) finalStatus = 'Blocked';
                                                                else if (currentRunResults.some(r => r.status === 'TODO')) finalStatus = 'TODO';
                                                                else if (currentRunResults.some(r => r.status === 'N/A')) finalStatus = 'N/A';

                                                                recordExecution({
                                                                    testCaseId: issue.id,
                                                                    status: finalStatus,
                                                                    executor: 'Tester Principal',
                                                                    notes: notes,
                                                                    stepResults: currentRunResults
                                                                });
                                                                setIsExecuting(false);
                                                            }}
                                                            style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 24px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '700' }}
                                                        >
                                                            Finish & Submit Results
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {activeIssueTab === 'sets' && (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#172b4d' }}>Test Sets</h3>
                                            <div style={{ position: 'relative' }}>
                                                <button
                                                    onClick={() => setShowTestDropdown(!showTestDropdown)}
                                                    style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', display: 'flex', gap: '8px', alignItems: 'center' }}
                                                >
                                                    <Plus size={16} /> Add to Test Sets <ChevronDown size={14} />
                                                </button>
                                                {showTestDropdown && (
                                                    <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '4px', backgroundColor: 'white', boxShadow: '0 4px 12px rgba(9, 30, 66, 0.25)', borderRadius: '4px', zIndex: 10, width: '300px', border: '1px solid var(--border)', padding: '8px 0' }}>
                                                        <div style={{ padding: '8px 16px', fontSize: '12px', fontWeight: '700', color: '#6b778c', borderBottom: '1px solid #dfe1e6', marginBottom: '4px' }}>SELECT TEST SET</div>
                                                        {issues.filter(i => i.type === 'Test Set').map(ts => (
                                                            <div
                                                                key={ts.id}
                                                                onClick={() => {
                                                                    updateIssue(issue.id, { linkedSetKey: ts.key });
                                                                    setShowTestDropdown(false);
                                                                }}
                                                                style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '14px' }}
                                                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                            >
                                                                {ts.key}: {ts.title}
                                                            </div>
                                                        ))}
                                                        {issues.filter(i => i.type === 'Test Set').length === 0 && (
                                                            <div style={{ padding: '8px 16px', fontSize: '14px', color: '#6b778c', fontStyle: 'italic' }}>No hay Test Sets creados.</div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div style={{ border: '1px solid #dfe1e6', borderRadius: '4px', overflow: 'hidden' }}>
                                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                                <thead>
                                                    <tr style={{ backgroundColor: '#f4f5f7', borderBottom: '1px solid #dfe1e6' }}>
                                                        <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Key</th>
                                                        <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Summary</th>
                                                        <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Status</th>
                                                        <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Test Count</th>
                                                        <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Actions</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(() => {
                                                        const linkedSets = issues.filter(i =>
                                                            i.type === 'Test Set' &&
                                                            (issue.linkedSetKey === i.key || (issue.links || []).some(l => l.targetKey === i.key))
                                                        );

                                                        if (linkedSets.length === 0) {
                                                            return (
                                                                <tr>
                                                                    <td colSpan={5} style={{ padding: '24px', textAlign: 'center', backgroundColor: 'white' }}>
                                                                        <p style={{ fontSize: '14px', fontStyle: 'italic', color: 'var(--text-subtle)' }}>Este caso de prueba no está vinculado a ningún Test Set.</p>
                                                                    </td>
                                                                </tr>
                                                            );
                                                        }

                                                        return linkedSets.map(ts => {
                                                            const tsTests = issues.filter(i => i.linkedSetKey === ts.key);
                                                            const testCount = tsTests.length;
                                                            const tsResults = ts.testResults || {};

                                                            // Determine TS status based on its tests
                                                            let tsStatus: 'IN PROGRESS' | 'DONE' = 'IN PROGRESS';
                                                            if (testCount > 0) {
                                                                const allFinished = tsTests.every(t => {
                                                                    const s = tsResults[t.key]?.status;
                                                                    return s === 'PASS' || s === 'FAIL' || s === 'BLOCKED';
                                                                });
                                                                if (allFinished) tsStatus = 'DONE';
                                                            }

                                                            return (
                                                                <tr key={ts.id} style={{ borderBottom: '1px solid #dfe1e6' }}>
                                                                    <td style={{ padding: '12px', fontSize: '14px', fontWeight: '600', color: '#0052cc' }}>{ts.key}</td>
                                                                    <td style={{ padding: '12px', fontSize: '14px' }}>{ts.title}</td>
                                                                    <td style={{ padding: '12px' }}>
                                                                        <span style={{
                                                                            backgroundColor: tsStatus === 'DONE' ? '#e3fcef' : '#deebff',
                                                                            color: tsStatus === 'DONE' ? '#006644' : '#0747a6',
                                                                            padding: '2px 8px',
                                                                            borderRadius: '3px',
                                                                            fontSize: '11px',
                                                                            fontWeight: '700'
                                                                        }}>
                                                                            {tsStatus}
                                                                        </span>
                                                                    </td>
                                                                    <td style={{ padding: '12px', fontSize: '14px' }}>{testCount}</td>
                                                                    <td style={{ padding: '12px' }}>
                                                                        <MoreHorizontal size={16} color="#6b778c" style={{ cursor: 'pointer' }} />
                                                                    </td>
                                                                </tr>
                                                            );
                                                        });
                                                    })()}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                )}
                                {activeIssueTab === 'plans' && (
                                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-subtle)' }}>
                                        <p style={{ fontSize: '16px', fontWeight: '500' }}>Section for Test Plans</p>
                                        <p style={{ fontSize: '14px' }}>This content is currently under development.</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            // General Issue Content (Story, Bug, etc.)
                            <>
                                {issue.comment && (
                                    <div style={{ marginBottom: '32px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                            <AlignLeft size={18} color="var(--text-subtle)" />
                                            <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Comentario</h3>
                                        </div>
                                        <div style={{ padding: '12px', backgroundColor: '#fff7e6', border: '1px solid #ffe7ba', borderRadius: '4px', fontSize: '14px', lineHeight: '1.6', color: '#874d00' }}>
                                            {issue.comment}
                                        </div>
                                    </div>
                                )}

                                <div style={{ marginBottom: '32px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                                        <BarChart2 size={18} color="var(--text-subtle)" />
                                        <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Actividad</h3>
                                    </div>
                                    <p style={{ fontSize: '12px', color: 'var(--text-subtle)' }}>Mostrando historial de cambios (Simulado)</p>
                                </div>

                                <div style={{ marginTop: '32px', borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                        <h3 style={{ fontSize: '16px', fontWeight: '600' }}>Relaciones e Incidencias vinculadas</h3>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            {issue.type === 'Test Set' && (
                                                <button
                                                    onClick={() => setShowCreateTestModal(true)}
                                                    style={{ backgroundColor: '#deebff', color: '#0052cc', border: 'none', padding: '6px 12px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}
                                                >
                                                    <Plus size={14} /> Nuevo Test
                                                </button>
                                            )}
                                            <div style={{ position: 'relative' }}>
                                                <button
                                                    onClick={() => setShowTestDropdown(!showTestDropdown)}
                                                    style={{ backgroundColor: '#f4f5f7', color: 'var(--text-main)', border: '1px solid var(--border)', padding: '6px 12px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}
                                                >
                                                    <Zap size={14} /> Vincular
                                                </button>
                                                {showTestDropdown && (
                                                    <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '4px', backgroundColor: 'white', boxShadow: '0 4px 12px rgba(9, 30, 66, 0.25)', borderRadius: '4px', zIndex: 10, width: '400px', padding: '16px', border: '1px solid var(--border)' }}>
                                                        <h4 style={{ fontSize: '14px', marginBottom: '12px', fontWeight: '600' }}>Vincular otra incidencia</h4>
                                                        <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                                                            <select id="link-type-select" style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', fontSize: '13px', flex: 1 }}>
                                                                <option value="blocks">blocks</option>
                                                                <option value="is blocked by">is blocked by</option>
                                                                <option value="relates to">relates to</option>
                                                                <option value="tests">tests</option>
                                                                <option value="is tested by">is tested by</option>
                                                                <option value="duplicates">duplicates</option>
                                                                <option value="created">created</option>
                                                                <option value="is created by">is created by</option>
                                                            </select>
                                                            <div style={{ position: 'relative', flex: 1.5 }}>
                                                                <input
                                                                    id="link-target-input"
                                                                    type="text"
                                                                    value={linkSearchTerm}
                                                                    onChange={(e) => {
                                                                        setLinkSearchTerm(e.target.value);
                                                                        setShowLinkSuggestions(true);
                                                                    }}
                                                                    onFocus={() => setShowLinkSuggestions(true)}
                                                                    placeholder="Escribe clave (ej: BUG-1)..."
                                                                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid var(--border)', fontSize: '13px' }}
                                                                />
                                                                {showLinkSuggestions && linkSearchTerm.trim().length > 0 && (
                                                                    <div style={{
                                                                        position: 'absolute',
                                                                        top: '100%',
                                                                        left: 0,
                                                                        right: 0,
                                                                        backgroundColor: 'white',
                                                                        boxShadow: '0 4px 8px rgba(9, 30, 66, 0.25)',
                                                                        borderRadius: '4px',
                                                                        zIndex: 20,
                                                                        maxHeight: '200px',
                                                                        overflowY: 'auto',
                                                                        marginTop: '4px',
                                                                        border: '1px solid var(--border)'
                                                                    }}>
                                                                        {issues
                                                                            .filter(i =>
                                                                                i.key.toLowerCase().includes(linkSearchTerm.toLowerCase()) ||
                                                                                i.title.toLowerCase().includes(linkSearchTerm.toLowerCase())
                                                                            )
                                                                            .slice(0, 10)
                                                                            .map(sug => (
                                                                                <div
                                                                                    key={sug.id}
                                                                                    onClick={() => {
                                                                                        setLinkSearchTerm(sug.key);
                                                                                        setShowLinkSuggestions(false);
                                                                                    }}
                                                                                    style={{
                                                                                        padding: '8px 12px',
                                                                                        cursor: 'pointer',
                                                                                        fontSize: '12px',
                                                                                        borderBottom: '1px solid #f4f5f7',
                                                                                        display: 'flex',
                                                                                        alignItems: 'center',
                                                                                        gap: '8px'
                                                                                    }}
                                                                                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                                                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                                                >
                                                                                    {TYPE_ICONS[sug.type]}
                                                                                    <span style={{ fontWeight: '600', color: '#0052cc' }}>{sug.key}</span>
                                                                                    <span style={{ color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sug.title}</span>
                                                                                </div>
                                                                            ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                                            <button
                                                                onClick={() => {
                                                                    setShowTestDropdown(false);
                                                                    setLinkSearchTerm('');
                                                                    setShowLinkSuggestions(false);
                                                                }}
                                                                style={{ background: 'none', border: 'none', color: '#42526e', cursor: 'pointer', fontSize: '13px' }}
                                                            >
                                                                Cancelar
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    const type = (document.getElementById('link-type-select') as HTMLSelectElement).value;
                                                                    if (linkSearchTerm) {
                                                                        linkIssue(issue.id, linkSearchTerm.toUpperCase(), type);
                                                                        setShowTestDropdown(false);
                                                                        setLinkSearchTerm('');
                                                                        setShowLinkSuggestions(false);
                                                                    }
                                                                }}
                                                                style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' }}
                                                            >
                                                                Vincular
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mostrar TS, TX y Casos de Prueba creados si es una Story */}
                                    {issue.type === 'Story' && (
                                        <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-subtle)', margin: 0 }}>CONTENEDORES Y EJECUCIONES</label>
                                            </div>

                                            {(() => {
                                                const linkedKeys = (issue.links || []).map(l => l.targetKey);

                                                // Only show linked issues that are Test Sets or Test Executions
                                                return issues.filter(i =>
                                                    linkedKeys.includes(i.key) &&
                                                    (i.type === 'Test Set' || i.type === 'Test Execution')
                                                ).map(relIssue => {
                                                    return (
                                                        <div key={relIssue.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f4f5f7', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                                                {TYPE_ICONS[relIssue.type]}
                                                                <span style={{ fontSize: '13px', fontWeight: '600' }}>{relIssue.key}: {relIssue.title}</span>
                                                            </div>
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                                <Link
                                                                    href={`/issue/${relIssue.key}`}
                                                                    style={{ fontSize: '12px', color: '#0052cc', textDecoration: 'none', fontWeight: '600' }}
                                                                    onClick={() => !isFullPage && onClose()}
                                                                >
                                                                    Ver detalle
                                                                </Link>
                                                                <button
                                                                    onClick={() => unlinkIssue(issue.id, relIssue.key)}
                                                                    title="Eliminar vínculo"
                                                                    style={{ background: 'none', border: 'none', color: '#de350b', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                                                                >
                                                                    <X size={14} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    );
                                                });
                                            })()}
                                        </div>
                                    )}

                                    {/* Mostrar Tests vinculados si es un Test Set */}
                                    {issue.type === 'Test Set' && (
                                        <div style={{ marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                                <label style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-subtle)', margin: 0 }}>TESTS EN ESTE SET</label>
                                            </div>
                                            {issues.filter(i => i.linkedSetKey === issue.key).map(test => (
                                                <div key={test.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 12px', backgroundColor: '#f4f5f7', borderRadius: '4px', border: '1px solid #dfe1e6' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                                        {TYPE_ICONS['Test']}
                                                        <span style={{ fontSize: '13px', fontWeight: '600' }}>{test.key}: {test.title}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <Link href={`/issue/${test.key}`} style={{ fontSize: '12px', color: '#0052cc', textDecoration: 'none', fontWeight: '600' }} onClick={() => !isFullPage && onClose()}>Ver detalle</Link>
                                                        <button
                                                            onClick={() => updateIssue(test.id, { linkedSetKey: undefined })}
                                                            title="Eliminar vínculo"
                                                            style={{ background: 'none', border: 'none', color: '#de350b', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                            {issues.filter(i => i.linkedSetKey === issue.key).length === 0 && (
                                                <p style={{ fontSize: '13px', color: '#6b778c', fontStyle: 'italic', textAlign: 'center', padding: '12px' }}>No hay tests vinculados a este set.</p>
                                            )}
                                        </div>
                                    )}

                                    {/* Mostrar enlaces manuales (Directos e Indirectos) */}
                                    {(() => {
                                        const RECIPROCAL_LINKS: Record<string, string> = {
                                            'tests': 'is tested by',
                                            'is tested by': 'tests',
                                            'blocks': 'is blocked by',
                                            'is blocked by': 'blocks',
                                            'child': 'parent',
                                            'parent': 'child',
                                            'relates to': 'relates to',
                                            'related': 'related',
                                            'created': 'is created by',
                                            'is created by': 'created'
                                        };

                                        // Enlaces directos (desde esta incidencia a otras)
                                        const directLinks = (issue.links || []).map(link => ({
                                            type: link.type,
                                            key: link.targetKey,
                                            isIncoming: false
                                        }));

                                        // Enlaces entrantes (desde otras incidencias a esta)
                                        const incomingLinks = issues.reduce((acc: any[], otherIssue) => {
                                            if (otherIssue.key === issue.key) return acc;
                                            const linksToThis = (otherIssue.links || []).filter(l => l.targetKey === issue.key);
                                            linksToThis.forEach(l => {
                                                acc.push({
                                                    type: RECIPROCAL_LINKS[l.type] || l.type,
                                                    key: otherIssue.key,
                                                    id: otherIssue.id,
                                                    isIncoming: true
                                                });
                                            });
                                            return acc;
                                        }, []);

                                        const allLinks = [...directLinks, ...incomingLinks];

                                        if (allLinks.length === 0) return null;

                                        const groupedLinks = allLinks.reduce((acc: any, link) => {
                                            if (!acc[link.type]) acc[link.type] = [];
                                            acc[link.type].push(link);
                                            return acc;
                                        }, {});

                                        return (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
                                                {Object.entries(groupedLinks).map(([type, links]: [string, any], groupIdx) => (
                                                    <div key={groupIdx}>
                                                        <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px', textTransform: 'lowercase' }}>{type}</div>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                                            {links.map((link: any, idx: number) => {
                                                                const targetIssue = issues.find(i => i.key === link.key);
                                                                if (!targetIssue) return null;

                                                                return (
                                                                    <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 12px', backgroundColor: 'white', border: '1px solid var(--border)', borderRadius: '4px', minHeight: '40px' }}>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0 }}>
                                                                                {TYPE_ICONS[targetIssue.type]}
                                                                                <Link
                                                                                    href={`/issue/${targetIssue.key}`}
                                                                                    style={{ fontSize: '13px', fontWeight: '600', color: '#0052cc', textDecoration: 'none', whiteSpace: 'nowrap', marginRight: '12px' }}
                                                                                    onClick={() => onClose()}
                                                                                >
                                                                                    {targetIssue.key}
                                                                                </Link>
                                                                                <span style={{ fontSize: '13px', color: 'var(--text-main)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                                                    {targetIssue.title}
                                                                                </span>
                                                                            </div>
                                                                        </div>

                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
                                                                            {PRIORITY_ICONS[targetIssue.priority] || PRIORITY_ICONS['Medium']}

                                                                            <div style={{ width: '24px', height: '24px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: 'bold' }}>
                                                                                {(targetIssue.assignee || 'A').split(' ').map(n => n[0]).join('')}
                                                                            </div>

                                                                            <div style={{ position: 'relative' }}>
                                                                                <select
                                                                                    value={targetIssue.status}
                                                                                    onChange={(e) => updateIssue(targetIssue.id, { status: e.target.value as any })}
                                                                                    style={{
                                                                                        backgroundColor: '#deebff',
                                                                                        color: '#0052cc',
                                                                                        border: 'none',
                                                                                        borderRadius: '3px',
                                                                                        padding: '2px 8px',
                                                                                        fontSize: '11px',
                                                                                        fontWeight: '700',
                                                                                        cursor: 'pointer',
                                                                                        appearance: 'none',
                                                                                        outline: 'none',
                                                                                        textAlign: 'center'
                                                                                    }}
                                                                                >
                                                                                    {Object.keys(WORKFLOW_TRANSITIONS).concat(['PASS', 'FAIL', 'BLOCKED', 'TO DO', 'NEW']).filter((v, i, a) => a.indexOf(v) === i).map(st => (
                                                                                        <option key={st} value={st}>{st.toUpperCase()}</option>
                                                                                    ))}
                                                                                </select>
                                                                                <ChevronDown size={10} color="#0052cc" style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
                                                                            </div>

                                                                            <button
                                                                                onClick={() => {
                                                                                    if (link.isIncoming) {
                                                                                        unlinkIssue(link.id, issue.key);
                                                                                    } else {
                                                                                        unlinkIssue(issue.id, link.key);
                                                                                    }
                                                                                }}
                                                                                title="Eliminar vínculo"
                                                                                style={{ background: 'none', border: 'none', color: '#de350b', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '2px' }}
                                                                            >
                                                                                <X size={14} />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })()}

                                    {/* SECCIÓN TEST COVERAGE (Automática para Historias de Usuario) */}
                                    {issue.type === 'Story' && (
                                        <div style={{ marginTop: '24px', borderTop: '1px solid var(--border)', paddingTop: '24px' }}>
                                            <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', color: 'var(--text-main)' }}>Test Coverage</h3>

                                            <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                                                <button
                                                    onClick={() => setShowCreateTestModal(true)}
                                                    style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '3px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                                                >
                                                    Add Tests <ChevronDown size={14} />
                                                </button>
                                                <div style={{ position: 'relative' }}>
                                                    <button
                                                        onClick={() => setShowExecuteMenu(!showExecuteMenu)}
                                                        style={{ backgroundColor: '#f4f5f7', border: '1px solid #dfe1e6', padding: '8px 16px', borderRadius: '3px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#42526e' }}
                                                    >
                                                        Execute <ChevronDown size={14} />
                                                    </button>

                                                    {showExecuteMenu && (
                                                        <div style={{
                                                            position: 'absolute',
                                                            top: '100%',
                                                            right: 0,
                                                            backgroundColor: 'white',
                                                            boxShadow: '0 4px 8px rgba(9, 30, 66, 0.25)',
                                                            borderRadius: '4px',
                                                            padding: '4px 0',
                                                            zIndex: 10,
                                                            minWidth: '180px',
                                                            marginTop: '4px'
                                                        }}>
                                                            <div
                                                                onClick={() => {
                                                                    setShowCreateExecutionModal({ open: true, sub: false });
                                                                    setShowExecuteMenu(false);
                                                                }}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    color: 'var(--text-main)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '8px'
                                                                }}
                                                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                            >
                                                                with Test Execution
                                                            </div>
                                                            <div
                                                                onClick={() => {
                                                                    setShowCreateExecutionModal({ open: true, sub: true });
                                                                    setShowExecuteMenu(false);
                                                                }}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    cursor: 'pointer',
                                                                    fontSize: '13px',
                                                                    color: 'var(--text-main)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '8px'
                                                                }}
                                                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                            >
                                                                with Sub-Test Execution
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                                <div>
                                                    <span style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', textTransform: 'uppercase' }}>Analysis & Scope</span>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', cursor: 'pointer' }}>
                                                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#42526e' }}>Scope:</span>
                                                        <span style={{ fontSize: '13px', color: '#42526e' }}>Version AcademyBug v1.0 Final St...</span>
                                                        <ChevronDown size={14} color="#42526e" />
                                                    </div>
                                                </div>
                                                {(() => {
                                                    const statuses = linkedTests.map(t => getLatestExecution(t.id));
                                                    let aggregate = { bg: '#dfe1e6', color: '#42526e', label: 'NO RUN' };

                                                    if (statuses.length > 0) {
                                                        if (statuses.some(s => s === 'Fail')) aggregate = { bg: '#ffebe6', color: '#de350b', label: 'FAIL' };
                                                        else if (statuses.some(s => s === 'Blocked')) aggregate = { bg: '#fffae6', color: '#ff991f', label: 'BLOCKED' };
                                                        else if (statuses.every(s => s === 'Pass')) aggregate = { bg: '#e3fcef', color: '#006644', label: 'PASS' };
                                                        else if (statuses.some(s => s === 'Pass')) aggregate = { bg: '#fffae6', color: '#ff991f', label: 'IN PROGRESS' };
                                                    }

                                                    return (
                                                        <div style={{ backgroundColor: aggregate.bg, padding: '2px 8px', borderRadius: '3px', fontWeight: '700', fontSize: '11px', color: aggregate.color }}>
                                                            {aggregate.label}
                                                        </div>
                                                    );
                                                })()}
                                            </div>

                                            {linkedTests.length > 0 ? (
                                                <div style={{ border: '1px solid var(--border)', borderRadius: '4px', overflow: 'hidden' }}>
                                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                                                        <thead>
                                                            <tr style={{ backgroundColor: '#f4f5f7', textAlign: 'left', borderBottom: '1px solid var(--border)', color: '#6b778c' }}>
                                                                <th style={{ padding: '10px 12px', fontWeight: '600' }}>Status</th>
                                                                <th style={{ padding: '10px 12px', fontWeight: '600' }}>Key</th>
                                                                <th style={{ padding: '10px 12px', fontWeight: '600' }}>Summary</th>
                                                                <th style={{ padding: '10px 12px', fontWeight: '600' }}>Test Status</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {linkedTests.map(test => {
                                                                const status = getLatestExecution(test.id);
                                                                const badge = getStatusBadge(status);
                                                                return (
                                                                    <tr key={test.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                                        <td style={{ padding: '10px 12px' }}>
                                                                            <span style={{ color: '#0052cc', fontWeight: '700', fontSize: '11px' }}>{test.status.toUpperCase()}</span>
                                                                        </td>
                                                                        <td style={{ padding: '10px 12px' }}>
                                                                            <Link
                                                                                href={`/issue/${test.key}`}
                                                                                target="_blank"
                                                                                style={{ color: '#0052cc', textDecoration: 'none', fontWeight: '600' }}
                                                                                onClick={(e) => {
                                                                                    if (!isFullPage) {
                                                                                        e.preventDefault();
                                                                                        onClose();
                                                                                        window.location.href = `/issue/${test.key}`;
                                                                                    }
                                                                                }}
                                                                            >
                                                                                {test.key}
                                                                            </Link>
                                                                        </td>
                                                                        <td style={{ padding: '10px 12px', color: '#172b4d' }}>{test.title}</td>
                                                                        <td style={{ padding: '10px 12px' }}>
                                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                                                <div style={{ width: '16px', height: '16px', backgroundColor: badge.bg, borderRadius: '2px', border: `1px solid ${badge.bg}` }}></div>
                                                                                <span style={{ fontWeight: '700', fontSize: '11px', color: badge.color }}>{badge.label}</span>
                                                                            </div>
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            ) : (
                                                <div style={{ padding: '32px', textAlign: 'center', border: '1px dashed var(--border)', borderRadius: '4px', backgroundColor: '#fafbfc' }}>
                                                    <p style={{ fontSize: '14px', color: '#6b778c' }}>No se han encontrado casos de prueba vinculados a esta Historia de Usuario.</p>
                                                    <button
                                                        onClick={() => setShowCreateTestModal(true)}
                                                        style={{ marginTop: '12px', backgroundColor: 'transparent', color: '#0052cc', border: 'none', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }}
                                                    >
                                                        + Crear primer caso de prueba
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {issue.type === 'Test Execution' && (
                                    <div style={{ marginTop: '32px' }}>
                                        {(() => {
                                            const linkedTSKey = issue.links?.find(l => l.targetKey.startsWith('TS-'))?.targetKey || `TS-${issue.key.split('-')[1]}`;
                                            const setTests = issues.filter(i => i.linkedSetKey === linkedTSKey);
                                            const results = issue.testResults || {};

                                            // Stats calculation
                                            const stats = setTests.reduce((acc, test) => {
                                                const status = results[test.key]?.status || 'TO DO';
                                                acc[status] = (acc[status] || 0) + 1;
                                                return acc;
                                            }, {} as Record<string, number>);

                                            const total = setTests.length;
                                            const getPercent = (count: number) => total > 0 ? (count / total) * 100 : 0;

                                            const handleStatusCycle = (testKey: string) => {
                                                const currentStatus = results[testKey]?.status || 'TO DO';
                                                const statuses = ['TO DO', 'PASS', 'FAIL', 'BLOCKED'];
                                                const nextIndex = (statuses.indexOf(currentStatus) + 1) % statuses.length;
                                                updateTestResult(issue.id, testKey, statuses[nextIndex]);
                                            };

                                            const getResultColor = (status: string) => {
                                                switch (status) {
                                                    case 'PASS': return { bg: '#e3fcef', text: '#006644' };
                                                    case 'FAIL': return { bg: '#ffebe6', text: '#bf2600' };
                                                    case 'BLOCKED': return { bg: '#eae6ff', text: '#403294' };
                                                    default: return { bg: '#dfe1e6', text: '#42526e' };
                                                }
                                            };

                                            return (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                        <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#172b4d' }}>Tests</h3>
                                                        <div style={{ display: 'flex', gap: '8px' }}>
                                                            <button style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                                Add Tests <ChevronDown size={14} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div style={{ marginBottom: '10px' }}>
                                                        <div style={{ fontSize: '16px', fontWeight: '700', marginBottom: '8px' }}>Overall Execution Status</div>
                                                        <div style={{ height: '20px', width: '100%', backgroundColor: '#dfe1e6', borderRadius: '4px', overflow: 'hidden', display: 'flex' }}>
                                                            <div style={{ width: `${getPercent(stats['PASS'] || 0)}%`, height: '100%', backgroundColor: '#36b37e', transition: 'width 0.3s ease' }}></div>
                                                            <div style={{ width: `${getPercent(stats['FAIL'] || 0)}%`, height: '100%', backgroundColor: '#ff5630', transition: 'width 0.3s ease' }}></div>
                                                            <div style={{ width: `${getPercent(stats['BLOCKED'] || 0)}%`, height: '100%', backgroundColor: '#6554c0', transition: 'width 0.3s ease' }}></div>
                                                        </div>
                                                        <div style={{ display: 'flex', gap: '16px', marginTop: '8px', flexWrap: 'wrap' }}>
                                                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#006644' }}>{stats['PASS'] || 0} PASS</div>
                                                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#bf2600' }}>{stats['FAIL'] || 0} FAIL</div>
                                                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#403294' }}>{stats['BLOCKED'] || 0} BLOCKED</div>
                                                            <div style={{ fontSize: '14px', fontWeight: '600', color: '#42526e' }}>{stats['TO DO'] || (total - (stats['PASS'] || 0) - (stats['FAIL'] || 0) - (stats['BLOCKED'] || 0))} TO DO</div>
                                                            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '14px', fontWeight: '700' }}>TOTAL TESTS: {total}</div>
                                                        </div>
                                                    </div>

                                                    <div style={{ border: '1px solid #dfe1e6', borderRadius: '4px', overflow: 'hidden' }}>
                                                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                                            <thead>
                                                                <tr style={{ backgroundColor: '#f4f5f7', borderBottom: '1px solid #dfe1e6' }}>
                                                                    <th style={{ padding: '12px', width: '40px' }}><input type="checkbox" /></th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Rank</th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Key</th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Summary</th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Test Type</th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Defectos</th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Status</th>
                                                                    <th style={{ padding: '12px', fontSize: '11px', fontWeight: '700', color: '#6b778c' }}>Actions</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {setTests.length === 0 ? (
                                                                    <tr>
                                                                        <td colSpan={6} style={{ padding: '24px', textAlign: 'center', backgroundColor: 'white' }}>
                                                                            <p style={{ fontSize: '14px', fontStyle: 'italic', color: 'var(--text-subtle)' }}>No se han encontrado casos de prueba vinculados a este set ({linkedTSKey}).</p>
                                                                        </td>
                                                                    </tr>
                                                                ) : (
                                                                    setTests.map((test, idx) => {
                                                                        const testStatus = results[test.key]?.status || 'TO DO';
                                                                        const colors = getResultColor(testStatus);

                                                                        return (
                                                                            <tr key={test.id} style={{ borderBottom: '1px solid #dfe1e6', backgroundColor: 'white' }}>
                                                                                <td style={{ padding: '12px' }}><input type="checkbox" /></td>
                                                                                <td style={{ padding: '12px', fontSize: '14px' }}>{idx + 1}</td>
                                                                                <td style={{ padding: '12px', fontSize: '14px' }}>
                                                                                    <Link href={`/issue/${test.key}`} target="_blank" style={{ color: '#0052cc', fontWeight: '600', textDecoration: 'none' }}>{test.key}</Link>
                                                                                </td>
                                                                                <td style={{ padding: '12px', fontSize: '14px' }}>{test.title}</td>
                                                                                <td style={{ padding: '12px', fontSize: '14px', color: '#6b778c' }}>{test.testType || 'Manual'}</td>
                                                                                <td style={{ padding: '12px', fontSize: '14px' }}>
                                                                                    {(() => {
                                                                                        const defectsCount = issues.filter(i =>
                                                                                            i.type === 'Bug' &&
                                                                                            (i.links || []).some(l => l.targetKey === test.key)
                                                                                        ).length;
                                                                                        return defectsCount > 0 ? (
                                                                                            <span style={{ backgroundColor: '#ffebe6', color: '#bf2600', padding: '2px 6px', borderRadius: '3px', fontWeight: '700', fontSize: '12px' }}>
                                                                                                {defectsCount}
                                                                                            </span>
                                                                                        ) : (
                                                                                            <span style={{ color: '#6b778c' }}>0</span>
                                                                                        );
                                                                                    })()}
                                                                                </td>
                                                                                <td style={{ padding: '12px' }}>
                                                                                    <div
                                                                                        onClick={() => handleStatusCycle(test.key)}
                                                                                        style={{
                                                                                            backgroundColor: colors.bg,
                                                                                            color: colors.text,
                                                                                            padding: '2px 8px',
                                                                                            borderRadius: '4px',
                                                                                            fontSize: '11px',
                                                                                            fontWeight: '700',
                                                                                            width: 'fit-content',
                                                                                            cursor: 'pointer',
                                                                                            userSelect: 'none',
                                                                                            transition: 'transform 0.1s'
                                                                                        }}
                                                                                        onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.95)')}
                                                                                        onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                                                                                    >
                                                                                        {testStatus}
                                                                                    </div>
                                                                                </td>
                                                                                <td style={{ padding: '12px' }}>
                                                                                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                                                                        <button
                                                                                            onClick={() => {
                                                                                                const existingResult = issue.testResults?.[test.key];
                                                                                                if (existingResult?.stepResults && existingResult.stepResults.length > 0) {
                                                                                                    setCurrentRunResults(existingResult.stepResults);
                                                                                                } else {
                                                                                                    setCurrentRunResults((test.testSteps || []).map(() => ({ status: 'TODO' })));
                                                                                                }
                                                                                                setExecutionStartedOn(new Date().toLocaleString());
                                                                                                setExecutionFinishedOn(null);
                                                                                                setExecutingTestKey(test.key);
                                                                                                setIsExecuting(true);
                                                                                                setExecutionTimer(0);
                                                                                                setIsTimerRunning(true);
                                                                                            }}
                                                                                            style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 0 }}
                                                                                            title="Ejecutar test"
                                                                                        >
                                                                                            <Play size={18} fill="#42526e" color="#42526e" />
                                                                                        </button>
                                                                                        <MoreHorizontal size={16} color="#6b778c" style={{ cursor: 'pointer' }} />
                                                                                    </div>
                                                                                </td>
                                                                            </tr>
                                                                        );
                                                                    })
                                                                )}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div style={{ flex: 1, padding: '24px', backgroundColor: '#fafbfc' }}>
                        <div style={{ marginBottom: '24px' }}>
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>ESTADO</label>

                                <div style={{ display: 'flex', gap: '8px', position: 'relative' }}>
                                    <div style={{ position: 'relative', flex: 1 }}>
                                        <button
                                            onClick={() => setShowStatusDropdown(!showStatusDropdown)}
                                            style={{
                                                width: '100%',
                                                padding: '8px 12px',
                                                borderRadius: '4px',
                                                border: 'none',
                                                backgroundColor: getStatusColor(issue.status),
                                                color: getStatusTextColor(issue.status),
                                                fontWeight: '600',
                                                fontSize: '14px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                justifyContent: 'space-between',
                                                alignItems: 'center',
                                                transition: 'background-color 0.2s',
                                                textAlign: 'left'
                                            }}
                                        >
                                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{issue.status.toUpperCase()}</span>
                                            <ChevronDown size={16} />
                                        </button>

                                        {showStatusDropdown && (
                                            <div style={{
                                                position: 'absolute',
                                                top: '100%',
                                                left: 0,
                                                width: '300px', // Wider to accommodate transition text
                                                backgroundColor: 'white',
                                                boxShadow: '0 4px 8px -2px rgba(9, 30, 66, 0.25), 0 0 1px rgba(9, 30, 66, 0.31)',
                                                borderRadius: '4px',
                                                zIndex: 100,
                                                marginTop: '4px',
                                                padding: '4px 0'
                                            }}>
                                                <div style={{ padding: '8px 16px', borderBottom: '1px solid #dfe1e6', fontSize: '11px', fontWeight: '700', color: '#6b778c', textTransform: 'uppercase' }}>
                                                    Transiciones disponibles
                                                </div>
                                                {(() => {
                                                    let transitions = WORKFLOW_TRANSITIONS[issue.status] || [];
                                                    // Fallback for Test issues in 'To Do' (if auto-migration hasn't finished)
                                                    if (issue.type === 'Test' && issue.status === 'To Do') {
                                                        transitions = [{ label: 'Executed', to: 'ALL DONE' }, { label: 'Done', to: 'READY' }];
                                                    }

                                                    if (transitions.length > 0) {
                                                        return transitions.map((transition, idx) => (
                                                            <div
                                                                key={idx}
                                                                onClick={() => {
                                                                    updateIssue(issue.id, { status: transition.to });
                                                                    setShowStatusDropdown(false);
                                                                }}
                                                                style={{
                                                                    padding: '8px 16px',
                                                                    cursor: 'pointer',
                                                                    display: 'flex',
                                                                    justifyContent: 'space-between',
                                                                    alignItems: 'center',
                                                                    fontSize: '14px',
                                                                    color: '#172b4d'
                                                                }}
                                                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                                                            >
                                                                <span>{transition.label}</span>
                                                                <span style={{
                                                                    backgroundColor: getStatusColor(transition.to),
                                                                    color: getStatusTextColor(transition.to),
                                                                    padding: '2px 6px',
                                                                    borderRadius: '3px',
                                                                    fontSize: '11px',
                                                                    fontWeight: '700'
                                                                }}>
                                                                    {transition.to}
                                                                </span>
                                                            </div>
                                                        ));
                                                    }
                                                    return (
                                                        <div style={{ padding: '8px 16px', fontSize: '13px', color: '#6b778c', fontStyle: 'italic' }}>
                                                            No hay transiciones definidas desde {issue.status}
                                                        </div>
                                                    );
                                                })()}

                                                {/* Legacy/All Statuses Fallback link (optional) */}
                                                <div style={{ borderTop: '1px solid #dfe1e6', marginTop: '4px', padding: '8px 0' }}>
                                                    <div
                                                        onClick={() => setShowWorkflowModal(true)}
                                                        style={{ padding: '8px 16px', cursor: 'pointer', fontSize: '13px', color: '#0052cc', fontWeight: '500' }}
                                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'white')}
                                                    >
                                                        Ver flujo de trabajo
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        className="lightning-btn"
                                        style={{
                                            width: '40px',
                                            backgroundColor: 'white',
                                            border: '1px solid #dfe1e6',
                                            borderRadius: '4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            cursor: 'pointer'
                                        }}
                                        onClick={() => {
                                            // Quick action: Advance to next status if possible
                                            const transitions = WORKFLOW_TRANSITIONS[issue.status];
                                            if (transitions && transitions.length > 0) {
                                                updateIssue(issue.id, { status: transitions[0].to });
                                            }
                                        }}
                                        title="Avanzar estado rápido"
                                    >
                                        <Zap size={18} color="#42526e" fill={['Flash', 'Zap'].includes('Zap') ? "transparent" : "#42526e"} />
                                    </button>
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>RESPONSABLE</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{issue.assignee.split(' ').map(n => n[0]).join('')}</div>
                                        <select value={issue.assignee} onChange={(e) => updateIssue(issue.id, { assignee: e.target.value })} style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}>
                                            {users.map(u => <option key={u} value={u}>{u}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>PRIORIDAD</label>
                                    <select value={issue.priority} onChange={(e) => updateIssue(issue.id, { priority: e.target.value as any })} style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '4px', borderRadius: '4px' }}>
                                        {[
                                            { val: 'Highest', label: 'Highest' },
                                            { val: 'High', label: 'High' },
                                            { val: 'Medium', label: 'Medium' },
                                            { val: 'Low', label: 'Low' },
                                            { val: 'Lowest', label: 'Lowest' }
                                        ].map(p => <option key={p.val} value={p.val}>{p.label}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>AUTOMATION</label>
                                    <select value={issue.automation || 'None'} onChange={(e) => updateIssue(issue.id, { automation: e.target.value })} style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '4px', borderRadius: '4px', width: '100%' }}>
                                        <option value="None">None</option>
                                        <option value="Manual">Manual</option>
                                        <option value="Automated">Automated</option>
                                    </select>
                                </div>

                                {issue.type === 'Bug' && (
                                    <>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>TIPO DE BUG</label>
                                            <select value={issue.bugType || 'None'} onChange={(e) => updateIssue(issue.id, { bugType: e.target.value })} style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '4px', borderRadius: '4px', width: '100%' }}>
                                                <option value="None">None</option>
                                                <option value="Visual">Visual</option>
                                                <option value="Funcional">Funcional</option>
                                                <option value="Performance">Performance</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>FRECUENCIA</label>
                                            <select value={issue.frequency || 'None'} onChange={(e) => updateIssue(issue.id, { frequency: e.target.value })} style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '4px', borderRadius: '4px', width: '100%' }}>
                                                <option value="None">None</option>
                                                <option value="Siempre">Siempre</option>
                                                <option value="Ocasionalmente">Ocasionalmente</option>
                                                <option value="Raramente">Raramente</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>SEVERIDAD</label>
                                            <select value={issue.severity || 'None'} onChange={(e) => updateIssue(issue.id, { severity: e.target.value })} style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', cursor: 'pointer', padding: '4px', borderRadius: '4px', width: '100%' }}>
                                                <option value="None">None</option>
                                                <option value="Crítica">Crítica</option>
                                                <option value="Mayor">Mayor</option>
                                                <option value="Menor">Menor</option>
                                                <option value="Trivial">Trivial</option>
                                            </select>
                                        </div>
                                    </>
                                )}
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>LABELS</label>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                        {(issue.labels || []).length === 0 ? (
                                            <span
                                                onClick={() => {
                                                    const label = prompt('Añadir etiqueta:');
                                                    if (label) updateIssue(issue.id, { labels: [...(issue.labels || []), label] });
                                                }}
                                                style={{ fontSize: '13px', color: '#0052cc', cursor: 'pointer', textDecoration: 'underline' }}
                                            >
                                                None
                                            </span>
                                        ) : (
                                            <>
                                                {(issue.labels || []).map((label, idx) => (
                                                    <span
                                                        key={idx}
                                                        style={{
                                                            backgroundColor: '#deebff',
                                                            color: '#0747a6',
                                                            padding: '2px 8px',
                                                            borderRadius: '3px',
                                                            fontSize: '12px',
                                                            fontWeight: '600',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '4px'
                                                        }}
                                                    >
                                                        {label}
                                                        <span
                                                            onClick={() => updateIssue(issue.id, { labels: issue.labels?.filter((_, i) => i !== idx) })}
                                                            style={{ cursor: 'pointer', fontSize: '14px' }}
                                                        >
                                                            ×
                                                        </span>
                                                    </span>
                                                ))}
                                                <span
                                                    onClick={() => {
                                                        const label = prompt('Añadir etiqueta:');
                                                        if (label) updateIssue(issue.id, { labels: [...(issue.labels || []), label] });
                                                    }}
                                                    style={{ fontSize: '12px', color: '#0052cc', cursor: 'pointer', fontWeight: '600' }}
                                                >
                                                    +
                                                </span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>SPRINT</label>
                                    <input
                                        type="text"
                                        value={issue.sprint || 'None'}
                                        onChange={(e) => updateIssue(issue.id, { sprint: e.target.value })}
                                        style={{ border: 'none', background: 'none', fontSize: '14px', fontWeight: '500', width: '100%', outline: 'none' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>REPORTER</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#f4f5f7', color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>{issue.reporter?.split(' ').map(n => n[0]).join('') || 'U'}</div>
                                        <span style={{ fontSize: '14px', fontWeight: '500' }}>{issue.reporter || 'Unassigned'}</span>
                                    </div>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>STORY POINTS</label>
                                    <input type="number" min="0" value={issue.storyPoints === undefined ? '' : issue.storyPoints} onChange={(e) => { const val = e.target.value; updateIssue(issue.id, { storyPoints: val === '' ? undefined : parseInt(val) }); }} placeholder="0" style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid var(--border)', fontSize: '14px', width: '80px' }} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '8px' }}>FECHA DE CREACIÓN</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-subtle)' }}><Calendar size={14} /> {new Date(issue.createdAt).toLocaleDateString()}</div>
                                </div>
                            </div>

                            {/* Acciones */}
                            <div style={{ marginTop: '32px', borderTop: '1px solid #dfe1e6', paddingTop: '24px' }}>
                                <label style={{ display: 'block', fontSize: '12px', fontWeight: '700', color: 'var(--text-subtle)', marginBottom: '12px' }}>ACCIONES</label>
                                <button
                                    onClick={() => {
                                        if (confirm(`¿Estás seguro de que deseas eliminar ${issue.key}? Esta acción no se puede deshacer.`)) {
                                            deleteIssue(issue.id);
                                            onClose();
                                            if (isFullPage) window.location.href = '/';
                                        }
                                    }}
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        borderRadius: '4px',
                                        border: '1px solid #de350b',
                                        backgroundColor: 'white',
                                        color: '#de350b',
                                        fontWeight: '600',
                                        fontSize: '13px',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '8px',
                                        transition: 'all 0.2s'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.backgroundColor = '#de350b';
                                        e.currentTarget.style.color = 'white';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.backgroundColor = 'white';
                                        e.currentTarget.style.color = '#de350b';
                                    }}
                                >
                                    <Trash2 size={14} /> Eliminar Incidencia
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {showCreateTestModal && (
                    <CreateTestModal onClose={() => setShowCreateTestModal(false)} parentIssueKey={issue.key} />
                )}

                {issueModalConfig.open && (
                    <IssueModal
                        onClose={() => setIssueModalConfig({ ...issueModalConfig, open: false })}
                        initialType={issueModalConfig.initialType}
                        initialTitle={issueModalConfig.initialTitle}
                        initialDescription={issueModalConfig.initialDescription}
                        initialLinkedIssueKeys={issueModalConfig.initialLinkedIssueKeys}
                        initialLinkType={issueModalConfig.initialLinkType}
                        initialExpected={issueModalConfig.initialExpected}
                        initialActual={issueModalConfig.initialActual}
                        initialPostCondition={issueModalConfig.initialPostCondition}
                        onCreated={(newIssue) => {
                            if (issueModalConfig.initialType === 'Precondition') {
                                const currentKeys = issue.linkedPreconditionKeys || [];
                                if (issue.linkedPreconditionKey && !currentKeys.includes(issue.linkedPreconditionKey)) {
                                    currentKeys.unshift(issue.linkedPreconditionKey);
                                }
                                updateIssue(issue.id, {
                                    linkedPreconditionKeys: [...currentKeys, newIssue.key],
                                    linkedPreconditionKey: undefined // Migrate legacy to new array
                                });
                            }
                        }}
                    />
                )}

                {showCreateTestSetModal && (
                    <IssueModal
                        onClose={() => setShowCreateTestSetModal(false)}
                        initialType="Test Set"
                        onCreated={(newSet) => {
                            updateIssue(issue.id, { linkedSetKey: newSet.key });
                        }}
                    />
                )}

                {/* Workflow Diagram Modal */}
                {showWorkflowModal && (
                    <div className="modal-overlay" style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: 'rgba(9, 30, 66, 0.54)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center', zIndex: 1200,
                        backdropFilter: 'blur(2px)'
                    }}>
                        <div className="modal-content fade-in" style={{
                            backgroundColor: 'white', width: '900px', maxWidth: '95vw',
                            borderRadius: '8px', boxShadow: '0 20px 66px -20px rgba(9, 30, 66, 0.8)',
                            display: 'flex', flexDirection: 'column', height: '80vh'
                        }}>
                            <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #dfe1e6' }}>
                                <div>
                                    <h2 style={{ fontSize: '20px', fontWeight: '500', color: '#172b4d' }}>Flujo de trabajo de {issue.type}</h2>
                                    <div style={{ display: 'flex', gap: '24px', marginTop: '8px', fontSize: '12px' }}>
                                        <div>
                                            <span style={{ color: '#6b778c', fontWeight: '600' }}>Estado actual</span>
                                            <div style={{ marginTop: '4px' }}>
                                                <span style={{ border: '1px solid #dfe1e6', borderRadius: '3px', padding: '2px 6px', fontSize: '11px', fontWeight: '700', color: '#42526e', textTransform: 'uppercase' }}>
                                                    {issue.status}
                                                </span>
                                            </div>
                                        </div>
                                        <div>
                                            <span style={{ color: '#6b778c', fontWeight: '600' }}>Esta actividad se puede mover a</span>
                                            <div style={{ marginTop: '4px', display: 'flex', gap: '4px' }}>
                                                {(WORKFLOW_TRANSITIONS[issue.status] || []).map((t, idx) => (
                                                    <span key={idx} style={{ border: '1px solid #dfe1e6', borderRadius: '3px', padding: '2px 6px', fontSize: '11px', fontWeight: '700', color: '#0052cc', textTransform: 'uppercase' }}>
                                                        {t.to}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => setShowWorkflowModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#42526e' }}>
                                    <X size={24} />
                                </button>
                            </div>
                            <div style={{ flex: 1, overflow: 'hidden', padding: '0', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#f4f5f7' }}>
                                <WorkflowDiagram issueType={issue.type} />
                            </div>
                            <div style={{ padding: '16px 24px', borderTop: '1px solid #dfe1e6', display: 'flex', justifyContent: 'flex-end' }}>
                                <button onClick={() => setShowWorkflowModal(false)} style={{ padding: '8px 16px', border: '1px solid #dfe1e6', borderRadius: '4px', background: 'white', cursor: 'pointer', fontWeight: '600', color: '#42526e' }}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                )}
                {showCreateTestModal && (() => {
                    // Si estamos en un Test Set, buscamos si hay una Story vinculada para pasarla como parent
                    let parentKey = issue.key;
                    if (issue.type === 'Test Set') {
                        const storyLink = (issue.links || []).find(l => l.targetKey.startsWith('HU-') || l.targetKey.startsWith('PROJ-'));
                        if (storyLink) parentKey = storyLink.targetKey;
                    }

                    return (
                        <CreateTestModal
                            parentIssueKey={parentKey}
                            initialLinkedSetKey={issue.type === 'Test Set' ? issue.key : undefined}
                            onClose={() => setShowCreateTestModal(false)}
                        />
                    );
                })()}
                {showCreateTestSetModal && (
                    <IssueModal
                        onClose={() => setShowCreateTestSetModal(false)}
                        initialType="Test Set"
                        initialLinkedIssueKeys={[issue.key]}
                    />
                )}

                {/* Issue Modal for creating defects */}
                {issueModalConfig.open && (
                    <IssueModal
                        onClose={() => setIssueModalConfig(prev => ({ ...prev, open: false }))}
                        initialType={issueModalConfig.initialType}
                        initialTitle={issueModalConfig.initialTitle}
                        initialDescription={issueModalConfig.initialDescription}
                        initialLinkedIssueKeys={issueModalConfig.initialLinkedIssueKeys}
                        initialLinkType={issueModalConfig.initialLinkType}
                        onCreated={(newIssue) => {
                            if (issueModalConfig.stepIdx !== undefined) {
                                // Logic to link created defect back to the test run results
                                const newResults = [...currentRunResults];
                                const currentDefects = newResults[issueModalConfig.stepIdx]?.defects || [];
                                newResults[issueModalConfig.stepIdx] = {
                                    ...newResults[issueModalConfig.stepIdx],
                                    defects: Array.from(new Set([...currentDefects, newIssue.key]))
                                };
                                setCurrentRunResults(newResults);
                            }
                        }}
                    />
                )}

                {/* Xray Test Player Overlay */}
                {isExecuting && executingTestKey && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        backgroundColor: '#f4f5f7', zIndex: 2000, display: 'flex', flexDirection: 'column'
                    }}>
                        {(() => {
                            const activeTest = issues.find(i => i.key === executingTestKey);
                            if (!activeTest) return null;

                            return (
                                <>
                                    {/* Header */}
                                    <div style={{ backgroundColor: 'white', borderBottom: '1px solid #dfe1e6', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {TYPE_ICONS['Test']}
                                                <span style={{ fontSize: '14px', fontWeight: '700', color: '#6b778c' }}>{activeTest.key}</span>
                                            </div>
                                            <h2 style={{ fontSize: '18px', fontWeight: '500', color: '#172b4d', margin: 0 }}>{activeTest.title}</h2>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#42526e', fontSize: '14px', fontWeight: '600' }}>
                                                <Calendar size={16} />
                                                {formatTime(executionTimer)}
                                            </div>
                                            <div style={{ display: 'flex', gap: '8px' }}>
                                                <button
                                                    onClick={() => {
                                                        setIsExecuting(false);
                                                        setIsTimerRunning(false);
                                                    }}
                                                    style={{ backgroundColor: '#deebff', color: '#0052cc', border: 'none', padding: '8px 16px', borderRadius: '3px', fontWeight: '600', cursor: 'pointer' }}
                                                >
                                                    Back to Test Execution
                                                </button>
                                                <button
                                                    style={{ backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '3px', fontWeight: '600', cursor: 'pointer' }}
                                                    onClick={() => {
                                                        // Guardar resultados
                                                        const finalStatus = currentRunResults.some(r => r.status === 'Fail') ? 'FAIL' :
                                                            currentRunResults.some(r => r.status === 'Blocked') ? 'BLOCKED' :
                                                                currentRunResults.every(r => r.status === 'Pass') ? 'PASS' : 'TODO';
                                                        const now = new Date().toLocaleString();
                                                        updateTestResult(issue.id, activeTest.key, finalStatus, currentRunResults, executionStartedOn || undefined, now, 'Tester Principal');
                                                        setIsExecuting(false);
                                                        setIsTimerRunning(false);
                                                        setExpandedStepTabs({});
                                                        setExecutionStartedOn(null);
                                                        setExecutionFinishedOn(null);
                                                    }}
                                                >
                                                    Save Results
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Sub-Header Metadata */}
                                    <div style={{ backgroundColor: 'white', borderBottom: '1px solid #dfe1e6', padding: '16px 24px', display: 'grid', gridTemplateColumns: '1fr 2fr 1fr', gap: '40px' }}>
                                        {/* Execution Status Column */}
                                        <div>
                                            <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>Execution Status</div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                {(() => {
                                                    const finalStatus = currentRunResults.some(r => r.status === 'Fail') ? 'FAIL' :
                                                        currentRunResults.some(r => r.status === 'Blocked') ? 'BLOCKED' :
                                                            currentRunResults.every(r => r.status === 'Pass') ? 'PASS' : 'TODO';
                                                    return (
                                                        <>
                                                            <div style={{
                                                                width: '16px', height: '16px', borderRadius: '2px',
                                                                backgroundColor: finalStatus === 'PASS' ? '#36b37e' : (finalStatus === 'FAIL' ? '#ff5630' : (finalStatus === 'BLOCKED' ? '#ffab00' : '#a5adba'))
                                                            }}></div>
                                                            <span style={{ fontSize: '13px', fontWeight: '700', color: '#172b4d' }}>{finalStatus}</span>
                                                            <div style={{ marginLeft: '12px', display: 'flex', gap: '4px' }}>
                                                                <div style={{ width: '12px', height: '12px', backgroundColor: '#36b37e', borderRadius: '2px', opacity: finalStatus === 'PASS' ? 1 : 0.4 }}></div>
                                                                <div style={{ width: '12px', height: '12px', backgroundColor: '#ffab00', borderRadius: '2px', opacity: finalStatus === 'BLOCKED' ? 1 : 0.4 }}></div>
                                                                <div style={{ width: '12px', height: '12px', backgroundColor: '#ff5630', borderRadius: '2px', opacity: finalStatus === 'FAIL' ? 1 : 0.4 }}></div>
                                                            </div>
                                                        </>
                                                    );
                                                })()}
                                            </div>
                                        </div>

                                        {/* Times Column */}
                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                                            <div>
                                                <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '4px' }}>Started On</div>
                                                <div style={{ fontSize: '13px', color: '#172b4d' }}>{executionStartedOn || issue.testResults?.[activeTest.key]?.startedOn || '-'}</div>
                                                <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginTop: '12px', marginBottom: '4px' }}>Finished On</div>
                                                <div style={{ fontSize: '13px', color: '#172b4d' }}>{executionFinishedOn || issue.testResults?.[activeTest.key]?.timestamp || '-'}</div>
                                            </div>
                                        </div>

                                        {/* People Column */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: '12px' }}>
                                            <div>
                                                <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '4px' }}>Assignee</div>
                                                <div style={{ fontSize: '13px', color: '#0052cc', cursor: 'pointer' }}>{issue.assignee || 'Tester Principal'}</div>
                                                <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginTop: '12px', marginBottom: '4px' }}>Executed By</div>
                                                <div style={{ fontSize: '13px', color: '#172b4d' }}>{issue.testResults?.[activeTest.key]?.executedBy || '-'}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content Area */}
                                    <div style={{ flex: 1, padding: '24px', overflowY: 'auto' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                            {(activeTest.testSteps || []).map((step, idx) => (
                                                <div key={idx} style={{
                                                    display: 'flex',
                                                    backgroundColor: 'white',
                                                    borderRadius: '4px',
                                                    border: '1px solid #dfe1e6',
                                                    zIndex: activeDefectDropdownIdx === idx ? 100 : 1,
                                                    position: 'relative'
                                                }}>
                                                    {/* Rank / Index Column */}
                                                    <div style={{
                                                        width: '40px',
                                                        backgroundColor: currentRunResults[idx]?.status === 'Pass' ? '#36b37e' : (currentRunResults[idx]?.status === 'Fail' ? '#ff5630' : (currentRunResults[idx]?.status === 'Blocked' ? '#ffab00' : '#f4f5f7')),
                                                        display: 'flex',
                                                        justifyContent: 'center',
                                                        paddingTop: '16px',
                                                        fontSize: '14px',
                                                        fontWeight: '700',
                                                        color: (currentRunResults[idx]?.status === 'Pass' || currentRunResults[idx]?.status === 'Fail' || currentRunResults[idx]?.status === 'Blocked') ? 'white' : '#42526e',
                                                        borderRight: '1px solid #dfe1e6',
                                                        transition: 'background-color 0.2s',
                                                        borderTopLeftRadius: '3px',
                                                        borderBottomLeftRadius: '3px'
                                                    }}>
                                                        {idx + 1}
                                                    </div>

                                                    {/* Main Step Content */}
                                                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                        {/* Top Half: Action & Expected */}
                                                        <div style={{ display: 'flex', borderBottom: '1px solid #f4f5f7' }}>
                                                            <div style={{ flex: 1, padding: '16px', borderRight: '1px solid #f4f5f7' }}>
                                                                <div style={{ fontSize: '12px', fontWeight: '700', color: '#172b4d', marginBottom: '8px' }}>Action</div>
                                                                <div style={{ fontSize: '14px', color: '#172b4d' }}>{step.action}</div>
                                                            </div>
                                                            <div style={{ flex: 1, padding: '16px' }}>
                                                                <div style={{ fontSize: '12px', fontWeight: '700', color: '#172b4d', marginBottom: '8px' }}>Expected Result</div>
                                                                <div style={{ fontSize: '14px', color: '#172b4d' }}>{step.expected}</div>
                                                            </div>
                                                        </div>

                                                        {/* Bottom Half: Controls */}
                                                        <div style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            backgroundColor: '#fafbfc',
                                                        }}>
                                                            <div style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                padding: '12px 16px',
                                                                justifyContent: 'space-between',
                                                                flexWrap: 'wrap',
                                                                gap: '24px'
                                                            }}>
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                                                    <div
                                                                        onClick={() => setExpandedStepTabs(prev => ({ ...prev, [idx]: prev[idx] === 'actual' ? null : 'actual' }))}
                                                                        style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b778c', cursor: 'pointer', borderBottom: expandedStepTabs[idx] === 'actual' ? '2px solid #0052cc' : 'none', paddingBottom: '2px' }}
                                                                    >
                                                                        <span style={{ fontSize: '12px', color: '#6b778c' }}>Actual Result</span>
                                                                        <ChevronDown size={14} style={{ transform: expandedStepTabs[idx] === 'actual' ? 'rotate(180deg)' : 'none' }} />
                                                                    </div>
                                                                    <div
                                                                        onClick={() => setExpandedStepTabs(prev => ({ ...prev, [idx]: prev[idx] === 'comment' ? null : 'comment' }))}
                                                                        style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b778c', cursor: 'pointer', borderBottom: expandedStepTabs[idx] === 'comment' ? '2px solid #0052cc' : 'none', paddingBottom: '2px' }}
                                                                    >
                                                                        <span style={{ fontSize: '12px', color: '#6b778c' }}>Comment</span>
                                                                        <Pencil size={12} />
                                                                    </div>
                                                                    <div
                                                                        style={{ position: 'relative' }}
                                                                    >
                                                                        <div
                                                                            onClick={() => setActiveDefectDropdownIdx(activeDefectDropdownIdx === idx ? null : idx)}
                                                                            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b778c', cursor: 'pointer', borderBottom: expandedStepTabs[idx] === 'defects' ? '2px solid #0052cc' : 'none', paddingBottom: '2px' }}
                                                                        >
                                                                            <span style={{ fontSize: '12px', color: '#6b778c' }}>Defects</span>
                                                                            <PlusCircle size={14} color="#0052cc" />
                                                                        </div>
                                                                        {activeDefectDropdownIdx === idx && (
                                                                            <div style={{
                                                                                position: 'absolute',
                                                                                top: '100%',
                                                                                left: 0,
                                                                                backgroundColor: 'white',
                                                                                boxShadow: '0 4px 8px -2px rgba(9, 30, 66, 0.25), 0 0 1px rgba(9, 30, 66, 0.31)',
                                                                                borderRadius: '3px',
                                                                                padding: '4px 0',
                                                                                zIndex: 2100,
                                                                                minWidth: '160px',
                                                                                marginTop: '4px'
                                                                            }}>
                                                                                {[
                                                                                    {
                                                                                        label: 'Create Defect',
                                                                                        action: () => {
                                                                                            const currentStep = activeTest.testSteps?.[idx];
                                                                                            const result = currentRunResults[idx];
                                                                                            const bugDetails = result?.actualResult || result?.comment || '';

                                                                                            const linkedStory = issues.find(i =>
                                                                                                i.type === 'Story' && (
                                                                                                    (i.links || []).some(l => l.targetKey === issue.key) ||
                                                                                                    (issue.links || []).some(l => l.targetKey === i.key)
                                                                                                )
                                                                                            );
                                                                                            const linkedTestSet = issues.find(i =>
                                                                                                i.type === 'Test Set' && (
                                                                                                    (i.links || []).some(l => l.targetKey === issue.key) ||
                                                                                                    (issue.links || []).some(l => l.targetKey === i.key)
                                                                                                )
                                                                                            );

                                                                                            const parentKeys = [];
                                                                                            if (issue.type === 'Story') parentKeys.push(issue.key);
                                                                                            else if (linkedStory) parentKeys.push(linkedStory.key);

                                                                                            if (linkedTestSet) parentKeys.push(linkedTestSet.key);

                                                                                            // Si no encontró ninguno por vínculo, al menos vincular al issue actual (si es HU o TS)
                                                                                            if (parentKeys.length === 0) parentKeys.push(issue.key);

                                                                                            const bugDescriptionTable = `|| Action || Expected Result || Actual Result ||\n| ${currentStep?.action || 'N/A'} | ${currentStep?.expected || 'N/A'} | ${bugDetails || 'N/A'} |`;

                                                                                            setIssueModalConfig({
                                                                                                open: true,
                                                                                                initialType: 'Bug',
                                                                                                initialTitle: '',
                                                                                                initialDescription: bugDescriptionTable,
                                                                                                initialActual: bugDetails,
                                                                                                initialExpected: currentStep?.expected || 'None',
                                                                                                initialLinkedIssueKeys: parentKeys,
                                                                                                initialLinkType: 'blocks',
                                                                                                stepIdx: idx
                                                                                            });
                                                                                        }
                                                                                    },
                                                                                    { label: 'Create Sub-Defect', action: () => console.log('Create Sub-Defect') },
                                                                                    { label: 'Add Defects', action: () => console.log('Add Defects') }
                                                                                ].map((opt, i) => (
                                                                                    <div
                                                                                        key={i}
                                                                                        onClick={() => {
                                                                                            opt.action();
                                                                                            setActiveDefectDropdownIdx(null);
                                                                                        }}
                                                                                        style={{
                                                                                            padding: '8px 12px',
                                                                                            fontSize: '14px',
                                                                                            color: '#172b4d',
                                                                                            cursor: 'pointer',
                                                                                            transition: 'background-color 0.1s'
                                                                                        }}
                                                                                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#f4f5f7')}
                                                                                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                                                                                    >
                                                                                        {opt.label}
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                    <div
                                                                        onClick={() => setExpandedStepTabs(prev => ({ ...prev, [idx]: prev[idx] === 'evidence' ? null : 'evidence' }))}
                                                                        style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b778c', cursor: 'pointer', borderBottom: expandedStepTabs[idx] === 'evidence' ? '2px solid #0052cc' : 'none', paddingBottom: '2px' }}
                                                                    >
                                                                        <span style={{ fontSize: '12px', color: '#6b778c' }}>Evidence</span>
                                                                        <PlusCircle size={14} color="#0052cc" />
                                                                    </div>
                                                                </div>

                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                                        <span style={{ fontSize: '12px', fontWeight: '700', color: '#172b4d' }}>Step State</span>
                                                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#dfe1e6', padding: '2px 8px', borderRadius: '3px' }}>
                                                                            <div style={{ width: '12px', height: '12px', backgroundColor: currentRunResults[idx]?.status === 'Pass' ? '#36b37e' : (currentRunResults[idx]?.status === 'Fail' ? '#ff5630' : (currentRunResults[idx]?.status === 'Blocked' ? '#ffab00' : '#42526e')), borderRadius: '2px' }}></div>
                                                                            <span style={{ fontSize: '11px', fontWeight: '700', color: '#42526e' }}>{currentRunResults[idx]?.status || 'TODO'}</span>
                                                                        </div>
                                                                    </div>
                                                                    <div style={{ display: 'flex', gap: '4px' }}>
                                                                        <button
                                                                            onClick={() => {
                                                                                const newResults = [...currentRunResults];
                                                                                newResults[idx] = { ...newResults[idx], status: 'Pass' };
                                                                                setCurrentRunResults(newResults);
                                                                            }}
                                                                            title="Mark as PASS"
                                                                            style={{ width: '24px', height: '24px', borderRadius: '3px', border: 'none', backgroundColor: currentRunResults[idx]?.status === 'Pass' ? '#36b37e' : '#ebecf0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                        >
                                                                            <div style={{ width: '12px', height: '12px', backgroundColor: '#36b37e', borderRadius: '2px' }}></div>
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                const newResults = [...currentRunResults];
                                                                                newResults[idx] = { ...newResults[idx], status: 'Blocked' };
                                                                                setCurrentRunResults(newResults);
                                                                            }}
                                                                            title="Mark as BLOCKED"
                                                                            style={{ width: '24px', height: '24px', borderRadius: '3px', border: 'none', backgroundColor: currentRunResults[idx]?.status === 'Blocked' ? '#ffab00' : '#ebecf0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                        >
                                                                            <div style={{ width: '12px', height: '12px', backgroundColor: '#ffab00', borderRadius: '2px' }}></div>
                                                                        </button>
                                                                        <button
                                                                            onClick={() => {
                                                                                const newResults = [...currentRunResults];
                                                                                newResults[idx] = { ...newResults[idx], status: 'Fail' };
                                                                                setCurrentRunResults(newResults);
                                                                            }}
                                                                            title="Mark as FAIL"
                                                                            style={{ width: '24px', height: '24px', borderRadius: '3px', border: 'none', backgroundColor: currentRunResults[idx]?.status === 'Fail' ? '#ff5630' : '#ebecf0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                                        >
                                                                            <div style={{ width: '12px', height: '12px', backgroundColor: '#ff5630', borderRadius: '2px' }}></div>
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Expandable Sections */}
                                                            {expandedStepTabs[idx] === 'actual' && (
                                                                <div style={{ padding: '0 16px 16px 16px' }}>
                                                                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>ACTUAL RESULT</div>
                                                                    <textarea
                                                                        value={currentRunResults[idx]?.actualResult || ''}
                                                                        onChange={(e) => {
                                                                            const newResults = [...currentRunResults];
                                                                            newResults[idx] = { ...newResults[idx], actualResult: e.target.value };
                                                                            setCurrentRunResults(newResults);
                                                                        }}
                                                                        placeholder="Describe the output observed..."
                                                                        style={{ width: '100%', minHeight: '80px', padding: '8px', border: '1px solid #dfe1e6', borderRadius: '3px', fontSize: '13px' }}
                                                                    />
                                                                </div>
                                                            )}
                                                            {expandedStepTabs[idx] === 'comment' && (
                                                                <div style={{ padding: '0 16px 16px 16px' }}>
                                                                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>COMMENT</div>
                                                                    <textarea
                                                                        value={currentRunResults[idx]?.comment || ''}
                                                                        onChange={(e) => {
                                                                            const newResults = [...currentRunResults];
                                                                            newResults[idx] = { ...newResults[idx], comment: e.target.value };
                                                                            setCurrentRunResults(newResults);
                                                                        }}
                                                                        placeholder="Add any internal notes..."
                                                                        style={{ width: '100%', minHeight: '80px', padding: '8px', border: '1px solid #dfe1e6', borderRadius: '3px', fontSize: '13px' }}
                                                                    />
                                                                </div>
                                                            )}
                                                            {expandedStepTabs[idx] === 'defects' && (
                                                                <div style={{ padding: '0 16px 16px 16px' }}>
                                                                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>DEFECTS</div>
                                                                    <div style={{ border: '1px dashed #dfe1e6', borderRadius: '3px', padding: '12px', textAlign: 'center' }}>
                                                                        <button
                                                                            onClick={() => {
                                                                                const currentStep = activeTest.testSteps?.[idx];
                                                                                const result = currentRunResults[idx];
                                                                                const bugDetails = result?.actualResult || result?.comment || '';

                                                                                const linkedStory = issues.find(i =>
                                                                                    i.type === 'Story' && (
                                                                                        (i.links || []).some(l => l.targetKey === issue.key) ||
                                                                                        (issue.links || []).some(l => l.targetKey === i.key)
                                                                                    )
                                                                                );
                                                                                const linkedTestSet = issues.find(i =>
                                                                                    i.type === 'Test Set' && (
                                                                                        (i.links || []).some(l => l.targetKey === issue.key) ||
                                                                                        (issue.links || []).some(l => l.targetKey === i.key)
                                                                                    )
                                                                                );

                                                                                const parentKeys = [];
                                                                                if (issue.type === 'Story') parentKeys.push(issue.key);
                                                                                else if (linkedStory) parentKeys.push(linkedStory.key);

                                                                                if (linkedTestSet) parentKeys.push(linkedTestSet.key);

                                                                                if (parentKeys.length === 0) parentKeys.push(issue.key);

                                                                                const bugDescriptionTable = `|| Action || Expected Result || Actual Result ||\n| ${currentStep?.action || 'N/A'} | ${currentStep?.expected || 'N/A'} | ${bugDetails || 'N/A'} |`;

                                                                                setIssueModalConfig({
                                                                                    open: true,
                                                                                    initialType: 'Bug',
                                                                                    initialTitle: '',
                                                                                    initialDescription: bugDescriptionTable,
                                                                                    initialActual: bugDetails,
                                                                                    initialExpected: currentStep?.expected || 'None',
                                                                                    initialLinkedIssueKeys: parentKeys,
                                                                                    initialLinkType: 'blocks',
                                                                                    stepIdx: idx
                                                                                });
                                                                            }}
                                                                            style={{ backgroundColor: '#deebff', color: '#0052cc', border: 'none', padding: '4px 8px', borderRadius: '3px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' }}>
                                                                            Create Bug
                                                                        </button>
                                                                        <div style={{ fontSize: '11px', color: '#6b778c', marginTop: '8px' }}>No defects linked to this step yet.</div>
                                                                    </div>
                                                                    {expandedStepTabs[idx] === 'defects' && (
                                                                        <div style={{ marginTop: '12px' }}>
                                                                            <div style={{ fontSize: '12px', fontWeight: '700', color: '#6b778c', marginBottom: '8px', textTransform: 'uppercase' }}>Defectos Vinculados</div>
                                                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                                                {currentRunResults[idx]?.defects && currentRunResults[idx].defects!.length > 0 ? (
                                                                                    currentRunResults[idx].defects!.map(key => (
                                                                                        <div key={key} style={{
                                                                                            backgroundColor: '#ffebe6',
                                                                                            color: '#bf2600',
                                                                                            padding: '4px 8px',
                                                                                            borderRadius: '3px',
                                                                                            fontSize: '12px',
                                                                                            fontWeight: '700',
                                                                                            display: 'flex',
                                                                                            alignItems: 'center',
                                                                                            gap: '4px',
                                                                                            border: '1px solid #ffbdad'
                                                                                        }}>
                                                                                            <LadybugIcon size={12} />
                                                                                            {key}
                                                                                        </div>
                                                                                    ))
                                                                                ) : (
                                                                                    <div style={{ fontSize: '13px', color: '#6b778c', fontStyle: 'italic' }}>No hay defectos vinculados a este paso.</div>
                                                                                )}
                                                                            </div>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                            {expandedStepTabs[idx] === 'evidence' && (
                                                                <div style={{ padding: '0 16px 16px 16px' }}>
                                                                    <div style={{ fontSize: '11px', fontWeight: '700', color: '#6b778c', marginBottom: '8px' }}>EVIDENCE</div>

                                                                    {/* Evidence List */}
                                                                    {currentRunResults[idx]?.evidence && currentRunResults[idx].evidence!.length > 0 && (
                                                                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                                                                            {currentRunResults[idx].evidence!.map((file, fIdx) => (
                                                                                <div key={fIdx} style={{
                                                                                    display: 'flex', alignItems: 'center', gap: '8px', padding: '4px 8px',
                                                                                    backgroundColor: '#f4f5f7', border: '1px solid #dfe1e6', borderRadius: '3px',
                                                                                    fontSize: '12px', color: '#172b4d'
                                                                                }}>
                                                                                    <Paperclip size={12} />
                                                                                    <span>{file}</span>
                                                                                    <X
                                                                                        size={14}
                                                                                        style={{ cursor: 'pointer', color: '#6b778c' }}
                                                                                        onClick={() => {
                                                                                            const newResults = [...currentRunResults];
                                                                                            newResults[idx] = {
                                                                                                ...newResults[idx],
                                                                                                evidence: newResults[idx].evidence!.filter((_, i) => i !== fIdx)
                                                                                            };
                                                                                            setCurrentRunResults(newResults);
                                                                                        }}
                                                                                    />
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    )}

                                                                    <label style={{ cursor: 'pointer' }}>
                                                                        <input
                                                                            type="file"
                                                                            multiple
                                                                            accept="image/png, image/jpeg, image/jpg"
                                                                            style={{ display: 'none' }}
                                                                            onChange={(e) => {
                                                                                if (e.target.files) {
                                                                                    const files = Array.from(e.target.files).map(f => f.name);
                                                                                    const newResults = [...currentRunResults];
                                                                                    const currentEvidence = newResults[idx]?.evidence || [];
                                                                                    newResults[idx] = { ...newResults[idx], evidence: [...currentEvidence, ...files] };
                                                                                    setCurrentRunResults(newResults);
                                                                                }
                                                                            }}
                                                                        />
                                                                        <div style={{ border: '2px dashed #dfe1e6', borderRadius: '3px', padding: '24px', textAlign: 'center', backgroundColor: 'white', transition: 'border-color 0.2s' }}>
                                                                            <Paperclip size={24} color="#6b778c" style={{ marginBottom: '8px' }} />
                                                                            <div style={{ fontSize: '13px', color: '#172b4d' }}>Drop files, or click to browse</div>
                                                                            <div style={{ fontSize: '11px', color: '#6b778c', marginBottom: '12px' }}>Maximum 10 MB per file</div>
                                                                            <div style={{
                                                                                display: 'inline-block',
                                                                                backgroundColor: '#ffffff',
                                                                                border: '1px solid #dfe1e6',
                                                                                padding: '6px 12px',
                                                                                borderRadius: '3px',
                                                                                fontSize: '12px',
                                                                                fontWeight: '600',
                                                                                color: '#42526e'
                                                                            }}>
                                                                                Upload Evidence
                                                                            </div>
                                                                        </div>
                                                                    </label>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                )}
                {showCreateExecutionModal.open && (
                    <CreateExecutionModal
                        onClose={() => setShowCreateExecutionModal({ open: false, sub: false })}
                        parentIssue={issue}
                        isSubExecution={showCreateExecutionModal.sub}
                    />
                )}
            </div>
        </div>
    );
}
