; Custom NSIS uninstaller hooks for EkoPuncak Desktop.
; Shows a reassuring Indonesian confirmation before interactive uninstall
; and opens the post-uninstall survey page after removal completes.
; Both hooks are skipped during auto-updates (--updated) and silent uninstall (/S).

!macro customUnInit
  ${ifNot} ${isUpdated}
    IfSilent _ekopuncak_uninit_done
    MessageBox MB_YESNO|MB_ICONQUESTION|MB_DEFBUTTON2 "Apakah kamu yakin ingin menghapus EkoPuncak Desktop dari komputer ini?$\r$\n$\r$\nPenghapusan ini hanya menghapus aplikasi dan data lokal di komputer ini.$\r$\n$\r$\nAkun, XP, Streak, Liga, dan Avatar kamu tetap 100% aman di cloud serta tetap bisa diakses lewat Web (ekopuncak.vercel.app) maupun aplikasi HP Android.$\r$\n$\r$\nLanjutkan penghapusan?" /SD IDYES IDYES _ekopuncak_uninit_done
    Abort
    _ekopuncak_uninit_done:
  ${endIf}
!macroend

!macro customUnInstall
  ${ifNot} ${isUpdated}
    IfSilent _ekopuncak_uninstall_done
    ExecShell "open" "https://ekopuncak.vercel.app/uninstall.html?v=${VERSION}&platform=windows"
    _ekopuncak_uninstall_done:
  ${endIf}
!macroend
