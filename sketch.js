let cars = [];
let pedestrians = [];
let maxCars;

let resetButton;

let speedSlider;
let speedLabelMin, speedLabelMax;

  

function setup() {
  createCanvas(1200, 1200);

  // Speed Slider (1.0 to 5.0)
  speedSlider = createSlider(1.0, 5.0, 2.5, 0.1);
  speedSlider.position(50, 20);
  speedSlider.style('width', '200px');

  // Labels for speed range
  speedLabelMin = createP("1.0");
  speedLabelMin.position(30, 15);
  speedLabelMin.style("font-size", "14px");

  speedLabelMax = createP("5.0");
  speedLabelMax.position(260, 15);
  speedLabelMax.style("font-size", "14px");
}

function getSpeedMultiplier() {
  return speedSlider.value();
}function draw() {
    background(220);
    drawIntersection();
    

    // Spawn New Cars Continuously**
    if (frameCount % 30 === 0) {
        generateCars();
    }

    // Apply Game Theory Logic to Cars Near the Intersection**
    for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
            if (cars[i].detectCar(cars[j])) {
                applyGameTheory(cars[i], cars[j]);
            }
        }
    }

    for (let car of cars) {
        if (car.isStopped) {
            let safeToMove = true;
            for (let otherCar of cars) {
                if (car !== otherCar && isCrossingPaths(car, otherCar)) {
                    safeToMove = false;
                    break;
                }
            }
            if (safeToMove) car.resume();
        }
    }
    
    // Allow Lane Change Only if the Car Ahead is Stopped
    for (let i = 0; i < cars.length; i++) {
        for (let j = 0; j < cars.length; j++) {
            if (i !== j && cars[i].detectCarAhead(cars[j])) {
                if (cars[j].isStopped) {
                    cars[i].changeLane();
                }
            }
        }
    }

    // Move & Display Cars
    for (let i = cars.length - 1; i >= 0; i--) {
        cars[i].update();
        cars[i].display();

        // Remove Cars That Move Off-Screen
        if (cars[i].x < -100 || cars[i].x > width + 100 || cars[i].y < -100 || cars[i].y > height + 100) {
            cars.splice(i, 1);
        }
    }
}
