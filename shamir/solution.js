const fs = require('fs');

// Decode a value string from given base to BigInt
function decodeValue(base, value) {
    const b = parseInt(base);
    let result = BigInt(0);
    const digits = value.toLowerCase();
    for (let i = 0; i < digits.length; i++) {
        const ch = digits[i];
        const digit = ch >= '0' && ch <= '9' ? ch.charCodeAt(0) - 48 : ch.charCodeAt(0) - 87;
        result = result * BigInt(b) + BigInt(digit);
    }
    return result;
}

// Lagrange interpolation to find f(0)
function findSecret(points, k) {
    // Use fraction arithmetic: maintain numerator/denominator as BigInt pairs
    let secretNum = BigInt(0);
    let secretDen = BigInt(1);

    for (let i = 0; i < k; i++) {
        let xi = points[i][0];
        let yi = points[i][1];

        let num = BigInt(1);
        let den = BigInt(1);

        for (let j = 0; j < k; j++) {
            if (i !== j) {
                let xj = points[j][0];
                num *= (BigInt(0) - xj);
                den *= (xi - xj);
            }
        }

        // secretNum/secretDen += yi * num / den
        // => (secretNum * den + yi * num * secretDen) / (secretDen * den)
        secretNum = secretNum * den + yi * num * secretDen;
        secretDen = secretDen * den;

        // Simplify by GCD
        let g = gcd(secretNum < 0 ? -secretNum : secretNum, secretDen < 0 ? -secretDen : secretDen);
        secretNum /= g;
        secretDen /= g;
    }

    // Normalize sign
    if (secretDen < 0) {
        secretNum = -secretNum;
        secretDen = -secretDen;
    }

    return secretNum / secretDen;
}

function gcd(a, b) {
    while (b !== BigInt(0)) {
        [a, b] = [b, a % b];
    }
    return a;
}

function solve(filename) {
    console.log(`\n=== Solving: ${filename} ===`);
    const data = JSON.parse(fs.readFileSync(filename, 'utf8'));

    const k = data.keys.k;

    let points = [];

    for (let key in data) {
        if (key === 'keys') continue;
        const x = BigInt(parseInt(key));
        const base = data[key].base;
        const value = data[key].value;
        const y = decodeValue(base, value);
        points.push([x, y]);
        console.log(`  x=${key}, base=${base}, decoded y=${y}`);
    }

    // Sort by x and take first k points
    points.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    points = points.slice(0, k);

    const secret = findSecret(points, k);
    console.log(`\n>>> SECRET (constant term / f(0)) = ${secret}`);
    return secret;
}

// Run both test cases
solve('testcase1.json');
solve('testcase2.json');
