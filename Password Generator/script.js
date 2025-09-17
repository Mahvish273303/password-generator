// DOM elements
const inputSlider = document.querySelector("[data-lengthSlider]");
const lengthDisplay = document.querySelector("[data-lengthNumber]");
const passwordDisplay = document.querySelector("[data-passwordDisplay]");
const copyBtn = document.querySelector("[data-copy]");
const copyMsg = document.querySelector("[data-copyMsg]");
const uppercaseCheck = document.querySelector("#uppercase");
const lowercaseCheck = document.querySelector("#lowercase");
const numbersCheck = document.querySelector("#numbers");
const symbolsCheck = document.querySelector("#symbols");
const indicator = document.querySelector("[data-indicator]");
const generateBtn = document.querySelector(".generateButton");
const allCheckBox = document.querySelectorAll("input[type=checkbox]");
const symbols = '~`!@#$%^&*()_-+={[}]|:;"<,>.?/';

// initial values
let password = "";
let passwordLength = 10;
let checkCount = 0;

// initialize
handleSlider();
setIndicator("#ccc"); // initial grey indicator

// ======= FUNCTIONS =======

// Update slider value display
function handleSlider() {
    inputSlider.value = passwordLength;
    lengthDisplay.innerText = passwordLength;
}

// Update strength indicator color
function setIndicator(color) {
    indicator.style.backgroundColor = color;
}

// Generate random numbers, letters, symbols
function getRndInteger(min, max) {
    return Math.floor(Math.random() * (max - min)) + min;
}

function generateRandomNumber() {
    return getRndInteger(0, 10).toString(); // 0-9
}

function generateLowerCase() {
    return String.fromCharCode(getRndInteger(97, 123)); // a-z
}

function generateUpperCase() {
    return String.fromCharCode(getRndInteger(65, 91)); // A-Z
}

function generateSymbol() {
    return symbols.charAt(getRndInteger(0, symbols.length));
}

// Calculate password strength
function calcStrength() {
    let hasUpper = uppercaseCheck.checked;
    let hasLower = lowercaseCheck.checked;
    let hasNum = numbersCheck.checked;
    let hasSym = symbolsCheck.checked;

    if (hasUpper && hasLower && (hasNum || hasSym) && passwordLength >= 8) {
        setIndicator("#0f0"); // strong
    } else if ((hasLower || hasUpper) && (hasNum || hasSym) && passwordLength >= 6) {
        setIndicator("#ff0"); // medium
    } else {
        setIndicator("#f00"); // weak
    }
}


// Copy password to clipboard
async function copyContent() {
    try {
        await navigator.clipboard.writeText(passwordDisplay.value);
        copyMsg.innerText = "Copied!";
    } catch (e) {
        copyMsg.innerText = "Failed!";
    }
    copyMsg.classList.add("active");
    setTimeout(() => {
        copyMsg.classList.remove("active");
    }, 2000);
}

// Shuffle array (Fisher-Yates)
function shufflePassword(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = getRndInteger(0, i + 1);
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array.join("");
}

// Count checked checkboxes
function handleCheckBoxChange() {
    checkCount = Array.from(allCheckBox).filter(cb => cb.checked).length;

    if (passwordLength < checkCount) {
        passwordLength = checkCount;
        handleSlider();
    }
}

// ======= EVENT LISTENERS =======
allCheckBox.forEach(checkbox => {
    checkbox.addEventListener("change", handleCheckBoxChange);
});

inputSlider.addEventListener("input", (e) => {
    passwordLength = parseInt(e.target.value);
    handleSlider();
});

copyBtn.addEventListener("click", () => {
    if (passwordDisplay.value) copyContent();
});

generateBtn.addEventListener("click", () => {
    if (checkCount === 0) return;

    if (passwordLength < checkCount) {
        passwordLength = checkCount;
        handleSlider();
    }

    password = "";
    let funcArr = [];

    if (uppercaseCheck.checked) funcArr.push(generateUpperCase);
    if (lowercaseCheck.checked) funcArr.push(generateLowerCase);
    if (numbersCheck.checked) funcArr.push(generateRandomNumber);
    if (symbolsCheck.checked) funcArr.push(generateSymbol);

    // 1️⃣ Compulsory addition (one of each selected type)
    funcArr.forEach(func => {
        password += func();
    });

    // 2️⃣ Remaining characters
    for (let i = 0; i < passwordLength - funcArr.length; i++) {
        const randFunc = funcArr[getRndInteger(0, funcArr.length)];
        password += randFunc();
    }

    // 3️⃣ Shuffle the password
    password = shufflePassword(Array.from(password));

    // 4️⃣ Show in UI
    passwordDisplay.value = password;

    // 5️⃣ Calculate strength
    calcStrength();
});
