import { n as e } from './rolldown-runtime-WkwZ5CU-.js';
import { a as t } from './app-BruFbVYY.js';
import { t as n } from './jsx-runtime-BZi9cxqW.js';
var r = e(t(), 1),
    i = {
        en: {
            'dashboard.title': `Projects`,
            'dashboard.count': `{count} projects`,
            'dashboard.dropTitle': `Drop a video to start`,
            'dashboard.dropHint': `MP4, MOV or WebM — or click to browse`,
            'dashboard.uploading': `Uploading… {percent}%`,
            'dashboard.uploadError': `Upload failed — try again`,
            'dashboard.empty': `No projects yet — upload a video to start.`,
            'dashboard.emptyTitle': `No projects yet`,
            'dashboard.emptyHint': `Upload a video to get started, then auto-subtitle it and export.`,
            'dashboard.loading': `Loading projects…`,
            'dashboard.loadError': `Could not load your projects.`,
            'dashboard.uploadRetry': `Try the upload again`,
            'error.retry': `Try again`,
            'error.detail': `Technical detail`,
            'error.network': `Network problem — check your connection and try again.`,
            'error.tooLarge': `The video file is too large.`,
            'error.invalidVideo': `That file is not a supported video (MP4, MOV or WebM).`,
            'error.server': `Server problem — try again in a moment.`,
            'error.transcribeFailed': `The audio could not be processed.`,
            'error.exportFailed': `The video could not be rendered.`,
            'error.saveFailed': `Your latest edits are not saved yet.`,
            'hint.title': `Quick start`,
            'hint.steps': `1 — Upload a video · 2 — Auto-subtitle · 3 — Export`,
            'hint.shortcuts': `Press ? for keyboard shortcuts`,
            'hint.dismiss': `Got it`,
            'editor.back': `← Projects`,
            'editor.shortcuts': `Shortcuts (?)`,
            'editor.autoSubtitle': `Auto-subtitle`,
            'editor.loading': `Loading project…`,
            'editor.notFound': `Project not found.`,
            'editor.loadTimeout': `This is taking longer than expected.`,
            'speakers.title': `Speakers`,
            'speakers.hint': `Each speaker gets its own timeline row and theme. Assign cues from this menu or the cue editor.`,
            'speakers.name': `Name`,
            'speakers.color': `Row color`,
            'speakers.theme': `Quick style`,
            'speakers.themeNone': `No theme`,
            'speakers.themeCustom': `Custom`,
            'speakers.style': `Style`,
            'speakers.add': `Add speaker`,
            'speakers.remove': `Remove`,
            'speakers.assignCue': `Assign cue`,
            'speakers.assignAll': `Assign all cues`,
            'speakers.limitAdd': `A document can hold at most 8 speakers`,
            'speakers.limitRemove': `A document needs at least 2 speakers`,
            'speakers.detect.title': `Detection mode`,
            'speakers.detect.hint': `Manual: label speakers yourself. Automatic: local detection suggests labels you can review.`,
            'speakers.detect.manual': `Manual`,
            'speakers.detect.auto': `Automatic`,
            'speakers.detect.manualHint': `Assign from the speaker dropdown in the cue panel, the buttons above, or cycle with Alt+S.`,
            'speakers.detect.run': `Run automatic detection`,
            'speakers.detect.rerun': `Re-run`,
            'speakers.detect.force': `Force re-run (overwrite manual labels)`,
            'speakers.detect.cancel': `Cancel`,
            'speakers.detect.cancelled': `Detection cancelled.`,
            'speakers.detect.failed': `Detection failed.`,
            'speakers.detect.phase.downloading': `Preparing model…`,
            'speakers.detect.phase.extracting': `Extracting audio…`,
            'speakers.detect.phase.diarizing': `Clustering speakers…`,
            'speakers.detect.suggestedCount': `{count} auto-suggested cues — review`,
            'speakers.detect.acceptAll': `Accept all`,
            'speakers.detect.badge': `auto result — review`,
            'status.draft': `draft`,
            'status.review': `review`,
            'status.exported': `exported`,
            'theme.label': `Theme`,
            'theme.system': `System`,
            'theme.light': `Light`,
            'theme.dark': `Dark`,
            'theme.tooltip': `Theme: {mode} (click to change)`,
            'language.label': `Language`,
            'language.en': `English`,
            'language.id': `Indonesian`,
            'language.tooltip': `Language: {name} (click to change)`,
            'cues.title': `Cues`,
            'cues.styled': `Styled`,
            'cues.clearOverride': `Reset to theme`,
            'cues.empty': `No cues yet`,
            'cues.add': `Add cue at playhead`,
            'cues.insertBefore': `+ Before`,
            'cues.insertAfter': `+ After`,
            'cues.duplicate': `Duplicate`,
            'cues.delete': `Delete`,
            'cues.split': `Split at playhead`,
            'cues.merge': `Merge with next`,
            'cues.shiftBack': `Shift all −1 frame`,
            'cues.shiftForward': `Shift all +1 frame`,
            'cues.overlapBadge': `Overlaps another cue`,
            'cues.speakerHint': `Drag to a speaker row or press Alt+S`,
            'cues.saving': `Saving…`,
            'cues.saved': `Saved`,
            'cues.saveError': `Save failed`,
            'cues.menu.label': `Cue actions`,
            'cues.menu.insertBefore': `Insert before`,
            'cues.menu.insertAfter': `Insert after`,
            'cues.menu.insertAtPlayhead': `Insert cue at playhead`,
            'cues.menu.duplicate': `Duplicate cue`,
            'cues.menu.delete': `Delete cue`,
            'inspector.title': `Timing`,
            'inspector.noSelection': `Select a cue to edit its timing`,
            'inspector.in': `In`,
            'inspector.out': `Out`,
            'inspector.setIn': `Set in at playhead`,
            'inspector.setOut': `Set out at playhead`,
            'inspector.nudge': `Nudge {delta} frames`,
            'preview.title': `Preview`,
            'preview.play': `Play`,
            'preview.pause': `Pause`,
            'preview.stepBack': `Step back one frame`,
            'preview.stepForward': `Step forward one frame`,
            'preview.frameLabel': `Frame`,
            'preview.readout': `{timecode} · frame {frame}`,
            'timeline.title': `Timeline`,
            'timeline.track.video': `Video`,
            'timeline.track.cues': `Subtitles`,
            'timeline.track.unassigned': `No speaker`,
            'timeline.speakerOverlap': `Overlaps a cue of the same speaker`,
            'timeline.track.dropHint': `Drag a cue here to assign it to {name}`,
            'timeline.zoom': `Zoom`,
            'timeline.snap': `Snap`,
            'timeline.frameGrid': `Frame grid`,
            'properties.title': `Properties`,
            'properties.cueText': `Cue text`,
            'properties.cueProps': `Cue`,
            'properties.speaker': `Speaker`,
            'properties.speakerNone': `None`,
            'properties.placement': `Placement`,
            'placement.center': `Center`,
            'placement.top': `Top`,
            'placement.bottom': `Bottom`,
            'placement.leftSmall': `Left small`,
            'placement.rightSmall': `Right small`,
            'properties.segment': `Segment`,
            'properties.segment.sourceIn': `Source in`,
            'properties.segment.sourceOut': `Source out`,
            'properties.segment.duration': `Duration`,
            'properties.segment.outputRange': `Output range`,
            'properties.style': `Style`,
            'properties.scope': `Apply to`,
            'properties.scope.base': `All subtitles`,
            'properties.scope.cue': `This item only`,
            'properties.scope.speaker': `This speaker`,
            'properties.scope.speakerDisabled': `Select a cue with a speaker to edit its style`,
            'properties.scope.clear': `Reset to theme`,
            'properties.scope.hint': `Defaults to "This item only" when a cue is selected, "All subtitles" when none is selected.`,
            'properties.editing.cue': `Editing style: this cue`,
            'properties.editing.speaker': `Editing style: {name}`,
            'properties.editing.base': `Editing style: all subtitles theme`,
            'confirm.themeAll.title': `Replace the theme for ALL subtitles?`,
            'confirm.themeAll.affected': `{count} subtitles will change`,
            'confirm.themeAll.warning': `This will overwrite the style of items you have already customized`,
            'confirm.themeAll.overrides': `{count} customized items will be overwritten`,
            'confirm.themeAll.cancel': `Cancel`,
            'confirm.themeAll.confirm': `Replace anyway`,
            'properties.preset': `Preset`,
            'properties.presetApply': `Apply preset…`,
            'properties.presetApplyCue': `Apply preset to cue…`,
            'preset.default': `Clean White`,
            'preset.default.desc': `Classic clean white subtitle`,
            'preset.bold-yellow': `Bold Yellow`,
            'preset.bold-yellow.desc': `Bold yellow, easy to read`,
            'preset.tiktok': `TikTok Pop`,
            'preset.tiktok.desc': `Chunky TikTok-style text`,
            'preset.soft-glow': `Soft Glow`,
            'preset.soft-glow.desc': `Soft glow without an outline`,
            'preset.shake': `Shake`,
            'preset.shake.desc': `Red text that shakes nervously`,
            'preset.laugh': `Laugh`,
            'preset.laugh.desc': `Warm yellow pop for funny moments`,
            'preset.angry': `Angry`,
            'preset.angry.desc': `Fierce red shake with a heavy outline`,
            'preset.pop': `Pop`,
            'preset.pop.desc': `Clean white pop-in emphasis`,
            'preset.glow': `Glow`,
            'preset.glow.desc': `Cyan text with a soft glow`,
            'preset.karaoke': `Karaoke`,
            'preset.karaoke.desc': `Yellow karaoke sing-along sweep`,
            'preset.blink': `Blink`,
            'preset.blink.desc': `White text that blinks on and off`,
            'preset.fade': `Fade`,
            'preset.fade.desc': `White text that fades in and out`,
            'properties.font': `Font`,
            'properties.size': `Size (px)`,
            'properties.outline': `Outline width`,
            'properties.margin': `Margin (v)`,
            'properties.bold': `Bold`,
            'properties.italic': `Italic`,
            'properties.colors': `Colors`,
            'properties.color.primary': `Primary`,
            'properties.color.outline': `Outline`,
            'properties.color.back': `Back`,
            'properties.alpha': `Alpha`,
            'properties.align': `Align`,
            'properties.align.TopLeft': `Top left`,
            'properties.align.TopCenter': `Top center`,
            'properties.align.TopRight': `Top right`,
            'properties.align.MiddleLeft': `Middle left`,
            'properties.align.MiddleCenter': `Middle center`,
            'properties.align.MiddleRight': `Middle right`,
            'properties.align.BottomLeft': `Bottom left`,
            'properties.align.BottomCenter': `Bottom center`,
            'properties.align.BottomRight': `Bottom right`,
            'properties.effects': `Effects`,
            'properties.effect.fadeIn': `Fade in`,
            'properties.effect.fadeOut': `Fade out`,
            'properties.effect.glow': `Glow`,
            'properties.effect.ms': `ms`,
            'properties.effect.strength': `Strength`,
            'properties.effect.shake': `Shake`,
            'properties.effect.pop': `Pop`,
            'properties.effect.wobble': `Wobble`,
            'properties.effect.karaoke': `Karaoke`,
            'properties.effect.blink': `Blink`,
            'properties.effect.intensity': `Intensity`,
            'properties.transitions': `Transitions`,
            'properties.transition.in': `In`,
            'properties.transition.out': `Out`,
            'properties.transition.none': `None`,
            'properties.transition.fade': `Fade`,
            'properties.transition.slideUp': `Slide up`,
            'properties.transition.slideDown': `Slide down`,
            'properties.transition.wipeLeft': `Wipe left`,
            'properties.transition.zoomPop': `Zoom pop`,
            'properties.transition.typewriter': `Typewriter`,
            'properties.transition.frames': `Frames`,
            'resize.cueList': `Resize cue list`,
            'resize.preview': `Resize preview`,
            'resize.properties': `Resize properties`,
            'cheatsheet.title': `Keyboard shortcuts`,
            'cheatsheet.close': `Close (Esc)`,
            'cheatsheet.dragNote': `Cue drag snaps to frames and nearby cue edges. Hold Shift while dragging for free drag (frame steps only).`,
            'export.title': `Export`,
            'export.tab.subtitles': `Subtitle files`,
            'export.tab.video': `Video (MP4)`,
            'export.subtitles.hint': `Download the current subtitles as a file.`,
            'export.video.hint': `Burn the subtitles into the video — select one or both layouts.`,
            'export.layout.landscape': `Landscape 16:9`,
            'export.layout.landscape.desc': `1920 × 1080 — wide video for YouTube and desktop.`,
            'export.layout.shorts': `Shorts 9:16`,
            'export.layout.shorts.desc': `1080 × 1920 — vertical video for Shorts, Reels and TikTok.`,
            'export.kind.mp4_landscape': `Landscape 16:9`,
            'export.kind.mp4_shorts': `Shorts 9:16`,
            'export.kind.srt': `SRT`,
            'export.kind.vtt': `VTT`,
            'export.kind.ass': `ASS`,
            'export.start': `Start export`,
            'export.selectLayout': `Select at least one layout.`,
            'export.startError': `Could not start the export.`,
            'export.jobs.title': `Exports`,
            'export.jobs.empty': `No exports yet.`,
            'export.stage.queued': `Queued…`,
            'export.stage.running': `Exporting…`,
            'export.stage.done': `Ready`,
            'export.stage.error': `Export failed`,
            'export.download': `Download`,
            'export.downloadFormat': `Download {format}`,
            'export.format.srt.hint': `SRT — plain text, works everywhere.`,
            'export.format.vtt.hint': `VTT — plain text, built for the web.`,
            'export.format.ass.hint': `ASS — styled, for video editors.`,
            'export.progress': `{percent}%`,
            'export.retry': `Retry`,
            'palette.title': `Command palette`,
            'palette.placeholder': `Type a command…`,
            'palette.empty': `No matching commands`,
            'palette.cmd.undo': `Undo`,
            'palette.cmd.redo': `Redo`,
            'palette.cmd.export': `Export`,
            'palette.cmd.transcribe': `Auto-subtitle`,
            'palette.cmd.speakers': `Speakers`,
            'palette.cmd.templates': `Templates`,
            'palette.cmd.import': `Import subtitles`,
            'palette.cmd.theme': `Toggle theme`,
            'palette.cmd.shortcuts': `Show shortcuts`,
            'editor.snapshotSaved': `Snapshot saved`,
            'keymap.group.global': `Global`,
            'keymap.group.project': `Project`,
            'keymap.group.edit': `Edit`,
            'keymap.group.cues': `Cues`,
            'keymap.group.playback': `Playback`,
            'keymap.group.timeline': `Timeline`,
            'shortcut.help.toggle-cheatsheet': `Show or hide this shortcut list`,
            'shortcut.help.command-palette': `Open the command palette`,
            'shortcut.theme.cycle': `Cycle theme (system / light / dark)`,
            'shortcut.project.save': `Save project`,
            'shortcut.project.export': `Export subtitles or video`,
            'shortcut.edit.undo': `Undo`,
            'shortcut.edit.redo': `Redo`,
            'shortcut.cue.split': `Split selected cue or segment at playhead`,
            'shortcut.cue.delete': `Delete selected cue or segment`,
            'shortcut.cue.set-in': `Set cue or segment in point to playhead`,
            'shortcut.cue.set-out': `Set cue or segment out point to playhead`,
            'shortcut.cue.move-in': `Move cue or segment start to playhead`,
            'shortcut.cue.move-out': `Move cue or segment end to playhead`,
            'shortcut.cue.next': `Select next cue`,
            'shortcut.cue.prev': `Select previous cue`,
            'shortcut.cue.insert-before': `Insert a new cue before the selected one`,
            'shortcut.cue.insert-after': `Insert a new cue after the selected one`,
            'shortcut.cue.speaker-cycle': `Cycle the selected cue speaker`,
            'shortcut.speaker.menu': `Open the speakers menu`,
            'shortcut.playback.toggle': `Play / pause preview`,
            'shortcut.playback.shuttle-back': `Shuttle backward (repeat to speed up)`,
            'shortcut.playback.shuttle-pause': `Pause shuttle`,
            'shortcut.playback.shuttle-forward': `Shuttle forward (repeat to speed up)`,
            'shortcut.playback.frame-back': `Step back one frame`,
            'shortcut.playback.frame-forward': `Step forward one frame`,
            'shortcut.playback.frame-back-10': `Step back ten frames`,
            'shortcut.playback.frame-forward-10': `Step forward ten frames`,
            'shortcut.playback.to-start': `Go to start`,
            'shortcut.playback.to-end': `Go to end`,
            'shortcut.timeline.zoom-in': `Zoom in timeline`,
            'shortcut.timeline.zoom-out': `Zoom out timeline`,
            'shortcut.tool.select': `Select tool`,
            'shortcut.tool.pan': `Hand tool (pan timeline)`,
            'shortcut.tool.zoom': `Zoom tool (click to zoom, Alt-click to zoom out)`,
            'transcribe.title': `Auto-subtitle`,
            'transcribe.modelLabel': `Model`,
            'transcribe.languageLabel': `Language`,
            'transcribe.language.auto': `Auto`,
            'transcribe.language.id': `Indonesia`,
            'transcribe.language.en': `English`,
            'transcribe.model.small.hint': `~470 MB · recommended default`,
            'transcribe.model.base.hint': `~140 MB · quick drafts`,
            'transcribe.model.large-v3.hint': `~3 GB · best accuracy, slowest`,
            'transcribe.start': `Start transcription`,
            'transcribe.stage.queued': `Queued…`,
            'transcribe.stage.running': `Transcribing…`,
            'transcribe.stage.done': `Transcript ready`,
            'transcribe.stage.error': `Transcription failed`,
            'transcribe.progress': `{percent}%`,
            'transcribe.progress.estimate': `{percent}% (estimate)`,
            'transcribe.phase.extracting': `Extracting audio`,
            'transcribe.phase.transcribing': `Transcribing`,
            'transcribe.phase.parsing': `Building subtitles`,
            'transcribe.phase.detectingSpeakers': `Detecting speakers…`,
            'transcribe.eta': `about {time} left`,
            'transcribe.eta.estimate': `±{time}, based on audio length`,
            'transcribe.elapsed': `{time} elapsed`,
            'transcribe.audioDuration': `of {duration} audio`,
            'transcribe.frozenNotice': `whisper is still processing a batch`,
            'transcribe.reviewTitle': `Review transcript`,
            'transcribe.reviewHint': `Edit the text or exclude cues, then accept.`,
            'transcribe.include': `Include cue {index}`,
            'transcribe.includedCount': `{included} of {total} cues included`,
            'transcribe.acceptAll': `Accept all`,
            'transcribe.cancel': `Cancel`,
            'transcribe.startOver': `Start over`,
            'transcribe.retry': `Retry`,
            'transcribe.close': `Close`,
            'transcribe.missingModel': `The {model} model is not downloaded yet.`,
            'transcribe.missingModelHint': `Download the model to continue:`,
            'transcribe.copyCommand': `Copy command`,
            'transcribe.copied': `Copied`,
            'transcribe.model.installed': `Installed`,
            'transcribe.model.download': `Download`,
            'transcribe.model.downloading': `Downloading`,
            'transcribe.model.downloadedOf': `{downloaded} / {total}`,
            'transcribe.model.cancelDownload': `Cancel download`,
            'transcribe.model.downloadFailed': `Model download failed.`,
            'transcribe.model.terminalFallback': `or run in terminal`,
            'transcribe.advanced': `Advanced`,
            'transcribe.advanced.custom': `Custom`,
            'transcribe.noise.vad': `Skip silence & music (VAD)`,
            'transcribe.noise.vadHint': `Prevents subtitles from hallucinating text over silence or music.`,
            'transcribe.noise.vadThreshold': `Speech sensitivity`,
            'transcribe.noise.vadThresholdHint': `Higher = more audio is treated as speech.`,
            'transcribe.noise.noSpeechThreshold': `No-speech cutoff`,
            'transcribe.noise.noSpeechThresholdHint': `Segments below this confidence are dropped as non-speech.`,
            'transcribe.noise.denoise': `Denoise audio`,
            'transcribe.noise.denoiseHint': `Cleans background noise before transcription (slower extract).`,
            'template.title': `Templates`,
            'template.apply': `Apply`,
            'template.import': `Import…`,
            'template.export': `Export setup`,
            'template.export.name': `My setup`,
            'template.pack.clean-pro': `Clean Pro`,
            'template.pack.clean-pro.desc': `Clean readable subtitle with soft fades`,
            'template.pack.punchy-shorts': `Punchy Shorts`,
            'template.pack.punchy-shorts.desc': `TikTok-style chunky text with punchy motion`,
            'template.pack.karaoke-pop': `Karaoke Pop`,
            'template.pack.karaoke-pop.desc': `Yellow sing-along sweep with a punchy entrance`,
            'template.pack.calm-documentary': `Calm Documentary`,
            'template.pack.calm-documentary.desc': `Quiet serif captions with slow fades`,
            'template.dialog.title': `Import template`,
            'template.dialog.appliesTo': `Applies to`,
            'template.dialog.appliesTo.base': `Base style`,
            'template.dialog.appliesTo.cues': `Cues`,
            'template.dialog.presets': `Presets`,
            'template.dialog.mapped': `Mapped transitions`,
            'template.dialog.mappedIn': `In: {kind} ({frames} frames)`,
            'template.dialog.mappedOut': `Out: {kind} ({frames} frames)`,
            'template.dialog.mappedNone': `none`,
            'template.dialog.unmapped': `Ignored entries: {list}`,
            'template.dialog.cancel': `Cancel`,
            'template.dialog.close': `Close`,
            'template.error.unsupported': `Unsupported format — use .syvt.json or .prfpset. See docs/templates.md.`,
            'template.error.invalid': `This template file could not be read.`,
            'import.cues.title': `Import subtitles`,
            'import.cues.count': `{count} cues`,
            'import.cues.lines': `First lines`,
            'import.cues.replace': `Applying replaces every existing cue (undoable)`,
            'import.cues.apply': `Replace cues`,
            'import.warn.skipped': `Skipped {count} invalid entries`,
            'import.warn.alignment': `Alignment tags not mapped, default style used: {list}`,
            'import.error.empty': `No subtitle cues found in this file.`,
            'import.error.prproj.gzip': `Not a gzip-compressed Premiere project — .prproj files are gzip XML.`,
            'import.error.prproj.root': `Not a Premiere project XML: found <{found}>, expected <PremiereData>.`,
            'import.error.prproj.captions': `No caption/text clips found ({items} clip items) — expected text clips with <TextChars> and <InPoint>/<OutPoint> timing.`,
            'tour.step.upload.title': `Upload a video`,
            'tour.step.upload.body': `Drop a video file here, or open an existing project.`,
            'tour.step.autosubtitle.title': `Auto-subtitle`,
            'tour.step.autosubtitle.body': `Pick the language, model and settings, then start transcription.`,
            'tour.step.cues.title': `Review the cues`,
            'tour.step.cues.body': `Check the generated text, then accept the ones you want to keep.`,
            'tour.step.speakers.title': `Speakers`,
            'tour.step.speakers.body': `Open this menu to label speakers, or let auto-detect suggest them.`,
            'tour.step.edit.title': `Edit a cue`,
            'tour.step.edit.body': `Right-click for actions, or drag a cue to a speaker row to reassign it.`,
            'tour.step.style.title': `Style`,
            'tour.step.style.body': `Switch between item, speaker and all scope, then add effects.`,
            'tour.step.export.title': `Export`,
            'tour.step.export.body': `Export your subtitles, or burn them into the video — layout fits your source.`,
            'tour.step.shortcuts.title': `Shortcuts`,
            'tour.step.shortcuts.body': `Press ? for all shortcuts, or Ctrl+K for the command palette.`,
            'tour.next': `Next`,
            'tour.back': `Back`,
            'tour.skip': `Skip`,
            'tour.finish': `Done`,
            'tour.start': `Start tour`,
            'tour.progress': `Step {current} of {total}`,
            'welcome.tagline': `Automatic subtitles, edit, and burn-in — local on your computer.`,
            'welcome.uploadFirst': `Upload your first video`,
            'welcome.startTour': `Run a quick tour`,
            'welcome.openLast': `Open last project`,
            'welcome.show': `Show welcome`,
            'header.menu': `Menu`,
        },
        id: {
            'dashboard.title': `Proyek`,
            'dashboard.count': `{count} proyek`,
            'dashboard.dropTitle': `Jatuhkan video untuk memulai`,
            'dashboard.dropHint': `MP4, MOV, atau WebM — atau klik untuk memilih`,
            'dashboard.uploading': `Mengunggah… {percent}%`,
            'dashboard.uploadError': `Unggah gagal — coba lagi`,
            'dashboard.empty': `Belum ada proyek — unggah video untuk memulai.`,
            'dashboard.emptyTitle': `Belum ada proyek`,
            'dashboard.emptyHint': `Unggah video untuk memulai, lalu pasang subjudul otomatis dan ekspor.`,
            'dashboard.loading': `Memuat proyek…`,
            'dashboard.loadError': `Gagal memuat proyek Anda.`,
            'dashboard.uploadRetry': `Coba unggah lagi`,
            'error.retry': `Coba lagi`,
            'error.detail': `Detail teknis`,
            'error.network': `Masalah jaringan — periksa koneksi Anda lalu coba lagi.`,
            'error.tooLarge': `Berkas video terlalu besar.`,
            'error.invalidVideo': `Berkas ini bukan video yang didukung (MP4, MOV, atau WebM).`,
            'error.server': `Masalah server — coba lagi sebentar lagi.`,
            'error.transcribeFailed': `Audio tidak dapat diproses.`,
            'error.exportFailed': `Video tidak dapat dirender.`,
            'error.saveFailed': `Perubahan terbaru Anda belum tersimpan.`,
            'hint.title': `Mulai cepat`,
            'hint.steps': `1 — Unggah video · 2 — Subjudul otomatis · 3 — Ekspor`,
            'hint.shortcuts': `Tekan ? untuk pintasan papan ketik`,
            'hint.dismiss': `Mengerti`,
            'editor.back': `← Proyek`,
            'editor.shortcuts': `Pintasan (?)`,
            'editor.autoSubtitle': `Subjudul otomatis`,
            'editor.loading': `Memuat proyek…`,
            'editor.notFound': `Proyek tidak ditemukan.`,
            'editor.loadTimeout': `Ini butuh waktu lebih lama dari biasanya.`,
            'speakers.title': `Pembicara`,
            'speakers.hint': `Setiap pembicara punya baris garis waktu dan tema sendiri. Tugaskan cue lewat menu ini atau editor cue.`,
            'speakers.name': `Nama`,
            'speakers.color': `Warna baris`,
            'speakers.theme': `Gaya cepat`,
            'speakers.themeNone': `Tanpa tema`,
            'speakers.themeCustom': `Kustom`,
            'speakers.style': `Gaya`,
            'speakers.add': `Tambah pembicara`,
            'speakers.remove': `Hapus`,
            'speakers.assignCue': `Tugaskan cue`,
            'speakers.assignAll': `Tugaskan semua cue`,
            'speakers.limitAdd': `Dokumen maksimal 8 pembicara`,
            'speakers.limitRemove': `Dokumen minimal 2 pembicara`,
            'speakers.detect.title': `Cara deteksi`,
            'speakers.detect.hint': `Manual: tandai pembicara sendiri. Otomatis: deteksi lokal menyarankan label yang bisa kamu periksa.`,
            'speakers.detect.manual': `Manual`,
            'speakers.detect.auto': `Otomatis`,
            'speakers.detect.manualHint': `Tugaskan lewat dropdown pembicara di panel cue, tombol di menu ini, atau siklus dengan Alt+S.`,
            'speakers.detect.run': `Jalankan deteksi otomatis`,
            'speakers.detect.rerun': `Jalankan ulang`,
            'speakers.detect.force': `Paksa ulang (timpa label manual)`,
            'speakers.detect.cancel': `Batalkan`,
            'speakers.detect.cancelled': `Deteksi dibatalkan.`,
            'speakers.detect.failed': `Deteksi gagal.`,
            'speakers.detect.phase.downloading': `Menyiapkan model…`,
            'speakers.detect.phase.extracting': `Mengambil audio…`,
            'speakers.detect.phase.diarizing': `Mengelompokkan pembicara…`,
            'speakers.detect.suggestedCount': `{count} cue saran otomatis — periksa`,
            'speakers.detect.acceptAll': `Terima semua`,
            'speakers.detect.badge': `hasil auto — periksa`,
            'status.draft': `draf`,
            'status.review': `tinjauan`,
            'status.exported': `diekspor`,
            'theme.label': `Tema`,
            'theme.system': `Sistem`,
            'theme.light': `Terang`,
            'theme.dark': `Gelap`,
            'theme.tooltip': `Tema: {mode} (klik untuk ganti)`,
            'language.label': `Bahasa`,
            'language.en': `Inggris`,
            'language.id': `Indonesia`,
            'language.tooltip': `Bahasa: {name} (klik untuk ganti)`,
            'cues.title': `Takarir`,
            'cues.styled': `Gaya khusus`,
            'cues.clearOverride': `Kembalikan ke tema`,
            'cues.empty': `Belum ada takarir`,
            'cues.add': `Tambah takarir di playhead`,
            'cues.insertBefore': `+ Sebelum`,
            'cues.insertAfter': `+ Sesudah`,
            'cues.duplicate': `Duplikat`,
            'cues.delete': `Hapus`,
            'cues.split': `Pisah di playhead`,
            'cues.merge': `Gabung ke berikutnya`,
            'cues.shiftBack': `Geser semua −1 frame`,
            'cues.shiftForward': `Geser semua +1 frame`,
            'cues.overlapBadge': `Tumpang tindih dengan takarir lain`,
            'cues.speakerHint': `Tarik ke baris pembicara atau pakai Alt+S`,
            'cues.saving': `Menyimpan…`,
            'cues.saved': `Tersimpan`,
            'cues.saveError': `Gagal menyimpan`,
            'cues.menu.label': `Aksi takarir`,
            'cues.menu.insertBefore': `Sisipkan sebelum`,
            'cues.menu.insertAfter': `Sisipkan sesudah`,
            'cues.menu.insertAtPlayhead': `Sisipkan cue di playhead`,
            'cues.menu.duplicate': `Duplikat cue`,
            'cues.menu.delete': `Hapus cue`,
            'inspector.title': `Timing`,
            'inspector.noSelection': `Pilih takarir untuk mengatur timing`,
            'inspector.in': `Masuk`,
            'inspector.out': `Keluar`,
            'inspector.setIn': `Set in di playhead`,
            'inspector.setOut': `Set out di playhead`,
            'inspector.nudge': `Geser {delta} frame`,
            'preview.title': `Pratinjau`,
            'preview.play': `Putar`,
            'preview.pause': `Jeda`,
            'preview.stepBack': `Mundur satu frame`,
            'preview.stepForward': `Maju satu frame`,
            'preview.frameLabel': `Frame`,
            'preview.readout': `{timecode} · frame {frame}`,
            'timeline.title': `Garis waktu`,
            'timeline.track.video': `Video`,
            'timeline.track.cues': `Takarir`,
            'timeline.track.unassigned': `Tanpa pembicara`,
            'timeline.speakerOverlap': `Bertumpuk dengan cue pembicara yang sama`,
            'timeline.track.dropHint': `Seret cue ke sini untuk menugaskannya ke {name}`,
            'timeline.zoom': `Zoom`,
            'timeline.snap': `Snap`,
            'timeline.frameGrid': `Kisi frame`,
            'properties.title': `Properti`,
            'properties.cueText': `Teks takarir`,
            'properties.cueProps': `Takarir`,
            'properties.speaker': `Pembicara`,
            'properties.speakerNone': `Tidak ada`,
            'properties.placement': `Penempatan`,
            'placement.center': `Tengah`,
            'placement.top': `Atas`,
            'placement.bottom': `Bawah`,
            'placement.leftSmall': `Kiri kecil`,
            'placement.rightSmall': `Kanan kecil`,
            'properties.segment': `Segmen`,
            'properties.segment.sourceIn': `Sumber masuk`,
            'properties.segment.sourceOut': `Sumber keluar`,
            'properties.segment.duration': `Durasi`,
            'properties.segment.outputRange': `Rentang keluaran`,
            'properties.style': `Gaya`,
            'properties.scope': `Terapkan ke`,
            'properties.scope.base': `Semua subtitle`,
            'properties.scope.cue': `Item ini saja`,
            'properties.scope.speaker': `Pembicara ini`,
            'properties.scope.speakerDisabled': `Pilih cue dengan pembicara untuk mengubah gaya pembicara itu`,
            'properties.scope.clear': `Kembalikan ke tema`,
            'properties.scope.hint': `Default "Item ini saja" saat takarir dipilih, "Semua subtitle" saat tidak ada yang dipilih.`,
            'properties.editing.cue': `Mengedit gaya: cue ini`,
            'properties.editing.speaker': `Mengedit gaya: {name}`,
            'properties.editing.base': `Mengedit gaya: tema semua`,
            'confirm.themeAll.title': `Ganti tema SEMUA subtitle?`,
            'confirm.themeAll.affected': `{count} subtitle akan berubah`,
            'confirm.themeAll.warning': `Akan mengganti style item yang sudah dikustomisasi`,
            'confirm.themeAll.overrides': `{count} item dikustomisasi akan tertimpa`,
            'confirm.themeAll.cancel': `Batal`,
            'confirm.themeAll.confirm': `Tetap ganti`,
            'properties.preset': `Preset`,
            'properties.presetApply': `Terapkan preset…`,
            'properties.presetApplyCue': `Terapkan preset ke takarir…`,
            'preset.default': `Putih Bersih`,
            'preset.default.desc': `Takarir putih bersih klasik`,
            'preset.bold-yellow': `Kuning Tebal`,
            'preset.bold-yellow.desc': `Kuning tebal, mudah dibaca`,
            'preset.tiktok': `Pop TikTok`,
            'preset.tiktok.desc': `Teks tebal khas TikTok`,
            'preset.soft-glow': `Cahaya Lembut`,
            'preset.soft-glow.desc': `Cahaya lembut tanpa garis tepi`,
            'preset.shake': `Goyang`,
            'preset.shake.desc': `Teks merah yang gemetar`,
            'preset.laugh': `Tawa`,
            'preset.laugh.desc': `Kuning hangat dengan efek pop untuk momen lucu`,
            'preset.angry': `Marah`,
            'preset.angry.desc': `Merah garang dengan garis tepi tebal`,
            'preset.pop': `Pop`,
            'preset.pop.desc': `Putih bersih dengan efek pop`,
            'preset.glow': `Cahaya`,
            'preset.glow.desc': `Teks cyan dengan cahaya lembut`,
            'preset.karaoke': `Karaoke`,
            'preset.karaoke.desc': `Sapuan karaoke kuning`,
            'preset.blink': `Kedip`,
            'preset.blink.desc': `Teks putih yang berkedip`,
            'preset.fade': `Pudar`,
            'preset.fade.desc': `Teks putih yang memudar masuk dan keluar`,
            'properties.font': `Font`,
            'properties.size': `Ukuran (px)`,
            'properties.outline': `Lebar garis tepi`,
            'properties.margin': `Margin (v)`,
            'properties.bold': `Tebal`,
            'properties.italic': `Miring`,
            'properties.colors': `Warna`,
            'properties.color.primary': `Utama`,
            'properties.color.outline': `Garis tepi`,
            'properties.color.back': `Latar`,
            'properties.alpha': `Alfa`,
            'properties.align': `Perataan`,
            'properties.align.TopLeft': `Kiri atas`,
            'properties.align.TopCenter': `Tengah atas`,
            'properties.align.TopRight': `Kanan atas`,
            'properties.align.MiddleLeft': `Kiri tengah`,
            'properties.align.MiddleCenter': `Tengah`,
            'properties.align.MiddleRight': `Kanan tengah`,
            'properties.align.BottomLeft': `Kiri bawah`,
            'properties.align.BottomCenter': `Tengah bawah`,
            'properties.align.BottomRight': `Kanan bawah`,
            'properties.effects': `Efek`,
            'properties.effect.fadeIn': `Memudar masuk`,
            'properties.effect.fadeOut': `Memudar keluar`,
            'properties.effect.glow': `Cahaya`,
            'properties.effect.ms': `ms`,
            'properties.effect.strength': `Kekuatan`,
            'properties.effect.shake': `Getaran`,
            'properties.effect.pop': `Pop`,
            'properties.effect.wobble': `Goyang`,
            'properties.effect.karaoke': `Karaoke`,
            'properties.effect.blink': `Kedip`,
            'properties.effect.intensity': `Intensitas`,
            'properties.transitions': `Transisi`,
            'properties.transition.in': `Masuk`,
            'properties.transition.out': `Keluar`,
            'properties.transition.none': `Tanpa`,
            'properties.transition.fade': `Fade`,
            'properties.transition.slideUp': `Geser naik`,
            'properties.transition.slideDown': `Geser turun`,
            'properties.transition.wipeLeft': `Usap kiri`,
            'properties.transition.zoomPop': `Zoom pop`,
            'properties.transition.typewriter': `Ketik`,
            'properties.transition.frames': `Frame`,
            'resize.cueList': `Ubah ukuran daftar takarir`,
            'resize.preview': `Ubah ukuran pratinjau`,
            'resize.properties': `Ubah ukuran properti`,
            'cheatsheet.title': `Pintasan papan ketik`,
            'cheatsheet.close': `Tutup (Esc)`,
            'cheatsheet.dragNote': `Geser takarir menempel ke frame dan tepi takarir terdekat. Tahan Shift saat menarik untuk mode bebas (langkah frame saja).`,
            'export.title': `Ekspor`,
            'export.tab.subtitles': `Berkas takarir`,
            'export.tab.video': `Video (MP4)`,
            'export.subtitles.hint': `Unduh takarir saat ini sebagai berkas.`,
            'export.video.hint': `Bakar takarir ke dalam video — pilih satu atau kedua tata letak.`,
            'export.layout.landscape': `Lanskap 16:9`,
            'export.layout.landscape.desc': `1920 × 1080 — video lebar untuk YouTube dan desktop.`,
            'export.layout.shorts': `Shorts 9:16`,
            'export.layout.shorts.desc': `1080 × 1920 — video vertikal untuk Shorts, Reels, dan TikTok.`,
            'export.kind.mp4_landscape': `Lanskap 16:9`,
            'export.kind.mp4_shorts': `Shorts 9:16`,
            'export.kind.srt': `SRT`,
            'export.kind.vtt': `VTT`,
            'export.kind.ass': `ASS`,
            'export.start': `Mulai ekspor`,
            'export.selectLayout': `Pilih setidaknya satu tata letak.`,
            'export.startError': `Gagal memulai ekspor.`,
            'export.jobs.title': `Ekspor`,
            'export.jobs.empty': `Belum ada ekspor.`,
            'export.stage.queued': `Dalam antrean…`,
            'export.stage.running': `Mengekspor…`,
            'export.stage.done': `Siap`,
            'export.stage.error': `Ekspor gagal`,
            'export.download': `Unduh`,
            'export.downloadFormat': `Unduh {format}`,
            'export.format.srt.hint': `SRT — teks biasa, berjalan di mana saja.`,
            'export.format.vtt.hint': `VTT — teks biasa, untuk web.`,
            'export.format.ass.hint': `ASS — bergaya, untuk editor video.`,
            'export.progress': `{percent}%`,
            'export.retry': `Coba lagi`,
            'palette.title': `Palet perintah`,
            'palette.placeholder': `Ketik perintah…`,
            'palette.empty': `Tidak ada perintah yang cocok`,
            'palette.cmd.undo': `Urungkan`,
            'palette.cmd.redo': `Ulangi`,
            'palette.cmd.export': `Ekspor`,
            'palette.cmd.transcribe': `Subtitle otomatis`,
            'palette.cmd.speakers': `Pembicara`,
            'palette.cmd.templates': `Template`,
            'palette.cmd.import': `Impor subtitle`,
            'palette.cmd.theme': `Ganti tema`,
            'palette.cmd.shortcuts': `Tampilkan pintasan`,
            'editor.snapshotSaved': `Snapshot tersimpan`,
            'keymap.group.global': `Global`,
            'keymap.group.project': `Proyek`,
            'keymap.group.edit': `Edit`,
            'keymap.group.cues': `Takarir`,
            'keymap.group.playback': `Pemutaran`,
            'keymap.group.timeline': `Garis waktu`,
            'shortcut.help.toggle-cheatsheet': `Tampilkan atau sembunyikan daftar pintasan ini`,
            'shortcut.help.command-palette': `Buka palet perintah`,
            'shortcut.theme.cycle': `Ganti tema (sistem / terang / gelap)`,
            'shortcut.project.save': `Simpan proyek`,
            'shortcut.project.export': `Ekspor takarir atau video`,
            'shortcut.edit.undo': `Urungkan`,
            'shortcut.edit.redo': `Ulangi`,
            'shortcut.cue.split': `Pisahkan takarir atau segmen terpilih di posisi playhead`,
            'shortcut.cue.delete': `Hapus takarir atau segmen terpilih`,
            'shortcut.cue.set-in': `Setel titik masuk takarir atau segmen ke playhead`,
            'shortcut.cue.set-out': `Setel titik keluar takarir atau segmen ke playhead`,
            'shortcut.cue.move-in': `Pindahkan awal takarir atau segmen ke playhead`,
            'shortcut.cue.move-out': `Pindahkan akhir takarir atau segmen ke playhead`,
            'shortcut.cue.next': `Pilih takarir berikutnya`,
            'shortcut.cue.prev': `Pilih takarir sebelumnya`,
            'shortcut.cue.insert-before': `Sisipkan takarir baru sebelum yang terpilih`,
            'shortcut.cue.insert-after': `Sisipkan takarir baru setelah yang terpilih`,
            'shortcut.cue.speaker-cycle': `Ganti pembicara cue terpilih`,
            'shortcut.speaker.menu': `Buka menu pembicara`,
            'shortcut.playback.toggle': `Putar / jeda pratinjau`,
            'shortcut.playback.shuttle-back': `Geser mundur (ulangi untuk mempercepat)`,
            'shortcut.playback.shuttle-pause': `Jeda geser`,
            'shortcut.playback.shuttle-forward': `Geser maju (ulangi untuk mempercepat)`,
            'shortcut.playback.frame-back': `Mundur satu frame`,
            'shortcut.playback.frame-forward': `Maju satu frame`,
            'shortcut.playback.frame-back-10': `Mundur sepuluh frame`,
            'shortcut.playback.frame-forward-10': `Maju sepuluh frame`,
            'shortcut.playback.to-start': `Ke awal`,
            'shortcut.playback.to-end': `Ke akhir`,
            'shortcut.timeline.zoom-in': `Perbesar garis waktu`,
            'shortcut.timeline.zoom-out': `Perkecil garis waktu`,
            'shortcut.tool.select': `Alat pilih`,
            'shortcut.tool.pan': `Alat tangan (geser garis waktu)`,
            'shortcut.tool.zoom': `Alat zoom (klik untuk memperbesar, Alt-klik untuk memperkecil)`,
            'transcribe.title': `Subjudul otomatis`,
            'transcribe.modelLabel': `Model`,
            'transcribe.languageLabel': `Bahasa`,
            'transcribe.language.auto': `Otomatis`,
            'transcribe.language.id': `Indonesia`,
            'transcribe.language.en': `Inggris`,
            'transcribe.model.small.hint': `~470 MB · default yang disarankan`,
            'transcribe.model.base.hint': `~140 MB · draf cepat`,
            'transcribe.model.large-v3.hint': `~3 GB · akurasi terbaik, paling lambat`,
            'transcribe.start': `Mulai transkripsi`,
            'transcribe.stage.queued': `Dalam antrean…`,
            'transcribe.stage.running': `Mentranskripsi…`,
            'transcribe.stage.done': `Transkrip siap`,
            'transcribe.stage.error': `Transkripsi gagal`,
            'transcribe.progress': `{percent}%`,
            'transcribe.progress.estimate': `{percent}% (perkiraan)`,
            'transcribe.phase.extracting': `Mengekstrak audio`,
            'transcribe.phase.transcribing': `Transkribusi`,
            'transcribe.phase.parsing': `Menyusun subjudul`,
            'transcribe.phase.detectingSpeakers': `Mendeteksi pembicara…`,
            'transcribe.eta': `sekitar {time} lagi`,
            'transcribe.eta.estimate': `±{time} berdasarkan durasi audio`,
            'transcribe.elapsed': `berjalan {time}`,
            'transcribe.audioDuration': `dari {duration} audio`,
            'transcribe.frozenNotice': `whisper sedang memproses batch`,
            'transcribe.reviewTitle': `Tinjau transkrip`,
            'transcribe.reviewHint': `Edit teks atau kecualikan cue, lalu terima.`,
            'transcribe.include': `Sertakan cue {index}`,
            'transcribe.includedCount': `{included} dari {total} cue disertakan`,
            'transcribe.acceptAll': `Terima semua`,
            'transcribe.cancel': `Batal`,
            'transcribe.startOver': `Mulai ulang`,
            'transcribe.retry': `Coba lagi`,
            'transcribe.close': `Tutup`,
            'transcribe.missingModel': `Model {model} belum diunduh.`,
            'transcribe.missingModelHint': `Unduh model untuk melanjutkan:`,
            'transcribe.copyCommand': `Salin perintah`,
            'transcribe.copied': `Tersalin`,
            'transcribe.model.installed': `Terpasang`,
            'transcribe.model.download': `Unduh`,
            'transcribe.model.downloading': `Mengunduh`,
            'transcribe.model.downloadedOf': `{downloaded} / {total}`,
            'transcribe.model.cancelDownload': `Batalkan unduhan`,
            'transcribe.model.downloadFailed': `Unduhan model gagal.`,
            'transcribe.model.terminalFallback': `atau jalankan di terminal`,
            'transcribe.advanced': `Lanjutan`,
            'transcribe.advanced.custom': `Kustom`,
            'transcribe.noise.vad': `Lewati hening & musik (VAD)`,
            'transcribe.noise.vadHint': `Cegah sub ngarang dari hening/musik.`,
            'transcribe.noise.vadThreshold': `Sensitivitas suara`,
            'transcribe.noise.vadThresholdHint': `Makin tinggi, makin banyak audio dianggap suara.`,
            'transcribe.noise.noSpeechThreshold': `Batas bukan suara`,
            'transcribe.noise.noSpeechThresholdHint': `Segmen di bawah keyakinan ini dibuang sebagai bukan suara.`,
            'transcribe.noise.denoise': `Denoise audio`,
            'transcribe.noise.denoiseHint': `Bersihkan noise latar sebelum transkripsi (ekstraksi lebih lambat).`,
            'template.title': `Template`,
            'template.apply': `Terapkan`,
            'template.import': `Impor…`,
            'template.export': `Ekspor pengaturan`,
            'template.export.name': `Pengaturanku`,
            'template.pack.clean-pro': `Clean Pro`,
            'template.pack.clean-pro.desc': `Subtitle bersih rapi dengan fade lembut`,
            'template.pack.punchy-shorts': `Punchy Shorts`,
            'template.pack.punchy-shorts.desc': `Tebal ala TikTok dengan gerakan punchy`,
            'template.pack.karaoke-pop': `Karaoke Pop`,
            'template.pack.karaoke-pop.desc': `Sapuan karaoke kuning dengan entrance mantap`,
            'template.pack.calm-documentary': `Calm Documentary`,
            'template.pack.calm-documentary.desc': `Teks serif tenang dengan fade perlahan`,
            'template.dialog.title': `Impor template`,
            'template.dialog.appliesTo': `Berlaku untuk`,
            'template.dialog.appliesTo.base': `Gaya dasar`,
            'template.dialog.appliesTo.cues': `Cue`,
            'template.dialog.presets': `Preset`,
            'template.dialog.mapped': `Transisi yang dipetakan`,
            'template.dialog.mappedIn': `Masuk: {kind} ({frames} frame)`,
            'template.dialog.mappedOut': `Keluar: {kind} ({frames} frame)`,
            'template.dialog.mappedNone': `tidak ada`,
            'template.dialog.unmapped': `Entri yang diabaikan: {list}`,
            'template.dialog.cancel': `Batal`,
            'template.dialog.close': `Tutup`,
            'template.error.unsupported': `Format tidak didukung — gunakan .syvt.json atau .prfpset. Lihat docs/templates.md.`,
            'template.error.invalid': `Berkas template ini tidak dapat dibaca.`,
            'import.cues.title': `Impor subtitle`,
            'import.cues.count': `{count} cue`,
            'import.cues.lines': `Baris pertama`,
            'import.cues.replace': `Menerapkan mengganti semua cue yang ada (bisa dibatalkan)`,
            'import.cues.apply': `Ganti cue`,
            'import.warn.skipped': `{count} entri tidak valid dilewati`,
            'import.warn.alignment': `Tag alignment tidak dipetakan, gaya default dipakai: {list}`,
            'import.error.empty': `Tidak ada cue subtitle di berkas ini.`,
            'import.error.prproj.gzip': `Bukan proyek Premiere terkompresi gzip — file .prproj adalah XML gzip.`,
            'import.error.prproj.root': `Bukan XML proyek Premiere: ditemukan <{found}>, diharapkan <PremiereData>.`,
            'import.error.prproj.captions': `Klip teks/kaption tidak ditemukan ({items} klip) — diharapkan klip teks dengan <TextChars> dan waktu <InPoint>/<OutPoint>.`,
            'tour.step.upload.title': `Unggah video`,
            'tour.step.upload.body': `Jatuhkan berkas video di sini, atau buka proyek yang sudah ada.`,
            'tour.step.autosubtitle.title': `Subjudul otomatis`,
            'tour.step.autosubtitle.body': `Pilih bahasa, model, dan pengaturan, lalu mulai transkripsi.`,
            'tour.step.cues.title': `Tinjau subjudul`,
            'tour.step.cues.body': `Periksa teks yang dihasilkan, lalu terima yang ingin disimpan.`,
            'tour.step.speakers.title': `Pembicara`,
            'tour.step.speakers.body': `Buka menu ini untuk memberi label pembicara, atau biarkan deteksi otomatis menyarankannya.`,
            'tour.step.edit.title': `Edit subjudul`,
            'tour.step.edit.body': `Klik kanan untuk aksi, atau seret subjudul ke baris pembicara untuk memindahkannya.`,
            'tour.step.style.title': `Gaya`,
            'tour.step.style.body': `Beralih di antara lingkup item, pembicara, dan semua, lalu tambahkan efek.`,
            'tour.step.export.title': `Ekspor`,
            'tour.step.export.body': `Ekspor subjudul, atau bakar ke dalam video — tata letak mengikuti sumbermu.`,
            'tour.step.shortcuts.title': `Pintasan`,
            'tour.step.shortcuts.body': `Tekan ? untuk semua pintasan, atau Ctrl+K untuk palet perintah.`,
            'tour.next': `Lanjut`,
            'tour.back': `Kembali`,
            'tour.skip': `Lewati`,
            'tour.finish': `Selesai`,
            'tour.start': `Mulai tur`,
            'tour.progress': `Langkah {current} dari {total}`,
            'welcome.tagline': `Subtitle otomatis, edit, dan burn-in — lokal di komputermu.`,
            'welcome.uploadFirst': `Upload video pertama`,
            'welcome.startTour': `Jalankan tur singkat`,
            'welcome.openLast': `Buka project terakhir`,
            'welcome.show': `Tampilkan welcome`,
            'header.menu': `Menu`,
        },
    },
    a = { en: `en-US`, id: `id-ID` },
    o = `subyourvid.locale`,
    s = `en`,
    c = !1,
    l = new Set();
