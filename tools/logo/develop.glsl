#version 300 es
precision highp float;

uniform sampler2D uTrace;
uniform int uPasses;

out vec4 outColor;

void main() {
  vec4 sum = texelFetch(uTrace, ivec2(gl_FragCoord.xy), 0);
  vec3 lit = sum.rgb / max(sum.a, 1.0);
  lit = pow(lit * (1.0 + lit * 0.12) / (1.0 + lit * 0.42), vec3(1.0 / 2.2));
  lit = clamp(mix(vec3(dot(lit, vec3(0.3, 0.59, 0.11))), lit, 1.12), 0.0, 1.0);
  outColor = vec4(lit, 1.0) * (sum.a / float(uPasses));
}
