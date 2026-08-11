import html2canvas from 'html2canvas'
export async function exportGanttPng(element: HTMLElement, filename: string) { const canvas = await html2canvas(element, { backgroundColor: '#ffffff', useCORS: true, scale: Math.min(window.devicePixelRatio || 1, 2) }); const link = document.createElement('a'); link.download = filename; link.href = canvas.toDataURL('image/png'); link.click() }
