; Custom NSIS installer & uninstaller hooks for EkoPuncak Desktop.
; - Ensures any lingering/hung EkoPuncak.exe process is closed cleanly before install/upgrade/uninstall.
; - Shows a reassuring Indonesian confirmation before interactive uninstall
;   and opens the post-uninstall survey page after removal completes.
; Both interactive prompts/survey are skipped during auto-updates (--updated) and silent uninstall (/S).

!macro customInit
  nsExec::ExecToLog 'taskkill /F /IM "${APP_EXECUTABLE_FILENAME}" /T'
  Sleep 400
!macroend

!macro customUnInit
  ${ifNot} ${isUpdated}
    IfSilent _ekopuncak_uninit_done
    MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Apakah kamu yakin ingin menghapus EkoPuncak Desktop dari komputer ini?$\r$\n$\r$\nPenghapusan ini hanya menghapus aplikasi dan data lokal di komputer ini.$\r$\n$\r$\nAkun, XP, Streak, Liga, dan Avatar kamu tetap 100% aman di cloud serta tetap bisa diakses lewat Web (www.ekopuncak.my.id) maupun aplikasi HP Android.$\r$\n$\r$\nLanjutkan penghapusan?" /SD IDYES IDYES _ekopuncak_uninit_done
    Abort
    _ekopuncak_uninit_done:
  ${endIf}
  nsExec::ExecToLog 'taskkill /F /IM "${APP_EXECUTABLE_FILENAME}" /T'
  Sleep 400
!macroend

!macro customUnInstall
  ${ifNot} ${isUpdated}
    IfSilent _ekopuncak_uninstall_done
    ExecShell "open" "https://www.ekopuncak.my.id/uninstall.html?v=${VERSION}&platform=windows"
    _ekopuncak_uninstall_done:
  ${endIf}
!macroend
