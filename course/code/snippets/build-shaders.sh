#!/usr/bin/env bash
set -euo pipefail

example_directory="$(cd "$(dirname "$0")" && pwd)"
shader_directory="$example_directory/shaders"
compiled_directory="$shader_directory/compiled"
mkdir -p "$compiled_directory"

for shader_stage in vert frag; do
    source_file="$shader_directory/cube.$shader_stage"
    spirv_file="$compiled_directory/cube.$shader_stage.spv"
    msl_file="$compiled_directory/cube.$shader_stage.msl"
    glslangValidator -V "$source_file" -o "$spirv_file" > /dev/null
    spirv-cross "$spirv_file" --msl --msl-version 20100 --msl-decoration-binding --output "$msl_file"
done
