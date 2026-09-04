Animation Match Loop Pack

This pack is for Claude Code iterative visual matching.

current_100ms/: current implementation frames every 100ms.
reference_100ms/: reference frames every 100ms.
comparison_100ms/: synchronized side-by-side frames (current left, reference right) from 0.0s to 7.6s where current exists.

Source videos:
- current.mp4: 6.133s, 2560x1252, 30fps
- refrence.mp4: 7.667s, 1966x1188, 30fps

IMPORTANT: Do not align by absolute page scroll position. Match the graph animation event-by-event while preserving the current website layout/final state.
