//#region Initialization

import ICONS from "./svg/icons-by-name.json" with {type: "json"};
import PROMPTS from "./prompts.json" with {type: "json"}
const BOARD = document.getElementById("board"); // svg representing the entire game grid; coordinates are in upper left of square
const GLYPH_BOARD = document.getElementById("glyphBoard") // grid offset the main board so that coordinates are in center of square
const CELL_LIST = []; // list of svgs added to the board representing game cells
const RESULT_AREA = document.getElementById("result-area");
const PROMPT_AREA = document.getElementById("prompt-area");
const NEW_CELLS_AREA = document.getElementById("new-choice-area");
const SVG_NS = "http://www.w3.org/2000/svg";
const DICE_1 = document.getElementById("dice1");
const DICE_2 = document.getElementById("dice2");

const THEME_NAMES = ["potential", "witchery", "hearth", "relationships", "exploration", "old-witch", "familiar"]
const DISPLAY_NAMES = ["Potential", "Witchery", "Hearth", "Relationships", "Exploration", "Old Witch", "Familiar", "Full of Potential"]


let neighborTypes = {} // object that will hold the counts of adjacent cells.
let rollResults = [] // array to store objects containing a) grid coordinates of target cell, b) major and minor themes, c) empty cells. Will be reset each round.
let roll1, roll2;

let primaryTheme;
let secondaryThemeChoices;
let secondaryTheme;
let promptText;
let promptChoices;


// Initialization
setupGameBoard();

// Enable buttons
document.getElementById("randomize").addEventListener("click", setAllCellTypes.bind(null, "random"));
document.getElementById("reset").addEventListener("click", setAllCellTypes);
document.getElementById("roll").addEventListener("click", rollDice)
document.getElementById("swap").addEventListener("click", swapDice)

//#endregion




//#region Setup

function setupGameBoard(){
  // create a colored texture for each icon type
  setupPaperTextures();
  for(let row = 1; row <= 6; row++){
    // iterate through the columns and add cells
    for(let col = 1; col <= 6; col++){
      const svg = newSvg("0 0 512 512", col, row, "1", "1", "cell");
      applyPaperTexture(svg);
      //svg.addEventListener("mouseover", describeCell);
      BOARD.appendChild(svg);
      CELL_LIST.push(svg);
    }
  }
  setAllCellTypes(THEME_NAMES[0]);
}

function newSvg(viewBox, x, y, h, w, className){
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", viewBox)
  svg.setAttribute("x", x);
  svg.setAttribute("y", y);
  svg.setAttribute("height", h);
  svg.setAttribute("width", w);
  svg.classList.add(className);
  return svg
}

function setupPaperTextures() {
  const defs = document.getElementById("filterDefs");
  const styleSheet = document.styleSheets[0];
  THEME_NAMES.forEach((key) => {
    const iconColor = ICONS[key].color;

    // for each color, add a selector rule to CSS
    // https://developer.mozilla.org/en-US/docs/Web/API/CSSStyleSheet/insertRule
    styleSheet.insertRule(`[type = "${key}"] .bg-paper {filter: url(#roughpaper-${iconColor})}`);

    // for each color, add a filter to #filterContainer
    // filter contains feTurbulence, feDiffuseLighting, feDistantLight
    const filter = document.createElementNS(SVG_NS, "filter");
    filter.setAttribute("id", `roughpaper-${iconColor}`);
    filter.setAttribute("x", 0);
    filter.setAttribute("y", 0);

    const turbulence = document.createElementNS(SVG_NS, "feTurbulence");
    turbulence.setAttribute("type", "fractalNoise");
    turbulence.setAttribute("baseFrequency", 0.03);
    turbulence.setAttribute("result", "noise");
    turbulence.setAttribute("numOctaves", 5)

    const diffuseLighting = document.createElementNS(SVG_NS, "feDiffuseLighting");
    diffuseLighting.setAttribute("in", "noise");
    diffuseLighting.setAttribute("surfaceScale", 2);
    diffuseLighting.setAttribute("lighting-color", iconColor);
    
    const distantLight = document.createElementNS(SVG_NS, "feDistantLight");
    distantLight.setAttribute("azimuth", 45);
    distantLight.setAttribute("elevation", 35);

    diffuseLighting.appendChild(distantLight);
    filter.appendChild(turbulence);
    filter.appendChild(diffuseLighting);
    defs.appendChild(filter);
  })
}

function applyPaperTexture(svg){
  const bg = document.createElementNS(SVG_NS, "rect");
  bg.setAttribute("height", "100%");
  bg.setAttribute("width", "100%");
  bg.classList.add("bg-paper")
  svg.appendChild(bg);
}


//#endregion



//#region Drawing

function setAllCellTypes(passedInType) {
  let type
  CELL_LIST.forEach((svg)=>{
    typeof passedInType == "string" ? type = passedInType : type = THEME_NAMES[0];
    // if not passed a valid type, randomize everything
    if(!ICONS[type]){
      type = THEME_NAMES[Math.floor(Math.random() * THEME_NAMES.length)];
    }
    svg.setAttribute("type", type)
  })
  clearHighlights();
  clearResults();
  drawGridShapes();
}


