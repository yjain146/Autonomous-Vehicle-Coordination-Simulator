
class GameTheory {
    static cooperate = "COOPERATE";
    static defect = "DEFECT";
    
    static decideAction(carA, carB) {
        // Right-of-way takes priority over game theory
        if (this.hasRightOfWay(carA, carB)) return this.cooperate;
        if (this.hasRightOfWay(carB, carA)) return this.defect;
        
        // Prisoner's Dilemma payoff matrix
        const payoffMatrix = {
            [this.cooperate]: {
                [this.cooperate]: { A: -1, B: -1 }, // Both yield
                [this.defect]: { A: -3, B: 0 }      // A yields, B goes
            },
            [this.defect]: {
                [this.cooperate]: { A: 0, B: -3 },   // A goes, B yields
                [this.defect]: { A: -2, B: -2 }     // Both risk collision
            }
        };
        
        // Simple strategy: defect if other car is far, cooperate if close
        const distance = dist(carA.x, carA.y, carB.x, carB.y);
        return distance < 100 ? this.cooperate : this.defect;
    }
    
    static hasRightOfWay(carA, carB) {
        
        if (carA.isEmergency) return true;
        if (carB.isEmergency) return false;
        
        const aDir = this.getDirection(carA);
        const bDir = this.getDirection(carB);
        
        // Right-hand rule
        if ((aDir === "north" && bDir === "west") ||
            (aDir === "west" && bDir === "south") ||
            (aDir === "south" && bDir === "east") ||
            (aDir === "east" && bDir === "north")) {
            return false;
        }
        
        return true;
    }
    
    static getDirection(car) {
        if (car.baseSpeedY < 0) return "north";
        if (car.baseSpeedY > 0) return "south";
        if (car.baseSpeedX > 0) return "east";
        if (car.baseSpeedX < 0) return "west";
        return "none";
    }
}
class Car {
    constructor(x, y, speedX, speedY, rotation, col, type = "car") {
        this.type = type;
        this.isTruck = (type === "truck");
        this.isAmbulance = (type === "ambulance");
        this.shouldStopForAmbulance = false;
        this.accelDelay = this.isTruck ? 0.98 : 1.0;
        this.x = x;
        this.y = y;
        this.baseSpeedX = speedX * random(0.8, 1.2);
        this.baseSpeedY = speedY * random(0.8, 1.2);
        this.rotation = rotation;
        this.color = col;
        this.width = 30;
        this.height = this.isTruck ? 80 : 50;
        this.id = Math.floor(Math.random() * 10000);
        this.isStopped = false;
        this.isDecelerating = false;
        this.isIndicating = false;
        this.defaultSpeed = 2; // fallback
    }

    isInAmbulanceZone(ambulance) {
        if (!ambulance.isAmbulance || this.isAmbulance) return false;
        
        // Square zone size (200px around ambulance center)
        const zoneSize = 500;
        const ambulanceCenterX = ambulance.x + ambulance.width/2;
        const ambulanceCenterY = ambulance.y + ambulance.height/2;
        
        // Check if this car is within the square zone
        return (
            this.x > ambulanceCenterX - zoneSize/2 &&
            this.x < ambulanceCenterX + zoneSize/2 &&
            this.y > ambulanceCenterY - zoneSize/2 &&
            this.y < ambulanceCenterY + zoneSize/2
        );
    }
    detectAmbulanceBehind() {
        for (let other of cars) {
          if (other.isAmbulance && other.id !== this.id) {
            let dx = other.x - this.x;
            let dy = other.y - this.y;
      
            // Depending on car direction
            if (this.rotation === 0 && dy > 0 && abs(dx) < 20 && dy < 100) { // car moving up
              return true;
            } else if (this.rotation === 90 && dx > 0 && abs(dy) < 20 && dx < 100) { // car moving right
              return true;
            } else if (this.rotation === 180 && dy < 0 && abs(dx) < 20 && abs(dy) < 100) { // down
              return true;
            } else if (this.rotation === 270 && dx < 0 && abs(dy) < 20 && abs(dx) < 100) { // left
              return true;
            }
          }
        }
        return false;
      }
      estimatePayoff(action, others) {
        let risk = 0;
        for (let other of others) {
            if (this.isCrossingPaths(other)) {
                if (action === "go") risk += 10;
                else risk += 0;
            }
        }
    
        let timeLoss = action === "wait" ? 5 : 0;
        return 100 - risk - timeLoss; // higher is better
    }
    

      

