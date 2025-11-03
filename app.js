let currentMode = "caesar";
let vigenereMode = "Huruf";

function setCipherMode(mode) {
  currentMode = mode;
  document.getElementById(
    "cipher-title"
  ).textContent = `${mode.toUpperCase()} CIPHER`;

  document
    .getElementById("keyContainer")
    .classList.toggle("hidden", mode !== "caesar");
  document
    .getElementById("vigenereOptions")
    .classList.toggle("hidden", mode !== "vigenere");
  document
    .getElementById("hillKeyContainer")
    .classList.toggle("hidden", mode !== "hill");

  if (mode === "vigenere") {
    document.getElementById("vigenereModeNote").textContent = `Mode: ${
      vigenereMode === "Huruf" ? "Huruf" : "Angka"
    }`;
  }
}

function setVigenereMode(mode) {
  vigenereMode = mode;

  document.getElementById("vigenereModeNote").textContent = `Mode: ${
    mode === "Huruf" ? "Huruf" : "Angka"
  }`;

  const keyInput = document.getElementById("key-vi");
  const helperText = document.getElementById("keyHelperText");
  const btnHuruf = document.getElementById("modeHuruf");
  const btnAngka = document.getElementById("modeAngka");

  if (mode === "Huruf") {
    btnHuruf.classList.add("bg-[#4f46e5]");
    btnHuruf.classList.remove("bg-gray-600");
    btnAngka.classList.remove("bg-[#4f46e5]");
    btnAngka.classList.add("bg-gray-600");
    keyInput.placeholder = "Masukkan kunci huruf (misal: KEY)";
    helperText.textContent =
      "*Kunci untuk Vigenère Cipher: huruf (A–Z), tidak peka huruf besar/kecil.";
  } else {
    btnAngka.classList.add("bg-[#4f46e5]");
    btnAngka.classList.remove("bg-gray-600");
    btnHuruf.classList.remove("bg-[#4f46e5]");
    btnHuruf.classList.add("bg-gray-600");
    keyInput.placeholder = "Masukkan deret angka dipisah koma (misal: 3,1,4)";
    helperText.textContent =
      "*Kunci untuk Vigenère Cipher: angka 0–9, dipisah dengan koma.";
  }
}

function encrypt() {
  const input = document.getElementById("inputText").value;
  const resultBox = document.getElementById("result");

  if (currentMode === "caesar") {
    const key = parseInt(document.getElementById("key").value, 10);
    if (isNaN(key)) {
      resultBox.value = "Masukkan key yang valid!";
      return;
    }
    resultBox.value = caesarCipher(input, key, true);
  } else if (currentMode === "vigenere") {
    let key = document.getElementById("key-vi").value;
    if (!key.trim()) {
      resultBox.value = "Masukkan key!";
      return;
    }

    let processedKey;
    if (vigenereMode === "Huruf") {
      processedKey = key.replace(/[^A-Za-z]/g, "").toUpperCase();
      if (processedKey.length === 0) {
        resultBox.value = "Key harus berisi setidaknya satu huruf!";
        return;
      }
    } else if (vigenereMode === "Angka") {
      const numberStrings = key.split(/[,;\s]+/).filter((s) => s.trim() !== "");
      if (numberStrings.length === 0) {
        resultBox.value = "Masukkan deret angka yang valid (misal: 5,12,3)!";
        return;
      }

      try {
        processedKey = numberStrings.map((str) => {
          const num = parseInt(str, 10);
          if (isNaN(num) || num < 0 || num > 94) {
            throw new Error(`Nilai key harus antara 0–94, ditemukan: ${str}`);
          }
          return num;
        });
      } catch (e) {
        resultBox.value =
          "Error: " + (e.message || "Key tidak valid untuk mode angka.");
        return;
      }
    } else {
      resultBox.value = "Mode Vigenère tidak valid!";
      return;
    }

    try {
      resultBox.value = vigenereCipher(input, processedKey, true, vigenereMode);
    } catch (e) {
      resultBox.value =
        "Error: " +
        (e.message || "Gagal mengenkripsi dengan key yang diberikan.");
    }
  } else if (currentMode === "hill") {
    const keyMatrix = getHillKeyMatrix();
    if (!keyMatrix) return;
    resultBox.value = hillEncrypt(input, keyMatrix);
  }
}

