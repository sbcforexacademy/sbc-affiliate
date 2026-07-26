Set WshShell = CreateObject("WScript.Shell")
WshShell.Run "ssh -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=999 -R sbc-affiliate:80:localhost:3000 serveo.net", 0, False