    update() {
        let speedMultiplier = getSpeedMultiplier();
        let effectiveSpeedX = this.baseSpeedX * speedMultiplier;
        let effectiveSpeedY = this.baseSpeedY * speedMultiplier;

        if (!this.isAmbulance) {
            for (let other of cars) {
                if (other.isAmbulance && this.isInAmbulanceZone(other)) {
                    // Check if moving in same direction (within 45 degrees)
                    const angleDiff = Math.abs(this.rotation - other.rotation) % 360;
                    const isSameDirection = angleDiff < 45 || angleDiff > 315;
                    
                    if (!isSameDirection) {
                        this.stop();
                        return; // Skip rest of update if stopped
                    }
                }
            }
        }
    
        // Resume movement if no longer in ambulance zone
        if (this.isStopped) {
            let shouldResume = true;
            for (let other of cars) {
                if (other.isAmbulance && this.isInAmbulanceZone(other)) {
                    shouldResume = false;
                    break;
                }
            }
            if (shouldResume) {
                this.resume();
            }
        }
    


        for (let other of cars) {
            if (other.isAmbulance && this.isInAmbulanceZone(other)) {
                this.isStopped = true;
                return; // Skip the rest of the update if stopped for ambulance
            }
        }

        for (let other of cars) {
            if (other.isAmbulance && this.isInAmbulanceZone(other)) {
                const angleDiff = Math.abs(this.rotation - other.rotation) % 360;
                const isSameDirection = angleDiff < 45 || angleDiff > 315;
                
                if (!isSameDirection) {
                    this.isStopped = true;
                    return; // Skip rest of update if stopped
                }
            }
        }
        
        // And make sure to resume when out of zone
        if (this.isStopped) {
            let shouldResume = true;
            for (let other of cars) {
                if (other.isAmbulance && this.isInAmbulanceZone(other)) {
                    shouldResume = false;
                    break;
                }
            }
            if (shouldResume) {
                this.isStopped = false;
            }
        }

        for (let otherCar of cars) {
            if (this !== otherCar && this.detectCarAhead(otherCar)) {
                if (this.type !== "truck") {
                    this.decelerate();
                    return;
                }
            }
        }

        this.x += effectiveSpeedX;
        this.y += effectiveSpeedY;
        if (this.detectAmbulanceBehind()) {
            this.tryLaneChange();
          }
        
        
        // Stop for ambulance
        if (this.type !== "ambulance" && this.shouldStopForAmbulance) {
            this.isStopped = true;
        }
        if (!this.isAmbulance) {
            for (let other of cars) {
              if (other.isAmbulance) {
                let dx = this.x - other.x;
                let dy = this.y - other.y;
          
                let angleDiff = abs(this.rotation - other.rotation) % 360;
                let isParallel = (angleDiff < 10 || abs(angleDiff - 360) < 10);
                let isOpposite = abs(angleDiff - 180) < 10;
                let isPerpendicular = abs(angleDiff - 90) < 10 || abs(angleDiff - 270) < 10;
          
                // Calculate position relative to ambulance's frame
                let angleRad = radians(-other.rotation);
                let relX = dx * cos(angleRad) - dy * sin(angleRad);
                let relY = dx * sin(angleRad) + dy * cos(angleRad);
          
                let detectWidth = 300;
                let detectLength = 300;
          
                let inDetectionZone = (relY > 0 && relY < detectLength && abs(relX) < detectWidth / 2);
          
                if (inDetectionZone) {
                  if (isParallel) {
                    this.tryLaneChange(); // 🚘 Give way
                  } else if (isPerpendicular) {
                    this.isStopped = true;
                    this.baseSpeedX = 0;
                    this.baseSpeedY = 0; // 🛑 Stop
                  }
                }
              }
            }
          }
          
        if (this.isStopped) return;
    }

