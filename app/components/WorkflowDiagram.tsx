"use client";

import React, { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, Maximize, Upload, MousePointer2 } from 'lucide-react';
import { IssueType } from '../context/JiraContext';

interface WorkflowDiagramProps {
    issueType: IssueType;
}

const WorkflowDiagram: React.FC<WorkflowDiagramProps> = ({ issueType }) => {
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const containerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load saved image from localStorage on mount or when issueType changes
    useEffect(() => {
        const savedImage = localStorage.getItem(`workflow_custom_image_${issueType}`);
        if (savedImage) {
            setImageSrc(savedImage);
        } else {
            setImageSrc(null); // Reset for different type if no image
        }
    }, [issueType]);

    const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 5));
    const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5));
    const handleReset = () => {
        setScale(1);
        setPosition({ x: 0, y: 0 });
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                setImageSrc(base64String);
                localStorage.setItem(`workflow_custom_image_${issueType}`, base64String);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleMouseDown = (e: React.MouseEvent) => {
        if (scale <= 1 && position.x === 0 && position.y === 0) return;
        setIsDragging(true);
        setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;
        setPosition({
            x: e.clientX - dragStart.x,
            y: e.clientY - dragStart.y
        });
    };

    const handleMouseUp = () => setIsDragging(false);

    const handleWheel = (e: React.WheelEvent) => {
        if (e.ctrlKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            setScale(prev => Math.min(Math.max(prev + delta, 0.5), 5));
        }
    };

    return (
        <div
            ref={containerRef}
            style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                backgroundColor: '#f4f5f7',
                overflow: 'hidden',
                cursor: isDragging ? 'grabbing' : (scale > 1 ? 'grab' : 'default'),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '8px',
                border: '2px dashed #dfe1e6'
            }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onWheel={handleWheel}
        >
            {/* Controls */}
            <div style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                zIndex: 100
            }}>
                <button
                    onClick={() => fileInputRef.current?.click()}
                    title="Subir Imagen"
                    style={{ backgroundColor: 'white', border: '1px solid #dfe1e6', borderRadius: '4px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                    <Upload size={18} color="#42526e" />
                </button>
                <div style={{ height: '1px', backgroundColor: '#dfe1e6', margin: '4px 0' }} />
                <button
                    onClick={handleZoomIn}
                    title="Zoom In"
                    style={{ backgroundColor: 'white', border: '1px solid #dfe1e6', borderRadius: '4px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                    <ZoomIn size={18} color="#42526e" />
                </button>
                <button
                    onClick={handleZoomOut}
                    title="Zoom Out"
                    style={{ backgroundColor: 'white', border: '1px solid #dfe1e6', borderRadius: '4px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                    <ZoomOut size={18} color="#42526e" />
                </button>
                <button
                    onClick={handleReset}
                    title="Resetear Vista"
                    style={{ backgroundColor: 'white', border: '1px solid #dfe1e6', borderRadius: '4px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
                >
                    <Maximize size={18} color="#42526e" />
                </button>
            </div>

            {/* Hidden Input */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                style={{ display: 'none' }}
            />

            {!imageSrc ? (
                <div style={{ textAlign: 'center', color: '#6b778c' }}>
                    <Upload size={48} style={{ marginBottom: '16px', opacity: 0.5 }} />
                    <p style={{ fontSize: '14px', fontWeight: '500' }}>No hay imagen de workflow instalada</p>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        style={{ marginTop: '12px', backgroundColor: '#0052cc', color: 'white', border: 'none', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' }}
                    >
                        Subir Diagrama
                    </button>
                    <p style={{ fontSize: '11px', marginTop: '8px' }}>Podes subir un JPG, PNG o SVG de tu flujo</p>
                </div>
            ) : (
                <div style={{
                    transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                    transition: isDragging ? 'none' : 'transform 0.2s ease-out',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    height: '100%'
                }}>
                    <img
                        src={imageSrc}
                        alt="Workflow Diagram"
                        style={{
                            maxWidth: '100%',
                            maxHeight: '100%',
                            objectFit: 'contain',
                            pointerEvents: 'none',
                            userSelect: 'none'
                        }}
                    />
                </div>
            )}

            {/* Tooltip Info */}
            {imageSrc && (
                <div style={{
                    position: 'absolute',
                    bottom: '16px',
                    left: '16px',
                    backgroundColor: 'rgba(9, 30, 66, 0.8)',
                    color: 'white',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '11px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                }}>
                    <MousePointer2 size={12} />
                    <span>Usa Ctrl + Rueda para Zoom • Arrastra para mover</span>
                </div>
            )}
        </div>
    );
};

export default WorkflowDiagram;
