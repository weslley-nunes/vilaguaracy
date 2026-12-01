import React, { useRef, useEffect, useState } from 'react';
import {
    Bold, Italic, Underline, Strikethrough,
    AlignLeft, AlignCenter, AlignRight, AlignJustify,
    List, ListOrdered, Indent, Outdent,
    Superscript, Subscript, Highlighter, Palette, RemoveFormatting
} from 'lucide-react';

const FONT_FAMILIES = [
    { label: 'Padrão (Sans)', value: 'Outfit, Arial, sans-serif' },
    { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
    { label: 'Times New Roman', value: '"Times New Roman", Times, serif' },
    { label: 'Georgia', value: 'Georgia, serif' },
    { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
    { label: 'Courier New', value: '"Courier New", Courier, monospace' },
    { label: 'Comic Sans', value: '"Comic Sans MS", cursive, sans-serif' },
];

const FONT_SIZES = [
    { label: '9px (Nota)', value: '9px' },
    { label: '10px (Muito Pequena)', value: '10px' },
    { label: '11px (Pequena)', value: '11px' },
    { label: '12px (Padrão)', value: '12px' },
    { label: '14px (Média)', value: '14px' },
    { label: '16px (Grande)', value: '16px' },
    { label: '18px (Extra Grande)', value: '18px' },
    { label: '22px (Adaptada)', value: '22px' },
];

export default function RichTextEditor({ value, onChange, placeholder }) {
    const editorRef = useRef(null);
    const savedSelectionRef = useRef(null);
    const [selectedFont, setSelectedFont] = useState('');
    const [selectedSize, setSelectedSize] = useState('');
    const [textColor, setTextColor] = useState('#000000');

    useEffect(() => {
        if (editorRef.current && editorRef.current.innerHTML !== value && value !== undefined) {
            editorRef.current.innerHTML = value || "";
        }
    }, [value]);

    const saveSelection = () => {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0 && editorRef.current) {
            const range = sel.getRangeAt(0);
            if (editorRef.current.contains(range.commonAncestorContainer)) {
                savedSelectionRef.current = range.cloneRange();
            }
        }
    };

    const restoreSelection = () => {
        if (savedSelectionRef.current && editorRef.current) {
            editorRef.current.focus();
            const sel = window.getSelection();
            if (sel) {
                sel.removeAllRanges();
                sel.addRange(savedSelectionRef.current);
            }
        } else if (editorRef.current) {
            editorRef.current.focus();
        }
    };

    const exec = (command, val = null) => {
        restoreSelection();
        document.execCommand(command, false, val);
        saveSelection();
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const applyFontFamily = (fontValue) => {
        if (!fontValue) return;
        restoreSelection();
        document.execCommand('styleWithCSS', false, false);
        document.execCommand('fontName', false, fontValue);
        saveSelection();
        setSelectedFont('');
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const applyFontSize = (pxValue) => {
        if (!pxValue) return;
        restoreSelection();
        const sel = window.getSelection();
        if (sel && sel.isCollapsed) {
            const span = document.createElement('span');
            span.style.fontSize = pxValue;
            span.innerHTML = '\u200B';
            const range = sel.getRangeAt(0);
            range.insertNode(span);
            range.setStart(span.firstChild, 1);
            range.setEnd(span.firstChild, 1);
            sel.removeAllRanges();
            sel.addRange(range);
        } else {
            document.execCommand('styleWithCSS', false, false);
            document.execCommand('fontSize', false, '7');
            if (editorRef.current) {
                const fontTags = editorRef.current.querySelectorAll('font[size="7"]');
                fontTags.forEach((fontTag) => {
                    const span = document.createElement('span');
                    span.style.fontSize = pxValue;
                    span.innerHTML = fontTag.innerHTML;
                    fontTag.parentNode.replaceChild(span, fontTag);
                });
            }
        }
        saveSelection();
        setSelectedSize('');
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const toggleHighlight = () => {
        restoreSelection();
        const currentBg = document.queryCommandValue('hiliteColor') || document.queryCommandValue('backColor');
        const isYellow = currentBg && (currentBg.includes('254, 240, 138') || currentBg.toLowerCase() === '#fef08a');
        document.execCommand('hiliteColor', false, isYellow ? 'transparent' : '#fef08a');
        saveSelection();
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const handleInput = () => {
        saveSelection();
        if (editorRef.current) {
            onChange(editorRef.current.innerHTML);
        }
    };

    const btnClass = "p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded text-gray-700 dark:text-gray-300 transition-colors";

    return (
        <div className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden flex flex-col bg-white dark:bg-gray-800">
            <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                {/* Font Family & Font Size */}
                <select
                    value={selectedFont}
                    onMouseDown={saveSelection}
                    onChange={(e) => applyFontFamily(e.target.value)}
                    className="h-7 px-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none focus:border-vg-dark cursor-pointer max-w-[130px]"
                    title="Tipo da Letra (Fonte)"
                >
                    <option value="">Tipo da Letra</option>
                    {FONT_FAMILIES.map((f) => (
                        <option key={f.label} value={f.value} style={{ fontFamily: f.value }}>
                            {f.label}
                        </option>
                    ))}
                </select>

                <select
                    value={selectedSize}
                    onMouseDown={saveSelection}
                    onChange={(e) => applyFontSize(e.target.value)}
                    className="h-7 px-1.5 text-xs rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none focus:border-vg-dark cursor-pointer max-w-[115px]"
                    title="Tamanho da Fonte"
                >
                    <option value="">Tamanho</option>
                    {FONT_SIZES.map((s) => (
                        <option key={s.value} value={s.value}>
                            {s.label}
                        </option>
                    ))}
                </select>

                <div className="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-0.5"></div>

                {/* Basic Formatting */}
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('bold'); }} className={btnClass} title="Negrito"><Bold size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('italic'); }} className={btnClass} title="Itálico"><Italic size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('underline'); }} className={btnClass} title="Sublinhado"><Underline size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('strikeThrough'); }} className={btnClass} title="Tachado"><Strikethrough size={15} /></button>

                <div className="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-0.5"></div>

                {/* Scientific / Math */}
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('superscript'); }} className={btnClass} title="Sobrescrito (ex: x², m², 1º)"><Superscript size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('subscript'); }} className={btnClass} title="Subscrito (ex: H₂O, CO₂)"><Subscript size={15} /></button>

                <div className="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-0.5"></div>

                {/* Colors */}
                <label className={`${btnClass} cursor-pointer flex items-center gap-0.5 relative`} title="Cor do Texto" onMouseDown={saveSelection}>
                    <Palette size={15} style={{ color: textColor }} />
                    <input
                        type="color"
                        value={textColor}
                        onChange={(e) => {
                            setTextColor(e.target.value);
                            exec('foreColor', e.target.value);
                        }}
                        className="sr-only"
                    />
                </label>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); toggleHighlight(); }} className={btnClass} title="Marca-texto (Destacar)"><Highlighter size={15} className="text-amber-500" /></button>

                <div className="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-0.5"></div>

                {/* Alignment */}
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('justifyLeft'); }} className={btnClass} title="Alinhar à Esquerda"><AlignLeft size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('justifyCenter'); }} className={btnClass} title="Centralizar"><AlignCenter size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('justifyRight'); }} className={btnClass} title="Alinhar à Direita (Fontes/Datas)"><AlignRight size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('justifyFull'); }} className={btnClass} title="Justificar (Poemas/Textos)"><AlignJustify size={15} /></button>

                <div className="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-0.5"></div>

                {/* Lists & Indent */}
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('insertUnorderedList'); }} className={btnClass} title="Lista com Marcadores"><List size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('insertOrderedList'); }} className={btnClass} title="Lista Numerada"><ListOrdered size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('indent'); }} className={btnClass} title="Aumentar Recuo (Citação/Estrofe)"><Indent size={15} /></button>
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('outdent'); }} className={btnClass} title="Diminuir Recuo"><Outdent size={15} /></button>

                <div className="w-px h-5 bg-gray-300 dark:bg-gray-700 mx-0.5"></div>

                {/* Clear Formatting */}
                <button type="button" onMouseDown={(e) => { e.preventDefault(); exec('removeFormat'); }} className={btnClass} title="Limpar Formatação (ao colar textos)"><RemoveFormatting size={15} /></button>
            </div>
            <div
                ref={editorRef}
                className="rich-text-content p-3 min-h-[140px] max-h-[320px] overflow-y-auto outline-none text-sm text-gray-800 dark:text-gray-100"
                contentEditable
                onInput={handleInput}
                onKeyUp={saveSelection}
                onMouseUp={saveSelection}
                onBlur={handleInput}
                placeholder={placeholder}
                style={{ whiteSpace: "pre-wrap" }}
            />
        </div>
    );
}
