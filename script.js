const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas
const h1 = document.querySelector("h1");

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
};

let audioCtx; // lets us interact with the browser's audio
let analyzer; // the audio analyzer!
let data; // frequency data


audio.onplay = () => { // upon playing the song
    h1.style.display = "none";

    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio 
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 1024; // scary fast fourier transform, the math that lets this happen

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

ctx.fillStyle = "white";

let auvs = {
    "body_base" : {node: document.querySelector("#body_base"), circle: true, shading: true},
    "body_mid" : {node: document.querySelector("#body_mid"), circle: true, shading: true},
    "body_top" : {node: document.querySelector("#body_top"), circle: true, shading: true},
    "left_arm" : {node: document.querySelector("#left_arm"), circle: false, shading: false},
    "right_arm" : {node: document.querySelector("#right_arm"), circle: false, shading: false},
    "nose" : {node: document.querySelector("#nose"), circle: false, shading: false},
    "right_eye" : {node: document.querySelector("#right_eye"), circle: true, shading: false},
    "left_eye" : {node: document.querySelector("#left_eye"), circle: true, shading: false}
}

for (let key of Object.keys(auvs)) {
    const auv = auvs[key];
    if (auv.circle) auv.node.style.borderRadius = auv.node.offsetWidth/2 + "px";

    if (auv.shading) {
        let shading = document.querySelector("#" + key + "_shading");
        shading.style.width = auv.node.clientWidth + "px";
        shading.style.top = auv.node.style.top;
        shading.style.left = auv.node.style.left;
    }
}


function average(lst) {
    let sum = 0;
    for (let num of lst) sum += num;
    return sum / lst.length;
}


function draw() { // define a function called 'draw'
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = canvas.clientWidth / data.length; // define a bar width
    const avg = average(data);

    auvs["left_arm"].node.style.rotate = 230 - avg/255 * 250 + "deg";
    auvs["right_arm"].node.style.rotate = -50 + avg/255 * 250 + "deg";

    auvs["body_mid"].node.style.animationDuration = Math.round(1.8 * ((1-avg/300))) + "s";
    auvs["body_mid"].node.style.animationDuration = Math.round(1.4 * ((1-avg/300))) + "s";
    

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const height = data[i]/255 * canvas.clientHeight * 0.6;


        ctx.fillRect(
            barWidth * i,
            0,
            barWidth,
            height
        ); // create one bar!
    }
    requestAnimationFrame(draw);
}