<script lang="ts">
	import { Motion } from 'svelte-motion';
	import { FileText, Eye, Search, Wand2, FileDown } from '@lucide/svelte';

	type Mode = 'plain_ocr' | 'describe' | 'find_ref' | 'freeform' | 'markdown';

	type ModeConfig = {
		id: Mode;
		name: string;
		icon: typeof FileText | typeof Eye | typeof Search | typeof Wand2 | typeof FileDown;
		color: string;
		desc: string;
		needsInput: false | 'findTerm' | 'prompt';
	};

	type Props = {
		mode: Mode;
		onModeChange: (mode: Mode) => void;
		prompt: string;
		onPromptChange: (prompt: string) => void;
		findTerm: string;
		onFindTermChange: (findTerm: string) => void;
	};

	let { mode, onModeChange, prompt, onPromptChange, findTerm, onFindTermChange }: Props = $props();

	const modes: ModeConfig[] = [
		{
			id: 'plain_ocr',
			name: 'Plain OCR',
			icon: FileText,
			color: 'from-blue-500 to-cyan-500',
			desc: 'Extract raw text',
			needsInput: false
		},
		{
			id: 'describe',
			name: 'Describe',
			icon: Eye,
			color: 'from-violet-500 to-purple-500',
			desc: 'Image description',
			needsInput: false
		},
		{
			id: 'find_ref',
			name: 'Find',
			icon: Search,
			color: 'from-yellow-500 to-orange-500',
			desc: 'Locate specific terms',
			needsInput: 'findTerm'
		},
		{
			id: 'freeform',
			name: 'Freeform',
			icon: Wand2,
			color: 'from-fuchsia-500 to-pink-500',
			desc: 'Custom prompt',
			needsInput: 'prompt'
		},
		{
			id: 'markdown',
			name: 'Markdown',
			icon: FileDown,
			color: 'from-green-500 to-emerald-500',
			desc: 'Convert to markdown',
			needsInput: false
		}
	];

	const selectedMode = $derived(modes.find((m) => m.id === mode));
	const needsInput = $derived(selectedMode?.needsInput);
</script>

<div class="glass p-4 rounded-2xl space-y-3">
	<h3 class="text-sm font-semibold text-gray-200">Mode</h3>

	<div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
		{#each modes as m (m.id)}
			{@const Icon = m.icon}
			{@const isSelected = mode === m.id}
			<Motion
				let:motion
				whileHover={{ scale: 1.05 }}
				whileTap={{ scale: 0.95 }}
			>
				<button
					use:motion
					type="button"
					onclick={() => onModeChange(m.id)}
					class={`
                relative p-2 rounded-xl text-center transition-all
                ${isSelected ? 'glass border-white/20 shadow-lg' : 'bg-white/5 border border-white/10 hover:border-white/20'}
              `}
				>
					{#if isSelected}
						<Motion
							let:motion
							layoutId="selected-mode"
							transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
						>
							<div
								use:motion
								class={`absolute inset-0 bg-gradient-to-br ${m.color} opacity-10 rounded-xl`}
							></div>
						</Motion>
					{/if}

					<div class="relative space-y-1">
						<div
							class={`
                    w-8 h-8 mx-auto rounded-lg flex items-center justify-center
                    ${isSelected ? `bg-gradient-to-br ${m.color}` : 'bg-white/10'}
                  `}
						>
							<Icon class="w-4 h-4" />
						</div>
						<p class={`text-xs font-medium ${isSelected ? 'text-white' : 'text-gray-300'}`}>
							{m.name}
						</p>
					</div>
				</button>
			</Motion>
		{/each}
	</div>

	{#if needsInput === 'findTerm'}
		<Motion
			let:motion
			initial={{ opacity: 0, height: 0 }}
			animate={{ opacity: 1, height: 'auto' }}
			exit={{ opacity: 0, height: 0 }}
		>
			<div use:motion>
				<input
					type="text"
					value={findTerm}
					oninput={(e) => onFindTermChange(e.currentTarget.value)}
					placeholder="Enter term to find (e.g., Total, Invoice #)"
					class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500 transition-colors"
				/>
			</div>
		</Motion>
	{/if}

	{#if needsInput === 'prompt'}
		<Motion
			let:motion
			initial={{ opacity: 0, height: 0 }}
			animate={{ opacity: 1, height: 'auto' }}
			exit={{ opacity: 0, height: 0 }}
		>
			<div use:motion>
				<textarea
					value={prompt}
					oninput={(e) => onPromptChange(e.currentTarget.value)}
					placeholder="Enter your custom prompt..."
					class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500 transition-colors resize-none"
					rows="2"
				></textarea>
			</div>
		</Motion>
	{/if}
</div>