function decrypt() {
  const input = document.getElementById("inputText").value;
  const resultBox = document.getElementById("result");

  if (currentMode === "caesar") {
    const key = parseInt(document.getElementById("key").value, 10);
    if (isNaN(key)) {
      resultBox.value = "Masukkan key yang valid!";
      return;
    }
    resultBox.value = caesarCipher(input, -key, false);
  } else if (currentMode === "vigenere") {
    let key = document.getElementById("key-vi").value; // pastikan id sesuai
    if (!key.trim()) {
      resultBox.value = "Masukkan key!";
      return;
    }

    let processedKey;
    if (vigenereMode === "Huruf") {
      processedKey = key.replace(/[^A-Za-z]/g, "").toUpperCase();
      if (processedKey.length === 0) {
        resultBox.value = "Key harus berisi setidaknya satu huruf!";
        return;
      }
    } else if (vigenereMode === "Angka") {
      // Parsing angka: pisahkan koma atau spasi
      const numberStrings = key.split(/[,;\s]+/).filter((s) => s.trim() !== "");
      if (numberStrings.length === 0) {
        resultBox.value = "Masukkan deret angka yang valid (misal: 5,12,3)!";
        return;
      }

      processedKey = numberStrings.map((str) => {
        const num = parseInt(str, 10);
        if (isNaN(num) || num < 0 || num > 94) {
          throw new Error(`Nilai key harus antara 0–94, ditemukan: ${str}`);
        }
        return num;
      });
    } else {
      resultBox.value = "Mode Vigenère tidak valid!";
      return;
    }

    try {
      resultBox.value = vigenereCipher(
        input,
        processedKey,
        false,
        vigenereMode
      );
    } catch (e) {
      resultBox.value =
        "Error: " + (e.message || "Key tidak valid untuk mode angka.");
    }
  } else if (currentMode === "hill") {
    const keyMatrix = getHillKeyMatrix();
    if (!keyMatrix) return;
    resultBox.value = hillDecrypt(input, keyMatrix);
  }
}

function caesarCipher(text, shift) {
  return text
    .split("")
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 32 && code <= 126) {
        const base = 32;
        const range = 95;
        let newCode =
          ((((code - base + shift) % range) + range) % range) + base;
        return String.fromCharCode(newCode);
      }
      return char;
    })
    .join("");
}

function vigenereCipher(text, key, isEncrypt, mode) {
  if (mode === "Angka") {
    const asciiStart = 32;
    const range = 95;
    let result = "";
    let keyIndex = 0;

    for (let char of text) {
      const code = char.charCodeAt(0);
      if (code >= asciiStart && code < asciiStart + range) {
        const k = key[keyIndex % key.length];
        const offset = code - asciiStart;
        const newVal = isEncrypt
          ? (offset + k) % range
          : (offset - k + range) % range;
        result += String.fromCharCode(asciiStart + newVal);
        keyIndex++;
      } else {
        result += char;
      }
    }
    return result;
  } else if (mode === "Huruf") {
    let result = "";
    let keyIndex = 0;
    const upperKey = key.toUpperCase();
    for (let char of text) {
      if (/[A-Za-z]/.test(char)) {
        const c = char.toUpperCase().charCodeAt(0) - 65;
        const k = upperKey[keyIndex % upperKey.length].charCodeAt(0) - 65;
        const newVal = isEncrypt ? (c + k) % 26 : (c - k + 26) % 26;
        // Pertahankan case asli (opsional)
        result +=
          char === char.toLowerCase()
            ? String.fromCharCode(newVal + 97)
            : String.fromCharCode(newVal + 65);
        keyIndex++;
      } else {
        result += char;
      }
    }
    return result;
  } else {
    throw new Error("Mode Vigenère tidak dikenali: " + mode);
  }
}

