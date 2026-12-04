#!/bin/zsh
set -eu
cd -- "$(dirname -- "$0")"
if python3 macos/build-app.py && python3 macos/install-cpd.py; then
  echo ""
  echo "Setup complete. You can close this Terminal window."
else
  echo ""
  echo "Setup stopped. Review the error above; your portfolio files were not removed."
fi
printf '\nPress Return to close this window. '
read -r _cpd_close
