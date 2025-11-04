<script lang="ts">
	import { Motion } from 'svelte-motion';
	import { Sliders } from '@lucide/svelte';

	type Settings = {
		base_size: number;
		image_size: number;
		crop_mode: boolean;
		test_compress: boolean;
	};

	type Props = {
		settings: Settings;
		onSettingsChange: (settings: Settings) => void;
		includeCaption: boolean;
		onIncludeCaptionChange: (value: boolean) => void;
	};

	let { settings, onSettingsChange, includeCaption, onIncludeCaptionChange }: Props = $props();

	function handleChange(key: keyof Settings, value: number | boolean) {
		onSettingsChange({
			...settings,
			[key]: value
		});
	}
</script>

<Motion
	let:motion
	initial={{ opacity: 0, height: 0 }}
	animate={{ opacity: 1, height: 'auto' }}
	exit={{ opacity: 0, height: 0 }}
>
	<div use:motion class="glass p-6 rounded-2xl space-y-4">
		<div class="flex items-center gap-2">
			<Sliders class="w-5 h-5 text-purple-400" />
			<h3 class="font-semibold text-gray-200">Advanced Settings</h3>
		</div>

		<div class="grid grid-cols-2 gap-4">
			<div class="space-y-2">
				<label for="base_size" class="text-xs text-gray-400">Base Size</label>
				<input
					id="base_size"
					type="number"
					value={settings.base_size}
					oninput={(e) => handleChange('base_size', parseInt(e.currentTarget.value))}
					class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
				/>
			</div>

			<div class="space-y-2">
				<label for="image_size" class="text-xs text-gray-400">Image Size</label>
				<input
					id="image_size"
					type="number"
					value={settings.image_size}
					oninput={(e) => handleChange('image_size', parseInt(e.currentTarget.value))}
					class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
				/>
			</div>

			<div class="space-y-2">
				<label for="crop_mode" class="text-xs text-gray-400">Crop Mode</label>
				<select
					id="crop_mode"
					value={settings.crop_mode ? 'true' : 'false'}
					onchange={(e) => handleChange('crop_mode', e.currentTarget.value === 'true')}
					class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
				>
					<option value="true">Enabled</option>
					<option value="false">Disabled</option>
				</select>
			</div>

			<div class="space-y-2">
				<label for="test_compress" class="text-xs text-gray-400">Test Compress</label>
				<select
					id="test_compress"
					value={settings.test_compress ? 'true' : 'false'}
					onchange={(e) => handleChange('test_compress', e.currentTarget.value === 'true')}
					class="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-purple-500"
				>
					<option value="false">Disabled</option>
					<option value="true">Enabled</option>
				</select>
			</div>
		</div>

		<div class="pt-2 border-t border-white/10">
			<label class="flex items-center gap-2 cursor-pointer">
				<input
					type="checkbox"
					checked={includeCaption}
					onchange={(e) => onIncludeCaptionChange(e.currentTarget.checked)}
					class="accent-purple-500"
				/>
				<span class="text-sm text-gray-300">Include image caption</span>
			</label>
		</div>
	</div>
</Motion>
