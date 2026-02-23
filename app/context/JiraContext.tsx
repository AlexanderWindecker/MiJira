"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

// Types
export type IssueType = 'Epic' | 'Feature' | 'Story' | 'Bug' | 'Test' | 'Test Set' | 'Test Execution' | 'Precondition';
export type IssueStatus = 'Test to Automated' | 'Open Bugs' | 'Work in Progress' | 'Ready' | 'Done' | 'Rejected' | 'New' | 'NEW' | 'To Do' | 'In Progress' | 'In Review' | 'Resolved' | 'Verified' | 'Closed' | 'BACKLOG' | 'REFINEMENT' | 'TAREAS POR HACER' | 'EN CURSO' | 'READY FOR QA' | 'IN TEST' | 'QA APPROVED' | 'FINALIZADA' | 'IN PROGRESS' | 'ALL DONE' | 'READY';

export interface Issue {
    id: string;
    key: string;
    type: IssueType;
    title: string;
    description: string;
    status: IssueStatus;
    priority: 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest';
    assignee: string;
    storyPoints?: number;
    comment?: string;
    parentId?: string;
    testSteps?: { action: string; expected: string }[];
    preconditions?: string;
    linkedPreconditionKey?: string;
    linkedPreconditionKeys?: string[];
    testType?: 'Manual' | 'Automated' | 'Gherkin';
    linkedSetKey?: string;
    links?: { type: string; targetKey: string }[];
    sprint?: string;
    reporter?: string;
    labels?: string[];
    automation?: string;
    estimation?: string;
    validations?: string;
    bugType?: string;
    frequency?: string;
    severity?: string;
    expectedResultObserved?: string;
    actualResultObserved?: string;
    postConditionsObserved?: string;
    testResults?: Record<string, { status: string; comment?: string; executedBy?: string; timestamp?: string; startedOn?: string; finishedOn?: string; stepResults?: any[] }>;
    createdAt: string;
}

export interface TestCase {
    id: string;
    key: string;
    title: string;
    preconditions: string;
    steps: { action: string; expected: string }[];
    status: 'Draft' | 'Ready' | 'Active' | 'Retired';
}

export interface TestExecution {
    id: string;
    testCaseId: string;
    status: 'Pass' | 'Fail' | 'Blocked' | 'N/A' | 'TODO';
    executor: string;
    timestamp: string;
    notes: string;
    stepResults?: {
        status: 'Pass' | 'Fail' | 'Blocked' | 'N/A' | 'TODO';
        comment?: string;
        actualResult?: string;
        evidence?: string[];
        defects?: string[];
    }[];
}

interface JiraContextType {
    issues: Issue[];
    testCases: TestCase[];
    executions: TestExecution[];
    users: string[];
    addIssue: (issue: Omit<Issue, 'id' | 'key' | 'createdAt'>, customNumber?: number) => Issue;
    updateIssueStatus: (id: string, status: IssueStatus) => void;
    updateIssue: (id: string, updates: Partial<Issue>) => void;
    addTestCase: (tc: Omit<TestCase, 'id' | 'key'>) => void;
    recordExecution: (exec: Omit<TestExecution, 'id' | 'timestamp'>) => void;
    linkIssue: (sourceId: string, targetKey: string, type: string) => void;
    unlinkIssue: (sourceId: string, targetKey: string) => void;
    updateTestResult: (txId: string, testKey: string, status: string, stepResults?: any[], startedOn?: string, finishedOn?: string, executedBy?: string) => void;
    deleteIssue: (id: string) => void;
}

const JiraContext = createContext<JiraContextType | undefined>(undefined);

