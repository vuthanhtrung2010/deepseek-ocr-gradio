<script lang="ts">
	import { Motion } from 'svelte-motion';
	import { Sparkles, Zap, Loader2, Settings, FileText } from '@lucide/svelte';
	import ImageUpload from '$lib/components/ImageUpload.svelte';
	import ModeSelector from '$lib/components/ModeSelector.svelte';
	import ResultPanel from '$lib/components/ResultPanel.svelte';
	import AdvancedSettings from '$lib/components/AdvancedSettings.svelte';
	import { enhance } from '$app/forms';
	import type { PageProps } from './$types.js';

	let { form }: PageProps = $props();

	type Mode = 'plain_ocr' | 'describe' | 'find_ref' | 'freeform' | 'markdown';

	let mode = $state<Mode>('plain_ocr');
	let image = $state<File | null>(null);
	let imagePreview = $state<string | null>(null);
	let result = $state<any>(null);
	let loading = $state(false);
	let error = $state<string | null>(null);
	let showAdvanced = $state(false);
	let includeCaption = $state(false);
	let isPDFFile = $state(false);
	let pdfDPI = $state(200);
	let files = $state<FileList>();

	function isPDF(file: File): boolean {
		return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
	}

	// Form state
	let prompt = $state('');
	let findTerm = $state('');
	let advancedSettings = $state({
		base_size: 1024,
		image_size: 640,
		crop_mode: true,
		test_compress: false
	});

	function handleImageSelect(file: File | null) {
		if (file === null) {
			// Clear everything when removing image
			image = null;
			files = undefined;
			if (imagePreview) {
				URL.revokeObjectURL(imagePreview);
			}
			imagePreview = null;
			error = null;
			result = null;
			isPDFFile = false;
		} else {
			image = file;
			// Create a FileList for the form input
			const dt = new DataTransfer();
			dt.items.add(file);
			files = dt.files;
			isPDFFile = isPDF(file);
			imagePreview = URL.createObjectURL(file);
			error = null;
			result = null;
		}
	}

	function handleCopy() {
		if (result?.text) {
			navigator.clipboard.writeText(result.text);
		}
	}

	function handleDownload() {
		if (!result?.text) return;

		const extensions: Record<Mode, string> = {
			plain_ocr: 'txt',
			describe: 'txt',
			find_ref: 'txt',
			freeform: 'txt',
			markdown: 'md'
		};

		const ext = extensions[mode] || 'txt';
		const mimeType = mode === 'markdown' ? 'text/markdown' : 'text/plain';
		const blob = new Blob([result.text], { type: mimeType });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `deepseek-ocr-result.${ext}`;
		a.click();
		URL.revokeObjectURL(url);
	}

	// Handle form submission result
	$effect(() => {
		if (form) {
			loading = false;
			if (form.success && form.result) {
				result = form.result;
				error = null;
			} else if (form.error) {
				error = form.error;
				result = null;
			}
		}
	});
</script>

<svelte:head>
	<title>DeepSeek OCR - Next-Gen Vision AI</title>
</svelte:head>

