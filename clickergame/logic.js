window.onerror = (error) => {
	alert(error);
};

function getRandomInt(min, max) {
	min = Math.ceil(min);
	max = Math.floor(max);
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

const GAME_TIME = 20;
let score = 0;
let time = 0;

const el_button = document.getElementById('button');
el_button.draggable = false;

const el_score = document.getElementById('score');
const el_time = document.getElementById('time');
const successSound = new Audio('/clickergame/success.mp3');

let timer = null;
let already_clicked = false;

function button_clicked() {
	if (time <= 0 || already_clicked) return;
	score += 10;
	document.body.style.backgroundColor = '#00ff00';
	successSound.currentTime = 0;
	successSound.play();
	update_elements;
	already_clicked = true;
}

function on_tick() {
	already_clicked = false;
	document.body.style.backgroundColor = '#ff0000';
	el_button.style.left = getRandomInt(0, window.innerWidth - el_button.clientWidth);
	el_button.style.top = getRandomInt(0, window.innerHeight - el_button.clientHeight);
	time--;
	update_elements();

	if (time <= 0) {
		clearInterval(timer);
	}
}

function update_elements() {
	el_score.innerText = 'Score:' + score;
	el_time.innerText = 'Time:' + time;
}

function start_game() {
	score = 0;
	already_clicked = false;
	time = GAME_TIME;
	clearInterval(timer);
	timer = setInterval(on_tick, 500);
	el_button.onpointerenter = button_clicked;
}