function u() {
    let e = window.localStorage.getItem(o);
    return e === `en` || e === `id` ? e : window.navigator.language.toLowerCase().startsWith(`id`) ? `id` : `en`;
}
function d(e) {
    return (l.add(e), () => l.delete(e));
}
function f() {
    return s;
}
function p(e) {
    ((s = e), typeof window < `u` && window.localStorage.setItem(o, e));
    for (let e of l) e();
}
function ee() {
    return a[s];
}
function m(e, t) {
    let n = i[s][e];
    return n === void 0 ? String(e) : t ? n.replace(/\{(\w+)\}/g, (e, n) => (n in t ? String(t[n]) : e)) : n;
}
function h() {
    let e = (0, r.useSyncExternalStore)(d, f, () => `en`);
    return (
        (0, r.useEffect)(() => {
            if (c) return;
            c = !0;
            let e = u();
            e !== s && p(e);
        }, []),
        e
    );
}
function g() {
    return (h(), m);
}
var _ = n();
function v() {
    let e = h(),
        t = g(),
        n = e === `id` ? `en` : `id`;
    return (0, _.jsxs)(`button`, {
        type: `button`,
        onClick: () => p(n),
        title: t(`language.tooltip`, { name: t(`language.${e}`) }),
        className: `rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
        children: [t(`language.label`), `: `, t(`language.${e}`)],
    });
}
var y = [
    { id: `help.toggle-cheatsheet`, keys: [`?`], group: `global` },
    { id: `help.command-palette`, keys: [`Ctrl`, `K`], group: `global` },
    { id: `theme.cycle`, keys: [`Ctrl`, `Shift`, `L`], group: `global` },
    { id: `project.save`, keys: [`Ctrl`, `S`], group: `project` },
    { id: `project.export`, keys: [`Ctrl`, `E`], group: `project` },
    { id: `edit.undo`, keys: [`Ctrl`, `Z`], group: `edit` },
    { id: `edit.redo`, keys: [`Ctrl`, `Shift`, `Z`], alias: [`Ctrl`, `Y`], group: `edit` },
    { id: `cue.split`, keys: [`Ctrl`, `Shift`, `D`], alias: [`S`], group: `cues` },
    { id: `cue.delete`, keys: [`Delete`], group: `cues` },
    { id: `cue.set-in`, keys: [`I`], alias: [`Alt`, `[`], group: `cues` },
    { id: `cue.set-out`, keys: [`O`], alias: [`Alt`, `]`], group: `cues` },
    { id: `cue.move-in`, keys: [`[`], group: `cues` },
    { id: `cue.move-out`, keys: [`]`], group: `cues` },
    { id: `cue.next`, keys: [`Alt`, `ArrowDown`], group: `cues` },
    { id: `cue.prev`, keys: [`Alt`, `ArrowUp`], group: `cues` },
    { id: `cue.insert-before`, keys: [`Alt`, `Enter`], group: `cues` },
    { id: `cue.insert-after`, keys: [`Ctrl`, `Shift`, `Enter`], group: `cues` },
    { id: `cue.speaker-cycle`, keys: [`Alt`, `S`], group: `cues` },
    { id: `speaker.menu`, keys: [`P`], group: `cues` },
    { id: `playback.toggle`, keys: [`Space`], group: `playback` },
    { id: `playback.shuttle-back`, keys: [`J`], group: `playback` },
    { id: `playback.shuttle-pause`, keys: [`K`], group: `playback` },
    { id: `playback.shuttle-forward`, keys: [`L`], group: `playback` },
    { id: `playback.frame-back`, keys: [`ArrowLeft`], alias: [`PageUp`], group: `playback` },
    { id: `playback.frame-forward`, keys: [`ArrowRight`], alias: [`PageDown`], group: `playback` },
    { id: `playback.frame-back-10`, keys: [`Shift`, `ArrowLeft`], group: `playback` },
    { id: `playback.frame-forward-10`, keys: [`Shift`, `ArrowRight`], group: `playback` },
    { id: `playback.to-start`, keys: [`Home`], group: `playback` },
    { id: `playback.to-end`, keys: [`End`], group: `playback` },
    { id: `timeline.zoom-in`, keys: [`+`], alias: [`Ctrl`, `=`], group: `timeline` },
    { id: `timeline.zoom-out`, keys: [`-`], alias: [`Ctrl`, `-`], group: `timeline` },
    { id: `tool.select`, keys: [`V`], group: `timeline` },
    { id: `tool.pan`, keys: [`H`], group: `timeline` },
    { id: `tool.zoom`, keys: [`Z`], group: `timeline` },
];
function b(e) {
    if (typeof e != `object` || !e) return !1;
    let t = e;
    return (
        t.isContentEditable === !0 ||
        (typeof t.tagName == `string` && [`INPUT`, `TEXTAREA`, `SELECT`].includes(t.tagName.toUpperCase()))
    );
}
var te = y.reduce((e, t) => {
    let n = e[e.length - 1];
    return (n && n.group === t.group ? n.shortcuts.push(t) : e.push({ group: t.group, shortcuts: [t] }), e);
}, []);
function ne(e) {
    let t = { key: ``, ctrl: !1, shift: !1, alt: !1, meta: !1 };
    for (let n of e)
        n === `Ctrl`
            ? (t.ctrl = !0)
            : n === `Shift`
              ? (t.shift = !0)
              : n === `Alt`
                ? (t.alt = !0)
                : n === `Meta`
                  ? (t.meta = !0)
                  : (t.key = n);
    return t;
}
function re(e) {
    return e === ` ` ? `Space` : e === `Backspace` ? `Delete` : e;
}
function x(e, t) {
    let n = ne(e);
    if (
        re(t.key).toLowerCase() !== n.key.toLowerCase() ||
        n.ctrl !== !!t.ctrlKey ||
        n.alt !== !!t.altKey ||
        n.meta !== !!t.metaKey
    )
        return !1;
    let r = n.key.length === 1 && !/[a-z0-9]/i.test(n.key);
    return n.shift === !!t.shiftKey || (r && !n.shift);
}
function S(e, t) {
    return x(e.keys, t) || (e.alias != null && x(e.alias, t));
}
function C(e, t = y) {
    if (b(e.target)) return null;
    for (let n of t) if (S(n, e)) return n;
    return null;
}
var w = `subyourvid.theme`;
function T() {
    if (typeof window > `u`) return `system`;
    let e = window.localStorage.getItem(w);
    return e === `light` || e === `dark` ? e : `system`;
}
function E(e) {
    return (
        e === `dark` ||
        (e !== `light` && typeof window < `u` && window.matchMedia(`(prefers-color-scheme: dark)`).matches)
    );
}
function D(e) {
    typeof window < `u` && (window.localStorage.setItem(w, e), document.documentElement.classList.toggle(`dark`, E(e)));
}
function ie(e) {
    return e === `system` ? `light` : e === `light` ? `dark` : `system`;
}
function ae() {
    let e = g(),
        [t, n] = (0, r.useState)(`system`);
    (0, r.useEffect)(() => {
        n(T());
        let e = window.matchMedia(`(prefers-color-scheme: dark)`),
            t = () => {
                T() === `system` && document.documentElement.classList.toggle(`dark`, e.matches);
            };
        return (e.addEventListener(`change`, t), () => e.removeEventListener(`change`, t));
    }, []);
    let i = () => {
        let e = ie(t);
        (D(e), n(e));
    };
    (0, r.useEffect)(() => {
        let e = (e) => {
            C(e)?.id === `theme.cycle` && i();
        };
        return (window.addEventListener(`keydown`, e), () => window.removeEventListener(`keydown`, e));
    });
    let a = e(`theme.${t}`);
    return (0, _.jsxs)(`button`, {
        type: `button`,
        onClick: i,
        title: e(`theme.tooltip`, { mode: a }),
        className: `rounded-sm border border-line px-2 py-1 text-xs text-muted hover:text-ink`,
        children: [e(`theme.label`), `: `, a],
    });
}
var O = `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40`,
    k = `${O} bg-accent px-3 py-1.5 text-white shadow-sm hover:bg-accent/90 dark:text-[#1b1b18]`,
    oe = `${O} border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
    A = `${O} px-2 py-1.5 text-muted hover:bg-surface hover:text-ink`,
    se = `${O} px-2 py-1.5 text-muted hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400`,
    ce = (e) =>
        `${O} border px-2 py-1 tracking-wide uppercase ${e ? `border-accent bg-accent/15 text-ink` : `border-line text-muted hover:text-ink`}`,
    j = [
        {
            id: `upload`,
            targets: [`[data-tour="dropzone"]`, `[data-tour="project-home"]`],
            title: `tour.step.upload.title`,
            body: `tour.step.upload.body`,
        },
        {
            id: `autosubtitle`,
            targets: [`[data-tour="auto-subtitle"]`],
            title: `tour.step.autosubtitle.title`,
            body: `tour.step.autosubtitle.body`,
        },
        { id: `cues`, targets: [`[data-tour="cue-list"]`], title: `tour.step.cues.title`, body: `tour.step.cues.body` },
        {
            id: `speakers`,
            targets: [`[data-speakers-open]`],
            title: `tour.step.speakers.title`,
            body: `tour.step.speakers.body`,
        },
        { id: `edit`, targets: [`[data-cue-row]`], title: `tour.step.edit.title`, body: `tour.step.edit.body` },
        { id: `style`, targets: [`[data-scope-toggle]`], title: `tour.step.style.title`, body: `tour.step.style.body` },
        {
            id: `export`,
            targets: [`[data-tour="export"]`],
            title: `tour.step.export.title`,
            body: `tour.step.export.body`,
        },
        {
            id: `shortcuts`,
            targets: [`[data-tour="shortcuts"]`],
            title: `tour.step.shortcuts.title`,
            body: `tour.step.shortcuts.body`,
        },
    ],
    M = `subyourvid.tourSeen`,
    N = `subyourvid.tourStep`,
    P = `subyourvid.welcomeSeen`;
function F() {
    return typeof window > `u` ? null : window.localStorage;
}
function I(e = F()) {
    return e?.getItem(M) === `1`;
}
function L(e = F()) {
    e?.setItem(M, `1`);
}
function R(e = F()) {
    return e?.getItem(P) === `1`;
}
function z(e = F()) {
    e?.setItem(P, `1`);
}
function B(e = F()) {
    let t = e?.getItem(N),
        n = t == null ? NaN : Number(t);
    return Number.isInteger(n) && n >= 0 && n < j.length ? n : 0;
}
function V(e, t = F()) {
    t?.setItem(N, String(e));
}
function H(e = F()) {
    e?.setItem(N, `0`);
}
function U(e) {
    switch (e) {
        case `ArrowRight`:
            return `next`;
        case `ArrowLeft`:
            return `prev`;
        case `Escape`:
            return `close`;
        default:
            return null;
    }
}
function W(e, t = document) {
    for (let n of e.targets) {
        let e = t.querySelector(n);
        if (e) return e;
    }
    return null;
}
var G = `subyourvid.justCreated`;
function K() {
    return typeof window > `u` ? null : window.sessionStorage;
}
function le(e = K()) {
    e?.setItem(G, `1`);
}
function ue(e = K()) {
    let t = e?.getItem(G) === `1`;
    return (e?.setItem(G, `0`), t);
}
var q = 320,
    J = 170,
    Y = 16,
    X = 8;
function de(e) {
    if (e) return { top: e.top - X, left: e.left - X, width: e.width + 16, height: e.height + 16 };
}
function fe(e) {
    if (!e) return {};
    let t = window.innerWidth,
        n = window.innerHeight;
    return {
        position: `fixed`,
        top: e.bottom + Y + J <= n ? e.bottom + Y : Math.max(Y, e.top - Y - J),
        left: Math.min(Math.max(Y, e.left), t - q - Y),
        width: q,
    };
}
function pe({ onClose: e }) {
    let t = g(),
        [n, i] = (0, r.useState)(() => B()),
        [a, o] = (0, r.useState)(null),
        s = j[n],
        c = n === j.length - 1;
    ((0, r.useEffect)(() => L(), []),
        (0, r.useEffect)(() => {
            let e = W(s);
            if (!e) {
                o(null);
                return;
            }
            e.scrollIntoView({ block: `center`, inline: `center` });
            let t = requestAnimationFrame(() => o(e.getBoundingClientRect()));
            return () => cancelAnimationFrame(t);
        }, [s]));
    let l = () => (c ? p() : i((e) => e + 1)),
        u = () => i((e) => Math.max(0, e - 1)),
        d = () => {
            (V(n), e());
        },
        f = () => {
            (H(), e());
        },
        p = () => {
            (H(), e());
        };
    return (
        (0, r.useEffect)(() => {
            let e = (e) => {
                let t = U(e.key);
                t === `next` ? l() : t === `prev` ? u() : t === `close` && d();
            };
            return (window.addEventListener(`keydown`, e), () => window.removeEventListener(`keydown`, e));
        }),
        (0, _.jsxs)(`div`, {
            'data-tour-overlay': !0,
            className: `fixed inset-0 z-50`,
            children: [
                (0, _.jsx)(`div`, {
                    className: a ? `fixed rounded-md` : `fixed inset-0`,
                    style: { ...de(a), boxShadow: `0 0 0 9999px rgba(0,0,0,0.6)` },
                }),
                (0, _.jsxs)(`div`, {
                    role: `dialog`,
                    'aria-label': t(s.title),
                    'data-tour-step': s.id,
                    style: fe(a),
                    className: a
                        ? `rounded-md border border-line bg-panel p-4 text-ink shadow-lg`
                        : `fixed inset-0 m-auto h-fit w-80 rounded-md border border-line bg-panel p-4 text-ink shadow-lg`,
                    children: [
                        (0, _.jsx)(`h2`, { className: `text-sm font-medium`, children: t(s.title) }),
                        (0, _.jsx)(`p`, { className: `mt-1 text-xs text-muted`, children: t(s.body) }),
                        (0, _.jsxs)(`div`, {
                            'data-tour-progress': !0,
                            className: `mt-3 flex items-center gap-1`,
                            children: [
                                j.map((e, t) =>
                                    (0, _.jsx)(
                                        `span`,
                                        {
                                            'data-tour-dot': t,
                                            'aria-hidden': !0,
                                            className: `h-1.5 w-1.5 rounded-full ${t === n ? `bg-accent` : `bg-line`}`,
                                        },
                                        e.id,
                                    ),
                                ),
                                (0, _.jsx)(`span`, {
                                    className: `ml-auto text-[10px] text-muted`,
                                    children: t(`tour.progress`, { current: n + 1, total: j.length }),
                                }),
                            ],
                        }),
                        (0, _.jsxs)(`div`, {
                            className: `mt-3 flex items-center gap-2`,
                            children: [
                                (0, _.jsx)(`button`, {
                                    type: `button`,
                                    'data-tour-skip': !0,
                                    onClick: f,
                                    className: A,
                                    children: t(`tour.skip`),
                                }),
                                (0, _.jsxs)(`div`, {
                                    className: `ml-auto flex gap-2`,
                                    children: [
                                        n > 0 &&
                                            (0, _.jsx)(`button`, {
                                                type: `button`,
                                                'data-tour-prev': !0,
                                                onClick: u,
                                                className: `inline-flex select-none items-center justify-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2 focus-visible:ring-offset-panel active:translate-y-px disabled:pointer-events-none disabled:opacity-40 border border-line bg-surface px-3 py-1.5 text-ink hover:border-accent/60 hover:bg-accent/10`,
                                                children: t(`tour.back`),
                                            }),
                                        (0, _.jsx)(`button`, {
                                            type: `button`,
                                            'data-tour-next': !0,
                                            onClick: l,
                                            className: k,
                                            children: t(c ? `tour.finish` : `tour.next`),
                                        }),
                                    ],
                                }),
                            ],
                        }),
                    ],
                }),
            ],
        })
    );
}
function me(e) {
    return e == null
        ? `error.network`
        : e === 413
          ? `error.tooLarge`
          : e === 415 || e === 422
            ? `error.invalidVideo`
            : `error.server`;
}
function he(e) {
    return `${e.numerator}/${e.denominator} fps`;
}
function ge(e) {
    let t = Math.floor(e / 60),
        n = e - t * 60;
    return `${String(t).padStart(2, `0`)}:${n.toFixed(2).padStart(5, `0`)}`;
}
function _e(e) {
    let t = Math.floor(e / 60),
        n = Math.round(e - t * 60);
    return `${t}:${String(n).padStart(2, `0`)}`;
}
function ve(e, t) {
    return new Intl.DateTimeFormat(t, { year: `numeric`, month: `short`, day: `numeric` }).format(
        new Date(`${e}T00:00:00`),
    );
}
function ye(e, t) {
    return new Intl.NumberFormat(t).format(e);
}
function Z(e, t) {
    return !Number.isInteger(e) || !Number.isInteger(t) || e <= 0 || t <= 0 ? null : { numerator: e, denominator: t };
}
function Q(e) {
    return e.numerator / e.denominator;
}
function be(e, t) {
    return (t * e.denominator) / e.numerator;
}
function xe(e, t) {
    let n = t * Q(e),
        r = Math.sign(n) * Math.round(Math.abs(n));
    return r === 0 ? 0 : r;
}
function Se(e) {
    return Math.max(1, Math.round(Q(e)));
}
function Ce(e, t) {
    let n = Math.max(0, t),
        r = Se(e),
        i = Math.floor(n / r),
        a = (e) => String(e).padStart(2, `0`);
    return `${a(Math.floor(i / 3600))}:${a(Math.floor(i / 60) % 60)}:${a(i % 60)}:${a(n % r)}`;
}
function $(e) {
    let t = Z(e.fps.numerator, e.fps.denominator);
    if (!t) throw Error(`project ${e.id} has an invalid fps`);
    return {
        id: e.id,
        name: e.name,
        fps: t,
        width: e.width,
        height: e.height,
        durationFrames: e.durationFrames,
        videoSrc: e.videoUrl,
        thumbnailSrc: e.thumbnailUrl,
        createdAt: e.createdAt.slice(0, 10),
    };
}
async function we() {
    let e = await fetch(`/api/projects`);
    if (!e.ok) throw Error(`projects load failed: ${e.status}`);
    return (await e.json()).projects.map($);
}
async function Te(e) {
    let t = await fetch(`/api/projects/${e}`);
    if (!t.ok) throw Error(`project load failed: ${t.status}`);
    return $(await t.json());
}
export {
    g as A,
    oe as C,
    te as D,
    C as E,
    v as O,
    k as S,
    ae as T,
    I as _,
    xe as a,
    se as b,
    he as c,
    _e as d,
    me as f,
    le as g,
    ue as h,
    Ce as i,
    ee as k,
    ye as l,
    H as m,
    we as n,
    be as o,
    pe as p,
    Q as r,
    ve as s,
    Te as t,
    ge as u,
    R as v,
    ce as w,
    A as x,
    z as y,
};
