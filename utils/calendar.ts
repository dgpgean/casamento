
import { Wedding } from '../types';

export function getGoogleCalendarUrl(wedding: Wedding): string {
  const start = wedding.date.replace(/-/g, '') + 'T' + wedding.startTime.replace(/:/g, '') + '00Z';
  const end = wedding.date.replace(/-/g, '') + 'T' + wedding.endTime.replace(/:/g, '') + '00Z';
  const details = `Wedding Gig for ${wedding.clientName}\nNotes: ${wedding.notes}\nChords: ${wedding.chordSheetUrl || 'N/A'}`;
  
  return `https://www.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Wedding Gig: ' + wedding.clientName)}&dates=${start}/${end}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(wedding.location)}`;
}

export function downloadIcsFile(wedding: Wedding) {
  const start = wedding.date.replace(/-/g, '') + 'T' + wedding.startTime.replace(/:/g, '') + '00Z';
  const end = wedding.date.replace(/-/g, '') + 'T' + wedding.endTime.replace(/:/g, '') + '00Z';
  
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Wedding Gig: ${wedding.clientName}`,
    `DESCRIPTION:Wedding Gig for ${wedding.clientName}\\nNotes: ${wedding.notes}\\nChords: ${wedding.chordSheetUrl || 'N/A'}`,
    `LOCATION:${wedding.location}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `wedding-${wedding.clientName.replace(/\s+/g, '-')}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
