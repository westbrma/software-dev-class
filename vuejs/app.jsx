/** @jsxImportSource vue */
import { createApp, reactive } from 'vue';
import { SomeComponent } from 'some-component';
import { AnotherComponent } from 'yet_another_comp';

function setup() {
	const l = reactive({ name: 'Mark', count: 1, some_list: ['apple'] });

	function handle_click() {
		l.count++;
		l.name += '_';
		l.some_list.push('pear');
	}

	return () => (
		<div>
			<AnotherComponent />
			<SomeComponent name={'Mark'} />
			<button onClick={handle_click}>Change Data</button>
			<div>Name: {l.name}</div>
			<div>count: {l.count}</div>
			<div>list: {l.some_list.join(',')}</div>
		</div>
	);
}

const app = {
	setup
};

createApp(app).mount('#app');
