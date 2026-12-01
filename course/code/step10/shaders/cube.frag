#version 450

layout(location = 0) in vec3 worldNormal;
layout(location = 1) in vec3 surfaceColour;

layout(location = 0) out vec4 fragmentColour;

void main() {
    vec3 lightDirection = normalize(vec3(0.4, 0.8, 0.6));
    float diffuse = max(dot(normalize(worldNormal), lightDirection), 0.0);
    float ambient = 0.2;
    fragmentColour = vec4(surfaceColour * (ambient + diffuse * 0.8), 1.0);
}
