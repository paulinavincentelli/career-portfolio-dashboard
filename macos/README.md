# Career Portfolio Dashboard (CPD) for macOS

Double-click `Install-CPD.command` in the project folder once (it runs `macos/build-app.py` first).
The installer copies the locally signed app to `~/Applications`, adds CPD to
LaunchAgents and the Dock, verifies the server responds, and opens the dashboard.
It requires no administrator password and uploads no files.

CPD's Dock icon opens `http://127.0.0.1:58325/#overview`. The background server
starts when you log in and launchd restarts it if it exits. It works while your
Mac is awake and your account is logged in. Quitting CPD or Codex does not stop
the managed server. Keep the dashboard project at its current path.

The installer preserves previous CPD app and service copies in `runtime/backups`.
It only replaces the CPD bundle/service and never terminates an unrelated process
on port 58325. Portfolio data remains in the same browser storage.

Service configuration: `~/Library/LaunchAgents/local.career-portfolio-dashboard.plist`.
Logs: `runtime/server.log` and `runtime/server-error.log` in the dashboard folder.

To stop the background service and disable login startup:

```sh
launchctl bootout gui/$(id -u)/local.career-portfolio-dashboard
launchctl disable gui/$(id -u)/local.career-portfolio-dashboard
```

To start it again, run the installer. To rebuild local assets:

```sh
python3 macos/build-app.py
```
