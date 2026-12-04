import {PaperFormat} from 'puppeteer-core';

export const PUPPETEER_PAGE_OPTIONS = {
    format: 'a4' as PaperFormat,
    printBackground: true,
    margin: {top: '40px', bottom: '40px'},
    displayHeaderFooter: true,
};

export const PDF_DIRENAME = 'pdf';
export const PDF_FILENAME = 'single-page.pdf';
export const PDF_SOURCE_FILENAME = 'pdf-source.html';
export const PDF_PAGE_DATA_FILENAME = `${PDF_DIRENAME}/pdf-page.json`;
export const SINGLE_PAGE_DATA_FILENAME = 'single-page.json';

export enum Status {
    SUCCESS,
    FAIL,
}

export const CHROMIUM_RESOLVER_OPTIONS = {
    revision: '',
    detectionPath: '',
    folderName: '.chromium-browser-snapshots',
    defaultHosts: ['https://storage.googleapis.com', 'https://npm.taobao.org/mirrors'],
    hosts: [],
    cacheRevisions: 2,
    retry: 3,
    silent: false,
};

export const PUPPETEER_BROWSER_LAUNCH_OPTIONS = {
    headless: true,
    args: ['--no-sandbox'],
};

export const PUPPETEER_PROCESS_LIMIT = 5;

export const FONTS_INJECTION = `
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono&family=Inter:opsz@14..32&display=swap" rel="stylesheet">
`.trim();

export const FONTS_OVERRIDE = `
    <style>
        body.yfm {
            font-family: 'Inter' !important;
            font-weight: 400 !important;
        }

        body.yfm code {
            font-family: 'Atkinson Hyperlegible Mono' !important;
            font-weight: 400 !important;
        }

        * {
            text-rendering: geometricprecision !important;
        }
    </style>
`.trim();

export const PDF_STYLE_OVERRIDE = `
    html, body {
        -webkit-text-size-adjust: 100%;
        text-size-adjust: 100%;
    }

    .pdf-page-wrapper {
        page-break-after: always;
        page-break-inside: avoid;
    }

    .pdf-page-wrapper:last-child {
        page-break-after: avoid;
    }

    @media print {
        .yfm .yfm-table-container > table[data-header-rows] > thead {
            display: table-header-group;
            break-inside: avoid;
        }

        /* Prevent double page-break: pdf-page-wrapper has page-break-after: always,
           and h1/h2[data-original-article] inside it gets page-break-before: always
           from print.css — two adjacent breaks create a blank page. */
        .pdf-page-wrapper h1[data-original-article],
        .pdf-page-wrapper h2[data-original-article],
        nav .toc h2[data-original-article] {
            page-break-before: avoid;
        }

        .pdf .yfm-tab {
            display: none !important;
        }

        .pdf .yfm-tab-panel {
            /* Keep every visible panel in the print flow. */
            position: relative;
        }

        .pdf .no-break {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            margin-bottom: 20px !important;
        }
    }

    .pdf-starting-pages, nav {
        page-break-after: always;
    }

    /* page-constructor has min-height: 100vh from bundle CSS which creates blank pages in PDF */
    .yfm-page-constructor,
    .pc-page-constructor,
    .pc-page-constructor__wrapper,
    .pc-layout,
    .pc-layout__content {
        min-height: 0 !important;
        height: auto !important;
    }

    .pdf-page-wrapper:has(.yfm-page-constructor[data-rendered="false"]),
    .pdf-page-wrapper:has(
        .yfm-page-constructor[data-hydrated="false"] .pc-constructor-row > .col:empty
    ) {
        display: none;
    }

    .pdf-ending-pages {
        page-break-before: always;
    }

    .pc-card-layout-block .row {
        display: block;
        margin: 0;
    }

    .pc-card-layout-block__item {
        display: inline-block;
        vertical-align: top;
        width: 50%;
        max-width: 50%;
        box-sizing: border-box;
        page-break-inside: avoid;
        break-inside: avoid-page;
    }

    .pc-card-layout-block__item > a {
        display: block;
        width: 100%;
        text-decoration: none;
        color: inherit;
    }

    .pc-header-block__content-inner {
        flex: 0 0 100%;
        max-width: 100%;
    }

    .pdf > main, nav {
        margin: 0 auto;
        min-width: 200px;
        max-width: 980px;
        padding: 45px;
        position: relative !important;
    }

    .pdf > main .yfm-page-constructor {
        transform: scale(0.95);
    }

    .yfm .yfm-table-container {
        position: static !important;
        height: fit-content !important;
        overflow: visible !important;
    }

    .yfm .yfm-table-container > table {
        position: static !important;
        transform: scale(1) !important;
        zoom: 0.9 !important;
    }

    .yfm .yfm-table-container > table th,
    .yfm .yfm-table-container > table td {
        white-space: normal;
    }

    .yfm table[sticky-header] {
        position: static;
        overflow: visible;
        display: table;
    }

    .yfm table[sticky-header] thead,
    .yfm table[sticky-header] tbody,
    .yfm table[sticky-header] tr,
    .yfm table[sticky-header] th,
    .yfm table[sticky-header] td {
        position: static;
        white-space: normal;
    }

    p[sticky-header] {
        display: none;
    }

    .shadow, .card, [class*="shadow"] {
        box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.1);
    }

    pre, pre code {
        white-space: pre-wrap !important;
        word-break: break-all !important;
        overflow: visible !important;
    }

    .pdf > main {
        padding-bottom: 0;
        overflow-wrap: break-word;
    }

    .pdf h1, .pdf h2, .pdf h3, .pdf h4, .pdf h5, .pdf h6 {
        page-break-after: avoid;
        page-break-inside: avoid;
        break-after: avoid-page;
        break-inside: avoid-page;
    }

    .pdf p, .pdf h2, .pdf h3 {
        orphans: 3;
        widows: 3;
    }

    .pdf tr, .pdf pre {
        page-break-inside: avoid;
        break-inside: avoid-page;
    }

    .pdf .yfm-cut-title {
        page-break-after: avoid;
        break-after: avoid-page;
    }

    .yfm-note-content *:last-child {
        margin-bottom: 0;
    }

    .pdf.yfm > main table {
        display: table;
    }

    .pdf .yfm-tab-panel::before {
        display: block;
        page-break-after: avoid;
        break-after: avoid-page;
    }

    .pdf.yfm > main .yfm-term_title {
        border-bottom: 1px dotted;
    }

    .pdf.yfm > main .yfm-term_title a {
        color: inherit;
        text-decoration: none;
    }

    .pdf.yfm > main .yfm-term_dfn {
        position: static;
        display: block;
        margin-top: 24px;
        padding: 16px 0 0;
        border-top: 1px solid rgba(0, 0, 0, 0.2);
        box-shadow: none;
        font-size: 0.85em;
    }

    .pdf.yfm > main .yfm-term_dfn::before {
        box-shadow: none;
    }

    .pdf.yfm > main .yfm-term_dfn + .yfm-term_dfn {
        margin-top: 16px;
        padding-top: 0;
        border-top: none;
    }
`;

export const RTL_LANGS = [
    'ar',
    'arc',
    'ckb',
    'dv',
    'fa',
    'ha',
    'he',
    'khw',
    'ks',
    'ps',
    'sd',
    'ur',
    'uz_AF',
    'yi',
];
