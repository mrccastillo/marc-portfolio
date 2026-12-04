// Keep frame updates outside React. A late-mounted canvas reads the current scroll position.
export class JourneyScroll extends EventTarget {
  progress = 0
  openingProgress = 0
  seek(value: number, openingProgress: number) {
    this.progress = value
    this.openingProgress = openingProgress
    this.dispatchEvent(new Event('change'))
  }
}
