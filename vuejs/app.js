import { createApp, ref, defineComponent, h, reactive } from 'vue';
/*
createApp({
	setup() {
		const message = ref('Hello from Vue 3 and esm.sh!');
		const count = ref(0);

		return { message, count };
	}
}).mount('#app');*/

const app = defineComponent({
	setup() {
		let l = reactive({
			name: 'Mark',
			count: 1
		});

		// function handle_click() {
		// 	alert('hi');
		// 	l.count++;
		// }

		setInterval(() => {
			l.count++;
		}, 1000);
		//return () =>
		//h('div', { class: 'card' }, [h('h1', `Hello World: ${l.count}`), h('button', { onClick: handle_click }, 'test')]);

		return () => h('div', { innerHTML: `<button onClick="${handle_click}">count: ${l.count}</button>` });
	}
});

createApp(app).mount('#app');
