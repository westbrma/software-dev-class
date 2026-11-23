/** @jsxImportSource vue */
export const SomeComponent = {
	props: {
		name: String
	},
	setup(props) {
		return () => <div>Hello World: {props.name}</div>;
	}
};
