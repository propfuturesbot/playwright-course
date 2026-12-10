import { useEffect, useState } from 'react';
import { formatDate } from '../../lib/format';
import { Exercise, PlaygroundPage } from './Index';

function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const CSV = ['sku,name,stock', 'DSK-100,Standing desk,14', 'CHR-210,Task chair,32', 'LMP-330,Desk lamp,57', ''].join('\n');

function reportText(now: number): string {
  return [
    'Orderly stock report',
    `Generated: ${formatDate(now)}`,
    '',
    'Standing desk: 14 in stock',
    'Task chair: 32 in stock',
    'Desk lamp: 57 in stock',
    '',
    'Total items: 103',
    '',
  ].join('\n');
}

export function DownloadsPage() {
  const [preparing, setPreparing] = useState(false);
  const [done, setDone] = useState(0);

  // The slow download starts 2 seconds after the click.
  useEffect(() => {
    if (!preparing) return;
    const timer = window.setTimeout(() => {
      saveBlob(new Blob(['Orderly archive\n\nThis file took 2 seconds to prepare.\n'], { type: 'text/plain' }), 'orderly-archive.txt');
      setPreparing(false);
      setDone((count) => count + 1);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [preparing]);

  return (
    <PlaygroundPage title="Downloads practice" intro="Four ways a page can start a download.">
      <Exercise id="link-download" title="Link with the download attribute">
        <p>
          <a href="/downloads/orderly-sample.txt" download="orderly-sample.txt">
            Download sample file
          </a>
        </p>
      </Exercise>

      <Exercise id="blob-download" title="Blob created in the page">
        <button type="button" className="button" onClick={() => saveBlob(new Blob([CSV], { type: 'text/csv' }), 'stock.csv')}>
          Download stock CSV
        </button>
      </Exercise>

      <Exercise id="report-download" title="Generated text report">
        <p>The report text is built when you click, with today's date in it.</p>
        <button
          type="button"
          className="button"
          onClick={() => saveBlob(new Blob([reportText(Date.now())], { type: 'text/plain' }), 'stock-report.txt')}
        >
          Generate report
        </button>
      </Exercise>

      <Exercise id="slow-download" title="Download that starts after 2 seconds">
        <button type="button" className="button" disabled={preparing} onClick={() => setPreparing(true)}>
          Prepare archive
        </button>
        <p className="result">
          {preparing ? 'Preparing archive...' : done > 0 ? 'Archive downloaded' : 'Archive not requested'}
        </p>
      </Exercise>
    </PlaygroundPage>
  );
}
