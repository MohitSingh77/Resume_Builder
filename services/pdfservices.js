const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');

const generateResumePDF = async (userDetails, selectedModel, atsScore) => {
  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([612, 792]); // Letter size
  const { width, height } = page.getSize();
  
  // Embed standard font
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  // Colors based on model (just a basic accent)
  const accentColor = rgb(0.42, 0.24, 0.88); // #6C3CE1

  // Draw a left-side accent bar
  page.drawRectangle({
    x: 0,
    y: 0,
    width: 15,
    height,
    color: accentColor,
  });

  let y = height - 60;

  // 1. Name
  page.drawText(userDetails.name || 'Full Name', {
    x: 50,
    y,
    size: 32,
    font: boldFont,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 35;

  // 2. Profession
  page.drawText(userDetails.profession || 'Professional', {
    x: 50,
    y,
    size: 18,
    font: font,
    color: accentColor,
  });
  y -= 40;

  // 3. Divider
  page.drawLine({
    start: { x: 50, y },
    end: { x: 250, y },
    thickness: 2,
    color: rgb(0.8, 0.8, 0.8),
  });
  y -= 30;

  // 4. Summary / Projects
  const projectText = userDetails.projects || 'Experienced professional with proven success in delivering high-impact projects.';
  page.drawText('PROJECTS & EXPERIENCE', {
    x: 50,
    y,
    size: 12,
    font: boldFont,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 20;

  // Wrap text manually (simplified)
  const lines = projectText.match(/.{1,70}(?:\s|$)/g) || [projectText];
  lines.forEach(line => {
    page.drawText(line.trim(), {
      x: 50,
      y,
      size: 11,
      font: font,
      color: rgb(0.2, 0.2, 0.2),
    });
    y -= 18;
  });
  y -= 20;

  // 5. Social & Contact
  page.drawText('CONTACT & SOCIAL', {
    x: 50,
    y,
    size: 12,
    font: boldFont,
    color: rgb(0.06, 0.09, 0.16),
  });
  y -= 20;

  const socials = [
    `📞 ${userDetails.phone || 'N/A'}`,
    `🐙 ${userDetails.socialLinks?.github || ''}`,
    `🔗 ${userDetails.socialLinks?.linkedin || ''}`,
  ].filter(s => !s.includes('N/A') && !s.includes('undefined'));

  socials.forEach(s => {
    page.drawText(s, {
      x: 50,
      y,
      size: 10,
      font: font,
      color: rgb(0.3, 0.3, 0.3),
    });
    y -= 16;
  });

  // 6. Footer with ATS Score & Model
  const footerY = 50;
  page.drawText(`Built with ResumeForge • ATS Score: ${atsScore || '--'} • Model: ${selectedModel || 'Professional'}`, {
    x: 50,
    y: footerY,
    size: 8,
    font: font,
    color: rgb(0.6, 0.6, 0.6),
  });

  // 7. Model Accent (tiny badge)
  page.drawRectangle({
    x: width - 120,
    y: footerY,
    width: 80,
    height: 16,
    color: accentColor,
  });
  page.drawText(selectedModel || 'Resume', {
    x: width - 115,
    y: footerY + 3,
    size: 8,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  return await pdfDoc.save();
};

module.exports = { generateResumePDF };
