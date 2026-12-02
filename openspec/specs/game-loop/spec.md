# game-loop Specification

## Purpose
Drives the game simulation and rendering on animation frames with a bounded time step and an explicit start, stop, and teardown lifecycle.

## Requirements

### Requirement: Frame-driven simulation update

While running, the game loop SHALL request animation frames continuously, compute the elapsed time since the previous frame from a monotonic clock, clamp that time to a documented maximum step, and pass the clamped delta to the simulation update before rendering the frame.

#### Scenario: Update runs before render each frame

- **WHEN** the loop is running and a frame is delivered
- **THEN** the simulation update receives the frame delta before the render step runs

#### Scenario: Long frame is clamped

- **WHEN** the time between two frames exceeds the maximum step, for example after a background tab resumes
- **THEN** the update receives at most the maximum step instead of the full elapsed time

#### Scenario: Advancement does not depend on frame rate

- **WHEN** the same wall-clock duration is simulated with different frame intervals that stay under the maximum step
- **THEN** the accumulated simulation delta is the same for both frame rates

### Requirement: Loop lifecycle

The game loop SHALL expose start, stop, and teardown behavior that never schedules duplicate frame requests and never updates or renders after it is stopped.

#### Scenario: Start is idempotent

- **WHEN** start is called while the loop is already running
- **THEN** exactly one animation frame request remains outstanding

#### Scenario: Stop halts updates

- **WHEN** the loop is stopped
- **THEN** pending frames are cancelled and no further update or render calls occur until start is called again

#### Scenario: Teardown is safe

- **WHEN** the application tears the loop down, including through a hot reload
- **THEN** the loop is stopped, its scheduled frame is released, and no later render touches the disposed viewport
