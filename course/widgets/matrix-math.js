(function () {
    function identity() {
        var elements = new Array(16).fill(0);
        elements[0] = 1;
        elements[5] = 1;
        elements[10] = 1;
        elements[15] = 1;
        return elements;
    }
    function multiply(left, right) {
        var result = new Array(16).fill(0);
        for (var column = 0; column < 4; column++) {
            for (var row = 0; row < 4; row++) {
                var sum = 0;
                for (var term = 0; term < 4; term++) {
                    sum += left[term * 4 + row] * right[column * 4 + term];
                }
                result[column * 4 + row] = sum;
            }
        }
        return result;
    }
    function translation(x, y, z) {
        var result = identity();
        result[12] = x;
        result[13] = y;
        result[14] = z;
        return result;
    }
    function scale(x, y, z) {
        var result = identity();
        result[0] = x;
        result[5] = y;
        result[10] = z;
        return result;
    }
    function rotationY(radians) {
        var result = identity();
        result[0] = Math.cos(radians);
        result[2] = -Math.sin(radians);
        result[8] = Math.sin(radians);
        result[10] = Math.cos(radians);
        return result;
    }
    function cross(a, b) {
        return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    }
    function dot(a, b) {
        return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    }
    function normalized(a) {
        var length = Math.sqrt(dot(a, a));
        return [a[0] / length, a[1] / length, a[2] / length];
    }
    function lookAt(eye, target, up) {
        var forward = normalized([target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]);
        var side = normalized(cross(forward, up));
        var upward = cross(side, forward);
        var result = new Array(16).fill(0);
        result[0] = side[0];
        result[4] = side[1];
        result[8] = side[2];
        result[1] = upward[0];
        result[5] = upward[1];
        result[9] = upward[2];
        result[2] = -forward[0];
        result[6] = -forward[1];
        result[10] = -forward[2];
        result[12] = -dot(side, eye);
        result[13] = -dot(upward, eye);
        result[14] = dot(forward, eye);
        result[15] = 1;
        return result;
    }
    function perspective(fieldOfView, aspectRatio, nearPlane, farPlane) {
        var result = new Array(16).fill(0);
        var focalLength = 1 / Math.tan(fieldOfView * 0.5);
        result[0] = focalLength / aspectRatio;
        result[5] = focalLength;
        result[10] = farPlane / (nearPlane - farPlane);
        result[11] = -1;
        result[14] = nearPlane * farPlane / (nearPlane - farPlane);
        result[15] = 0;
        return result;
    }
    function transformClip(matrix, point) {
        var x = point[0];
        var y = point[1];
        var z = point[2];
        return [
            matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
            matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
            matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14],
            matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15]
        ];
    }
    function transformPoint(matrix, point) {
        var clip = transformClip(matrix, point);
        return [clip[0] / clip[3], clip[1] / clip[3], clip[2] / clip[3]];
    }
    var api = { identity: identity, multiply: multiply, translation: translation, scale: scale, rotationY: rotationY, lookAt: lookAt, perspective: perspective, transformClip: transformClip, transformPoint: transformPoint };
    if (typeof window !== "undefined") {
        window.NoxMath = api;
    }
    if (typeof module !== "undefined") {
        module.exports = api;
    }
})();
