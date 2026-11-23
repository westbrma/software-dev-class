import { configure, makeAutoObservable, Reaction, untracked } from 'mobx';
import { enableExternalSource } from 'solid-js';

configure({
	enforceActions: 'never'
});

let id = 0;
enableExternalSource({
	factory: (fn, trigger) => {
		const reaction = new Reaction(`externalSource@${++id}`, trigger);
		return {
			track: (x) => {
				let next;
				reaction.track(() => {
					try {
						next = fn(x);
					} catch (e) {
						alert(e);
						throw e;
					}
				});
				return next;
			},
			dispose: () => reaction.dispose()
		};
	},
	untrack: untracked
});

export const mobx_reactive = makeAutoObservable;
