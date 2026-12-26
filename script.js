const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data

console.log(document.querySelector("body").clientWidth);
console.log(canvas.clientWidth);


audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 128; // scary fast fourier transform, the math that lets this happen

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

ctx.fillStyle = "white";

let auvs = {
    "body_base" : {node: document.querySelector("#body_base"), circle: true},
    "body_mid" : {node: document.querySelector("#body_mid"), circle: true},
    "body_top" : {node: document.querySelector("#body_top"), circle: true},
    "left_arm" : {node: document.querySelector("#left_arm"), circle: false},
    "right_arm" : {node: document.querySelector("#right_arm"), circle: false},
    "nose" : {node: document.querySelector("#nose"), circle: false},
    "right_eye" : {node: document.querySelector("#right_eye"), circle: true},
    "left_eye" : {node: document.querySelector("#left_eye"), circle: true}
}

for (let auv of Object.values(auvs)) {
    if (auv.circle) auv.node.style.borderRadius = auv.node.offsetWidth/2 + "px";
}

function draw() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = canvas.clientWidth / data.length; // define a bar width
    console.log(canvas.clientWidth + " / " + data.length + " =  " + barWidth)

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const height = data[i]/255 * canvas.clientHeight * 0.1;

        ctx.fillRect(
            0,
            0,
            barWidth * i,
            height
        ); // create one bar!
    }
    requestAnimationFrame(draw);
}