    decelerate() {
        if (!this.isDecelerating) {
            let factor = this.type === "truck" ? 0.97 : 0.9;
            this.baseSpeedX *= factor;
            this.baseSpeedY *= factor;
            this.isDecelerating = true;
            setTimeout(() => this.isDecelerating = false, 1000);
        }
    }

    stop() {
        this.isStopped = true;
    }

    resume() {
        this.isStopped = false;
    }

    detectCarAhead(otherCar) {
        let detectionWidth = 80;
        let detectionLength = 70;
        let zoneX = this.x;
        let zoneY = this.y;

        if (this.baseSpeedY < 0) zoneY -= detectionLength;
        else if (this.baseSpeedY > 0) zoneY += this.height;
        else if (this.baseSpeedX > 0) {
            zoneX += this.width;
            detectionWidth = detectionLength;
            detectionLength = this.height;
        } else if (this.baseSpeedX < 0) {
            zoneX -= detectionLength;
            detectionWidth = detectionLength;
            detectionLength = this.height;
        }

        return (
            otherCar.x > zoneX - detectionWidth / 2 &&
            otherCar.x < zoneX + detectionWidth / 2 &&
            otherCar.y > zoneY - detectionLength / 2 &&
            otherCar.y < zoneY + detectionLength / 2
        );
    }

    detectCar(otherCar) {
        let detectionRange = 100;
        let distance = dist(this.x, this.y, otherCar.x, otherCar.y);

        let isAhead = this.baseSpeedY < 0 && otherCar.y < this.y && abs(this.x - otherCar.x) < this.width;
        let isBehind = this.baseSpeedY > 0 && otherCar.y > this.y && abs(this.x - otherCar.x) < this.width;
        let isLeft = this.baseSpeedX < 0 && otherCar.x < this.x && abs(this.y - otherCar.y) < this.height;
        let isRight = this.baseSpeedX > 0 && otherCar.x > this.x && abs(this.y - otherCar.y) < this.height;

        this.isIndicating = distance < detectionRange && (isAhead || isBehind || isLeft || isRight);
        return this.isIndicating;
    }


    display() {
        push();
        translate(this.x + this.width / 2, this.y + this.height / 2);
        rotate(radians(this.rotation));
        rectMode(CENTER);
        noStroke();

        if (this.isAmbulance) {
            push();
            translate(-this.width/2, -this.height/2); // Reset to car origin
            noStroke();
            fill(255, 0, 0, 50); // Semi-transparent red
            rect(-100, -100, 500, 500); // Square zone centered on ambulance
            pop();
        }

        if (this.type === "ambulance") {
            // Red left
            fill(255, 0, 0);
            rect(-this.width / 4, 0, this.width / 2, this.height, 5);
            // White right
            fill(255);
            rect(this.width / 4, 0, this.width / 2, this.height, 5);
            // Siren
            fill(0, 0, 255);
            ellipse(0, -this.height / 2 + 5, 10, 10);
            // Cross
            fill(255, 0, 0);
            rect(this.width / 4, 0, 5, 18);
            rect(this.width / 4, 0, 18, 5);
        } else if (this.type === "truck") {
            fill(120); // main body
            rect(0, 0, this.width, this.height, 6);
          
            fill(90); // front cabin
            rect(0, -this.height / 2 + 15, this.width, 20, 4);
          
            if (this.isDecelerating) {
              fill(255, 0, 0); // brake light
              ellipse(0, this.height / 2 - 5, 6, 6);
            }
          
            fill(255, 255, 150, 180); // headlights
            ellipse(-this.width / 4, -this.height / 2 + 5, 4, 4);
            ellipse(this.width / 4, -this.height / 2 + 5, 4, 4);
          }
          
        else {
            fill(this.isDecelerating ? color(255, 150, 0) : this.color);
            stroke(0);
            strokeWeight(1);
            rect(0, 0, this.width, this.height, 10);
        }

        // Brake lights
        if (this.isDecelerating) {
            fill(255, 0, 0);
            ellipse(0, this.height / 2 - 5, 6, 6);
        }

        // Headlights
        fill(255, 255, 150, 180);
        ellipse(-this.width / 4, -this.height / 2 + 5, 4, 4);
        ellipse(this.width / 4, -this.height / 2 + 5, 4, 4);

        // Turn indicators
        if (this.isIndicating && frameCount % 30 < 15) {
            fill(255, 255, 0);
            ellipse(-this.width / 2 + 5, -this.height / 4, 6, 6);
            ellipse(this.width / 2 - 5, -this.height / 4, 6, 6);
        }

        pop();
        if (this.isAmbulance) {
            push();
            translate(this.x, this.y);
            rotate(radians(this.rotation));
            noFill();
            stroke(255, 0, 0, 100);
            strokeWeight(1);
            rect(-100, -100, 200, 200); // Square detection zone
            pop();
        }
          
    }
    
}

