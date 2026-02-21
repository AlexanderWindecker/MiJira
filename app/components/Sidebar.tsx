"use client";

import React from 'react';
import { Layout, CheckSquare, Bug, Layers, PlayCircle, Settings, HelpCircle, Shield } from 'lucide-react';

interface SidebarProps {
    activeTab: string;
    setActiveTab: (tab: 'board' | 'test-lab' | 'backlog') => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
    const menuItems = [
        { id: 'board', label: 'Tablero Kanban', icon: <Layout size={20} /> },
        { id: 'backlog', label: 'Backlog', icon: <Layers size={20} /> },
        { id: 'test-lab', label: 'Laboratorio de Pruebas', icon: <CheckSquare size={20} /> },
    ];

    return (
        <div className="sidebar" style={{
            width: '240px',
            backgroundColor: 'var(--bg-sidebar)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            padding: '24px 12px'
        }}>
            <div className="logo" style={{
                padding: '0 12px 32px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                fontWeight: 'bold',
                fontSize: '18px',
                color: 'var(--text-main)'
            }}>
                <div style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center' }}>
                    <Shield size={24} fill="currentColor" fillOpacity={0.1} />
                </div>
                Tester Studio
            </div>

            <nav style={{ flex: 1 }}>
                {menuItems.map(item => (
                    <div
                        key={item.id}
                        onClick={() => setActiveTab(item.id as any)}
                        style={{
                            padding: '10px 12px',
                            margin: '2px 0',
                            borderRadius: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            cursor: 'pointer',
                            fontSize: '14px',
                            backgroundColor: activeTab === item.id ? '#ebf2ff' : 'transparent',
                            color: activeTab === item.id ? 'var(--primary)' : 'var(--text-main)',
                            fontWeight: activeTab === item.id ? '600' : '400',
                            transition: 'all 0.2s ease'
                        }}
                    >
                        {item.icon}
                        {item.label}
                    </div>
                ))}
            </nav>

            <div className="sidebar-footer" style={{ borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
                <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', color: 'var(--text-subtle)', cursor: 'not-allowed' }}>
                    <Settings size={20} /> Configuración
                </div>
                <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '12px', fontSize: '14px', color: 'var(--text-subtle)', cursor: 'not-allowed' }}>
                    <HelpCircle size={20} /> Ayuda
                </div>
            </div>
        </div>
    );
}
