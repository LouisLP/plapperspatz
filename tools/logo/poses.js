export const resting = {
  uCamera: [1.3, 0.1],
  uFrame: [-0.05, 0.25, 1.75],
  uHead: [0, 0, 0.26],
  uBeak: 0,
  uWings: [0, 0],
  uWhole: 1,
  uTail: -0.35,
  uLids: 0,
  uBrows: 0,
  uPuzzled: 0,
}

export const poses = {
  logo: { ...resting, uWhole: 0 },
  hello: {
    ...resting,
    uWings: [1.9, 0],
    uBeak: 0.7,
  },
  chattering: {
    ...resting,
    uCamera: [1, 0.1],
    uHead: [0.35, 0.15, 0.1],
    uBeak: 0.85,
  },
  right: {
    ...resting,
    uHead: [0, 0.12, -0.12],
    uWings: [2, 2],
    uBeak: 0.85,
    uLids: 1,
  },
  wrong: {
    ...resting,
    uHead: [0, 0, 0.32],
    uWings: [0.6, 0.6],
    uBeak: 0.45,
    uBrows: 0.2,
  },
  lost: {
    ...resting,
    uHead: [0.1, 0.1, 0.34],
    uWings: [0, 1.2],
    uBrows: 0.35,
    uPuzzled: 1,
  },
  asleep: {
    ...resting,
    uHead: [0, -0.08, 0.2],
    uWhole: 0,
    uLids: -1,
  },
}