// Untuk ASCII printable characters 32–126
const MOD = 95;
const ASCII_START = 32;

function getHillKeyMatrix() {
  const a = parseInt(document.getElementById("hill-key-00").value, 10);
  const b = parseInt(document.getElementById("hill-key-01").value, 10);
  const c = parseInt(document.getElementById("hill-key-10").value, 10);
  const d = parseInt(document.getElementById("hill-key-11").value, 10);

  if ([a, b, c, d].some(isNaN)) {
    document.getElementById("result").value =
      "Semua nilai matriks harus diisi dengan angka!";
    return null;
  }

  const matrix = [
    [modN(a), modN(b)],
    [modN(c), modN(d)],
  ];

  const det = modN(matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]);
  if (gcd(det, MOD) !== 1) {
    document.getElementById(
      "result"
    ).value = `Determinan (${det}) tidak invertible mod ${MOD}. Pastikan tidak kelipatan 5 atau 19!`;
    return null;
  }

  return matrix;
}

function hillEncrypt(plaintext, key) {
  let result = "";
  let i = 0;
  const len = plaintext.length;

  while (i < len) {
    // Ambil dua karakter
    const char1 = plaintext[i];
    const char2 = i + 1 < len ? plaintext[i + 1] : " ";

    const code1 = char1.charCodeAt(0);
    const code2 = char2.charCodeAt(0);

    if (
      code1 >= ASCII_START &&
      code1 <= 126 &&
      code2 >= ASCII_START &&
      code2 <= 126
    ) {
      const p1 = code1 - ASCII_START;
      const p2 = code2 - ASCII_START;

      const c1 = modN(key[0][0] * p1 + key[0][1] * p2);
      const c2 = modN(key[1][0] * p1 + key[1][1] * p2);

      result +=
        String.fromCharCode(c1 + ASCII_START) +
        String.fromCharCode(c2 + ASCII_START);
    } else {
      result += char1 + char2;
    }

    i += 2;
  }

  return result;
}

function hillDecrypt(ciphertext, key) {
  const det = modN(key[0][0] * key[1][1] - key[0][1] * key[1][0]);
  const detInv = modInverse(det, MOD);
  if (detInv === null) {
    return "Error: Determinan tidak memiliki invers modulo " + MOD + ".";
  }

  const inv = [
    [modN(detInv * key[1][1]), modN(-detInv * key[0][1])],
    [modN(-detInv * key[1][0]), modN(detInv * key[0][0])],
  ];

  if (ciphertext.length % 2 !== 0) {
    return "Error: Panjang ciphertext harus genap!";
  }

  let result = "";
  for (let i = 0; i < ciphertext.length; i += 2) {
    const char1 = ciphertext[i];
    const char2 = ciphertext[i + 1];

    const code1 = char1.charCodeAt(0);
    const code2 = char2.charCodeAt(0);

    if (
      code1 >= ASCII_START &&
      code1 <= 126 &&
      code2 >= ASCII_START &&
      code2 <= 126
    ) {
      const c1 = code1 - ASCII_START;
      const c2 = code2 - ASCII_START;

      const p1 = modN(inv[0][0] * c1 + inv[0][1] * c2);
      const p2 = modN(inv[1][0] * c1 + inv[1][1] * c2);

      result +=
        String.fromCharCode(p1 + ASCII_START) +
        String.fromCharCode(p2 + ASCII_START);
    } else {
      result += char1 + char2;
    }
  }

  return result;
}

function modN(n) {
  return ((n % MOD) + MOD) % MOD;
}

function modInverse(a, m = MOD) {
  a = ((a % m) + m) % m;
  // Cari invers
  for (let x = 1; x < m; x++) {
    if ((a * x) % m === 1) {
      return x;
    }
  }
  return null;
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}

// Untuk seluruh tabel ASCII

// const MOD = 128;
// const ASCII_START = 0;

