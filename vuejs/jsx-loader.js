import { init, transform } from 'https://esm.sh/@esm.sh/tsx@1.5.3/es2022/tsx.mjs';

await init(fetch('https://esm.sh/@esm.sh/tsx@1.5.3/pkg/tsx_bg.wasm'));
const importMap = JSON.parse(document.querySelector('script[type="importmap"]').textContent);

async function compile(filename, map) {
	const response = await fetch(new URL(filename, import.meta.url));
	if (!response.ok) {
		throw new Error(`Failed to load ${filename}: ${response.status} ${response.statusText}`);
	}

	const result = transform({
		filename,
		code: await response.text(),
		target: 'es2022',
		importMap: map
	});
	return new TextDecoder().decode(result.code);
}

const components = [
	['some-component', 'another_comp.jsx'],
	['yet_another_comp', 'yet_another_comp.jsx']
];
const componentImports = {};
for (const [specifier, filename] of components) {
	const code = await compile(filename, importMap);
	componentImports[specifier] = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
}
const appCode = await compile('app.jsx', {
	...importMap,
	imports: { ...importMap.imports, ...componentImports }
});

const script = document.createElement('script');
script.type = 'module';
script.textContent = appCode;
document.body.append(script);
