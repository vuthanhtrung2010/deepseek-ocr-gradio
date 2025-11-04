<script lang="ts">
	import { onMount } from 'svelte';
	import { Motion } from 'svelte-motion';
	import {
		Copy,
		Download,
		Sparkles,
		Loader2,
		CheckCircle2,
		ChevronDown
	} from '@lucide/svelte';
	import MarkdownIt from 'markdown-it';

	type Box = {
		label: string;
		box: [number, number, number, number];
	};

	type Result = {
		text: string;
		raw_text?: string;
		boxes?: Box[];
		image_dims?: { w: number; h: number };
		metadata?: Record<string, any>;
	};

	type Props = {
		result: Result | null;
		loading: boolean;
		imagePreview: string | null;
		onCopy: () => void;
		onDownload: () => void;
	};

	let { result, loading, imagePreview, onCopy, onDownload }: Props = $props();

	let canvasRef = $state<HTMLCanvasElement>();
	let imgRef = $state<HTMLImageElement>();
	let imageLoaded = $state(false);

	const md = new MarkdownIt();

	// Check if text looks like HTML
	const isHTML = $derived(
		result?.text &&
			(result.text.includes('<table') ||
				result.text.includes('<tr>') ||
				result.text.includes('<td>') ||
				result.text.includes('<div') ||
				result.text.includes('<p>') ||
				result.text.includes('<h1') ||
				result.text.includes('<h2'))
	);

	// Check if it looks like markdown
	const isMarkdown = $derived(
		result?.text &&
			!isHTML &&
			(result.text.includes('##') ||
				result.text.includes('**') ||
				result.text.includes('```') ||
				result.text.includes('- ') ||
				result.text.includes('|'))
	);

	function drawBoxes() {
		if (!result?.boxes?.length || !canvasRef || !imgRef) {
			console.log('❌ Cannot draw - missing:', {
				hasBoxes: !!result?.boxes?.length,
				hasCanvas: !!canvasRef,
				hasImgRef: !!imgRef
			});
			return;
		}

		console.log('🎨 Drawing boxes:', result.boxes);

		const img = imgRef;
		const canvas = canvasRef;
		const ctx = canvas.getContext('2d');

		if (!ctx) return;

		console.log('📐 Image dimensions:', {
			displayWidth: img.offsetWidth,
			displayHeight: img.offsetHeight,
			naturalWidth: img.naturalWidth,
			naturalHeight: img.naturalHeight,
			imageDims: result.image_dims
		});

		// Set canvas size to match displayed image
		canvas.width = img.offsetWidth;
		canvas.height = img.offsetHeight;

		ctx.clearRect(0, 0, canvas.width, canvas.height);

		// Calculate scale factors
		const scaleX = img.offsetWidth / (result.image_dims?.w || img.naturalWidth);
		const scaleY = img.offsetHeight / (result.image_dims?.h || img.naturalHeight);

		console.log('📏 Scale factors:', { scaleX, scaleY });

		// Draw boxes
		result.boxes.forEach((box, idx) => {
			const [x1, y1, x2, y2] = box.box;
			const colors = ['#00ff00', '#00ffff', '#ff00ff', '#ffff00', '#ff0066'];
			const color = colors[idx % colors.length];

			// Scale coordinates
			const sx = x1 * scaleX;
			const sy = y1 * scaleY;
			const sw = (x2 - x1) * scaleX;
			const sh = (y2 - y1) * scaleY;

			console.log(`📦 Box ${idx} (${box.label}):`, {
				original: [x1, y1, x2, y2],
				scaled: [sx, sy, sx + sw, sy + sh],
				dimensions: { width: sw, height: sh }
			});

			// Draw semi-transparent fill
			ctx.fillStyle = color + '33';
			ctx.fillRect(sx, sy, sw, sh);

			// Draw thick neon border
			ctx.strokeStyle = color;
			ctx.lineWidth = 4;
			ctx.shadowColor = color;
			ctx.shadowBlur = 10;
			ctx.strokeRect(sx, sy, sw, sh);
			ctx.shadowBlur = 0;

			// Label background
			if (box.label) {
				ctx.font = 'bold 14px Inter';
				const metrics = ctx.measureText(box.label);
				const padding = 8;
				const labelHeight = 24;

				ctx.fillStyle = color;
				ctx.fillRect(sx, sy - labelHeight, metrics.width + padding * 2, labelHeight);

				// Label text
				ctx.fillStyle = '#000';
				ctx.fillText(box.label, sx + padding, sy - 7);
			}
		});

		console.log('✅ Finished drawing', result.boxes.length, 'boxes');
	}

	// Trigger drawing when image loads
	$effect(() => {
		if (imageLoaded && result?.boxes?.length) {
			console.log('🚀 Image loaded, drawing boxes now');
			drawBoxes();
		}
	});

	// Reset imageLoaded when result changes
	$effect(() => {
		if (result) {
			imageLoaded = false;
		}
	});

	// Redraw on window resize
	onMount(() => {
		const handleResize = () => {
			if (imageLoaded && result?.boxes?.length) {
				console.log('📐 Window resized, redrawing');
				drawBoxes();
			}
		};

		window.addEventListener('resize', handleResize);
		return () => window.removeEventListener('resize', handleResize);
	});

	function handleImageLoad() {
		console.log('🖼️ Image loaded, triggering draw');
		imageLoaded = true;
	}

	async function copyRaw() {
		if (result?.raw_text) {
			await navigator.clipboard.writeText(result.raw_text);
		}
	}
