import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { SavedTime } from '../store/workoutStore';

// Export times to CSV
export const exportToCSV = async (times: SavedTime[], filename?: string): Promise<boolean> => {
  try {
    // CSV Header
    const headers = ['ID', 'Date', 'Time', 'Formatted Time', 'Type', 'Category', 'Note', 'Has Voice Note', 'Laps Count'];
    
    // CSV Rows
    const rows = times.map(time => {
      const date = new Date(time.date).toISOString();
      const hasVoice = time.voiceNoteUri ? 'Yes' : 'No';
      const lapsCount = time.laps?.length || 0;
      const note = time.note ? `"${time.note.replace(/"/g, '""')}"` : '';
      const category = time.category || '';
      
      return [
        time.id,
        date,
        time.time,
        time.formattedTime,
        time.timerType,
        category,
        note,
        hasVoice,
        lapsCount
      ].join(',');
    });
    
    const csvContent = [headers.join(','), ...rows].join('\n');
    
    // Generate filename
    const dateStr = new Date().toISOString().split('T')[0];
    const finalFilename = filename || `timer_run_export_${dateStr}.csv`;
    const fileUri = `${FileSystem.documentDirectory}${finalFilename}`;
    
    // Write file
    await FileSystem.writeAsStringAsync(fileUri, csvContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    
    // Share file
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Export Timer Run Data',
        UTI: 'public.comma-separated-values-text'
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    return false;
  }
};

// Export times to simple text format (for sharing)
export const exportToText = (times: SavedTime[]): string => {
  const lines = times.map(time => {
    const date = new Date(time.date).toLocaleDateString();
    const timeStr = time.formattedTime;
    const type = time.timerType.charAt(0).toUpperCase() + time.timerType.slice(1);
    let line = `[${date}] ${timeStr} (${type})`;
    if (time.note) {
      line += ` - ${time.note}`;
    }
    if (time.laps && time.laps.length > 0) {
      line += `\n  Laps: ${time.laps.map(l => l.formattedTime).join(', ')}`;
    }
    return line;
  });
  
  return `Timer Run - Export\n${'='.repeat(30)}\n\n${lines.join('\n\n')}`;
};

// Generate PDF content (HTML for PDF conversion)
export const generatePDFContent = (times: SavedTime[], title?: string): string => {
  const htmlTitle = title || 'Timer Run - Time Records';
  const dateGenerated = new Date().toLocaleDateString();
  
  const rows = times.map(time => {
    const date = new Date(time.date).toLocaleDateString();
    const dateTime = new Date(time.date).toLocaleTimeString();
    const lapsHtml = time.laps && time.laps.length > 0 
      ? `<br><small style="color:#666">Laps: ${time.laps.map(l => l.formattedTime).join(', ')}</small>` 
      : '';
    const noteHtml = time.note ? `<br><small style="color:#888">${time.note}</small>` : '';
    
    return `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eee;">${date}<br><small style="color:#888">${dateTime}</small></td>
        <td style="padding:8px;border-bottom:1px solid #eee;font-weight:bold;font-family:monospace;">${time.formattedTime}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;text-transform:capitalize;">${time.timerType}${lapsHtml}${noteHtml}</td>
        <td style="padding:8px;border-bottom:1px solid #eee;">${time.category || '-'}</td>
      </tr>
    `;
  }).join('');
  
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${htmlTitle}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 20px; color: #333; }
        h1 { color: #8B5CF6; margin-bottom: 5px; }
        .date { color: #888; font-size: 14px; margin-bottom: 30px; }
        table { width: 100%; border-collapse: collapse; }
        th { background: #8B5CF6; color: white; padding: 12px 8px; text-align: left; }
        .footer { margin-top: 30px; text-align: center; color: #888; font-size: 12px; }
        .stats { background: #f5f5f5; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
        .stats span { margin-right: 20px; }
      </style>
    </head>
    <body>
      <h1>${htmlTitle}</h1>
      <p class="date">Generated on ${dateGenerated}</p>
      
      <div class="stats">
        <span><strong>Total Records:</strong> ${times.length}</span>
        <span><strong>Types:</strong> ${[...new Set(times.map(t => t.timerType))].join(', ')}</span>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Time</th>
            <th>Type</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
      
      <div class="footer">
        <p>Exported from Timer Run App</p>
      </div>
    </body>
    </html>
  `;
};

// Export to PDF (using HTML -> Print)
export const exportToPDF = async (times: SavedTime[], title?: string): Promise<boolean> => {
  try {
    const htmlContent = generatePDFContent(times, title);
    const dateStr = new Date().toISOString().split('T')[0];
    const filename = `timer_run_export_${dateStr}.html`;
    const fileUri = `${FileSystem.documentDirectory}${filename}`;
    
    await FileSystem.writeAsStringAsync(fileUri, htmlContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/html',
        dialogTitle: 'Export Timer Run Data',
      });
    }
    
    return true;
  } catch (error) {
    console.error('Error exporting to PDF:', error);
    return false;
  }
};