// Added lane-change helpers
Car.prototype.changeLane = function() {
    // Simple lane change: shift laterally depending on direction
    const laneOffset = 40;
    if (this.baseSpeedX !== 0) {
        // horizontal movement — adjust y
        this.y += (random() > 0.5 ? laneOffset : -laneOffset);
    } else if (this.baseSpeedY !== 0) {
        // vertical movement — adjust x
        this.x += (random() > 0.5 ? laneOffset : -laneOffset);
    }
    this.isIndicating = true;
    setTimeout(() => this.isIndicating = false, 500);
};

Car.prototype.tryLaneChange = function() {
    // Try lane change if nearby space is free (simple behavior)
    this.changeLane();
};

function applyGameTheory(carA, carB) {
    let stopBuffer = 100;
    let intersectionX = width / 2;
    let intersectionY = height / 2;

    let carADistance = dist(carA.x, carA.y, intersectionX, intersectionY);
    let carBDistance = dist(carB.x, carB.y, intersectionX, intersectionY);

    let carAApproaching = carADistance < stopBuffer;
    let carBApproaching = carBDistance < stopBuffer;

    // Ignore if both are going the same way
    if (carA.baseSpeedX === carB.baseSpeedX && carA.baseSpeedY === carB.baseSpeedY) return;

    // Yielding to ambulances
    if (carAApproaching && carBApproaching && isCrossingPaths(carA, carB)) {
        if (carA.type === "ambulance" && carB.type !== "ambulance") {
            carB.stop();
        } else if (carB.type === "ambulance" && carA.type !== "ambulance") {
            carA.stop();
        } else {
            // General priority logic (applies to trucks too)
            if (carADistance < carBDistance) {
                carB.stop();
            } else {
                carA.stop();
            }
        }
    }

    // Resume if intersection is clear
    for (let car of [carA, carB]) {
        if (car.isStopped) {
            let safeToMove = true;
            for (let otherCar of cars) {
                if (car !== otherCar && isCrossingPaths(car, otherCar)) {
                    if (otherCar.type === "ambulance") {
                        safeToMove = false;
                        break;
                    }
                }
            }
            if (safeToMove) car.resume();
        }
    }
}



Car.prototype.getDetectionZone = function () {
    let detectionRange = 100;
    let zoneWidth = this.width * 2;
    let zoneHeight = detectionRange * 1.2;

    let zoneX = this.x;
    let zoneY = this.y;

    if (this.baseSpeedY < 0) {
        zoneY -= detectionRange;
    } else if (this.baseSpeedY > 0) {
        zoneY += this.height;
    } else if (this.baseSpeedX > 0) {
        zoneX += this.width;
        zoneWidth = detectionRange;
        zoneHeight = this.height * 2;
    } else if (this.baseSpeedX < 0) {
        zoneX -= detectionRange;
        zoneWidth = detectionRange;
        zoneHeight = this.height * 2;
    }

    return { x: zoneX, y: zoneY, w: zoneWidth, h: zoneHeight };
};


