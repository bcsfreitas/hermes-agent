@echo off
rem Atalho para silmaril\explorar.sh: "explorar.cmd" usa o clone; "explorar.cmd <nome>" usa .worktrees\<nome>.
"%ProgramFiles%\Git\bin\bash.exe" "%~dp0explorar.sh" %*
