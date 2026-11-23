import { createSignal } from 'solid-js';
//import { render } from 'solid-js/web';
import html from 'solid-js/html';
import { render } from '@solidjs/web';
import h from 'solid-js/h';

//import { reactive } from './reactive.js';
import { mobx_reactive } from './rmobx.js';

class State {
	constructor() {
		this.count = 0;
		mobx_reactive(this);
	}
}

function Counter() {
	//let s = reactive({ count: 0 });
	let s = new State();
	return html`
		<button
			onClick=${() => {
				s.count++;
			}}
		>
			Clicked ${() => s.count} times
		</button>
	`;
	//return h('button', { onClick: () => s.count++ }, 'Count: ', s.count);
}

render(Counter, document.getElementById('app'));
