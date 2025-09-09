import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fg from 'fast-glob';
import { dirname, resolve } from 'path';
import { fileURLToPath } from 'url';
import { build, defineConfig, type PluginOption } from 'vite';

const __dirname = dirname(fileURLToPath(import.meta.url));
const __pages_dirname = resolve(__dirname, 'client', 'pages');

const PRODUCTION = process.env.NODE_ENV === 'production';

// prettier-ignore
const resolveOptions = {
	alias: {
		'@client': resolve(__dirname, 'client'),
		'@server': resolve(__dirname, 'server'),
	},
};

// Add entry points
const assetInput: Record<string, string> = {};
const assetEntryFiles = fg.sync('*/index.html', { cwd: __pages_dirname });
for (const assetEntryFile of assetEntryFiles) {
	const key = assetEntryFile.split('/')[0];
	assetInput[key] = resolve(__pages_dirname, assetEntryFile);
}

export default defineConfig({
	appType: 'custom',
	root: 'client',
	plugins: [react(), tailwindcss(), buildSSR()],
	resolve: resolveOptions,
	build: {
		rollupOptions: {
			input: assetInput,
		},
		outDir: '../dist/client',
		emptyOutDir: true,
		minify: PRODUCTION,
		cssMinify: PRODUCTION,
		watch: PRODUCTION ? null : {},
	},
	envDir: '../',
});

function buildSSR(buildEnd?: (error?: Error) => Promise<void>): PluginOption {
	const serverEntryFile = 'server/entry-server.tsx';

	// Add SSR config files
	const ssrConfigInput: Record<string, string> = {};
	const ssrConfigFiles = fg.sync('**/ssr.config.ts', { cwd: __pages_dirname });
	for (const ssrConfigFile of ssrConfigFiles) {
		const outFile = ssrConfigFile.replace('/', '-').replace(/\.ts$/, '');
		ssrConfigInput[outFile] = resolve(__pages_dirname, ssrConfigFile);
	}

	return {
		name: 'build-ssr',
		apply: 'build',
		async buildStart() {
			// Build SSR server entry
			await build({
				resolve: resolveOptions,
				build: {
					ssr: serverEntryFile,
					outDir: 'dist/server',
					emptyOutDir: true,
					minify: PRODUCTION,
					cssMinify: PRODUCTION,
				},
				configFile: false,
			});
			// Watch SSR server entry for changes
			if (!PRODUCTION) {
				this.addWatchFile(resolve(__dirname, serverEntryFile));
			}

			// Build **/ssr.config.ts for dynamic imports
			await build({
				resolve: resolveOptions,
				build: {
					outDir: 'dist/server/configs',
					emptyOutDir: true,
					minify: PRODUCTION,
					rollupOptions: {
						input: ssrConfigInput,
						output: {
							entryFileNames: '[name].js',
						},
						preserveEntrySignatures: 'exports-only',
					},
				},
				configFile: false,
			});
			// Watch **/ssr.config.ts for changes
			if (!PRODUCTION) {
				for (const configFile of Object.values(ssrConfigInput)) {
					this.addWatchFile(configFile);
				}
			}
		},
		buildEnd,
	};
}
