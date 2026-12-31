# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Hostnames can be used as the address.
- Slots in actions and feedbacks can be set with expressions.

### Changed

- Moved to the current Companion module API.
- What is sent and received is always written to the debug log, so the setting for that is gone.
- The toggle presets have two steps instead of using the old latch setting.

### Fixed

- More slots in Recorder than in the configuration could stop the module.
- The listening feedbacks update right away.

## [1.0.1]

- Last release for Companion 2.