/*  drawGridShapes()
*   Redraws the whole grid according to each SVG's 'type' attribute  
*/
function drawGridShapes(arr = CELL_LIST) {
  arr.forEach((svg) => {
    drawIcon(svg, svg.attributes.type.value)
  })
}

/*  drawIcon(svg, iconName)
*   Looks up the icon type by name in the json definition
*   Draws paths from json on svg
*/
function drawIcon(svg, iconName) {
  // Remove all paths from the SVG
  svg.querySelectorAll("path").forEach((path) => {svg.removeChild(path)})
  // Draw new paths according to json definition
  ICONS[iconName].paths.forEach((pathToDraw) => {
    const newPath = document.createElementNS(SVG_NS, "path");
    newPath.setAttribute("d", pathToDraw.d);
    newPath.setAttribute("fill", pathToDraw.fill);
    newPath.setAttribute("fill-opacity", pathToDraw.fill_opacity);
    svg.appendChild(newPath);
  });
  return svg;
}

function clearHighlights(){
  for (let cell of BOARD.querySelectorAll(".highlighted")){
    cell.classList.remove("highlighted");
  } 
}

function addHighlight(row, col){
  cellAt(row, col).classList.add("highlighted");
}

function cellAt(row, col){
  return BOARD.querySelector(`svg[x="${col}"][y="${row}"]`)
}

function clearResults(){
  //old method
  RESULT_AREA.replaceChildren();
  PROMPT_AREA.replaceChildren();
  NEW_CELLS_AREA.replaceChildren();

  //new
  document.getElementById("main-theme").replaceChildren();
  document.getElementById("secondary-theme").replaceChildren();
  document.getElementById("reroll-controls").replaceChildren();
  document.getElementById("prompt-container").replaceChildren();
  document.getElementById("secondary-choice-container").replaceChildren();
  document.getElementById("three-color-container").replaceChildren();
  document.getElementById("any-choices").replaceChildren();
  document.getElementById("promptDone").setAttribute("hidden", "hidden");

}


//#endregion


//#region Rolling

function rollDice() {
  roll1 = getRandom(6);
  roll2 = getRandom(6);

  // original function for displaying results
  // displayRollResults();

  // new function
  newRoll();
}

function swapDice(){
  // swap values with destructuring assignment
  // https://www.geeksforgeeks.org/javascript/how-to-swap-two-variables-in-javascript/
  [roll1, roll2] = [roll2, roll1];
  
  // original function for displaying results
  // displayRollResults();

  // new function
  newRoll()

}

function newRoll(){
  clearHighlights();
  addHighlight(roll1, roll2);
  setDice();
  getThemes(roll1, roll2);
  setThemes();
}

