import { fail } from '@sveltejs/kit';
import type { Actions } from './$types.js';
import { pdfToImages, isPDFBuffer } from '$lib/server/pdfProcessor.js';
import { ENVIRONMENT } from "$env/static/private";

const API_BASE = ENVIRONMENT === 'docker' ? 'http://backend:8000/api' : 'http://localhost:8000/api';

export const actions = {
	ocr: async ({ request, fetch }) => {
		const formData = await request.formData();
		const imageFile = formData.get('image') as File | null;

		if (!imageFile) {
			return fail(400, { error: 'No image provided' });
		}

		try {
			const buffer = Buffer.from(await imageFile.arrayBuffer());
			const isPDF = isPDFBuffer(buffer);

			// If it's a PDF, process it differently
			if (isPDF) {
				const dpi = parseInt(formData.get('pdf_dpi') as string || '200');
				const pdfResult = await pdfToImages(buffer, dpi);
				const pageResults = [];

				// Process each page
				for (const pageImage of pdfResult.images) {
					const pageFormData = new FormData();
					
					// Use Bun's native File with buffer (convert Buffer to Uint8Array)
					const pageFile = new File([new Uint8Array(pageImage.buffer)], `page-${pageImage.page}.png`, { type: 'image/png' });
					pageFormData.append('image', pageFile);
					
					// Copy all other form fields
					for (const [key, value] of formData.entries()) {
						if (key !== 'image' && key !== 'pdf_dpi') {
							pageFormData.append(key, value as string);
						}
					}

					// Send to backend with native fetch; let fetch set the multipart boundary
					const response = await fetch(`${API_BASE}/ocr`, {
						method: 'POST',
						body: pageFormData
					});

					if (response.ok) {
						const data = await response.json();
						pageResults.push(data);
					} else {
						const errText = await response.text();
						console.error(`Page OCR error (${response.status}):`, errText);
					}
				}

				// Merge results - extract text from each page result
				const mergedText = pageResults
					.map((r) => r.text || '')
					.join('\n');

				const allBoxes = pageResults.flatMap((r, idx) =>
					(r.boxes || []).map((box: any) => ({
						...box,
						page: idx + 1
					}))
				);

				return {
					success: true,
					result: {
						...pageResults[0],
						text: mergedText,
						boxes: allBoxes,
						pages: pageResults.length,
						metadata: {
							...pageResults[0]?.metadata,
							total_pages: pageResults.length
						}
					}
				};
			}

			// Regular image processing
			// Need to recreate FormData because the file stream was consumed when we read arrayBuffer()
			const newFormData = new FormData();
			
			// Use Bun's native File with buffer (convert Buffer to Uint8Array)
			const newImageFile = new File([new Uint8Array(buffer)], imageFile.name, { type: imageFile.type });
			newFormData.append('image', newImageFile);
			
			// Copy all other form fields
			for (const [key, value] of formData.entries()) {
				if (key !== 'image') {
					newFormData.append(key, value as string);
				}
			}

			// Use native fetch for regular image processing
			const response = await fetch(`${API_BASE}/ocr`, {
				method: 'POST',
				body: newFormData
			});

			if (!response.ok) {
				let errorMessage = 'An error occurred during processing';
				try {
					const errorJson = await response.json();
					errorMessage = errorJson.detail || errorMessage;
				} catch {
					errorMessage = await response.text() || errorMessage;
				}
				console.error(`Backend error (${response.status}):`, errorMessage);
				return fail(response.status, { error: errorMessage });
			}

			const result = await response.json();
			return { success: true, result };
		} catch (error) {
			console.error('OCR error:', error);
			return fail(500, {
				error: error instanceof Error ? error.message : 'An error occurred during processing'
			});
		}
	}
} satisfies Actions;
