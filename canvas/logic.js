const app = new PIXI.Application();

const boxes = [];

// const s = new PIXI.Sprite(
// 	'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWL7WMjEzdHB3MYBmB8Nh7Y1ROFjAIloiCwZPblPPqtw&s=10'
// );
// app.stage.addChild(s);

function make_box(color, xpos) {
	const g = new PIXI.Graphics().rect(-5, -5, 10, 10).fill(color);
	g.x = xpos;
	g.y = 100;
	g.scale.set(10);
	app.stage.addChild(g);
	boxes.push(g);
}

async function start() {
	// Initialize the application
	await app.init({ antialias: true, resizeTo: window, autoStart: true });

	// Append the application canvas to the document body
	document.body.appendChild(app.canvas);

	app.ticker.add((ticker) => {
		// Runs every frame before rendering

		on_frame(ticker.deltaTime);
	});

	make_box(0xffffff, 100);
	make_box(0x00ff00, 300);
}

function testForAABB(object1, object2) {
	const bounds1 = object1.getBounds();
	const bounds2 = object2.getBounds();

	return (
		bounds1.x < bounds2.x + bounds2.width &&
		bounds1.x + bounds1.width > bounds2.x &&
		bounds1.y < bounds2.y + bounds2.height &&
		bounds1.y + bounds1.height > bounds2.y
	);
}

function on_frame(deltaTime) {
	const g = boxes[0];
	//g.y += deltaTime * 1;
	if (keysPressed.has('ArrowRight')) {
		g.x += 1 * deltaTime;
	} else if (keysPressed.has('ArrowLeft')) {
		g.x -= 1 * deltaTime;
	} else if (keysPressed.has('Space')) {
		g.y -= 20 * deltaTime;
	}

	if (testForAABB(g, boxes[1])) {
		g.tint = 0x0000ff;
	} else {
		g.tint = 0xff0000;
	}
}

start();

const keysPressed = new Set();

window.addEventListener('keydown', (e) => {
	keysPressed.add(e.code);
});

window.addEventListener('keyup', (e) => {
	keysPressed.delete(e.code);
});
