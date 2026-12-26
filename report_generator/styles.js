// report_generator/styles.js

module.exports = `
  @page {
    size: A4 portrait;
    margin: 0;
  }
  *, *:before, *:after {
    box-sizing: border-box;
  }
  body {
    margin: 0;
    padding: 0;
    background: #e2e8f0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    font-family: 'Times New Roman', Times, 'Liberation Serif', serif;
    color: #111827;
  }
  .page {
    width: 210mm;
    height: 297mm;
    max-height: 297mm;
    min-height: 297mm;
    margin: 0 auto;
    padding: 20mm 20mm 18mm 25mm;
    position: relative;
    page-break-after: always;
    page-break-inside: avoid;
    overflow: hidden;
    background: #ffffff;
  }
  .page:last-child {
    page-break-after: avoid;
  }

  /* Running Header & Footer */
  .running-header {
    position: absolute;
    top: 9mm;
    left: 25mm;
    right: 20mm;
    height: 6mm;
    border-bottom: 1px solid #94a3b8;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: Arial, sans-serif;
    font-size: 7.5pt;
    font-weight: 600;
    color: #475569;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }
  .running-footer {
    position: absolute;
    bottom: 8mm;
    left: 25mm;
    right: 20mm;
    height: 6mm;
    border-top: 1px solid #cbd5e1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: Arial, sans-serif;
    font-size: 8pt;
    color: #475569;
  }
  .running-footer .page-number {
    font-weight: bold;
    color: #0f172a;
  }

  /* Headings */
  .chapter-title {
    font-size: 13.5pt;
    font-weight: bold;
    text-transform: uppercase;
    color: #0f172a;
    border-bottom: 2px solid #1e3a8a;
    padding-bottom: 3px;
    margin: 0 0 10px 0;
    letter-spacing: 0.5px;
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
  }
  .chapter-title span.chapter-num {
    color: #1e3a8a;
    font-size: 11pt;
    font-weight: 800;
    font-family: Arial, sans-serif;
  }
  .section-title {
    font-size: 11pt;
    font-weight: bold;
    color: #1e3a8a;
    margin: 9px 0 4px 0;
    font-family: Arial, sans-serif;
  }
  .subsection-title {
    font-size: 10pt;
    font-weight: bold;
    color: #334155;
    margin: 7px 0 3px 0;
    font-family: Arial, sans-serif;
  }

  /* Body Content */
  p {
    font-size: 10pt;
    line-height: 1.42;
    margin: 0 0 7px 0;
    text-align: justify;
    text-justify: inter-word;
    color: #1e293b;
  }
  ul, ol {
    margin: 4px 0 7px 18px;
    padding: 0;
    font-size: 9.8pt;
    line-height: 1.38;
    color: #1e293b;
  }
  li {
    margin-bottom: 3px;
  }

  /* Tables */
  table.report-table {
    width: 100%;
    border-collapse: collapse;
    margin: 6px 0;
    font-size: 8.5pt;
    font-family: Arial, sans-serif;
    line-height: 1.25;
  }
  table.report-table th {
    background: #1e3a8a;
    color: #ffffff;
    padding: 5px 7px;
    text-align: left;
    font-weight: 600;
    border: 1px solid #1e3a8a;
    font-size: 8pt;
    text-transform: uppercase;
    letter-spacing: 0.3px;
  }
  table.report-table td {
    padding: 4px 7px;
    border: 1px solid #cbd5e1;
    vertical-align: middle;
    color: #1e293b;
  }
  table.report-table tr:nth-child(even) td {
    background: #f8fafc;
  }
  .table-caption {
    font-family: Arial, sans-serif;
    font-size: 8pt;
    font-weight: bold;
    color: #1e3a8a;
    margin: 4px 0 3px 0;
    text-align: left;
    letter-spacing: 0.2px;
  }

  /* Figures */
  .figure-container {
    width: 100%;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    background: #ffffff;
    padding: 6px;
    margin: 6px 0 3px 0;
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .figure-caption {
    font-family: Arial, sans-serif;
    font-size: 8pt;
    font-weight: bold;
    color: #1e3a8a;
    text-align: center;
    margin: 3px 0 6px 0;
    letter-spacing: 0.2px;
  }

  /* Code Block */
  pre.code-block {
    background: #0f172a;
    color: #f1f5f9;
    border-radius: 4px;
    padding: 8px 10px;
    font-family: 'Consolas', 'Courier New', monospace;
    font-size: 7.5pt;
    line-height: 1.32;
    margin: 5px 0 6px 0;
    overflow: hidden;
    white-space: pre-wrap;
    border: 1px solid #334155;
  }
  pre.code-block .keyword { color: #38bdf8; font-weight: bold; }
  pre.code-block .string { color: #4ade80; }
  pre.code-block .comment { color: #94a3b8; font-style: italic; }
  pre.code-block .fn { color: #facc15; }
  pre.code-block .num { color: #fb923c; }

  /* Callout boxes */
  .callout-box {
    background: #f0fdf4;
    border-left: 3px solid #16a34a;
    padding: 5px 9px;
    margin: 5px 0 6px 0;
    font-size: 8.8pt;
    line-height: 1.35;
    color: #166534;
    font-family: Arial, sans-serif;
    border-radius: 0 4px 4px 0;
  }
  .callout-box.blue {
    background: #eff6ff;
    border-left-color: #2563eb;
    color: #1e40af;
  }

  /* Reference list */
  .ref-item {
    font-size: 8.8pt;
    line-height: 1.35;
    margin-bottom: 6px;
    text-align: justify;
    text-indent: -20px;
    padding-left: 20px;
    color: #1e293b;
  }
  .ref-num {
    font-family: Arial, sans-serif;
    font-weight: bold;
    color: #1e3a8a;
  }
`;
