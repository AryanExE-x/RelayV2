const lucide = require('lucide'),
  fs = require('fs')
const names =
  'Menu X CirclePlay Play Plus ChevronDown ChevronRight Layers Layers3 PanelLeft Search Folder FolderOpen History Settings CircleHelp LogOut Pencil Sparkles Network Clock3 Ellipsis ArrowUpRight Copy Clipboard FileText FileJson FileCode2 Link Send User PanelLeftClose PanelRight PanelTop Check CircleCheck Upload CloudCheck TriangleAlert ShieldCheck Eye Trash2 RotateCcw FolderPlus MoreHorizontal Mail MailCheck ScanText CircleMinus LoaderCircle Box AtSign Cpu CodeXml Database FolderKanban ListChecks ListTree WandSparkles Fingerprint Split Share2 GitBranch Download Files LockKeyhole TextCursorInput MessageSquare MessagesSquare Zap ScanFace Braces BookOpen BoxSelect Hexagon Globe PencilLine CornerDownLeft House Maximize2 RefreshCw Calendar FolderClosed Laptop Info SquarePen Slash LayoutGrid Monitor CircleDot Dot FileUp FilePlus2 NotebookPen BrainCircuit BadgeCheck Minimize2 SlidersHorizontal CopyCheck ChartNoAxesColumn FileArchive ChevronLeft MoveRight MonitorUp GripVertical Package CheckCheck CircleUserRound Palette LayoutDashboard MousePointer2 Mouse ChartColumnDecreasing Text AlignLeft File SearchX MoveDiagonal2 EyeOff Notebook Info OctagonAlert FileCheck RotateCw Globe2 Command Bell EllipsisVertical Code Smartphone ArrowDownToLine Settings2 LaptopMinimal'.split(
    ' ',
  )
let svg = '<svg xmlns="http://www.w3.org/2000/svg">'
for (let n of new Set(names)) {
  let lines = lucide[n]
  if (!lines) {
    console.log(n)
    continue
  }
  svg +=
    '<symbol id="' +
    n +
    '" viewBox="0 0 24 24">' +
    lines
      .map(
        ([type, attrs]) =>
          '<' +
          type +
          ' ' +
          Object.entries(attrs)
            .map(([k, v]) => k + '="' + v + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</symbol>'
}
fs.writeFileSync('dist/marks/ui.svg', svg + '</svg>')
