import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export const exportToPDF = async (htmlContent, filename = "document") => {
  const container = document.createElement("div");
  container.innerHTML = htmlContent;
  container.style.cssText = `
    position: fixed; top: -9999px; left: -9999px;
    width: 794px; padding: 0;
    background: white; color: #111;
    font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6;
  `;
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 1.5,
      useCORS: true,
      backgroundColor: "#ffffff",
      logging: false,
      imageTimeout: 0,
      removeContainer: false,
    });

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    const pdfW = pdf.internal.pageSize.getWidth();
    const pdfH = pdf.internal.pageSize.getHeight();
    const imgW = pdfW;
    const imgH = (canvas.height * pdfW) / canvas.width;

    // Use JPEG with 80% quality instead of PNG — much smaller file size
    const imgData = canvas.toDataURL("image/jpeg", 0.80);

    let heightLeft = imgH;
    let position = 0;

    pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH, "", "FAST");
    heightLeft -= pdfH;

    while (heightLeft > 0) {
      position = heightLeft - imgH;
      pdf.addPage();
      pdf.addImage(imgData, "JPEG", 0, position, imgW, imgH, "", "FAST");
      heightLeft -= pdfH;
    }

    // Check size before saving
    const pdfBlob = pdf.output("blob");
    const sizeMB = (pdfBlob.size / 1024 / 1024).toFixed(2);
    console.log(`PDF size: ${sizeMB} MB`);

    if (pdfBlob.size > 5 * 1024 * 1024) {
      // Re-render at lower quality if still too big
      const imgDataLow = canvas.toDataURL("image/jpeg", 0.55);
      const pdf2 = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      let h2 = imgH;
      let p2 = 0;
      pdf2.addImage(imgDataLow, "JPEG", 0, p2, imgW, imgH, "", "FAST");
      h2 -= pdfH;
      while (h2 > 0) {
        p2 = h2 - imgH;
        pdf2.addPage();
        pdf2.addImage(imgDataLow, "JPEG", 0, p2, imgW, imgH, "", "FAST");
        h2 -= pdfH;
      }
      pdf2.save(`${filename}.pdf`);
    } else {
      pdf.save(`${filename}.pdf`);
    }

    return true;
  } finally {
    document.body.removeChild(container);
  }
};

export const exportToHTML = (htmlContent, title = "document") => {
  const full = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 0 20px; line-height: 1.7; color: #222; }
    h1 { font-size: 26px; } h2 { font-size: 16px; } h3 { font-size: 14px; }
    @media print { body { margin: 0; } }
  </style>
</head>
<body>${htmlContent}</body>
</html>`;
  const blob = new Blob([full], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title}.html`;
  a.click();
  URL.revokeObjectURL(url);
};

export const copyToClipboard = async (text) => {
  const plain = text.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  await navigator.clipboard.writeText(plain);
};
