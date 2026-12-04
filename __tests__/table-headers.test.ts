import {execFileSync} from 'child_process';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'fs';
import {tmpdir} from 'os';
import {join, resolve} from 'path';

const longTableRows = 100;
const pageData = 'pdf-page.json';
const tocData = 'pdf-page-toc.js';

function dataRows(count: number) {
    return Array.from({length: count}, (_, index) => {
        const label = `DataRow${String(index + 1).padStart(3, '0')}`;

        return {label, html: `<tr><td>${label}</td><td>Table content</td></tr>`};
    });
}

function headerTable(headers: string[], rows: ReturnType<typeof dataRows>) {
    const headerRows = headers.map(
        (header) => `<tr data-header="true"><th colspan="2" scope="col">${header}</th></tr>`,
    );

    return `<table data-header-rows="${headers.length}"><thead>${headerRows.join(
        '',
    )}</thead><tbody>${rows.map((row) => row.html).join('')}</tbody></table>`;
}

function writeInput(root: string, name: string, html: string) {
    const pdfDir = join(root, name, 'pdf');
    mkdirSync(pdfDir, {recursive: true});
    writeFileSync(
        join(pdfDir, pageData),
        JSON.stringify({
            lang: 'en',
            router: {},
            data: {meta: {}, html: `<h1 id="tables">Tables</h1>${html}`},
        }),
    );
    writeFileSync(
        join(pdfDir, tocData),
        'window.__DATA__.data.toc = {"items":[{"name":"Tables","href":"#tables"}]};',
    );
}

function pdfPages(root: string, name: string) {
    return execFileSync('pdftotext', ['-layout', join(root, name, 'single-page.pdf'), '-'], {
        encoding: 'utf8',
    }).split('\f');
}

function expectRowsOnce(pages: string[], rows: ReturnType<typeof dataRows>) {
    const text = pages.join('\n');

    for (const {label} of rows) {
        expect(text.match(new RegExp(label, 'g'))).toEqual([label]);
    }
}

describe('table headers in generated PDFs', () => {
    const root = mkdtempSync(join(tmpdir(), 'diplodoc-pdf-table-headers-'));
    const longRows = dataRows(longTableRows);
    const shortRows = dataRows(2);
    const singleHeader = ['HeadingAlpha'];
    const threeHeaders = ['HeadingAlpha', 'HeadingBeta', 'HeadingGamma'];

    beforeAll(() => {
        writeInput(root, 'one', headerTable(singleHeader, longRows));
        writeInput(root, 'three', headerTable(threeHeaders, longRows));
        writeInput(root, 'short', headerTable(singleHeader, shortRows));
        writeInput(
            root,
            'none',
            `<table><tbody>${longRows.map((row) => row.html).join('')}</tbody></table>`,
        );
        writeInput(
            root,
            'rowspan',
            `<table data-header-rows="1"><tbody>
              <tr data-header="true"><th rowspan="2" scope="col">CrossBoundary</th><th scope="col">HeadingAlpha</th></tr>
              <tr><td>FirstBodyCell</td></tr>
              ${longRows.map((row) => row.html).join('')}
            </tbody></table>`,
        );

        execFileSync(process.execPath, [resolve('build/cmd/index.js'), '-i', root]);
    });

    afterAll(() => {
        rmSync(root, {recursive: true, force: true});
    });

    it.each([
        ['one', singleHeader],
        ['three', threeHeaders],
    ])('repeats all header rows on each page of the %s-row case', (name, headers) => {
        const pages = pdfPages(root, name);
        const tablePages = pages.filter((page) => page.includes('DataRow'));

        expect(tablePages.length).toBeGreaterThan(1);
        expectRowsOnce(pages, longRows);

        for (const page of tablePages) {
            const firstDataRow = page.indexOf('DataRow');
            const headerText = page.slice(0, firstDataRow);
            expect(headerText.match(/Heading(?:Alpha|Beta|Gamma)/g)).toEqual(headers);
            expect(page.match(/Heading(?:Alpha|Beta|Gamma)/g)).toEqual(headers);
        }
    });

    it('prints the header once when the table fits on a page', () => {
        const pages = pdfPages(root, 'short');
        expect(pages.filter((page) => page.includes('DataRow'))).toHaveLength(1);
        expect(pages.join('\n').match(/HeadingAlpha/g)).toEqual(singleHeader);
        expectRowsOnce(pages, shortRows);
    });

    it('keeps body rows without adding a header', () => {
        const pages = pdfPages(root, 'none');
        expect(pages.filter((page) => page.includes('DataRow')).length).toBeGreaterThan(1);
        expect(pages.join('\n')).not.toContain('HeadingAlpha');
        expectRowsOnce(pages, longRows);
    });

    it('keeps a header with a rowspan crossing its boundary in the same row group', () => {
        const pages = pdfPages(root, 'rowspan');
        const text = pages.join('\n');
        expect(text.match(/HeadingAlpha/g)).toEqual(singleHeader);
        expect(text.match(/CrossBoundary/g)).toEqual(['CrossBoundary']);
        expect(text.match(/FirstBodyCell/g)).toEqual(['FirstBodyCell']);
        expectRowsOnce(pages, longRows);
    });
});