</script>

<div class="glass p-6 rounded-2xl space-y-4 h-full">
	<div class="flex items-center justify-between">
		<div class="flex items-center gap-2">
			<Sparkles class="w-5 h-5 text-purple-400" />
			<h3 class="font-semibold text-gray-200">Results</h3>
		</div>

		{#if result}
			<div class="flex gap-2">
				<Motion let:motion whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
					<button
						use:motion
						onclick={onCopy}
						class="glass glass-hover p-2 rounded-lg"
						title="Copy to clipboard"
					>
						<Copy class="w-4 h-4" />
					</button>
				</Motion>
				<Motion let:motion whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
					<button
						use:motion
						onclick={onDownload}
						class="glass glass-hover p-2 rounded-lg"
						title="Download"
					>
						<Download class="w-4 h-4" />
					</button>
				</Motion>
			</div>
		{/if}
	</div>

	{#if loading}
		<Motion
			let:motion
			key="loading"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
		>
			<div use:motion class="flex flex-col items-center justify-center py-20 space-y-4">
				<div class="relative">
					<Motion
						let:motion
						animate={{ rotate: 360 }}
						transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
					>
						<div
							use:motion
							class="w-16 h-16 border-4 border-purple-500/20 border-t-purple-500 rounded-full"
						></div>
					</Motion>
					<div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
						<Loader2 class="w-8 h-8 text-purple-400" />
					</div>
				</div>
				<p class="text-sm text-gray-400 animate-pulse">Processing your image with AI magic...</p>
			</div>
		</Motion>
	{:else if result}
		<Motion
			let:motion
			key="result"
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, y: -20 }}
		>
			<div use:motion class="space-y-4">
				<!-- Preview with boxes -->
				{#if imagePreview && result.boxes && result.boxes.length > 0}
					<div class="relative rounded-xl overflow-hidden border border-white/10 bg-black">
						<img
							bind:this={imgRef}
							src={imagePreview}
							alt="Result"
							class="w-full block"
							onload={handleImageLoad}
						/>
						<canvas
							bind:this={canvasRef}
							class="absolute top-0 left-0 w-full h-full pointer-events-none"
							style="display: block;"
						></canvas>
					</div>
				{/if}

				<!-- Text result -->
				<div class="bg-white/5 border border-white/10 rounded-xl p-4 max-h-96 overflow-y-auto">
					{#if isHTML}
						<div
							class="prose prose-invert prose-sm max-w-none"
							style="color: #e5e7eb;"
						>
							{@html result.text}
						</div>
					{:else if isMarkdown}
						<div class="prose prose-invert prose-sm max-w-none">
							{@html md.render(result.text)}
						</div>
					{:else}
						<pre class="text-sm text-gray-200 whitespace-pre-wrap font-mono">{result.text}</pre>
					{/if}
				</div>

				<!-- Raw Response Viewer -->
				{#if result.raw_text}
					<details class="glass rounded-xl overflow-hidden">
						<summary
							class="px-4 py-3 cursor-pointer flex items-center justify-between hover:bg-white/5 transition-colors"
						>
							<span class="text-sm font-medium text-gray-300">🔍 Raw Model Response</span>
							<ChevronDown class="w-4 h-4 text-gray-400" />
						</summary>
						<div class="px-4 py-3 border-t border-white/10 space-y-2">
							<p class="text-xs text-gray-400 mb-2">
								Unprocessed output from the model (useful for debugging)
							</p>
							<div class="bg-black/30 rounded-lg p-3 max-h-64 overflow-y-auto">
								<pre
									class="text-xs text-green-400 font-mono whitespace-pre-wrap break-words select-all">{result.raw_text}</pre>
							</div>
							<div class="flex gap-2 mt-2">
								<button
									onclick={copyRaw}
									class="text-xs px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg transition-colors"
								>
									Copy Raw
								</button>
								<span class="text-xs text-gray-500 py-1">
									{result.raw_text.length} characters
								</span>
							</div>
						</div>
					</details>
				{/if}

				<!-- Metadata & Debug Info -->
				<details class="glass rounded-xl overflow-hidden">
					<summary
						class="px-4 py-3 cursor-pointer flex items-center justify-between hover:bg-white/5 transition-colors"
					>
						<span class="text-sm font-medium text-gray-300">⚙️ Metadata & Debug Info</span>
						<ChevronDown class="w-4 h-4 text-gray-400" />
					</summary>
					<div class="px-4 py-3 border-t border-white/10 space-y-3">
						{#if result.metadata}
							<div>
								<p class="text-xs text-gray-400 mb-2">Processing Metadata</p>
								<pre class="text-xs text-gray-500 whitespace-pre-wrap">{JSON.stringify(
										result.metadata,
										null,
										2
									)}</pre>
							</div>
						{/if}
						{#if result.boxes && result.boxes.length > 0}
							<div>
								<p class="text-xs text-gray-400 mb-2">
									Parsed Bounding Boxes ({result.boxes.length})
								</p>
								<div class="bg-black/30 rounded-lg p-2 space-y-1 max-h-32 overflow-y-auto">
									{#each result.boxes as box, idx}
										<div class="text-xs font-mono">
											<span class="text-cyan-400">Box {idx + 1}:</span>
											<span class="text-purple-400">{box.label}</span>
											<span class="text-gray-500">
												[{box.box.map((n) => Math.round(n)).join(', ')}]
											</span>
										</div>
									{/each}
								</div>
								<p class="text-xs text-gray-500 mt-2">
									Coordinates are scaled from model output (0-999) to image pixels
								</p>
							</div>
						{/if}
					</div>
				</details>

				<!-- Success indicator -->
				<Motion let:motion initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
					<div use:motion class="flex items-center justify-center gap-2 text-green-400">
						<CheckCircle2 class="w-5 h-5" />
						<span class="text-sm font-medium">Processing complete!</span>
					</div>
				</Motion>
			</div>
		</Motion>
	{:else}
		<Motion
			let:motion
			key="empty"
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			exit={{ opacity: 0 }}
		>
			<div use:motion class="flex flex-col items-center justify-center py-20 space-y-4">
				<div class="relative">
					<Motion
						let:motion
						animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
						transition={{ duration: 3, repeat: Infinity }}
					>
						<div use:motion class="w-20 h-20 bg-purple-500/20 rounded-full blur-xl"></div>
					</Motion>
					<div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
						<Sparkles class="w-10 h-10 text-purple-400" />
					</div>
				</div>
				<div class="text-center">
					<p class="text-lg font-medium text-gray-300">Ready to process</p>
					<p class="text-sm text-gray-500 mt-1">
						Upload an image and hit analyze to see the magic!
					</p>
				</div>
			</div>
		</Motion>
	{/if}
</div>
