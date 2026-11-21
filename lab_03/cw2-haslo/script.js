const minLengthInput = document.getElementById("minLength");
const maxLengthInput = document.getElementById("maxLength");
const generateButton = document.getElementById("generateButton");
const uppercaseCheckbox = document.getElementById("includeUppercase")
const specialCheckbox = document.getElementById("includeSpecial");

const lowercaseChars = 'abcdefghijklmnopqrstuvwxyz';
const numberChars = '0123456789';
const uppercaseChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const specialChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';



function generatePassword() {
    const minLength = parseInt(minLengthInput.value, 10);
    const maxLength = parseInt(maxLengthInput.value, 10);

    const includeUppercase = uppercaseCheckbox.checked;
    const includeSpecial = specialCheckbox.checked;

    if (isNaN(minLength) || isNaN(maxLength)) {
        alert("Proszę wpisać poprawne liczby.");
        return;
    }

    if (minLength < 1 || maxLength < 1) {
        alert("Prosze o wpisanie liczb większych od 1.");
        return;
    }

    if (minLength > maxLength) {
        alert("Minimalna długość hasła nie może być większa niż maksymalna długość.");
        return;
    }

    let availableChars = lowercaseChars + numberChars;
    if (includeUppercase) {
        availableChars += uppercaseChars;
    }
    if (includeSpecial) {
        availableChars += specialChars;
    }

    const passwordLength = Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
    let password = '';

    for (let i = 0; i < passwordLength; i++) {
        const randomIndex = Math.floor(Math.random() * availableChars.length);
        password += availableChars[randomIndex];
    }

    alert("Wygenerowane hasło: " + password);
}

generateButton.addEventListener("click", generatePassword);