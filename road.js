
function drawIntersection() {
    let roadWidth = 280;
    let laneWidth = roadWidth / 4;
    let intersectionSize = roadWidth;
  
    fill(50);
    rect(width / 2 - roadWidth / 2, 0, roadWidth, height); // Vertical road
    rect(0, height / 2 - roadWidth / 2, width, roadWidth); // Horizontal road
  
    // lane markings
    stroke(255);
    strokeWeight(2);
  
    // Vertical lanes
    for (let i = -1; i <= 1; i += 2) {
      let x = width / 2 + (i * laneWidth);
      for (let y = 0; y < height / 2 - intersectionSize / 2; y += 20) {
        line(x, y, x, y + 10);
      }
      for (let y = height / 2 + intersectionSize / 2; y < height; y += 20) {
        line(x, y, x, y + 10);
      }
    }
  
    // Horizontal lanes
    for (let i = -1; i <= 1; i += 2) {
      let y = height / 2 + (i * laneWidth);
      for (let x = 0; x < width / 2 - intersectionSize / 2; x += 20) {
        line(x, y, x + 10, y);
      }
      for (let x = width / 2 + intersectionSize / 2; x < width; x += 20) {
        line(x, y, x + 10, y);
      }
    }
  
    // lane dividers
    stroke(128, 128, 128);
    strokeWeight(4);
    line(width / 2, 0, width / 2, height / 2 - intersectionSize / 2);
    line(width / 2, height / 2 + intersectionSize / 2, width / 2, height);
    line(0, height / 2, width / 2 - intersectionSize / 2, height / 2);
    line(width / 2 + intersectionSize / 2, height / 2, width, height / 2);
  
    // zebra crossings
    fill(255);
    noStroke();
    let zebraWidth = 10;
    let zebraSpacing = 10;
  
    // Top and bottom zebra crossings
    for (let x = width / 2 - roadWidth / 2; x < width / 2 + roadWidth / 2; x += zebraWidth + zebraSpacing) {
      rect(x, height / 2 - intersectionSize / 2 - 20, zebraWidth, 20);
      rect(x, height / 2 + intersectionSize / 2, zebraWidth, 20);
    }
  
    // Left and right zebra crossings
    for (let y = height / 2 - roadWidth / 2; y < height / 2 + roadWidth / 2; y += zebraWidth + zebraSpacing) {
      rect(width / 2 - intersectionSize / 2 - 20, y, 20, zebraWidth);
      rect(width / 2 + intersectionSize / 2, y, 20, zebraWidth);
    }
  }
