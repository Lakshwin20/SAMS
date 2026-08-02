import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AttendanceRecord, Student, SchoolSettings, TeacherProfile } from '../types';

export function exportToExcel(
  records: AttendanceRecord[],
  filename: string,
  settings: SchoolSettings,
  teacher: TeacherProfile
) {
  const data = records.map((r, i) => ({
    'S.No': i + 1,
    'Student ID': r.studentId,
    'Student Name': r.studentName,
    'Class': r.class,
    'Section': r.section,
    'Roll No': r.rollNumber,
    'Date': r.date,
    'Time': r.time,
    'Status': r.status,
    'Subject': r.subject,
    'Period': r.period,
    'Note': r.note || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);

  // Prepend school metadata header rows
  XLSX.utils.sheet_add_aoa(worksheet, [
    [settings.schoolName],
    [`Attendance Report - Generated on ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`],
    [`Teacher: ${teacher.name} | Department: ${teacher.department}`],
    [], // Blank line before headers
  ], { origin: "A1" });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Attendance Records');
  XLSX.writeFile(workbook, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportToCSV(records: AttendanceRecord[], filename: string) {
  const headers = ['Student ID', 'Student Name', 'Class', 'Section', 'Roll No', 'Date', 'Time', 'Status', 'Subject', 'Period', 'Note'];
  const rows = records.map(r => [
    `"${r.studentId}"`,
    `"${r.studentName}"`,
    `"${r.class}"`,
    `"${r.section}"`,
    `"${r.rollNumber}"`,
    `"${r.date}"`,
    `"${r.time}"`,
    `"${r.status}"`,
    `"${r.subject}"`,
    `"${r.period}"`,
    `"${r.note || ''}"`
  ]);

  const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function generatePdfReport(
  records: AttendanceRecord[],
  title: string,
  settings: SchoolSettings,
  teacher: TeacherProfile
) {
  const doc = new jsPDF();

  // Header branding bar
  doc.setFillColor(11, 18, 32); // #0B1220
  doc.rect(0, 0, 210, 32, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(settings.schoolName, 14, 15);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Smart Attendance Management System (SAMS)`, 14, 22);
  doc.text(`Academic Year: ${settings.academicYear}`, 14, 28);

  // Document title & Metadata
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 42);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`, 14, 48);
  doc.text(`Instructor: ${teacher.name} (${teacher.department})`, 14, 53);

  // Calculate stats summary
  const total = records.length;
  const presentCount = records.filter(r => r.status === 'Present').length;
  const lateCount = records.filter(r => r.status === 'Late').length;
  const absentCount = records.filter(r => r.status === 'Absent').length;
  const rate = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;

  // Stats summary box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 58, 182, 16, 2, 2, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text(`Total Records: ${total}   |   Present: ${presentCount}   |   Late: ${lateCount}   |   Absent: ${absentCount}   |   Attendance Rate: ${rate}%`, 18, 68);

  // Table content
  const tableData = records.map((r, i) => [
    i + 1,
    r.studentId,
    r.studentName,
    `${r.class}-${r.section}`,
    r.rollNumber,
    r.date,
    r.time,
    r.status,
    r.subject,
  ]);

  autoTable(doc, {
    startY: 80,
    head: [['#', 'Student ID', 'Name', 'Class', 'Roll', 'Date', 'Time', 'Status', 'Subject']],
    body: tableData,
    headStyles: {
      fillColor: [17, 24, 39],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
    },
    didParseCell: function(data) {
      if (data.section === 'body' && data.column.index === 7) {
        const cellText = data.cell.text[0] || '';
        if (cellText === 'Present') {
          data.cell.styles.textColor = [34, 197, 94]; // Green
          data.cell.styles.fontStyle = 'bold';
        } else if (cellText === 'Late') {
          data.cell.styles.textColor = [245, 158, 11]; // Amber
          data.cell.styles.fontStyle = 'bold';
        } else if (cellText === 'Absent') {
          data.cell.styles.textColor = [239, 68, 68]; // Red
          data.cell.styles.fontStyle = 'bold';
        }
      }
    }
  });

  // Footer
  const pageCount = (doc as unknown as { internal: { getNumberOfPages: () => number } }).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${pageCount} — SAMS Attendance Management System`, 105, 290, { align: 'center' });
  }

  doc.save(`${title.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportStudentsToExcel(students: Student[], settings: SchoolSettings) {
  const data = students.map((s, i) => ({
    'S.No': i + 1,
    'Student ID': s.id,
    'Barcode': s.barcode,
    'Name': s.name,
    'Class': s.class,
    'Section': s.section,
    'Roll Number': s.rollNumber,
    'Gender': s.gender,
    'Parent Name': s.parentName,
    'Parent Contact': s.parentContact,
    'Email': s.email,
    'Address': s.address,
    'Admission No': s.admissionNumber,
    'Date of Birth': s.dateOfBirth,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  XLSX.utils.sheet_add_aoa(worksheet, [
    [settings.schoolName],
    [`Student Directory Export — ${new Date().toLocaleDateString()}`],
    [],
  ], { origin: "A1" });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');
  XLSX.writeFile(workbook, `SAMS_Students_Directory_${new Date().toISOString().split('T')[0]}.xlsx`);
}