function getRandom(max, min = 1){
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

//#endregion


//#region Results new
/*
Need to:
- Roll dice, get two numbers for row/col
-- Determine whether cell is valid, reroll if not
-- Button to swap the numbers if swap is valid
- Count up main/secondary themes for target cell
-- If blank surrounded by blank, override with special Full of Potential case
- Display main theme of selected cell
- Display secondary theme if there is only one
-- If 2+, "mystery" is displayed as theme
-- Selection area below with one button per option
- Display prompt for theme combination
- Show next colors to add to grid
- Highlight all empty cells with lowest distance

- Track state at each stage, allow undo
*/
function getThemes(tRow, tCol){
  // tType is main theme (target cell's type)
  const tType = cellAt(tRow, tCol).attributes.type.value;
  primaryTheme = tType;

  // Set up an object to track how many times each icon types appears in neighboring cells
  // Will be populated in for loop when distance === 1 (aka neighbor)
  
  neighborTypes = {};
  for (let iconType = 1; iconType < THEME_NAMES.length; iconType++){
    neighborTypes[THEME_NAMES[iconType]] = 0;
  }
  
  // Set distance attribute of each cell on the board based on distance from target
  // If distance is 1 and cell isn't blank, increment the secondary theme counter
  for (let svg of CELL_LIST){
    const sRow = parseInt(svg.attributes.y.value);
    const sCol = parseInt(svg.attributes.x.value);
    const sType = svg.attributes.type.value;
    const distance = Math.max(Math.abs(sRow - tRow), Math.abs(sCol-tCol));
    svg.setAttribute("distance", distance);
    if (distance === 1 && sType != THEME_NAMES[0]){
      neighborTypes[sType]++;
    } 
  }

  // Object.entries() converts the object into key/value pairs, then we map the array to 
  // get just the values and spread the result to find the max value
  const maxNeighborCount = Math.max(...Object.entries(neighborTypes)
                          .map(item => item[1])
                          );

  // Filter Object.entries() to find all the keys with matching value, then map it to
  // get just the keys
  secondaryThemeChoices = Object.entries(neighborTypes)
                            .filter(type => type[1] === maxNeighborCount)
                            .map(type => type[0]);

  // Overwrite the calculated themes with the Full of Potential special case
  // (blank space surrounded by blank spaces, all themes are secondary)
  if (tType == THEME_NAMES[0] && maxNeighborCount == 0){
    primaryTheme = "potentialFull";
    secondaryThemeChoices = Object.keys(neighborTypes); 
  }
  // set secondary theme if only one option; otherwise it is null
  secondaryTheme = secondaryThemeChoices.length > 1 ? null : secondaryThemeChoices[0];
}

function setThemes(){
  clearResults();
  setMainTheme(primaryTheme);
  setSecondaryTheme(secondaryThemeChoices);
  setPrompt();
}

function setDice(){
  DICE_1.textContent = roll1;
  DICE_2.textContent = roll2;
}



function setMainTheme(){
  document.getElementById("main-theme").textContent = displayName(primaryTheme);
}

function setSecondaryTheme(){
  if (secondaryTheme !== null) {
    document.getElementById("secondary-theme").textContent = displayName(secondaryTheme);
  }
  else {
    document.getElementById("secondary-theme").textContent = "Choose one...";
    for (let choice of secondaryThemeChoices){
      const newBtn = document.createElement("button");
      newBtn.textContent = displayName(choice);
      newBtn.setAttribute("type", "button");
      newBtn.setAttribute("value", choice);
      newBtn.addEventListener("click", chooseSecondary);
      document.getElementById("secondary-choice-container").appendChild(newBtn);
    }
  }
  
}


function chooseSecondary(){
  secondaryTheme = this.value;
  setThemes();
}


function setPrompt(){
  if (secondaryTheme !== null) {
    // prompts are an object in the format:
    //  {text: (string of prompt text),
    //    add: (array of three theme names)}
    promptText = PROMPTS[primaryTheme][secondaryTheme].text;
    promptChoices = PROMPTS[primaryTheme][secondaryTheme].add;
    document.getElementById("prompt-container").textContent = promptText;
    document.getElementById("promptDone").removeAttribute("hidden");
    document.getElementById("promptDone").addEventListener("click", chooseNewColors);
/*     const newBtn = document.createElement("button");
    newBtn.textContent = "Add to grid";
    newBtn.setAttribute("type", "button");
    newBtn.addEventListener("click", chooseNewColors);
    document.getElementById("prompt-container").appendChild(newBtn); */
  } 
}

function chooseNewColors(){
  document.getElementById("promptDone").setAttribute("hidden", "hidden");
  
  for (let choice of promptChoices){
    // Add a button for each new color indicated by the prompt
    const newBtn = document.createElement("button");
      newBtn.textContent = displayName(choice);
      newBtn.setAttribute("type", "button");
      newBtn.setAttribute("value", choice);
      newBtn.addEventListener("click", confirmTheme);
      document.getElementById("three-color-container").appendChild(newBtn);
  }

}

function confirmTheme(){
  if (this.value != "any") {
    addColorToGrid(this);
  }
  else {
    this.setAttribute("disabled", "disabled");
    // Add a button for each prompt type
    for (let iconType = 1; iconType < THEME_NAMES.length; iconType++){
      const theme = THEME_NAMES[iconType];
      const newBtn = document.createElement("button");
      newBtn.textContent = displayName(theme);
      newBtn.setAttribute("type", "button");
      newBtn.setAttribute("value", theme);
      newBtn.addEventListener("click", () => {
        addColorToGrid(newBtn)});
      document.getElementById("any-choices").appendChild(newBtn);
    }
  }
}

function addColorToGrid(btn){
  // add something to disable all three buttons and then re-enable after click
  btn.setAttribute("disabled","disabled");
  clearHighlights();
  
  //find the nearest empty cells
  const nearbyEmpties = [];
  let emptyRadius = 0;
  while (nearbyEmpties.length == 0 && emptyRadius <= 5){
    for (let svg of CELL_LIST){
      if(svg.attributes.type.value === THEME_NAMES[0] && svg.attributes.distance.value == emptyRadius) nearbyEmpties.push(svg);
      } 
    emptyRadius++;
    }
    for (let svg of nearbyEmpties){
      svg.classList.add("highlighted");
      svg.addEventListener("click", fillEmptyCell);
    }

  function fillEmptyCell(){
    this.setAttribute("type", btn.value);
    btn.classList.add("secondary-used");
    btn.parentNode.removeChild(btn);
    for (let svg of nearbyEmpties){
      svg.removeEventListener("click", fillEmptyCell);
      svg.classList.remove("highlighted");
    }
    document.getElementById("any-choices").replaceChildren();
    drawGridShapes();
    
  }
}




function displayName(theme){
  // Return the capitalized/cleaned up version of the passed-in theme
  // If passed something not in the main list, return "Full of Potential"
  const i = THEME_NAMES.indexOf(theme)
  return i === -1 ? DISPLAY_NAMES[7] : DISPLAY_NAMES[i];
}


//#endregion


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