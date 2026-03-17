#!/bin/bash
# send imessage to cfb pickem group chat
MESSAGE="$1"
osascript -e "
tell application \"Messages\"
    set targetChat to chat \"cfb pickem\"
    send \"$MESSAGE\" to targetChat
end tell
"
