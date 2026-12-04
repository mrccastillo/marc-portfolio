// Keep frame updates outside React. A late-mounted canvas reads the current scroll position.
export class JourneyScroll extends EventTarget {
  progress = 0
  openingProgress = 0
  exitProgress = 0
  seek(value: number, openingProgress: number, exitProgress: number) {
    this.progress = value
    this.openingProgress = openingProgress
    this.exitProgress = exitProgress
    this.dispatchEvent(new Event('change'))
  }
}
