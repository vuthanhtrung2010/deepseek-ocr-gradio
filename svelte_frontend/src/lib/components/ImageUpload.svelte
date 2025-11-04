<script lang="ts">
	import { Motion } from 'svelte-motion';
	import { Upload, Image as ImageIcon, X } from '@lucide/svelte';

	type Props = {
		onImageSelect: (file: File | null) => void;
		preview: string | null;
	};

	let { onImageSelect, preview }: Props = $props();

	let isDragActive = $state(false);
	let fileInputRef = $state<HTMLInputElement>();

	function handleDrop(e: DragEvent) {
		e.preventDefault();
		isDragActive = false;
		const files = e.dataTransfer?.files;
		if (files && files[0]) {
			onImageSelect(files[0]);
		}
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		isDragActive = true;
	}

	function handleDragLeave() {
		isDragActive = false;
	}

	function handleFileInput(e: Event) {
		const target = e.target as HTMLInputElement;
		if (target.files && target.files[0]) {
			onImageSelect(target.files[0]);
		}
	}

	function handleClick() {
		fileInputRef?.click();
	}

	function handleRemove(e: Event) {
		e.stopPropagation();
		onImageSelect(null);
	}
</script>

<div class="glass p-6 rounded-2xl space-y-4">
	<div class="flex items-center justify-between">
		<h3 class="font-semibold text-gray-200">Upload Image</h3>
		<ImageIcon class="w-5 h-5 text-purple-400" />
	</div>

	{#if !preview}
		<Motion
			let:motion
			initial={{ opacity: 0 }}
			animate={{ opacity: 1 }}
			whileHover={{ scale: 1.02 }}
			whileTap={{ scale: 0.98 }}
		>
			<div
				use:motion
				class={`
            relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
            transition-all duration-300
            ${isDragActive ? 'border-purple-500 bg-purple-500/10' : 'border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10'}
          `}
				role="button"
				tabindex="0"
				ondrop={handleDrop}
				ondragover={handleDragOver}
				ondragleave={handleDragLeave}
				onclick={handleClick}
				onkeydown={(e: KeyboardEvent) => e.key === 'Enter' && handleClick()}
			>
				<input
					bind:this={fileInputRef}
					type="file"
					accept="image/png,image/jpeg,image/jpg,image/webp,image/gif,image/bmp,application/pdf"
					onchange={handleFileInput}
					class="hidden"
				/>

				<div class="space-y-4">
					<Motion
						let:motion
						animate={{ y: isDragActive ? -10 : 0, scale: isDragActive ? 1.1 : 1 }}
					>
						<div use:motion class="flex justify-center">
							<div class="relative">
								<div
									class="absolute inset-0 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-2xl blur-xl opacity-50"
								></div>
								<div
									class="relative bg-gradient-to-br from-purple-600 to-cyan-500 p-4 rounded-2xl"
								>
									<Upload class="w-8 h-8" />
								</div>
							</div>
						</div>
					</Motion>

					<div>
						<p class="text-lg font-medium text-gray-200">
							{isDragActive ? "Drop it like it's hot! 🔥" : 'Drag & drop your image or PDF'}
						</p>
						<p class="text-sm text-gray-400 mt-1">or click to browse • PNG, JPG, WEBP, PDF up to 10MB</p>
					</div>
				</div>
			</div>
		</Motion>
	{:else}
		<Motion
			let:motion
			initial={{ opacity: 0, scale: 0.9 }}
			animate={{ opacity: 1, scale: 1 }}
		>
			<div use:motion class="relative group rounded-2xl overflow-hidden">
				<img src={preview} alt="Preview" class="w-full rounded-2xl border border-white/10" />
				<div class="absolute top-3 right-3 flex gap-2">
					<Motion
						let:motion
						whileHover={{ scale: 1.05 }}
						whileTap={{ scale: 0.95 }}
					>
						<button
							use:motion
							onclick={handleRemove}
							class="bg-red-500/90 backdrop-blur-sm px-3 py-2 rounded-full opacity-100 hover:bg-red-600 transition-colors flex items-center gap-2 shadow-lg"
							title="Remove image"
						>
							<X class="w-4 h-4" />
							<span class="text-sm font-medium">Remove</span>
						</button>
					</Motion>
				</div>
			</div>
		</Motion>
	{/if}
</div>
