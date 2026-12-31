# Livemind Recorder

Controls [Livemind Recorder](https://livemind.tv/recorder), an application that monitors and records NDI sources.

## Setup

In the settings of Recorder, turn on its TCP server and note the port. If Companion runs on another computer, allow the port in the firewall of the computer that runs Recorder.

## Configuration

- **Address**: the IP address or hostname of the computer that runs Recorder. Use 127.0.0.1 if it is this computer.
- **Port**: 9099 by default.
- **Number of slots**: has to match the **Grid Size** in the settings of Recorder.
- **Remove the computer name from NDI source names**: shows `COMPUTER (Test)` as `(Test)`.

## Actions

- **Start Recording Slot** and **Stop Recording Slot**: one slot, several slots or all of them.
- **Start Listening Slot** and **Stop Listening Slot**: plays the audio of a slot on the computer that runs Recorder.
- **Refresh status of all slots**

## Feedbacks

- **Slot is Recording** and **Slot is Stopped**
- **Slot is Not Ready**: the slot has no source.
- **Slot Listening** and **Slot Stop Listening**: Recorder doesn't report this, so it only follows the actions of this connection.

## Variables

- `version` and `apiVersion`
- `status`: Connected, Not Connected or Error.
- `recordingSlot_1` and so on: 1 while the slot is recording, otherwise 0. `recordingSlot_0` is for all slots.
- `sourceSlot_1` and so on: the name of the NDI source.
