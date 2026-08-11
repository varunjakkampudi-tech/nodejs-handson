// 02b — a small local module for the CommonJS demo.
const PI = 3.14159;
function circleArea(r) { return PI * r * r; }
module.exports = { PI, circleArea };