<div class="min-h-screen relative overflow-hidden">
	<!-- Animated background -->
	<div class="fixed inset-0 -z-10">
		<div
			class="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-pink-900/20 to-cyan-900/20"
		></div>
		<div
			class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxIDAgNiAyLjY5IDYgNnMtMi42OSA2LTYgNi02LTIuNjktNi02IDIuNjktNiA2LTZ6TTI0IDZjMy4zMSAwIDYgMi42OSA2IDZzLTIuNjkgNi02IDYtNi0yLjY5LTYtNiAyLjY5LTYgNi02ek00OCAzNmMzLjMxIDAgNiAyLjY5IDYgNnMtMi42OSA2LTYgNi02LTIuNjktNi02IDIuNjktNiA2LTZ6IiBzdHJva2U9InJnYmEoMTQ3LCA1MSwgMjM0LCAwLjEpIiBzdHJva2Utd2lkdGg9IjIiLz48L2c+PC9zdmc+')] opacity-30"
		></div>
		<Motion
			let:motion
			animate={{
				scale: [1, 1.2, 1],
				opacity: [0.3, 0.5, 0.3]
			}}
			transition={{
				duration: 8,
				repeat: Infinity,
				ease: 'easeInOut'
			}}
		>
			<div
				use:motion
				class="absolute top-20 left-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
			></div>
		</Motion>
		<Motion
			let:motion
			animate={{
				scale: [1.2, 1, 1.2],
				opacity: [0.5, 0.3, 0.5]
			}}
			transition={{
				duration: 8,
				repeat: Infinity,
				ease: 'easeInOut'
			}}
		>
			<div
				use:motion
				class="absolute bottom-20 right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"
			></div>
		</Motion>
	</div>

	<!-- Header -->
	<header class="sticky top-0 z-50 glass border-b border-white/10">
		<div class="max-w-7xl mx-auto px-6 py-4">
			<div class="flex items-center justify-between">
				<Motion let:motion initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
					<div use:motion class="flex items-center gap-3">
						<div class="relative">
							<div
								class="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl blur-lg opacity-75"
							></div>
							<div
								class="relative bg-gradient-to-br from-purple-600 to-cyan-500 p-2 rounded-xl"
							>
								<Sparkles class="w-6 h-6" />
							</div>
						</div>
						<div>
							<h1 class="text-2xl font-bold gradient-text">DeepSeek OCR</h1>
							<p class="text-xs text-gray-400">Next-Gen Vision AI</p>
						</div>
					</div>
				</Motion>
			</div>
		</div>
	</header>

	<!-- Main Content -->
	<main class="max-w-7xl mx-auto px-6 py-8">
		<div class="grid lg:grid-cols-2 gap-6">
			<!-- Left Panel - Upload & Controls -->
			<Motion
				let:motion
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: 0.1 }}
			>
				<form
					use:motion
					method="POST"
					action="?/ocr"
					class="space-y-6"
					enctype="multipart/form-data"
					use:enhance={() => {
						loading = true;
						error = null;
						return async ({ update }) => {
							await update();
							loading = false;
						};
					}}
				>
					<!-- Mode Selector with integrated inputs -->
					<ModeSelector
						{mode}
						onModeChange={(m) => (mode = m)}
						{prompt}
						onPromptChange={(p) => (prompt = p)}
						{findTerm}
						onFindTermChange={(f) => (findTerm = f)}
					/>

					<!-- Hidden form fields -->
					<input type="hidden" name="mode" value={mode} />
					<input type="hidden" name="prompt" value={prompt} />
					<input type="hidden" name="grounding" value={mode === 'find_ref'} />
					<input type="hidden" name="include_caption" value={includeCaption} />
					<input type="hidden" name="find_term" value={findTerm} />
					<input type="hidden" name="schema" value="" />
					<input type="hidden" name="base_size" value={advancedSettings.base_size} />
					<input type="hidden" name="image_size" value={advancedSettings.image_size} />
					<input type="hidden" name="crop_mode" value={advancedSettings.crop_mode} />
					<input type="hidden" name="test_compress" value={advancedSettings.test_compress} />
					{#if isPDFFile}
						<input type="hidden" name="pdf_dpi" value={pdfDPI} />
					{/if}

					<!-- Image Upload -->
					<div>
						<ImageUpload onImageSelect={handleImageSelect} preview={imagePreview} />
					</div>
					<!-- Hidden file input for form submission -->
					<input type="file" name="image" class="hidden" bind:files />

					<!-- Advanced Settings Toggle -->
					<Motion
						let:motion
						whileHover={{ scale: 1.01 }}
						whileTap={{ scale: 0.99 }}
					>
						<button
							use:motion
							type="button"
							onclick={() => (showAdvanced = !showAdvanced)}
							class="w-full glass px-4 py-3 rounded-2xl flex items-center justify-between hover:bg-white/5 transition-colors"
						>
							<div class="flex items-center gap-2">
								<Settings class="w-4 h-4 text-purple-400" />
								<span class="text-sm font-medium text-gray-300">Advanced Settings</span>
							</div>
							<Motion
								let:motion
								animate={{ rotate: showAdvanced ? 180 : 0 }}
								transition={{ duration: 0.3 }}
							>
								<div use:motion>
									<svg
										class="w-4 h-4 text-gray-400"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											stroke-linecap="round"
											stroke-linejoin="round"
											stroke-width={2}
											d="M19 9l-7 7-7-7"
										/>
									</svg>
								</div>
							</Motion>
						</button>
					</Motion>

					<!-- Advanced Settings Panel -->
					{#if showAdvanced}
						<AdvancedSettings
							settings={advancedSettings}
							onSettingsChange={(s) => (advancedSettings = s)}
							{includeCaption}
							onIncludeCaptionChange={(c) => (includeCaption = c)}
						/>
					{/if}

					<!-- PDF Settings -->
					{#if isPDFFile}
						<Motion
							let:motion
							initial={{ opacity: 0, y: -10 }}
							animate={{ opacity: 1, y: 0 }}
						>
							<div use:motion class="glass p-4 rounded-2xl space-y-3">
								<div class="flex items-center gap-2">
									<FileText class="w-5 h-5 text-cyan-400" />
									<h3 class="font-semibold text-gray-200">PDF Settings</h3>
								</div>
								<div class="space-y-2">
									<label for="pdf_dpi" class="text-xs text-gray-400">
										DPI (Default: 200)
									</label>
									<input
										id="pdf_dpi"
										type="number"
										bind:value={pdfDPI}
										min="72"
										max="300"
										step="1"
										class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-cyan-500"
									/>
									<p class="text-xs text-gray-500">
										Range: 72-300. Higher DPI = Better quality but slower processing
									</p>
								</div>
							</div>
						</Motion>
					{/if}

					<!-- Action Button -->
					<Motion
						let:motion
						whileHover={!loading && image ? { scale: 1.02 } : {}}
						whileTap={!loading && image ? { scale: 0.98 } : {}}
					>
						<button
							use:motion
							type="submit"
							disabled={!image || loading}
							class={`w-full relative overflow-hidden rounded-2xl p-[2px] ${
								!image || loading ? 'opacity-50 cursor-not-allowed' : ''
							}`}
						>
							<div
								class="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-cyan-600 animate-gradient"
							></div>
							<div
								class="relative bg-dark-100 px-8 py-4 rounded-2xl flex items-center justify-center gap-3"
							>
								{#if loading}
									<Loader2 class="w-5 h-5 animate-spin" />
									<span class="font-semibold">Processing Magic...</span>
								{:else}
									<Zap class="w-5 h-5" />
									<span class="font-semibold">Analyze Image</span>
								{/if}
							</div>
						</button>
					</Motion>

					{#if error}
						<Motion
							let:motion
							initial={{ opacity: 0, y: -10 }}
							animate={{ opacity: 1, y: 0 }}
						>
							<div
								use:motion
								class="glass p-4 rounded-2xl border-red-500/50 bg-red-500/10"
							>
								<p class="text-sm text-red-400">{error}</p>
							</div>
						</Motion>
					{/if}
				</form>
			</Motion>

			<!-- Right Panel - Results -->
			<Motion
				let:motion
				initial={{ opacity: 0, y: 20 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ delay: 0.2 }}
			>
				<div use:motion>
					<ResultPanel
						{result}
						{loading}
						{imagePreview}
						onCopy={handleCopy}
						onDownload={handleDownload}
					/>
				</div>
			</Motion>
		</div>
	</main>

	<!-- Footer -->
	<footer class="mt-20 border-t border-white/10 glass">
		<div class="max-w-7xl mx-auto px-6 py-8 text-center">
			<p class="text-sm text-gray-400">
				Powered by <span class="gradient-text font-semibold">DeepSeek-OCR</span> •
				Built with <span class="text-pink-400">♥</span> using SvelteKit + FastAPI
			</p>
		</div>
	</footer>
</div>

<style>
	@keyframes gradient {
		0%,
		100% {
			background-size: 200% 200%;
			background-position: left center;
		}
		50% {
			background-size: 200% 200%;
			background-position: right center;
		}
	}

	.animate-gradient {
		animation: gradient 8s linear infinite;
	}
</style>
