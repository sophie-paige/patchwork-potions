// #region Glyphs
/* 
// Glyph drawing experiments
//drawDotCoords(BOARD, "green");
drawDotCoords(GLYPH_BOARD, "red");
const origCircles = multiCirclesAt(coords)


let outerX = 4, outerY = 4, outerR = 2.5
let innerX = 3, innerY = 3, innerR = 0.2

let outerXnew = 4, outerYnew = 4
let innerXnew = 6, innerYnew = 5



let radOrig = midRadii(outerX,outerY,innerX,innerY)
let radNew = midRadii(outerXnew,outerYnew,innerXnew,innerYnew)


function midRadii(outerX, outerY, innerX, innerY){
  let centerLine = Math.sqrt((outerX - innerX) ** 2 + (outerY - innerY) ** 2);
  let midR1 = centerLine - innerR;
  let midR2 = centerLine + innerR;
  return {"small": midR1, "large": midR2}
}

let coords = [ [outerX,outerY,outerR],
               [innerX,innerY,innerR],
               [outerX, outerY, radOrig.small],
               [outerX, outerY, radOrig.large]];

let newCoords = [ [outerXnew,outerYnew,outerR],
                  [innerXnew,innerYnew,innerR],
                  [outerXnew, outerYnew, radNew.small],
                  [outerXnew, outerYnew, radNew.large]];



//animatePathTo(origCircles,multiCirclesPath(newCoords),3000)

function drawDotCoords(grid, color){
  for (let row = 1; row <= 6; row++){
    for (let col = 1; col <= 6; col++){
      const circ = document.createElementNS(SVG_NS, "circle");
      circ.setAttribute("cx", row);
      circ.setAttribute("cy", col);
      circ.setAttribute("r", 0.02);
      circ.setAttribute("fill", color)
      grid.appendChild(circ);
    }
  }
}

function multiCirclesAt(arr){
  const d = multiCirclesPath(arr)
  const multiCirc = document.createElementNS(SVG_NS, "path");
  setLineWeight(multiCirc, "white", 0.05);
  multiCirc.setAttribute("d", d);

  const dOut = multiCirclesPath(arr)
  const multiCircOut = document.createElementNS(SVG_NS, "path");
  setLineWeight(multiCircOut, "black", 0.08);
  multiCircOut.setAttribute("d", dOut);

  GLYPH_BOARD.appendChild(multiCircOut);
  GLYPH_BOARD.appendChild(multiCirc);
  return multiCirc, multiCircOut
}

function multiCirclesPath(arr){
  let d = ""
  for (let coords of arr){
    const cx = coords[0];
    const cy = coords[1];
    const r = coords[2];
    d += circlePath(cx, cy, r)
  }
  return d;
}

function animatePathTo(path, newD, dur){
  const anim = document.createElementNS(SVG_NS, "animate");
  anim.setAttribute("attributeName", "d")
  anim.setAttribute("dur", `${dur}ms`)
  anim.setAttribute("to", newD)
  anim.setAttribute("repeatCount","indefinite")
  path.appendChild(anim)
}

function circlePath(cx, cy, r){
  return "M " + cx + " " + cy +                      // Start at center
   " m -" + r + ", 0 " +                             // Move to 9:00
    "a " + r + "," + r + " 0 1 1 " + (r*2) + ",0 " + // Arc to 3:00
    "a " + r + "," + r + " 0 1 1 -" + (r*2) + ",0";  // Arc back to 9:00
    // 0 1 1 = 0 degrees rotation, large arc, clockwise
}

function circleAt(cx, cy, r){
  const circ = document.createElementNS(SVG_NS, "path");
  setLineWeight(circ);
  circ.setAttribute("d", circlePath(cx, cy, r));
  GLYPH_BOARD.appendChild(circ);
  return circ
}

function setLineWeight(svg, color = "black", weight = 0.05){
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", color);
  svg.setAttribute("stroke-width", `${weight}`);
}


/* 
test animations for svg elements defined in html
const anim = document.createElementNS(SVG_NS, "animate")
anim.setAttribute("attributeName", "points")
anim.setAttribute("dur", "2000ms")
anim.setAttribute("to", "4,3 5,6 4,3 6,1 4,3 1,4")
// "3,3 5,5 3,3 6,3 3,3 2,6"

const anim2 = document.createElementNS(SVG_NS, "animate")
anim2.setAttribute("attributeName", "cx")
anim2.setAttribute("dur", "2000ms")
anim2.setAttribute("to", 4)

//document.getElementById("myLine").appendChild(anim)
//document.getElementById("littleCircle").appendChild(anim2)

*/


//#endregion