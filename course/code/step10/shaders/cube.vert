#version 450

layout(location = 0) in vec3 vertexPosition;
layout(location = 1) in vec3 vertexNormal;
layout(location = 2) in vec3 vertexColour;

layout(location = 0) out vec3 worldNormal;
layout(location = 1) out vec3 surfaceColour;

layout(set = 1, binding = 0) uniform CubeTransforms {
    mat4 model;
    mat4 viewProjection;
} transforms;

void main() {
    gl_Position = transforms.viewProjection * transforms.model * vec4(vertexPosition, 1.0);
    worldNormal = mat3(transforms.model) * vertexNormal;
    surfaceColour = vertexColour;
}
