import {execFileSync} from 'child_process';
import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'fs';
import {tmpdir} from 'os';
import {join, resolve} from 'path';

it('prints content after all tab panels', () => {
    const root = mkdtempSync(join(tmpdir(), 'diplodoc-pdf-tab-panels-'));
    const pdfDir = join(root, 'pdf');

    try {
        mkdirSync(pdfDir);

        const secondPanel = Array.from({length: 50}, (_, index) => {
            return `<p>SecondPanelLine${String(index + 1).padStart(2, '0')}</p>`;
        }).join('');
        const html = `<h1 id="tabs">Tabs</h1>
          <div class="yfm-tabs">
            <div class="yfm-tab-panel active"><p>FirstPanelText</p></div>
            <div class="yfm-tab-panel">${secondPanel}</div>
          </div>
          <div class="yfm-note yfm-accent-info"><p>NoteAfterTabs</p></div>`;

        writeFileSync(
            join(pdfDir, 'pdf-page.json'),
            JSON.stringify({lang: 'en', router: {}, data: {meta: {}, html}}),
        );
        writeFileSync(
            join(pdfDir, 'pdf-page-toc.js'),
            'window.__DATA__.data.toc = {"items":[{"name":"Tabs","href":"#tabs"}]};',
        );
        execFileSync(process.execPath, [resolve('build/cmd/index.js'), '-i', root]);

        const text = execFileSync('pdftotext', ['-layout', join(root, 'single-page.pdf'), '-'], {
            encoding: 'utf8',
        });
        expect(text).toContain('FirstPanelText');

        const lastPanelLine = text.indexOf('SecondPanelLine50');
        expect(lastPanelLine).toBeGreaterThan(text.indexOf('FirstPanelText'));
        expect(text.indexOf('NoteAfterTabs')).toBeGreaterThan(lastPanelLine);
    } finally {
        rmSync(root, {recursive: true, force: true});
    }
});
