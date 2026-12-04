// Keep frame updates outside React. A late-mounted canvas reads the current scroll position.
export class JourneyScroll extends EventTarget {
  progress = 0
  seek(value: number) {
    this.progress = value
    this.dispatchEvent(new Event('change'))
  }
}
