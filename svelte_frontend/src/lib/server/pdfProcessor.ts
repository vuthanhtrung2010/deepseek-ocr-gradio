import { pdf } from 'pdf-to-img';

export interface PDFProcessResult {
	images: { buffer: Buffer; page: number }[];
	pageCount: number;
}

/**
 * Convert PDF to images on the server side
 * @param pdfBuffer - The PDF file buffer
 * @param dpi - DPI for rendering (default: 200)
 * @returns Array of image buffers
 */
export async function pdfToImages(
	pdfBuffer: Buffer,
	dpi: number = 200
): Promise<PDFProcessResult> {
	try {
		const images: { buffer: Buffer; page: number }[] = [];

		// Calculate scale based on DPI (default 72 DPI in PDF)
		const scale = dpi / 72;

		// Convert PDF to images using pdf-to-img
		const document = await pdf(pdfBuffer, { scale });

		// Iterate through all pages using async iteration
		let pageNum = 1;
		for await (const image of document) {
			images.push({
				buffer: image,
				page: pageNum
			});
			pageNum++;
		}

		if (images.length === 0) {
			throw new Error('Failed to convert any pages from PDF');
		}

		return {
			images,
			pageCount: images.length
		};
	} catch (error) {
		console.error('PDF processing error:', error);
		throw new Error(`Failed to process PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
	}
}

/**
 * Check if a file is a PDF based on buffer magic bytes
 */
export function isPDFBuffer(buffer: Buffer): boolean {
	// PDF files start with %PDF-
	return buffer.length >= 5 && buffer.toString('utf-8', 0, 5) === '%PDF-';
}