export function JiraProvider({ children }: { children: React.ReactNode }) {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [testCases, setTestCases] = useState<TestCase[]>([]);
    const [executions, setExecutions] = useState<TestExecution[]>([]);

    // LocalStorage Persistence
    useEffect(() => {
        const savedIssues = localStorage.getItem('jira_issues');
        const savedTCs = localStorage.getItem('jira_testcases');
        const savedExecs = localStorage.getItem('jira_executions');

        if (savedIssues) setIssues(JSON.parse(savedIssues));
        if (savedTCs) setTestCases(JSON.parse(savedTCs));
        if (savedExecs) setExecutions(JSON.parse(savedExecs));
    }, []);

    useEffect(() => {
        localStorage.setItem('jira_issues', JSON.stringify(issues));
        localStorage.setItem('jira_testcases', JSON.stringify(testCases));
        localStorage.setItem('jira_executions', JSON.stringify(executions));
    }, [issues, testCases, executions]);

    const addIssue = (issue: Omit<Issue, 'id' | 'key' | 'createdAt'>, customNumber?: number) => {
        let typePrefix = 'HU';
        if (issue.type === 'Bug') typePrefix = 'BUG';
        if (issue.type === 'Test') typePrefix = 'TC';
        if (issue.type === 'Test Set') typePrefix = 'TS';
        if (issue.type === 'Test Execution') typePrefix = 'TX';
        if (issue.type === 'Precondition') typePrefix = 'PRC';

        const issueNumber = customNumber || issues.length + 1;
        const mainId = Math.random().toString(36).substr(2, 9);
        const newIssue: Issue = {
            sprint: 'None',
            reporter: 'Tester Principal',
            labels: [],
            automation: 'None',
            ...issue,
            id: mainId,
            key: `${typePrefix}-${issueNumber}`,
            createdAt: new Date().toISOString(),
        };

        setIssues(prev => [...prev, newIssue]);
        return newIssue;
    };

    const updateIssueStatus = (id: string, status: IssueStatus) => {
        setIssues(prev => prev.map(issue => issue.id === id ? { ...issue, status } : issue));
    };

    const updateIssue = (id: string, updates: Partial<Issue>) => {
        setIssues(prev => prev.map(issue => issue.id === id ? { ...issue, ...updates } : issue));
    };

    const addTestCase = (tc: Omit<TestCase, 'id' | 'key'>) => {
        const newTC: TestCase = {
            ...tc,
            id: Math.random().toString(36).substr(2, 9),
            key: `TC-${testCases.length + 1}`,
        };
        setTestCases(prev => [...prev, newTC]);
    };

    const recordExecution = (exec: Omit<TestExecution, 'id' | 'timestamp'>) => {
        const newExec: TestExecution = {
            ...exec,
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toISOString(),
        };
        setExecutions(prev => [...prev, newExec]);
    };

    const linkIssue = (sourceId: string, targetKey: string, type: string) => {
        setIssues(prev => prev.map(issue => {
            if (issue.id === sourceId) {
                const currentLinks = issue.links || [];
                // Evitar duplicados
                if (currentLinks.some(l => l.targetKey === targetKey && l.type === type)) return issue;
                return { ...issue, links: [...currentLinks, { type, targetKey }] };
            }
            return issue;
        }));
    };

    const unlinkIssue = (sourceId: string, targetKey: string) => {
        setIssues(prev => prev.map(issue => {
            if (issue.id === sourceId) {
                const currentLinks = issue.links || [];
                return { ...issue, links: currentLinks.filter(l => l.targetKey !== targetKey) };
            }
            return issue;
        }));
    };

    const updateTestResult = (txId: string, testKey: string, status: string, stepResults?: any[], startedOn?: string, finishedOn?: string, executedBy?: string) => {
        setIssues(prev => prev.map(issue => {
            if (issue.id === txId) {
                const results = issue.testResults || {};
                return {
                    ...issue,
                    testResults: {
                        ...results,
                        [testKey]: {
                            status,
                            executedBy: executedBy || 'Tester Principal',
                            timestamp: finishedOn || new Date().toISOString(),
                            startedOn: startedOn,
                            finishedOn: finishedOn,
                            stepResults: stepResults || []
                        }
                    }
                };
            }
            return issue;
        }));
    };

    const deleteIssue = (id: string) => {
        setIssues(prev => prev.filter(issue => issue.id !== id));
    };

    const users = ['Tester Principal', 'QA Analyst', 'Dev Lead', 'Junior Tester', 'Unassigned'];

    return (
        <JiraContext.Provider value={{
            issues, testCases, executions, users,
            addIssue, updateIssueStatus, updateIssue,
            addTestCase, recordExecution, linkIssue,
            unlinkIssue, updateTestResult, deleteIssue
        }}>
            {children}
        </JiraContext.Provider>
    );
}

export function useJira() {
    const context = useContext(JiraContext);
    if (!context) throw new Error('useJira must be used within a JiraProvider');
    return context;
}
