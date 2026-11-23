import { enableExternalSource, untrack as solidUntrack } from 'solid-js';

// 1. Dependency Maps & Reactive Core
const targetMap = new WeakMap(); // Map<Target, Map<Key, Set<Function>>>
const proxyCache = new WeakMap(); // Map<RawTarget, Proxy>
const reverseCache = new WeakMap(); // Map<Proxy, RawTarget>
const observerDeps = new WeakMap();
let currentTrigger = null;

function withoutTracking(fn) {
	const previousTrigger = currentTrigger;
	currentTrigger = null;
	try {
		return fn();
	} finally {
		currentTrigger = previousTrigger;
	}
}

export function untrack(fn) {
	return solidUntrack(() => withoutTracking(fn));
}

enableExternalSource({
	factory: (fn, trigger) => {
		return {
			track(x) {
				cleanupObserver(trigger);
				const prevTrigger = currentTrigger;
				currentTrigger = trigger;
				try {
					return fn(x);
				} finally {
					currentTrigger = prevTrigger;
				}
			},
			dispose() {
				cleanupObserver(trigger);
			}
		};
	},
	untrack: withoutTracking
});

function track(target, key) {
	if (!currentTrigger) return;
	let depsMap = targetMap.get(target);
	if (!depsMap) targetMap.set(target, (depsMap = new Map()));
	let dep = depsMap.get(key);
	if (!dep) depsMap.set(key, (dep = new Set()));
	dep.add(currentTrigger);

	let deps = observerDeps.get(currentTrigger);
	if (!deps) observerDeps.set(currentTrigger, (deps = new Map()));
	let keys = deps.get(target);
	if (!keys) deps.set(target, (keys = new Set()));
	keys.add(key);
}

function cleanupObserver(observer) {
	const deps = observerDeps.get(observer);
	if (!deps) return;

	for (const [target, keys] of deps) {
		const depsMap = targetMap.get(target);
		if (!depsMap) continue;

		for (const key of keys) {
			const dep = depsMap.get(key);
			if (!dep) continue;
			dep.delete(observer);
			if (dep.size === 0) depsMap.delete(key);
		}
	}

	observerDeps.delete(observer);
}

function trigger(target, key) {
	const depsMap = targetMap.get(target);
	if (!depsMap) return;
	const dep = depsMap.get(key);
	if (dep) [...dep].forEach((solidTrigger) => solidTrigger());
}

function isObject(val) {
	return val !== null && typeof val === 'object';
}

// Special token to track full collections / sizes
const COLLECTION_ITERATOR_KEY = Symbol('collection_iterator');

// 2. Custom Interceptors for Map & Set
const collectionHandlers = {
	get(target, key, receiver) {
		// Intercept Map.prototype.get
		if (target instanceof Map && key === 'get') {
			return (mapKey) => {
				track(target, mapKey);
				const res = target.get(mapKey);
				return isObject(res) ? reactive(res) : res;
			};
		}
		// Intercept Map.prototype.set
		if (target instanceof Map && key === 'set') {
			return (mapKey, val) => {
				const hasKey = target.has(mapKey);
				const oldVal = target.get(mapKey);
				const res = target.set(mapKey, val);
				if (!hasKey) {
					trigger(target, mapKey);
					trigger(target, 'size');
					trigger(target, COLLECTION_ITERATOR_KEY);
				} else if (oldVal !== val) {
					trigger(target, mapKey);
				}
				return res;
			};
		}
		// Intercept Set.prototype.add
		if (target instanceof Set && key === 'add') {
			return (setVal) => {
				const hasVal = target.has(setVal);
				const res = target.add(setVal);
				if (!hasVal) {
					trigger(target, 'size');
					trigger(target, COLLECTION_ITERATOR_KEY);
				}
				return res;
			};
		}
		// Intercept delete for Map & Set
		if (key === 'delete') {
			return (item) => {
				const hasItem = target.has(item);
				const res = target.delete(item);
				if (hasItem) {
					if (target instanceof Map) trigger(target, item);
					trigger(target, 'size');
					trigger(target, COLLECTION_ITERATOR_KEY);
				}
				return res;
			};
		}
		// Intercept clear for Map & Set
		if (key === 'clear') {
			return () => {
				const oldSize = target.size;
				target.clear();
				if (oldSize > 0) {
					if (target instanceof Map) {
						for (const k of target.keys()) trigger(target, k);
					}
					trigger(target, 'size');
					trigger(target, COLLECTION_ITERATOR_KEY);
				}
			};
		}
		// Intercept reads on .size
		if (key === 'size') {
			track(target, 'size');
			return target.size;
		}
		// Intercept .has() queries
		if (key === 'has') {
			return (item) => {
				track(target, item);
				return target.has(item);
			};
		}
		// Intercept iterations: forEach, keys, values, entries, and Symbol.iterator
		if (key === 'forEach' || key === 'keys' || key === 'values' || key === 'entries' || key === Symbol.iterator) {
			track(target, COLLECTION_ITERATOR_KEY);
			const protoMethod = target[key];
			return (...args) => {
				// Run the original iteration bound to the raw Map/Set target
				return protoMethod.apply(target, args);
			};
		}

		// Default property lookup fallback
		const value = target[key];
		return typeof value === 'function' ? value.bind(target) : value;
	}
};

// 3. The Unified Universal Proxy Handler
const universalHandler = {
	get(target, key, receiver) {
		// If it's a Map or Set, delegate completely to specialized collection handlers
		if (target instanceof Map || target instanceof Set) {
			return collectionHandlers.get(target, key, receiver);
		}

		track(target, key);
		const value = Reflect.get(target, key, receiver);
		return isObject(value) ? reactive(value) : value;
	},

	set(target, key, value, receiver) {
		const actualTarget = reverseCache.get(receiver) || target;
		const oldValue = actualTarget[key];
		const isArray = Array.isArray(actualTarget);
		const oldLength = isArray ? actualTarget.length : undefined;

		const result = Reflect.set(actualTarget, key, value, actualTarget);

		if (oldValue !== value) {
			trigger(actualTarget, key);
			if (isArray) {
				if (key !== 'length') trigger(actualTarget, 'length');
				else if (actualTarget.length !== oldLength) {
					for (let i = actualTarget.length; i < oldLength; i++) trigger(actualTarget, String(i));
				}
			}
		}
		return result;
	}
};

// 4. Unified Factory
export function reactive(obj) {
	if (!isObject(obj)) return obj;
	if (typeof Node !== 'undefined' && obj instanceof Node) return obj;
	if (proxyCache.has(obj)) return proxyCache.get(obj);

	const rootProxy = new Proxy(obj, universalHandler);
	proxyCache.set(obj, rootProxy);
	reverseCache.set(rootProxy, obj);
	return rootProxy;
}
