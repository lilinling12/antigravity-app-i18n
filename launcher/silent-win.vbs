Option Explicit
Dim shell, fso, scriptDir, launcherPath, args, i, cmd

Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
launcherPath = fso.BuildPath(scriptDir, "index.mjs")

args = ""
For i = 0 To WScript.Arguments.Count - 1
  args = args & " """ & Replace(WScript.Arguments(i), """", """""") & """"
Next

cmd = "node """ & launcherPath & """" & args
shell.Run cmd, 0, False