// function getHillKeyMatrix() {
//   const a = parseInt(document.getElementById("hill-key-00").value, 10);
//   const b = parseInt(document.getElementById("hill-key-01").value, 10);
//   const c = parseInt(document.getElementById("hill-key-10").value, 10);
//   const d = parseInt(document.getElementById("hill-key-11").value, 10);

//   if ([a, b, c, d].some(isNaN)) {
//     document.getElementById("result").value =
//       "Semua nilai matriks harus diisi dengan angka!";
//     return null;
//   }

//   const matrix = [
//     [modN(a), modN(b)],
//     [modN(c), modN(d)],
//   ];

//   const det = modN(matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0]);
//   if (gcd(det, MOD) !== 1) {
//     document.getElementById(
//       "result"
//     ).value = `Determinan (${det}) tidak invertible mod ${MOD}. Pastikan determinan ganjil!`;
//     return null;
//   }

//   return matrix;
// }

// function hillEncrypt(plaintext, key) {
//   let result = "";
//   let i = 0;
//   const len = plaintext.length;

//   while (i < len) {
//     const char1 = plaintext[i];
//     const char2 = i + 1 < len ? plaintext[i + 1] : String.fromCharCode(0);
//     const code1 = char1.charCodeAt(0) & 0x7F;
//     const code2 = char2.charCodeAt(0) & 0x7F;

//     const p1 = code1 - ASCII_START;
//     const p2 = code2 - ASCII_START;

//     const c1 = modN(key[0][0] * p1 + key[0][1] * p2);
//     const c2 = modN(key[1][0] * p1 + key[1][1] * p2);

//     result +=
//       String.fromCharCode(c1 + ASCII_START) +
//       String.fromCharCode(c2 + ASCII_START);

//     i += 2;
//   }

//   return result;
// }

// function hillDecrypt(ciphertext, key) {
//   const det = modN(key[0][0] * key[1][1] - key[0][1] * key[1][0]);
//   const detInv = modInverse(det, MOD);
//   if (detInv === null) {
//     return "Error: Determinan tidak memiliki invers modulo " + MOD + ".";
//   }

//   const inv = [
//     [modN(detInv * key[1][1]), modN((-detInv * key[0][1]) % MOD)],
//     [modN((-detInv * key[1][0]) % MOD), modN(detInv * key[0][0])],
//   ];

//   if (ciphertext.length % 2 !== 0) {
//     return "Error: Panjang ciphertext harus genap!";
//   }

//   let result = "";
//   for (let i = 0; i < ciphertext.length; i += 2) {
//     const char1 = ciphertext[i];
//     const char2 = ciphertext[i + 1];

//     const code1 = char1.charCodeAt(0) & 0x7F;
//     const code2 = char2.charCodeAt(0) & 0x7F;

//     const c1 = code1 - ASCII_START;
//     const c2 = code2 - ASCII_START;

//     const p1 = modN(inv[0][0] * c1 + inv[0][1] * c2);
//     const p2 = modN(inv[1][0] * c1 + inv[1][1] * c2);

//     result +=
//       String.fromCharCode(p1 + ASCII_START) +
//       String.fromCharCode(p2 + ASCII_START);
//   }

//   return result;
// }

// function modN(n) {
//   return ((n % MOD) + MOD) % MOD;
// }

// function modInverse(a, m = MOD) {
//   a = ((a % m) + m) % m;
//   for (let x = 1; x < m; x++) {
//     if ((a * x) % m === 1) {
//       return x;
//     }
//   }
//   return null;
// }

// function gcd(a, b) {
//   a = Math.abs(a);
//   b = Math.abs(b);
//   while (b !== 0) {
//     [a, b] = [b, a % b];
//   }
//   return a;
// }

function clearText() {
  document.getElementById("inputText").value = "";
  document.getElementById("result").value = "";
}

function copyResult() {
  const result = document.getElementById("result");
  result.select();
  document.execCommand("copy");
  const msg = document.getElementById("copy-success");
  msg.classList.add("opacity-100");
  setTimeout(() => msg.classList.remove("opacity-100"), 1500);
}

document.addEventListener("DOMContentLoaded", () => {
  setCipherMode("caesar");
});
