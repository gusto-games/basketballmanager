# Lessons to share with the Gusto Studio playbook

Add these to `playbook/lessons/` in gusto-studio (this session could not reach that repository).

## Ship the default game data with the site (from basketballmanager, 6 December 2026)
- New-game setup hung at the data step because the default data came from a free-tier backend that had stopped answering, and the "copy on the site" fallback had never been added.
- Put the data every player needs inside the site itself (a static, checksummed file next to the game). Keep remote sources for optional extras only.
- If a remote source stays, test the path where it is down: setup must still finish.
- Private source data (real names, licensed data) never goes into a public repository. Build the shipped file from it with a script, and check the script's output for leftovers.
