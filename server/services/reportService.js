import PDFDocument from 'pdfkit';

/**
 * Generate PDF Summary Report for an Interview Session
 * @param {Object} interview Mongoose Interview document with user details
 * @param {Object} res Express Response Stream
 */
export const generateInterviewPDFReport = (interview, user, res) => {
  const doc = new PDFDocument({ margin: 50 });

  const filename = `interview_report_${interview._id}.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  doc.pipe(res);

  // Header Banner
  doc.rect(0, 0, doc.page.width, 100).fill('#0f172a');
  doc.fillColor('#38bdf8').fontSize(24).font('Helvetica-Bold').text('AI Technical Interviewer', 50, 30);
  doc.fillColor('#94a3b8').fontSize(12).font('Helvetica').text('Candidate Performance Assessment Summary', 50, 60);

  doc.moveDown(3);

  // Metadata Section
  const dateStr = new Date(interview.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  doc.fillColor('#0f172a').fontSize(14).font('Helvetica-Bold').text('Candidate Details');
  doc.moveDown(0.5);

  doc.fillColor('#334155').fontSize(10).font('Helvetica');
  doc.text(`Candidate Name: ${user?.name || 'Candidate'}`);
  doc.text(`Email Address:  ${user?.email || 'N/A'}`);
  doc.text(`Target Role:    ${interview.role || 'Software Engineer'}`);
  doc.text(`Date Assessed:  ${dateStr}`);
  doc.text(`Session Status: ${interview.status.toUpperCase()}`);

  if (interview.isFallback) {
    doc.moveDown(0.5);
    doc.fillColor('#b45309').fontSize(9).text(
      'Note: The AI evaluation provider was unavailable. Scores are fallback estimates, not an AI assessment.'
    );
  }

  doc.moveDown(1.5);

  // Score Banner Box
  doc.rect(50, doc.y, doc.page.width - 100, 60).fill('#f8fafc').stroke('#e2e8f0');
  const boxY = doc.y - 50;
  const score = Number.isFinite(interview.totalScore) ? interview.totalScore : 0;
  doc.fillColor('#0284c7').fontSize(28).font('Helvetica-Bold').text(`${score}/100`, 70, boxY);
  doc.fillColor('#475569').fontSize(12).font('Helvetica').text('Overall Performance Score', 200, boxY + 10);

  doc.moveDown(3);

  // Competency Breakdown
  doc.fillColor('#0f172a').fontSize(14).font('Helvetica-Bold').text('Competency Score Breakdown');
  doc.moveDown(0.5);

  if (interview.sections && interview.sections.length > 0) {
    interview.sections.forEach(sec => {
      doc.fillColor('#1e293b').fontSize(11).font('Helvetica-Bold').text(`${sec.name}: ${sec.score}%`);
      doc.fillColor('#64748b').fontSize(9).font('Helvetica').text(sec.feedback, { width: doc.page.width - 100 });
      doc.moveDown(0.8);
    });
  } else {
    doc.fillColor('#64748b').fontSize(10).font('Helvetica').text('Section scores recorded.');
    doc.moveDown(1);
  }

  doc.moveDown(1);

  // General Feedback Summary
  doc.fillColor('#0f172a').fontSize(14).font('Helvetica-Bold').text('Executive AI Feedback');
  doc.moveDown(0.5);
  doc.fillColor('#334155').fontSize(10).font('Helvetica').text(
    interview.generalFeedback || 'No evaluation feedback is available.',
    { width: doc.page.width - 100, align: 'justify' }
  );

  // Footer
  doc.fontSize(8).fillColor('#94a3b8').text(
    'Generated automatically by AI-Powered Technical Interviewer Platform',
    50,
    doc.page.height - 40,
    { align: 'center' }
  );

  doc.end();
};

export default { generateInterviewPDFReport };
