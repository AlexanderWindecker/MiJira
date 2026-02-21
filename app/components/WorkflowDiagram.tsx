"use client";

import React from 'react';
import { ArrowLeft, ArrowRight, ArrowDown, ArrowUp } from 'lucide-react';
import { IssueStatus } from '../context/JiraContext';

interface WorkflowDiagramProps {
    currentStatus: IssueStatus;
}

interface Node {
    id: string;
    label: string;
    x: number;
    y: number;
    status: IssueStatus;
}

interface Connection {
    from: string;
    to: string;
    type: 'straight' | 'curved';
    direction?: 'down' | 'right' | 'up' | 'left';
}

const WorkflowDiagram: React.FC<WorkflowDiagramProps> = ({ currentStatus }) => {
    // Coordinate system: X (0-1000), Y (0-600)
    const nodes: Node[] = [
        { id: 'start', label: 'INICIO', x: 50, y: 50, status: 'New' as IssueStatus }, // Placeholder status
        { id: 'backlog', label: 'BACKLOG', x: 150, y: 150, status: 'BACKLOG' },
        { id: 'refinement', label: 'REFINEMENT', x: 250, y: 220, status: 'REFINEMENT' },
        { id: 'todo', label: 'TAREAS POR HACER', x: 350, y: 290, status: 'TAREAS POR HACER' },
        { id: 'progress', label: 'EN CURSO', x: 450, y: 360, status: 'EN CURSO' },
        { id: 'ready', label: 'READY FOR QA', x: 550, y: 430, status: 'READY FOR QA' },
        { id: 'intest', label: 'IN TEST', x: 650, y: 500, status: 'IN TEST' }, // Bottom point
        { id: 'approved', label: 'QA APPROVED', x: 750, y: 430, status: 'QA APPROVED' }, // Going Up
        { id: 'final', label: 'FINALIZADA', x: 850, y: 360, status: 'FINALIZADA' } // Going Up/Right
    ];

    // Helper to draw connections
    const drawConnection = (fromId: string, toId: string, isBack: boolean = false) => {
        const fromNode = nodes.find(n => n.id === fromId);
        const toNode = nodes.find(n => n.id === toId);
        if (!fromNode || !toNode) return null;

        const startX = fromNode.x + (isBack ? 0 : 120); // Right side of box
        const startY = fromNode.y + 20; // Middle of box height (~40px)
        const endX = toNode.x + (isBack ? 120 : 0); // Left side of box
        const endY = toNode.y + 20;

        // Simple orthogonal logic or direct line
        // For the V-shape, direct down-right or up-right works well

        let d = '';

        if (isBack) {
            // Background loop logic (curved back to the left and up)
            const controlX = startX - 40; // Curve out to the left
            const controlY = (startY + endY) / 2;

            // Simple L shape for back: Left -> Up -> Right
            // Start from Left side of node
            const backStartX = fromNode.x;
            const backStartY = fromNode.y + 20;
            const backEndX = toNode.x + 140; // Right side of destination node? No, usually loops go back to left or bottom

            // Let's try curve:
            // Start: Top of FromNode
            const sX = fromNode.x + 70;
            const sY = fromNode.y;
            // End: Bottom of ToNode? Or Right side?
            // Let's go simple: From Left of FromNode to Right of ToNode? No that crosses.
            // From Top to Bottom is standard for vertical

            // For Diagonal:
            // From LEFT of FromNode to BOTTOM of ToNode

            const bSX = fromNode.x; // Left edge
            const bSY = fromNode.y + 22;
            const bEX = toNode.x + 70; // Bottom center
            const bEY = toNode.y + 44;

            // Rectilinear path
            // Out Left -> Up -> In Bottom
            const midX = bSX - 20;

            d = `M ${bSX} ${bSY} L ${midX} ${bSY} L ${midX} ${bEY + 20} L ${bEX} ${bEY + 20} L ${bEX} ${bEY}`;

        } else {
            // Forward flow
            // Step 1: Horizontal out (Right)
            // Step 2: Vertical down/up
            // Step 3: Horizontal in (Left)
            const midX = (startX + endX) / 2;
            d = `M ${startX} ${startY} L ${midX} ${startY} L ${midX} ${endY} L ${endX} ${endY}`;
        }

        return (
            <g key={`${fromId}-${toId}`}>
                <path
                    d={d}
                    fill="none"
                    stroke="#b3bac5"
                    strokeWidth="2"
                    markerEnd="url(#arrowhead)"
                />
            </g>
        );
    };

    return (
        <div style={{ position: 'relative', width: '100%', height: '600px', overflow: 'auto', backgroundColor: '#fafbfc' }}>
            <svg width="1000" height="600" style={{ position: 'absolute', top: 0, left: 0 }}>
                <defs>
                    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#b3bac5" />
                    </marker>
                </defs>

                {/* Connections (Forward) */}
                {drawConnection('start', 'backlog')}
                {drawConnection('backlog', 'refinement')}
                {drawConnection('refinement', 'todo')}
                {drawConnection('todo', 'progress')}
                {drawConnection('progress', 'ready')}
                {drawConnection('ready', 'intest')}
                {drawConnection('intest', 'approved')}
                {drawConnection('approved', 'final')}

                {/* Connections (Backward/Loops) */}
                {drawConnection('refinement', 'backlog', true)}
                {drawConnection('todo', 'refinement', true)}
                {drawConnection('progress', 'todo', true)}
                {drawConnection('ready', 'progress', true)}
                {drawConnection('intest', 'ready', true)}
                {drawConnection('approved', 'intest', true)}
                {drawConnection('final', 'approved', true)}
            </svg>

            {nodes.map(node => {
                const isActive = currentStatus === node.status;
                const isPast = nodes.findIndex(n => n.status === currentStatus) > nodes.findIndex(n => n.id === node.id);

                let bgColor = 'white';
                let borderColor = '#dfe1e6';
                let textColor = '#42526e';

                if (isActive) {
                    bgColor = '#deebff';
                    borderColor = '#0052cc';
                    textColor = '#0052cc';
                } else if (isPast) {
                    borderColor = '#36b37e'; // Green border for past? or just grey
                }

                if (node.id === 'start') {
                    return (
                        <div
                            key={node.id}
                            style={{
                                position: 'absolute',
                                left: node.x,
                                top: node.y,
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                backgroundColor: '#172b4d',
                                color: 'white',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '10px',
                                fontWeight: 'bold',
                                zIndex: 10,
                                boxShadow: '0 4px 8px rgba(9, 30, 66, 0.25)'
                            }}
                        >
                            INICIO
                        </div>
                    );
                }

                return (
                    <div
                        key={node.id}
                        style={{
                            position: 'absolute',
                            left: node.x,
                            top: node.y,
                            width: '140px',
                            minHeight: '44px',
                            padding: '10px 12px',
                            backgroundColor: bgColor,
                            border: `2px solid ${borderColor}`,
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            textAlign: 'center',
                            fontSize: '11px',
                            fontWeight: '700',
                            color: textColor,
                            boxShadow: isActive ? '0 0 0 4px rgba(0, 82, 204, 0.2)' : '0 1px 2px rgba(9, 30, 66, 0.1)',
                            zIndex: 10,
                            textTransform: 'uppercase',
                            transition: 'all 0.2s ease-in-out'
                        }}
                    >
                        {node.label}
                    </div>
                );
            })}
        </div>
    );
};

export default WorkflowDiagram;
