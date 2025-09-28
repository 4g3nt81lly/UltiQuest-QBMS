import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fg from 'fast-glob';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { build, defineConfig, type PluginOption } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const __pages_dirname = resolve(__dirname, 'client', 'pages');

// Add entry points
const assetInput: Record<string, string> = {};
const assetEntryFiles = fg.sync('**/index.html', { cwd: __pages_dirname });
for (const assetEntryFile of assetEntryFiles) {
	const key = dirname(assetEntryFile);
	assetInput[key] = resolve('/pages', assetEntryFile);
}

export default defineConfig({
	appType: 'custom',
	plugins: [react(), tailwindcss(), buildSSR()],
	root: 'client',
	resolve: {
		alias: {
			'@client': resolve(__dirname, 'client'),
			'@server/helpers': resolve(__dirname, 'server/helpers'),
			'@shared': resolve(__dirname, 'shared'),
		},
	},
	build: {
		rollupOptions: { input: assetInput },
		outDir: '../dist/client',
		emptyOutDir: true,
	},
	envDir: '..',
});

function buildSSR(): PluginOption {
	return {
		name: 'build-ssr',
		enforce: 'pre',
		apply: 'build',
		async configResolved(config) {
			await build({
				configFile: false,
				resolve: config.resolve,
				build: {
					ssr: true,
					rollupOptions: {
						input: ['server/entry-server.ts', 'server/main.ts'],
					},
					outDir: 'dist/server',
					emptyOutDir: true,
				},
				ssr: {
					external: ['http', 'node:path', 'node:url'],
				},
			});
		},
	};
}