function isCrossingPaths(carA, carB) {
    let intersectionZone = 70;

    let futureAX = carA.x + carA.baseSpeedX * 15;
    let futureAY = carA.y + carA.baseSpeedY * 15;
    let futureBX = carB.x + carB.baseSpeedX * 15;
    let futureBY = carB.y + carB.baseSpeedY * 15;

    return (
        abs(futureAX - futureBX) < intersectionZone &&
        abs(futureAY - futureBY) < intersectionZone
    );
}


function generateCars() {
    let laneOffset = 35; // Distance from divider to ensure proper lane usage

    let spawnPoints = [
        // Northbound lanes
        { x: width/2 - 120, y: height, speedX: 0, speedY: -2, rotation: 0, lane: "VUR" },
        { x: width/2 - 50, y: height, speedX: 0, speedY: -2, rotation: 0, lane: "VUL" },
        
        // Southbound lanes
        { x: width/2 + 20, y: 0, speedX: 0, speedY: 2, rotation: 180, lane: "VLR" },
        { x: width/2 + 90, y: 0, speedX: 0, speedY: 2, rotation: 180, lane: "VLL" },
        
        // Westbound lanes
        { x: width, y: height/2 - 130, speedX: -2, speedY: 0, rotation: 270, lane: "HUL" },
        { x: width, y: height/2 - 60, speedX: -2, speedY: 0, rotation: 270, lane: "HLL" },
        
        // Eastbound lanes
        { x: 0, y: height/2 + 10, speedX: 2, speedY: 0, rotation: 90, lane: "HUR" },
        { x: 0, y: height/2 + 80, speedX: 2, speedY: 0, rotation: 90, lane: "HLR" }
    ];


    if (cars.length < 20) { // Increased from 10 to 20
        let spawn = spawnPoints[int(random(spawnPoints.length))];

        // Randomizing Speeds
        let randomSpeedFactor = random(1.2, 2.5); // Cars move between 1.2x and 2.5x normal speed
        let randomSpeedX = spawn.speedX * randomSpeedFactor;
        let randomSpeedY = spawn.speedY * randomSpeedFactor;

        let rand = random(1);
        let type = "car";
        if (rand < 0.25) {
            type = "ambulance";
        }
        // Adjust spawn position for trucks (they're wider/larger)
        if (type === "truck") {
            // Adjust based on direction
            if (spawn.speedY !== 0) {
                spawn.x += spawn.speedY > 0 ? -10 : -10;  // For vertical lanes
            } else if (spawn.speedX !== 0) {
                spawn.y += spawn.speedX > 0 ? -20: -20;  // For horizontal lanes
            }
        }


        let newCar = new Car(
            spawn.x,
            spawn.y,
            randomSpeedX,
            randomSpeedY,
            spawn.rotation,
            type === "ambulance" ? color(255) : color(random(255), random(255), random(255)),
            type
        );

        // Size adjustments
        if (type === "ambulance") {
            newCar.width = 40;
            newCar.height = 60;
        } else if (type === "truck") {
            newCar.width = 50;
            newCar.height = 90;
        }

        let validSpawn = true;
        for (let existingCar of cars) {
            if (dist(newCar.x, newCar.y, existingCar.x, existingCar.y) < 80) {
                validSpawn = false;
                break;
            }
        }

        if (validSpawn) {
            cars.push(newCar);
        }
    }
}
class Truck extends Car {
    constructor(x, y, rotation) {
      super(x, y, 0, 0, rotation, color(100), "truck");
      this.length = 60; // longer body
      this.color = color(100); // gray
    }
  
    display() {
      fill(this.color);
      push();
      translate(this.x, this.y);
      rotate(radians(this.rotation));
      rectMode(CENTER);
      rect(0, 0, 20, this.length); // long body
      pop();
    }
  }
  
